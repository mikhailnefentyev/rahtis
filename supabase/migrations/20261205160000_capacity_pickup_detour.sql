-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · догрузы: погрузка догруза — не в стороне от пути, 24.11.2026
--
-- app.capacity_pickup_ahead (20261205150000_capacity_on_the_way.sql)
-- сравнивала только расстояние до конца отрезка: погрузка ближе к
-- выгрузке, чем машина, — «впереди». Погрузка далеко в стороне от
-- маршрута (машина Турку → Хельсинки, погрузка в Лахти) проходила: до
-- Хельсинки от Лахти ближе, чем от Турку (сквозной прогон 24.11.2026).
--
-- Теперь у места в пути два условия, оба по сетке 0,1°:
--   · как было — погрузка не дальше от конца отрезка, чем машина;
--   · новое — крюк: машина → погрузка → конец отрезка не длиннее, чем
--     машина → конец отрезка × 1,3 + 30 км (по прямой, гаверсинус).
--     30 км — запас на короткие отрезки, где 30 % — это несколько
--     километров и любой заезд в соседний район был бы «крюком».
--
-- Машина — как было: последняя пройденная точка (from_* предложения);
-- свежий GPS (не старше 30 минут) — только при p_live, то есть только на
-- стороне перевозчика (capacity_request_decide). Подсказки и запрос
-- заказчика живую точку не трогают никогда (ревью 24.11.2026).
--
-- Обычное место (без слова водителя) — всегда да, как было. Нет
-- координат — нельзя. Подписи вызова, права и прочее без изменений.
-- Зеркало правила в TS — pickupAhead в src/lib/capacity/compute.ts.
-- ═══════════════════════════════════════════════════════════════════

create or replace function app.capacity_pickup_ahead(
  p_offer_id uuid,
  p_lat double precision,
  p_lon double precision,
  p_live boolean default false
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case
      when p.driver_report_id is null then true
      else
        /* Впереди: к концу отрезка от погрузки не дальше, чем от машины. */
        app.km_between(k.lat, k.lon, p.to_lat, p.to_lon)
          <= app.km_between(v.lat, v.lon, p.to_lat, p.to_lon)
        /* Не в стороне: крюк через погрузку — не больше ×1,3 + 30 км. */
        and app.km_between(v.lat, v.lon, k.lat, k.lon) + app.km_between(k.lat, k.lon, p.to_lat, p.to_lon)
          <= app.km_between(v.lat, v.lon, p.to_lat, p.to_lon) * 1.3 + 30
    end
    from public.capacity_offers p
    left join lateral (
      select round(u.lat::numeric, 1)::double precision as lat, round(u.lon::numeric, 1)::double precision as lon
      from public.gps_units u
      where p_live
        and u.vehicle_id = p.vehicle_id
        and u.lat is not null and u.lon is not null
        and u.position_at > now() - interval '30 minutes'
      order by u.position_at desc
      limit 1
    ) g on true
    /* Машина: свежий GPS (только p_live), иначе последняя пройденная точка. */
    cross join lateral (
      select coalesce(g.lat, p.from_lat) as lat, coalesce(g.lon, p.from_lon) as lon
    ) v
    /* Погрузка — по той же сетке 0,1°. */
    cross join lateral (
      select round(p_lat::numeric, 1)::double precision as lat, round(p_lon::numeric, 1)::double precision as lon
    ) k
    where p.id = p_offer_id
  ), false);
$$;

revoke all on function app.capacity_pickup_ahead(uuid, double precision, double precision, boolean) from public, anon, authenticated;
