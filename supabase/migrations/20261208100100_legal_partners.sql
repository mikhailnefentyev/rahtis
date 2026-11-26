-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · условия и тиетосуоя: партнёрская программа (26.11.2026)
--
-- Под 20261208100000_partners. Партнёр (реселлер), приведший компанию,
-- видит её название, страну, дату одобрения, статус и оплаченные
-- платежи подписки (машины и суммы без НДС по месяцам) — для расчёта
-- своей комиссии. Ни контактов, ни пользователей, ни заказов.
--
--   PRIVACY, раздел 5 («Kenelle tietoja luovutetaan») — пункт «Kumppanit».
--   TERMS, раздел 8 («… laskutus ja maksut») — пункт «Kumppanit».
--
-- Как в прежних правках: черновик (если черновика новее действующей
-- нет — копия действующей; есть — правка идёт в него), пункт
-- добавляется один раз. Активация — решение пользователя.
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
  v_terms uuid := pg_temp.draft_of('TERMS');
  v_no integer;
begin
  if not exists (
    select 1 from public.legal_clauses
    where document_id = v_privacy and locale = 'fi' and body like 'Kumppanit:%'
  ) then
    select coalesce(max(path[2]), 0) + 1 into v_no
    from public.legal_clauses where document_id = v_privacy and cardinality(path) = 2 and path[1] = 5;

    insert into public.legal_clauses (document_id, locale, path, title, body) values
      (v_privacy, 'fi', array[5, v_no], null,
       $t$Kumppanit: jos yritys on tullut palveluun palvelun kumppanin (jälleenmyyjän) kautta, kumppanille näytetään yrityksen nimi, maa, hyväksymispäivä ja tila sekä yrityksen maksamat palvelumaksut (maksullisten autojen määrä ja summat ilman arvonlisäveroa kuukausittain), jotta kumppanin palkkio voidaan laskea. Yrityksen yhteystietoja, käyttäjiä, tilauksia tai muita tietoja kumppanille ei luovuteta.$t$),
      (v_privacy, 'en', array[5, v_no], null,
       $t$Partners: if a company joined the service through a partner (reseller) of the service, the partner is shown the company's name, country, approval date and status, and the subscription payments the company has made (number of paid vehicles and amounts excluding VAT per month), so that the partner's commission can be calculated. The company's contact details, users, orders and other data are not disclosed to the partner.$t$);
  end if;

  if not exists (
    select 1 from public.legal_clauses
    where document_id = v_terms and locale = 'fi' and body like 'Kumppanit:%'
  ) then
    select coalesce(max(path[2]), 0) + 1 into v_no
    from public.legal_clauses where document_id = v_terms and cardinality(path) = 2 and path[1] = 8;

    insert into public.legal_clauses (document_id, locale, path, title, body) values
      (v_terms, 'fi', array[8, v_no], null,
       $t$Kumppanit: kun yritys rekisteröityy palveluun kumppanin linkillä tai koodilla tai ylläpito kirjaa yritykselle kumppanin, kumppani näkee yrityksen nimen, maan, tilan ja yrityksen maksamien palvelumaksujen määrät ilman arvonlisäveroa. Kumppanin palkkio maksetaan Aivomaa Oy:n osuudesta, eikä se vaikuta yrityksen maksuihin.$t$),
      (v_terms, 'en', array[8, v_no], null,
       $t$Partners: when a company registers with a partner's link or code, or the administrators record a partner for the company, the partner sees the company's name, country, status and the amounts of the service fees the company has paid, excluding VAT. The partner's commission is paid out of Aivomaa Oy's share and does not affect the company's charges.$t$);
  end if;
end;
$$;
