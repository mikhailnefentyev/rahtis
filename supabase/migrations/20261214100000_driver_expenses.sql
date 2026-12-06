-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · расходы водителя (06.12.2026, этап 2 плана приложения водителя)
--
-- Водитель записывает в приложении стоянку, платную дорогу, паром,
-- мойку, штраф или прочее: сумму с НДС, НДС (если есть на чеке), валюту,
-- страну, продавца и фото чека. Как у Webfleet и DFDS (отчёт «стоянка и
-- дорожные сборы»): перевозчик видит расход с чеком сразу, а не в конце
-- месяца пачкой бумажек.
--
-- Решения:
--   · своя таблица, а не строки vehicle_costs: у расхода водителя есть
--     водитель, чек, НДС, страна и возмещение (платил своими — перевозчик
--     возвращает); в журнал расходов машины идёт копия суммы без НДС,
--     чтобы доходность видела её сразу — как у обслуживания
--     (maintenance_records.cost_id);
--   · копия — только если водитель закреплён за машиной и компании открыта
--     доходность (app.own_orders_allowed), как у обслуживания;
--   · паром в журнале машины — «прочее» (там нет такого вида);
--   · запись — только функцией под сессией водителя, повтор из очереди
--     телефона узнаётся по идентификатору действия (driver_event_seen).
-- ═══════════════════════════════════════════════════════════════════

create table public.driver_expenses (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  driver_id uuid references public.drivers (id) on delete set null,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  spent_at timestamptz not null,
  category text not null constraint driver_expenses_category
    check (category in ('PARKING', 'TOLLS', 'FERRY', 'WASH', 'FINE', 'OTHER')),
  /* С НДС, в валюте чека. Верх — как у vehicle_costs (форинты). */
  amount_cents bigint not null constraint driver_expenses_amount check (amount_cents between 1 and 1000000000),
  vat_cents bigint constraint driver_expenses_vat check (vat_cents >= 0),
  currency public.currency_code not null,
  country text constraint driver_expenses_country check (country ~ '^[A-Z]{2}$'),
  vendor text constraint driver_expenses_vendor check (char_length(vendor) <= 120),
  note text constraint driver_expenses_note check (char_length(note) <= 300),
  receipt_path text,
  /* Кто платил: карта компании или свои деньги водителя (тогда — возместить). */
  paid_by text not null default 'COMPANY' constraint driver_expenses_paid_by check (paid_by in ('COMPANY', 'DRIVER')),
  reimbursed_at timestamptz,
  reimbursed_by uuid references auth.users (id) on delete set null,
  /* Копия в журнале расходов машины, если записалась. */
  cost_id uuid references public.vehicle_costs (id) on delete set null,
  event_id uuid unique,
  created_at timestamptz not null default now(),
  constraint driver_expenses_vat_le check (vat_cents is null or vat_cents <= amount_cents)
);

create index driver_expenses_company on public.driver_expenses (company_id, spent_at desc);
create index driver_expenses_driver on public.driver_expenses (driver_id, spent_at desc);

alter table public.driver_expenses enable row level security;

/* Читает своя компания и сам водитель; пишут только функции ниже. */
create policy driver_expenses_company_read on public.driver_expenses for select to authenticated
  using (company_id = (select app.current_company_id()));
create policy driver_expenses_driver_read on public.driver_expenses for select to authenticated
  using (driver_id = (select app.current_driver_id()));

revoke all on public.driver_expenses from anon, authenticated;
grant select on public.driver_expenses to authenticated;


-- ── Водитель: состояние экрана ─────────────────────────────────────

