-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · условия: место машины, которая уже в пути (24.11.2026)
--
-- Под 20261205150000_capacity_on_the_way и 20261205150200_driver_space_retention.
-- Решения владельца 24.11.2026:
--
--   TERMS, раздел 8, пункт «Vapaa tila kuljetuksessa» (номер — какой
--     достался в 20261106220100_legal_groupage, ищем по началу текста):
--     после «место снимается, когда машина прошла начало отрезка» —
--     место машины в пути до следующей выгрузки по слову водителя;
--     точность и подтверждение догруза — на перевозчике; предложение
--     кончается на следующей точке, по истечении слова водителя (12 ч)
--     или когда водитель сообщил пломбу или «мест нет»;
--   PRIVACY 8.4 — сообщения водителей о свободном месте и фото кузова
--     хранятся 90 дней.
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

/* Номер пункта раздела по началу финского текста; нет — ошибка. */
create or replace function pg_temp.path_of(p_doc uuid, p_section integer, p_marker text)
returns integer[]
language plpgsql
as $$
declare
  v_path integer[];
begin
  select c.path into v_path
  from public.legal_clauses c
  where c.document_id = p_doc and c.locale = 'fi' and c.path[1] = p_section and position(p_marker in c.body) = 1
  order by c.path
  limit 1;

  if v_path is null then
    raise exception 'Раздел %: пункт «%» не найден.', p_section, p_marker;
  end if;
  return v_path;
end;
$$;

do $$
declare
  v_terms uuid := pg_temp.draft_of('TERMS');
  v_privacy uuid := pg_temp.draft_of('PRIVACY');
  v_path integer[] := pg_temp.path_of(v_terms, 8, 'Vapaa tila kuljetuksessa:');
begin
  -- TERMS, «Vapaa tila kuljetuksessa»: место машины в пути
  perform pg_temp.swap(v_terms, v_path, 'fi',
    $t$Julkaistu tila poistuu, kun kuljetus on ohittanut osuuden alkupisteen tai päivä on mennyt.$t$,
    $t$Julkaistu tila poistuu, kun kuljetus on ohittanut osuuden alkupisteen tai päivä on mennyt. Kun ajoneuvo on jo matkalla, kuljetusliike voi tarjota sen vapaata tilaa reitin jäljellä olevalle osuudelle seuraavaan purkupaikkaan asti sen vapaan tilan perusteella, jonka kuljettaja on kyseisellä hetkellä ilmoittanut palveluun; lisäkuorma voidaan tällöin noutaa vain ajoneuvon edessä olevalta reitin osalta. Kuljetusliike vastaa tarjoamansa tilan paikkansapitävyydestä ja lisäkuorman vahvistamisesta. Tarjous päättyy, kun ajoneuvo saapuu seuraavaan pysähdyspaikkaan, kun kuljettajan ilmoitus vanhenee (viimeistään 12 tunnin kuluttua ilmoituksesta) tai kun kuljettaja ilmoittaa kuormatilan sinetöidyksi tai täydeksi.$t$);
  perform pg_temp.swap(v_terms, v_path, 'en',
    $t$Published space is removed when the transport has passed the start of the section or the date has passed.$t$,
    $t$Published space is removed when the transport has passed the start of the section or the date has passed. Where the vehicle is already on its way, the carrier may offer its free space on the remaining part of the route up to the next unloading point, on the basis of the free space reported by the driver in the service at that time; the additional load may then only be collected from a point on the route ahead of the vehicle. The carrier is responsible for the accuracy of the space it offers and for confirming the additional load. The offer ends when the vehicle reaches its next stop, when the driver's report expires (no later than 12 hours after it was made) or when the driver reports the load space as sealed or full.$t$);

  -- PRIVACY 2, «Vapaa tila kuljetuksessa» (20261106220100_legal_groupage): слово водителя и фото кузова
  v_path := pg_temp.path_of(v_privacy, 2, 'Vapaa tila kuljetuksessa:');
  perform pg_temp.swap(v_privacy, v_path, 'fi',
    $t$Tiedot säilytetään samoin kuin toimeksiantojen tiedot.$t$,
    $t$Kuljettaja voi ilmoittaa sovelluksessa ajoneuvon vapaan kuormatilan kuljetuksen aikana (vapaat EUR-lavapaikat, onko kuormatila sinetöity ja voiko kuorman päälle kuormata) ja liittää ilmoitukseen kuvan kuormatilasta; tallennamme lisäksi ilmoituksen ajan, kuljettajan, ajoneuvon ja kuljetuksen. Ilmoituksen ja kuvan näkevät vain kuljetusliike ja palvelun ylläpito, ja kuljetusliike käyttää niitä lisäkuormien suunnitteluun; tilaajille näytetään vain kuljetusliikkeen itse julkaisema vapaa tila, ei ilmoitusta eikä kuvaa. Kuljettajan ilmoitukset ja kuvat säilytetään kohdan 8.4 mukaisesti 90 päivää. Muut tiedot säilytetään samoin kuin toimeksiantojen tiedot.$t$);
  perform pg_temp.swap(v_privacy, v_path, 'en',
    $t$The data is kept in the same way as the data of assignments.$t$,
    $t$The driver may report in the app the free load space of the vehicle during a transport (free EUR pallet places, whether the load space is sealed and whether goods may be loaded on top) and attach a photo of the load space to the report; we also record the time of the report, the driver, the vehicle and the transport. Only the carrier and the service administrators see the report and the photo, and the carrier uses them to plan additional loads; customers are shown only the free space that the carrier itself publishes, not the report or the photo. Drivers' reports and photos are kept for 90 days in accordance with clause 8.4. Other data is kept in the same way as the data of assignments.$t$);

  -- PRIVACY 8.4: 90 дней
  perform pg_temp.swap(v_privacy, '{8,4}', 'fi',
    $t$Määräajan umpeuduttua tiedot poistetaan automaattisesti;$t$,
    $t$Kuljettajan ilmoitukset ajoneuvon vapaasta kuormatilasta ja niihin liitetyt kuormatilan kuvat säilytetään 90 päivää ilmoituksesta. Määräajan umpeuduttua tiedot poistetaan automaattisesti;$t$);
  perform pg_temp.swap(v_privacy, '{8,4}', 'en',
    $t$When the period ends, the data is deleted automatically;$t$,
    $t$Drivers' reports of a vehicle's free load space and the photos of the load space attached to them are retained for 90 days from the report. When the period ends, the data is deleted automatically;$t$);
end;
$$;
