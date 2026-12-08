-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · прогон 08.12.2026: деньги перевозчика, объекты, партнёры
-- (docs/audit-2026-12/ПРОГОН-08-12.md, F3, F4, F6, F7, F8, F9, F11)
--
--   F3  год вперёд покупает только главный пользователь компании, не
--       диспетчер (42501, hint OWNER);
--   F8  повторная покупка года в том же месяце после кредит-ноты: два
--       сбора ANNUAL в одном месяце допустимы; от двойной покупки
--       защищает проверка действующего года (под блокировкой компании);
--   F4  комиссия партнёра — только с оплат, полученных, пока компания
--       была привязана к этому партнёру (периоды partner_attributions);
--       ставка, срок, главный представитель и его доля — снятые в
--       момент привязки. Задним числом ничего не переезжает;
--   F6  объект с днями, рейсами, талонами или счетами из кабинета не
--       удаляется — только закрывается (CLOSED);
--   F7  подтверждение прораба — только за те же 62 дня, что видны на
--       его странице (ссылку перевозчик меняет сам — приложение);
--   F9  номер счёта перевозчика выдаётся и записывается в счёт одной
--       транзакцией (number_carrier_invoice) — без пропусков в серии;
--   F11 задание счетов по объектам — каждое утро, а не только в
--       понедельник: сорвавшийся запуск навёрстывается наутро.
--
-- Каждая функция — от последнего определения (указано у функции).
-- ═══════════════════════════════════════════════════════════════════


-- ── F8. Сборы: уникальность только у месячных ──────────────────────

/*
 * Было (20261030030000_subscription_ladder): unique (carrier_company_id,
 * month, kind). После кредит-ноты с окончанием года в этом месяце новый
 * год в том же месяце падал на 23505: строка ANNUAL этого месяца уже есть.
 * Месячный сбор по-прежнему один на месяц (на нём стоит on conflict в
 * issue_monthly_subscriptions); годовых в месяце может быть больше одного.
 */
alter table public.carrier_subscription_fees drop constraint if exists carrier_subscription_fees_unique;

create unique index if not exists carrier_subscription_fees_month_unique
  on public.carrier_subscription_fees (carrier_company_id, month, kind)
  where kind <> 'ANNUAL';

/* Последнее определение — 20261205110000_billing_vehicle_use; изменён только on conflict (частичный индекс). */
create or replace function public.issue_monthly_subscriptions(p_month date)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_month date := date_trunc('month', p_month)::date;
  v_end date := (date_trunc('month', p_month) + interval '1 month' - interval '1 day')::date;
  v_count integer;
begin
  insert into public.carrier_subscription_fees (
    carrier_company_id, month, kind, active_vehicles, unit_cents, net_cents, vat_bps, gross_cents
  )
  select
    x.company_id, v_month, 'MONTH', x.billed,
    round(x.net::numeric / x.billed)::integer,
    x.net,
    x.vat_bps,
    x.net + round(x.net * x.vat_bps / 10000.0)::integer
  from (
    select
      a.company_id,
      /* Первая машина бесплатна и считается внутри года, если он есть. */
      a.vehicles - greatest(least(a.vehicles, coalesce(p.vehicles, 0)), 1) as billed,
      app.subscription_ladder_cents(a.vehicles) - app.subscription_ladder_cents(least(a.vehicles, coalesce(p.vehicles, 0))) as net,
      case when c.country = 'FI' then 2550 else 0 end as vat_bps
    from (
      /* С 24.11.2026 — любая машина, использованная в RAHTIS в этом месяце, а не только с закрытым рейсом. */
      select u.company_id, count(distinct u.vehicle_id)::integer as vehicles
      from app.vehicles_in_use(v_month, v_end) u
      group by u.company_id
    ) a
    join public.companies c on c.id = a.company_id
    left join public.carrier_annual_plans p
      on p.company_id = a.company_id and p.cancelled_at is null and p.starts_on <= v_month and p.ends_on >= v_end
    where not c.is_test
      and c.partnership = 'SUBSCRIBER'
      and (app.free_until(c.id) is null or app.free_until(c.id) < v_end)
      /* Переведённым с подряда — с 1.1.2027. */
      and (c.subscription_fees_from is null or c.subscription_fees_from <= v_month)
  ) x
  where x.billed > 0 and x.net > 0
  on conflict (carrier_company_id, month, kind) where kind <> 'ANNUAL' do nothing;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.issue_monthly_subscriptions(date) from public, anon, authenticated;
