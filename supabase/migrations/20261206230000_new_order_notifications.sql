-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · новые заказы стола — перевозчикам автоматически (25.11.2026)
--
-- Решение владельца 25.11.2026: когда заказчик выкладывает заказ на стол,
-- каждый перевозчик, который увидит его на столе, узнаёт об этом сам —
-- уведомлением в кабинете и письмом, не открывая стол.
--
-- Что было до этой миграции. Рассылка при публикации существовала
-- (20260909130000 и следующие): триггер писал order.published в кабинет,
-- Next слал по письму на каждый заказ. Но круг получателей
-- (app.dispatch_audience) разошёлся со столом: он брал только перевозчиков
-- из страны забора и проверял стол «напрямую» по старому правилу
-- подписки. Перевозчик из Эстонии не получал ничего о заказе из Финляндии,
-- хотя видел его на столе. И письмо уходило на каждый заказ отдельно.
--
-- Что теперь.
--   1. КОМУ — ровно те, кто видит заказ на столе: условия desk_orders
--      (has_dispatchable_vehicle, has_vehicle_for_haul, same_world,
--      group_sees, desk_contract_allows) плюс то, что стол проверяет
--      входом (перевозчик, ACTIVE, не заморожен). Без компании заказчика,
--      без тех, кто уже откликнулся, и без заказа, где мест (3 отклика)
--      уже нет. Страны забора больше нет.
--   2. Кабинет — по уведомлению на заказ (код order.published, как и
--      раньше; тексты на 12 языках уже есть). Повторов нет: каждая пара
--      «заказ — компания» записывается в board_order_alerts один раз.
--      Окно группы: сначала только машины группы, после окна — остальные
--      (кто уже получил, второй раз не получит).
--   3. Почта — сводкой: не чаще одного письма компании в час, в письме все
--      новые заказы с прошлого письма. Первое письмо уходит сразу после
--      публикации (Next зовёт new_order_digest_take с номером заказа),
--      остальное собирает задание раз в 5 минут.
--   4. Отказ от писем — companies.notify_new_orders_email (по умолчанию
--      включено), на странице «Omat tiedot». Уведомление в кабинете — всегда.
--   5. Kuormavahti не дублируется: заказ, совпавший с подпиской, у которой
--      включены письма, уходит отдельным письмом подписки (как раньше) и в
--      сводку не попадает. Одно письмо об одном заказе.
--
-- Прямые заказы машине и свои рейсы перевозчика на стол не выходят
-- (статус не OPEN) — их это не касается. Отменённый прямой заказ, впервые
-- вышедший на стол, рассылается как новая публикация (как и раньше).
-- Возврат уже опубликованного заказа на стол не рассылается — для него
-- есть order.released.
-- ═══════════════════════════════════════════════════════════════════


-- ── 1. Отказ от писем ──────────────────────────────────────────────

alter table public.companies
  add column notify_new_orders_email boolean not null default true;

comment on column public.companies.notify_new_orders_email is
  'Письма-сводки о новых заказах стола (не чаще раза в час). Уведомление в кабинете приходит всегда (25.11.2026).';

/*
 * Меняет любой участник компании — и владелец, и диспетчер: это настройка
 * почты, а не денег. Строки компаний вставляют только функции базы и
 * служебный ключ (у authenticated права insert на companies нет вовсе),
 * поэтому колоночный грант нужен только на update.
 */
grant update (notify_new_orders_email) on public.companies to authenticated;


-- ── 2. Кому о каком заказе уже сказано ─────────────────────────────

