-- Демо-рейсы для проверки магазинами — время от сброса, а не 08:00 (07.12.2026).
--
-- Было: сброс раз в ночь, погрузка рейса A на 08:00. Днём проверяющий видел
-- «Опоздание 8 ч 52 мин» — приложение выглядело сломанным. Теперь погрузка
-- через 3 часа после сброса, выгрузка ещё через 5, а проверка раз в
-- полчаса пересоздаёт рейсы, когда до ближайшей точки меньше получаса или
-- открытых рейсов не осталось, — но не в разгар чужой проверки: если за
-- последние полчаса рейсы демо трогали, сброс ждёт.

create or replace function app.app_review_demo_reset()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_carrier constant uuid := 'a9900000-0000-4000-8000-000000000001';
  c_client constant uuid := 'a9900000-0000-4000-8000-000000000002';
  c_vehicle constant uuid := 'a9900000-0000-4000-8000-000000000003';
  c_driver constant uuid := 'a9900000-0000-4000-8000-000000000004';
  /* Время точек в заказе — местное, финское. */
  v_local timestamp := now() at time zone 'Europe/Helsinki';
  v_pick timestamp := date_trunc('hour', v_local) + interval '3 hours';
  v_drop timestamp := date_trunc('hour', v_local) + interval '8 hours';
  v_tomorrow date := v_local::date + 1;
  v_a uuid;
  v_b uuid;
begin
  /* Только пока демо-компания тестовая: настоящих рейсов эта функция не касается. */
  if not exists (select 1 from public.companies where id = c_carrier and is_test) then
    raise notice 'Демо-компания не найдена или не тестовая — сброс пропущен.';
    return;
  end if;

  delete from public.orders where shipper_company_id = c_client;

  /* Водитель — на демо-машине: назначение рейса берёт водителя машины. */
  if not exists (select 1 from public.vehicle_drivers where vehicle_id = c_vehicle and driver_id = c_driver and upper_inf(during)) then
    update public.vehicle_drivers set during = tstzrange(lower(during), now())
    where (vehicle_id = c_vehicle or driver_id = c_driver) and upper_inf(during);
    insert into public.vehicle_drivers (vehicle_id, driver_id, during) values (c_vehicle, c_driver, tstzrange(now(), null));
    perform app.sync_vehicle_driver(c_vehicle);
  end if;

  insert into public.orders (shipper_company_id, order_type, haul_kind, ldm, distance_km, rate_cents, comment, status, contract_party, desk_contract)
  values (c_client, 'ONE_WAY', 'SEMI', 13.6, 178, 45000, 'Demo trip for app review. 18 pallets of packaged food.', 'DRAFT', 'CARRIER', 'CARRIER')
  returning id into v_a;

  insert into public.order_stops (order_id, sequence, role, place_kind, place_name, company_name, address, city, country,
                                  contact_name, contact_phone, scheduled_date, scheduled_time, cargo_weight_kg, lat, lon)
  values
    (v_a, 1, 'PICKUP', 'ADDRESS', 'Demo Logistics Centre', 'Demo Customer Oy', 'Vuosaaren satama', 'Helsinki', 'FI',
     'Warehouse desk', '+358400000002', v_pick::date, v_pick::time, 14000, 60.2096, 25.1934),
    (v_a, 2, 'DELIVERY', 'ADDRESS', 'Demo Store Tampere', 'Demo Customer Oy', 'Hatanpään valtatie 1', 'Tampere', 'FI',
     'Receiving', '+358400000003', v_drop::date, v_drop::time, null, 61.4881, 23.7736);

  insert into public.orders (shipper_company_id, order_type, haul_kind, ldm, distance_km, rate_cents, comment, status, contract_party, desk_contract)
  values (c_client, 'ONE_WAY', 'SEMI', 13.6, 615, 125000, 'Demo trip for app review: accept or decline it.', 'DRAFT', 'CARRIER', 'CARRIER')
  returning id into v_b;

  insert into public.order_stops (order_id, sequence, role, place_kind, place_name, company_name, address, city, country,
                                  contact_name, contact_phone, scheduled_date, scheduled_time, cargo_weight_kg, lat, lon)
  values
    (v_b, 1, 'PICKUP', 'PORT', 'Port of Turku', 'Demo Customer Oy', 'Linnankatu 90', 'Turku', 'FI',
     'Gate office', '+358400000004', v_tomorrow, '07:00', 20000, 60.4352, 22.2211),
    (v_b, 2, 'DELIVERY', 'ADDRESS', 'Demo Warehouse Oulu', 'Demo Customer Oy', 'Teollisuustie 1', 'Oulu', 'FI',
     'Receiving', '+358400000005', v_tomorrow, '18:00', null, 65.0121, 25.4651);

  /*
   * Назначение — теми же полями, что app.own_assign, но без его проверки
   * «машина выходит на рейсы» (см. 20261215120000_app_review_demo).
   */
  update public.orders
  set status = 'AWAIT_DRIVER',
      dispatch_mode = 'DIRECT',
      published_at = now(),
      assigned_company_id = c_carrier,
      assigned_vehicle_id = c_vehicle,
      deadline_at = null,
      track_token = replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')
  where id in (v_a, v_b);

  /* Рейс A — уже в пути, как будто водитель принял его. */
  update public.orders set status = 'IN_PROGRESS' where id = v_a;
end;
$$;

revoke all on function app.app_review_demo_reset() from public, anon, authenticated;

/* Раз в полчаса: пересоздать демо-рейсы, если они устарели и их сейчас никто не проверяет. */
create or replace function app.app_review_demo_tick()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_client constant uuid := 'a9900000-0000-4000-8000-000000000002';
  v_next timestamptz;
begin
  /* Ближайшая непройденная точка открытых демо-рейсов. */
  select min((s.scheduled_date + s.scheduled_time) at time zone 'Europe/Helsinki')
  into v_next
  from public.orders o
  join public.order_stops s on s.order_id = o.id
  where o.shipper_company_id = c_client
    and o.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
    and s.completed_at is null;

  if v_next is not null and v_next > now() + interval '30 minutes' then
    return;
  end if;

  /* Проверяющий сейчас работает с рейсами — не выдёргиваем их из-под него. */
  if exists (
    select 1 from public.orders o
    where o.shipper_company_id = c_client
      and (o.updated_at > now() - interval '30 minutes'
           or exists (select 1 from public.order_stops s where s.order_id = o.id and s.updated_at > now() - interval '30 minutes')
           or exists (select 1 from public.order_events e where e.order_id = o.id and e.created_at > now() - interval '30 minutes'))
  ) then
    return;
  end if;

  perform app.app_review_demo_reset();
end;
$$;

revoke all on function app.app_review_demo_tick() from public, anon, authenticated;

select app.app_review_demo_reset();

/* То же имя задания — pg_cron заменяет расписание и команду. */
select cron.schedule('rahtis-app-review-demo', '*/30 * * * *', $$ select app.app_review_demo_tick(); $$);