grant execute on function public.issue_monthly_subscriptions(date) to service_role;


-- ── F3 + F8. Год вперёд: только главный пользователь ────────────────

/*
 * Последнее определение — 20261106160000_no_subcontract. Добавлено:
 *   · покупает только главный пользователь (profiles.member_kind не
 *     DISPATCHER) — около 16 тыс. € одним счётом (F3);
 *   · строка компании блокируется до проверки «год уже оплачен»: две
 *     параллельные покупки не проходят обе — теперь, когда уникальность
 *     сбора ANNUAL за месяц снята (F8).
 */
create or replace function public.carrier_annual_plan_create(p_vehicles integer)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company public.companies;
  v_now date := (now() at time zone 'Europe/Helsinki')::date;
  v_start date := (date_trunc('month', v_now) + interval '1 month')::date;
  v_free date;
  v_net integer;
  v_vat integer;
  v_fee uuid;
  v_plan uuid;
begin
  select * into v_company from public.companies where id = (select app.current_company_id()) for update;
  if v_company.id is null then
    raise exception 'Компания не найдена.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.profiles pr
    where pr.id = (select auth.uid()) and pr.company_id = v_company.id and pr.member_kind is distinct from 'DISPATCHER'
  ) then
    raise exception 'Vuosimaksun voi ostaa vain yrityksen pääkäyttäjä.' using errcode = '42501', hint = 'OWNER';
  end if;
  if v_company.partnership is distinct from 'SUBSCRIBER' then
    raise exception 'Год вперёд — только на подписке.' using errcode = '42501';
  end if;
  if (select version from public.legal_documents where id = public.active_legal_document('TERMS')) < app.annual_terms_version() then
    raise exception 'Оплата года вперёд откроется с новыми условиями.' using errcode = '55000';
  end if;
  if p_vehicles is null or p_vehicles not between 2 and 99 then
    raise exception 'Число машин 2–99 (первая бесплатна); от 100 — по договорённости.' using errcode = '22023';
  end if;

  /* Бесплатный период не съедается годом: год начинается после него. */
  v_free := app.free_until(v_company.id);
  if v_free is not null and v_free >= v_start then
    v_start := (date_trunc('month', v_free) + interval '1 month')::date;
  end if;
  if v_company.subscription_fees_from is not null and v_company.subscription_fees_from > v_start then
    v_start := date_trunc('month', v_company.subscription_fees_from)::date;
  end if;

  if exists (
    select 1 from public.carrier_annual_plans
    where company_id = v_company.id and cancelled_at is null and ends_on >= v_start
  ) then
    raise exception 'Год уже оплачен.' using errcode = '23505';
  end if;

  v_net := round(app.subscription_ladder_cents(p_vehicles) * 12 * (10000 - app.annual_discount_bps()) / 10000.0)::integer;
  v_vat := case when v_company.country = 'FI' then 2550 else 0 end;

  /* В строке сбора — платные машины (без первой), цена за машину в месяц со скидкой. */
  insert into public.carrier_subscription_fees (
    carrier_company_id, month, kind, active_vehicles, unit_cents, net_cents, vat_bps, gross_cents
  ) values (
    v_company.id, date_trunc('month', v_now)::date, 'ANNUAL', p_vehicles - 1,
    round(v_net::numeric / (p_vehicles - 1) / 12)::integer, v_net, v_vat,
    v_net + round(v_net * v_vat / 10000.0)::integer
  )
  returning id into v_fee;

  insert into public.carrier_annual_plans (company_id, vehicles, starts_on, ends_on, fee_id, created_by)
  values (v_company.id, p_vehicles, v_start, (v_start + interval '12 months' - interval '1 day')::date, v_fee, auth.uid())
  returning id into v_plan;

  return v_plan;
end;
$$;

