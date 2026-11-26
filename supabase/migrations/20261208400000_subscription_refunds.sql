-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · hyvityslaskut tilausmaksusta, palvelun lopettamispyyntö ja
-- kuukausittainen täsmäytys (26.11.2026)
--
-- 1. Hyvityslasku (кредит-нота) по оплаченному сбору подписки.
--    Оператор в карточке компании выбирает оплаченный сбор, сумму без
--    НДС (не больше оплаченной суммы за вычетом прежних кредит-нот) или
--    «неиспользованные месяцы» годового плана (N/12 суммы года), и
--    причину. Номер — из той же сплошной серии app.invoice_counters, что
--    и счета; НДС — ставка исходного сбора (25,5 % у финской компании,
--    0 % и обратное начисление у остальных). Отдельной таблицей, а не
--    строкой invoices: у invoices нет сумм, и пара (компания, период,
--    вид) там уникальна. Дата возврата денег (refunded_on) ставится,
--    когда деньги ушли клиенту, — видимой кнопкой.
--
--    Комиссия партнёра: кредит-нота уменьшает комиссию по исходному
--    платежу пропорционально (сумма кредит-ноты / сумма сбора × комиссия
--    сбора) в том периоде, когда кредит-нота записана (issued_on). Расчёт
--    — в src/lib/partnerProgram/commission.ts; база отдаёт строки
--    кредит-нот приведённых компаний (partner_refund_lines).
--
-- 2. Пожелание закончить пользование (TERMS, черновик 20261208400100):
--    владелец компании отправляет из настроек компании видимой кнопкой
--    «Lopeta palvelun käyttö» — строка в company_closure_requests, письмо
--    оператору шлёт приложение. Оператор отмечает обработку.
--
-- 3. Ежемесячная сверка: 5-го (и далее раз в неделю, пока не отмечено)
--    pg_cron будит /api/reconciliation/remind; маршрут считает цифры и
--    шлёт письмо оператору. Страница /admin/reconciliation показывает то
--    же вживую и кнопку «Merkitse täsmäytetyksi» (кто и когда) —
--    reconciliation_months. После отметки напоминание молчит.
-- ═══════════════════════════════════════════════════════════════════


-- ── 1. Кредит-ноты ─────────────────────────────────────────────────

create table public.subscription_credit_notes (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  fee_id uuid not null references public.carrier_subscription_fees (id) on delete restrict,
  company_id uuid not null references public.companies (id) on delete restrict,
  /* Исходный счёт сбора; NULL — сбор был покрыт удержанием без счёта. */
  invoice_id uuid references public.invoices (id) on delete set null,
  issued_on date not null default ((now() at time zone 'Europe/Helsinki')::date),
  net_cents integer not null,
  vat_bps integer not null,
  gross_cents integer not null,
  /* Сколько неиспользованных месяцев годового плана возвращено; NULL — сумма вручную. */
  months integer,
  reason text not null,
  file_path text,
  refunded_on date,
  refunded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null,
  constraint subscription_credit_notes_number_unique unique (number),
  constraint subscription_credit_notes_net check (net_cents > 0),
  constraint subscription_credit_notes_vat check (vat_bps between 0 and 10000),
  constraint subscription_credit_notes_gross check (gross_cents >= net_cents),
  constraint subscription_credit_notes_months check (months is null or months between 1 and 12),
  constraint subscription_credit_notes_reason check (char_length(btrim(reason)) between 3 and 1000)
);

create index subscription_credit_notes_company_idx on public.subscription_credit_notes (company_id, issued_on desc);
create index subscription_credit_notes_fee_idx on public.subscription_credit_notes (fee_id);
create index subscription_credit_notes_open_idx on public.subscription_credit_notes (issued_on) where refunded_on is null;

comment on table public.subscription_credit_notes is
  'Hyvityslaskut tilausmaksusta (26.11.2026): номер из общей серии счетов, сумма без НДС не больше оплаченного сбора, ставка НДС исходного сбора. Пишут только admin_issue_subscription_credit_note и admin_set_credit_note_refunded; файл PDF — служебный ключ.';
comment on column public.subscription_credit_notes.net_cents is
  'Сумма кредит-ноты без НДС, положительная (в документе — со знаком минус).';
comment on column public.subscription_credit_notes.refunded_on is
  'Когда деньги возвращены клиенту. NULL — возврат ещё не сделан (виден в ежемесячной сверке).';

