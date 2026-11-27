-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · тиетосуоя: предложения водителей для карты (27.11.2026)
--
-- Водитель может предложить новое место на карте или исправление
-- (20261208600100_driver_place_suggestions). В предложении — точка на
-- карте (по месту телефона в момент отправки или выбранная на карте),
-- ответы формы, комментарий и необязательное фото. В PRIVACY этого нет.
--
--   PRIVACY, раздел 7 («Sijainti, viestit ja automaatio») — пункт
--   «Paikkaehdotukset kartalle».
--
-- Как в прежних правках: черновик (если черновика новее действующей
-- нет — копия действующей; есть — правка идёт в него), пункт
-- добавляется один раз. Активация — решение владельца.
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

do $$
declare
  v_privacy uuid := pg_temp.draft_of('PRIVACY');
  v_no integer;
begin
  if not exists (
    select 1 from public.legal_clauses
    where document_id = v_privacy and locale = 'fi' and body like 'Paikkaehdotukset kartalle:%'
  ) then
    select coalesce(max(path[2]), 0) + 1 into v_no
    from public.legal_clauses where document_id = v_privacy and cardinality(path) = 2 and path[1] = 7;

    insert into public.legal_clauses (document_id, locale, path, title, body) values
      (v_privacy, 'fi', array[7, v_no], null,
       $t$Paikkaehdotukset kartalle: kuljettaja voi ehdottaa kuljettajasovelluksen karttaan uutta paikkaa (esimerkiksi pysäköinti, tankkaus tai lataus) tai korjausta olemassa olevaan paikkaan. Ehdotukseen tallennetaan ehdotetun paikan sijainti (puhelimen sijainti lähetyshetkellä tai kuljettajan kartalta valitsema kohta – ei reittiä eikä sijaintihistoriaa), kuljettajan vastaukset, kommentti ja vapaaehtoinen valokuva, josta poistetaan kuvan metatiedot ennen lähetystä, sekä kuljettajan ja kuljetusliikkeen tunniste. Ehdotukset näkee vain kuljettaja itse ja palvelun ylläpitäjä, joka tarkistaa ne viikoittain; kuljetusliike ei näe niitä. Julkaistu paikka näkyy kaikille kuljettajasovelluksen käyttäjille ilman tietoa ehdottajasta. Hylätyt ehdotukset ja niiden kuvat poistetaan 90 päivän kuluttua päätöksestä, julkaistut säilytetään paikan alkuperän osoittamiseksi niin kauan kuin paikka on kartalla. Ehdotuksia rajoitetaan 20:een vuorokaudessa kuljettajaa kohden.$t$),
      (v_privacy, 'en', array[7, v_no], null,
       $t$Place suggestions for the map: a driver can suggest a new place for the driver app map (for example parking, fuel or charging) or a correction to an existing place. A suggestion stores the location of the suggested place (the phone's location at the moment of sending or a point the driver picks on the map – no route and no location history), the driver's answers, a comment and an optional photo whose metadata is removed before sending, together with the driver and carrier identifiers. Suggestions are visible only to the driver and to the service administrator, who reviews them weekly; the carrier does not see them. A published place is shown to all driver app users without information about who suggested it. Rejected suggestions and their photos are deleted 90 days after the decision; published ones are kept to show the origin of the place for as long as the place is on the map. Suggestions are limited to 20 per driver per day.$t$);
  end if;
end;
$$;
