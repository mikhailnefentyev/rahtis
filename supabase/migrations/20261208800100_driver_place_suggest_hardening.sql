-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · предложения водителей: вся проверка — в базе (27.11.2026)
--
-- public.driver_place_suggest выдана authenticated, и водитель может
-- позвать её напрямую ключом anon и своей сессией, мимо серверного
-- действия (src/lib/driverApp/placesActions.ts). Раньше база проверяла
-- только вид, «объект ли payload» и префикс пути фото; состав payload
-- чистило приложение. Теперь функция сама отвергает всё, чего не
-- собрало бы приложение (src/lib/driverPlaces/suggestion.ts —
-- зеркало этих правил, payloadAccepted / photoPathOk):
--
--   · вид — NEW или CORRECTION, иначе ошибка (NULL тоже);
--   · путь фото — ровно <id водителя>/<uuid>.(jpg|jpeg|png|webp);
--   · payload — только известные ключи, у каждого свой тип:
--       NEW:        type, name, price, price_text, adr, secured,
--                   facilities, capacity, comment
--       CORRECTION: price, price_text, adr, closed, comment
--     признаки — настоящие boolean, price/adr/type/facilities — из
--     списков, строки без управляющих знаков и не длиннее 120/200/1000,
--     capacity — целое 1…9999; пустое исправление не принимается;
--   · NEW — точка в пределах карты (34…72, −11…34), CORRECTION — точка
--     справочника должна существовать (координаты берутся из неё);
--   · не больше 20 предложений в сутки — как было.
--
-- Сигнатура и права прежние: приложение не меняется.
-- Остальные функции миграции 20261208600100, выданные authenticated
-- (admin_place_suggestion_publish, admin_place_suggestion_decide),
-- уже проверяют app.is_admin(); app.run_place_suggestions_reminder
-- закрыта от authenticated.
-- ═══════════════════════════════════════════════════════════════════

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
  v_kind text := coalesce(p_kind, '');
  v_payload jsonb := coalesce(p_payload, '{}'::jsonb);
  v_allowed text[];
  v_company uuid;
  v_lat double precision := p_lat;
  v_lon double precision := p_lon;
  v_id uuid;
  v_key text;
  v_value jsonb;
  v_max integer;