alter table public.subscription_credit_notes enable row level security;
revoke all on public.subscription_credit_notes from anon, authenticated;
grant select (
  id, number, fee_id, company_id, invoice_id, issued_on, net_cents, vat_bps, gross_cents,
  months, reason, file_path, refunded_on, created_at
) on public.subscription_credit_notes to authenticated;
grant select, insert, update on public.subscription_credit_notes to service_role;

/* Компания видит свои кредит-ноты (страница подписки), оператор — все. */
create policy subscription_credit_notes_select
  on public.subscription_credit_notes for select to authenticated
  using (company_id = (select app.current_company_id()) or (select app.is_admin()));

/*
 * Выписать кредит-ноту по оплаченному сбору. Сумма — без НДС, не больше
 * остатка (сумма сбора минус прежние кредит-ноты). months — только у
 * годового сбора, для записи «N/12»; сумму считает приложение
 * (src/lib/billing/refunds.ts) и показывает её оператору до отправки.
 *
 * p_cancel_plan («Päätä vuosisopimus») — в той же транзакции закончить
 * годовой план этого сбора: ends_on — последний день последнего
 * использованного месяца (месяц p_last_day, по умолчанию сегодня по
 * Хельсинки), cancelled_at — сейчас. Но: план с cancelled_at не покрывает
 * НИ ОДНОГО месяца в issue_monthly_subscriptions, а месяц последнего дня
 * ещё не выставлен (сбор за него начисляется 1-го следующего месяца) —
 * отметка отмены сразу превратила бы оплаченный годом месяц в месячный
 * сбор. Поэтому, пока последний использованный месяц ещё не закончился
 * (ends_on не раньше начала текущего месяца), план только укорачивается
 * и истекает сам после этого месяца — новых месяцев он уже не покрывает,
 * а отмена видна в audit_log (subscription.annual_plan_end). Если
 * последний день раньше начала плана (год не использован вовсе) —
 * cancelled_at сразу.
 */
