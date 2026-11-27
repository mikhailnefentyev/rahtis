-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · тиетосуоя: приглашение водителя в приложение по почте (27.11.2026)
--
-- Перевозчик может отправить водителю приглашение в приложение письмом
-- с платформы (src/lib/drivers/actions.ts, sendInviteEmailAction).
-- Почта водителя уже указана в PRIVACY 2.2 как данные, которые вводит
-- перевозчик, но то, что платформа сама пишет на неё, не сказано нигде.
--
--   PRIVACY, раздел 7 («Sijainti, viestit ja automaatio») — пункт
--   «Kutsu kuljettajasovellukseen sähköpostilla».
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
    where document_id = v_privacy and locale = 'fi' and body like 'Kutsu kuljettajasovellukseen sähköpostilla:%'
  ) then
    select coalesce(max(path[2]), 0) + 1 into v_no
    from public.legal_clauses where document_id = v_privacy and cardinality(path) = 2 and path[1] = 7;

    insert into public.legal_clauses (document_id, locale, path, title, body) values
      (v_privacy, 'fi', array[7, v_no], null,
       $t$Kutsu kuljettajasovellukseen sähköpostilla: kun kuljetusliike pyytää palvelua lähettämään kuljettajalle kutsun sähköpostilla, palvelu lähettää kuljetusliikkeen antamaan kuljettajan sähköpostiosoitteeseen viestin, jossa kerrotaan kutsuvan kuljetusliikkeen nimi sekä kertakäyttöinen kirjautumislinkki ja koodi, jotka ovat voimassa vuorokauden. Osoite tallennetaan kuljettajan tietoihin (kohta 2.2), ja lähetetty viesti kirjataan lähetettyjen sähköpostien lokiin. Vastaukset viestiin ohjautuvat kuljetusliikkeelle. Viesti lähetetään vain kuljetusliikkeen pyynnöstä, ja lähetysten määrää rajoitetaan; muuta sähköpostia kuljettajalle ei tämän perusteella lähetetä.$t$),
      (v_privacy, 'en', array[7, v_no], null,
       $t$Driver app invitation by email: when a carrier asks the service to send a driver an invitation by email, the service sends a message to the driver's email address provided by the carrier, stating the name of the inviting carrier and containing a one-time sign-in link and code that are valid for 24 hours. The address is stored in the driver data (section 2.2), and the message sent is recorded in the log of sent emails. Replies to the message go to the carrier. The message is sent only at the carrier's request and the number of messages is limited; no other email is sent to the driver on this basis.$t$);
  end if;
end;
$$;