revoke all on function public.carrier_annual_plan_create(integer) from public, anon;
grant execute on function public.carrier_annual_plan_create(integer) to authenticated;


-- ── F4. Комиссия партнёра — по периодам привязки ───────────────────

/*
 * Решение владельца 08.12.2026: партнёр получает комиссию только с оплат,
 * полученных ПОСЛЕ привязки к нему компании; смена партнёра или ставки не
 * пересчитывает прошлое. Прежде строки комиссии брались по текущему
 * companies.partner_id: при переводе компании к другому партнёру прежний
 * терял уже начисленное, новый получал оплаты до привязки; доля главного —
 * по текущим parent_partner_id и override_bps.
 *
 * Условия привязки снимаются в саму запись журнала: ставка и срок
 * партнёра, его главный представитель и доля главного на этот момент.
 */
alter table public.partner_attributions
  add column if not exists commission_bps integer,
  add column if not exists commission_months integer,
  add column if not exists parent_partner_id uuid references public.partners (id) on delete set null,
  add column if not exists override_bps integer;

comment on column public.partner_attributions.commission_bps is
  'Ставка партнёра на момент привязки (08.12.2026): по ней комиссия с оплат этого периода.';
comment on column public.partner_attributions.parent_partner_id is
  'Главный представитель партнёра на момент привязки: ему доля override_bps с оплат этого периода.';

/* Прежние записи: условия из снимка привязки, иначе текущие условия партнёра. */
update public.partner_attributions a
set commission_bps = coalesce(
      (select t.commission_bps from public.partner_company_terms t where t.company_id = a.company_id and t.partner_id = a.partner_id),
      p.commission_bps),
    commission_months = coalesce(
      (select t.commission_months from public.partner_company_terms t where t.company_id = a.company_id and t.partner_id = a.partner_id),
      p.commission_months),
    parent_partner_id = p.parent_partner_id,
    override_bps = p.override_bps
from public.partners p
where p.id = a.partner_id
  and a.commission_bps is null;

create or replace function app.partner_attribution_terms()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_partner public.partners%rowtype;
begin
  if new.partner_id is not null then
    select * into v_partner from public.partners where id = new.partner_id;
    new.commission_bps := coalesce(new.commission_bps, v_partner.commission_bps);
    new.commission_months := coalesce(new.commission_months, v_partner.commission_months);
    new.parent_partner_id := coalesce(new.parent_partner_id, v_partner.parent_partner_id);
    new.override_bps := coalesce(new.override_bps, v_partner.override_bps);
  end if;
  return new;
end;
$$;

revoke all on function app.partner_attribution_terms() from public, anon, authenticated;

drop trigger if exists partner_attributions_terms on public.partner_attributions;
create trigger partner_attributions_terms
  before insert on public.partner_attributions
  for each row execute function app.partner_attribution_terms();

/*
 * Периоды привязки: с записи журнала о привязке до следующей записи по
 * той же компании (смена или снятие партнёра). Привязка без записи в
 * журнале (на случай записи мимо функций) — с companies.partner_attributed_at.
 */
