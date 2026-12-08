-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · прогон 08.12.2026, раздел «Регистрация и страны»
--
--   C1/C1b  Номер НДС вне ЕС (NO, MK) необязателен; македонский MK + 13
--           цифр помещается в формат. Румынская фирма — неплательщик НДС
--           (companies.vat_payer = false) активируется без номера.
--   C2      Номер НДС и отметку «плательщик НДС» меняет только главный
--           пользователь компании (или оператор, или сервер).
--   C3      Журнал напоминаний о конце лицензии и страховки перевозчика.
--   C4      Перепроверка реестра заказчиков: неудачная попытка уходит в
--           конец очереди (attemptedAt), вторая роль заказчика не пропускается.
--   C5/M22  Поиск пользователя по почте перед приглашением (только сервер).
--   C6      Язык переписки — любой язык интерфейса, а не только fi/en.
-- ═══════════════════════════════════════════════════════════════════


-- ── C1/C1b. Номер НДС: формат, вне ЕС, неплательщик ────────────────

alter table public.companies
  add column vat_payer boolean not null default true,
  /* «Не плательщик НДС» только у Румынии — форма спрашивает только там; без этого REST позволил бы любой компании стереть номер НДС (проверка миграций 08.12). */
  add constraint companies_vat_payer_ro_only check (vat_payer or country = 'RO');

comment on column public.companies.vat_payer is
  'Плательщик НДС. false — только там, где форма это спрашивает (Румыния): номер НДС тогда не нужен (08.12.2026).';

/*
 * Нужен ли номер НДС для активации. Вне ЕС (NO, MK) — нет, решение
 * владельца 08.12.2026; в ЕС — да, кроме неплательщика НДС. Тот же
 * список стран вне ЕС — в src/lib/country (vatRequired), тест
 * country.test.mjs сверяет его с пакетами стран.
 * IMMUTABLE — функция стоит в ограничении CHECK.
 */
create or replace function app.vat_number_required(p_country text, p_vat_payer boolean)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(p_vat_payer, true)
     and upper(coalesce(p_country, 'FI')) not in ('NO', 'MK');
$$;

comment on function app.vat_number_required(text, boolean) is
  'Обязателен ли номер НДС действующей компании: вне ЕС (NO, MK) и у неплательщика НДС — нет (08.12.2026).';

grant execute on function app.vat_number_required(text, boolean) to authenticated, service_role;

/* MK + ЕДБ — 13 цифр после кода страны; в ЕС номера не длиннее 12. */
alter table public.companies
  drop constraint companies_vat_format,
  add constraint companies_vat_format
    check (vat_number is null or vat_number ~ '^[A-Z]{2}[A-Z0-9]{2,13}$');

/* Условие то же, что в 20261207100000_dual_role, кроме номера НДС. */
alter table public.companies
  drop constraint companies_active_requires_requisites,
  add constraint companies_active_requires_requisites check (
    status <> 'ACTIVE'
    or (
      legal_name is not null
      and legal_street is not null
      and legal_postal_code is not null
      and legal_city is not null
      and legal_country is not null
      and (vat_number is not null or not app.vat_number_required(country, vat_payer))
      and (not (kind = 'SHIPPER' or also_shipper) or billing_email is not null)
      and (not (kind = 'CARRIER' or also_carrier) or iban is not null)
    )
  );

/* Отметку компания ставит сама в реквизитах — как номер НДС. */
grant update (vat_payer) on public.companies to authenticated;

/*
 * Тело — из 20260824160000_legal_documents с правками по месту из
 * 20261207100000_dual_role (реквизиты второй роли). Новое — только номер
 * НДС: обязателен, если app.vat_number_required.
 */
