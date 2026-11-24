-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · догрузы: место машины, которая уже в пути, 24.11.2026
--
-- До сих пор место показывалось другим только на отрезке, который ещё
-- не начался (capacity_offer_live: ни одна точка не пройдена). Решение
-- владельца 24.11.2026: по слову водителя (driver_space_reports,
-- 20261205140000) место можно показать и на идущем рейсе — на оставшемся
-- пути до следующей выгрузки:
--
--   · отрезок — от последней пройденной точки до ближайшей непройденной
--     выгрузки; её номер — until_stop_id. Город, страну, сетку 0,1° и
--     даты выставляет сама база по точкам (capacity_offer_stamp), а не
--     клиент;
--   · основание — действующее слово водителя (driver_report_id): не
--     старше 12 часов, после него не было отметки ни одной точки машины,
--     без пломбы и с местами больше нуля. Место — не больше его
--     паллетомест (0,4 ldm на место) и расчётного веса;
--   · снимается само (capacity_offer_live → capacity_expire): следующая
--     отметка точки, 12 часов, пломба или «мест нет» от водителя.
--     Дата для такого места не мерило — его срок задаёт слово водителя;
--   · погрузка догруза — впереди машины, а не позади: до конца отрезка
--     от погрузки не дальше, чем от машины (свежий GPS не старше 30 минут,
--     иначе последняя пройденная точка) — app.capacity_pickup_ahead, в
--     подсказках, запросе и при принятии;
--   · публикует только диспетчер нажатием (src/lib/capacity/actions.ts),
--     автопубликации для места в пути нет. Водитель ничего не публикует.
--
-- Функции переопределены с последних определений (capacity_trips —
-- 20261205140000; capacity_request_decide — 20261114100000; остальные —
-- 20261106220000_groupage), прочее в них без изменений.
-- Текст условий — 20261205150100_legal_capacity_on_the_way.sql.
-- ═══════════════════════════════════════════════════════════════════


-- ── Колонки ────────────────────────────────────────────────────────

alter table public.capacity_offers
  add column driver_report_id uuid references public.driver_space_reports (id) on delete set null,
  add column until_stop_id uuid references public.order_stops (id) on delete set null;

comment on column public.capacity_offers.driver_report_id is
  'Место машины в пути: слово водителя, на котором основано предложение. NULL — обычное место до начала отрезка.';
comment on column public.capacity_offers.until_stop_id is
  'Место машины в пути: выгрузка, до которой предлагается место.';

create index capacity_offers_driver_report on public.capacity_offers (driver_report_id) where driver_report_id is not null;
create index capacity_offers_until_stop on public.capacity_offers (until_stop_id) where until_stop_id is not null;


-- ── Расчёт перевозчика: номер точки ────────────────────────────────

/*
 * Граница места в пути — точка рейса, её номер нужен расчёту. Тело — из
 * 20261205140000_driver_space_reports.sql, добавлено одно поле точки: id.
 */
create or replace function app.capacity_trips(p_company_ids uuid[])
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'company_id', o.assigned_company_id,
    'company_country', c.country,
    'order_id', o.id,
    'ref', o.ref,
    'status', o.status,
    'haul_kind', o.haul_kind,
    'ldm', o.ldm,
    'vehicle_id', v.id,
    'plate', v.plate,
    'vehicle_class', v.vehicle_class,
    'vehicle_body', v.body_type,
    'vehicle_ldm', v.ldm,
    'vehicle_kg', v.payload_kg,
    'trailer_id', t.id,
    'trailer_body', t.body_type,
    'trailer_ldm', t.ldm,
    'trailer_kg', t.payload_kg,
    'combo_ldm', k.ldm,
    'combo_kg', k.payload_kg,
    'stops', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', s.id,
        'sequence', s.sequence,
        'role', s.role,
        'city', s.city,
        'country', s.country,
        'lat', s.lat,
        'lon', s.lon,
        'date', s.scheduled_date,
        'time', s.scheduled_time,
        'kg', s.cargo_weight_kg,
        'done', s.completed_at is not null,
        'done_at', s.completed_at
      ) order by s.sequence), '[]'::jsonb)
      from public.order_stops s
      where s.order_id = o.id
    )
  ) order by v.plate, o.id), '[]'::jsonb)
  from public.orders o
  join public.companies c on c.id = o.assigned_company_id
  join public.vehicles v on v.id = o.assigned_vehicle_id
  left join public.trailers t on t.id = o.assigned_trailer_id
  left join public.vehicle_combos k
    on k.vehicle_id = v.id and k.trailer_id is not distinct from o.assigned_trailer_id
  where o.assigned_company_id = any (p_company_ids)
    and o.status in ('AWAIT_DRIVER', 'IN_PROGRESS');