create table public.board_order_alerts (
  order_id uuid not null references public.orders (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  created_at timestamptz not null default now(),
  /* Когда заказ ушёл в письмо — или когда решено письмом его не слать. */
  emailed_at timestamptz,
  /* true — письмом не ушло: отказ от писем, нет адреса, заказ уже не на столе, письмо Kuormavahti. */
  email_skipped boolean not null default false,
  primary key (order_id, company_id)
);

comment on table public.board_order_alerts is
  'Новый заказ стола и перевозчик, которому о нём сказано: одно уведомление в кабинет на пару, очередь писем-сводок (25.11.2026).';

create index board_order_alerts_pending
  on public.board_order_alerts (company_id) where emailed_at is null;
create index board_order_alerts_created on public.board_order_alerts (created_at);

alter table public.board_order_alerts enable row level security;
revoke all on public.board_order_alerts from anon, authenticated;

create policy board_order_alerts_admin
  on public.board_order_alerts for select to authenticated using ((select app.is_admin()));

grant select on public.board_order_alerts to authenticated;
grant select, insert, update, delete on public.board_order_alerts to service_role;


/* Когда компании ушло последнее письмо-сводка: строка блокируется при выдаче, двух писем в час не будет. */
create table public.board_order_mail (
  company_id uuid primary key references public.companies (id) on delete cascade,
  last_sent_at timestamptz not null
);

comment on table public.board_order_mail is
  'Последнее письмо-сводка о новых заказах компании: не чаще раза в час (25.11.2026).';

alter table public.board_order_mail enable row level security;
revoke all on public.board_order_mail from anon, authenticated;
grant select, insert, update, delete on public.board_order_mail to service_role;


/*
 * Уже разосланное старой рассылкой — в журнал, чтобы новая не повторила.
 * Старая слала и уведомление, и письмо на каждый заказ, поэтому строки
 * помечаются как отправленные. Берётся последний месяц: старше заказы со
 * стола давно ушли.
 */
insert into public.board_order_alerts (order_id, company_id, created_at, emailed_at)
select distinct on (o.id, n.company_id) o.id, n.company_id, n.created_at, n.created_at
from public.notifications n
join public.orders o on o.ref = n.params->>'ref'
where n.code = 'order.published'
  and n.created_at > now() - interval '30 days'
order by o.id, n.company_id, n.created_at
on conflict (order_id, company_id) do nothing;


-- ── 3. Кто видит заказ на столе ────────────────────────────────────

/*
 * Тело из 20261001100000 переписано целиком: прежний круг брал страну
 * забора и правило стола «напрямую» до 20261106160000. Теперь условия те
 * же, что у desk_orders (20261001100000 и правки 20261012150000,
 * 20261012160000, 20261028230000) и у Kuormavahti (20261103050000).
 *
 * Что стол проверяет входом, здесь проверяется явно: стол открыт только
 * перевозчику (current_party_role), а заморозка и статус компании закрывают
 * вход. Заказ с откликами остаётся на столе, пока откликов меньше трёх.
 */
create or replace function app.dispatch_audience(p_order_id uuid)
returns setof public.companies
language sql
stable
security definer
set search_path = ''
as $$
  select c.*
  from public.orders o
  join public.companies c
    on c.kind = 'CARRIER'
   and c.status = 'ACTIVE'
   and c.frozen_at is null
   and c.client_of is null
   and c.id is distinct from o.shipper_company_id
  where o.id = p_order_id
    and (
      o.status = 'OPEN'
      or (o.status = 'REQUESTED'
          and (select count(*) from public.order_offers f where f.order_id = o.id) < 3)
    )
    and not app.order_deadline_passed(o.status, o.deadline_at)
    and exists (select 1 from public.order_stops p where p.order_id = o.id and p.role = 'PICKUP')
    and not exists (
      select 1 from public.order_offers f
      where f.order_id = o.id and f.carrier_company_id = c.id
    )
    and app.has_dispatchable_vehicle(c.id)
    and app.has_vehicle_for_haul(c.id, o.haul_kind)
    and app.same_world(o.shipper_company_id, c.id)
    and app.group_sees(o.group_vehicle_ids, o.group_until, c.id)
    and app.desk_contract_allows(o.desk_contract, c.id);
$$;

comment on function app.dispatch_audience(uuid) is
  'Перевозчики, которые видят заказ на столе (условия desk_orders), без заказчика и уже откликнувшихся (25.11.2026).';

revoke all on function app.dispatch_audience(uuid) from public, anon, authenticated;


-- ── 4. Уведомление в кабинет ───────────────────────────────────────

/*
 * Новым получателям — запись в board_order_alerts и уведомление
 * order.published. Кто уже получал о заказе, второй раз не получит:
 * так окно группы сначала даёт уведомление группе, а после окна —
 * остальным. Возвращает число новых уведомлений.
 */
create or replace function app.alert_board_order(p_order_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  with fresh as (
    insert into public.board_order_alerts (order_id, company_id)
    select p_order_id, a.id
    from app.dispatch_audience(p_order_id) a
    on conflict (order_id, company_id) do nothing
    returning company_id
  ), sent as (
    insert into public.notifications (company_id, kind, code, params, link)
    select
      f.company_id,
      'ORDER',
      'order.published',
      jsonb_build_object(
        'ref', o.ref,
        'from', coalesce(pickup.city, ''),
        'to', coalesce(finish.city, ret.city, '')
      ),
      '/carrier/desk#desk-' || o.id::text
    from fresh f
    join public.orders o on o.id = p_order_id
    left join lateral (
      select s.city from public.order_stops s
      where s.order_id = o.id and s.role = 'PICKUP'
      order by s.sequence
      limit 1
    ) pickup on true
    left join lateral (
      select s.city from public.order_stops s
      where s.order_id = o.id and s.role = 'TRAILER_RETURN'
      order by s.sequence desc
      limit 1
    ) ret on true
    left join lateral app.route_end(o.id) finish on true
    returning 1
  )
  select count(*) into v_count from sent;

  return v_count;
end;
$$;

comment on function app.alert_board_order(uuid) is
  'Уведомление о новом заказе стола тем, кто его видит и ещё не получал; очередь письма-сводки (25.11.2026).';

revoke all on function app.alert_board_order(uuid) from public, anon, authenticated;


/*
 * Тело из 20260921130000 с одной правкой: получатели и запись — через
 * app.alert_board_order. Сбой рассылки публикацию не откатывает.
 */
create or replace function app.on_order_published()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (new.status = 'OPEN' and old.status <> 'OPEN' and old.published_at is null) then
    return new;
  end if;

  begin
    perform app.alert_board_order(new.id);
  exception when others then
    raise warning 'Рассылка о новом заказе %: %', new.id, sqlerrm;
  end;

  return new;
end;
$$;

comment on function app.on_order_published() is
  'Первый выход заказа на стол: уведомление всем, кто его видит (25.11.2026).';

revoke all on function app.on_order_published() from public, anon, authenticated;


/*
 * Тело из 20260930160000. Правки: перевозчикам — через app.alert_board_order
 * (после окна получают те, кому ещё не сказано), и выпущенный заказ с
 * откликом группы (REQUESTED, мест меньше трёх) тоже уходит остальным —
 * он на столе у всех. Уведомление заказчику — как было, только об OPEN.
 */
create or replace function app.run_group_release()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids uuid[];
  v_open uuid[];
  v_id uuid;
  v_url text;
  v_secret text;
  v_request bigint;
begin
  with due as (
    update public.orders o
    set group_released_at = now()
    where o.group_until <= now()
      and o.group_released_at is null
    returning o.id, o.status
  )
  select
    array_agg(id) filter (where status in ('OPEN', 'REQUESTED')),
    array_agg(id) filter (where status = 'OPEN')
  into v_ids, v_open
  from due;

  if v_open is not null then
    insert into public.notifications (company_id, kind, code, params, link)
    select o.shipper_company_id, 'ORDER', 'group.released', jsonb_build_object('ref', o.ref), '/shipper/orders'
    from public.orders o
    where o.id = any (v_open);
  end if;

  if v_ids is null then
    return 0;
  end if;

  foreach v_id in array v_ids loop
    begin
      perform app.alert_board_order(v_id);
    exception when others then
      raise warning 'Рассылка после окна группы %: %', v_id, sqlerrm;
    end;
  end loop;

  select value into v_url from app.runtime_config where key = 'group_release_url';
  select value into v_secret from app.runtime_config where key = 'reports_secret';
  if v_url is not null and v_secret is not null then
    select net.http_post(
      url := v_url,
      headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_secret),
      body := jsonb_build_object('order_ids', to_jsonb(v_ids)),
      timeout_milliseconds := 30000
    ) into v_request;

    insert into app.scheduler_calls (request_id, job)
    values (v_request, 'group-release')
    on conflict (request_id) do nothing;
  end if;

  return cardinality(v_ids);
end;
$$;

revoke all on function app.run_group_release() from public, anon, authenticated;


-- ── 5. Письмо-сводка ───────────────────────────────────────────────

/*
 * Заказ для строки письма: те же поля, что стол показывает до отклика.
 * Заказчика и контактов здесь нет, как нет их и на столе.
 */
create or replace function app.board_order_card(p_order_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', o.id,
    'ref', o.ref,
    'haul_kind', o.haul_kind,
    'container_feet', o.container_feet,
    'ldm', o.ldm,
    'cargo_weight_kg', pickup.cargo_weight_kg,
    'trailer', o.trailer,
    'required_body', o.required_body,
    'distance_km', o.distance_km,
    'rate_cents', o.rate_cents,
    'currency', o.currency,
    'pickup_city', pickup.city,
    'pickup_country', pickup.country,
    'pickup_date', pickup.scheduled_date,
    'pickup_time', pickup.scheduled_time,
    'end_city', coalesce(finish.city, ret.city),
    'end_country', coalesce(finish.country, ret.country)
  )
  from public.orders o
  left join lateral (
    select s.* from public.order_stops s
    where s.order_id = o.id and s.role = 'PICKUP'
    order by s.sequence
    limit 1
  ) pickup on true
  left join lateral (
    select s.* from public.order_stops s
    where s.order_id = o.id and s.role = 'TRAILER_RETURN'
    order by s.sequence desc
    limit 1
  ) ret on true
  left join lateral app.route_end(o.id) finish on true
  where o.id = p_order_id;
$$;

revoke all on function app.board_order_card(uuid) from public, anon, authenticated;


/*
 * Выдать письма, которые пора отправить.
 *
 * Сначала из очереди снимается то, что письмом уже не уйдёт: компания
 * отказалась от писем, нет адреса, компания закрыта, заказ ушёл со стола
 * или мест нет, компания уже откликнулась, заказ совпал с Kuormavahti с
 * письмами (у него своё письмо) или ждёт дольше двух суток.
 *
 * Потом каждая компания с остатком очереди забирает его целиком — если
 * её последнее письмо было не меньше часа назад. Отметка часа ставится
 * в том же запросе (строка board_order_mail блокируется), поэтому два
 * одновременных вызова письма не удвоят.
 *
 * p_order_id — вызов сразу после публикации: только компании, которым
 * сказано об этом заказе; письмо всё равно забирает всю их очередь.
 */
create or replace function public.new_order_digest_take(p_order_id uuid default null)
returns table (company_id uuid, company_name text, contact_email text, language text, orders jsonb)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  update public.board_order_alerts a
  set emailed_at = now(), email_skipped = true
  from public.companies c, public.orders o
  where a.emailed_at is null
    and c.id = a.company_id
    and o.id = a.order_id
    and (
      not c.notify_new_orders_email
      or coalesce(btrim(c.contact_email), '') = ''
      or c.status <> 'ACTIVE'
      or c.frozen_at is not null
      or a.created_at < now() - interval '2 days'
      or not (
        o.status = 'OPEN'
        or (o.status = 'REQUESTED'
            and (select count(*) from public.order_offers f where f.order_id = o.id) < 3)
      )
      or app.order_deadline_passed(o.status, o.deadline_at)
      or exists (
        select 1 from public.order_offers f
        where f.order_id = o.id and f.carrier_company_id = a.company_id
      )
      or exists (
        select 1
        from public.lane_watch_hits h
        join public.lane_watches w on w.id = h.watch_id
        where h.order_id = a.order_id and h.company_id = a.company_id and w.notify_email
      )
    );

  return query
  with due as (
    /*
     * Не больше 100 компаний за вызов, только те, чей час уже прошёл
     * (ревью 25.11.2026): письма уходят последовательно в маршруте с
     * пределом 60 секунд, а отметка «отправлено» ставится здесь, до
     * отправки, — оборванный по времени вызов потерял бы сводки. Остаток
     * заберёт задание раз в 5 минут, первыми — кто ждёт дольше.
     */
    select a.company_id
    from public.board_order_alerts a
    left join public.board_order_mail m0 on m0.company_id = a.company_id
    where a.emailed_at is null
      and (m0.last_sent_at is null or m0.last_sent_at <= now() - interval '1 hour')
      and (
        p_order_id is null
        or exists (
          select 1 from public.board_order_alerts b
          where b.company_id = a.company_id and b.order_id = p_order_id and b.emailed_at is null
        )
      )
    group by a.company_id
    order by min(a.created_at)
    limit 100
  ), claimed as (
    insert into public.board_order_mail as m (company_id, last_sent_at)
    select d.company_id, now() from due d
    on conflict on constraint board_order_mail_pkey do update
      set last_sent_at = excluded.last_sent_at
      where m.last_sent_at <= now() - interval '1 hour'
    returning m.company_id
  ), taken as (
    update public.board_order_alerts a
    set emailed_at = now()
    from claimed k
    where a.company_id = k.company_id
      and a.emailed_at is null
    returning a.order_id, a.company_id, a.created_at
  )
  select
    c.id,
    c.name,
    c.contact_email,
    c.language::text,
    jsonb_agg(app.board_order_card(t.order_id) order by t.created_at)
  from taken t
  join public.companies c on c.id = t.company_id
  group by c.id, c.name, c.contact_email, c.language;
end;
$$;

comment on function public.new_order_digest_take(uuid) is
  'Письма-сводки о новых заказах стола, которые пора отправить: не чаще раза в час на компанию; отметка ставится здесь же (25.11.2026).';

revoke all on function public.new_order_digest_take(uuid) from public, anon, authenticated;
grant execute on function public.new_order_digest_take(uuid) to service_role;


-- ── 6. Задание раз в 5 минут ───────────────────────────────────────

insert into app.runtime_config (key, value, note)
select 'new_order_digest_url',
       regexp_replace(value, '/api/reports/weekly$', '/api/dispatch/new-orders'),
       'Письма-сводки перевозчикам о новых заказах стола. Будит app.run_new_order_digest.'
from app.runtime_config
where key = 'reports_url' and value ~ '/api/reports/weekly$'
on conflict (key) do nothing;

/*
 * Маршрут будится, только когда есть кому писать: очередь не пуста и час
 * с прошлого письма у компании прошёл. Здесь же чистится журнал старше
 * месяца — за это время заказ давно ушёл со стола.
 */
create or replace function app.run_new_order_digest()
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
  delete from public.board_order_alerts where created_at < now() - interval '30 days';

  if not exists (
    select 1
    from public.board_order_alerts a
    left join public.board_order_mail m on m.company_id = a.company_id
    where a.emailed_at is null
      and (m.last_sent_at is null or m.last_sent_at <= now() - interval '1 hour')
  ) then
    return null;
  end if;

  select value into v_url from app.runtime_config where key = 'new_order_digest_url';
  select value into v_secret from app.runtime_config where key = 'reports_secret';

  if v_url is null or v_secret is null then
    raise notice 'Сводка о новых заказах не вызвана: в app.runtime_config нет new_order_digest_url или reports_secret.';
    return null;
  end if;

  select net.http_post(
    url := v_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  ) into v_request;

  insert into app.scheduler_calls (request_id, job)
  values (v_request, 'new-order-digest')
  on conflict (request_id) do nothing;

  return v_request;
end;
$$;

revoke all on function app.run_new_order_digest() from public, anon, authenticated;

select cron.schedule(
  'rahtis-new-order-digest',
  '*/5 * * * *',
  $$ select app.run_new_order_digest(); $$
);
