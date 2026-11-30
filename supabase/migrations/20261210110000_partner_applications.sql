-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · заявки в партнёрскую программу и партнёр-физлицо
--
-- Решение владельца 30.11.2026: партнёры (представители, которые
-- продвигают RAHTIS) регистрируются сами по ссылке в подвале сайта, а
-- оператор одобряет. Партнёром может быть:
--   · компания — название, номер в реестре, НДС, страна;
--   · физлицо, которое выставляет счета через сервис laskutus (UKKO.fi,
--     Eezy Kevytyrittäjät, Omapaja и подобные) — имя и название сервиса.
-- В заявке человек рассказывает, кто он, какой у него опыт и что может
-- предложить (контакты, рынки, реклама, мероприятия).
--
-- До этого партнёра заводил только оператор и только компанию.
--
-- Заявка — отдельная таблица: в ней свободный текст и контакт человека,
-- который партнёром может так и не стать. Пишет её сайт служебным ключом
-- (форма открыта всем, ограничение частоты — в действии формы, как у
-- заявки компании), читает и решает только оператор. Одобрение создаёт
-- партнёра из данных заявки; вход ему сайт высылает тем же письмом, что
-- и вручную заведённому партнёру.
--
-- Отклонённые и одобренные заявки хранятся 24 месяца (персональные
-- данные в свободном тексте, PRIVACY).
-- ═══════════════════════════════════════════════════════════════════


-- ── 1. Партнёр-физлицо ─────────────────────────────────────────────

alter table public.partners
  add column kind text not null default 'COMPANY',
  add column contact_name text,
  add column phone text,
  add column invoicing_service text,
  add column application_id uuid;

alter table public.partners
  alter column business_id drop not null,
  add constraint partners_kind check (kind in ('COMPANY', 'INDIVIDUAL')),
  add constraint partners_company_business_id check (kind <> 'COMPANY' or business_id is not null),
  add constraint partners_individual_invoicing check (kind <> 'INDIVIDUAL' or invoicing_service is not null),
  add constraint partners_contact_name check (contact_name is null or char_length(btrim(contact_name)) between 2 and 200),
  add constraint partners_phone check (phone is null or char_length(phone) between 5 and 40),
  add constraint partners_invoicing_service check (invoicing_service is null or char_length(btrim(invoicing_service)) between 2 and 120);

comment on column public.partners.kind is
  'COMPANY — компания (business_id обязателен); INDIVIDUAL — физлицо, счета через сервис laskutus (invoicing_service).';
comment on column public.partners.invoicing_service is
  'Сервис, через который физлицо выставляет счета Aivomaa Oy (UKKO.fi, Eezy и т. п.).';


-- ── 2. Заявки ──────────────────────────────────────────────────────

