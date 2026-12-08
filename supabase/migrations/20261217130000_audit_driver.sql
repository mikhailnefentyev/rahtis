-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · прогон 08.12.2026: приложение водителя, push, помощник
-- (docs/audit-2026-12/ПРОГОН-08-12.md, D1–D7)
--
--   D1  смена водителя машины (assign_vehicle_driver) и архив водителя
--       (archive_driver) передают открытые рейсы машины (AWAIT_DRIVER,
--       IN_PROGRESS) новому водителю — или оставляют без водителя, —
--       и новый водитель получает уведомление «order.assigned», прежний —
--       «order.released»;
--   D2  архив водителя и смена его входа (claim_driver_invite с другим
--       пользователем) стирают подписки push: прежний телефон больше
--       ничего не получает. app.notify_driver молчит для водителя не в
--       статусе ACTIVE;
--   D3  демо-вход магазинов: попытки по номеру демо-водителя (только
--       тестовая компания с многоразовым кодом) не считаются ограничителем;
--       оценки площадок и время на площадке не берут тестовые рейсы;
--   D4  новый вопрос помощнику не перебивает пропуск прежнего, пока тот
--       ждёт ответа (driver_assistant_ask → {"error": "pending"});
--   D5  решение владельца: номер водителя уникален в пределах компании, а
--       не всей платформы. Вход по номеру и коду решает приглашение (оно
--       одного водителя одной компании); совпадение кода у одного номера в
--       двух компаниях исключено при выдаче, а если всё же найдено два
--       приглашения — вход отказывает, а не выбирает компанию за человека;
--   D7  «сейчас» помощника и дата расхода водителя — по поясу компании
--       водителя (как v_zone в 20261125130000_driver_fixes), а не по
--       Хельсинки.
--
-- Каждая функция пересоздана из своего последнего определения (указано
-- над ней); права и search_path прежние.
-- ═══════════════════════════════════════════════════════════════════


-- ── D2. Уведомления — только действующему водителю ─────────────────