create or replace function public.admin_issue_subscription_credit_note(
  p_fee_id uuid,
  p_net_cents integer,
  p_reason text,
  p_months integer default null,
  p_cancel_plan boolean default false,
  p_last_day date default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fee public.carrier_subscription_fees%rowtype;
  v_credited integer;
  v_year integer := extract(year from (now() at time zone 'Europe/Helsinki'))::integer;
  v_next integer;
  v_id uuid;
  v_reason text := btrim(coalesce(p_reason, ''));
  v_today date := (now() at time zone 'Europe/Helsinki')::date;
  v_plan public.carrier_annual_plans%rowtype;
  v_end date;
begin
  if not (select app.is_admin()) then
    raise exception 'Hyvityslaskun laatii vain ylläpito.' using errcode = '42501';
  end if;

  select * into v_fee from public.carrier_subscription_fees where id = p_fee_id for update;
  if v_fee.id is null then
    raise exception 'Maksua ei löydy.' using errcode = 'P0002';
  end if;
  if v_fee.paid_at is null then
    raise exception 'Maksamatonta maksua ei hyvitetä: poista ensin maksumerkintä tai jätä lasku maksamatta.' using errcode = '55000';
  end if;
  if char_length(v_reason) not between 3 and 1000 then
    raise exception 'Kirjoita hyvityksen syy (3–1000 merkkiä).' using errcode = '22023';
  end if;
  if p_months is not null and (v_fee.kind <> 'ANNUAL' or p_months not between 1 and 12) then
    raise exception 'Käyttämättömät kuukaudet koskevat vain vuosimaksua (1–12).' using errcode = '22023';
  end if;

  select coalesce(sum(n.net_cents), 0)::integer into v_credited
  from public.subscription_credit_notes n
  where n.fee_id = v_fee.id;

  if p_net_cents is null or p_net_cents < 1 or p_net_cents > v_fee.net_cents - v_credited then
    raise exception 'Hyvitys voi olla enintään maksettu summa ilman arvonlisäveroa miinus aiemmat hyvitykset (% senttiä).',
      v_fee.net_cents - v_credited using errcode = '22023';
  end if;

  insert into app.invoice_counters (year, last) values (v_year, 1)
  on conflict (year) do update set last = app.invoice_counters.last + 1
  returning last into v_next;

  insert into public.subscription_credit_notes (
    number, fee_id, company_id, invoice_id, net_cents, vat_bps, gross_cents, months, reason, created_by
  ) values (
    v_year::text || '-' || lpad(v_next::text, 4, '0'),
    v_fee.id, v_fee.carrier_company_id, v_fee.invoice_id,
    p_net_cents, v_fee.vat_bps,
    p_net_cents + round(p_net_cents * v_fee.vat_bps / 10000.0)::integer,
    p_months, v_reason, (select auth.uid())
  )
  returning id into v_id;

  perform app.audit('subscription.credit_note', v_fee.carrier_company_id::text, jsonb_build_object(
    'credit_note_id', v_id, 'fee_id', v_fee.id, 'net_cents', p_net_cents, 'months', p_months));

  if coalesce(p_cancel_plan, false) then
    select * into v_plan from public.carrier_annual_plans
    where fee_id = v_fee.id and cancelled_at is null
    for update;
    if v_plan.id is null then
      raise exception 'Tähän maksuun ei liity voimassa olevaa vuosisopimusta.' using errcode = '22023';
    end if;

    v_end := (date_trunc('month', coalesce(p_last_day, v_today)) + interval '1 month' - interval '1 day')::date;

    if v_end <= v_plan.starts_on then
      /* Год не начинался — план не покрывает ничего. */
      update public.carrier_annual_plans set cancelled_at = now() where id = v_plan.id;
    elsif v_end < v_plan.ends_on then
      update public.carrier_annual_plans
      set ends_on = v_end,
          /* Последний месяц уже выставлен — отмена ничего не перевыставит. */
          cancelled_at = case when v_end < date_trunc('month', v_today)::date then now() else null end
      where id = v_plan.id;
    end if;

    perform app.audit('subscription.annual_plan_end', v_fee.carrier_company_id::text, jsonb_build_object(
      'plan_id', v_plan.id, 'credit_note_id', v_id, 'previous_ends_on', v_plan.ends_on,
      'ends_on', greatest(least(v_end, v_plan.ends_on), v_plan.starts_on), 'cancelled', v_end <= v_plan.starts_on or v_end < date_trunc('month', v_today)::date));
  end if;

  return v_id;
end;
$$;

revoke all on function public.admin_issue_subscription_credit_note(uuid, integer, text, integer, boolean, date) from public, anon;
grant execute on function public.admin_issue_subscription_credit_note(uuid, integer, text, integer, boolean, date) to authenticated;

/* Деньги возвращены (дата) или отметка снята (NULL). */
create or replace function public.admin_set_credit_note_refunded(p_id uuid, p_refunded_on date)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid;
begin
  if not (select app.is_admin()) then
    raise exception 'Palautuksen kirjaa vain ylläpito.' using errcode = '42501';
  end if;

  update public.subscription_credit_notes
  set refunded_on = p_refunded_on,
      refunded_by = case when p_refunded_on is null then null else (select auth.uid()) end
  where id = p_id
  returning company_id into v_company;

  if v_company is null then
    raise exception 'Hyvityslaskua ei löydy.' using errcode = 'P0002';
  end if;

  perform app.audit('subscription.credit_note_refunded', v_company::text, jsonb_build_object(
    'credit_note_id', p_id, 'refunded_on', p_refunded_on));
end;
$$;

revoke all on function public.admin_set_credit_note_refunded(uuid, date) from public, anon;
grant execute on function public.admin_set_credit_note_refunded(uuid, date) to authenticated;

/*
 * Кредит-ноты приведённых компаний для выписки партнёра: исходный сбор,
 * сумма без НДС и дата записи. Комиссию снимает commission.ts — только
 * если исходный сбор ещё в строках оплаченных (partner_fee_lines).
 */
create or replace function public.partner_refund_lines(p_partner_id uuid default null)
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
  where c.partner_id = v_partner
    and not c.is_test
  order by n.issued_on, n.created_at;
end;
$$;

revoke all on function public.partner_refund_lines(uuid) from public, anon;
grant execute on function public.partner_refund_lines(uuid) to authenticated, service_role;

/* Сверке под служебным ключом нужны и прежние функции партнёра. */
grant execute on function public.partner_me(uuid) to service_role;
grant execute on function public.partner_fee_lines(uuid) to service_role;
grant execute on function public.partner_payouts_list(uuid) to service_role;


-- ── 2. Пожелание закончить пользование ─────────────────────────────

create table public.company_closure_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  status text not null default 'OPEN',
  /* Последний день пользования по желанию компании; NULL — как можно скорее. */
  last_day date,
  reason text,
  requested_at timestamptz not null default now(),
  requested_by uuid references auth.users (id) on delete set null,
  handled_at timestamptz,
  handled_by uuid references auth.users (id) on delete set null,
  operator_note text,
  constraint company_closure_requests_status check (status in ('OPEN', 'CANCELLED', 'DONE')),
  constraint company_closure_requests_reason check (reason is null or char_length(reason) <= 2000),
  constraint company_closure_requests_note check (operator_note is null or char_length(operator_note) <= 2000)
);

