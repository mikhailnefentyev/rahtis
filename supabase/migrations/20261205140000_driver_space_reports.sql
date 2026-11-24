-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · водитель сообщает свободное место в кузове, 24.11.2026
--
-- «Vapaa tila matkalla» считает место по заказам и вместимости машины
-- (src/lib/capacity/compute.ts). Расчёт слеп там, где груз лежит не так,
-- как записан: укладка, груз вне системы, частичная выгрузка, пломба.
-- Водитель видит кузов своими глазами — после отметки погрузки или
-- выгрузки (или в любой момент рейса) он называет, сколько EUR-паллетомест
-- осталось свободно, и может приложить фото кузова.
--
-- Решения владельца (24.11.2026):
--   · единица — паллетоместо EUR (1,2 × 0,8 м): 0,4 погрузочного метра
--     на место при ширине пола 2,4 м; вместимость в местах выводится из
--     погрузочных метров машины или сцепки (как в compute.ts);
--   · только экспресс, где кузов перевозчика можно делить: VAN, TRUCK,
--     SEMI (не перецеп, не контейнер, не самосвал);
--   · «Sinetöity» — пломба: свободного места нет, догрузить нельзя;
--     «Päälle voi kuormata» — сверху можно ставить лёгкий груз;
--   · видят только свои диспетчеры (кабинет перевозчика). Заказчики —
--     только то, что диспетчер сам опубликует, как и раньше. Водитель
--     ничего не публикует.
--
-- Пишет только функция driver_space_report под сессией водителя; прямой
-- записи у authenticated нет (грантов на insert и update не выдаётся).
-- Фото кладёт сервер служебным ключом в fleet-docs, в папку компании
-- перевозчика: читать его может только эта компания (fleet_docs_read_own).
-- Не в trip-docs: ту папку рейса читает и заказчик, а на фото кузова —
-- чужие грузы.
-- ═══════════════════════════════════════════════════════════════════


-- ── Таблица ────────────────────────────────────────────────────────