$$;

revoke all on function app.capacity_trips(uuid[]) from public, anon, authenticated;


-- ── Можно ли показывать место в пути ───────────────────────────────

/*
 * Слово водителя ещё держит место в пути до выгрузки p_until_stop_id:
 *   · сообщение этой машины по заказу отрезка, рейс идёт, не старше
 *     12 часов, без пломбы, мест больше нуля;
 *   · машина в пути: хоть одна точка отрезка пройдена;
 *   · после сообщения не отмечена ни одна точка машины (ни отрезка, ни
 *     других её рейсов в работе) — место после отметки уже другое;
 *   · водитель потом не сообщил пломбу или «мест нет»;
 *   · граница — непройденная выгрузка отрезка, первая непройденная
 *     точка своего заказа (ближайшую по плану выбирает расчёт,
 *     src/lib/capacity/compute.ts → onTheWaySegment).
 */
create or replace function app.capacity_way_ok(
  p_vehicle_id uuid,
  p_order_ids uuid[],
  p_report_id uuid,
  p_until_stop_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.driver_space_reports r
    join public.orders o on o.id = r.order_id
    where r.id = p_report_id
      and r.vehicle_id = p_vehicle_id
      and r.order_id = any (p_order_ids)
      and o.status = 'IN_PROGRESS'
      and o.assigned_vehicle_id = p_vehicle_id
      and o.assigned_company_id = r.company_id
      /*
       * Все заказы отрезка — этой машины и этой компании: trip_order_ids
       * пишет клиент, а точки этих заказов (город, сетка, даты) база
       * копирует в предложение, которое видят другие (ревью 24.11.2026).
       */
      and not exists (
        select 1 from unnest(p_order_ids) as x(id)
        where x.id is not null
          and not exists (
            select 1 from public.orders xo
            where xo.id = x.id and xo.assigned_vehicle_id = p_vehicle_id and xo.assigned_company_id = r.company_id
          )
      )
      and r.reported_at > now() - interval '12 hours'
      and not r.sealed
      and r.free_pallets > 0
      and exists (
        select 1 from public.order_stops s
        where s.order_id = any (p_order_ids) and s.completed_at is not null
      )
      and not exists (
        select 1
        from public.order_stops s
        join public.orders so on so.id = s.order_id
        where s.completed_at > r.reported_at
          and (so.id = any (p_order_ids)
            or (so.assigned_vehicle_id = p_vehicle_id and so.status in ('AWAIT_DRIVER', 'IN_PROGRESS')))
      )
      and not exists (
        select 1 from public.driver_space_reports x
        where x.vehicle_id = r.vehicle_id
          and x.reported_at > r.reported_at
          and (x.sealed or x.free_pallets = 0)
      )
      and exists (
        select 1 from public.order_stops u
        where u.id = p_until_stop_id
          and u.order_id = any (p_order_ids)
          and u.role in ('DELIVERY', 'EXTRA_UNLOAD')
          and u.completed_at is null
          and not exists (
            select 1 from public.order_stops e
            where e.order_id = u.order_id and e.sequence < u.sequence and e.completed_at is null
          )
      )
  );
$$;

revoke all on function app.capacity_way_ok(uuid, uuid[], uuid, uuid) from public, anon, authenticated;


-- ── Запись предложения ─────────────────────────────────────────────

/*
 * Тело — из 20261106220000_groupage.sql. Добавлено (24.11.2026): место в
 * пути (driver_report_id) проверяется по app.capacity_way_ok при вставке,
 * смене слова, границы или статуса; отрезок — от последней пройденной
 * точки до until_stop_id, даты — с сегодняшнего дня до плана выгрузки
 * (не раньше сегодня) — выставляет база. Место — не больше паллетомест
 * водителя (0,4 ldm на место, предел колонки 20) и расчётного веса.
 * Округление до сетки 0,1° — теперь после этого, чтобы попадали и
 * выставленные базой точки.
 */
create or replace function app.capacity_offer_stamp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids uuid[];
  v_report public.driver_space_reports;
  v_until public.order_stops;
  v_last public.order_stops;
  v_today date := (now() at time zone 'Europe/Helsinki')::date;
  v_ldm numeric;
