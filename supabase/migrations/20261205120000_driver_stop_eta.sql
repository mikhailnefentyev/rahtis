-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · водитель видит оценку прибытия своей точки, 24.11.2026
--
-- Водитель сам называет время прибытия на следующую точку (кнопка
-- «Ilmoita saapumisaika» в приложении, src/lib/driverApp/actions.ts →
-- set_stop_eta с источником CARRIER). Права на это уже есть: set_stop_eta
-- пускает назначенного водителя (assigned_driver_id = current_driver_id(),
-- 20260925130000_null_safe_trip_rights), выдана authenticated, а водитель
-- в приложении — обычная сессия authenticated. Эта миграция прав не
-- трогает.
--
-- Не хватало другого: водитель не видел текущую оценку. Строки
-- order_stops ему по RLS не видны (политики — для компаний заказа), а
-- driver_tasks отдаёт точки без оценки. Добавлены три поля в jsonb точки:
-- eta_at, eta_source, eta_updated_at. Набор колонок функции не меняется,
-- поэтому create or replace; тело взято из
-- 20260922300000_carrier_sees_no_shipper.sql без других изменений.
-- ═══════════════════════════════════════════════════════════════════

create or replace function public.driver_tasks()
returns table (
  id uuid,
  ref text,
  status public.order_status,
  direct boolean,
  deadline_at timestamptz,
  order_type public.order_type,
  haul_kind public.haul_kind,
  container_feet smallint,
  ldm numeric,
  trailer text,
  trailer_plate text,
  distance_km integer,
  comment text,
  shipper_name text,
  plate text,
  closed_at timestamptz,
  stops jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    o.id,
    o.ref,
    o.status,
    o.status = 'AWAIT_DRIVER' and o.deadline_at is null,
    o.deadline_at,
    o.order_type,
    o.haul_kind,
    o.container_feet,
    o.ldm,
    o.trailer,
    o.trailer_plate,
    o.distance_km,
    o.comment,
    null::text,
    v.plate,
    o.closed_at,
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.id,
        'sequence', s.sequence,
        'role', s.role,
        'place_kind', s.place_kind,
        'place_name', s.place_name,
        'company_name', s.company_name,
        'address', s.address,
        'city', s.city,
        'country', s.country,
        'lat', s.lat,
        'lon', s.lon,
        'scheduled_date', s.scheduled_date,
        'scheduled_time', s.scheduled_time,
        'contact_name', s.contact_name,
        'contact_phone', s.contact_phone,
        'external_ref', s.external_ref,
        'trailer_loaded', s.trailer_loaded,
        'seal_required', s.seal_required,
        'cargo_weight_kg', s.cargo_weight_kg,
        'consignee', s.consignee,
        'note', s.note,
        'arrived_at', s.arrived_at,
        'completed_at', s.completed_at,
        'damage_note', s.damage_note,
        'eta_at', s.eta_at,
        'eta_source', s.eta_source,
        'eta_updated_at', s.eta_updated_at
      ) order by s.sequence)
      from public.order_stops s
      where s.order_id = o.id
    ), '[]'::jsonb)
  from public.orders o
  join public.companies c on c.id = o.shipper_company_id
  left join public.vehicles v on v.id = o.assigned_vehicle_id
  where o.assigned_driver_id = (select app.current_driver_id())
    and (
      o.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
      or (o.status = 'DONE' and o.closed_at > now() - interval '7 days')
    )
  order by
    case o.status when 'IN_PROGRESS' then 0 when 'AWAIT_DRIVER' then 1 else 2 end,
    o.closed_at desc nulls last,
    o.created_at;
$$;
