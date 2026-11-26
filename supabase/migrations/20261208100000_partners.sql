-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · партнёрская программа: реселлеры (26.11.2026)
--
-- Решение владельца 26.11.2026. Партнёр — только компания (например,
-- «Interaktiv, UAB», Литва). Он приводит компании по своей ссылке
-- https://www.rahtis.eu/<язык>/apply?partner=КОД и получает долю
-- подписки, которую приведённая компания действительно заплатила:
--
--   · ставка partners.commission_bps (по умолчанию 2000 = 20 %) от суммы
--     БЕЗ НДС (carrier_subscription_fees.net_cents);
--   · только платежи, оплаченные в течение partners.commission_months
--     (по умолчанию 12) месяцев от ПЕРВОГО оплаченного платежа компании
--     за подписку (дата оплаты — paid_at, по Хельсинки);
--   · платёж считается полученным, пока у сбора стоит paid_at. Оператор
--     снял отметку (возврат, chargeback: set_subscription_paid(…, false))
--     — комиссия по нему исчезает сама, баланс может уйти в минус и
--     зачитывается следующей выплатой;
--   · год вперёд — обычная строка сбора kind ANNUAL: комиссия со всей
--     суммы года, если дата её оплаты внутри окна;
--   · тестовые компании (is_test) не участвуют.
--
-- Расчёт окна и комиссии — в одном месте, src/lib/partnerProgram/
-- commission.ts (покрыт тестом). База отдаёт строки оплаченных сборов
-- приведённых компаний и выплаты, и только своему партнёру: функции
-- public.partner_* смотрят на partner_members вызывающего, оператору
-- (app.is_admin) — любого партнёра по p_partner_id.
--
-- Что партнёр видит о приведённой компании: название, страну, дату
-- одобрения, статус, оплаченные машины и суммы без НДС по месяцам и
-- свою комиссию. Контактов, пользователей, заказов — нет: таблицы
-- partners, partner_payouts, partner_attributions открыты на чтение
-- только оператору, а companies партнёру не видна вовсе (у входа
-- партнёра нет профиля, политики companies его не пускают).
--
-- Привязка компании к партнёру:
--   · код из формы заявки ложится в companies.partner_code (проверка —
--     в действии формы и триггером здесь: код должен быть у активного
--     партнёра);
--   · при одобрении заявки (PENDING → APPROVED) триггер ставит
--     partner_id и partner_attributed_at — только если партнёр в этот
--     момент активен; у неактивного код остаётся в заявке для истории,
--     привязать вручную может оператор;
--   · условия (ставка и срок) снимаются в partner_company_terms в момент
--     привязки: комиссия компании считается по снимку, поэтому новые
--     условия партнёра действуют только для новых привязок;
--   · оператор может поставить или снять партнёра у любой компании
--     (admin_set_company_partner) — с журналом partner_attributions
--     (кто, когда, заметка) и записью в audit_log;
--   · у компании один партнёр; существующие компании сами не
--     привязываются.
--
-- Вход партнёра: пользователь без профиля (app_metadata без роли —
-- триггер on_auth_user_created профиля не создаёт) и строка в
-- partner_members. Кабинет — /<язык>/partner.
--
-- Выплата: партнёр видит квартальную выписку, выставляет счёт Aivomaa
-- Oy, оператор записывает выплату (сумма, номер счёта партнёра, дата).
-- Баланс = начислено − выплачено.
-- ═══════════════════════════════════════════════════════════════════


-- ── 1. Партнёры ────────────────────────────────────────────────────

