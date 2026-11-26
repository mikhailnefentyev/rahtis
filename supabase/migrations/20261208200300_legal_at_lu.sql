-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · условия: рассрочка в Австрии и Люксембурге (26.11.2026)
--
-- Под 20261208200200_at_lu_installments. Решение владельца 26.11.2026 —
-- открыть раздел в AT и LU; шаблоны договоров (contractText/at.ts по ABGB,
-- lu.ts по Code civil и Code de commerce Люксембурга) — черновики, местный
-- юрист их не проверял.
--
--   TERMS, раздел 8 — пункт «Osamaksukauppa Itävallassa ja Luxemburgissa» /
--   «Instalment sales in Austria and Luxembourg»: по какому праву шаблон,
--   что он не проверен местным юристом и что стороны отвечают за договор.
--
-- Как в прежних правках: черновик (если черновика новее действующей
-- нет — копия действующей; если есть — правка идёт в него), пункт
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
  v_terms uuid := pg_temp.draft_of('TERMS');
  v_no integer;
begin
  if not exists (
    select 1 from public.legal_clauses
    where document_id = v_terms and locale = 'fi' and body like 'Osamaksukauppa Itävallassa ja Luxemburgissa:%'
  ) then
    select coalesce(max(path[2]), 0) + 1 into v_no
    from public.legal_clauses where document_id = v_terms and cardinality(path) = 2 and path[1] = 8;

    insert into public.legal_clauses (document_id, locale, path, title, body) values
      (v_terms, 'fi', array[8, v_no], null,
       $t$Osamaksukauppa Itävallassa ja Luxemburgissa: kun myyjä ja ostaja ovat itävaltalaisia yrityksiä, palvelu muodostaa sopimuspohjan Itävallan lain mukaisesta kaupasta omistuksenpidätysehdoin (Kauf unter Eigentumsvorbehalt, ABGB 1063 §) saksaksi; kun ne ovat luxemburgilaisia yrityksiä, sopimuspohjan Luxemburgin lain mukaisesta osamaksukaupasta omistuksenpidätysehdoin (vente à tempérament avec clause de réserve de propriété) ranskaksi. Kumpaakaan pohjaa ei ole tarkastanut kyseisen maan asianajaja tai veroneuvoja. Pohja on apuväline: osapuolet vastaavat sopimuksen sisällöstä, sen pätevyydestä ja allekirjoittamisesta sekä kaupan verotuksesta, ja niiden on syytä tarkistaa sopimus paikalliselta asiantuntijalta ennen allekirjoittamista. Aivomaa Oy ei ole kaupan osapuoli.$t$),
      (v_terms, 'en', array[8, v_no], null,
       $t$Instalment sales in Austria and Luxembourg: where the seller and the buyer are Austrian companies, the service produces a contract template under Austrian law for a sale with retention of title (Kauf unter Eigentumsvorbehalt, § 1063 ABGB) in German; where they are Luxembourg companies, a template under Luxembourg law for an instalment sale with a retention of title clause (vente à tempérament avec clause de réserve de propriété) in French. Neither template has been reviewed by a lawyer or tax adviser of that country. The template is an aid: the parties are responsible for the content, validity and signing of the contract and for the taxation of the sale, and should have the contract checked by a local adviser before signing. Aivomaa Oy is not a party to the sale.$t$);
  end if;
end;
$$;
