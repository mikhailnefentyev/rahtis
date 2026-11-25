-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · условия: одна компания — заказчик и перевозчик (25.11.2026)
--
-- Под 20261207100000_dual_role. Решение владельца 25.11.2026: вторую
-- роль включает оператор после проверки; нельзя откликаться на свои
-- заказы, перевыставлять взятую перевозку и подсматривать цены через
-- запрос цены; как перевозчик компания отвечает за принятые перевозки;
-- оператор может снять вторую роль.
--
--   TERMS, раздел 6 — новый пункт «Molemmat roolit» / «Both roles».
--
-- Как в прежних правках: черновик (если черновика новее действующей
-- нет — копия действующей; у TERMS черновик уже есть — правка идёт в
-- него), пункт добавляется один раз. Активация — решение пользователя.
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
  v_terms uuid := pg_temp.draft_of('TERMS');
  v_no integer;
begin
  if not exists (
    select 1 from public.legal_clauses
    where document_id = v_terms and locale = 'fi' and body like 'Molemmat roolit:%'
  ) then
    select coalesce(max(path[2]), 0) + 1 into v_no
    from public.legal_clauses where document_id = v_terms and cardinality(path) = 2 and path[1] = 6;

    insert into public.legal_clauses (document_id, locale, path, title, body) values
      (v_terms, 'fi', array[6, v_no], null,
       $t$Molemmat roolit: sama yritys voi toimia palvelussa sekä tilaajana että kuljetusliikkeenä, kun palvelun ylläpito on tarkastanut yrityksen kaluston, liikenneluvan ja vakuutukset ja ottanut toisen roolin käyttöön. Kuljetusliikkeenä yritykseen sovelletaan samoja edellytyksiä kuin muihin kuljetusliikkeisiin, ja se hyväksyy myös kyseisen roolin sopimusehdot. Yritys ei voi tehdä tarjousta omaan toimeksiantoonsa eikä ottaa sitä vastaan. Kuljetusliikkeenä vastaanotettua kuljetusta ei saa myydä edelleen eikä julkaista uudelleen palvelussa tai sen ulkopuolella; palvelu estää julkaisun, kun yrityksellä on kuljetusliikkeenä vastaanotettu, kesken oleva kuljetus, jonka ensimmäinen noutopaikkakunta ja viimeinen toimituspaikkakunta ovat samat ja noutopäivät enintään vuorokauden päässä toisistaan, ellei ylläpito ole sallinut julkaisua. Hintapyyntöjä ei saa käyttää kilpailijoiden hintojen selvittämiseen: 48 tunnin ajan oman hintapyynnön julkaisemisesta yritys ei voi tarjota hintaa muiden hintapyyntöihin, joiden nouto- ja toimitusmaa ovat samat ja noutopaikka enintään 50 kilometrin päässä omasta. Kuljetusliikkeenä vastaanottamistaan kuljetuksista yritys vastaa kuljetusliikkeenä näiden ehtojen, kuljetusliikkeen sopimuksen ja tiekuljetussopimuslain tai CMR-yleissopimuksen mukaisesti. Ylläpito voi poistaa toisen roolin käytöstä, jos näitä ehtoja rikotaan tai edellytykset eivät enää täyty.$t$),
      (v_terms, 'en', array[6, v_no], null,
       $t$Both roles: the same company may act in the service both as a shipper and as a carrier once the service administrators have checked the company's fleet, operator licence and insurance and enabled the second role. As a carrier the company is subject to the same requirements as other carriers and also accepts the contract terms of that role. The company may not make an offer on or accept its own job. A transport accepted as a carrier may not be resold or re-posted in the service or outside it; the service prevents publication while the company has an ongoing transport accepted as a carrier with the same first pickup town and last delivery town and pickup dates no more than one day apart, unless the administrators have allowed the publication. Quote requests may not be used to find out competitors' prices: for 48 hours after publishing its own quote request the company cannot quote on other quote requests with the same pickup and delivery countries and a pickup point within 50 kilometres of its own. The company is liable as a carrier for the transports it accepts as a carrier in accordance with these terms, the carrier agreement and the Finnish Road Transport Contracts Act or the CMR Convention. The administrators may withdraw the second role if these terms are breached or the requirements are no longer met.$t$);
  end if;
end;
$$;