create table public.partners (
  id uuid primary key default gen_random_uuid(),
  legal_name text not null,
  business_id text not null,
  vat_number text,
  country char(2) not null,
  billing_email text not null,
  code text not null,
  commission_bps integer not null default 2000,
  commission_months integer not null default 12,
  active boolean not null default true,
  contract_start date,
  contract_end date,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint partners_legal_name check (char_length(btrim(legal_name)) between 2 and 200),
  constraint partners_business_id check (char_length(btrim(business_id)) between 2 and 40),
  constraint partners_vat_number check (vat_number is null or char_length(vat_number) between 4 and 20),
  constraint partners_country check (country ~ '^[A-Z]{2}$'),
  constraint partners_billing_email check (billing_email ~ '^\S+@\S+\.\S+$' and char_length(billing_email) <= 254),
  constraint partners_code check (code ~ '^[A-Z0-9]{3,20}$'),
  constraint partners_code_unique unique (code),
  constraint partners_commission_bps check (commission_bps between 0 and 10000),
  constraint partners_commission_months check (commission_months between 1 and 120),
  constraint partners_contract_dates check (contract_end is null or contract_start is null or contract_end >= contract_start),
  constraint partners_notes check (notes is null or char_length(notes) <= 4000)
);

comment on table public.partners is
  'Партнёры-реселлеры (26.11.2026): компания, код ссылки, ставка и окно комиссии. Пишет только admin_save_partner.';
comment on column public.partners.code is
  'Код партнёра в ссылке ?partner=КОД и в поле заявки. Только A–Z и 0–9.';
comment on column public.partners.commission_bps is
  'Доля от полученной подписки без НДС, в базисных пунктах: 2000 = 20 %. Действует для новых привязок (снимок в partner_company_terms).';
comment on column public.partners.commission_months is
  'Сколько месяцев от первого оплаченного платежа компании идёт комиссия.';
comment on column public.partners.active is
  'Неактивный партнёр: код не принимается в новых заявках; кабинет и выписка остаются.';
comment on column public.partners.notes is
  'Заметки оператора. Партнёру не показываются.';

alter table public.partners enable row level security;
revoke all on public.partners from anon, authenticated;
grant select on public.partners to authenticated;

create policy partners_select_admin
  on public.partners for select to authenticated
  using ((select app.is_admin()));


-- ── 2. Входы партнёра ──────────────────────────────────────────────

create table public.partner_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  partner_id uuid not null references public.partners (id) on delete cascade,
  email text not null,
  invited_at timestamptz not null default now(),
  invited_by uuid references auth.users (id) on delete set null
);

create index partner_members_partner_idx on public.partner_members (partner_id);

comment on table public.partner_members is
  'Пользователи партнёра (вход в /partner). Один пользователь — один партнёр, без профиля компании.';

alter table public.partner_members enable row level security;
revoke all on public.partner_members from anon, authenticated;
grant select on public.partner_members to authenticated;

/* Свою строку пользователь видит: по ней приложение ведёт его в кабинет партнёра. */
create policy partner_members_select_own
  on public.partner_members for select to authenticated
  using (user_id = (select auth.uid()) or (select app.is_admin()));


-- ── 3. Компания: код из заявки и партнёр ───────────────────────────

alter table public.companies
  add column partner_code text,
  add column partner_id uuid references public.partners (id) on delete restrict,
  add column partner_attributed_at timestamptz,
  add constraint companies_partner_code check (partner_code is null or partner_code ~ '^[A-Z0-9]{3,20}$'),
  add constraint companies_partner_attributed check ((partner_id is null) = (partner_attributed_at is null));

create index companies_partner_idx on public.companies (partner_id) where partner_id is not null;
create index companies_partner_code_idx on public.companies (partner_code) where partner_code is not null;

comment on column public.companies.partner_code is
  'Код партнёра, указанный в заявке. По нему при одобрении ставится partner_id.';
comment on column public.companies.partner_id is
  'Партнёр, приведший компанию. Пишут триггер одобрения и admin_set_company_partner.';
comment on column public.companies.partner_attributed_at is
  'Когда компания привязана к партнёру.';

/*
 * Код в заявке — только код активного партнёра. Форма проверяет то же
 * и отвечает понятным текстом; здесь — на случай записи мимо неё.
 */
create or replace function app.companies_partner_code_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.partner_code is not null then
    new.partner_code := upper(btrim(new.partner_code));
    if not exists (
      select 1 from public.partners p where p.code = new.partner_code and p.active
    ) then
      raise exception 'Неизвестный или неактивный код партнёра.' using errcode = '22023';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function app.companies_partner_code_check() from public, anon, authenticated;

