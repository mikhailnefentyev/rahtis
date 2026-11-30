-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · подагенты партнёра: доля главного представителя
--
-- Решение владельца 30.11.2026: представитель (например, по Литве) сам
-- набирает представителей в других регионах. С оплат клиентов, которых
-- привели его подагенты, он получает долю — по умолчанию 5 % без НДС, в
-- том же окне, что и комиссия подагента (commission_months от первой
-- оплаты компании), с теми же возвратами по кредит-нотам. Подагент
-- получает свою комиссию как обычно; доля главного — сверху, из выручки
-- Aivomaa, а не из комиссии подагента.
--
--   · partners.parent_partner_id — главный представитель; один уровень:
--     у главного не может быть своего главного среди его же подагентов;
--   · partners.override_bps — доля главного с клиентов ЭТОГО подагента
--     (500 = 5 %); ставит оператор;
--   · подагент приходит по ссылке главного
--     /<язык>/partner-program?ref=КОД — код ложится в заявку
--     (partner_applications.parent_code), при одобрении подагент
--     привязывается к главному, если тот активен;
--   · главный видит своих подагентов (название, код, страна, клиенты) и
--     строки своей доли с названием компании и подагента — без контактов.
-- ═══════════════════════════════════════════════════════════════════

alter table public.partners
  add column parent_partner_id uuid references public.partners (id) on delete set null,
  add column override_bps integer not null default 500,
  add constraint partners_parent_not_self check (parent_partner_id is null or parent_partner_id <> id),
  add constraint partners_override_bps check (override_bps between 0 and 5000);

create index partners_parent_idx on public.partners (parent_partner_id) where parent_partner_id is not null;

comment on column public.partners.parent_partner_id is
  'Главный представитель (30.11.2026): получает override_bps с оплат клиентов этого партнёра.';
comment on column public.partners.override_bps is
  'Доля главного представителя с клиентов этого партнёра, б.п. (500 = 5 %).';

alter table public.partner_applications
  add column parent_code text,
  add constraint partner_applications_parent_code check (parent_code is null or parent_code ~ '^[A-Z0-9]{3,20}$');

comment on column public.partner_applications.parent_code is
  'Код главного представителя из ссылки ?ref=КОД: при одобрении подагент привязывается к нему.';


-- ── 1. Одобрение заявки привязывает подагента ──────────────────────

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
  v_parent uuid;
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

  /* Главный — только активный партнёр с кодом из ссылки; иначе без главного. */
  if v_app.parent_code is not null then
    select id into v_parent from public.partners where code = v_app.parent_code and active;
  end if;

  insert into public.partners (
    legal_name, business_id, vat_number, country, billing_email, code,
    commission_bps, commission_months, active, contract_start, notes, created_by,
    kind, contact_name, phone, invoicing_service, application_id, parent_partner_id
  )
  values (
    btrim(v_app.legal_name), nullif(btrim(coalesce(v_app.business_id, '')), ''), v_app.vat_number,
    v_app.country, lower(v_app.email), upper(btrim(p_code)),
    p_commission_bps, p_commission_months, true, (now() at time zone 'Europe/Helsinki')::date,
    nullif(btrim(coalesce(p_note, '')), ''), (select auth.uid()),
    v_app.kind, btrim(v_app.contact_name), v_app.phone, v_app.invoicing_service, v_app.id, v_parent
  )
  returning id into v_partner;

  update public.partner_applications
  set status = 'APPROVED', partner_id = v_partner, review_note = nullif(btrim(coalesce(p_note, '')), ''),
      reviewed_by = (select auth.uid()), reviewed_at = now()
  where id = p_id;

  perform app.audit('partner_application.approve', p_id::text,
    jsonb_build_object('name', v_app.legal_name, 'partner_id', v_partner, 'code', upper(btrim(p_code)), 'parent', v_parent));
  return v_partner;
end;
$$;

revoke all on function public.admin_review_partner_application(uuid, boolean, text, integer, integer, text) from public, anon;
grant execute on function public.admin_review_partner_application(uuid, boolean, text, integer, integer, text) to authenticated;


-- ── 2. Главный и доля: ставит оператор ─────────────────────────────