create or replace function app.partner_periods()
returns table (
  company_id uuid,
  partner_id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  commission_bps integer,
  commission_months integer,
  parent_partner_id uuid,
  override_bps integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select x.company_id, x.partner_id, x.changed_at, x.next_at,
         x.commission_bps, x.commission_months, x.parent_partner_id, x.override_bps
  from (
    select a.company_id, a.partner_id, a.changed_at,
           lead(a.changed_at) over (partition by a.company_id order by a.changed_at, a.id) as next_at,
           a.commission_bps, a.commission_months, a.parent_partner_id, a.override_bps
    from public.partner_attributions a
  ) x
  where x.partner_id is not null

  union all

  select c.id, c.partner_id, c.partner_attributed_at, null::timestamptz,
         t.commission_bps, t.commission_months, p.parent_partner_id, p.override_bps
  from public.companies c
  join public.partners p on p.id = c.partner_id
  left join public.partner_company_terms t on t.company_id = c.id and t.partner_id = c.partner_id
  where c.partner_id is not null
    and not exists (
      select 1 from public.partner_attributions a
      where a.company_id = c.id and a.partner_id = c.partner_id and a.changed_at >= c.partner_attributed_at
    );
$$;

revoke all on function app.partner_periods() from public, anon, authenticated;

/* Последнее определение — 20261208100000_partners. Строки — оплаты внутри периодов привязки к партнёру. */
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
         coalesce(pp.commission_bps, p.commission_bps),
         coalesce(pp.commission_months, p.commission_months)
  from app.partner_periods() pp
  join public.companies c on c.id = pp.company_id
  join public.partners p on p.id = pp.partner_id
  join public.carrier_subscription_fees f on f.carrier_company_id = c.id
  where pp.partner_id = v_partner
    and not c.is_test
    and f.paid_at is not null
    and f.paid_at >= pp.starts_at
    and (pp.ends_at is null or f.paid_at < pp.ends_at)
  order by f.paid_at, f.month;
end;
$$;

revoke all on function public.partner_fee_lines(uuid) from public, anon;
grant execute on function public.partner_fee_lines(uuid) to authenticated, service_role;

/*
 * Последнее определение — 20261208400000_subscription_refunds. Кредит-ноты
 * по сборам, оплаченным в периоде привязки к партнёру (сбор, с которого
 * отметку оплаты сняли, — по дате записи кредит-ноты).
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
  join app.partner_periods() pp on pp.company_id = c.id and pp.partner_id = v_partner
  where not c.is_test
    and coalesce(f.paid_at, n.created_at) >= pp.starts_at
    and (pp.ends_at is null or coalesce(f.paid_at, n.created_at) < pp.ends_at)
  order by n.issued_on, n.created_at;
end;
$$;

revoke all on function public.partner_refund_lines(uuid) from public, anon;
grant execute on function public.partner_refund_lines(uuid) to authenticated, service_role;

/*
 * Последнее определение — 20261210130000_partner_subagents. Доля главного —
 * с оплат в периоде привязки к подагенту, главному на момент привязки, по
 * доле на тот же момент.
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
         coalesce(pp.override_bps, p.override_bps),
         coalesce(pp.commission_months, p.commission_months)
  from app.partner_periods() pp
  join public.partners p on p.id = pp.partner_id
  join public.companies c on c.id = pp.company_id
  join public.carrier_subscription_fees f on f.carrier_company_id = c.id
  where pp.parent_partner_id = v_partner
    and not c.is_test
    and f.paid_at is not null
    and f.paid_at >= pp.starts_at
    and (pp.ends_at is null or f.paid_at < pp.ends_at)
  order by f.paid_at, f.month;
end;
$$;

revoke all on function public.partner_override_fee_lines(uuid) from public, anon;
grant execute on function public.partner_override_fee_lines(uuid) to authenticated, service_role;

/* Последнее определение — 20261210130000_partner_subagents. */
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
  join app.partner_periods() pp on pp.company_id = c.id and pp.parent_partner_id = v_partner
  where not c.is_test
    and coalesce(f.paid_at, n.created_at) >= pp.starts_at
    and (pp.ends_at is null or coalesce(f.paid_at, n.created_at) < pp.ends_at)
  order by n.issued_on, n.created_at;
end;
$$;

revoke all on function public.partner_override_refund_lines(uuid) from public, anon;
grant execute on function public.partner_override_refund_lines(uuid) to authenticated, service_role;


-- ── F6. Объект с работой не удаляется ──────────────────────────────

/*
 * site_jobs_own (for all) позволял перевозчику удалить объект запросом к
 * API — вместе с днями, рейсами, талонами и данными SIIRTO (on delete
 * cascade), а у счетов объекта пропадала ссылка на него. Теперь объект,
 * у которого есть дни, талоны или счета, из кабинета только закрывается
 * (status CLOSED). Служебный ключ и удаление компании не затронуты.
 * Без security definer: проверка видит строки своей компании под RLS.
 */
create or replace function app.site_job_delete_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' and (
       exists (select 1 from public.site_days d where d.job_id = old.id)
    or exists (select 1 from public.weigh_tickets w where w.job_id = old.id)
    or exists (select 1 from public.carrier_invoices i where i.job_id = old.id)
  ) then
    raise exception 'Työmaalla on jo päiviä, kuormia tai laskuja: sulje työmaa poistamisen sijaan.' using errcode = '55000';
  end if;
  return old;
