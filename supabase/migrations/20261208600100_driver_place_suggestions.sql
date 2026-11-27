-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · водители предлагают места на карте (27.11.2026)
--
-- Решение владельца 27.11.2026: на вкладке «Kartta» водитель видимой
-- кнопкой «Ehdota paikkaa» предлагает новую точку (стоянка, заправка,
-- газ, зарядка, душ, сервис), а в карточке точки — «Ilmoita korjaus»
-- (ADR, плата и цена, закрыто, другое). Оператор раз в неделю
-- просматривает очередь на /admin/places и публикует, отклоняет или
-- помечает дублем. Водитель видит свои предложения со статусом и
-- получает уведомление в приложении о решении.
--
--   1. public.driver_place_suggestions — предложения. Хранится только
--      предложенная точка (не трек и не место водителя в момент
--      отправки, если он выбрал точку на карте). Читает водитель свои,
--      оператор все; кабинету перевозчика доступа нет.
--   2. Отправка — public.driver_place_suggest (активный привязанный
--      водитель, не больше 20 в сутки). Фото кладёт сервер служебным
--      ключом в закрытое хранилище place-photos/<driver>/<…>.jpg (снимок
--      перекодирован на телефоне — EXIF не уходит, см. lib/driverApp/photo).
--   3. Решения оператора — admin_place_suggestion_publish /
--      admin_place_suggestion_decide. Публикация создаёт или правит строку
--      driver_places с source = 'DRIVER': импорт places.json такие точки
--      не перезаписывает и не удаляет (scripts/import-driver-places.mjs).
--   4. Еженедельное напоминание оператору (пн 6.00 UTC), если есть
--      новые предложения: pg_cron будит /api/places/remind, маршрут шлёт
--      письмо и заодно удаляет отклонённые и дубли старше 90 дней (строки
--      и фото) — срок хранения из PRIVACY (черновик 20261208600200).
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Таблица ────────────────────────────────────────────────────

create table public.driver_place_suggestions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('NEW', 'CORRECTION')),
  place_id text references public.driver_places (id) on delete set null,
  driver_id uuid not null references public.drivers (id) on delete cascade,
  company_id uuid references public.companies (id) on delete set null,
  lat double precision not null check (lat between -90 and 90),
  lon double precision not null check (lon between -180 and 180),
  /*
   * NEW: {type, name, price: PAID|FREE|UNKNOWN, price_text, adr:
   * ALLOWED|NOT_ALLOWED|UNKNOWN, secured, facilities[], capacity, comment}.
   * CORRECTION: {adr, price, price_text, closed, comment}.
   */
  payload jsonb not null default '{}'::jsonb
    check (jsonb_typeof(payload) = 'object' and length(payload::text) <= 4000),
  photo_path text check (photo_path is null or length(photo_path) <= 200),
  status text not null default 'NEW' check (status in ('NEW', 'PUBLISHED', 'REJECTED', 'DUPLICATE')),
  operator_note text check (operator_note is null or length(operator_note) <= 1000),
  /* Дубль — какой точки; опубликовано — какая точка получилась. */
  duplicate_of text references public.driver_places (id) on delete set null,
  published_place_id text references public.driver_places (id) on delete set null,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.driver_place_suggestions is
  'Предложения водителей для карты: новые точки и исправления. Решает оператор (/admin/places).';

create index driver_place_suggestions_status_idx on public.driver_place_suggestions (status, created_at);
create index driver_place_suggestions_driver_idx on public.driver_place_suggestions (driver_id, created_at desc);

alter table public.driver_place_suggestions enable row level security;
revoke all on public.driver_place_suggestions from anon, authenticated;
grant select on public.driver_place_suggestions to authenticated;

create policy driver_place_suggestions_read
  on public.driver_place_suggestions for select to authenticated
  using (driver_id = (select app.current_driver_id()) or (select app.is_admin()));