create or replace function public.activate_company(p_company_id uuid)
returns public.companies
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company public.companies;
begin
  if p_company_id is distinct from (select app.current_company_id()) then
    raise exception 'Активировать можно только свою компанию.' using errcode = '42501';
  end if;

  select * into v_company from public.companies where id = p_company_id for update;

  if v_company.id is null then
    raise exception 'Компания не найдена.' using errcode = 'P0002';
  end if;

  /* Повторный вызов безвреден: форму можно отправить дважды. */
  if v_company.status = 'ACTIVE' then
    return v_company;
  end if;

  if v_company.status <> 'APPROVED' then
    raise exception 'Активация возможна только после одобрения. Текущий статус: %.',
      v_company.status using errcode = '55000';
  end if;

  if v_company.legal_name is null
     or v_company.legal_street is null
     or v_company.legal_postal_code is null
     or v_company.legal_city is null
     or v_company.legal_country is null
     or (v_company.vat_number is null and app.vat_number_required(v_company.country, v_company.vat_payer))
     or ((v_company.kind = 'SHIPPER' or v_company.also_shipper) and v_company.billing_email is null)
     or ((v_company.kind = 'CARRIER' or v_company.also_carrier) and v_company.iban is null)
  then
    raise exception 'Заполнены не все обязательные реквизиты.' using errcode = '23514';
  end if;

  if not app.legal_accepted(p_company_id) then
    raise exception 'Условия и политика обработки данных не приняты.' using errcode = '55008';
  end if;

  update public.companies
  set status = 'ACTIVE',
      activated_at = now()
  where id = p_company_id
  returning * into v_company;

  return v_company;
end;
$$;

comment on function public.activate_company(uuid) is
  'Активирует свою компанию после заполнения реквизитов. Права проверяет внутри себя.';

revoke all on function public.activate_company(uuid) from public, anon;
grant execute on function public.activate_company(uuid) to authenticated, service_role;


-- ── C2. Номер НДС меняет только главный пользователь ───────────────

/*
 * Номер НДС сверяется с VIES/реестром при заявке, а реквизиты правит любой
 * пользователь компании (колоночный грант). Номер и отметку «плательщик
 * НДС» теперь меняет только главный пользователь; оператор и сервер
 * (служебный ключ, auth.uid() пуст) — как прежде. Сервер после смены
 * перепроверяет реестр (src/lib/companies/requisites.ts).
 */
create or replace function app.company_vat_owner_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.vat_number is distinct from old.vat_number or new.vat_payer is distinct from old.vat_payer)
     and (select auth.uid()) is not null
     and not (select app.is_admin())
     and not (select app.is_company_owner())
  then
    raise exception 'Номер НДС меняет только главный пользователь компании.' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function app.company_vat_owner_guard() from public, anon, authenticated;

drop trigger if exists companies_vat_owner_guard on public.companies;
create trigger companies_vat_owner_guard
  before update of vat_number, vat_payer on public.companies
  for each row execute function app.company_vat_owner_guard();


-- ── C3. Напоминания о конце лицензии и страховки перевозчика ───────

/*
 * Машины перевозчика уходят со стола, когда кончается страховка или
 * лицензия компании, — и раньше молча. Напоминание за 30 и за 7 дней и в
 * день после конца (stage 0) шлёт ежедневный маршрут
 * /api/reminders/certificates (src/lib/fleet/reminders.ts). Журнал
 * привязан к документу, дате и порогу: второй запуск упрётся в ключ,
 * а новый документ начинает отсчёт заново.
 */
create table if not exists public.carrier_document_reminders (
  company_id uuid not null references public.companies (id) on delete cascade,
  kind public.document_kind not null,
  valid_until date not null,
  stage smallint not null check (stage in (30, 7, 0)),
  sent_at timestamptz not null default now(),
  primary key (company_id, kind, valid_until, stage)
);

alter table public.carrier_document_reminders enable row level security;
revoke all on public.carrier_document_reminders from anon, authenticated;
/* Пишет и читает только сервер служебным ключом. */
grant all on public.carrier_document_reminders to service_role;

comment on table public.carrier_document_reminders is
  'Отправленные напоминания о конце лицензии и страховки перевозчика (прогон 08.12.2026).';