begin
  if v_driver is null then
    raise exception 'not a driver' using errcode = '42501';
  end if;
  if v_kind not in ('NEW', 'CORRECTION') then
    raise exception 'bad kind' using errcode = '22023';
  end if;
  if jsonb_typeof(v_payload) <> 'object' or length(v_payload::text) > 4000 then
    raise exception 'bad payload' using errcode = '22023';
  end if;
  if p_photo_path is not null
     and p_photo_path !~ ('^' || v_driver::text || '/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$') then
    raise exception 'bad photo path' using errcode = '22023';
  end if;

  /* ── Состав payload: только известные ключи, у каждого свой тип. ── */
  v_allowed := case v_kind
    when 'NEW' then array['type', 'name', 'price', 'price_text', 'adr', 'secured', 'facilities', 'capacity', 'comment']
    else array['price', 'price_text', 'adr', 'closed', 'comment']
  end;

  for v_key, v_value in select e.key, e.value from jsonb_each(v_payload) e loop
    if not v_key = any (v_allowed) then
      raise exception 'bad payload key' using errcode = '22023';
    end if;

    if v_key in ('name', 'price_text', 'comment') then
      if jsonb_typeof(v_value) <> 'null' then
        v_max := case v_key when 'name' then 120 when 'price_text' then 200 else 1000 end;
        if jsonb_typeof(v_value) <> 'string'
           or char_length(v_value #>> '{}') not between 1 and v_max
           or (v_value #>> '{}') ~ '[\u0001-\u001f\u007f]' then
          raise exception 'bad payload text' using errcode = '22023';
        end if;
      end if;
    elsif v_key in ('secured', 'closed') then
      if jsonb_typeof(v_value) <> 'boolean' then
        raise exception 'bad payload flag' using errcode = '22023';
      end if;
    elsif v_key = 'type' then
      if jsonb_typeof(v_value) <> 'string'
         or (v_value #>> '{}') not in ('PARKING', 'FUEL', 'GAS', 'CHARGING', 'SHOWER', 'SERVICE') then
        raise exception 'bad payload type' using errcode = '22023';
      end if;
    elsif v_key = 'price' then
      if jsonb_typeof(v_value) <> 'string' or (v_value #>> '{}') not in ('PAID', 'FREE', 'UNKNOWN') then
        raise exception 'bad payload price' using errcode = '22023';
      end if;
    elsif v_key = 'adr' then
      if jsonb_typeof(v_value) <> 'string' or (v_value #>> '{}') not in ('ALLOWED', 'NOT_ALLOWED', 'UNKNOWN') then
        raise exception 'bad payload adr' using errcode = '22023';
      end if;
    elsif v_key = 'facilities' then
      if jsonb_typeof(v_value) <> 'array'
         or jsonb_array_length(v_value) > 5
         or exists (
              select 1 from jsonb_array_elements(v_value) f
              where jsonb_typeof(f) <> 'string'
                 or (f #>> '{}') not in ('TOILET', 'SHOWER', 'RESTAURANT', 'SHOP', 'WIFI')
            )
         or (select count(distinct f) from jsonb_array_elements(v_value) f) <> jsonb_array_length(v_value) then
        raise exception 'bad payload facilities' using errcode = '22023';
      end if;
    elsif v_key = 'capacity' then
      if jsonb_typeof(v_value) <> 'null'
         and (jsonb_typeof(v_value) <> 'number' or (v_value #>> '{}') !~ '^[1-9][0-9]{0,3}$') then
        raise exception 'bad payload capacity' using errcode = '22023';
      end if;
    end if;
  end loop;

  /* Исправление без единого изменения — как correctionIsEmpty в приложении. */
  if v_kind = 'CORRECTION'
     and coalesce(v_payload ->> 'price', 'UNKNOWN') = 'UNKNOWN'
     and coalesce(v_payload ->> 'adr', 'UNKNOWN') = 'UNKNOWN'
     and v_payload ->> 'price_text' is null
     and v_payload ->> 'comment' is null
     and coalesce((v_payload ->> 'closed')::boolean, false) = false then
    raise exception 'empty correction' using errcode = '22023';
  end if;

  /* Не больше 20 предложений за сутки. */
  if (
    select count(*) from public.driver_place_suggestions s
    where s.driver_id = v_driver and s.created_at > now() - interval '1 day'
  ) >= 20 then
    raise exception 'rate limit' using errcode = 'P0001', hint = 'RATE_LIMIT';
  end if;

  if v_kind = 'CORRECTION' then
    if p_place_id is null or char_length(p_place_id) > 80 then
      raise exception 'no such place' using errcode = '22023';
    end if;
    select p.lat, p.lon into v_lat, v_lon from public.driver_places p where p.id = p_place_id;
    if not found then
      raise exception 'no such place' using errcode = '22023';
    end if;
  elsif v_lat is null or v_lon is null or v_lat not between 34 and 72 or v_lon not between -11 and 34 then
    /* NaN и бесконечность в between не попадают. */
    raise exception 'bad point' using errcode = '22023';
  end if;

  select d.company_id into v_company from public.drivers d where d.id = v_driver;

  insert into public.driver_place_suggestions (kind, place_id, driver_id, company_id, lat, lon, payload, photo_path)
  values (
    v_kind,
    case when v_kind = 'CORRECTION' then p_place_id end,
    v_driver,
    v_company,
    v_lat,
    v_lon,
    v_payload,
    p_photo_path
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.driver_place_suggest(text, jsonb, text, double precision, double precision, text) from public, anon;
grant execute on function public.driver_place_suggest(text, jsonb, text, double precision, double precision, text) to authenticated;
