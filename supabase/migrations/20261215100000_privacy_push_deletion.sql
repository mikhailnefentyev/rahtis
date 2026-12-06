-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · политика: push-уведомления, Firebase и удаление аккаунта
-- водителя (07.12.2026)
--
-- Перед выпуском RAHTIS Driver в App Store и Google Play: магазины
-- сверяют политику с анкетами о данных. Что делает приложение:
--   · веб-версия хранит подписку push браузера (адрес службы и ключи),
--     приложение из магазинов — токен Firebase Cloud Messaging, платформу
--     и язык (driver_push_subscriptions, driver_native_push_tokens);
--   · уведомления идут через Google FCM, на iPhone — через Apple APNs;
--   · токен удаляется при выключении уведомлений, выходе, удалении
--     аккаунта и когда служба push отвечает, что его больше нет;
--   · Firebase Analytics выключен (AndroidManifest), сбора нет;
--   · карточка следующей точки на экране блокировки собирается в телефоне;
--   · удаление аккаунта: кнопка в профиле или письмо по инструкции
--     www.rahtis.eu/<язык>/delete-account; удаляется вход и токены,
--     записи перевозчика остаются по срокам раздела 8.
--
-- Новые пункты 7.6 и 7.7, поставщик в 5.2, передача в 6.2, ссылка из 9.2.
-- Черновик PRIVACY; активация — решение пользователя.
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
  v_doc uuid := pg_temp.draft_of('PRIVACY');