end;
$$;

revoke all on function app.site_job_delete_guard() from public, anon, authenticated;

drop trigger if exists site_jobs_delete_guard on public.site_jobs;
create trigger site_jobs_delete_guard
  before delete on public.site_jobs
  for each row execute function app.site_job_delete_guard();


-- ── F7. Подтверждение прораба — в окне страницы ────────────────────

/*
 * Последнее определение — 20261125140000_sites_fleet_fixes. Страница
 * прораба (site_foreman_view) показывает дни за 62 дня; подтвердить по
 * ссылке можно было любой день объекта, в том числе давний. Теперь — те
 * же 62 дня.
 */
create or replace function public.site_foreman_approve(p_token uuid, p_day_id uuid, p_name text, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day public.site_days;
begin
  if length(btrim(coalesce(p_name, ''))) < 2 then
    raise exception 'Имя обязательно.' using errcode = '22023';
  end if;

  select d.* into v_day
  from public.site_days d
  join public.site_jobs j on j.id = d.job_id
  where d.id = p_day_id and j.foreman_token = p_token
    and j.status = 'ACTIVE' and d.approved_at is null
    and d.day >= current_date - 62
  for update of d;

  if v_day.id is null then
    raise exception 'День не найден.' using errcode = 'P0002';
  end if;
  if v_day.ended_at is null and not exists (select 1 from public.site_loads where day_id = v_day.id) then
    raise exception 'День не закончен: нет ни отметки конца, ни рейсов.' using errcode = '55000';
  end if;

  update public.site_days
  set approved_at = now(),
      approved_by = left(btrim(p_name), 120),
      approval_note = nullif(left(btrim(coalesce(p_note, '')), 500), '')
  where id = v_day.id;
end;
$$;

revoke all on function public.site_foreman_approve(uuid, uuid, text, text) from public;
grant execute on function public.site_foreman_approve(uuid, uuid, text, text) to anon, authenticated;


-- ── F9. Номер счёта перевозчика — одной транзакцией ────────────────

/*
 * Прежде сервер брал номер (next_carrier_invoice_number) и записывал его
 * в счёт отдельным запросом; сорвалась запись — счёт отменялся, а номер
 * уже был выдан: пропуск в серии. Здесь счётчик и запись номера — одна
 * транзакция: ошибка откатывает обе. Только для черновика (DRAFT-…):
 * счёт с номером второй раз не нумеруется. Ссылку платежа ставит сервер
 * при доставке (src/lib/sites/invoicing.ts, src/lib/invoices/freight.ts).
 */
create or replace function public.number_carrier_invoice(p_invoice_id uuid, p_year integer)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid;
  v_number text;
begin
  select i.company_id into v_company
  from public.carrier_invoices i
  where i.id = p_invoice_id and i.number like 'DRAFT-%'
  for update;
  if v_company is null then
    raise exception 'Черновик счёта не найден или номер уже выдан.' using errcode = 'P0002';
  end if;

  v_number := app.next_carrier_invoice_number(v_company, p_year);
  update public.carrier_invoices set number = v_number where id = p_invoice_id;
  return v_number;
end;
$$;

revoke all on function public.number_carrier_invoice(uuid, integer) from public, anon, authenticated;
grant execute on function public.number_carrier_invoice(uuid, integer) to service_role;


-- ── F11. Счета по объектам — каждое утро ───────────────────────────

/*
 * Было (20261026130000_site_invoices): только понедельник 05:00 UTC.
 * Сорвавшийся запуск ждал следующего понедельника. Теперь — каждый день;
 * граница периода считается в приложении (invoiceCutoff), в обычный день
 * выставлять нечего.
 */
do $$
begin
  perform cron.unschedule('rahtis-site-invoices');
exception
  when others then
    null;
end;
$$;

select cron.schedule('rahtis-site-invoices', '0 5 * * *', $$ select app.run_site_invoices(); $$);
