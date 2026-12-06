-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · авария и «чуть не случилось» от водителя (06.12.2026, этап 4)
--
-- У DFDS в приложении водителя два отчёта: «Ajoneuvon onnettomuusraportti»
-- и «Läheltä piti». У Samsara и Motive — мастер ДТП: что случилось, есть ли
-- пострадавшие, вторая сторона, свидетели, полиция, фото. Перевозчику
-- это нужно сразу (страховая, заказчик рейса), а не со слов водителя
-- через неделю.
--
-- Решения:
--   · одна таблица на оба вида: ACCIDENT (было столкновение или ущерб)
--     и NEAR_MISS (обошлось) — у «чуть не случилось» просто меньше полей;
--   · фото — отдельными действиями очереди телефона, следом за отчётом
--     (в очереди одно фото на действие): driver_incident_photo_add находит
--     отчёт по идентификатору его действия; до 12 фото;
--   · фото в своём хранилище incident-docs, а не в fleet-docs: у fleet-docs
--     есть уборка файлов без строки, а отчёт об аварии хранится долго
--     (страховой случай);
--   · перевозчику — уведомление FLEET сразу; пострадавшие — первым словом.
-- ═══════════════════════════════════════════════════════════════════

create table public.driver_incidents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  driver_id uuid references public.drivers (id) on delete set null,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  order_id uuid references public.orders (id) on delete set null,
  kind text not null constraint driver_incidents_kind check (kind in ('ACCIDENT', 'NEAR_MISS')),
  occurred_at timestamptz not null,
  place text constraint driver_incidents_place check (char_length(place) <= 200),
  lat double precision constraint driver_incidents_lat check (lat between -90 and 90),
  lon double precision constraint driver_incidents_lon check (lon between -180 and 180),
  description text not null constraint driver_incidents_description check (char_length(description) between 3 and 2000),
  injuries boolean not null default false,
  police boolean not null default false,
  can_drive boolean,
  other_party jsonb,
  witnesses text constraint driver_incidents_witnesses check (char_length(witnesses) <= 500),
  photos text[] not null default '{}' constraint driver_incidents_photos check (cardinality(photos) <= 12),
  handled_at timestamptz,
  handled_by uuid references auth.users (id) on delete set null,
  handled_note text constraint driver_incidents_handled_note check (char_length(handled_note) <= 1000),
  event_id uuid unique,
  created_at timestamptz not null default now()
);

create index driver_incidents_company on public.driver_incidents (company_id, occurred_at desc);
create index driver_incidents_driver on public.driver_incidents (driver_id, occurred_at desc);

alter table public.driver_incidents enable row level security;

create policy driver_incidents_company_read on public.driver_incidents for select to authenticated
  using (company_id = (select app.current_company_id()));
create policy driver_incidents_driver_read on public.driver_incidents for select to authenticated
  using (driver_id = (select app.current_driver_id()));

revoke all on public.driver_incidents from anon, authenticated;
grant select on public.driver_incidents to authenticated;


