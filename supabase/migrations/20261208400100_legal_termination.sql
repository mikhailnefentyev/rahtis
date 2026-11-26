-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · условия: пользователь заканчивает пользование (26.11.2026)
--
-- Под 20261208400000_subscription_refunds. В действующих условиях
-- раздел 11 говорит только об ограничении доступа со стороны Aivomaa
-- Oy; о прекращении по желанию клиента пункта нет, а 8.5 говорит лишь,
-- что годовой сбор не возвращается при меньшем числе машин.
--
--   TERMS, раздел 11 — новый пункт «Palvelun käytön lopettaminen» /
--   «Ending use of the service»: закончить можно в любой момент (кнопка
--   «Lopeta palvelun käyttö» в настройках компании или admin@rahtis.eu);
--   месячный сбор — по последний месяц пользования включительно; год
--   вперёд не возвращается, кроме пропорционального возврата за
--   неиспользованные полные месяцы, если Aivomaa Oy прекращает доступ не
--   по вине клиента или сервис был существенно недоступен; возврат —
--   кредит-нотой (hyvityslasku).
--   TERMS, раздел 11 — заголовок дополнен словом «lopettaminen».
--   TERMS, 8.5 — оговорка «кроме случаев пункта о прекращении».
--
-- Условия существуют на fi и en (13.4: «laadittu suomeksi ja
-- englanniksi»). Как в прежних правках: черновик (если черновика новее
-- действующей нет — копия действующей; есть — правка идёт в него),
-- каждая правка один раз. Активация — решение владельца в /admin/legal.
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
  /* Новый пункт в конце раздела 11. */
  if not exists (
    select 1 from public.legal_clauses
    where document_id = v_terms and locale = 'fi' and body like 'Palvelun käytön lopettaminen:%'
  ) then
    select coalesce(max(path[2]), 0) + 1 into v_no
    from public.legal_clauses where document_id = v_terms and cardinality(path) = 2 and path[1] = 11;

    insert into public.legal_clauses (document_id, locale, path, title, body) values
      (v_terms, 'fi', array[11, v_no], null,
       $t$Palvelun käytön lopettaminen: yritys voi lopettaa palvelun käytön ja pyytää käyttöoikeutensa päättämistä milloin tahansa ilman irtisanomisaikaa. Pyynnön voi tehdä palvelussa yrityksen asetuksista painikkeella Lopeta palvelun käyttö tai sähköpostitse osoitteeseen admin@rahtis.eu, ja pyynnössä voi ilmoittaa viimeisen käyttöpäivän. Käyttöoikeus päättyy, kun Aivomaa Oy on käsitellyt pyynnön, kuitenkin aikaisintaan ilmoitettuna viimeisenä käyttöpäivänä. Kuukausimaksu kertyy kohdan 8.5 mukaisesti jokaiselta kalenterikuukaudelta, jonka aikana palvelua on käytetty, myös viimeiseltä käyttökuukaudelta, ja se laskutetaan kuukauden päätyttyä tavalliseen tapaan. Etukäteen maksettua vuosimaksua ei palauteta, kun yritys lopettaa palvelun käytön. Jos Aivomaa Oy kuitenkin päättää yrityksen käyttöoikeuden muusta kuin yrityksestä johtuvasta syystä tai palvelu on ollut olennaisilta osin käyttökelvoton muusta kuin yrityksestä johtuvasta syystä, Aivomaa Oy palauttaa vuosimaksusta käyttämättä jääneitä kokonaisia kalenterikuukausia vastaavan osuuden, eli vuosimaksun ilman arvonlisäveroa kerrottuna käyttämättömien kuukausien määrällä ja jaettuna kahdellatoista. Palautus tehdään hyvityslaskulla, jonka arvonlisävero määräytyy alkuperäisen laskun mukaan, ja hyvitetty summa maksetaan yrityksen ilmoittamalle pankkitilille. Käytön lopettaminen ei poista jo kertyneitä eikä erääntyneitä maksuja, ja tiedot säilytetään kohdan 11.1 mukaisesti lain vaatiman ajan.$t$),
      (v_terms, 'en', array[11, v_no], null,
       $t$Ending use of the service: the company may stop using the service and request that its access be closed at any time without a notice period. The request can be made in the service from the company settings with the button Stop using the service, or by email to admin@rahtis.eu, and the request may state the last day of use. Access ends when Aivomaa Oy has processed the request, but not before the stated last day of use. The monthly fee accrues in accordance with clause 8.5 for every calendar month during which the service has been used, including the last month of use, and it is invoiced after the end of the month in the usual way. An annual fee paid in advance is not refunded when the company stops using the service. However, if Aivomaa Oy closes the company's access for a reason not attributable to the company, or the service has been unusable in material respects for a reason not attributable to the company, Aivomaa Oy refunds the share of the annual fee corresponding to the full calendar months left unused, that is, the annual fee excluding value added tax multiplied by the number of unused months and divided by twelve. The refund is made by a credit note whose value added tax follows the original invoice, and the credited amount is paid to the bank account notified by the company. Ending use does not cancel fees that have already accrued or fallen due, and data are retained for the period required by law in accordance with clause 11.1.$t$);
  end if;

  /* Заголовок раздела 11. */
  update public.legal_clauses
  set title = 'Käytön rajoittaminen, lopettaminen ja muutoksenhaku'
  where document_id = v_terms and locale = 'fi' and path = array[11] and title = 'Käytön rajoittaminen ja muutoksenhaku';

  update public.legal_clauses
  set title = 'Restricting and ending access and seeking review'
  where document_id = v_terms and locale = 'en' and path = array[11] and title = 'Restricting access and seeking review';

  /* 8.5: годовой сбор не возвращается — кроме случаев нового пункта. */
  update public.legal_clauses
  set body = replace(body,
    'jos ajoneuvoja on vähemmän, vuosimaksua ei palauteta.',
    'jos ajoneuvoja on vähemmän, vuosimaksua ei palauteta. Vuosimaksua ei palauteta muutoinkaan, lukuun ottamatta kohdassa Palvelun käytön lopettaminen mainittuja tilanteita.')
  where document_id = v_terms and locale = 'fi' and path = array[8, 5]
    and body like '%jos ajoneuvoja on vähemmän, vuosimaksua ei palauteta.%'
    and body not like '%Palvelun käytön lopettaminen%';

  update public.legal_clauses
  set body = replace(body,
    'if there are fewer vehicles, the annual fee is not refunded.',
    'if there are fewer vehicles, the annual fee is not refunded. Nor is the annual fee otherwise refunded, except in the situations described in the clause Ending use of the service.')
  where document_id = v_terms and locale = 'en' and path = array[8, 5]
    and body like '%if there are fewer vehicles, the annual fee is not refunded.%'
    and body not like '%Ending use of the service%';
end;
$$;