create trigger companies_partner_code_check
  before insert on public.companies
  for each row execute function app.companies_partner_code_check();

/*
 * Одобрение заявки с кодом партнёра — привязка и снимок условий. Если
 * партнёр к одобрению стал неактивным, привязки нет: код остаётся в
 * заявке для истории, оператор видит это в карточке заявки и может
 * привязать вручную (admin_set_company_partner).
 */
create or replace function app.companies_partner_on_approve()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_partner uuid;
begin
  if old.status = 'PENDING' and new.status = 'APPROVED'
     and new.partner_id is null and new.partner_code is not null and new.client_of is null then
    select p.id into v_partner from public.partners p where p.code = new.partner_code and p.active;
    if v_partner is not null then
      new.partner_id := v_partner;
      new.partner_attributed_at := now();
      perform app.snapshot_partner_terms(new.id, v_partner);
      insert into public.partner_attributions (company_id, partner_id, previous_partner_id, source, note, changed_by)
      values (new.id, v_partner, null, 'APPLICATION', new.partner_code, (select auth.uid()));
    end if;
  end if;
  return new;
end;
$$;

revoke all on function app.companies_partner_on_approve() from public, anon, authenticated;


-- ── 3а. Условия на момент привязки ─────────────────────────────────

/*
 * Снимок ставки и срока партнёра в момент привязки компании. Отдельной
 * таблицей, а не колонками companies: companies читает сама компания
 * (выдача на всю таблицу), а ставку партнёра ей видеть незачем.
 */
create table public.partner_company_terms (
  company_id uuid primary key references public.companies (id) on delete cascade,
  partner_id uuid not null references public.partners (id) on delete cascade,
  commission_bps integer not null,
  commission_months integer not null,
  set_at timestamptz not null default now(),
  constraint partner_company_terms_bps check (commission_bps between 0 and 10000),
  constraint partner_company_terms_months check (commission_months between 1 and 120)
);

comment on table public.partner_company_terms is
  'Ставка и срок комиссии, снятые с партнёра в момент привязки компании. Комиссия считается по ним.';

alter table public.partner_company_terms enable row level security;
revoke all on public.partner_company_terms from anon, authenticated;
grant select on public.partner_company_terms to authenticated;

create policy partner_company_terms_select_admin
  on public.partner_company_terms for select to authenticated
  using ((select app.is_admin()));

create or replace function app.snapshot_partner_terms(p_company_id uuid, p_partner_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.partner_company_terms (company_id, partner_id, commission_bps, commission_months, set_at)
  select p_company_id, p.id, p.commission_bps, p.commission_months, now()
  from public.partners p
  where p.id = p_partner_id
  on conflict (company_id) do update
    set partner_id = excluded.partner_id,
        commission_bps = excluded.commission_bps,
        commission_months = excluded.commission_months,
        set_at = excluded.set_at;
$$;

revoke all on function app.snapshot_partner_terms(uuid, uuid) from public, anon, authenticated;


-- ── 4. Журнал привязок ─────────────────────────────────────────────

create table public.partner_attributions (
  id bigint generated always as identity primary key,
  company_id uuid not null references public.companies (id) on delete cascade,
  partner_id uuid references public.partners (id) on delete cascade,
  previous_partner_id uuid references public.partners (id) on delete set null,
  source text not null,
  note text,
  changed_by uuid references auth.users (id) on delete set null,
  changed_at timestamptz not null default now(),
  constraint partner_attributions_source check (source in ('APPLICATION', 'OPERATOR')),
  constraint partner_attributions_note check (note is null or char_length(note) <= 1000)
);

create index partner_attributions_company_idx on public.partner_attributions (company_id, changed_at desc);

comment on table public.partner_attributions is
  'Кто и когда привязал компанию к партнёру или снял привязку (видит только оператор).';

alter table public.partner_attributions enable row level security;
revoke all on public.partner_attributions from anon, authenticated;
grant select on public.partner_attributions to authenticated;

create policy partner_attributions_select_admin
  on public.partner_attributions for select to authenticated
  using ((select app.is_admin()));

create trigger companies_partner_on_approve
  before update of status on public.companies
  for each row execute function app.companies_partner_on_approve();


-- ── 5. Выплаты партнёру ────────────────────────────────────────────

create table public.partner_payouts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete restrict,
  amount_cents integer not null,
  partner_invoice_number text not null,
  paid_on date not null,
  note text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null,
  constraint partner_payouts_amount check (amount_cents > 0),
  constraint partner_payouts_invoice check (char_length(btrim(partner_invoice_number)) between 1 and 60),
  constraint partner_payouts_invoice_unique unique (partner_id, partner_invoice_number),
  constraint partner_payouts_note check (note is null or char_length(note) <= 1000)
);

