-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · тиетосуоя: лист ожидания стран (27.11.2026)
--
-- Под 20261208700000_country_waitlist. Компания из страны, где RAHTIS
-- ещё не работает, оставляет на странице заявки страну, название,
-- контакт и согласие получить письмо, когда страна откроется. В PRIVACY
-- этого нет.
--
--   PRIVACY, раздел 2 («Mitä tietoja käsitellään») — пункт
--   «Maiden odotuslista».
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
    where document_id = v_privacy and locale = 'fi' and body like 'Maiden odotuslista:%'
  ) then
    select coalesce(max(path[2]), 0) + 1 into v_no
    from public.legal_clauses where document_id = v_privacy and cardinality(path) = 2 and path[1] = 2;

    insert into public.legal_clauses (document_id, locale, path, title, body) values
      (v_privacy, 'fi', array[2, v_no], null,
       $t$Maiden odotuslista: jos yrityksen maa ei vielä ole palvelun maissa, yritys voi hakemussivulla liittyä odotuslistalle. Tarkoitus on ilmoittaa sähköpostilla, kun RAHTIS avautuu kyseisessä maassa, ja arvioida, mihin maihin palvelua laajennetaan. Listalle tallennetaan maa, yrityksen nimi, sähköpostiosoite, rooli (kuljetusliike, rahdinantaja tai huolitsija tai molemmat), sivuston kieli ja suostumuksen ajankohta sekä vapaaehtoisesti yhteyshenkilön nimi, puhelinnumero, autojen määrä, kommentti ja kumppanin koodi. Käsittely perustuu suostumukseen. Tunnusta tai yritystiliä ei luoda. Tietoja näkee vain palvelun ylläpito. Tiedot poistetaan 24 kuukauden kuluttua tallentamisesta tai heti, kun suostumus perutaan. Suostumuksen voi perua milloin tahansa vastaamalla vahvistusviestiin tai kirjoittamalla osoitteeseen admin@rahtis.eu; peruminen ei vaikuta aiemman käsittelyn lainmukaisuuteen. Lähetyksiä rajoitetaan sähköpostiosoitteen ja IP-osoitteen salatulla tunnisteella; itse IP-osoitetta ei tallenneta listalle.$t$),
      (v_privacy, 'en', array[2, v_no], null,
       $t$Country waitlist: if a company's country is not yet among the service's countries, the company can join a waitlist on the application page. The purpose is to notify it by email when RAHTIS opens in that country and to assess which countries the service expands to. The list stores the country, the company name, the email address, the role (carrier, shipper or forwarder, or both), the site language and the time of consent, and optionally the contact person's name, phone number, number of vehicles, a comment and a partner code. The processing is based on consent. No login or company account is created. Only the service administrators see the data. The data is deleted 24 months after it was stored, or as soon as consent is withdrawn. Consent can be withdrawn at any time by replying to the confirmation email or by writing to admin@rahtis.eu; withdrawal does not affect the lawfulness of earlier processing. Submissions are rate-limited using a keyed fingerprint of the email address and the IP address; the IP address itself is not stored on the list.$t$);
  end if;
end;
$$;
