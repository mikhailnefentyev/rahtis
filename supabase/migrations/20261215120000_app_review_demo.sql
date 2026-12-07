-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · демо-перевозчик для проверки приложения в App Store и
-- Google Play (07.12.2026, решение владельца)
--
-- Проверяющий магазина должен сам войти в RAHTIS Driver. Водитель входит
-- только по коду приглашения, а код одноразовый и живёт сутки — проверка
-- же идёт несколько дней и может повториться. Поэтому:
--   · у приглашения появляется отметка reusable: такой код не гаснет при
--     входе. Действует ТОЛЬКО у водителя тестовой компании (is_test) —
--     настоящим водителям многоразовый код не дать даже ошибкой;
--   · тестовая компания «RAHTIS Demo Kuljetus Oy» без настоящих данных:
--     клиент, машина, водитель «Demo Driver» (язык приложения английский);
--   · app.app_review_demo_reset() каждую ночь пересоздаёт два демо-рейса:
--     один в пути (Хельсинки → Тампере), один ждёт ответа водителя
--     (Турку → Оулу, завтра). Проверяющий может пройти точки — к
--     следующему дню всё вернётся.
-- Рейсы тестовой компании не попадают в счета и расчёты (is_test).
-- Код входа — в заметках для проверяющего в App Store Connect.
-- ═══════════════════════════════════════════════════════════════════

alter table public.driver_invites add column reusable boolean not null default false;

comment on column public.driver_invites.reusable is
  'Многоразовый код (вход проверяющего магазина приложений). Действует только у водителя тестовой компании.';

/* Последнее определение — 20260922140000_driver_invite_code; добавлен многоразовый код тестовой компании. */
create or replace function public.claim_driver_invite(p_invite_id uuid, p_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite public.driver_invites;
  v_reusable boolean;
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

  update public.drivers
  set auth_user_id = p_user_id
  where id = v_invite.driver_id and status = 'ACTIVE';

  if not found then
    raise exception 'Водитель в архиве.' using errcode = '55000';
  end if;

  return v_invite.driver_id;
end;
$$;


-- ── Демо-компания ──────────────────────────────────────────────────

insert into public.companies (id, kind, name, business_id, contact_email, country, language, status, partnership, is_test)
values ('a9900000-0000-4000-8000-000000000001', 'CARRIER', 'RAHTIS Demo Kuljetus Oy', '9999999-9',
        'admin@rahtis.eu', 'FI', 'en', 'APPROVED', 'SUBSCRIBER', true)
on conflict (id) do nothing;

insert into public.companies (id, kind, name, business_id, contact_email, country, language, status, client_of, is_test)
values ('a9900000-0000-4000-8000-000000000002', 'SHIPPER', 'Demo Customer Oy', '', '', 'FI', 'en', 'APPROVED',
        'a9900000-0000-4000-8000-000000000001', true)
on conflict (id) do nothing;

insert into public.vehicles (id, company_id, plate, axles, make, euro_class, base_city, base_country, languages)
values ('a9900000-0000-4000-8000-000000000003', 'a9900000-0000-4000-8000-000000000001', 'DEMO-101', 3, 'Volvo FH',
        'EURO_6', 'Helsinki', 'FI', array['EN', 'FI'])
on conflict (id) do nothing;

insert into public.drivers (id, company_id, full_name, phone, languages, app_language)
values ('a9900000-0000-4000-8000-000000000004', 'a9900000-0000-4000-8000-000000000001', 'Demo Driver',
        '+358400000001', array['EN'], 'en')
on conflict (id) do nothing;


/* Многоразовый код входа для проверяющего: телефон +358 40 000 0001, код 246810. Только демо-данные. */
insert into public.driver_invites (driver_id, token_hash, code_hash, expires_at, reusable)
select 'a9900000-0000-4000-8000-000000000004',
       app.token_hash(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')),
       app.invite_code_hash('+358400000001', '246810'),
       timestamptz '2099-12-31 00:00:00+00',
       true
where not exists (
  select 1 from public.driver_invites
  where driver_id = 'a9900000-0000-4000-8000-000000000004' and reusable and used_at is null and expires_at > now()
);


-- ── Ночной сброс демо-рейсов ───────────────────────────────────────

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
  v_today date := (now() at time zone 'Europe/Helsinki')::date;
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
     'Warehouse desk', '+358400000002', v_today, '08:00', 14000, 60.2096, 25.1934),
    (v_a, 2, 'DELIVERY', 'ADDRESS', 'Demo Store Tampere', 'Demo Customer Oy', 'Hatanpään valtatie 1', 'Tampere', 'FI',
     'Receiving', '+358400000003', v_today, '14:00', null, 61.4881, 23.7736);

  insert into public.orders (shipper_company_id, order_type, haul_kind, ldm, distance_km, rate_cents, comment, status, contract_party, desk_contract)
  values (c_client, 'ONE_WAY', 'SEMI', 13.6, 615, 125000, 'Demo trip for app review: accept or decline it.', 'DRAFT', 'CARRIER', 'CARRIER')
  returning id into v_b;

  insert into public.order_stops (order_id, sequence, role, place_kind, place_name, company_name, address, city, country,
                                  contact_name, contact_phone, scheduled_date, scheduled_time, cargo_weight_kg, lat, lon)
  values
    (v_b, 1, 'PICKUP', 'PORT', 'Port of Turku', 'Demo Customer Oy', 'Linnankatu 90', 'Turku', 'FI',
     'Gate office', '+358400000004', v_today + 1, '07:00', 20000, 60.4352, 22.2211),
    (v_b, 2, 'DELIVERY', 'ADDRESS', 'Demo Warehouse Oulu', 'Demo Customer Oy', 'Teollisuustie 1', 'Oulu', 'FI',
     'Receiving', '+358400000005', v_today + 1, '18:00', null, 65.0121, 25.4651);

  /*
   * Назначение — теми же полями, что app.own_assign, но без его проверки
   * «машина выходит на рейсы»: та требует лицензию и страховку компании и
   * одобрение машины оператором, а подделывать документы демо-компании
   * незачем. Проверка «тестовые только с тестовыми» здесь соблюдена.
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

  /* Рейс A — уже в пути, как будто водитель принял его утром. */
  update public.orders set status = 'IN_PROGRESS' where id = v_a;
end;
$$;

revoke all on function app.app_review_demo_reset() from public, anon, authenticated;

select app.app_review_demo_reset();

/* 01:30 UTC — ночью по Финляндии, до утренних проверок. */
select cron.schedule('rahtis-app-review-demo', '30 1 * * *', $$ select app.app_review_demo_reset(); $$);
