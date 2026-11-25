-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · выписка из реестра без срока 12 месяцев (25.11.2026)
--
-- Решение владельца 25.11.2026 («убери это ограничение»): отметка о
-- выписке из торгового реестра больше не истекает через 12 месяцев от
-- даты выдачи. Поводом стала Lavrenta Oy: выписка от 24.03.2022 была
-- одобрена оператором, но считалась просроченной с 24.03.2023, и
-- публикация заказов оставалась закрытой. Теперь отметка действует, пока
-- оператор её не отклонил (или до даты, если оператор её указал).
-- Налоговая справка — по-прежнему 90 дней.
--
-- Условия: фраза «проверка выписки действует 12 месяцев» убрана в
-- черновиках TERMS и SHIPPER_AGREEMENT (fi, en); активация — решение
-- пользователя в /admin/legal.
-- ═══════════════════════════════════════════════════════════════════

create or replace function app.company_document_fresh_until(
  p_kind public.document_kind,
  p_issued_on date,
  p_valid_until date
)
returns date
language sql
immutable
as $$
  select case
    when p_kind = 'TAX_DEBT_CERTIFICATE'
      then coalesce(p_valid_until, p_issued_on + 90)
    /* Выписка бессрочна (25.11.2026): только дата, указанная оператором, если есть. */
    else p_valid_until
  end;
$$;

comment on function app.company_document_fresh_until(public.document_kind, date, date) is
  'Срок отметки о документе заказчика: налоговая справка — указанная дата или 90 дней от выдачи; выписка и прочие — указанная дата или бессрочно.';

create or replace function pg_temp.draft_of(p_kind public.legal_kind)
returns uuid
language plpgsql
as $$
declare
  v_active uuid := public.active_legal_document(p_kind);
  v_draft uuid;
begin
  select d.id into v_draft
  from public.legal_documents d
  where d.kind = p_kind and d.status = 'DRAFT'
    and d.version > coalesce((select version from public.legal_documents where id = v_active), 0)
  order by d.version desc
  limit 1;

  if v_draft is null then
    insert into public.legal_documents (kind, version, status, effective_from)
    values (p_kind, (select coalesce(max(version), 0) + 1 from public.legal_documents where kind = p_kind), 'DRAFT', current_date)
    returning id into v_draft;

    insert into public.legal_clauses (document_id, locale, path, title, body)
    select v_draft, c.locale, c.path, c.title, c.body
    from public.legal_clauses c where c.document_id = v_active;
  end if;

  return v_draft;
end;
$$;

do $$
declare
  v_kind public.legal_kind;
  v_doc uuid;
  v_n integer;
begin
  foreach v_kind in array array['TERMS', 'SHIPPER_AGREEMENT']::public.legal_kind[] loop
    v_doc := pg_temp.draft_of(v_kind);
    update public.legal_clauses
    set body = replace(replace(body,
      'Otteen tarkastus on voimassa 12 kuukautta otteen antamispäivästä ja vakuutuksen tarkastus vakuutuksen voimassaolon ajan.',
      'Otteen tarkastus on voimassa toistaiseksi ja vakuutuksen tarkastus vakuutuksen voimassaolon ajan.'),
      'The check of the extract is valid for 12 months from the date of issue of the extract and the check of the insurance for as long as the insurance is valid.',
      'The check of the extract is valid until further notice and the check of the insurance for as long as the insurance is valid.')
    where document_id = v_doc
      and (position('Otteen tarkastus on voimassa 12 kuukautta' in body) > 0
        or position('valid for 12 months from the date of issue of the extract' in body) > 0);
    get diagnostics v_n = row_count;
    raise notice '% : заменено пунктов %', v_kind, v_n;
  end loop;
end;
$$;
