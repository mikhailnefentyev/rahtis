-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · оценки площадок водителями (06.12.2026, этап 8)
--
-- Uber Freight и Trucker Path показывают водителю, что за склад его
-- ждёт: оценки других водителей, туалет, стоянка, сколько обычно стоят.
-- У нас время на площадке уже есть у каждой точки (прибыл → готово),
-- не хватало оценок и общего «места» для точек разных заказов.
--
-- Решения:
--   · место — ключ по координатам, округлённым до ~100 м (иначе — по
--     городу и адресу): одна площадка в заказах разных компаний одна;
--   · водитель оценивает точку, где был (прибыл или выполнил): звёзды
--     1–5, туалет, стоянка, короткий отзыв. Одна оценка на точку,
--     повтор правит её;
--   · другим водителям — только сводка по месту (средняя, доля «есть
--     туалет / стоянка», обычное время на площадке) и только при 2+
--     оценках (время — при 3+ визитах): кто именно оценил, не видно.
--     Отзыв читает только компания водителя (RLS);
--   · время на площадке — медиана «прибыл → готово» за 180 дней, по всем
--     визитам, а не только оценённым.
-- ═══════════════════════════════════════════════════════════════════

create or replace function app.place_key(p_lat double precision, p_lon double precision, p_address text, p_city text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_lat is not null and p_lon is not null
      then 'g:' || round(p_lat::numeric, 3)::text || ',' || round(p_lon::numeric, 3)::text
    when coalesce(btrim(p_address), '') <> ''
      then 'a:' || lower(btrim(coalesce(p_city, ''))) || '|' || lower(regexp_replace(btrim(p_address), '\s+', ' ', 'g'))
    else null
  end;
$$;

create index order_stops_place_key on public.order_stops (app.place_key(lat, lon, address, city));


create table public.place_ratings (
  id uuid primary key default gen_random_uuid(),
  place_key text not null,
  stop_id uuid not null unique references public.order_stops (id) on delete cascade,
  driver_id uuid references public.drivers (id) on delete set null,
  company_id uuid not null references public.companies (id) on delete cascade,
  score smallint not null constraint place_ratings_score check (score between 1 and 5),
  toilet boolean,
  parking boolean,
  comment text constraint place_ratings_comment check (char_length(comment) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index place_ratings_place on public.place_ratings (place_key);

alter table public.place_ratings enable row level security;

create policy place_ratings_company_read on public.place_ratings for select to authenticated
  using (company_id = (select app.current_company_id()));
create policy place_ratings_driver_read on public.place_ratings for select to authenticated
  using (driver_id = (select app.current_driver_id()));

revoke all on public.place_ratings from anon, authenticated;
grant select on public.place_ratings to authenticated;


-- ── Водитель: оценить точку ────────────────────────────────────────

/* p_data: score 1–5, toilet, parking (true/false/null), comment. */
create or replace function public.driver_place_rate(
  p_stop uuid,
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
  v_stop public.order_stops;
  v_key text;
  v_score integer;
  v_comment text := nullif(left(btrim(coalesce(p_data ->> 'comment', '')), 300), '');
  v_toilet boolean;
  v_parking boolean;
begin
  select * into v_driver from public.drivers where id = (select app.current_driver_id());
  if v_driver.id is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  if app.driver_event_seen(p_event_id, 'PLACE_RATING', p_at) then
    return;
  end if;

  select s.* into v_stop
  from public.order_stops s
  join public.orders o on o.id = s.order_id
  where s.id = p_stop and o.assigned_driver_id = v_driver.id;
  if v_stop.id is null then
    raise exception 'Точка не найдена.' using errcode = 'P0002';
  end if;
  if v_stop.arrived_at is null and v_stop.completed_at is null then
    raise exception 'Оценить можно только площадку, где был.' using errcode = '55000';
  end if;

  v_key := app.place_key(v_stop.lat, v_stop.lon, v_stop.address, v_stop.city);
  if v_key is null then
    raise exception 'У точки нет адреса.' using errcode = '22023';
  end if;

  begin
    v_score := (p_data ->> 'score')::integer;
  exception when others then
    v_score := null;
  end;
  if v_score is null or v_score not between 1 and 5 then
    raise exception 'Оценка от 1 до 5.' using errcode = '22023';
  end if;

  v_toilet := case p_data ->> 'toilet' when 'true' then true when 'false' then false else null end;
  v_parking := case p_data ->> 'parking' when 'true' then true when 'false' then false else null end;

  insert into public.place_ratings (place_key, stop_id, driver_id, company_id, score, toilet, parking, comment)
  values (v_key, v_stop.id, v_driver.id, v_driver.company_id, v_score, v_toilet, v_parking, v_comment)
  on conflict (stop_id) do update
    set score = excluded.score,
        toilet = excluded.toilet,
        parking = excluded.parking,
        comment = excluded.comment,
        updated_at = now()
  where public.place_ratings.driver_id = v_driver.id;
end;
$$;

revoke all on function public.driver_place_rate(uuid, jsonb, timestamptz, uuid) from public, anon;
grant execute on function public.driver_place_rate(uuid, jsonb, timestamptz, uuid) to authenticated;


-- ── Водитель: что известно о площадках его точек ──────────────────

/*
 * По каждой точке водителя (чужие отбрасываются): сводка места и его
 * собственная оценка этой точки. Сводка по всем компаниям, без имён.
 */
create or replace function public.driver_place_info(p_stops uuid[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_driver uuid := (select app.current_driver_id());
begin
  if v_driver is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_object_agg(x.stop_id, x.info)
    from (
      select
        s.id as stop_id,
        jsonb_build_object(
          'ratings', r.n,
          'score', case when r.n >= 2 then r.avg_score end,
          'toilet', case when r.n_toilet >= 2 then r.toilet_yes::numeric / r.n_toilet end,
          'parking', case when r.n_parking >= 2 then r.parking_yes::numeric / r.n_parking end,
          'minutes', case when w.n >= 3 then w.median_min end,
          'mine', (select pr.score from public.place_ratings pr where pr.stop_id = s.id)
        ) as info
      from public.order_stops s
      join public.orders o on o.id = s.order_id and o.assigned_driver_id = v_driver
      cross join lateral (select app.place_key(s.lat, s.lon, s.address, s.city) as k) key
      left join lateral (
        select
          count(*)::integer as n,
          round(avg(pr.score), 1) as avg_score,
          count(pr.toilet)::integer as n_toilet,
          count(*) filter (where pr.toilet)::integer as toilet_yes,
          count(pr.parking)::integer as n_parking,
          count(*) filter (where pr.parking)::integer as parking_yes
        from public.place_ratings pr
        where pr.place_key = key.k
      ) r on true
      left join lateral (
        select
          count(*)::integer as n,
          round(percentile_cont(0.5) within group (
            order by extract(epoch from v.completed_at - v.arrived_at) / 60
          )::numeric) as median_min
        from public.order_stops v
        where app.place_key(v.lat, v.lon, v.address, v.city) = key.k
          and v.arrived_at is not null
          and v.completed_at > v.arrived_at + interval '1 minute'
          and v.completed_at < v.arrived_at + interval '24 hours'
          and v.completed_at > now() - interval '180 days'
      ) w on true
      where s.id = any (p_stops) and key.k is not null
    ) x
  ), '{}'::jsonb);
end;
$$;

revoke all on function public.driver_place_info(uuid[]) from public, anon;
grant execute on function public.driver_place_info(uuid[]) to authenticated;
