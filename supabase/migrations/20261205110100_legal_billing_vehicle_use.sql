-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · условия: какие машины входят в подписку (24.11.2026)
--
-- Под 20261205110000_billing_vehicle_use. Решение владельца 24.11.2026:
-- машина платная за календарный месяц, если в этом месяце ею пользовались
-- в RAHTIS — закрытый рейс или работа на объекте, приложение водителя
-- или записи по ней (топливо, расходы, обслуживание, пробег, GPS).
-- Прежде — только машины с рейсом, отмеченным выполненным.
--
--   TERMS 8.5 — определение платной машины;
--   CARRIER_AGREEMENT 3.2 — то же; 3.3 и 3.6 — без «выполненных
--     заданий» как основы платы.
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
  v_carrier uuid := pg_temp.draft_of('CARRIER_AGREEMENT');
  /* Определение — одно на оба документа. */
  v_def_fi text := $t$Ajoneuvoa on käytetty palvelussa kalenterikuukauden aikana, kun sillä on kuukauden aikana ajettu kuljetus, joka on merkitty palvelussa valmiiksi, tai tehty työmaatyötä, kun sitä on käytetty kuljettajasovelluksessa tai kun sille on kirjattu palveluun tietoja, kuten tankkauksia, kuluja, huoltoja, matkamittarilukemia tai GPS-paikannustietoja.$t$;
  v_def_en text := $t$A vehicle has been used in the service in a calendar month when, during that month, it has performed a transport marked as completed in the service or worksite work, it has been used in the driver app, or records have been kept for it in the service, such as refuelling, costs, maintenance, odometer readings or GPS positioning data.$t$;
begin
  -- TERMS 8.5
  perform pg_temp.swap(v_terms, '{8,5}', 'fi',
    $t$ajoneuvoista, joilla on kyseisen kuukauden aikana merkitty valmiiksi vähintään yksi keikka; muista palveluun rekisteröidyistä ajoneuvoista ei makseta.$t$,
    $t$ajoneuvoista, joita on kyseisen kuukauden aikana käytetty RAHTIS-palvelussa. $t$ || v_def_fi || $t$ Muista palveluun rekisteröidyistä ajoneuvoista ei makseta.$t$);
  perform pg_temp.swap(v_terms, '{8,5}', 'en',
    $t$for the vehicles that have at least one job marked complete during that month; no fee is charged for the other vehicles registered in the service.$t$,
    $t$for the vehicles used in the RAHTIS service during that month. $t$ || v_def_en || $t$ No fee is charged for the other vehicles registered in the service.$t$);

  -- CARRIER_AGREEMENT 3.2
  perform pg_temp.swap(v_carrier, '{3,2}', 'fi',
    $t$ajoneuvoista, joilla on kyseisen kuukauden aikana merkitty valmiiksi vähintään yksi RAHTIS-palvelussa käsitelty toimeksianto, 14,90 euroa$t$,
    $t$ajoneuvoista, joita on kyseisen kuukauden aikana käytetty RAHTIS-palvelussa, 14,90 euroa$t$);
  perform pg_temp.swap(v_carrier, '{3,2}', 'fi',
    $t$Pelkästään palveluun rekisteröidystä ajoneuvosta ei makseta.$t$,
    v_def_fi || $t$ Pelkästään palveluun rekisteröidystä ajoneuvosta ei makseta.$t$);
  perform pg_temp.swap(v_carrier, '{3,2}', 'en',
    $t$for the vehicles that have at least one assignment handled in the RAHTIS service marked as completed during that month, 14.90 euros$t$,
    $t$for the vehicles used in the RAHTIS service during that month, 14.90 euros$t$);
  perform pg_temp.swap(v_carrier, '{3,2}', 'en',
    $t$No fee is paid for a vehicle merely registered in the service.$t$,
    v_def_en || $t$ No fee is paid for a vehicle merely registered in the service.$t$);

  -- CARRIER_AGREEMENT 3.3
  perform pg_temp.swap(v_carrier, '{3,3}', 'fi',
    $t$ajoneuvo, jolla on kuukauden aikana valmiiksi merkitty toimeksianto, otetaan huomioon kuukausimaksussa kohdan 3.2 mukaisesti.$t$,
    $t$toimeksiannon ajanut ajoneuvo otetaan huomioon kuukausimaksussa kohdan 3.2 mukaisesti.$t$);
  perform pg_temp.swap(v_carrier, '{3,3}', 'en',
    $t$a vehicle with an assignment marked as completed during the month is taken into account in the monthly fee as set out in section 3.2.$t$,
    $t$the vehicle that performs the assignment is taken into account in the monthly fee as set out in section 3.2.$t$);

  -- CARRIER_AGREEMENT 3.6
  perform pg_temp.swap(v_carrier, '{3,6}', 'fi',
    $t$lasketaan kyseisen kuukauden aikana valmiiksi merkityistä toimeksiannoista sinä kuukautena$t$,
    $t$lasketaan kyseisen kuukauden aikana palvelussa käytetyistä ajoneuvoista sinä kuukautena$t$);
  perform pg_temp.swap(v_carrier, '{3,6}', 'en',
    $t$is calculated from the assignments marked as completed during that month at the price$t$,
    $t$is calculated from the vehicles used in the service during that month at the price$t$);
end;
$$;