create unique index company_closure_requests_one_open on public.company_closure_requests (company_id) where status = 'OPEN';
create index company_closure_requests_open_idx on public.company_closure_requests (requested_at) where status = 'OPEN';

comment on table public.company_closure_requests is
  'Palvelun käytön lopettaminen (26.11.2026): пожелание компании закончить пользование и закрыть учётную запись. Пишут request_company_closure, cancel_company_closure и admin_set_closure_request.';

alter table public.company_closure_requests enable row level security;
revoke all on public.company_closure_requests from anon, authenticated;
grant select on public.company_closure_requests to authenticated;
grant select on public.company_closure_requests to service_role;

create policy company_closure_requests_select
  on public.company_closure_requests for select to authenticated
  using (company_id = (select app.current_company_id()) or (select app.is_admin()));

/* Владелец компании (не диспетчер). Открытое пожелание у компании одно. */
create or replace function public.request_company_closure(p_last_day date, p_reason text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid := (select app.current_company_id());
  v_id uuid;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  if v_company is null or not exists (
    select 1 from public.profiles pr
    where pr.id = (select auth.uid()) and pr.company_id = v_company and pr.member_kind is distinct from 'DISPATCHER'
  ) then
    raise exception 'Palvelun lopettamista voi pyytää yrityksen pääkäyttäjä.' using errcode = '42501';
  end if;
  if p_last_day is not null and p_last_day < (now() at time zone 'Europe/Helsinki')::date then
    raise exception 'Viimeinen käyttöpäivä ei voi olla menneisyydessä.' using errcode = '22023';
  end if;
  if exists (select 1 from public.company_closure_requests r where r.company_id = v_company and r.status = 'OPEN') then
    raise exception 'Pyyntö on jo lähetetty.' using errcode = '23505';
  end if;

  insert into public.company_closure_requests (company_id, last_day, reason, requested_by)
  values (v_company, p_last_day, v_reason, (select auth.uid()))
  returning id into v_id;

  perform app.audit('company.closure_request', v_company::text, jsonb_build_object('request_id', v_id, 'last_day', p_last_day));
  return v_id;
end;
$$;

revoke all on function public.request_company_closure(date, text) from public, anon;
grant execute on function public.request_company_closure(date, text) to authenticated;

create or replace function public.cancel_company_closure(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid := (select app.current_company_id());
begin
  if v_company is null or not exists (
    select 1 from public.profiles pr
    where pr.id = (select auth.uid()) and pr.company_id = v_company and pr.member_kind is distinct from 'DISPATCHER'
  ) then
    raise exception 'Pyynnön voi perua yrityksen pääkäyttäjä.' using errcode = '42501';
  end if;

  update public.company_closure_requests
  set status = 'CANCELLED', handled_at = now(), handled_by = (select auth.uid())
  where id = p_id and company_id = v_company and status = 'OPEN';

  if not found then
    raise exception 'Avointa pyyntöä ei löydy.' using errcode = 'P0002';
  end if;

  perform app.audit('company.closure_cancel', v_company::text, jsonb_build_object('request_id', p_id));
end;
$$;

revoke all on function public.cancel_company_closure(uuid) from public, anon;
grant execute on function public.cancel_company_closure(uuid) to authenticated;

/* Оператор: DONE — обработано (учётная запись закрыта), OPEN — вернуть в работу. */
create or replace function public.admin_set_closure_request(p_id uuid, p_status text, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid;
begin
  if not (select app.is_admin()) then
    raise exception 'Pyynnön käsittelee vain ylläpito.' using errcode = '42501';
  end if;
  if p_status not in ('OPEN', 'DONE') then
    raise exception 'Tuntematon tila.' using errcode = '22023';
  end if;

  update public.company_closure_requests
  set status = p_status,
      handled_at = case when p_status = 'DONE' then now() else null end,
      handled_by = case when p_status = 'DONE' then (select auth.uid()) else null end,
      operator_note = coalesce(nullif(btrim(coalesce(p_note, '')), ''), operator_note)
  where id = p_id
  returning company_id into v_company;

  if v_company is null then
    raise exception 'Pyyntöä ei löydy.' using errcode = 'P0002';
  end if;

  perform app.audit('company.closure_handled', v_company::text, jsonb_build_object('request_id', p_id, 'status', p_status));
end;
$$;

revoke all on function public.admin_set_closure_request(uuid, text, text) from public, anon;
grant execute on function public.admin_set_closure_request(uuid, text, text) to authenticated;


-- ── 3. Ежемесячная сверка ──────────────────────────────────────────

create table public.reconciliation_months (
  /* Сверяемый месяц, первое число (напоминание 5.12 — за ноябрь). */
  month date primary key,
  reminded_at timestamptz,
  reminders integer not null default 0,
  reconciled_at timestamptz,
  reconciled_by uuid references auth.users (id) on delete set null,
  note text,
  constraint reconciliation_months_first check (month = date_trunc('month', month)::date),
  constraint reconciliation_months_note check (note is null or char_length(note) <= 1000)
);

comment on table public.reconciliation_months is
  'Kuukausittainen täsmäytys (26.11.2026): когда напомнили и кто/когда отметил месяц сверенным. После отметки напоминание не шлётся.';

alter table public.reconciliation_months enable row level security;
revoke all on public.reconciliation_months from anon, authenticated;
grant select on public.reconciliation_months to authenticated;
grant select, insert, update on public.reconciliation_months to service_role;

create policy reconciliation_months_select_admin
  on public.reconciliation_months for select to authenticated
  using ((select app.is_admin()));

/* Отметить месяц сверенным (p_done) или снять отметку. */
create or replace function public.admin_set_reconciled(p_month date, p_done boolean, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_month date := date_trunc('month', p_month)::date;
begin
  if not (select app.is_admin()) then
    raise exception 'Täsmäytyksen merkitsee vain ylläpito.' using errcode = '42501';
  end if;
  if v_month is null or v_month > date_trunc('month', (now() at time zone 'Europe/Helsinki'))::date then
    raise exception 'Kuukausi ei voi olla tulevaisuudessa.' using errcode = '22023';
  end if;

  insert into public.reconciliation_months (month, reconciled_at, reconciled_by, note)
  values (
    v_month,
    case when p_done then now() end,
    case when p_done then (select auth.uid()) end,
    nullif(btrim(coalesce(p_note, '')), '')
  )
  on conflict (month) do update
    set reconciled_at = excluded.reconciled_at,
        reconciled_by = excluded.reconciled_by,
        note = coalesce(excluded.note, public.reconciliation_months.note);

  perform app.audit('reconciliation.mark', v_month::text, jsonb_build_object('done', p_done));
end;
$$;

revoke all on function public.admin_set_reconciled(date, boolean, text) from public, anon;
grant execute on function public.admin_set_reconciled(date, boolean, text) to authenticated;

/* Адрес маршрута — от адреса отчётов, как у остальных заданий. */
insert into app.runtime_config (key, value, note)
select 'reconciliation_url',
       regexp_replace(value, '/api/reports/weekly$', '/api/reconciliation/remind'),
       'Ежемесячная сверка оператора (5-го и раз в неделю, пока не отмечено). Будит app.run_reconciliation_reminder.'
from app.runtime_config
where key = 'reports_url' and value ~ '/api/reports/weekly$'
on conflict (key) do nothing;

/*
 * Будит маршрут, только если прошлый месяц ещё не отмечен сверенным —
 * после отметки напоминания нет.
 */
create or replace function app.run_reconciliation_reminder()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_month date := (date_trunc('month', (now() at time zone 'Europe/Helsinki')) - interval '1 month')::date;
  v_url text;
  v_secret text;
  v_request bigint;
begin
  if exists (select 1 from public.reconciliation_months r where r.month = v_month and r.reconciled_at is not null) then
    return null;
  end if;

  select value into v_url from app.runtime_config where key = 'reconciliation_url';
  select value into v_secret from app.runtime_config where key = 'reports_secret';

  if v_url is null or v_secret is null then
    raise notice 'Täsmäytysmuistutus ei lähtenyt: app.runtime_config ilman reconciliation_url tai reports_secret.';
    return null;
  end if;

  select net.http_post(
    url := v_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_secret),
    body := jsonb_build_object('month', v_month),
    timeout_milliseconds := 60000
  ) into v_request;

  insert into app.scheduler_calls (request_id, job)
  values (v_request, 'reconciliation')
  on conflict (request_id) do nothing;

  return v_request;
end;
$$;

revoke all on function app.run_reconciliation_reminder() from public, anon, authenticated;

do $$
begin
  perform cron.unschedule('rahtis-reconciliation');
exception
  when others then
    null;
end;
$$;

/* 5., 12., 19. ja 26. päivä klo 6.00 UTC (8–9 Suomen aikaa). */
select cron.schedule(
  'rahtis-reconciliation',
  '0 6 5,12,19,26 * *',
  $$ select app.run_reconciliation_reminder(); $$
);