-- ── C4. Перепроверка реестра заказчиков ─────────────────────────────

/*
 * Тело из 20261106140000_shipper_trust. Две правки:
 *   · вторая роль заказчика (also_shipper) — тоже заказчик;
 *   · реестр не ответил — сервер пишет в снимок attemptedAt, а снимок
 *     оставляет. Такая компания в тот же день не берётся снова и стоит в
 *     очереди по последней попытке: восемь «ошибочных» больше не занимают
 *     весь ежедневный пакет.
 */
create or replace function public.trust_registry_due(p_limit integer default 15)
returns table (
  id uuid,
  name text,
  business_id text,
  country text,
  vat_number text
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.name, c.business_id, c.country::text, c.vat_number
  from public.companies c
  where (c.kind = 'SHIPPER' or c.also_shipper)
    and c.client_of is null
    and c.status = 'ACTIVE'
    and not c.is_test
    and c.business_id is not null
    and coalesce(app.jsonb_date(c.registry_check -> 'checkedAt'), date '2000-01-01')
        < (now() at time zone 'Europe/Helsinki')::date - 7
    and coalesce(app.jsonb_date(c.registry_check -> 'attemptedAt'), date '2000-01-01')
        < (now() at time zone 'Europe/Helsinki')::date
    and exists (
      select 1 from public.orders o
      where o.shipper_company_id = c.id
        and (
          (o.desk_contract = 'CARRIER' and o.published_at > now() - interval '90 days')
          or (o.contract_party = 'CARRIER' and o.created_at > now() - interval '90 days')
        )
    )
  order by greatest(
      app.jsonb_date(c.registry_check -> 'checkedAt'),
      app.jsonb_date(c.registry_check -> 'attemptedAt')
    ) nulls first
  limit greatest(1, least(coalesce(p_limit, 15), 50));
$$;

revoke all on function public.trust_registry_due(integer) from public, anon, authenticated;
grant execute on function public.trust_registry_due(integer) to service_role;


-- ── C5/M22. Пользователь по почте — перед приглашением ─────────────

/*
 * Приглашение (одобрение заявки, повтор, диспетчер) раньше звало
 * generateLink вслепую: почта пользователя чужой компании либо роняла
 * приглашение, либо переписывала его app_metadata — и владелец новой
 * компании входил в чужую (профиль создаётся on conflict do nothing).
 * Сервер сначала смотрит, чей это адрес: есть ли профиль и в какой
 * компании, не водитель ли. Только служебный ключ.
 */
create or replace function public.auth_user_by_email(p_email text)
returns table (
  user_id uuid,
  has_profile boolean,
  company_id uuid,
  is_driver boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id,
         p.id is not null,
         p.company_id,
         coalesce(u.raw_app_meta_data ? 'driver_id', false)
  from auth.users u
  left join public.profiles p on p.id = u.id
  where lower(u.email) = lower(btrim(coalesce(p_email, '')))
  order by u.created_at
  limit 1;
$$;

comment on function public.auth_user_by_email(text) is
  'Пользователь Auth по почте: профиль, компания, водитель ли. Для приглашений, только сервер (08.12.2026).';

revoke all on function public.auth_user_by_email(text) from public, anon, authenticated;
grant execute on function public.auth_user_by_email(text) to service_role;


-- ── C6. Язык переписки — любой язык интерфейса ─────────────────────

/*
 * Ограничение пропускало только fi и en: форма заявки писала
 * emailLocaleOf(locale), и румын, подавший заявку по-румынски, получал
 * ссылки на /en. Теперь хранится сам язык формы; текст писем по-прежнему
 * финский или английский (emailLocaleOf), а ссылки ведут на язык компании.
 * Список — src/lib/i18n/config.ts (locales).
 */
alter table public.companies
  drop constraint companies_language_supported,
  add constraint companies_language_supported
    check (language in (
      'fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru',
      'ro', 'cs', 'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'
    ));
