-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · set_stop_eta принимает источник DRIVER, 24.11.2026
--
-- Значение DRIVER добавлено в 20261205130000_eta_source_driver.sql.
-- Тело функции взято из 20260925130000_null_safe_trip_rights.sql, изменены
-- только три места:
--
--   1. p_source может быть DRIVER.
--   2. DRIVER ставит только назначенный водитель рейса
--      (assigned_driver_id = current_driver_id()). Перевозчик в кабинете и
--      оператор пишут по-прежнему CARRIER: подпись «kuljettajan ilmoitus»
--      не должна появляться, если время назвал не водитель.
--   3. Пересчёт с пробками (TRAFFIC) не перетирает ни CARRIER, ни DRIVER:
--      слово водителя весит столько же, сколько слово перевозчика.
--
-- Остальные проверки не тронуты: права на рейс, рейс идёт, только
-- следующая точка до прибытия, окно от получаса назад до недели вперёд.
-- Водитель с источником CARRIER (старая версия приложения в момент
-- выкладки) по-прежнему проходит.
--
-- Сравнения с enum — через ::text: так функция не зависит от того,
-- закоммичено ли уже новое значение, если обе миграции окажутся в одной
-- транзакции.
--
-- Триггер app.on_stop_completed_eta (20260925140000_eta_speed_cap.sql)
-- ставит ROUTE только следующей точке после отметки и источник не
-- проверяет — менять его не нужно. Вебхук order.eta_changed
-- (20260929190000_api_webhooks_more.sql) отдаёт источник как есть; DRIVER
-- добавлен в перечень в src/lib/api/openapi.ts.
-- ═══════════════════════════════════════════════════════════════════

create or replace function public.set_stop_eta(
  p_stop_id uuid,
  p_eta timestamptz,
  p_source public.eta_source default 'CARRIER'
)
returns public.order_stops
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_stop public.order_stops;
  v_order public.orders;
  v_pending_seq smallint;
begin
  if p_source is null or p_source::text not in ('TRAFFIC', 'CARRIER', 'DRIVER') then
    raise exception 'Оценку по маршруту ставит только отметка точки.' using errcode = '22023';
  end if;

  select * into v_stop from public.order_stops where id = p_stop_id;
  if v_stop.id is null then
    raise exception 'Точка не найдена.' using errcode = 'P0002';
  end if;

  select * into v_order from public.orders where id = v_stop.order_id;

  if not coalesce(
    v_order.assigned_company_id = (select app.current_company_id())
    or (select app.is_admin())
    or v_order.assigned_driver_id = (select app.current_driver_id()),
    false
  ) then
    raise exception 'Время прибытия указывает назначенный перевозчик.' using errcode = '42501';
  end if;

  if p_source::text = 'DRIVER'
     and not coalesce(v_order.assigned_driver_id = (select app.current_driver_id()), false) then
    raise exception 'Время прибытия от имени водителя указывает только назначенный водитель.'
      using errcode = '42501';
  end if;

  if v_order.status <> 'IN_PROGRESS' then
    raise exception 'Рейс не идёт, время прибытия не меняется.' using errcode = '55000';
  end if;

  select min(s.sequence) into v_pending_seq
  from public.order_stops s
  where s.order_id = v_stop.order_id and s.completed_at is null;

  if v_stop.sequence is distinct from v_pending_seq or v_stop.arrived_at is not null then
    raise exception 'Время прибытия указывается только для следующей точки до прибытия на неё.'
      using errcode = '55000';
  end if;

  if p_eta is null or p_eta < now() - interval '30 minutes' or p_eta > now() + interval '7 days' then
    raise exception 'Время прибытия вне допустимого окна.' using errcode = '22023';
  end if;

  if p_source::text = 'TRAFFIC' and v_stop.eta_source::text in ('CARRIER', 'DRIVER') then
    return v_stop;
  end if;

  update public.order_stops
  set eta_at = p_eta, eta_source = p_source, eta_updated_at = now()
  where id = p_stop_id
  returning * into v_stop;

  return v_stop;
end;
$$;

comment on function public.set_stop_eta(uuid, timestamptz, public.eta_source) is
  'Уточняет оценку прибытия на следующую точку: пересчёт с пробками, слово перевозчика или назначенного водителя.';

revoke all on function public.set_stop_eta(uuid, timestamptz, public.eta_source) from public, anon;
grant execute on function public.set_stop_eta(uuid, timestamptz, public.eta_source)
  to authenticated, service_role;