create index partner_payouts_partner_idx on public.partner_payouts (partner_id, paid_on desc);

comment on table public.partner_payouts is
  'Выплаты партнёру по его счёту: сумма, номер счёта партнёра, дата оплаты. Пишет только оператор.';

alter table public.partner_payouts enable row level security;
revoke all on public.partner_payouts from anon, authenticated;
grant select on public.partner_payouts to authenticated;

create policy partner_payouts_select_admin
  on public.partner_payouts for select to authenticated
  using ((select app.is_admin()));


-- ── 6. Чей партнёр: вызывающий или оператор ────────────────────────

/*
 * p_partner_id NULL — партнёр вызывающего (по partner_members).
 * Не NULL — оператору любой, партнёру только свой. Чужой — 42501.
 * Служебный ключ (ежемесячная сверка, /api/reconciliation/remind) —
 * тоже любой по p_partner_id: за ним нет пользователя.
 */
create or replace function app.partner_scope(p_partner_id uuid)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_own uuid;
begin
  if p_partner_id is not null
     and ((select app.is_admin()) or (select auth.role()) is not distinct from 'service_role') then
    return p_partner_id;
  end if;

  select m.partner_id into v_own
  from public.partner_members m
  where m.user_id = (select auth.uid());

  if v_own is null or (p_partner_id is not null and p_partner_id <> v_own) then
    raise exception 'Данные партнёра видны только самому партнёру и оператору.' using errcode = '42501';
  end if;

  return v_own;
end;
$$;

revoke all on function app.partner_scope(uuid) from public, anon, authenticated;


-- ── 7. Чтение: партнёр о себе ──────────────────────────────────────

