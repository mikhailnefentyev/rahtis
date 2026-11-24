-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · подписка: какие машины платные (24.11.2026)
--
-- Решение владельца 24.11.2026: «если компания пользуется платформой,
-- она платит — ездит она рейсы или нет: ей доступны учёт парка и
-- приложение водителя». Прежде в месяц считались только машины с
-- закрытым рейсом (orders.status = 'DONE'); теперь — машины, у которых
-- в этом месяце (даты по Хельсинки) есть любое использование в RAHTIS:
--
--   orders               — закрытый рейс, как прежде (app.closed_moment,
--                          компания — assigned_company_id);
--   site_days            — день на объекте (day); рейсы объекта
--                          site_loads привязаны к дню, своей машины у них нет;
--   driver_shifts        — смена водителя на этой машине (пересекает месяц);
--   fuel_entries         — заправка (filled_at), в том числе из GPS;
--   vehicle_costs        — расход машины (spent_on);
--   maintenance_records  — обслуживание, ремонт, техосмотр (done_on);
--   vehicle_inspections  — осмотр перед выездом (inspected_at);
--   vehicle_defects      — сообщение о неисправности (reported_at);
--   gps_units            — последняя позиция GPS (position_at).
--
-- Пробег отдельной таблицы не имеет: показания одометра лежат в сменах,
-- заправках, обслуживании, осмотрах и неисправностях — они уже учтены.
-- Сама запись машины в парке (vehicles), её допуск, документы и простой
-- (vehicle_downtime) использованием не считаются.
--
-- GPS: история позиций не хранится, в gps_units только последняя. Машина,
-- у которой GPS продолжает слать позиции и в следующем месяце, за прошлый
-- месяц по GPS не видна — её видно по другим записям. Это ограничение
-- данных, а не правило.
--
-- Компания — та, чья машина (vehicles.company_id); у рейсов — как прежде,
-- исполнитель рейса. Остальное без изменений: первая машина бесплатна,
-- лестница app.subscription_ladder_cents, год вперёд, тестовые компании,
-- только SUBSCRIBER, бесплатный период, subscription_fees_from, ALV.
--
-- Тот же список читает кабинет (public.carrier_vehicles_in_use), чтобы
-- оценка месяца на экране совпадала со сбором.
-- ═══════════════════════════════════════════════════════════════════

/* Машины в использовании за период: пары (компания, машина), без повторов. */
create or replace function app.vehicles_in_use(p_from date, p_to date)
returns table (company_id uuid, vehicle_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select u.company_id, u.vehicle_id
  from (
    select o.assigned_company_id as company_id, o.assigned_vehicle_id as vehicle_id
    from public.orders o
    where o.status = 'DONE'
      and o.assigned_vehicle_id is not null
      and (app.closed_moment(o) at time zone 'Europe/Helsinki')::date between p_from and p_to

    union

    -- Новое правило действует с 1.1.2027: договор перевозчика (п. 3.8)
    -- требует предупредить об изменении платы не меньше чем за 30 дней.
    -- До этого месяца, как прежде, считаются только закрытые рейсы.
    select v.company_id, v.id
    from public.vehicles v
    where p_from >= date '2027-01-01'
      and (exists (
        select 1 from public.site_days d
        where d.vehicle_id = v.id and d.day between p_from and p_to
      )
      or exists (
        select 1 from public.driver_shifts s
        where s.vehicle_id = v.id
          and (s.started_at at time zone 'Europe/Helsinki')::date <= p_to
          and (coalesce(s.ended_at, s.started_at) at time zone 'Europe/Helsinki')::date >= p_from
      )
      or exists (
        select 1 from public.fuel_entries e
        where e.vehicle_id = v.id and (e.filled_at at time zone 'Europe/Helsinki')::date between p_from and p_to
      )
      or exists (
        select 1 from public.vehicle_costs c
        where c.vehicle_id = v.id and c.spent_on between p_from and p_to
      )
      or exists (
        select 1 from public.maintenance_records r
        where r.vehicle_id = v.id and r.done_on between p_from and p_to
      )
      or exists (
        select 1 from public.vehicle_inspections i
        where i.vehicle_id = v.id and (i.inspected_at at time zone 'Europe/Helsinki')::date between p_from and p_to
      )
      or exists (
        select 1 from public.vehicle_defects f
        where f.vehicle_id = v.id and (f.reported_at at time zone 'Europe/Helsinki')::date between p_from and p_to
      )
      or exists (
        select 1 from public.gps_units g
        where g.vehicle_id = v.id and (g.position_at at time zone 'Europe/Helsinki')::date between p_from and p_to
      ))
  ) u;
$$;

revoke all on function app.vehicles_in_use(date, date) from public, anon, authenticated;
grant execute on function app.vehicles_in_use(date, date) to service_role;

comment on function app.vehicles_in_use(date, date) is
  'Машины, использованные в RAHTIS за период (даты по Хельсинки): закрытый рейс, день на объекте, смена водителя, заправка, расход, обслуживание, осмотр, неисправность, позиция GPS. С 24.11.2026 — основа ежемесячной подписки.';


/* Число машин в использовании у компании в месяце — для оценки в кабинете. */
create or replace function public.carrier_vehicles_in_use(p_company_id uuid, p_month date)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(distinct u.vehicle_id)::integer
  from app.vehicles_in_use(
    date_trunc('month', p_month)::date,
    (date_trunc('month', p_month) + interval '1 month' - interval '1 day')::date
  ) u
  where u.company_id = p_company_id;
$$;

revoke all on function public.carrier_vehicles_in_use(uuid, date) from public, anon, authenticated;
grant execute on function public.carrier_vehicles_in_use(uuid, date) to service_role;


-- ── Сбор за месяц: машины в использовании вместо машин с рейсом ─────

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
  on conflict (carrier_company_id, month, kind) do nothing;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.issue_monthly_subscriptions(date) from public, anon, authenticated;
grant execute on function public.issue_monthly_subscriptions(date) to service_role;