begin
  new.updated_at := now();

  if tg_op = 'UPDATE' then
    new.company_id := old.company_id;
    new.vehicle_id := old.vehicle_id;
    new.order_id := old.order_id;
    new.created_by := old.created_by;
    new.created_at := old.created_at;
    if old.status in ('WITHDRAWN', 'EXPIRED', 'FILLED') and new.status is distinct from old.status then
      raise exception 'Предложение уже закрыто.' using errcode = '55000';
    end if;
  else
    if not exists (select 1 from public.vehicles where id = new.vehicle_id and company_id = new.company_id) then
      raise exception 'Машина другой компании.' using errcode = '42501';
    end if;
    if new.order_id is not null and not exists (
      select 1 from public.orders o
      where o.id = new.order_id
        and o.assigned_company_id = new.company_id
        and o.assigned_vehicle_id = new.vehicle_id
        and o.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
    ) then
      raise exception 'Рейс не этой машины.' using errcode = '42501';
    end if;
    if new.status = 'PUBLISHED' and app.capacity_mode(new.vehicle_id) = 'NEVER' then
      raise exception 'Для этой машины выбрано «никогда не показывать».' using errcode = '55000';
    end if;
  end if;

  /*
   * Место в пути без слова водителя (сообщение удалено: срок хранения,
   * удаление заказа) не становится обычным местом с датой — закрывается.
   */
  if tg_op = 'UPDATE' and old.driver_report_id is not null
     and (new.driver_report_id is null or (old.until_stop_id is not null and new.until_stop_id is null))
     and new.status in ('DRAFT', 'PUBLISHED') then
    /* Точку-границу удалили (on delete set null) — не ронять удаление точки, а закрыть место. */
    new.status := 'EXPIRED';
  end if;

  /* Место машины в пути — по слову водителя до следующей выгрузки. */
  if new.driver_report_id is not null then
    v_ids := array_append(coalesce(new.trip_order_ids, '{}'::uuid[]), new.order_id);
    if tg_op = 'UPDATE' and old.driver_report_id is null then
      raise exception 'Обычное место не становится местом в пути — новое предложение.' using errcode = '55000';
    end if;

    /* Слово водителя — только этой машины и компании (ревью 24.11.2026). */
    if not exists (
      select 1 from public.driver_space_reports r
      where r.id = new.driver_report_id and r.vehicle_id = new.vehicle_id and r.company_id = new.company_id
    ) then
      raise exception 'Сообщение водителя не этой машины.' using errcode = '42501';
    end if;

    if new.status in ('DRAFT', 'PUBLISHED') and (
      tg_op = 'INSERT'
      or new.driver_report_id is distinct from old.driver_report_id
      or new.until_stop_id is distinct from old.until_stop_id
      or new.trip_order_ids is distinct from old.trip_order_ids
      or new.status is distinct from old.status
    ) then
      if new.order_id is null
         or not app.capacity_way_ok(new.vehicle_id, v_ids, new.driver_report_id, new.until_stop_id) then
        raise exception 'Место в пути показать нельзя: слово водителя устарело или впереди нет выгрузки.' using errcode = '55000';
      end if;

      select * into v_until from public.order_stops where id = new.until_stop_id;
      select s.* into v_last
      from public.order_stops s
      where s.order_id = any (v_ids) and s.completed_at is not null
      order by s.completed_at desc, s.sequence desc
      limit 1;

      new.from_city := coalesce(nullif(left(btrim(coalesce(v_last.city, '')), 80), ''), new.from_city);
      new.from_country := case when v_last.country ~ '^[A-Z]{2}$' then v_last.country else null end;
      new.from_lat := v_last.lat;
      new.from_lon := v_last.lon;
      new.to_city := coalesce(nullif(left(btrim(coalesce(v_until.city, '')), 80), ''), new.to_city);
      new.to_country := case when v_until.country ~ '^[A-Z]{2}$' then v_until.country else null end;
      new.to_lat := v_until.lat;
      new.to_lon := v_until.lon;
      new.available_from := v_today;
      new.available_to := greatest(v_today, coalesce(v_until.scheduled_date, v_today));
    elsif tg_op = 'UPDATE' then
      /* Отрезок и даты места в пути выставляет только база — прямая правка их не меняет (ревью 24.11.2026). */
      new.from_city := old.from_city;
      new.from_country := old.from_country;
      new.from_lat := old.from_lat;
      new.from_lon := old.from_lon;
      new.to_city := old.to_city;
      new.to_country := old.to_country;
      new.to_lat := old.to_lat;
      new.to_lon := old.to_lon;
      new.available_from := old.available_from;
      new.available_to := old.available_to;
    end if;

    select * into v_report from public.driver_space_reports where id = new.driver_report_id;
    if v_report.id is not null then
      v_ldm := least(round(v_report.free_pallets * 0.4, 1), 20);
      new.free_pallets := least(coalesce(new.free_pallets, v_report.free_pallets), v_report.free_pallets);
      new.free_ldm := least(coalesce(new.free_ldm, v_ldm), v_ldm);
      if new.computed_kg is not null then
        new.free_kg := least(coalesce(new.free_kg, new.computed_kg), new.computed_kg);
      end if;
    end if;
  end if;

  new.from_lat := round(new.from_lat::numeric, 1)::double precision;
  new.from_lon := round(new.from_lon::numeric, 1)::double precision;
  new.to_lat := round(new.to_lat::numeric, 1)::double precision;
  new.to_lon := round(new.to_lon::numeric, 1)::double precision;

  if new.status = 'PUBLISHED' and (tg_op = 'INSERT' or old.status is distinct from 'PUBLISHED') then
    new.published_at := now();
  end if;
  if new.status in ('WITHDRAWN', 'EXPIRED', 'FILLED') and (tg_op = 'INSERT' or old.status is distinct from new.status) then
    new.closed_at := now();
  end if;
  return new;
