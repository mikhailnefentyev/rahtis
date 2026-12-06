-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · сроки хранения расходов, аварий и оценок площадок (07.12.2026)
--
-- Этапы 2, 4 и 8 приложения водителя завели driver_expenses (чеки в
-- fuel-docs), driver_incidents (фото в incident-docs) и place_ratings без
-- срока хранения и без пунктов в политике. Сроки — решение владельца
-- 07.12.2026:
--   · расходы с чеками — 24 месяца с даты расхода (как заправки);
--   · аварии и «чуть не случилось» с фото — 6 лет с конца года события
--     (как документы рейса: страховая и споры);
--   · оценки площадок — 24 месяца с последней правки.
-- Удаляет ежедневный маршрут /api/retention/photos: сначала файлы, потом
-- строки (как у заправок и дефектов). Здесь — кандидаты и политика.
-- Политика — в черновик PRIVACY; активация — решение пользователя.
-- ═══════════════════════════════════════════════════════════════════

create or replace function public.retention_expense_candidates(p_limit integer default 500)
returns table (id uuid, storage_path text)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, e.receipt_path
  from public.driver_expenses e
  where e.spent_at < now() - interval '24 months'
  order by e.spent_at
  limit greatest(1, least(p_limit, 1000));
$$;

revoke all on function public.retention_expense_candidates(integer) from public, anon, authenticated;
grant execute on function public.retention_expense_candidates(integer) to service_role;

create or replace function public.retention_incident_candidates(p_limit integer default 500)
returns table (id uuid, photos text[])
language sql
stable
security definer
set search_path = ''
as $$
  select i.id, i.photos
  from public.driver_incidents i
  /* Шесть лет с конца года события: 2026 → удаляется с 1.1.2033. */
  where date_trunc('year', i.occurred_at) + interval '7 years' <= now()
  order by i.occurred_at
  limit greatest(1, least(p_limit, 1000));
$$;

revoke all on function public.retention_incident_candidates(integer) from public, anon, authenticated;
grant execute on function public.retention_incident_candidates(integer) to service_role;

create index if not exists place_ratings_updated on public.place_ratings (updated_at);

/* Оценки площадок: файлов нет — удаляет сама база пачкой (как осмотры). */
create or replace function public.retention_purge_place_ratings(p_limit integer default 2000)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  delete from public.place_ratings
  where id in (
    select r.id from public.place_ratings r
    where r.updated_at < now() - interval '24 months'
    order by r.updated_at
    limit greatest(1, least(p_limit, 5000))
  );
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

revoke all on function public.retention_purge_place_ratings(integer) from public, anon, authenticated;
grant execute on function public.retention_purge_place_ratings(integer) to service_role;


-- ── Политика: 2.33–2.35 и сроки в 8.4 (черновик) ────────────────────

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
  v_doc uuid := pg_temp.draft_of('PRIVACY');