-- ── Хранилище фото ────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('incident-docs', 'incident-docs', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

/* Кладёт сервер служебным ключом; читать — своя компания (первый сегмент пути). */
create policy incident_docs_read_own
  on storage.objects for select to authenticated
  using (
    bucket_id = 'incident-docs'
    and (storage.foldername(name))[1] = (select app.current_company_id())::text
  );


-- ── Водитель: записать отчёт ───────────────────────────────────────

/*
 * p_data: kind, description, place, lat, lon, injuries, police, can_drive,
 * other_party {name, plate, insurer, phone}, witnesses, order_id, date+time
 * (если водитель пишет позже — не старше 7 дней).
 * Возвращает компанию — сервер по ней кладёт фото.
 */
create or replace function public.driver_incident_add(
  p_data jsonb,
  p_at timestamptz default null,
  p_event_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_at timestamptz := coalesce(app.client_time(p_at), clock_timestamp());
  v_kind text := upper(coalesce(p_data ->> 'kind', ''));
  v_text text := left(btrim(coalesce(p_data ->> 'description', '')), 2000);
  v_vehicle uuid;
  v_plate text;
  v_order uuid;
  v_ref text;
  v_when timestamptz;
  v_party jsonb;
  v_lat double precision;
  v_lon double precision;
  v_id uuid;
begin
  select * into v_driver from public.drivers where id = (select app.current_driver_id());
  if v_driver.id is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  if app.driver_event_seen(p_event_id, 'INCIDENT', p_at) then
    return v_driver.company_id;
  end if;

  if v_kind not in ('ACCIDENT', 'NEAR_MISS') then
    raise exception 'Неизвестный вид отчёта.' using errcode = '22023';
  end if;
  if char_length(v_text) < 3 then
    raise exception 'Описание пустое.' using errcode = '22023';
  end if;

  /* Время случая, если водитель пишет потом: не в будущем и не старше 7 дней. */
  begin
    v_when := nullif(p_data ->> 'occurred_at', '')::timestamptz;
  exception when others then
    v_when := null;
  end;
  if v_when is null or v_when > v_at + interval '5 minutes' or v_when < v_at - interval '7 days' then
    v_when := v_at;
  end if;

  begin
    v_lat := nullif(p_data ->> 'lat', '')::double precision;
    v_lon := nullif(p_data ->> 'lon', '')::double precision;
  exception when others then
    v_lat := null;
    v_lon := null;
  end;
  if v_lat is null or v_lon is null or v_lat not between -90 and 90 or v_lon not between -180 and 180 then
    v_lat := null;
    v_lon := null;
  end if;

  select vd.vehicle_id, v.plate into v_vehicle, v_plate
  from public.vehicle_drivers vd
  join public.vehicles v on v.id = vd.vehicle_id
  where vd.driver_id = v_driver.id and upper_inf(vd.during)
  limit 1;

  /* Рейс — только свой. */
  if (p_data ->> 'order_id') ~ '^[0-9a-fA-F-]{36}$' then
    select id, ref into v_order, v_ref from public.orders
    where id = (p_data ->> 'order_id')::uuid and assigned_driver_id = v_driver.id;
  end if;

  /* Вторая сторона — только у аварии и только известные поля, каждое не длиннее 120. */
  if v_kind = 'ACCIDENT' and jsonb_typeof(p_data -> 'other_party') = 'object' then
    select nullif(jsonb_object_agg(k, left(btrim(p_data -> 'other_party' ->> k), 120)), '{}'::jsonb) into v_party
    from unnest(array['name', 'plate', 'insurer', 'phone']) k
    where nullif(btrim(coalesce(p_data -> 'other_party' ->> k, '')), '') is not null;
  end if;

  insert into public.driver_incidents (
    company_id, driver_id, vehicle_id, order_id, kind, occurred_at, place, lat, lon, description,
    injuries, police, can_drive, other_party, witnesses, event_id)
  values (
    v_driver.company_id, v_driver.id, v_vehicle, v_order, v_kind, v_when,
    nullif(left(btrim(coalesce(p_data ->> 'place', '')), 200), ''),
    v_lat, v_lon, v_text,
    coalesce((p_data ->> 'injuries')::boolean, false),
    v_kind = 'ACCIDENT' and coalesce((p_data ->> 'police')::boolean, false),
    case when v_kind = 'ACCIDENT' then (p_data ->> 'can_drive')::boolean end,
    v_party,
    case when v_kind = 'ACCIDENT' then nullif(left(btrim(coalesce(p_data ->> 'witnesses', '')), 500), '') end,
    p_event_id)
  returning id into v_id;

  perform app.notify_event(
    v_driver.company_id,
    'FLEET',
    'driver.incident',
    jsonb_build_object(
      'kind', v_kind,
      'injuries', case when coalesce((p_data ->> 'injuries')::boolean, false) then 'YES' else 'NO' end,
      'driver', v_driver.full_name,
      'plate', coalesce(v_plate, '—'),
      'ref', coalesce(v_ref, '—'),
      'text', left(v_text, 300)
    ),
    '/carrier/incidents'
  );

  return v_driver.company_id;
end;
$$;

revoke all on function public.driver_incident_add(jsonb, timestamptz, uuid) from public, anon;
grant execute on function public.driver_incident_add(jsonb, timestamptz, uuid) to authenticated;


-- ── Водитель: фото к отчёту ────────────────────────────────────────

/*
 * Отчёт ищется по идентификатору действия, которым он ушёл с телефона:
 * фото встают в очередь сразу за отчётом, когда его строки ещё нет.
 * Нет отчёта (его отклонили) — P0002, очередь отбросит и фото.
 * Возвращает компанию, чтобы сервер знал папку (вызов без p_path).
 */
create or replace function public.driver_incident_photo_add(
  p_incident_event uuid,
  p_path text default null,
  p_event_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver uuid := (select app.current_driver_id());
  v_row public.driver_incidents;
begin
  if v_driver is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  select * into v_row from public.driver_incidents
  where event_id = p_incident_event and driver_id = v_driver;
  if v_row.id is null then
    raise exception 'Отчёт не найден.' using errcode = 'P0002';
  end if;

  if p_path is null then
    return v_row.company_id;
  end if;

  if p_path !~ ('^' || v_row.company_id::text || '/' || p_incident_event::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$') then
    raise exception 'Неверный путь фото.' using errcode = '22023';
  end if;

  /* Повтор того же фото не добавляет вторую ссылку. */
  if p_path = any (v_row.photos) then
    return v_row.company_id;
  end if;
  if cardinality(v_row.photos) >= 12 then
    raise exception 'Не больше 12 фото.' using errcode = '23514';
  end if;

  update public.driver_incidents set photos = photos || p_path where id = v_row.id;
  return v_row.company_id;
end;
$$;

revoke all on function public.driver_incident_photo_add(uuid, text, uuid) from public, anon;
grant execute on function public.driver_incident_photo_add(uuid, text, uuid) to authenticated;


-- ── Водитель: свои отчёты ──────────────────────────────────────────

create or replace function public.driver_incident_list()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', i.id,
    'kind', i.kind,
    'occurred_at', i.occurred_at,
    'description', i.description,
    'photos', cardinality(i.photos),
    'handled_at', i.handled_at
  ) order by i.occurred_at desc), '[]'::jsonb)
  from (
    select * from public.driver_incidents
    where driver_id = (select app.current_driver_id())
    order by occurred_at desc
    limit 20
  ) i;
$$;

revoke all on function public.driver_incident_list() from public, anon;
grant execute on function public.driver_incident_list() to authenticated;


-- ── Перевозчик: отметить «разобрано» ───────────────────────────────

create or replace function public.carrier_incident_handle(p_id uuid, p_done boolean, p_note text default null)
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

  update public.driver_incidents
  set handled_at = case when p_done then coalesce(handled_at, now()) end,
      handled_by = case when p_done then coalesce(handled_by, auth.uid()) end,
      handled_note = case when p_done then nullif(left(btrim(coalesce(p_note, '')), 1000), '') end
  where id = p_id and company_id = v_company;

  if not found then
    raise exception 'Отчёт не найден.' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.carrier_incident_handle(uuid, boolean, text) from public, anon;
grant execute on function public.carrier_incident_handle(uuid, boolean, text) to authenticated;