/* Последнее определение — 20260921130000_direct_dispatch. */
create or replace function app.notify_driver(
  p_driver_id uuid,
  p_code text,
  p_params jsonb,
  p_order_id uuid
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.driver_notifications (driver_id, code, params, order_id)
  select p_driver_id, p_code, coalesce(p_params, '{}'::jsonb), p_order_id
  where p_driver_id is not null
    /* Архивный водитель — чужой человек для компании: ни строки во входящих, ни push. */
    and exists (select 1 from public.drivers d where d.id = p_driver_id and d.status = 'ACTIVE');
$$;

revoke all on function app.notify_driver(uuid, text, jsonb, uuid) from public, anon, authenticated;


/* Стереть подписки push водителя: веб и приложение из магазинов. */
create or replace function app.drop_driver_push(p_driver_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.driver_push_subscriptions where driver_id = p_driver_id;
  delete from public.driver_native_push_tokens where driver_id = p_driver_id;
$$;

revoke all on function app.drop_driver_push(uuid) from public, anon, authenticated;


-- ── D1. Рейсы машины переходят к её новому водителю ────────────────

/*
 * Открытые рейсы машины, которые вёл p_from (или без водителя), переходят
 * к p_to; p_to = NULL — рейс остаётся без водителя до решения перевозчика.
 * Рейсы, где перевозчик сам поставил другого водителя (change_trip_assignment),
 * не трогаются. Только рейсы компании машины.
 */
create or replace function app.handover_vehicle_orders(p_vehicle_id uuid, p_from uuid, p_to uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_vehicle public.vehicles;
  v_order record;
begin
  if p_vehicle_id is null then
    return;
  end if;

  select * into v_vehicle from public.vehicles where id = p_vehicle_id;
  if v_vehicle.id is null then
    return;
  end if;

  for v_order in
    select o.id, o.ref, o.assigned_driver_id
    from public.orders o
    where o.assigned_vehicle_id = p_vehicle_id
      and o.assigned_company_id = v_vehicle.company_id
      and o.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
      and (o.assigned_driver_id is null or o.assigned_driver_id is not distinct from p_from)
      and o.assigned_driver_id is distinct from p_to
    for update of o
  loop
    /* Пересадка водителя — не «маршрут или цена изменены»: app.on_amendment заказчику не пишет. */
    perform set_config('app.silent_handover', 'on', true);
    update public.orders set assigned_driver_id = p_to where id = v_order.id;

    perform app.notify_driver(v_order.assigned_driver_id, 'order.released',
      jsonb_build_object('ref', v_order.ref), v_order.id);
    perform app.notify_driver(p_to, 'order.assigned',
      jsonb_build_object('ref', v_order.ref, 'plate', coalesce(v_vehicle.plate, '')), v_order.id);
  end loop;
end;
$$;

revoke all on function app.handover_vehicle_orders(uuid, uuid, uuid) from public, anon, authenticated;


/* Последнее определение — 20260921120000_drivers; добавлена передача рейсов (D1). */
create or replace function public.assign_vehicle_driver(p_vehicle_id uuid, p_driver_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company_id uuid := (select app.current_company_id());
  v_vehicle public.vehicles;
  v_driver public.drivers;
  v_previous_vehicle uuid;
  v_outgoing uuid;
  v_now timestamptz := now();
begin
  if (select app.current_party_role()) is distinct from 'CARRIER' then
    raise exception 'Назначать водителей может только перевозчик.' using errcode = '42501';
  end if;

  select * into v_vehicle from public.vehicles where id = p_vehicle_id for update;

  if v_vehicle.id is null or v_vehicle.company_id is distinct from v_company_id then
    raise exception 'Машина не найдена в вашем автопарке.' using errcode = '42501';
  end if;

  if p_driver_id is not null then
    select * into v_driver from public.drivers where id = p_driver_id for update;

    if v_driver.id is null or v_driver.company_id is distinct from v_company_id then
      raise exception 'Водитель не найден в вашей компании.' using errcode = '42501';
    end if;

    if v_driver.status <> 'ACTIVE' then
      raise exception 'Водитель в архиве.' using errcode = '55000';
    end if;

    /* Уже на этой машине — делать нечего. */
    if app.vehicle_driver_at(p_vehicle_id, v_now) = p_driver_id then
      return;
    end if;
  end if;

  /* Кто сидел на машине до этой минуты: его рейсы машины переходят новому. */
  v_outgoing := app.vehicle_driver_at(p_vehicle_id, v_now);

  /* Машина освобождается от прежнего водителя. */
  update public.vehicle_drivers
  set during = tstzrange(lower(during), v_now)
  where vehicle_id = p_vehicle_id and upper_inf(during);

  if p_driver_id is not null then
    /* Водитель уходит с прежней машины, если был на ней. */
    update public.vehicle_drivers
    set during = tstzrange(lower(during), v_now)
    where driver_id = p_driver_id and upper_inf(during)
    returning vehicle_id into v_previous_vehicle;

    insert into public.vehicle_drivers (vehicle_id, driver_id, during, assigned_by)
    values (p_vehicle_id, p_driver_id, tstzrange(v_now, null), (select auth.uid()));
  end if;

  perform app.sync_vehicle_driver(p_vehicle_id);

  if v_previous_vehicle is not null and v_previous_vehicle <> p_vehicle_id then
    perform app.sync_vehicle_driver(v_previous_vehicle);
  end if;

  /*
   * Открытые рейсы (аудит 08.12.2026, D1): прежде рейс оставался у
   * прежнего водителя — новый его не видел, а прежний продолжал отмечать.
   */
  perform app.handover_vehicle_orders(p_vehicle_id, v_outgoing, p_driver_id);

  /* Пересаженный водитель оставил прежнюю машину без водителя — её рейсы ждут решения перевозчика. */
  if v_previous_vehicle is not null and v_previous_vehicle <> p_vehicle_id then
    perform app.handover_vehicle_orders(v_previous_vehicle, p_driver_id, null);
  end if;
end;
$$;

comment on function public.assign_vehicle_driver(uuid, uuid) is
  'Ставит водителя на машину с этой минуты (NULL — снять). Пересадка с другой машины — тем же вызовом. Открытые рейсы машины переходят новому водителю.';

revoke all on function public.assign_vehicle_driver(uuid, uuid) from public, anon;
grant execute on function public.assign_vehicle_driver(uuid, uuid) to authenticated;


/* Последнее определение — 20260921120000_drivers; рейсы (D1) и подписки push (D2). */
create or replace function public.archive_driver(p_driver_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_vehicle_id uuid;
  v_now timestamptz := now();
begin
  select * into v_driver from public.drivers where id = p_driver_id for update;

  if v_driver.id is null or v_driver.company_id is distinct from (select app.current_company_id()) then
    raise exception 'Водитель не найден в вашей компании.' using errcode = '42501';
  end if;

  if v_driver.status = 'ARCHIVED' then
    return;
  end if;

  update public.vehicle_drivers
  set during = tstzrange(lower(during), v_now)
  where driver_id = p_driver_id and upper_inf(during)
  returning vehicle_id into v_vehicle_id;

  update public.drivers
  set status = 'ARCHIVED',
      archived_at = v_now,
      auth_user_id = null
  where id = p_driver_id;

  if v_vehicle_id is not null then
    perform app.sync_vehicle_driver(v_vehicle_id);
  end if;

  /*
   * Открытые рейсы ушедшего водителя (D1) остаются без водителя — и на
   * его машине, и те, куда перевозчик ставил его отдельно. Перевозчик
   * назначит нового; уведомлять архивного незачем.
   */
  update public.orders
  set assigned_driver_id = null
  where assigned_driver_id = p_driver_id
    and assigned_company_id = v_driver.company_id
    and status in ('AWAIT_DRIVER', 'IN_PROGRESS');

  /* Телефон уволенного больше не получает push (D2). */
  perform app.drop_driver_push(p_driver_id);
end;
$$;

revoke all on function public.archive_driver(uuid) from public, anon;
grant execute on function public.archive_driver(uuid) to authenticated;


-- ── D2, D3. Приглашение: смена входа гасит push прежнего телефона ──

/*
 * Последнее определение — 20261215120000_app_review_demo. Добавлено:
 * вход сменился на другого пользователя — подписки push прежнего
 * телефона стираются (D2). Тот же пользователь (многоразовый вход
 * демо-водителя, D3) подписки не теряет.
 */
create or replace function public.claim_driver_invite(p_invite_id uuid, p_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite public.driver_invites;
  v_reusable boolean;
  v_previous uuid;
begin
  select * into v_invite from public.driver_invites where id = p_invite_id for update;

  if v_invite.id is null or v_invite.used_at is not null or v_invite.expires_at <= now() then
    raise exception 'Приглашение недействительно.' using errcode = 'P0002';
  end if;

  v_reusable := v_invite.reusable and exists (
    select 1 from public.drivers d join public.companies c on c.id = d.company_id
    where d.id = v_invite.driver_id and c.is_test
  );

  if not v_reusable then
    update public.driver_invites set used_at = now() where id = v_invite.id;
  end if;

  select auth_user_id into v_previous from public.drivers where id = v_invite.driver_id for update;

  update public.drivers
  set auth_user_id = p_user_id
  where id = v_invite.driver_id and status = 'ACTIVE';

  if not found then
    raise exception 'Водитель в архиве.' using errcode = '55000';
  end if;

  if v_previous is distinct from p_user_id then
    perform app.drop_driver_push(v_invite.driver_id);
  end if;

  return v_invite.driver_id;
end;
$$;

revoke all on function public.claim_driver_invite(uuid, uuid) from public, anon, authenticated;
grant execute on function public.claim_driver_invite(uuid, uuid) to service_role;


/*
 * Последнее определение — 20260922120000_driver_app. «Отвязать телефон»
 * (потерян, украден) гасит и push на нём — тем же правилом, что смена входа (D2).
 */
create or replace function public.detach_driver_login(p_driver_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  if not app.owns_driver(p_driver_id) then
    raise exception 'Водитель не найден в вашей компании.' using errcode = '42501';
  end if;

  select auth_user_id into v_user from public.drivers where id = p_driver_id for update;
  update public.drivers set auth_user_id = null where id = p_driver_id;

  perform app.drop_driver_push(p_driver_id);

  return v_user;
end;
$$;

revoke all on function public.detach_driver_login(uuid) from public, anon;
grant execute on function public.detach_driver_login(uuid) to authenticated;


-- ── D5. Номер водителя уникален в пределах компании ────────────────

/*
 * Решение владельца 08.12.2026. Прежде номер был уникален среди
 * действующих водителей всей платформы: перевозчик мог «занять» номер
 * чужого водителя, а водитель, работающий на двух перевозчиков (или
 * ушедший, пока старый перевозчик не убрал его в архив), не заводился во
 * второй компании.
 *
 * Вход приложения от этого не смешивает компании: приглашение — это
 * строка одного водителя одной компании, и сессия получает ровно его
 * (drivers.auth_user_id уникален, app.current_driver_id ищет по нему).
 * У человека с одним номером в двух компаниях — два входа, по одному на
 * компанию.
 */
drop index if exists public.drivers_phone_active_key;

create unique index drivers_phone_active_key
  on public.drivers (company_id, app.phone_digits(phone))
  where status = 'ACTIVE';

comment on table public.drivers is
  'Водитель перевозчика. Телефон уникален среди действующих водителей компании (с 08.12.2026 — не всей платформы).';


/*
 * Последнее определение — 20260922140000_driver_invite_code. Добавлено:
 * код не совпадает с живым кодом того же номера в другой компании (D5) —
 * иначе «номер + код» указывал бы на два приглашения.
 */
create or replace function public.create_driver_invite(p_driver_id uuid)
returns table (token text, code text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_code text;
  v_phone text;
  v_try integer := 0;
begin
  if (select app.current_party_role()) is distinct from 'CARRIER'
     or not app.owns_driver(p_driver_id) then
    raise exception 'Водитель не найден в вашей компании.' using errcode = '42501';
  end if;

  select phone into v_phone from public.drivers where id = p_driver_id and status = 'ACTIVE';
  if v_phone is null then
    raise exception 'Водитель в архиве.' using errcode = '55000';
  end if;

  update public.driver_invites
  set expires_at = least(expires_at, now())
  where driver_id = p_driver_id and used_at is null and expires_at > now();

  loop
    /* gen_random_uuid — криптостойкий источник; из него шесть цифр. */
    v_code := lpad(
      (abs(('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::int) % 1000000)::text,
      6, '0'
    );
    v_try := v_try + 1;
    exit when v_try >= 20 or not exists (
      select 1 from public.driver_invites i
      where i.code_hash = app.invite_code_hash(v_phone, v_code)
        and i.used_at is null
        and i.expires_at > now()
    );
  end loop;

  insert into public.driver_invites (driver_id, token_hash, code_hash, expires_at, created_by)
  values (
    p_driver_id,
    app.token_hash(v_token),
    app.invite_code_hash(v_phone, v_code),
    now() + interval '24 hours',
    (select auth.uid())
  );

  return query select v_token, v_code;
end;
$$;

revoke all on function public.create_driver_invite(uuid) from public, anon;
grant execute on function public.create_driver_invite(uuid) to authenticated;


/*
 * Последнее определение — 20260922140000_driver_invite_code. Добавлено:
 *   · D5: по номеру и коду найдено больше одного приглашения (один номер
 *     в двух компаниях и одинаковый код) — вход не выбирает компанию
 *     сам, а отказывает: пусть перевозчик выдаст новый код;
 *   · D3: номер демо-водителя магазинов приложений (только тестовые
 *     компании и живой многоразовый код) ограничитель попыток не считает:
 *     проверяющих несколько, и пять попыток на всех запирали вход на
 *     четверть часа. Если тот же номер есть у водителя настоящей
 *     компании — ограничитель действует как прежде.
 */
create or replace function public.driver_invite_lookup(
  p_token text default null,
  p_phone text default null,
  p_code text default null
)
returns table (invite_id uuid, driver_id uuid, full_name text, company_name text, auth_user_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_demo boolean := false;
begin
  if p_token is null then
    if app.phone_digits(p_phone) is null or btrim(coalesce(p_code, '')) !~ '^\d{6}$' then
      return;
    end if;

    v_demo := exists (
      select 1
      from public.drivers d
      join public.companies c on c.id = d.company_id and c.is_test
      join public.driver_invites i on i.driver_id = d.id
      where d.status = 'ACTIVE'
        and app.phone_digits(d.phone) = app.phone_digits(p_phone)
        and i.reusable and i.used_at is null and i.expires_at > now()
    ) and not exists (
      select 1
      from public.drivers d
      join public.companies c on c.id = d.company_id and not c.is_test
      where d.status = 'ACTIVE'
        and app.phone_digits(d.phone) = app.phone_digits(p_phone)
    );

    if not v_demo
       and not app.throttle_hit(app.token_hash('driver-code:' || app.phone_digits(p_phone)), 5, interval '15 minutes') then
      raise exception 'Слишком много попыток.' using errcode = '54000';
    end if;
  end if;

  return query
  with hits as (
    select i.id as h_invite, d.id as h_driver, d.full_name as h_name, c.name as h_company, d.auth_user_id as h_user
    from public.driver_invites i
    join public.drivers d on d.id = i.driver_id and d.status = 'ACTIVE'
    join public.companies c on c.id = d.company_id
    where i.used_at is null
      and i.expires_at > now()
      and (
        (p_token is not null and i.token_hash = app.token_hash(p_token))
        or (p_token is null and i.code_hash = app.invite_code_hash(p_phone, p_code)
            and app.phone_digits(d.phone) = app.phone_digits(p_phone))
      )
    limit 2
  )
  select h.h_invite, h.h_driver, h.h_name, h.h_company, h.h_user
  from hits h
  where (select count(*) from hits) = 1;
end;
$$;

revoke all on function public.driver_invite_lookup(text, text, text) from public, anon, authenticated;
grant execute on function public.driver_invite_lookup(text, text, text) to service_role;


-- ── D3. Тестовые рейсы — не в оценках площадок ─────────────────────

/*
 * Последнее определение — 20261214140000_place_ratings. Сводка места и
 * обычное время на площадке не берут оценки водителей тестовых компаний
 * и визиты тестовых рейсов (app.order_is_test): демо-проверяющий магазина
 * ставил «1 звезду» настоящему складу, и её видели все водители.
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
        join public.companies rc on rc.id = pr.company_id and not rc.is_test
        where pr.place_key = key.k
      ) r on true
      left join lateral (
        select
          count(*)::integer as n,
          round(percentile_cont(0.5) within group (
            order by extract(epoch from v.completed_at - v.arrived_at) / 60
          )::numeric) as median_min
        from public.order_stops v
        join public.orders vo on vo.id = v.order_id
        where app.place_key(v.lat, v.lon, v.address, v.city) = key.k
          and v.arrived_at is not null
          and v.completed_at > v.arrived_at + interval '1 minute'
          and v.completed_at < v.arrived_at + interval '24 hours'
          and v.completed_at > now() - interval '180 days'
          and not app.order_is_test(vo.shipper_company_id, vo.assigned_company_id)
      ) w on true
      where s.id = any (p_stops) and key.k is not null
    ) x
  ), '{}'::jsonb);
end;
$$;

revoke all on function public.driver_place_info(uuid[]) from public, anon;
grant execute on function public.driver_place_info(uuid[]) to authenticated;


-- ── D4. Вопрос помощнику не перебивает ждущий ответа ───────────────

/*
 * Последнее определение — 20261214130000_driver_assistant. Добавлено:
 * тред ждёт ответа (pending_since моложе двух минут — то же окно, что
 * «pending» в driver_assistant_state) — новый вопрос не записывается и в
 * счёт дня не идёт: {"error": "pending"}. Иначе новый пропуск
 * (prepareDispatch) перебивал прежний, и ответ на первый вопрос не
 * принимался маршрутом /api/agent/reply.
 */
create or replace function public.driver_assistant_ask(p_text text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_text text := left(btrim(coalesce(p_text, '')), 1000);
  v_conversation uuid;
  v_pending timestamptz;
  v_used integer;
  v_message public.messages;
begin
  select * into v_driver from public.drivers where id = (select app.current_driver_id());
  if v_driver.id is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;
  if char_length(v_text) < 1 then
    raise exception 'Пустой вопрос.' using errcode = '22023';
  end if;

  /* Два вопроса разом не обгонят лимит: счёт под блокировкой строки водителя. */
  perform 1 from public.drivers where id = v_driver.id for update;
  v_used := app.driver_assistant_used(v_driver.id);
  if v_used >= 30 then
    return jsonb_build_object('error', 'limit', 'left', 0);
  end if;

  select id, pending_since into v_conversation, v_pending from public.conversations where driver_id = v_driver.id;
  if v_pending is not null and v_pending > now() - interval '2 minutes' then
    return jsonb_build_object('error', 'pending', 'left', 30 - v_used);
  end if;

  if v_conversation is null then
    insert into public.conversations (company_id, audience, driver_id, created_by)
    values (v_driver.company_id, 'DRIVER', v_driver.id, (select auth.uid()))
    returning id into v_conversation;
  end if;

  insert into public.messages (conversation_id, sender, sender_user_id, body)
  values (v_conversation, 'USER', (select auth.uid()), v_text)
  returning * into v_message;

  update public.conversations set last_message_at = now() where id = v_conversation;

  return jsonb_build_object(
    'conversation_id', v_conversation,
    'message_id', v_message.id,
    'created_at', v_message.created_at,
    'left', 30 - v_used - 1
  );
end;
$$;

revoke all on function public.driver_assistant_ask(text) from public, anon;
grant execute on function public.driver_assistant_ask(text) to authenticated;


-- ── D7. Пояс компании водителя ─────────────────────────────────────

/* Пояс компании водителя — как v_zone в 20261125130000_driver_fixes (driver_earnings). */
create or replace function app.driver_zone(p_driver_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select app.stop_timezone(c.country::text)
    from public.drivers d
    join public.companies c on c.id = d.company_id
    where d.id = p_driver_id
  ), 'Europe/Helsinki');
$$;

revoke all on function app.driver_zone(uuid) from public, anon, authenticated;


/* Последнее определение — 20261214130000_driver_assistant; «now» — по поясу компании (D7). */
create or replace function public.agent_driver_day(p_conversation_id uuid, p_token uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_conversation public.conversations;
  v_driver public.drivers;
  v_shift public.driver_shifts;
  v_plate text;
  v_zone text;
begin
  select * into v_conversation from public.conversations where id = p_conversation_id;
  if v_conversation.id is null or v_conversation.driver_id is null then
    raise exception 'Тред не найден.' using errcode = 'P0002';
  end if;
  if v_conversation.dispatch_token is null or p_token is null or v_conversation.dispatch_token <> p_token then
    raise exception 'Пропуск треда недействителен.' using errcode = '42501';
  end if;

  select * into v_driver from public.drivers where id = v_conversation.driver_id;
  v_zone := app.driver_zone(v_driver.id);

  select v.plate into v_plate
  from public.vehicle_drivers vd
  join public.vehicles v on v.id = vd.vehicle_id
  where vd.driver_id = v_driver.id and upper_inf(vd.during)
  limit 1;

  select * into v_shift
  from public.driver_shifts
  where driver_id = v_driver.id and ended_at is null
  order by started_at desc
  limit 1;

  return jsonb_build_object(
    'now', to_char(now() at time zone v_zone, 'YYYY-MM-DD HH24:MI') || ' ' || v_zone,
    'driver', v_driver.full_name,
    'vehicle_plate', v_plate,
    'shift', case when v_shift.id is null then null else jsonb_build_object(
      'started_at', v_shift.started_at,
      'minutes_since_start', floor(extract(epoch from now() - v_shift.started_at) / 60),
      'break_minutes_taken', coalesce((
        select floor(sum(extract(epoch from coalesce(b.ended_at, now()) - b.started_at)) / 60)
        from public.driver_breaks b where b.shift_id = v_shift.id
      ), 0),
      'on_break_since', (select b.started_at from public.driver_breaks b where b.shift_id = v_shift.id and b.ended_at is null limit 1),
      'last_break_ended_at', (select max(b.ended_at) from public.driver_breaks b where b.shift_id = v_shift.id)
    ) end,
    'trips', coalesce((
      select jsonb_agg(jsonb_build_object(
        'ref', o.ref,
        'status', o.status,
        'trailer_plate', o.trailer_plate,
        'deadline_at', o.deadline_at,
        'comment', o.comment,
        'stops', (
          select jsonb_agg(jsonb_build_object(
            'n', s.sequence + 1,
            'role', s.role,
            'place', coalesce(s.place_name, s.company_name),
            'address', s.address,
            'city', s.city,
            'country', s.country,
            'date', s.scheduled_date,
            'time', s.scheduled_time,
            'eta_at', s.eta_at,
            'contact', nullif(concat_ws(' ', s.contact_name, s.contact_phone), ''),
            'reference', s.external_ref,
            'weight_kg', s.cargo_weight_kg,
            'note', s.note,
            'arrived_at', s.arrived_at,
            'completed_at', s.completed_at
          ) order by s.sequence)
          from public.order_stops s where s.order_id = o.id
        ),
        'cmr_photographed', exists (select 1 from public.order_documents d where d.order_id = o.id and d.kind = 'CMR')
      ) order by (o.status = 'IN_PROGRESS') desc, o.deadline_at nulls last)
      from public.orders o
      where o.assigned_driver_id = v_driver.id
        and o.closed_at is null
        and o.status in ('REQUESTED', 'AWAIT_DRIVER', 'IN_PROGRESS')
    ), '[]'::jsonb),
    'certificates', coalesce((
      select jsonb_agg(jsonb_build_object('type', c.type, 'expires_at', c.expires_at) order by c.expires_at)
      from public.driver_certificates c where c.driver_id = v_driver.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.agent_driver_day(uuid, uuid) from public, anon, authenticated;
grant execute on function public.agent_driver_day(uuid, uuid) to service_role;


/*
 * Последнее определение — 20261214100000_driver_expenses. Дата чека и
 * день расхода в доходности машины — по поясу компании водителя (D7):
 * у польского перевозчика стоянка, внесённая в 23:30 по Варшаве, уходила
 * в следующий день по Хельсинки.
 */
create or replace function public.driver_expense_add(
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
  v_vehicle uuid;
  v_at timestamptz := coalesce(app.client_time(p_at), clock_timestamp());
  v_zone text;
  v_category text;
  v_amount bigint;
  v_vat bigint;
  v_currency text;
  v_country text;
  v_vendor text;
  v_note text;
  v_paid_by text;
  v_date date;
  v_receipt text := nullif(p_data ->> 'receipt_path', '');
  v_id uuid;
  v_cost uuid;
begin
  select * into v_driver from public.drivers where id = (select app.current_driver_id());
  if v_driver.id is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  if app.driver_event_seen(p_event_id, 'EXPENSE', p_at) then
    return;
  end if;

  v_zone := app.driver_zone(v_driver.id);

  v_category := upper(coalesce(p_data ->> 'category', ''));
  if v_category not in ('PARKING', 'TOLLS', 'FERRY', 'WASH', 'FINE', 'OTHER') then
    raise exception 'Неизвестный вид расхода.' using errcode = '22023';
  end if;

  v_amount := round(nullif(p_data ->> 'amount', '')::numeric * 100)::bigint;
  if v_amount is null or v_amount not between 1 and 1000000000 then
    raise exception 'Сумма не указана.' using errcode = '22023';
  end if;
  v_vat := round(nullif(p_data ->> 'vat', '')::numeric * 100)::bigint;
  if v_vat is not null and (v_vat < 0 or v_vat > v_amount) then
    v_vat := null;
  end if;

  /* Валюта чека — из списка валют платформы; не наша — валюта компании. */
  v_currency := upper(coalesce(p_data ->> 'currency', ''));
  if not exists (select 1 from unnest(enum_range(null::public.currency_code)) c where c::text = v_currency) then
    v_currency := app.company_currency(v_driver.company_id);
  end if;

  v_country := upper(nullif(btrim(coalesce(p_data ->> 'country', '')), ''));
  if v_country !~ '^[A-Z]{2}$' then
    v_country := null;
  end if;
  v_vendor := nullif(left(btrim(coalesce(p_data ->> 'vendor', '')), 120), '');
  v_note := nullif(left(btrim(coalesce(p_data ->> 'note', '')), 300), '');
  v_paid_by := case when p_data ->> 'paid_by' = 'DRIVER' then 'DRIVER' else 'COMPANY' end;

  /*
   * Дата чека: водитель вносит вчерашнюю стоянку сегодня. Не позже
   * сегодняшнего дня и не старше 60 дней; день другой — полдень того дня.
   * Сутки — по поясу компании водителя.
   */
  if (p_data ->> 'date') ~ '^\d{4}-\d{2}-\d{2}$' then
    v_date := (p_data ->> 'date')::date;
    if v_date between (now() at time zone v_zone)::date - 60 and (now() at time zone v_zone)::date
       and v_date <> (v_at at time zone v_zone)::date then
      v_at := (v_date + time '12:00') at time zone v_zone;
    end if;
  end if;

  /* Чек — только из папки своей компании: путь собирает сервер, но верить ему на слово незачем. */
  if v_receipt is not null
     and v_receipt !~ ('^' || v_driver.company_id::text || '/expenses/[0-9a-f-]{36}\.(jpg|png|webp)$') then
    v_receipt := null;
  end if;

  select vehicle_id into v_vehicle from public.vehicle_drivers
  where driver_id = v_driver.id and upper_inf(during)
  limit 1;

  insert into public.driver_expenses (
    company_id, driver_id, vehicle_id, spent_at, category, amount_cents, vat_cents, currency,
    country, vendor, note, receipt_path, paid_by, event_id)
  values (
    v_driver.company_id, v_driver.id, v_vehicle, v_at, v_category, v_amount, v_vat,
    v_currency::public.currency_code, v_country, v_vendor, v_note, v_receipt, v_paid_by, p_event_id)
  returning id into v_id;

  /* Копия без НДС — в доходность машины. */
  if v_vehicle is not null and coalesce(app.own_orders_allowed(v_driver.company_id), false) then
    insert into public.vehicle_costs (company_id, vehicle_id, spent_on, category, amount_cents, currency, note, supplier, created_by)
    values (
      v_driver.company_id, v_vehicle, (v_at at time zone v_zone)::date,
      case when v_category = 'FERRY' then 'OTHER' else v_category end,
      greatest(v_amount - coalesce(v_vat, 0), 1),
      v_currency::public.currency_code,
      left(concat_ws(' · ', v_driver.full_name, case when v_category = 'FERRY' then 'FERRY' end, v_note), 200),
      v_vendor,
      auth.uid()
    )
    returning id into v_cost;
    update public.driver_expenses set cost_id = v_cost where id = v_id;
  end if;
end;
$$;

revoke all on function public.driver_expense_add(jsonb, timestamptz, uuid) from public, anon;
grant execute on function public.driver_expense_add(jsonb, timestamptz, uuid) to authenticated;


-- ── D1 (проверка миграций 08.12). Пересадка водителя без письма заказчику ──
/*
 * app.on_amendment из 20261106170000_trust_quick_wins.sql:527 без изменений,
 * кроме первой проверки: строка ASSIGNMENT_CHANGED, которую пишет
 * app.handover_vehicle_orders (флаг app.silent_handover), никому не
 * уведомляется — новый водитель получает своё order.assigned оттуда же.
 */
create or replace function app.on_amendment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  if new.kind::text = 'ASSIGNMENT_CHANGED'
     and coalesce(current_setting('app.silent_handover', true), '') = 'on' then
    return new;
  end if;

  select * into v_order from public.orders where id = new.order_id;
  if v_order.id is null then
    return new;
  end if;

  if v_order.assigned_company_id is not null and new.actor_side is distinct from 'CARRIER' then
    perform app.notify_event(
      v_order.assigned_company_id,
      'ORDER',
      case when new.kind::text = 'PRICE_PROPOSED' then 'order.price_proposed' else 'order.amended' end,
      jsonb_build_object('ref', v_order.ref),
      '/carrier/desk'
    );
  end if;

  if new.actor_side = 'CARRIER' or new.actor_side = 'OPERATOR' then
    perform app.notify_event(
      v_order.shipper_company_id,
      'ORDER',
      case when new.kind::text = 'PRICE_PROPOSED' then 'order.price_proposed' else 'order.amended' end,
      jsonb_build_object('ref', v_order.ref),
      '/shipper/orders'
    );
  end if;

  if new.kind::text in ('STOP_ADDED', 'STOP_CHANGED', 'STOP_REMOVED')
     and v_order.status in ('AWAIT_DRIVER', 'IN_PROGRESS') then
    perform app.notify_driver(
      v_order.assigned_driver_id,
      'order.amended',
      jsonb_build_object('ref', v_order.ref),
      v_order.id
    );
  end if;

  return new;
end;
$$;