create table public.partner_applications (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  /* Компания — её название; физлицо — имя и фамилия. */
  legal_name text not null,
  business_id text,
  vat_number text,
  invoicing_service text,
  country char(2) not null,
  contact_name text not null,
  email text not null,
  phone text,
  website text,
  /* Страны и регионы, где человек может продвигать RAHTIS. */
  markets text not null,
  /* Кто такие: опыт, связи в отрасли — резюме своими словами. */
  about text not null,
  /* Что могут предложить: контакты, демонстрации, реклама, мероприятия. */
  offer text not null,
  locale text not null default 'fi',
  status text not null default 'PENDING',
  review_note text,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  partner_id uuid references public.partners (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint partner_applications_kind check (kind in ('COMPANY', 'INDIVIDUAL')),
  constraint partner_applications_status check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  constraint partner_applications_legal_name check (char_length(btrim(legal_name)) between 2 and 200),
  constraint partner_applications_business_id check (
    (kind = 'COMPANY' and business_id is not null and char_length(btrim(business_id)) between 2 and 40)
    or (kind = 'INDIVIDUAL' and business_id is null)
  ),
  constraint partner_applications_invoicing check (
    (kind = 'INDIVIDUAL' and invoicing_service is not null and char_length(btrim(invoicing_service)) between 2 and 120)
    or (kind = 'COMPANY' and invoicing_service is null)
  ),
  constraint partner_applications_vat check (vat_number is null or char_length(vat_number) between 4 and 20),
  constraint partner_applications_country check (country ~ '^[A-Z]{2}$'),
  constraint partner_applications_contact check (char_length(btrim(contact_name)) between 2 and 200),
  constraint partner_applications_email check (email ~ '^\S+@\S+\.\S+$' and char_length(email) <= 254),
  constraint partner_applications_phone check (phone is null or char_length(phone) between 5 and 40),
  constraint partner_applications_website check (website is null or (website ~ '^https?://' and char_length(website) <= 300)),
  constraint partner_applications_markets check (char_length(btrim(markets)) between 2 and 300),
  constraint partner_applications_about check (char_length(btrim(about)) between 20 and 3000),
  constraint partner_applications_offer check (char_length(btrim(offer)) between 10 and 3000),
  constraint partner_applications_locale check (locale ~ '^[a-z]{2}$'),
  constraint partner_applications_note check (review_note is null or char_length(review_note) <= 2000)
);

create index partner_applications_status_idx on public.partner_applications (status, created_at desc);
create index partner_applications_email_idx on public.partner_applications (lower(email), created_at desc);

comment on table public.partner_applications is
  'Заявки в партнёрскую программу (30.11.2026). Пишет сайт служебным ключом, читает и решает только оператор.';

alter table public.partner_applications enable row level security;
revoke all on public.partner_applications from anon, authenticated;
grant select on public.partner_applications to authenticated;

create policy partner_applications_select_admin
  on public.partner_applications for select to authenticated
  using ((select app.is_admin()));

alter table public.partners
  add constraint partners_application_fk
  foreign key (application_id) references public.partner_applications (id) on delete set null;


-- ── 3. Решение оператора ───────────────────────────────────────────

/*
 * Одобрить: создаётся партнёр из данных заявки с кодом и условиями,
 * которые выбрал оператор; возвращается его id (вход высылает сайт).
 * Отклонить: заявка закрывается с заметкой. Решённую заявку повторно не
 * решить.
 */
create or replace function public.admin_review_partner_application(
  p_id uuid,
  p_approve boolean,
  p_code text default null,
  p_commission_bps integer default 2000,
  p_commission_months integer default 12,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_app public.partner_applications;
  v_partner uuid;
begin
  if not (select app.is_admin()) then
    raise exception 'Только оператор решает заявки партнёров.' using errcode = '42501';
  end if;

  select * into v_app from public.partner_applications where id = p_id for update;
  if v_app.id is null then
    raise exception 'Заявка не найдена.' using errcode = 'P0002';
  end if;
  if v_app.status <> 'PENDING' then
    raise exception 'Заявка уже решена.' using errcode = '55000';
  end if;

  if not p_approve then
    update public.partner_applications
    set status = 'REJECTED', review_note = nullif(btrim(coalesce(p_note, '')), ''),
        reviewed_by = (select auth.uid()), reviewed_at = now()
    where id = p_id;
    perform app.audit('partner_application.reject', p_id::text, jsonb_build_object('name', v_app.legal_name));
    return null;
  end if;

  insert into public.partners (
    legal_name, business_id, vat_number, country, billing_email, code,
    commission_bps, commission_months, active, contract_start, notes, created_by,
    kind, contact_name, phone, invoicing_service, application_id
  )
  values (
    btrim(v_app.legal_name), nullif(btrim(coalesce(v_app.business_id, '')), ''), v_app.vat_number,
    v_app.country, lower(v_app.email), upper(btrim(p_code)),
    p_commission_bps, p_commission_months, true, (now() at time zone 'Europe/Helsinki')::date,
    nullif(btrim(coalesce(p_note, '')), ''), (select auth.uid()),
    v_app.kind, btrim(v_app.contact_name), v_app.phone, v_app.invoicing_service, v_app.id
  )
  returning id into v_partner;

  update public.partner_applications
  set status = 'APPROVED', partner_id = v_partner, review_note = nullif(btrim(coalesce(p_note, '')), ''),
      reviewed_by = (select auth.uid()), reviewed_at = now()
  where id = p_id;

  perform app.audit('partner_application.approve', p_id::text,
    jsonb_build_object('name', v_app.legal_name, 'partner_id', v_partner, 'code', upper(btrim(p_code))));
  return v_partner;
end;
$$;

revoke all on function public.admin_review_partner_application(uuid, boolean, text, integer, integer, text) from public, anon;
grant execute on function public.admin_review_partner_application(uuid, boolean, text, integer, integer, text) to authenticated;


/* Новые заявки — счётчик у «Kumppanit» в меню оператора. */
create or replace function public.partner_applications_pending()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case when (select app.is_admin())
    then (select count(*)::integer from public.partner_applications where status = 'PENDING')
    else 0 end
$$;

revoke all on function public.partner_applications_pending() from public, anon;
grant execute on function public.partner_applications_pending() to authenticated;


-- ── 4. Ручная карточка партнёра: у физлица номера компании нет ─────

/*
 * Та же функция, что в 20261208100000_partners.sql; единственное
 * изменение — пустой номер компании пишется как NULL (у физлица его
 * нет, проверка partners_company_business_id требует его только у
 * компании).
 */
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
      btrim(p_legal_name), nullif(btrim(coalesce(p_business_id, '')), ''), nullif(upper(btrim(coalesce(p_vat_number, ''))), ''),
      upper(btrim(p_country)), lower(btrim(p_billing_email)), v_code,
      coalesce(p_commission_bps, 2000), coalesce(p_commission_months, 12), coalesce(p_active, true),
      p_contract_start, p_contract_end, nullif(btrim(coalesce(p_notes, '')), ''), (select auth.uid())
    )
    returning id into v_id;
  else
    update public.partners
    set legal_name = btrim(p_legal_name),
        business_id = nullif(btrim(coalesce(p_business_id, '')), ''),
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


/* Решённые заявки хранятся 24 месяца. */
select cron.schedule(
  'rahtis-partner-applications-retention',
  '50 3 * * *',
  $$ delete from public.partner_applications
     where status <> 'PENDING' and coalesce(reviewed_at, created_at) < now() - interval '24 months'; $$
);