begin
  /* Уже дополнен (повторный прогон) — ничего не делаем. */
  if exists (select 1 from public.legal_clauses where document_id = v_doc and path = '{7,6}') then
    return;
  end if;

  if exists (select 1 from public.legal_clauses where document_id = v_doc and path in ('{7,6}', '{7,7}'))
     or not exists (select 1 from public.legal_clauses where document_id = v_doc and path = '{7,5}') then
    raise exception 'PRIVACY: раздел 7 не такой, как ожидалось.';
  end if;

  insert into public.legal_clauses (document_id, locale, path, title, body) values
  (v_doc, 'fi', '{7,6}', null,
   'Ilmoitukset ja sovelluskauppojen sovellus: jos kuljettaja sallii ilmoitukset, palvelu tallentaa laitekohtaisen ilmoitusosoitteen. Selainversiossa tallennetaan selaimen push-palvelun osoite ja sen salausavaimet; App Storesta tai Google Playsta asennetussa RAHTIS Driver -sovelluksessa tallennetaan Firebase Cloud Messaging -tunniste, alusta (iOS tai Android) ja sovelluksen kieli. Ilmoitukset välitetään Googlen Firebase Cloud Messaging -palvelun kautta, iPhonessa lisäksi Applen Apple Push Notification -palvelun kautta, ja selaimessa selaimen valmistajan push-palvelun kautta. Ilmoitus sisältää lyhyen tekstin keikasta, esimerkiksi uudesta keikasta tai reitin muutoksesta. Tunniste poistetaan, kun kuljettaja poistaa ilmoitukset käytöstä, kirjautuu ulos laitteelta tai poistaa tilinsä, tai kun push-palvelu ilmoittaa, ettei tunniste ole enää voimassa. Firebase Analyticsia tai muuta Firebasen käytön seurantaa ei käytetä. Puhelimen lukitusnäytöllä näkyvä seuraava pysähdys (iPhonen Live Activity, Androidin ilmoitus) muodostetaan puhelimessa keikan tiedoista, eikä sitä lähetetä kolmansille osapuolille.'),
  (v_doc, 'en', '{7,6}', null,
   'Notifications and the app from the app stores: if a driver allows notifications, the service stores a device-specific notification address. In the browser version, the address of the browser''s push service and its encryption keys are stored; in the RAHTIS Driver app installed from the App Store or Google Play, a Firebase Cloud Messaging token, the platform (iOS or Android) and the language of the app are stored. Notifications are delivered through Google''s Firebase Cloud Messaging service, on iPhones also through Apple''s Apple Push Notification service, and in browsers through the push service of the browser''s maker. A notification contains a short text about a job, for example a new job or a change to the route. The token is deleted when the driver turns notifications off, signs out on the device or deletes their account, or when the push service reports that the token is no longer valid. Firebase Analytics or other tracking of use through Firebase is not used. The next stop shown on the phone''s lock screen (Live Activity on iPhone, a notification on Android) is formed on the phone from the data of the job and is not sent to third parties.'),
  (v_doc, 'fi', '{7,7}', null,
   'Kuljettajan tilin poistaminen: kuljettaja voi poistaa tilinsä itse kuljettajasovelluksessa (Profiili → Poista tilini) tai pyytää poistoa ilman sovellusta sivulla www.rahtis.eu/fi/poista-tili kerrotulla tavalla. Poistettaessa kuljettajan kirjautumistunnus palveluun sekä kohdan 7.6 ilmoitusosoitteet ja -tunnisteet poistetaan heti, ja kuljettaja kirjataan ulos sovelluksesta. Kuljetusliikkeen kuljettajasta syöttämät tiedot (nimi, puhelinnumero ja ajoneuvoliitokset) sekä kuljettajan keikkojen, työajan, kulujen ja kuvien tiedot kuuluvat kuljetusliikkeen asiakirjoihin, ja niitä säilytetään luvun 8 mukaisesti. Sähköpostitse tehty poistopyyntö käsitellään kohdan 9.3 mukaisesti, tavallisesti kuukauden kuluessa.'),
  (v_doc, 'en', '{7,7}', null,
   'Deleting the driver account: a driver can delete their account in the driver app (Profile → Delete my account) or request deletion without the app as described at www.rahtis.eu/en/delete-account. On deletion, the driver''s sign-in to the service and the notification addresses and tokens of section 7.6 are deleted immediately, and the driver is signed out of the app. The data the carrier has entered about the driver (name, telephone number and vehicle links) and the data of the driver''s jobs, working time, expenses and photographs belong to the carrier''s records and are retained in accordance with section 8. A deletion request made by email is handled in accordance with section 9.3, normally within one month.');

  update public.legal_clauses
  set body = replace(body,
      'MapTiler (kartan taustakuvat käyttäjän selaimeen) ja Resend (sähköpostin toimitus).',
      'MapTiler (kartan taustakuvat käyttäjän selaimeen), Resend (sähköpostin toimitus) ja Google Firebase Cloud Messaging (ilmoitusten välitys kuljettajasovellukseen, ks. kohta 7.6).')
  where document_id = v_doc and locale = 'fi' and path = '{5,2}';

  update public.legal_clauses
  set body = replace(body,
      'MapTiler (map background tiles to the user''s browser) and Resend (email delivery).',
      'MapTiler (map background tiles to the user''s browser), Resend (email delivery) and Google Firebase Cloud Messaging (delivery of notifications to the driver app, see section 7.6).')
  where document_id = v_doc and locale = 'en' and path = '{5,2}';

  update public.legal_clauses
  set body = replace(body,
      'Näin on erityisesti avustajan kielimallissa,',
      'Näin on erityisesti avustajan kielimallissa, kohdan 7.6 ilmoitusten välityksessä (Google ja Apple),')
  where document_id = v_doc and locale = 'fi' and path = '{6,2}';

  update public.legal_clauses
  set body = replace(body,
      'That is so in particular for the assistant''s language model,',
      'That is so in particular for the assistant''s language model, the delivery of notifications under section 7.6 (Google and Apple),')
  where document_id = v_doc and locale = 'en' and path = '{6,2}';

  update public.legal_clauses
  set body = body || ' Kuljettaja voi poistaa tilinsä myös itse, ks. kohta 7.7.'
  where document_id = v_doc and locale = 'fi' and path = '{9,2}';

  update public.legal_clauses
  set body = body || ' A driver may also delete their account themselves, see section 7.7.'
  where document_id = v_doc and locale = 'en' and path = '{9,2}';

  /* Текст пунктов не тот, что ожидался, — лучше упасть, чем выпустить политику без Firebase. */
  if not exists (select 1 from public.legal_clauses where document_id = v_doc and locale = 'fi' and path = '{5,2}' and body like '%Firebase Cloud Messaging%')
     or not exists (select 1 from public.legal_clauses where document_id = v_doc and locale = 'en' and path = '{5,2}' and body like '%Firebase Cloud Messaging%')
     or not exists (select 1 from public.legal_clauses where document_id = v_doc and locale = 'fi' and path = '{6,2}' and body like '%kohdan 7.6%')
     or not exists (select 1 from public.legal_clauses where document_id = v_doc and locale = 'en' and path = '{6,2}' and body like '%section 7.6%') then
    raise exception 'PRIVACY: пункты 5.2 или 6.2 не найдены или изменены.';
  end if;
end;
$$;