create or replace function public.driver_expense_state()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_vehicle jsonb;
begin
  select * into v_driver from public.drivers where id = (select app.current_driver_id());
  if v_driver.id is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  select jsonb_build_object('id', v.id, 'plate', v.plate) into v_vehicle
  from public.vehicle_drivers vd
  join public.vehicles v on v.id = vd.vehicle_id
  where vd.driver_id = v_driver.id and upper_inf(vd.during)
  limit 1;

  return jsonb_build_object(
    'company_id', v_driver.company_id,
    'currency', app.company_currency(v_driver.company_id),
    'vehicle', v_vehicle,
    'entries', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id,
        'spent_at', e.spent_at,
        'category', e.category,
        'amount_cents', e.amount_cents,
        'vat_cents', e.vat_cents,
        'currency', e.currency,
        'country', e.country,
        'vendor', e.vendor,
        'paid_by', e.paid_by,
        'reimbursed_at', e.reimbursed_at,
        'has_receipt', e.receipt_path is not null
      ) order by e.spent_at desc)
      from (
        select * from public.driver_expenses
        where driver_id = v_driver.id
        order by spent_at desc
        limit 30
      ) e
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.driver_expense_state() from public, anon;
grant execute on function public.driver_expense_state() to authenticated;


-- ── Водитель: записать расход ──────────────────────────────────────