create or replace function public.admin_set_partner_parent(p_partner_id uuid, p_parent_id uuid, p_override_bps integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select app.is_admin()) then
    raise exception 'Главного представителя ставит только оператор.' using errcode = '42501';
  end if;
  /* Один уровень: главный не может быть подагентом этого же партнёра. */
  if p_parent_id is not null and (
    p_parent_id = p_partner_id
    or exists (select 1 from public.partners where id = p_parent_id and parent_partner_id = p_partner_id)
  ) then
    raise exception 'Нельзя сделать главным самого себя или своего подагента.' using errcode = '23514';
  end if;

  update public.partners
  set parent_partner_id = p_parent_id, override_bps = coalesce(p_override_bps, override_bps), updated_at = now()
  where id = p_partner_id;
  if not found then
    raise exception 'Партнёр не найден.' using errcode = 'P0002';
  end if;

  perform app.audit('partner.parent', p_partner_id::text,
    jsonb_build_object('parent', p_parent_id, 'override_bps', p_override_bps));
end;
$$;

revoke all on function public.admin_set_partner_parent(uuid, uuid, integer) from public, anon;
grant execute on function public.admin_set_partner_parent(uuid, uuid, integer) to authenticated;


-- ── 3. Чтение для главного ─────────────────────────────────────────

/* Подагенты партнёра: без контактов, только кто это и сколько клиентов. */
create or replace function public.partner_sub_partners(p_partner_id uuid default null)
returns table (
  partner_id uuid,
  legal_name text,
  code text,
  country text,
  active boolean,
  override_bps integer,
  created_on date,
  clients integer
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
  select s.id, s.legal_name, s.code, s.country::text, s.active, s.override_bps,
         (s.created_at at time zone 'Europe/Helsinki')::date,
         (select count(*)::integer from public.companies c where c.partner_id = s.id and not c.is_test)
  from public.partners s
  where s.parent_partner_id = v_partner
  order by s.created_at;
end;
$$;

revoke all on function public.partner_sub_partners(uuid) from public, anon;
grant execute on function public.partner_sub_partners(uuid) to authenticated, service_role;


/*
 * Оплаченные сборы клиентов подагентов — строки доли главного: ставка —
 * override_bps подагента, окно — как у комиссии подагента.
 */
create or replace function public.partner_override_fee_lines(p_partner_id uuid default null)
returns table (
  fee_id uuid,
  company_id uuid,
  company_name text,
  sub_partner text,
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
  select f.id, c.id, c.name, p.legal_name, f.month, f.kind, f.active_vehicles, f.net_cents,
         (f.paid_at at time zone 'Europe/Helsinki')::date,
         p.override_bps,
         coalesce(s.commission_months, p.commission_months)
  from public.partners p
  join public.companies c on c.partner_id = p.id
  left join public.partner_company_terms s on s.company_id = c.id and s.partner_id = c.partner_id
  join public.carrier_subscription_fees f on f.carrier_company_id = c.id
  where p.parent_partner_id = v_partner
    and not c.is_test
    and f.paid_at is not null
  order by f.paid_at, f.month;
end;
$$;

revoke all on function public.partner_override_fee_lines(uuid) from public, anon;
grant execute on function public.partner_override_fee_lines(uuid) to authenticated, service_role;


create or replace function public.partner_override_refund_lines(p_partner_id uuid default null)
returns table (
  credit_note_id uuid,
  fee_id uuid,
  company_id uuid,
  month date,
  kind text,
  net_cents integer,
  recorded_on date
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
  select n.id, f.id, c.id, f.month, f.kind, n.net_cents, n.issued_on
  from public.subscription_credit_notes n
  join public.carrier_subscription_fees f on f.id = n.fee_id
  join public.companies c on c.id = n.company_id
  join public.partners p on p.id = c.partner_id
  where p.parent_partner_id = v_partner
    and not c.is_test
  order by n.issued_on, n.created_at;
end;
$$;

revoke all on function public.partner_override_refund_lines(uuid) from public, anon;
grant execute on function public.partner_override_refund_lines(uuid) to authenticated, service_role;