begin
  /* Уже дополнен (повторный прогон) — ничего не делаем. */
  if exists (select 1 from public.legal_clauses where document_id = v_doc and path = '{2,33}') then
    return;
  end if;

  if exists (select 1 from public.legal_clauses where document_id = v_doc and path in ('{2,34}', '{2,35}'))
     or not exists (select 1 from public.legal_clauses where document_id = v_doc and path = '{2,32}') then
    raise exception 'PRIVACY: раздел 2 не такой, как ожидалось.';
  end if;

  insert into public.legal_clauses (document_id, locale, path, title, body) values
  (v_doc, 'fi', '{2,33}', null,
   'Kuljettajan kulut: kuljettaja voi kirjata sovelluksessa työssä maksamansa kulun, kuten pysäköinnin, tiemaksun, lautan, pesun tai sakon, jolloin tallennetaan ajoneuvo, aika, kululaji, summa, arvonlisävero, valuutta, maa, myyjä, huomautus, kuitin kuva, maksaja ja tieto korvaamisesta. Kuljetusliike näkee kuljettajiensa kulut, ja summa kirjataan myös ajoneuvon kuluihin.'),
  (v_doc, 'en', '{2,33}', null,
   'Driver expenses: a driver may record in the app an expense paid during work, such as parking, a road toll, a ferry, a wash or a fine, in which case the vehicle, the time, the category, the amount, the VAT, the currency, the country, the seller, a note, a photo of the receipt, who paid and whether the expense has been reimbursed are stored. The carrier sees its drivers'' expenses, and the amount is also entered in the costs of the vehicle.'),
  (v_doc, 'fi', '{2,34}', null,
   'Onnettomuus- ja läheltä piti -ilmoitukset: kuljettaja voi ilmoittaa sovelluksessa onnettomuudesta tai vaaratilanteesta, jolloin tallennetaan aika, paikka ja koordinaatit, kuvaus, tieto loukkaantumisista, poliisin paikallaolosta ja ajoneuvon ajokunnosta, kuljettajan antamat vastapuolen ja todistajien tiedot, ajoneuvo ja keikka sekä enintään 12 kuvaa. Loukkaantumisista tallennetaan vain tieto siitä, loukkaantuiko joku; kuvaukseen ei pidä kirjoittaa terveystietoja enempää kuin on tarpeen. Ilmoitus näytetään kuljetusliikkeelle, joka käyttää sitä vakuutus- ja vahinkoasioiden hoitamiseen.'),
  (v_doc, 'en', '{2,34}', null,
   'Accident and near-miss reports: a driver may report an accident or a dangerous situation in the app, in which case the time, the place and its coordinates, the description, whether anyone was injured, whether the police attended and whether the vehicle can be driven, the details of the other party and of witnesses given by the driver, the vehicle and the job, and up to 12 photographs are stored. About injuries, only whether someone was injured is recorded; the description should not contain more health information than necessary. The report is shown to the carrier, which uses it to handle insurance and damage matters.'),
  (v_doc, 'fi', '{2,35}', null,
   'Kuormauspaikkojen arviot: valmiin pysähdyksen jälkeen kuljettaja voi arvioida paikan (tähdet, WC, rekan pysäköinti ja kommentti). Tähtiarvio sekä tiedot WC:stä ja pysäköinnistä näytetään kaikkien kuljetusliikkeiden kuljettajille vain yhteenvetona ilman nimiä; kommentin näkee vain kuljettajan oma kuljetusliike. Paikalla tavallisesti kuluva aika lasketaan pysähdysten saapumis- ja valmistumisajoista ilman kuljettajien nimiä.'),
  (v_doc, 'en', '{2,35}', null,
   'Ratings of loading places: after a completed stop, a driver may rate the place (stars, toilet, truck parking and a comment). The star rating and the toilet and parking information are shown to the drivers of all carriers only as a summary without names; the comment is visible only to the driver''s own carrier. The usual time spent at the place is calculated from the arrival and completion times of stops without the drivers'' names.');

  update public.legal_clauses
  set body = replace(body,
      'Määräajan umpeuduttua tiedot poistetaan automaattisesti;',
      'Kohdan 2.33 kulut kuittikuvineen säilytetään 24 kuukautta kulun ajankohdasta, kohdan 2.34 ilmoitukset kuvineen kuusi vuotta tapahtumavuoden päättymisestä ja kohdan 2.35 arviot 24 kuukautta arvion antamisesta tai muuttamisesta. Määräajan umpeuduttua tiedot poistetaan automaattisesti;')
  where document_id = v_doc and locale = 'fi' and path = '{8,4}';

  update public.legal_clauses
  set body = replace(body,
      'When the period ends, the data is deleted automatically;',
      'The expenses of clause 2.33 and their receipt photos are retained for 24 months from the expense, the reports of clause 2.34 and their photos for six years from the end of the year of the event, and the ratings of clause 2.35 for 24 months from when the rating was given or last changed. When the period ends, the data is deleted automatically;')
  where document_id = v_doc and locale = 'en' and path = '{8,4}';

  if not exists (select 1 from public.legal_clauses where document_id = v_doc and locale = 'fi' and path = '{8,4}' and body like '%kohdan 2.34%')
     or not exists (select 1 from public.legal_clauses where document_id = v_doc and locale = 'en' and path = '{8,4}' and body like '%clause 2.34%') then
    raise exception 'PRIVACY: пункт 8.4 не найден или изменён.';
  end if;
end;
$$;