create or replace function public.driver_expense_add(
  p_data jsonb,
  p_at timestamptz default null,
  p_event_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_vehicle uuid;
  v_at timestamptz := coalesce(app.client_time(p_at), clock_timestamp());
  v_category text;
  v_amount bigint;
  v_vat bigint;
  v_currency text;
  v_country text;
  v_vendor text;
  v_note text;
  v_paid_by text;
  v_date date;
  v_receipt text := nullif(p_data ->> 'receipt_path', '');
  v_id uuid;
  v_cost uuid;
begin
  select * into v_driver from public.drivers where id = (select app.current_driver_id());
  if v_driver.id is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  if app.driver_event_seen(p_event_id, 'EXPENSE', p_at) then
    return;
  end if;

  v_category := upper(coalesce(p_data ->> 'category', ''));
  if v_category not in ('PARKING', 'TOLLS', 'FERRY', 'WASH', 'FINE', 'OTHER') then
    raise exception 'Неизвестный вид расхода.' using errcode = '22023';
  end if;

  v_amount := round(nullif(p_data ->> 'amount', '')::numeric * 100)::bigint;
  if v_amount is null or v_amount not between 1 and 1000000000 then
    raise exception 'Сумма не указана.' using errcode = '22023';
  end if;
  v_vat := round(nullif(p_data ->> 'vat', '')::numeric * 100)::bigint;
  if v_vat is not null and (v_vat < 0 or v_vat > v_amount) then
    v_vat := null;
  end if;

  /* Валюта чека — из списка валют платформы; не наша — валюта компании. */
  v_currency := upper(coalesce(p_data ->> 'currency', ''));
  if not exists (select 1 from unnest(enum_range(null::public.currency_code)) c where c::text = v_currency) then
    v_currency := app.company_currency(v_driver.company_id);
  end if;

  v_country := upper(nullif(btrim(coalesce(p_data ->> 'country', '')), ''));
  if v_country !~ '^[A-Z]{2}$' then
    v_country := null;
  end if;
  v_vendor := nullif(left(btrim(coalesce(p_data ->> 'vendor', '')), 120), '');
  v_note := nullif(left(btrim(coalesce(p_data ->> 'note', '')), 300), '');
  v_paid_by := case when p_data ->> 'paid_by' = 'DRIVER' then 'DRIVER' else 'COMPANY' end;

  /*
   * Дата чека: водитель вносит вчерашнюю стоянку сегодня. Не позже
   * сегодняшнего дня и не старше 60 дней; день другой — полдень того дня.
   */
  if (p_data ->> 'date') ~ '^\d{4}-\d{2}-\d{2}$' then
    v_date := (p_data ->> 'date')::date;
    if v_date between (now() at time zone 'Europe/Helsinki')::date - 60 and (now() at time zone 'Europe/Helsinki')::date
       and v_date <> (v_at at time zone 'Europe/Helsinki')::date then
      v_at := (v_date + time '12:00') at time zone 'Europe/Helsinki';
    end if;
  end if;

  /* Чек — только из папки своей компании: путь собирает сервер, но верить ему на слово незачем. */
  if v_receipt is not null
     and v_receipt !~ ('^' || v_driver.company_id::text || '/expenses/[0-9a-f-]{36}\.(jpg|png|webp)$') then
    v_receipt := null;
  end if;

  select vehicle_id into v_vehicle from public.vehicle_drivers
  where driver_id = v_driver.id and upper_inf(during)
  limit 1;

  insert into public.driver_expenses (
    company_id, driver_id, vehicle_id, spent_at, category, amount_cents, vat_cents, currency,
    country, vendor, note, receipt_path, paid_by, event_id)
  values (
    v_driver.company_id, v_driver.id, v_vehicle, v_at, v_category, v_amount, v_vat,
    v_currency::public.currency_code, v_country, v_vendor, v_note, v_receipt, v_paid_by, p_event_id)
  returning id into v_id;

  /* Копия без НДС — в доходность машины. */
  if v_vehicle is not null and coalesce(app.own_orders_allowed(v_driver.company_id), false) then
    insert into public.vehicle_costs (company_id, vehicle_id, spent_on, category, amount_cents, currency, note, supplier, created_by)
    values (
      v_driver.company_id, v_vehicle, (v_at at time zone 'Europe/Helsinki')::date,
      case when v_category = 'FERRY' then 'OTHER' else v_category end,
      greatest(v_amount - coalesce(v_vat, 0), 1),
      v_currency::public.currency_code,
      left(concat_ws(' · ', v_driver.full_name, case when v_category = 'FERRY' then 'FERRY' end, v_note), 200),
      v_vendor,
      auth.uid()
    )
    returning id into v_cost;
    update public.driver_expenses set cost_id = v_cost where id = v_id;
  end if;
end;
$$;

revoke all on function public.driver_expense_add(jsonb, timestamptz, uuid) from public, anon;
grant execute on function public.driver_expense_add(jsonb, timestamptz, uuid) to authenticated;


-- ── Перевозчик: список и возмещение ───────────────────────────────

create or replace function public.carrier_driver_expenses(p_from date, p_to date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_company uuid := (select app.current_company_id());
begin
  if v_company is null then
    raise exception 'Нет компании.' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', e.id,
      'spent_at', e.spent_at,
      'category', e.category,
      'amount_cents', e.amount_cents,
      'vat_cents', e.vat_cents,
      'currency', e.currency,
      'country', e.country,
      'vendor', e.vendor,
      'note', e.note,
      'paid_by', e.paid_by,
      'reimbursed_at', e.reimbursed_at,
      'has_receipt', e.receipt_path is not null,
      'driver', d.full_name,
      'plate', v.plate
    ) order by e.spent_at desc)
    from public.driver_expenses e
    left join public.drivers d on d.id = e.driver_id
    left join public.vehicles v on v.id = e.vehicle_id
    where e.company_id = v_company
      and e.spent_at >= p_from::timestamptz
      and e.spent_at < (p_to + 1)::timestamptz
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.carrier_driver_expenses(date, date) from public, anon;
grant execute on function public.carrier_driver_expenses(date, date) to authenticated;

create or replace function public.carrier_expense_reimburse(p_id uuid, p_done boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid := (select app.current_company_id());
begin
  if v_company is null then
    raise exception 'Нет компании.' using errcode = '42501';
  end if;

  update public.driver_expenses
  set reimbursed_at = case when p_done then coalesce(reimbursed_at, now()) end,
      reimbursed_by = case when p_done then coalesce(reimbursed_by, auth.uid()) end
  where id = p_id and company_id = v_company and paid_by = 'DRIVER';

  if not found then
    raise exception 'Расход не найден.' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.carrier_expense_reimburse(uuid, boolean) from public, anon;
grant execute on function public.carrier_expense_reimburse(uuid, boolean) to authenticated;