/* Без заметок оператора и служебных полей. */
create or replace function public.partner_me(p_partner_id uuid default null)
returns table (
  id uuid,
  legal_name text,
  business_id text,
  vat_number text,
  country text,
  billing_email text,
  code text,
  commission_bps integer,
  commission_months integer,
  active boolean,
  contract_start date,
  contract_end date
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_partner uuid := app.partner_scope(p_partner_id);
begin
  return query
  select p.id, p.legal_name, p.business_id, p.vat_number, p.country::text, p.billing_email,
         p.code, p.commission_bps, p.commission_months, p.active, p.contract_start, p.contract_end
  from public.partners p
  where p.id = v_partner;
end;
$$;

revoke all on function public.partner_me(uuid) from public, anon;
grant execute on function public.partner_me(uuid) to authenticated;

/*
 * Приведённые компании. Привязанные — со статусом (FROZEN поверх
 * статуса, если заморожена). Заявки с кодом партнёра, ещё не
 * одобренные или отклонённые, — тоже: партнёр видит, что его клиент
 * дошёл до заявки. Ни контактов, ни людей.
 */
create or replace function public.partner_clients(p_partner_id uuid default null)
returns table (
  company_id uuid,
  name text,
  country text,
  status text,
  applied_on date,
  approved_on date,
  attributed_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_partner uuid := app.partner_scope(p_partner_id);
  v_code text := (select p.code from public.partners p where p.id = v_partner);
begin
  return query
  select c.id, c.name, c.country::text,
         case when c.frozen_at is not null then 'FROZEN' else c.status::text end,
         (c.created_at at time zone 'Europe/Helsinki')::date,
         (c.approved_at at time zone 'Europe/Helsinki')::date,
         c.partner_attributed_at
  from public.companies c
  where not c.is_test
    and c.client_of is null
    and (
      c.partner_id = v_partner
      or (c.partner_id is null and c.partner_code = v_code and c.status in ('PENDING', 'REJECTED'))
    )
  order by c.partner_attributed_at desc nulls first, c.created_at desc;
end;
$$;

revoke all on function public.partner_clients(uuid) from public, anon;
grant execute on function public.partner_clients(uuid) to authenticated;

/*
 * Оплаченные сборы подписки приведённых компаний — всё, что нужно для
 * расчёта комиссии (src/lib/partnerProgram/commission.ts), вместе с
 * условиями, снятыми при привязке компании. Неоплаченный сбор (paid_at
 * NULL, в том числе снятая отметка) сюда не попадает.
 */
create or replace function public.partner_fee_lines(p_partner_id uuid default null)
returns table (
  fee_id uuid,
  company_id uuid,
  month date,
  kind text,
  active_vehicles integer,
  net_cents integer,
  paid_on date,
  commission_bps integer,
  commission_months integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_partner uuid := app.partner_scope(p_partner_id);
begin
  return query
  select f.id, c.id, f.month, f.kind, f.active_vehicles, f.net_cents,
         (f.paid_at at time zone 'Europe/Helsinki')::date,
         coalesce(s.commission_bps, p.commission_bps),
         coalesce(s.commission_months, p.commission_months)
  from public.companies c
  join public.partners p on p.id = c.partner_id
  left join public.partner_company_terms s on s.company_id = c.id and s.partner_id = c.partner_id
  join public.carrier_subscription_fees f on f.carrier_company_id = c.id
  where c.partner_id = v_partner
    and not c.is_test
    and f.paid_at is not null
  order by f.paid_at, f.month;
end;
$$;

revoke all on function public.partner_fee_lines(uuid) from public, anon;
grant execute on function public.partner_fee_lines(uuid) to authenticated;

/* Выплаты: сумма, номер счёта партнёра, дата. Заметка оператора не отдаётся. */
create or replace function public.partner_payouts_list(p_partner_id uuid default null)
returns table (
  id uuid,
  amount_cents integer,
  partner_invoice_number text,
  paid_on date
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_partner uuid := app.partner_scope(p_partner_id);
begin
  return query
  select o.id, o.amount_cents, o.partner_invoice_number, o.paid_on
  from public.partner_payouts o
  where o.partner_id = v_partner
  order by o.paid_on desc, o.created_at desc;
end;
$$;

revoke all on function public.partner_payouts_list(uuid) from public, anon;
grant execute on function public.partner_payouts_list(uuid) to authenticated;


-- ── 8. Оператор: партнёр, входы, привязки, выплаты ─────────────────

create or replace function public.admin_save_partner(
  p_id uuid,
  p_legal_name text,
  p_business_id text,
  p_vat_number text,
  p_country text,
  p_billing_email text,
  p_code text,
  p_commission_bps integer,
  p_commission_months integer,
  p_active boolean,
  p_contract_start date,
  p_contract_end date,
  p_notes text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_code text := upper(btrim(coalesce(p_code, '')));
begin
  if not (select app.is_admin()) then
    raise exception 'Партнёров ведёт только оператор.' using errcode = '42501';
  end if;

  if p_id is null then
    insert into public.partners (
      legal_name, business_id, vat_number, country, billing_email, code,
      commission_bps, commission_months, active, contract_start, contract_end, notes, created_by
    ) values (
      btrim(p_legal_name), btrim(p_business_id), nullif(upper(btrim(coalesce(p_vat_number, ''))), ''),
      upper(btrim(p_country)), lower(btrim(p_billing_email)), v_code,
      coalesce(p_commission_bps, 2000), coalesce(p_commission_months, 12), coalesce(p_active, true),
      p_contract_start, p_contract_end, nullif(btrim(coalesce(p_notes, '')), ''), (select auth.uid())
    )
    returning id into v_id;
  else
    update public.partners
    set legal_name = btrim(p_legal_name),
        business_id = btrim(p_business_id),
        vat_number = nullif(upper(btrim(coalesce(p_vat_number, ''))), ''),
        country = upper(btrim(p_country)),
        billing_email = lower(btrim(p_billing_email)),
        code = v_code,
        commission_bps = coalesce(p_commission_bps, commission_bps),
        commission_months = coalesce(p_commission_months, commission_months),
        active = coalesce(p_active, active),
        contract_start = p_contract_start,
        contract_end = p_contract_end,
        notes = nullif(btrim(coalesce(p_notes, '')), ''),
        updated_at = now()
    where id = p_id
    returning id into v_id;

    if v_id is null then
      raise exception 'Партнёр не найден.' using errcode = 'P0002';
    end if;
  end if;

  perform app.audit('partner.save', v_id::text, jsonb_build_object(
    'code', v_code, 'commission_bps', p_commission_bps, 'commission_months', p_commission_months, 'active', p_active));

  return v_id;
end;
$$;

revoke all on function public.admin_save_partner(uuid, text, text, text, text, text, text, integer, integer, boolean, date, date, text) from public, anon;
grant execute on function public.admin_save_partner(uuid, text, text, text, text, text, text, integer, integer, boolean, date, date, text) to authenticated;

/*
 * Вход партнёра. Пользователя заводит приглашение (generateLink без роли
 * в app_metadata — профиля нет). Пользователь с профилем компании или
 * оператора партнёром не становится: у партнёра отдельная почта.
 */
create or replace function public.admin_add_partner_member(p_partner_id uuid, p_user_id uuid, p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select app.is_admin()) then
    raise exception 'Входы партнёра выдаёт только оператор.' using errcode = '42501';
  end if;

  if exists (select 1 from public.profiles pr where pr.id = p_user_id) then
    raise exception 'У этого пользователя уже есть кабинет компании.' using errcode = '55030';
  end if;

  if exists (select 1 from public.partner_members m where m.user_id = p_user_id and m.partner_id <> p_partner_id) then
    raise exception 'Пользователь уже входит к другому партнёру.' using errcode = '55030';
  end if;

  insert into public.partner_members (user_id, partner_id, email, invited_by)
  values (p_user_id, p_partner_id, lower(btrim(p_email)), (select auth.uid()))
  on conflict (user_id) do update set invited_at = now(), invited_by = excluded.invited_by;

  perform app.audit('partner.member_add', p_partner_id::text, jsonb_build_object('user_id', p_user_id));
end;
$$;

revoke all on function public.admin_add_partner_member(uuid, uuid, text) from public, anon;
grant execute on function public.admin_add_partner_member(uuid, uuid, text) to authenticated;

create or replace function public.admin_remove_partner_member(p_partner_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select app.is_admin()) then
    raise exception 'Входы партнёра снимает только оператор.' using errcode = '42501';
  end if;

  delete from public.partner_members where partner_id = p_partner_id and user_id = p_user_id;

  perform app.audit('partner.member_remove', p_partner_id::text, jsonb_build_object('user_id', p_user_id));
end;
$$;

revoke all on function public.admin_remove_partner_member(uuid, uuid) from public, anon;
grant execute on function public.admin_remove_partner_member(uuid, uuid) to authenticated;

/*
 * Оператор ставит, меняет или снимает партнёра компании (p_partner_id
 * NULL — снять). Снятие стирает и код из заявки: иначе одобрение ещё
 * не разобранной заявки привязало бы её снова. Старый код остаётся в
 * журнале.
 */
create or replace function public.admin_set_company_partner(p_company_id uuid, p_partner_id uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company public.companies%rowtype;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if not (select app.is_admin()) then
    raise exception 'Партнёра компании меняет только оператор.' using errcode = '42501';
  end if;

  select * into v_company from public.companies where id = p_company_id for update;
  if v_company.id is null then
    raise exception 'Компания не найдена.' using errcode = 'P0002';
  end if;
  if v_company.kind = 'ADMIN' or v_company.client_of is not null then
    raise exception 'Эту компанию нельзя привязать к партнёру.' using errcode = '22023';
  end if;
  if p_partner_id is not null and not exists (select 1 from public.partners p where p.id = p_partner_id) then
    raise exception 'Партнёр не найден.' using errcode = 'P0002';
  end if;
  if v_note is not null and char_length(v_note) > 1000 then
    raise exception 'Заметка длиннее 1000 знаков.' using errcode = '22023';
  end if;

  if v_company.partner_id is not distinct from p_partner_id then
    return;
  end if;

  update public.companies
  set partner_id = p_partner_id,
      partner_attributed_at = case when p_partner_id is null then null else now() end,
      partner_code = case when p_partner_id is null then null else partner_code end
  where id = p_company_id;

  /* Условия — на момент привязки; снятие стирает снимок. */
  if p_partner_id is null then
    delete from public.partner_company_terms where company_id = p_company_id;
  else
    perform app.snapshot_partner_terms(p_company_id, p_partner_id);
  end if;

  insert into public.partner_attributions (company_id, partner_id, previous_partner_id, source, note, changed_by)
  values (p_company_id, p_partner_id, v_company.partner_id, 'OPERATOR',
          coalesce(v_note, case when p_partner_id is null and v_company.partner_code is not null
                                then 'code ' || v_company.partner_code end),
          (select auth.uid()));

  perform app.audit('company.partner', p_company_id::text, jsonb_build_object(
    'partner_id', p_partner_id, 'previous_partner_id', v_company.partner_id, 'note', v_note));
end;
$$;

revoke all on function public.admin_set_company_partner(uuid, uuid, text) from public, anon;
grant execute on function public.admin_set_company_partner(uuid, uuid, text) to authenticated;

create or replace function public.admin_record_partner_payout(
  p_partner_id uuid,
  p_amount_cents integer,
  p_invoice_number text,
  p_paid_on date,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not (select app.is_admin()) then
    raise exception 'Выплаты партнёрам записывает только оператор.' using errcode = '42501';
  end if;

  insert into public.partner_payouts (partner_id, amount_cents, partner_invoice_number, paid_on, note, created_by)
  values (p_partner_id, p_amount_cents, btrim(p_invoice_number), p_paid_on,
          nullif(btrim(coalesce(p_note, '')), ''), (select auth.uid()))
  returning id into v_id;

  perform app.audit('partner.payout', p_partner_id::text, jsonb_build_object(
    'payout_id', v_id, 'amount_cents', p_amount_cents, 'invoice', btrim(p_invoice_number), 'paid_on', p_paid_on));

  return v_id;
end;
$$;

revoke all on function public.admin_record_partner_payout(uuid, integer, text, date, text) from public, anon;
grant execute on function public.admin_record_partner_payout(uuid, integer, text, date, text) to authenticated;

/* Ошибочно записанная выплата — удалить; след остаётся в audit_log. */
create or replace function public.admin_delete_partner_payout(p_payout_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.partner_payouts%rowtype;
begin
  if not (select app.is_admin()) then
    raise exception 'Выплаты партнёрам правит только оператор.' using errcode = '42501';
  end if;

  delete from public.partner_payouts where id = p_payout_id returning * into v_row;

  if v_row.id is not null then
    perform app.audit('partner.payout_delete', v_row.partner_id::text, jsonb_build_object(
      'payout_id', v_row.id, 'amount_cents', v_row.amount_cents, 'invoice', v_row.partner_invoice_number,
      'paid_on', v_row.paid_on));
  end if;
end;
$$;

revoke all on function public.admin_delete_partner_payout(uuid) from public, anon;
grant execute on function public.admin_delete_partner_payout(uuid) to authenticated;