-- ── 2. Хранилище фото ─────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('place-photos', 'place-photos', false, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

/* Кладёт и удаляет сервер служебным ключом; смотрит оператор по подписанной ссылке. */

-- ── 3. Отправка водителем ─────────────────────────────────────────

create or replace function public.driver_place_suggest(
  p_kind text,
  p_payload jsonb,
  p_place_id text default null,
  p_lat double precision default null,
  p_lon double precision default null,
  p_photo_path text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver uuid := app.current_driver_id();
  v_company uuid;
  v_lat double precision := p_lat;
  v_lon double precision := p_lon;
  v_id uuid;
begin
  if v_driver is null then
    raise exception 'not a driver' using errcode = '42501';
  end if;
  if p_kind not in ('NEW', 'CORRECTION') then
    raise exception 'bad kind' using errcode = '22023';
  end if;
  if jsonb_typeof(coalesce(p_payload, '{}'::jsonb)) <> 'object' then
    raise exception 'bad payload' using errcode = '22023';
  end if;
  if p_photo_path is not null and p_photo_path not like v_driver::text || '/%' then
    raise exception 'bad photo path' using errcode = '22023';
  end if;

  /* Не больше 20 предложений за сутки. */
  if (
    select count(*) from public.driver_place_suggestions s
    where s.driver_id = v_driver and s.created_at > now() - interval '1 day'
  ) >= 20 then
    raise exception 'rate limit' using errcode = 'P0001', hint = 'RATE_LIMIT';
  end if;

  if p_kind = 'CORRECTION' then
    select p.lat, p.lon into v_lat, v_lon from public.driver_places p where p.id = p_place_id;
    if not found then
      raise exception 'no such place' using errcode = '22023';
    end if;
  elsif v_lat is null or v_lon is null or v_lat not between 34 and 72 or v_lon not between -11 and 34 then
    raise exception 'bad point' using errcode = '22023';
  end if;

  select d.company_id into v_company from public.drivers d where d.id = v_driver;

  insert into public.driver_place_suggestions (kind, place_id, driver_id, company_id, lat, lon, payload, photo_path)
  values (
    p_kind,
    case when p_kind = 'CORRECTION' then p_place_id end,
    v_driver,
    v_company,
    v_lat,
    v_lon,
    coalesce(p_payload, '{}'::jsonb),
    p_photo_path
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.driver_place_suggest(text, jsonb, text, double precision, double precision, text) from public, anon;
grant execute on function public.driver_place_suggest(text, jsonb, text, double precision, double precision, text) to authenticated;

-- ── 4. Решения оператора ──────────────────────────────────────────

/*
 * Публикация. Новая точка — строка driver_places с source = 'DRIVER'
 * (id drv-<12 знаков>), страна — у ближайшей точки справочника (её
 * видно оператору и можно поправить), название — от оператора или из
 * предложения. Исправление — правит точку и переводит её в source =
 * 'DRIVER', чтобы импорт places.json не вернул старое; «закрыто» ставит
 * предупреждение и строку state, а не удаляет точку.
 */
create or replace function public.admin_place_suggestion_publish(
  p_id uuid,
  p_name text default null,
  p_country text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.driver_place_suggestions;
  v_place text;
  v_country text;
  v_name text;
  v_type text;
  v_kinds text[];
  v_price text;
  v_adr text;
  v_details jsonb := '[]'::jsonb;
  v_text text;
begin
  if not (select app.is_admin()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select * into s from public.driver_place_suggestions where id = p_id for update;
  if not found or s.status <> 'NEW' then
    return null;
  end if;

  v_price := s.payload ->> 'price';
  v_adr := nullif(s.payload ->> 'adr', 'UNKNOWN');
  if v_adr is not null and v_adr not in ('ALLOWED', 'NOT_ALLOWED') then
    v_adr := null;
  end if;
  v_text := nullif(left(trim(coalesce(s.payload ->> 'price_text', '')), 200), '');

  if s.kind = 'CORRECTION' then
    v_place := s.place_id;
    if v_place is null then
      return null;
    end if;
    update public.driver_places p set
      adr = coalesce(v_adr, p.adr),
      paid = case v_price when 'PAID' then true when 'FREE' then false else p.paid end,
      free = case v_price when 'FREE' then true when 'PAID' then false else p.free end,
      warning = p.warning or coalesce((s.payload ->> 'closed')::boolean, false),
      details = p.details
        || case when v_text is not null
             then jsonb_build_array(jsonb_build_object('k', 'price', 'fi', v_text, 'en', v_text)) else '[]'::jsonb end
        || case when coalesce((s.payload ->> 'closed')::boolean, false)
             then jsonb_build_array(jsonb_build_object('k', 'state',
               'fi', 'Kuljettajan mukaan suljettu tai ei enää olemassa (' || to_char(s.created_at, 'DD.MM.YYYY') || ')',
               'en', 'Closed or gone according to a driver (' || to_char(s.created_at, 'DD.MM.YYYY') || ')'))
             else '[]'::jsonb end,
      source = 'DRIVER',
      updated_at = now()
    where p.id = v_place;
  else
    v_type := s.payload ->> 'type';
    v_kinds := case v_type
      when 'FUEL' then array['FUEL']
      when 'GAS' then array['GAS']
      when 'CHARGING' then array['CHARGING']
      when 'SHOWER' then array['SHOWER']
      when 'SERVICE' then array['SERVICE']
      else array['PARKING']
    end;
    if s.payload -> 'facilities' ? 'SHOWER' and not 'SHOWER' = any (v_kinds) then
      v_kinds := v_kinds || array['SHOWER'];
    end if;

    v_country := upper(nullif(trim(coalesce(p_country, '')), ''));
    if v_country is null then
      select p.country into v_country
      from public.driver_places p
      order by (p.lat - s.lat) ^ 2 + ((p.lon - s.lon) * cos(radians(s.lat))) ^ 2
      limit 1;
    end if;

    v_name := left(coalesce(nullif(trim(coalesce(p_name, '')), ''), nullif(trim(coalesce(s.payload ->> 'name', '')), ''),
      'Kuljettajan ehdotus'), 120);

    if v_text is not null then
      v_details := v_details || jsonb_build_array(jsonb_build_object('k', 'price', 'fi', v_text, 'en', v_text));
    end if;
    if jsonb_typeof(s.payload -> 'facilities') = 'array' and jsonb_array_length(s.payload -> 'facilities') > 0 then
      v_details := v_details || jsonb_build_array(jsonb_build_object('k', 'facilities',
        'fi', (select string_agg(case f
                 when 'TOILET' then 'WC' when 'SHOWER' then 'suihku' when 'RESTAURANT' then 'ravintola'
                 when 'SHOP' then 'kauppa' when 'WIFI' then 'wifi' else f end, ', ')
               from jsonb_array_elements_text(s.payload -> 'facilities') f),
        'en', (select string_agg(case f
                 when 'TOILET' then 'toilet' when 'SHOWER' then 'shower' when 'RESTAURANT' then 'restaurant'
                 when 'SHOP' then 'shop' when 'WIFI' then 'Wi-Fi' else f end, ', ')
               from jsonb_array_elements_text(s.payload -> 'facilities') f)));
    end if;
    if (s.payload ->> 'capacity') ~ '^\d{1,4}$' then
      v_details := v_details || jsonb_build_array(jsonb_build_object('k', 'capacity',
        'fi', (s.payload ->> 'capacity') || ' rekkapaikkaa', 'en', (s.payload ->> 'capacity') || ' truck spaces'));
    end if;
    v_details := v_details || jsonb_build_array(jsonb_build_object('k', 'notes',
      'fi', 'Lähde: kuljettajan ehdotus ' || to_char(s.created_at, 'DD.MM.YYYY') || ', tarkistettu.',
      'en', 'Source: driver suggestion ' || to_char(s.created_at, 'DD.MM.YYYY') || ', reviewed.'));

    v_place := 'drv-' || substr(md5(s.id::text), 1, 12);
    insert into public.driver_places (
      id, country, kinds, name_fi, name_en, lat, lon, free, paid, secured, adr, details, source
    ) values (
      v_place, v_country, v_kinds, v_name, v_name, s.lat, s.lon,
      v_price = 'FREE', v_price = 'PAID', coalesce((s.payload ->> 'secured')::boolean, false), v_adr, v_details, 'DRIVER'
    )
    on conflict (id) do nothing;
  end if;

  update public.driver_place_suggestions set
    status = 'PUBLISHED',
    published_place_id = v_place,
    reviewed_by = (select auth.uid()),
    reviewed_at = now(),
    updated_at = now()
  where id = p_id;

  perform app.notify_driver(s.driver_id, 'place.published',
    jsonb_build_object('name', coalesce((select p.name_fi from public.driver_places p where p.id = v_place), '')), null);

  return v_place;
end;
$$;

revoke all on function public.admin_place_suggestion_publish(uuid, text, text) from public, anon;
grant execute on function public.admin_place_suggestion_publish(uuid, text, text) to authenticated;

/* Отклонить (с причиной) или пометить дублем существующей точки. */
create or replace function public.admin_place_suggestion_decide(
  p_id uuid,
  p_status text,
  p_note text default null,
  p_duplicate_of text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver uuid;
begin
  if not (select app.is_admin()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_status not in ('REJECTED', 'DUPLICATE') then
    raise exception 'bad status' using errcode = '22023';
  end if;

  update public.driver_place_suggestions set
    status = p_status,
    operator_note = nullif(left(trim(coalesce(p_note, '')), 1000), ''),
    duplicate_of = case when p_status = 'DUPLICATE'
                     and exists (select 1 from public.driver_places p where p.id = p_duplicate_of)
                   then p_duplicate_of end,
    reviewed_by = (select auth.uid()),
    reviewed_at = now(),
    updated_at = now()
  where id = p_id and status = 'NEW'
  returning driver_id into v_driver;

  if v_driver is null then
    return false;
  end if;

  perform app.notify_driver(v_driver,
    case p_status when 'DUPLICATE' then 'place.duplicate' else 'place.rejected' end,
    jsonb_build_object('note', coalesce(nullif(left(trim(coalesce(p_note, '')), 200), ''), '—')), null);

  return true;
end;
$$;

revoke all on function public.admin_place_suggestion_decide(uuid, text, text, text) from public, anon;
grant execute on function public.admin_place_suggestion_decide(uuid, text, text, text) to authenticated;

-- ── 5. Еженедельное напоминание и срок хранения ───────────────────

insert into app.runtime_config (key, value, note)
select 'places_url',
       regexp_replace(value, '/api/reports/weekly$', '/api/places/remind'),
       'Предложения водителей для карты: напоминание оператору по понедельникам и удаление отклонённых старше 90 дней. Будит app.run_place_suggestions_reminder.'
from app.runtime_config
where key = 'reports_url' and value ~ '/api/reports/weekly$'
on conflict (key) do nothing;

/* Будит маршрут, только если есть новые предложения или что удалять по сроку. */
create or replace function app.run_place_suggestions_reminder()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
  v_request bigint;
begin
  if not exists (
    select 1 from public.driver_place_suggestions s
    where s.status = 'NEW'
       or (s.status in ('REJECTED', 'DUPLICATE') and s.reviewed_at < now() - interval '90 days')
  ) then
    return null;
  end if;

  select value into v_url from app.runtime_config where key = 'places_url';
  select value into v_secret from app.runtime_config where key = 'reports_secret';

  if v_url is null or v_secret is null then
    raise notice 'Paikkaehdotusten muistutus ei lähtenyt: app.runtime_config ilman places_url tai reports_secret.';
    return null;
  end if;

  select net.http_post(
    url := v_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  ) into v_request;

  insert into app.scheduler_calls (request_id, job)
  values (v_request, 'place_suggestions')
  on conflict (request_id) do nothing;

  return v_request;
end;
$$;

revoke all on function app.run_place_suggestions_reminder() from public, anon, authenticated;

do $$
begin
  perform cron.unschedule('rahtis-place-suggestions');
exception
  when others then
    null;
end;
$$;

/* Maanantaisin klo 6.00 UTC (8–9 Suomen aikaa). */
select cron.schedule(
  'rahtis-place-suggestions',
  '0 6 * * 1',
  $$ select app.run_place_suggestions_reminder(); $$
);