end;
$$;

revoke all on function app.capacity_offer_stamp() from public, anon, authenticated;


-- ── Живо ли место ──────────────────────────────────────────────────

/*
 * Тело — из 20261106220000_groupage.sql. Обычное место: опубликовано,
 * дата отрезка не прошла, рейс по-прежнему у этой машины и ни одна его
 * точка не пройдена. Место в пути (24.11.2026): рейс у этой машины и
 * слово водителя ещё держит место (app.capacity_way_ok); дата не мерило.
 */
create or replace function app.capacity_offer_live(p_offer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.capacity_offers p
    join public.companies c on c.id = p.company_id
    where p.id = p_offer_id
      and p.status = 'PUBLISHED'
      and c.status = 'ACTIVE'
      and c.frozen_at is null
      and (
        (
          p.driver_report_id is null
          and p.available_from >= (now() at time zone 'Europe/Helsinki')::date
          and (
            p.order_id is null
            or exists (
              select 1 from public.orders o
              where o.id = p.order_id
                and o.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
                and o.assigned_vehicle_id = p.vehicle_id
                and not exists (
                  select 1 from public.order_stops s where s.order_id = o.id and s.completed_at is not null
                )
            )
          )
        )
        or (
          p.driver_report_id is not null
          and exists (
            select 1 from public.orders o
            where o.id = p.order_id
              and o.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
              and o.assigned_vehicle_id = p.vehicle_id
          )
          and app.capacity_way_ok(p.vehicle_id, array_append(p.trip_order_ids, p.order_id), p.driver_report_id, p.until_stop_id)
        )
      )
  );
$$;

revoke all on function app.capacity_offer_live(uuid) from public, anon, authenticated;


-- ── Истёкшее ───────────────────────────────────────────────────────

/* Тело — из 20261106220000_groupage.sql; место в пути не истекает по дате (24.11.2026). */
create or replace function public.capacity_expire()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid;
  v_count integer;
begin
  if (select auth.role()) is distinct from 'service_role' then
    if (select app.current_party_role()) is distinct from 'CARRIER' then
      raise exception 'Только перевозчику.' using errcode = '42501';
    end if;
    v_company := (select app.current_company_id());
  end if;

  update public.capacity_offers p
  set status = 'EXPIRED'
  where p.status in ('DRAFT', 'PUBLISHED')
    and (v_company is null or p.company_id = v_company)
    and (
      /* Место в пути живёт по слову водителя, а не по дате (24.11.2026). */
      (p.driver_report_id is null and p.available_from < (now() at time zone 'Europe/Helsinki')::date)
      or (p.status = 'PUBLISHED' and not app.capacity_offer_live(p.id))
    );
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.capacity_expire() from public, anon;
grant execute on function public.capacity_expire() to authenticated, service_role;


-- ── Погрузка впереди машины ────────────────────────────────────────

