-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · условия: запрос цены на столе (25.11.2026)
--
-- Под 20261206240000_board_no_expiry_quotes. Решения владельца
-- 25.11.2026: заказчик может не назначать цену, а запросить её —
-- перевозчики предлагают цену, заказчик выбирает; на запрос цены
-- принимается до десяти предложений; у выбора нет 15-минутного срока.
--
--   TERMS 6.2 — «не больше трёх предложений» дополнено запросом цены;
--   TERMS 6.3 — срок 15 минут: у выбора по запросу цены его нет.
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
  -- TERMS 6.2 — сколько предложений принимается
  perform pg_temp.swap(v_terms, '{6,2}', 'fi',
    $t$Tarjouspöydällä yhtä toimeksiantoa kohti otetaan enintään kolme tarjousta.$t$,
    $t$Tarjouspöydällä yhtä toimeksiantoa kohti otetaan enintään kolme tarjousta. Tilaaja voi myös jättää hinnan avoimeksi ja pyytää hintaa (hintapyyntö); silloin kuljetusliikkeet ilmoittavat tarjouksessaan hintansa toimeksiannon valuutassa ilman arvonlisäveroa, ja tarjouksia otetaan enintään kymmenen. Kuljetusliike voi muuttaa hintaansa tai perua tarjouksensa, kunnes tilaaja on valinnut tarjouksen. Valitun tarjouksen hinta on toimeksiannon hinta.$t$);
  perform pg_temp.swap(v_terms, '{6,2}', 'en',
    $t$On the offer table at most three offers are taken per job.$t$,
    $t$On the offer table at most three offers are taken per job. The shipper may also leave the price open and request a quote; carriers then state their price in their offer in the currency of the job, excluding value added tax, and at most ten offers are taken. A carrier may change its price or withdraw its offer until the shipper has selected an offer. The price of the selected offer is the price of the job.$t$);

  -- TERMS 6.3 — срок выбора
  perform pg_temp.swap(v_terms, '{6,3}', 'fi',
    $t$Kummallakin päätöksellä on 15 minuutin määräaika, jonka jälkeen keikka palaa tarjottavaksi.$t$,
    $t$Kummallakin päätöksellä on 15 minuutin määräaika, jonka jälkeen keikka palaa tarjottavaksi. Hintapyynnössä tilaajan valinnalla ei ole määräaikaa: tarjoukset ovat voimassa, kunnes tilaaja valitsee yhden niistä tai kuljetusliike peruu omansa.$t$);
  perform pg_temp.swap(v_terms, '{6,3}', 'en',
    $t$Each decision has a deadline of 15 minutes, after which the job returns to the table.$t$,
    $t$Each decision has a deadline of 15 minutes, after which the job returns to the table. In a quote request the shipper's selection has no deadline: the offers stand until the shipper selects one of them or a carrier withdraws its own.$t$);
end;
$$;
