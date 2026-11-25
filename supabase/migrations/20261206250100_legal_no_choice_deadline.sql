-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · условия: у выбора заказчика нет срока (25.11.2026)
--
-- Под 20261206250000_no_choice_deadline. Решения владельца 25.11.2026:
-- у заказчика нет срока на выбор предложения (для любого заказа стола,
-- не только запроса цены); выбранный перевозчик подтверждает за 15
-- минут, иначе выбор снимается, а остальные предложения остаются
-- заказчику.
--
--   TERMS 6.3 — правится текст, каким он станет после
--   20261206240200_legal_quotes (тот же черновик): фраза о 15 минутах
--   «для обоих решений» и добавленная там фраза о запросе цены
--   заменяются одной новой формулировкой.
--
-- Как в прежних правках: черновик (если черновика новее действующей
-- нет — копия действующей), замена фраз; уже заменено — ничего; нет ни
-- старой, ни новой — ошибка. Активация — решение пользователя.
-- ═══════════════════════════════════════════════════════════════════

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

/* Замена фразы в пункте. Новая уже стоит — ничего; нет ни старой, ни новой — ошибка. */
create or replace function pg_temp.swap(p_doc uuid, p_path integer[], p_locale text, p_from text, p_to text)
returns void
language plpgsql
as $$
begin
  if exists (
    select 1 from public.legal_clauses
    where document_id = p_doc and path = p_path and locale = p_locale and position(p_to in body) > 0
  ) then
    return;
  end if;

  update public.legal_clauses
  set body = replace(body, p_from, p_to)
  where document_id = p_doc and path = p_path and locale = p_locale and position(p_from in body) > 0;

  if not found then
    raise exception 'Пункт % (%): фрагмент не найден: %', array_to_string(p_path, '.'), p_locale, left(p_from, 60);
  end if;
end;
$$;

do $$
declare
  v_terms uuid := pg_temp.draft_of('TERMS');
begin
  -- TERMS 6.3 — срок выбора и подтверждения
  perform pg_temp.swap(v_terms, '{6,3}', 'fi',
    $t$Kummallakin päätöksellä on 15 minuutin määräaika, jonka jälkeen keikka palaa tarjottavaksi. Hintapyynnössä tilaajan valinnalla ei ole määräaikaa: tarjoukset ovat voimassa, kunnes tilaaja valitsee yhden niistä tai kuljetusliike peruu omansa.$t$,
    $t$Tilaajan valinnalla ei ole määräaikaa: tarjoukset ovat voimassa, kunnes tilaaja valitsee yhden niistä tai hylkää ne, ja hintapyynnössä kuljetusliike voi perua oman tarjouksensa. Valitun kuljetusliikkeen on vahvistettava työ 15 minuutin kuluessa valinnasta. Jos se ei vahvista työtä määräajassa tai kieltäytyy siitä, valinta raukeaa ja muut tarjoukset jäävät tilaajan valittaviksi; jos muita tarjouksia ei ole, keikka palaa tarjottavaksi.$t$);
  perform pg_temp.swap(v_terms, '{6,3}', 'en',
    $t$Each decision has a deadline of 15 minutes, after which the job returns to the table. In a quote request the shipper's selection has no deadline: the offers stand until the shipper selects one of them or a carrier withdraws its own.$t$,
    $t$The shipper's selection has no deadline: the offers stand until the shipper selects one of them or rejects them, and in a quote request a carrier may withdraw its own offer. The selected carrier must confirm the work within 15 minutes of the selection. If it does not confirm in time or declines, the selection lapses and the other offers remain available for the shipper to select; if there are no other offers, the job returns to the table.$t$);
end;
$$;