/*
 * Для места в пути: погрузка догруза (сетка 0,1°) не дальше от конца
 * отрезка, чем машина. Машина — последняя пройденная точка (from_*
 * предложения, уже показанная другим). Свежий GPS (не старше 30 минут,
 * тоже по сетке) — только при p_live, то есть только на стороне
 * перевозчика (capacity_request_decide): в подсказках и запросе
 * заказчика ответ «да/нет» по живой точке позволил бы, перебирая
 * погрузки, найти машину (ревью 24.11.2026). Нет координат — нельзя.
 * Обычное место — всегда да.
 */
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
      else app.km_between(
             round(p_lat::numeric, 1)::double precision, round(p_lon::numeric, 1)::double precision,
             p.to_lat, p.to_lon)
           <= app.km_between(coalesce(g.lat, p.from_lat), coalesce(g.lon, p.from_lon), p.to_lat, p.to_lon)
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
    where p.id = p_offer_id
  ), false);
$$;

revoke all on function app.capacity_pickup_ahead(uuid, double precision, double precision, boolean) from public, anon, authenticated;


-- ── Подсказки заказчику ────────────────────────────────────────────

/* Тело — из 20261106220000_groupage.sql; для места в пути — погрузка впереди машины (24.11.2026). */
create or replace function public.capacity_suggestions(p_order_ids uuid[])
returns table(
  order_id uuid,
  offer_id uuid,
  from_city text,
  to_city text,
  available_from date,
  available_to date,
  free_ldm numeric,
  free_kg integer,
  free_pallets smallint,
  body text,
  vehicle_class public.vehicle_class,
  carrier_name text,
  verified boolean,
  detour_km integer,
  cabotage_ops integer,
  my_pending integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_me uuid := app.capacity_viewer();
begin
  return query
  with mine as (
    select
      o.id as oid,
      o.ldm as oldm,
      app.order_max_weight_kg(o.id) as okg,
      pk.lat as plat, pk.lon as plon, pk.country as pcountry, pk.scheduled_date as pdate,
      dl.lat as dlat, dl.lon as dlon, dl.country as dcountry
    from public.orders o
    join lateral (
      select s.* from public.order_stops s where s.order_id = o.id and s.role = 'PICKUP' order by s.sequence limit 1
    ) pk on true
    join lateral (
      select s.* from public.order_stops s where s.order_id = o.id and s.role = 'DELIVERY' order by s.sequence desc limit 1
    ) dl on true
    where o.id = any (p_order_ids)
      and o.shipper_company_id = v_me
      and app.capacity_order_ready(o)
      and pk.lat is not null and pk.lon is not null and dl.lat is not null and dl.lon is not null
  ),
  cand as (
    select
      m.oid,
      p.id as pid,
      p.from_city as fcity,
      p.to_city as tcity,
      p.available_from as afrom,
      p.available_to as ato,
      p.free_ldm as fldm,
      p.free_kg as fkg,
      p.free_pallets as fpal,
      p.body as pbody,
      p.vehicle_class as pclass,
      c.id as cid,
      c.name as cname,
      app.capacity_detour_km(p.from_lat, p.from_lon, p.to_lat, p.to_lon, m.plat, m.plon, m.dlat, m.dlon) as detour,
      app.km_between(p.from_lat, p.from_lon, p.to_lat, p.to_lon) as span,
      m.pcountry,
      m.dcountry
    from mine m
    join public.capacity_offers p on p.status = 'PUBLISHED'
    join public.companies c on c.id = p.company_id
    where p.from_lat is not null and p.from_lon is not null and p.to_lat is not null and p.to_lon is not null
      and c.id <> v_me
      and c.client_of is null
      and app.same_world(v_me, c.id)
      and (m.pdate is null or m.pdate between p.available_from and p.available_to)
      and (p.free_ldm is null or m.oldm <= p.free_ldm)
      and (p.free_kg is null or m.okg <= p.free_kg)
      and app.capacity_offer_live(p.id)
      /* Место в пути: погрузка впереди машины, а не позади (24.11.2026). */
      and app.capacity_pickup_ahead(p.id, m.plat, m.plon)
  ),
  ranked as (
    select x.*, row_number() over (partition by x.oid order by x.detour, x.afrom, x.pid) as rn
    from cand x
    where x.detour <= 50 + 0.15 * x.span
  )
  select
    r.oid,
    r.pid,
    r.fcity,
    r.tcity,
    r.afrom,
    r.ato,
    r.fldm,
    r.fkg,
    r.fpal,
    r.pbody,
    r.pclass,
    r.cname,
    app.company_verified(r.cid),
    (round(greatest(r.detour, 0) / 5) * 5)::integer,
    app.capacity_cabotage_ops(r.cid, r.pcountry, r.dcountry),
    (select count(*)::integer from public.capacity_requests q
      where q.offer_id = r.pid and q.order_id = r.oid and q.status = 'PENDING')
  from ranked r
  where r.rn <= 5
  order by r.oid, r.rn;
end;
$$;

comment on function public.capacity_suggestions(uuid[]) is
  'Догрузы: машины с местом по пути к частичным грузам заказчика. Крюк — по сетке 0,1°.';

revoke all on function public.capacity_suggestions(uuid[]) from public, anon;
grant execute on function public.capacity_suggestions(uuid[]) to authenticated;


-- ── Запрос заказчика ───────────────────────────────────────────────

/* Тело — из 20261106220000_groupage.sql; для места в пути — погрузка впереди машины (24.11.2026). */
create or replace function public.capacity_request_create(
  p_offer_id uuid,
  p_order_id uuid,
  p_price_cents integer,
  p_date_from date default null,
  p_date_to date default null,
  p_pallets integer default null,
  p_description text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := app.capacity_viewer();
  v_offer public.capacity_offers;
  v_order public.orders;
  v_pick public.order_stops;
  v_drop public.order_stops;
  v_kg integer;
  v_from date;
  v_to date;
  v_id uuid;
begin
  if (select status from public.companies where id = v_me) <> 'ACTIVE' then
    raise exception 'Заполните реквизиты компании.' using errcode = '55000';
  end if;

  select * into v_offer from public.capacity_offers where id = p_offer_id;
  if v_offer.id is null or not app.capacity_offer_live(v_offer.id) or v_offer.company_id = v_me
     or not app.same_world(v_me, v_offer.company_id) then
    raise exception 'Место больше не предлагается.' using errcode = '55000';
  end if;

  select * into v_order from public.orders where id = p_order_id and shipper_company_id = v_me;
  if v_order.id is null then
    raise exception 'Заказ не найден.' using errcode = 'P0002';
  end if;
  if not app.capacity_order_ready(v_order) then
    raise exception 'Место просят для заказа, который ещё не взят и без откликов.' using errcode = '55000';
  end if;

  select * into v_pick from public.order_stops where order_id = v_order.id and role = 'PICKUP' order by sequence limit 1;
  select * into v_drop from public.order_stops where order_id = v_order.id and role = 'DELIVERY' order by sequence desc limit 1;
  v_kg := app.order_max_weight_kg(v_order.id);

  if (v_offer.free_ldm is not null and v_order.ldm > v_offer.free_ldm)
     or (v_offer.free_kg is not null and v_kg > v_offer.free_kg)
     or (v_offer.free_pallets is not null and p_pallets is not null and p_pallets > v_offer.free_pallets) then
    raise exception 'Груз не помещается в свободное место.' using errcode = '22023';
  end if;

  /* Место в пути: погрузка впереди машины, а не позади (24.11.2026). */
  if not app.capacity_pickup_ahead(v_offer.id, v_pick.lat, v_pick.lon) then
    raise exception 'Место погрузки позади машины.' using errcode = '22023';
  end if;

  v_from := coalesce(p_date_from, v_pick.scheduled_date, v_offer.available_from);
  v_to := coalesce(p_date_to, v_pick.scheduled_date, v_from);
  if v_to < v_from or v_from > v_offer.available_to or v_to < v_offer.available_from then
    raise exception 'Даты не совпадают с местом.' using errcode = '22023';
  end if;

  if p_price_cents is null or p_price_cents < 100 then
    raise exception 'Укажите цену.' using errcode = '22023';
  end if;

  insert into public.capacity_requests (
    offer_id, carrier_company_id, shipper_company_id, order_id,
    from_city, from_country, from_lat, from_lon,
    to_city, to_country, to_lat, to_lon,
    date_from, date_to, ldm, weight_kg, pallets, description,
    price_cents, currency
  )
  values (
    v_offer.id, v_offer.company_id, v_me, v_order.id,
    v_pick.city, v_pick.country, round(v_pick.lat::numeric, 1)::double precision, round(v_pick.lon::numeric, 1)::double precision,
    v_drop.city, v_drop.country, round(v_drop.lat::numeric, 1)::double precision, round(v_drop.lon::numeric, 1)::double precision,
    v_from, v_to, v_order.ldm, v_kg, p_pallets, nullif(btrim(left(coalesce(p_description, ''), 500)), ''),
    p_price_cents, v_order.currency
  )
  returning id into v_id;

  perform app.notify_event(
    v_offer.company_id,
    'ORDER',
    'capacity.request',
    jsonb_build_object('from', v_pick.city, 'to', v_drop.city, 'date', to_char(v_from, 'DD.MM.')),
    '/carrier/capacity'
  );

  return v_id;
end;
$$;

comment on function public.capacity_request_create(uuid, uuid, integer, date, date, integer, text) is
  'Догрузы: запрос заказчика на место со своим заказом (черновик или на столе без откликов) и ценой.';

revoke all on function public.capacity_request_create(uuid, uuid, integer, date, date, integer, text) from public, anon;
grant execute on function public.capacity_request_create(uuid, uuid, integer, date, date, integer, text) to authenticated;


-- ── Ответ перевозчика ──────────────────────────────────────────────

/*
 * Тело — из 20261114100000_groupage_trailer_downtime.sql; для места в
 * пути погрузка снова проверяется: пока заказчик ждал ответа, машина
 * могла её проехать (24.11.2026).
 */
create or replace function public.capacity_request_decide(p_request_id uuid, p_accept boolean, p_reason text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid := (select app.current_company_id());
  v_request public.capacity_requests;
  v_offer public.capacity_offers;
  v_order public.orders;
  v_trailer uuid;
  v_offer_row uuid;
  v_plate text;
begin
  if (select app.current_party_role()) is distinct from 'CARRIER' then
    raise exception 'Отвечает перевозчик.' using errcode = '42501';
  end if;

  select * into v_request from public.capacity_requests where id = p_request_id for update;
  if v_request.id is null or v_request.carrier_company_id is distinct from v_company then
    raise exception 'Запрос не найден.' using errcode = 'P0002';
  end if;
  if v_request.status <> 'PENDING' then
    raise exception 'Запрос уже решён.' using errcode = '55000';
  end if;

  if not p_accept then
    update public.capacity_requests
    set status = 'DECLINED', decided_at = now(), decided_by = auth.uid(),
        decline_reason = nullif(btrim(left(coalesce(p_reason, ''), 300)), '')
    where id = v_request.id;

    perform app.notify_event(
      v_request.shipper_company_id,
      'ORDER',
      'capacity.declined',
      jsonb_build_object('from', v_request.from_city, 'to', v_request.to_city),
      '/shipper/capacity'
    );
    return null;
  end if;

  select * into v_offer from public.capacity_offers where id = v_request.offer_id for update;
  if not app.capacity_offer_live(v_offer.id) then
    raise exception 'Место уже не опубликовано.' using errcode = '55000';
  end if;

  /* Место в пути: пока ждали ответа, машина могла проехать погрузку (24.11.2026). */
  if not app.capacity_pickup_ahead(v_offer.id, v_request.from_lat, v_request.from_lon, true) then
    raise exception 'Место погрузки позади машины.' using errcode = '22023';
  end if;

  select * into v_order from public.orders where id = v_request.order_id for update;
  if v_order.id is null or not app.capacity_order_ready(v_order) then
    raise exception 'Заказ уже взят или изменён.' using errcode = '55000';
  end if;

  if (v_offer.free_ldm is not null and v_order.ldm > v_offer.free_ldm)
     or (v_offer.free_kg is not null and app.order_max_weight_kg(v_order.id) > v_offer.free_kg) then
    raise exception 'Груз не помещается в свободное место.' using errcode = '22023';
  end if;

  if not app.vehicle_is_dispatchable(v_offer.vehicle_id) then
    raise exception 'Машина сейчас не выходит на рейсы.' using errcode = '55004';
  end if;

  /* Своё изменение заказа при принятии не гасит этот же запрос (триггер ниже). */
  perform set_config('rahtis.capacity_deciding', '1', true);

  /* Заказчик ещё активен, а машина подходит под заказ таким, каков он сейчас. */
  if not exists (
    select 1 from public.companies c
    where c.id = v_order.shipper_company_id and c.status = 'ACTIVE' and c.frozen_at is null
  ) then
    raise exception 'Заказчик сейчас не может давать заказы.' using errcode = '55000';
  end if;
  perform app.assert_vehicle_fits_order(v_order, (select v from public.vehicles v where v.id = v_offer.vehicle_id));

  if v_order.currency is distinct from v_request.currency then
    raise exception 'Валюта заказа изменилась.' using errcode = '55000';
  end if;

  select o.assigned_trailer_id into v_trailer from public.orders o where o.id = v_offer.order_id;

  /* Прицеп рейса вне работы в дни этого заказа — догруз не принять (как carrier_set_trip_trailer). */
  if v_trailer is not null and app.asset_order_conflict(null, v_trailer, v_order) is not null then
    raise exception '%', app.asset_order_conflict(null, v_trailer, v_order) using errcode = '55003';
  end if;

  update public.orders
  set rate_cents = v_request.price_cents,
      pricing_mode = 'FIXED',
      rate_per_km_cents = null
  where id = v_order.id;

  insert into public.order_offers (order_id, carrier_company_id, vehicle_id, trailer_id, created_by, origin)
  values (v_order.id, v_company, v_offer.vehicle_id, v_trailer, (select auth.uid()), 'DIRECT')
  returning id into v_offer_row;

  insert into public.order_direct_requests (order_id, vehicle_id, carrier_company_id, sent_by)
  values (v_order.id, v_offer.vehicle_id, v_company, v_request.created_by);

  update public.orders
  set status = 'AWAIT_DRIVER',
      dispatch_mode = 'DIRECT',
      chosen_offer_id = v_offer_row,
      assigned_company_id = v_company,
      assigned_vehicle_id = v_offer.vehicle_id,
      assigned_trailer_id = v_trailer,
      deadline_at = null
  where id = v_order.id;

  update public.orders set status = 'IN_PROGRESS' where id = v_order.id;

  /*
   * «Новый прямой заказ» перевозчику лишний — он сам его только что
   * принял; «прямой заказ подтверждён» заказчику заменяет capacity.accepted
   * ниже (с маршрутом и номером машины).
   */
  delete from public.notifications
  where ((company_id = v_company and code = 'order.direct')
      or (company_id = v_request.shipper_company_id and code = 'direct.accepted'))
    and params->>'ref' = v_order.ref;

  update public.capacity_requests
  set status = 'ACCEPTED', decided_at = now(), decided_by = auth.uid(), created_order_id = v_order.id
  where id = v_request.id;

  /* Тот же заказ ждал и других машин — больше не ждёт. */
  update public.capacity_requests
  set status = 'EXPIRED', decided_at = now()
  where order_id = v_order.id and status = 'PENDING';

  update public.capacity_offers
  set free_ldm = case when free_ldm is null then null else greatest(free_ldm - coalesce(v_order.ldm, 0), 0) end,
      free_kg = case when free_kg is null then null else greatest(free_kg - app.order_max_weight_kg(v_order.id), 0) end,
      free_pallets = case when free_pallets is null then null else greatest(free_pallets - coalesce(v_request.pallets, 0), 0)::smallint end,
      /* Расчёт тоже: ночной пересчёт увидит этот груз и не вычтет его второй раз. */
      computed_ldm = case when computed_ldm is null then null else greatest(computed_ldm - coalesce(v_order.ldm, 0), 0) end,
      computed_kg = case when computed_kg is null then null else greatest(computed_kg - app.order_max_weight_kg(v_order.id), 0) end,
      trip_order_ids = trip_order_ids || v_order.id
  where id = v_offer.id;

  update public.capacity_offers
  set status = 'FILLED'
  where id = v_offer.id
    and ((free_ldm is not null and free_ldm < 1) or (free_kg is not null and free_kg < 500));

  select plate into v_plate from public.vehicles where id = v_offer.vehicle_id;
  perform app.notify_event(
    v_request.shipper_company_id,
    'ORDER',
    'capacity.accepted',
    jsonb_build_object('ref', v_order.ref, 'plate', coalesce(v_plate, ''), 'from', v_request.from_city, 'to', v_request.to_city),
    '/shipper/orders'
  );

  return v_order.id;
end;
$$;

comment on function public.capacity_request_decide(uuid, boolean, text) is
  'Догрузы: перевозчик принимает (заказ становится прямым и подтверждённым на этой машине) или отклоняет запрос.';

revoke all on function public.capacity_request_decide(uuid, boolean, text) from public, anon;
grant execute on function public.capacity_request_decide(uuid, boolean, text) to authenticated;