create table public.driver_space_reports (
  id uuid primary key default gen_random_uuid(),
  /* Перевозчик рейса на момент сообщения — по нему читают диспетчеры. */
  company_id uuid not null references public.companies (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  /* Точка, после отметки которой спросили; пусто — сообщил сам по ходу рейса. */
  stop_id uuid references public.order_stops (id) on delete set null,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  trailer_id uuid references public.trailers (id) on delete set null,
  driver_id uuid references public.drivers (id) on delete set null,
  free_pallets smallint not null constraint driver_space_reports_free check (free_pallets between 0 and 66),
  /* Вместимость в местах, от которой водитель считал (для сравнения в кабинете); пусто — неизвестна. */
  capacity_pallets smallint constraint driver_space_reports_capacity check (capacity_pallets between 0 and 66),
  sealed boolean not null default false,
  stackable boolean not null default false,
  photo_path text,
  /* Время нажатия на телефоне (app.client_time), а не прихода из очереди. */
  reported_at timestamptz not null,
  received_at timestamptz not null default now(),
  /* Идентификатор действия с телефона: повтор из очереди не удваивает. */
  event_id uuid not null constraint driver_space_reports_event unique,
  constraint driver_space_reports_sealed check (not sealed or free_pallets = 0),
  constraint driver_space_reports_photo check (
    photo_path is null or photo_path ~ ('^' || company_id::text || '/space/[0-9a-f-]{36}\.(jpg|png|webp)$')
  )
);

comment on table public.driver_space_reports is
  'Свободное место в кузове со слов водителя (паллетоместа EUR). Пишет driver_space_report, читают диспетчеры перевозчика. Кабинет: src/lib/capacity.';

create index driver_space_reports_vehicle_idx on public.driver_space_reports (vehicle_id, reported_at desc);
create index driver_space_reports_company_idx on public.driver_space_reports (company_id, reported_at desc);
create index driver_space_reports_order_idx on public.driver_space_reports (order_id);

alter table public.driver_space_reports enable row level security;
revoke all on public.driver_space_reports from anon, authenticated;
/* Только чтение: строки пишет функция ниже. */
grant select on public.driver_space_reports to authenticated;

create policy driver_space_reports_carrier
  on public.driver_space_reports for select to authenticated
  using (company_id = (select app.current_company_id()) and (select app.current_party_role()) = 'CARRIER');

create policy driver_space_reports_admin
  on public.driver_space_reports for select to authenticated
  using ((select app.is_admin()));

/* Новые таблицы mfa_required сами не получают (20261106190000_two_step). */
create policy mfa_required on public.driver_space_reports
  as restrictive for all to authenticated
  using ((select app.mfa_satisfied()))
  with check ((select app.mfa_satisfied()));


-- ── Вместимость рейса в паллетоместах ─────────────────────────────

/*
 * Погрузочные метры машины на рейсе — то же правило, что vehicleCapacity
 * в compute.ts: сцепка из конструктора, иначе тягач — по полуприцепу,
 * машина с прицепом — сумма (неизвестный прицеп добавляет ноль), без
 * прицепа — машина. Места: метры / 0,4, вниз, не больше 66.
 */
create or replace function app.space_capacity_pallets(p_order_id uuid)
returns smallint
language sql
stable
security definer
set search_path = ''
as $$
  select least(floor(x.ldm / 0.4 + 0.000001), 66)::smallint
  from (
    select
      case
        when k.vehicle_id is not null and (k.ldm is not null or k.payload_kg is not null) then k.ldm
        when v.vehicle_class = 'TRACTOR' then t.ldm
        when t.id is not null then v.ldm + coalesce(t.ldm, 0)
        else v.ldm
      end as ldm
    from public.orders o
    join public.vehicles v on v.id = o.assigned_vehicle_id
    left join public.trailers t on t.id = o.assigned_trailer_id
    left join lateral (
      select c.vehicle_id, c.ldm, c.payload_kg
      from public.vehicle_combos c
      where c.vehicle_id = v.id and c.trailer_id is not distinct from o.assigned_trailer_id
      order by c.ldm desc nulls last
      limit 1
    ) k on true
    where o.id = p_order_id
  ) x
  where x.ldm is not null and x.ldm > 0;
$$;

revoke all on function app.space_capacity_pallets(uuid) from public, anon, authenticated;


-- ── Сообщение водителя ─────────────────────────────────────────────

/*
 * Водитель сообщает свободное место на своём идущем рейсе.
 *
 * Пускает только назначенного водителя рейса в работе (IN_PROGRESS) с
 * машиной, и только экспресс VAN / TRUCK / SEMI. Число мест — от 0 до
 * вместимости машины (неизвестна — до 66). Пломба — ноль.
 *
 * Повтор из очереди телефона (тот же p_event_id) ничего не меняет и
 * возвращает прежнюю строку; повтор с p_photo_path только прикладывает
 * фото: сервер сперва записывает сообщение, затем кладёт файл в папку
 * компании, которую называет эта функция, и зовёт её ещё раз (24.11.2026).
 * Так отказ по существу не оставляет файла без строки.
 *
 * Возвращает {id, company_id, free_pallets, capacity_pallets, reported_at, has_photo}.
 */
create or replace function public.driver_space_report(
  p_order_id uuid,
  p_free_pallets integer,
  p_sealed boolean default false,
  p_stackable boolean default false,
  p_stop_id uuid default null,
  p_at timestamptz default null,
  p_event_id uuid default null,
  p_photo_path text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver uuid := (select app.current_driver_id());
  v_order public.orders;
  v_row public.driver_space_reports;
  v_cap smallint;
  v_free integer;
begin
  if v_driver is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;
  if p_event_id is null then
    raise exception 'Нет идентификатора действия.' using errcode = '22023';
  end if;

  /* Повтор: то же действие уже записано. */
  select * into v_row from public.driver_space_reports where event_id = p_event_id;
  if v_row.id is not null then
    if v_row.driver_id is distinct from v_driver then
      raise exception 'Сообщение не ваше.' using errcode = '42501';
    end if;
    if p_photo_path is not null and v_row.photo_path is null then
      if p_photo_path !~ ('^' || v_row.company_id::text || '/space/' || p_event_id::text || '\.(jpg|png|webp)$') then
        raise exception 'Путь фото не тот.' using errcode = '22023';
      end if;
      update public.driver_space_reports set photo_path = p_photo_path where id = v_row.id
      returning * into v_row;
    end if;
    return jsonb_build_object(
      'id', v_row.id, 'company_id', v_row.company_id, 'free_pallets', v_row.free_pallets,
      'capacity_pallets', v_row.capacity_pallets, 'reported_at', v_row.reported_at,
      'has_photo', v_row.photo_path is not null);
  end if;

  select * into v_order from public.orders where id = p_order_id;
  if v_order.id is null or v_order.assigned_driver_id is distinct from v_driver then
    raise exception 'Рейс не ваш.' using errcode = '42501';
  end if;
  if v_order.status <> 'IN_PROGRESS' or v_order.assigned_vehicle_id is null or v_order.assigned_company_id is null then
    raise exception 'Рейс не идёт.' using errcode = '55000';
  end if;
  if v_order.haul_kind not in ('VAN', 'TRUCK', 'SEMI') then
    raise exception 'Место сообщается только для экспресса с кузовом перевозчика.' using errcode = '22023';
  end if;
  if p_stop_id is not null
     and not exists (select 1 from public.order_stops s where s.id = p_stop_id and s.order_id = v_order.id) then
    raise exception 'Точка не этого рейса.' using errcode = '22023';
  end if;
  if p_free_pallets is null or p_free_pallets < 0 then
    raise exception 'Число мест не задано.' using errcode = '22023';
  end if;

  v_cap := app.space_capacity_pallets(v_order.id);
  v_free := case when coalesce(p_sealed, false) then 0 else least(p_free_pallets, coalesce(v_cap, 66)) end;

  /* Фото при первом вызове не берётся: файла ещё нет, путь назовёт эта функция. */
  insert into public.driver_space_reports (
    company_id, order_id, stop_id, vehicle_id, trailer_id, driver_id,
    free_pallets, capacity_pallets, sealed, stackable, reported_at, event_id)
  values (
    v_order.assigned_company_id, v_order.id, p_stop_id, v_order.assigned_vehicle_id, v_order.assigned_trailer_id, v_driver,
    v_free, v_cap, coalesce(p_sealed, false), coalesce(p_stackable, false) and not coalesce(p_sealed, false),
    coalesce(app.client_time(p_at), clock_timestamp()), p_event_id)
  on conflict (event_id) do nothing
  returning * into v_row;

  /* Два одновременных повтора: второй вставки не было — берём первую. */
  if v_row.id is null then
    select * into v_row from public.driver_space_reports where event_id = p_event_id;
    /* Чужая строка с тем же event_id — не отдаём ни её, ни папку её компании (ревью 24.11.2026). */
    if v_row.driver_id is distinct from v_driver then
      raise exception 'Сообщение не ваше.' using errcode = '42501';
    end if;
  end if;

  return jsonb_build_object(
    'id', v_row.id, 'company_id', v_row.company_id, 'free_pallets', v_row.free_pallets,
    'capacity_pallets', v_row.capacity_pallets, 'reported_at', v_row.reported_at,
      'has_photo', v_row.photo_path is not null);
end;
$$;

comment on function public.driver_space_report(uuid, integer, boolean, boolean, uuid, timestamptz, uuid, text) is
  'Водитель: свободное место в кузове (паллетоместа EUR) на своём идущем рейсе VAN/TRUCK/SEMI. Повтор по p_event_id не удваивает; с p_photo_path — прикладывает фото.';

revoke all on function public.driver_space_report(uuid, integer, boolean, boolean, uuid, timestamptz, uuid, text) from public, anon;
grant execute on function public.driver_space_report(uuid, integer, boolean, boolean, uuid, timestamptz, uuid, text) to authenticated;


/*
 * Для листа водителя: вместимость в местах и последнее его сообщение по
 * этой машине на рейсе. Чужой рейс — null.
 */
create or replace function public.driver_space_context(p_order_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'capacity_pallets', app.space_capacity_pallets(o.id),
    'last', (
      select jsonb_build_object(
        'free_pallets', r.free_pallets,
        'sealed', r.sealed,
        'stackable', r.stackable,
        'reported_at', r.reported_at,
        'has_photo', r.photo_path is not null
      )
      from public.driver_space_reports r
      where r.vehicle_id = o.assigned_vehicle_id and r.driver_id = o.assigned_driver_id
        and r.reported_at > now() - interval '12 hours'
      order by r.reported_at desc
      limit 1
    )
  )
  from public.orders o
  where o.id = p_order_id
    and o.assigned_driver_id = (select app.current_driver_id())
    and o.assigned_driver_id is not null;
$$;

revoke all on function public.driver_space_context(uuid) from public, anon;
grant execute on function public.driver_space_context(uuid) to authenticated;


-- ── Расчёт перевозчика: время отметки точки ───────────────────────

/*
 * Сообщение водителя действует до следующей отметки погрузки или выгрузки
 * (или 12 часов) — для этого расчёту нужно время отметки, а не только
 * «пройдена». Тело — из 20261106220000_groupage.sql, добавлено одно поле
 * точки: done_at (24.11.2026).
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
