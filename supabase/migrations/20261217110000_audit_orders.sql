-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · прогон 08.12.2026, раздел «Заказы и стол» (O1–O10)
--
-- O1  Предложение цены (PRICE_PROPOSED) переживало смену перевозчика:
--     заказчик мог принять предложение перевозчика A, когда рейс уже у B.
--     Теперь у предложения есть перевозчик рейса на момент подачи
--     (proposal_carrier_id); при смене перевозчика или уходе заказа из
--     AWAIT_DRIVER / IN_PROGRESS висящие предложения получают статус
--     EXPIRED (триггер), а respond_price_proposal сверяет перевозчика.
--
-- O2  В REQUESTED (отклики поданы) цена и маршрут не меняются под
--     откликами молча. Выбран более безопасный путь — запрет, как у
--     shipper_edit_order: reprice_order отказывает (55041), перенос,
--     добавление и удаление точек отказывают (55041, триггер на
--     order_stops), apply_route_distance REQUESTED не трогает. Правка
--     точки без смены маршрута (дата, контакт, примечание) остаётся —
--     о ней откликнувшиеся получают order.amended. Кто хочет поменять
--     маршрут или цену — возвращает заказ на стол (cancel_order снимает
--     отклики) и публикует заново: отклики не теряются незаметно.
--
-- O3  Отзыв отклика для всех режимов цены (withdraw_offer); choose_offer
--     перед выбором проверяет, что машина отклика допущена
--     (vehicle_is_dispatchable) и машина и прицеп не вне работы в дни
--     заказа (asset_order_conflict).
--
-- O4  API: выбор с ценой, которую видел заказчик (choose_quote через
--     api_order_action); вебхук offer.updated при смене цены предложения.
--
-- O5  API: после правки маршрута — apply_route_distance от имени ключа
--     (действие api_order_action), как в кабинете.
--
-- O6  withdraw_order, abandon_order, reprice_order, close_order блокируют
--     строку заказа (for update) в начале.
--
-- O7  abandon_order в AWAIT_DRIVER снимает только выбранный отклик
--     (app.drop_chosen_offer), остальные ждут выбора заказчика.
--
-- O8  Решение владельца 08.12.2026: по прямым заказам (contract_party =
--     CARRIER) претензии подаются напрямую между заказчиком и
--     перевозчиком, без оператора. file_claim их принимает; вторая
--     сторона пишет и прикладывает файлы в кабинете (лента общая);
--     уведомления — другой стороне; в очередь оператора они не идут.
--
-- O9  reprice_order у запроса цены (QUOTE) до выбора отклика — отказ
--     (55042): цена такого заказа — цена выбранного предложения.
--
-- Тела функций: reprice_order — 20261126120000, respond_price_proposal —
-- 20261126120000, apply_route_distance и propose_price — 20261106170000,
-- abandon_order — 20260903130000 с правками 20261013140000 и
-- 20261013150000, api_order_action — 20260929180000, claim_writer_role и
-- on_claim_event — 20260918140000, claims_open_count — 20260918120000.
-- choose_offer, withdraw_order, close_order, file_claim, claim_detail,
-- my_claims правятся по месту (pg_get_functiondef + replace): их тела
-- менялись многими миграциями. Место правки не найдено — миграция падает.
-- ═══════════════════════════════════════════════════════════════════


-- ── O1. Предложение цены истекает со сменой перевозчика ────────────

alter table public.order_amendments
  add column if not exists proposal_carrier_id uuid references public.companies (id) on delete set null;

comment on column public.order_amendments.proposal_carrier_id is
  'Предложение цены: перевозчик рейса на момент подачи. Принять предложение можно, только пока рейс у него (прогон 08.12.2026).';

alter table public.order_amendments drop constraint order_amendments_proposal_status;
alter table public.order_amendments
  add constraint order_amendments_proposal_status
    check (proposal_status is null or proposal_status in ('PROPOSED', 'ACCEPTED', 'DECLINED', 'EXPIRED'));

comment on column public.order_amendments.proposal_status is
  'Предложение цены (PRICE_PROPOSED): PROPOSED → ACCEPTED / DECLINED другой стороной; EXPIRED — сменился перевозчик или рейс ушёл из AWAIT_DRIVER / IN_PROGRESS.';

create or replace function app.order_amendments_proposal_carrier()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.kind::text = 'PRICE_PROPOSED' and new.proposal_carrier_id is null then
    select o.assigned_company_id into new.proposal_carrier_id
    from public.orders o where o.id = new.order_id;
  end if;
  return new;
end;
$$;

revoke all on function app.order_amendments_proposal_carrier() from public, anon, authenticated;

create trigger order_amendments_proposal_carrier
  before insert on public.order_amendments
  for each row execute function app.order_amendments_proposal_carrier();

/* Перевозчик сменился или рейс ушёл из работы — висящие предложения истекают. */
create or replace function app.expire_price_proposals()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.order_amendments a
  set proposal_status = 'EXPIRED'
  where a.order_id = new.id
    and a.kind::text = 'PRICE_PROPOSED'
    and a.proposal_status = 'PROPOSED';
  return null;
end;
$$;

revoke all on function app.expire_price_proposals() from public, anon, authenticated;

create trigger orders_expire_price_proposals
  after update of status, assigned_company_id on public.orders
  for each row
  when (
    new.assigned_company_id is distinct from old.assigned_company_id
    or (new.status is distinct from old.status and new.status::text not in ('AWAIT_DRIVER', 'IN_PROGRESS'))
  )
  execute function app.expire_price_proposals();

/* Прежние предложения: перевозчик — автор (если предлагал он) или нынешний перевозчик рейса. */
update public.order_amendments a
set proposal_carrier_id = case when a.actor_side = 'CARRIER' then a.actor_company_id else o.assigned_company_id end
from public.orders o
where o.id = a.order_id
  and a.kind::text = 'PRICE_PROPOSED'
  and a.proposal_carrier_id is null;

/* Уже устаревшие — сразу EXPIRED. */
update public.order_amendments a
set proposal_status = 'EXPIRED'
from public.orders o
where o.id = a.order_id
  and a.kind::text = 'PRICE_PROPOSED'
  and a.proposal_status = 'PROPOSED'
  and (o.status::text not in ('AWAIT_DRIVER', 'IN_PROGRESS')
       or a.proposal_carrier_id is distinct from o.assigned_company_id);

/*
 * Тело из 20261126120000. Добавлено: строка заказа блокируется (смена
 * перевозчика ждёт ответа, а не идёт посреди него), предложение
 * перечитывается под замком, и принять его можно, только пока рейс у
 * того перевозчика, при котором оно подано.
 */
create or replace function public.respond_price_proposal(p_amendment_id bigint, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.order_amendments;
  v_order public.orders;
  v_side text;
  v_rate integer;
  v_km integer;
  v_to_fixed boolean;
begin
  select * into v_row from public.order_amendments where id = p_amendment_id;
  if v_row.id is null or v_row.kind::text <> 'PRICE_PROPOSED' then
    raise exception 'Предложение не найдено или уже решено.' using errcode = '55000';
  end if;

  select * into v_order from public.orders where id = v_row.order_id for update;
  select * into v_row from public.order_amendments where id = p_amendment_id for update;
  if v_row.proposal_status is distinct from 'PROPOSED' then
    raise exception 'Предложение не найдено или уже решено.' using errcode = '55000';
  end if;

  v_side := app.order_side_of_caller(v_order);
  if v_side is null or (v_side <> 'OPERATOR' and v_side = v_row.actor_side) then
    raise exception 'Отвечает другая сторона рейса.' using errcode = '42501';
  end if;
  if v_order.status not in ('AWAIT_DRIVER', 'IN_PROGRESS') then
    raise exception 'Рейс уже закрыт.' using errcode = '55000';
  end if;
  if v_row.proposal_carrier_id is distinct from v_order.assigned_company_id then
    raise exception 'Предложение устарело: рейс уже у другого перевозчика.' using errcode = '55000';
  end if;

  update public.order_amendments
  set proposal_status = case when p_accept then 'ACCEPTED' else 'DECLINED' end
  where id = p_amendment_id;

  if not p_accept then
    return;
  end if;

  v_rate := (v_row.changes -> 'rate_cents' ->> 'to')::integer;
  v_km := coalesce((v_row.changes -> 'distance_km' ->> 'to')::integer, v_order.distance_km);

  v_to_fixed := v_order.pricing_mode = 'PER_KM'
    and v_rate is distinct from
        greatest(1, round(v_order.rate_per_km_cents::numeric * v_km))::integer;

  update public.orders
  set rate_cents = v_rate,
      distance_km = v_km,
      pricing_mode = case when v_to_fixed then 'FIXED' else pricing_mode end,
      rate_per_km_cents = case when v_to_fixed then null else rate_per_km_cents end
  where id = v_order.id;

  insert into public.order_amendments (order_id, kind, changes, actor_id, reason)
  values (
    v_order.id,
    'ORDER_REPRICED',
    jsonb_build_object(
      'distance_km', jsonb_build_object('from', v_order.distance_km, 'to', v_km),
      'rate_cents', jsonb_build_object('from', v_order.rate_cents, 'to', v_rate)
    ),
    (select auth.uid()),
    v_row.reason
  );
end;
$$;

revoke all on function public.respond_price_proposal(bigint, boolean) from public, anon;
grant execute on function public.respond_price_proposal(bigint, boolean) to authenticated;

/* Тело из 20261106170000; строка заказа блокируется — два предложения разом не встанут. */
create or replace function public.propose_price(p_order_id uuid, p_rate_cents integer, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_side text;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  v_side := app.order_side_of_caller(v_order);
  if v_order.id is null or v_side is null then
    raise exception 'Цену предлагает сторона рейса.' using errcode = '42501';
  end if;
  if v_order.status not in ('AWAIT_DRIVER', 'IN_PROGRESS') or p_rate_cents is null or p_rate_cents < 1 then
    raise exception 'Предложение цены сейчас невозможно.' using errcode = '55000';
  end if;
  if exists (
    select 1 from public.order_amendments a
    where a.order_id = p_order_id and a.kind::text = 'PRICE_PROPOSED' and a.proposal_status = 'PROPOSED'
  ) then
    raise exception 'Предыдущее предложение ещё ждёт ответа.' using errcode = '55000';
  end if;

  insert into public.order_amendments (order_id, kind, changes, actor_id, reason, proposal_status)
  values (
    p_order_id,
    'PRICE_PROPOSED',
    jsonb_build_object(
      'rate_cents', jsonb_build_object('from', v_order.rate_cents, 'to', p_rate_cents),
      'distance_km', jsonb_build_object('from', v_order.distance_km, 'to', coalesce(v_order.distance_auto_km, v_order.distance_km))
    ),
    (select auth.uid()),
    p_reason,
    'PROPOSED'
  );
end;
$$;

revoke all on function public.propose_price(uuid, integer, text) from public, anon;
grant execute on function public.propose_price(uuid, integer, text) to authenticated;


-- ── O2. Под поданными откликами маршрут и цена не меняются ─────────

/*
 * Тело из 20261106170000. REQUESTED убран из статусов: под откликами
 * цена не следует за маршрутом (маршрут там и не меняется — триггер
 * order_stops_frozen_under_offers). Строка заказа блокируется.
 */
create or replace function public.apply_route_distance(p_order_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_side text;
  v_rate integer;
  v_changes jsonb;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  v_side := app.order_side_of_caller(v_order);
  if v_order.id is null or v_side is null then
    raise exception 'Нет доступа к заказу.' using errcode = '42501';
  end if;

  if v_order.pricing_mode <> 'PER_KM'
     or v_order.status not in ('OPEN', 'AWAIT_DRIVER', 'IN_PROGRESS')
     or v_order.distance_auto_km is null
     or v_order.distance_auto_km = v_order.distance_km then
    return 'NONE';
  end if;

  if v_side <> 'OPERATOR' and not app.route_distance_plausible(v_order.distance_km, v_order.distance_auto_km) then
    return 'OUT_OF_BOUNDS';
  end if;

  v_rate := greatest(1, round(v_order.rate_per_km_cents::numeric * v_order.distance_auto_km))::integer;
  v_changes := jsonb_build_object(
    'distance_km', jsonb_build_object('from', v_order.distance_km, 'to', v_order.distance_auto_km),
    'rate_cents', jsonb_build_object('from', v_order.rate_cents, 'to', v_rate)
  );

  if v_side = 'CARRIER' then
    if exists (
      select 1 from public.order_amendments a
      where a.order_id = p_order_id and a.kind::text = 'PRICE_PROPOSED' and a.proposal_status = 'PROPOSED'
    ) then
      return 'NONE';
    end if;
    insert into public.order_amendments (order_id, kind, changes, actor_id, proposal_status)
    values (p_order_id, 'PRICE_PROPOSED', v_changes, (select auth.uid()), 'PROPOSED');
    return 'PROPOSED';
  end if;

  update public.orders
  set distance_km = v_order.distance_auto_km,
      rate_cents = v_rate,
      distance_source = 'AUTO'
  where id = p_order_id;

  insert into public.order_amendments (order_id, kind, changes, actor_id)
  values (p_order_id, 'ORDER_REPRICED', v_changes, (select auth.uid()));
  return 'APPLIED';
end;
$$;

revoke all on function public.apply_route_distance(uuid) from public, anon;
grant execute on function public.apply_route_distance(uuid) to authenticated;

/*
 * Отклики поданы на маршрут, который перевозчики видели: перенос точки,
 * новая точка и удаление точки в REQUESTED — отказ 55041. Правка без
 * смены маршрута (дата, контакт, примечание, вес) проходит. Каскадное
 * удаление вместе с заказом (pg_trigger_depth() > 1) не трогается.
 */
create or replace function app.order_stops_frozen_under_offers()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  if tg_op = 'UPDATE'
     and new.address is not distinct from old.address
     and new.lat is not distinct from old.lat
     and new.lon is not distinct from old.lon
     and new.sequence is not distinct from old.sequence then
    return new;
  end if;

  if tg_op = 'DELETE' and pg_trigger_depth() > 1 then
    return old;
  end if;

  select o.status::text into v_status
  from public.orders o
  where o.id = case when tg_op = 'DELETE' then old.order_id else new.order_id end;

  /* Оператор и служебный ключ (auth.uid() пуст) не ограничены. */
  if v_status = 'REQUESTED' and (select auth.uid()) is not null and not app.is_admin() then
    raise exception 'Отклики поданы на этот маршрут: точки не переносятся, не добавляются и не убираются. Выберите предложение или верните заказ на стол.'
      using errcode = '55041';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function app.order_stops_frozen_under_offers() from public, anon, authenticated;

create trigger order_stops_frozen_under_offers
  before insert or delete or update of address, lat, lon, sequence on public.order_stops
  for each row execute function app.order_stops_frozen_under_offers();

/*
 * Правка точки заказа, на который поданы отклики (дата, контакт и т. п.):
 * откликнувшимся — order.amended, как у shipper_edit_order. Назначенному
 * перевозчику пишет app.on_amendment, здесь его нет.
 */
create or replace function app.notify_bidders_on_amendment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_carrier uuid;
begin
  if new.kind::text <> 'STOP_CHANGED' then
    return null;
  end if;

  select * into v_order from public.orders where id = new.order_id;
  if v_order.id is null
     or v_order.status::text not in ('OPEN', 'REQUESTED')
     or v_order.assigned_company_id is not null then
    return null;
  end if;

  for v_carrier in
    select distinct f.carrier_company_id from public.order_offers f where f.order_id = new.order_id
  loop
    perform app.notify_event(
      v_carrier,
      'ORDER',
      'order.amended',
      jsonb_build_object('ref', v_order.ref),
      '/carrier/desk'
    );
  end loop;

  return null;
end;
$$;

revoke all on function app.notify_bidders_on_amendment() from public, anon, authenticated;

create trigger order_amendments_notify_bidders
  after insert on public.order_amendments
  for each row execute function app.notify_bidders_on_amendment();


-- ── O2, O6, O9. Пересчёт цены ──────────────────────────────────────

/*
 * Тело из 20261126120000. Добавлено:
 *   · строка заказа блокируется (O6);
 *   · запрос цены до выбора отклика — отказ 55042 (O9);
 *   · под поданными откликами (REQUESTED или OPEN с откликами, без
 *     назначения) — отказ 55041 (O2), как у shipper_edit_order.
 */
create or replace function public.reprice_order(
  p_order_id uuid,
  p_distance_km integer,
  p_rate_cents integer
)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_party text;
  v_before public.orders;
  v_to_fixed boolean;
begin
  select * into v_order from public.orders where id = p_order_id for update;

  if v_order.id is null then
    raise exception 'Заказ не найден.' using errcode = 'P0002';
  end if;

  v_party := app.order_party(v_order);

  if coalesce(v_party, '') not in ('SHIPPER', 'ADMIN')
     and not app.is_own_order_of_caller(v_order.shipper_company_id) then
    raise exception 'Пробег и ставку меняет заказчик или оператор.' using errcode = '42501';
  end if;

  if v_order.status in ('DONE', 'CANCELLED') then
    raise exception 'Пересчёт недоступен, текущий статус: %.', v_order.status
      using errcode = '55000';
  end if;

  if p_distance_km is null or p_rate_cents is null then
    raise exception 'Нужны и пробег, и ставка.' using errcode = '55000';
  end if;

  if v_order.pricing_mode = 'QUOTE' and v_order.status in ('DRAFT', 'OPEN', 'REQUESTED') then
    raise exception 'Запрос цены: цена заказа — цена выбранного предложения.' using errcode = '55042';
  end if;

  if v_order.assigned_company_id is null
     and (v_order.status = 'REQUESTED'
          or exists (select 1 from public.order_offers f where f.order_id = p_order_id)) then
    raise exception 'Отклики поданы на прежнюю цену: выберите предложение или верните заказ на стол.'
      using errcode = '55041';
  end if;

  if v_order.assigned_company_id is not null
     and v_order.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
     and p_rate_cents < v_order.rate_cents
     and coalesce(v_party, '') <> 'ADMIN'
     and not app.is_own_order_of_caller(v_order.shipper_company_id) then
    raise exception 'Цену после назначения перевозчика можно только повышать.' using errcode = '55011';
  end if;

  /* Нечего записывать — и нечего слать перевозчику как правку. */
  if v_order.distance_km = p_distance_km and v_order.rate_cents = p_rate_cents then
    return v_order;
  end if;

  v_before := v_order;

  v_to_fixed := v_order.pricing_mode = 'PER_KM'
    and p_rate_cents is distinct from
        greatest(1, round(v_order.rate_per_km_cents::numeric * p_distance_km))::integer;

  update public.orders
  set distance_km = p_distance_km,
      rate_cents = p_rate_cents,
      distance_source = 'MANUAL',
      pricing_mode = case when v_to_fixed then 'FIXED' else pricing_mode end,
      rate_per_km_cents = case when v_to_fixed then null else rate_per_km_cents end
  where id = p_order_id
  returning * into v_order;

  insert into public.order_amendments (order_id, kind, changes, actor_id)
  values (
    p_order_id,
    'ORDER_REPRICED',
    jsonb_build_object(
      'distance_km', jsonb_build_object('from', v_before.distance_km, 'to', p_distance_km),
      'rate_cents', jsonb_build_object('from', v_before.rate_cents, 'to', p_rate_cents)
    ),
    (select auth.uid())
  );

  return v_order;
end;
$$;

comment on function public.reprice_order(uuid, integer, integer) is
  'Меняет пробег и ставку заказа одним действием и пишет обе цифры в журнал. Сумма, не равная ставке за км × пробег, переводит заказ «за км» в фиксированную цену. Под поданными откликами и у запроса цены до выбора — отказ (08.12.2026).';

revoke all on function public.reprice_order(uuid, integer, integer) from public, anon;
grant execute on function public.reprice_order(uuid, integer, integer) to authenticated, service_role;


-- ── O3. Отзыв отклика для всех режимов цены ────────────────────────

/*
 * Перевозчик снимает свой отклик, пока заказчик его не выбрал: FIXED,
 * PER_KM и QUOTE одинаково (withdraw_quote остаётся для запроса цены).
 * Последний отклик снят — заказ снова просто на столе. Заказчику —
 * quote.withdrawn («перевозчик отозвал предложение»).
 */
create or replace function public.withdraw_offer(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_offer public.order_offers;
begin
  if (select app.current_party_role()) is distinct from 'CARRIER' then
    raise exception 'Отозвать отклик может только перевозчик.' using errcode = '42501';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if v_order.id is null then
    raise exception 'Заказ не найден.' using errcode = 'P0002';
  end if;

  select * into v_offer
  from public.order_offers f
  where f.order_id = p_order_id
    and f.carrier_company_id = (select app.current_company_id());
  if v_offer.id is null then
    raise exception 'Предложение не найдено.' using errcode = 'P0002';
  end if;

  if v_order.status not in ('OPEN', 'REQUESTED') or v_order.chosen_offer_id is not null then
    raise exception 'Предложение уже выбрано — откажитесь от рейса.' using errcode = '55000';
  end if;

  delete from public.order_offers where id = v_offer.id;

  if v_order.status = 'REQUESTED'
     and not exists (select 1 from public.order_offers f where f.order_id = p_order_id) then
    update public.orders set status = 'OPEN', deadline_at = null
    where id = p_order_id
    returning * into v_order;
  end if;

  perform app.notify_event(v_order.shipper_company_id, 'ORDER', 'quote.withdrawn',
    jsonb_build_object('ref', v_order.ref), '/shipper/orders');

  return v_order;
end;
$$;

comment on function public.withdraw_offer(uuid) is
  'Перевозчик отзывает свой отклик (любой режим цены), пока заказчик не выбрал (08.12.2026).';

revoke all on function public.withdraw_offer(uuid) from public, anon;
grant execute on function public.withdraw_offer(uuid) to authenticated;


-- ── O8. Претензии по прямым заказам — между сторонами ──────────────

/* Прямой заказ: договор перевозки между заказчиком и перевозчиком, Aivomaa не сторона. */
create or replace function app.claim_is_direct(p_claim public.claims)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders o
    where o.id = p_claim.order_id and o.contract_party = 'CARRIER'
  );
$$;

revoke all on function app.claim_is_direct(public.claims) from public, anon, authenticated;

/*
 * Тело из 20260918140000. По прямому заказу пишет и вторая сторона — от
 * своей роли в споре (противоположной роли подавшего).
 */
create or replace function app.claim_writer_role(p_claim public.claims)
returns public.party_role
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when app.is_admin() then 'ADMIN'::public.party_role
    when p_claim.filed_by_company_id = app.current_company_id() then app.current_party_role()
    when p_claim.against_company_id = app.current_company_id() and app.claim_is_direct(p_claim)
      then case when p_claim.filed_by_role = 'SHIPPER' then 'CARRIER'::public.party_role
                else 'SHIPPER'::public.party_role end
  end;
$$;

comment on function app.claim_writer_role(public.claims) is
  'Роль, от которой можно писать в claim: оператор, подавший, а по прямому заказу и вторая сторона. NULL — вторая сторона claim по заказу с Aivomaa: она ведёт спор почтой.';

revoke all on function app.claim_writer_role(public.claims) from public, anon, authenticated;

/*
 * Тело из 20260918140000. По прямому заказу сообщения и вложения стороны
 * уходят другой стороне (оператора в споре нет); статус — другой стороне.
 */
create or replace function app.on_claim_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_claim public.claims;
  v_order_ref text;
  v_shipper uuid;
  v_code text;
  v_params jsonb;
  v_target uuid;
  v_targets uuid[];
  v_direct boolean;
begin
  select * into v_claim from public.claims where id = new.claim_id;
  select o.ref, o.shipper_company_id into v_order_ref, v_shipper
  from public.orders o where o.id = v_claim.order_id;
  v_direct := app.claim_is_direct(v_claim);

  v_code := case new.kind
    when 'CREATED' then 'claim.opened'
    when 'COMMENT' then 'claim.comment'
    when 'ATTACHMENT' then 'claim.attachment'
    when 'STATUS' then 'claim.status'
  end;

  v_targets := case
    when new.kind = 'CREATED' then array[v_claim.against_company_id]
    when v_direct and new.author_role <> 'ADMIN' then
      array[case when new.author_role = v_claim.filed_by_role
                 then v_claim.against_company_id
                 else v_claim.filed_by_company_id end]
    when new.kind in ('COMMENT', 'ATTACHMENT') and new.author_role = 'ADMIN'
      then array[v_claim.filed_by_company_id]
    when new.kind in ('COMMENT', 'ATTACHMENT') then array[]::uuid[]
    when new.author_role = 'ADMIN' then array[v_claim.filed_by_company_id, v_claim.against_company_id]
    else array[v_claim.against_company_id]
  end;

  v_params := jsonb_build_object(
    'ref', v_claim.ref,
    'order', v_order_ref,
    'kind', v_claim.kind,
    'status', coalesce(new.status_to, v_claim.status)
  );

  foreach v_target in array v_targets loop
    perform app.notify_event(
      v_target,
      'CLAIM'::public.notification_kind,
      v_code,
      v_params,
      case when v_target = v_shipper then '/shipper/claims/' else '/carrier/claims/' end
        || v_claim.id::text
    );
  end loop;

  return new;
end;
$$;

/* Тело из 20260918120000; споры прямых заказов в очередь оператора не идут. */
create or replace function public.claims_open_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case when app.is_admin()
    then (
      select count(*)::integer
      from public.claims c
      join public.orders o on o.id = c.order_id
      where c.status in ('OPEN', 'IN_REVIEW')
        and o.contract_party is distinct from 'CARRIER'
    )
    else null end;
$$;

revoke all on function public.claims_open_count() from public, anon;
grant execute on function public.claims_open_count() to authenticated, service_role;


-- ── O4, O5. API: выбор с ценой и пересчёт за км после правки ───────

/*
 * Тело из 20260929180000. Добавлены действия choose_quote (выбор по цене,
 * которую видела интеграция) и apply_route_distance (цена за км после
 * правки маршрута — как в кабинете).
 */
create or replace function public.api_order_action(p_key_id uuid, p_action text, p_args jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
  a jsonb := coalesce(p_args, '{}'::jsonb);
begin
  perform app.api_act_as(p_key_id);

  case p_action
    when 'choose_offer' then
      v_result := to_jsonb(public.choose_offer((a->>'offer_id')::uuid));
    when 'choose_quote' then
      v_result := to_jsonb(public.choose_quote((a->>'offer_id')::uuid, nullif(a->>'price_cents', '')::integer));
    when 'cancel_order' then
      v_result := to_jsonb(public.cancel_order((a->>'order_id')::uuid));
    when 'direct_assign_order' then
      v_result := to_jsonb(public.direct_assign_order((a->>'order_id')::uuid, (a->>'vehicle_id')::uuid));
    when 'amend_stop' then
      v_result := to_jsonb(public.amend_stop((a->>'stop_id')::uuid, a->'patch'));
    when 'add_stop' then
      v_result := to_jsonb(public.add_stop((a->>'before_stop_id')::uuid, a->'stop'));
    when 'remove_stop' then
      v_result := to_jsonb(public.remove_stop((a->>'stop_id')::uuid));
    when 'store_route' then
      v_result := to_jsonb(public.store_route((a->>'order_id')::uuid, a->'route'));
    when 'apply_route_distance' then
      v_result := to_jsonb(public.apply_route_distance((a->>'order_id')::uuid));
    when 'reprice_order' then
      v_result := to_jsonb(public.reprice_order((a->>'order_id')::uuid, (a->>'distance_km')::integer, (a->>'rate_cents')::integer));
    when 'rate_order' then
      v_result := to_jsonb(public.rate_order((a->>'order_id')::uuid, (a->>'score')::smallint, nullif(a->>'comment', '')));
    when 'file_claim' then
      v_result := to_jsonb(public.file_claim(
        (a->>'order_id')::uuid,
        (a->>'kind')::public.claim_kind,
        a->>'description',
        nullif(a->>'stop_id', '')::uuid,
        nullif(a->>'amount_cents', '')::integer
      ));
    when 'comment_claim' then
      v_result := to_jsonb(public.comment_claim((a->>'claim_id')::uuid, a->>'body'));
    when 'attach_to_claim' then
      v_result := to_jsonb(public.attach_to_claim(
        (a->>'claim_id')::uuid,
        a->>'storage_path',
        a->>'file_name',
        a->>'mime_type',
        (a->>'size_bytes')::integer,
        nullif(a->>'note', '')
      ));
    else
      raise exception 'Неизвестное действие %.', p_action using errcode = '22023';
  end case;

  return v_result;
end;
$$;

revoke all on function public.api_order_action(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.api_order_action(uuid, text, jsonb) to service_role;

/* Вебхук offer.updated: перевозчик поменял цену или заметку своего предложения (запрос цены). */
alter table public.api_webhooks drop constraint api_webhooks_events_known;
alter table public.api_webhooks add constraint api_webhooks_events_known check (
  events <@ array[
    'order.taken', 'order.reopened', 'order.started', 'order.stop_arrived', 'order.stop_completed',
    'order.eta_changed', 'order.late', 'order.waiting', 'order.amended', 'order.closed', 'order.cancelled',
    'offer.received', 'offer.updated', 'document.added', 'claim.updated'
  ]
  and cardinality(events) >= 1
);

/* Кто получает отклики, получает и их изменения: интеграция иначе не узнала бы о новой цене. */
update public.api_webhooks
set events = events || array['offer.updated']
where 'offer.received' = any (events)
  and not ('offer.updated' = any (events));

create or replace function app.webhook_offer_updated()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  if new.price_cents is not distinct from old.price_cents and new.note is not distinct from old.note then
    return new;
  end if;

  select * into v_order from public.orders where id = new.order_id;
  perform app.enqueue_webhook(v_order.shipper_company_id, 'offer.updated', jsonb_build_object(
    'ref', v_order.ref, 'shipper_ref', v_order.shipper_ref,
    'offer', jsonb_build_object('id', new.id, 'origin', new.origin, 'created_at', new.created_at,
                                'price_updated_at', new.price_updated_at)
      || case when new.price_cents is not null then jsonb_build_object(
           'price', jsonb_build_object(
             'amount', to_char(new.price_cents / 100.0, 'FM999999990.00'),
             'currency', coalesce(v_order.currency::text, 'EUR'),
             'vat_included', false),
           'note', new.note)
         else '{}'::jsonb end));
  return new;
end;
$$;

revoke all on function app.webhook_offer_updated() from public, anon, authenticated;

create trigger order_offers_webhook_updated
  after update of price_cents, note on public.order_offers
  for each row execute function app.webhook_offer_updated();


-- ── O6, O7. Отказ перевозчика ──────────────────────────────────────

/*
 * Тело из 20260903130000 с правками 20261013140000 (55012) и
 * 20261013150000 (55013). Добавлено: строка заказа блокируется (O6); в
 * AWAIT_DRIVER снимается только выбранный отклик (app.drop_chosen_offer),
 * остальные ждут выбора заказчика (O7). В журнал — фактический итог.
 */
create or replace function public.abandon_order(p_order_id uuid, p_reason text default null)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_before public.orders;
  v_started boolean;
  v_next public.order_status;
  v_kind public.amendment_kind;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  select * into v_order from public.orders where id = p_order_id for update;

  if v_order.id is null then
    raise exception 'Заказ не найден.' using errcode = 'P0002';
  end if;

  v_before := v_order;

  /* NULL <> 'CARRIER' тоже NULL — посторонний прошёл бы проверку. */
  if coalesce(app.order_party(v_order), '') <> 'CARRIER' then
    raise exception 'Отказаться от рейса может только назначенный перевозчик.'
      using errcode = '42501';
  end if;

  if v_order.status not in ('AWAIT_DRIVER', 'IN_PROGRESS') then
    raise exception 'Отказ возможен только по взятому рейсу, текущий статус: %.', v_order.status
      using errcode = '55000';
  end if;

  if length(coalesce(v_reason, '')) < 3 then
    raise exception 'Укажите причину отказа от рейса.' using errcode = '55013';
  end if;

  select exists (
    select 1 from public.order_stops
    where order_id = p_order_id and completed_at is not null
  ) into v_started;

  if v_started then
    raise exception 'Рейс уже начат: отменить его нельзя, обратитесь к оператору.' using errcode = '55012';
  end if;

  v_kind := 'ORDER_RELEASED'::public.amendment_kind;

  if v_before.status = 'AWAIT_DRIVER' then
    /* Выбранный ещё не подтвердил: как истёкший срок — снимается только его отклик. */
    v_order := app.drop_chosen_offer(p_order_id);
  else
    delete from public.order_offers where order_id = p_order_id;

    update public.orders
    set status = 'OPEN'::public.order_status,
        deadline_at = null,
        assigned_company_id = null,
        assigned_vehicle_id = null
    where id = p_order_id
    returning * into v_order;
  end if;

  v_next := v_order.status;

  insert into public.order_amendments (order_id, kind, changes, actor_id)
  values (
    p_order_id,
    v_kind,
    jsonb_build_object(
      'status', jsonb_build_object('from', v_before.status::text, 'to', v_next::text),
      'by', jsonb_build_object('to', 'CARRIER'),
      'reason', jsonb_build_object('to', coalesce(v_reason, ''))
    ),
    (select auth.uid())
  );

  return v_order;
end;
$$;

comment on function public.abandon_order(uuid, text) is
  'Отказ перевозчика от нетронутого рейса: в AWAIT_DRIVER снимается только его отклик (заказ к выбору или на стол), в IN_PROGRESS — на стол. Начатый рейс — отказ 55012. Событие в журнал.';

revoke all on function public.abandon_order(uuid, text) from public, anon;
grant execute on function public.abandon_order(uuid, text) to authenticated, service_role;


-- ── Правки живых функций по месту ──────────────────────────────────

/* Первое чтение заказа — под замком строки (O6). */
create or replace function pg_temp.lock_order_row(p_sig text)
returns void
language plpgsql
as $f$
declare
  v_def text := replace(pg_get_functiondef(p_sig::regprocedure), E'\r\n', E'\n');
  v_new text;
begin
  v_new := regexp_replace(
    v_def,
    'select \* into v_order from public\.orders where id = p_order_id;',
    'select * into v_order from public.orders where id = p_order_id for update;'
  );
  if v_new = v_def then
    raise exception '%: место правки не найдено', p_sig;
  end if;
  execute v_new;
end;
$f$;

do $$
declare
  v_def text;
  v_new text;
begin
  perform pg_temp.lock_order_row('public.withdraw_order(uuid, text)');
  perform pg_temp.lock_order_row('public.close_order(uuid)');

  /*
   * O3. Выбор отклика: машина могла с момента отклика стать недопущенной
   * (документы, водитель, вне работы сегодня) или попасть в период «вне
   * работы» на дни заказа. Тело — 20260817130000 с правками 20261028233000
   * и 20261206250000.
   */
  v_def := replace(pg_get_functiondef('public.choose_offer(uuid)'::regprocedure), E'\r\n', E'\n');
  if position('Машина отклика сейчас не допущена' in v_def) = 0 then
    v_new := replace(v_def,
      E'  update public.orders\n  set status = ''AWAIT_DRIVER'',\n',
      E'  /* Прогон 08.12.2026 (O3): машина отклика допущена и не вне работы в дни заказа. */\n  if not app.vehicle_is_dispatchable(v_offer.vehicle_id) then\n    raise exception ''Машина отклика сейчас не допущена к рейсам — выберите другое предложение.'' using errcode = ''55000'';\n  end if;\n  if app.asset_order_conflict(v_offer.vehicle_id, v_offer.trailer_id, v_order) is not null then\n    raise exception ''%'', app.asset_order_conflict(v_offer.vehicle_id, v_offer.trailer_id, v_order) using errcode = ''55003'';\n  end if;\n\n  update public.orders\n  set status = ''AWAIT_DRIVER'',\n');
    if v_new = v_def then
      raise exception 'choose_offer: место правки не найдено';
    end if;
    execute v_new;
  end if;

  /* O8. Прямой заказ: претензия между сторонами (тело 20260930000000 с правкой 20261013230000). */
  v_def := replace(pg_get_functiondef('public.file_claim(uuid, public.claim_kind, text, uuid, integer)'::regprocedure), E'\r\n', E'\n');
  if position('претензию решают стороны между собой' in v_def) > 0 then
    v_new := replace(v_def,
      E'  if v_order.contract_party = ''CARRIER'' then\n    raise exception ''По прямому рейсу перевозчика на подписке претензию решают стороны между собой.''\n      using errcode = ''55000'';\n  end if;\n',
      E'  /* Решение владельца 08.12.2026: по прямому рейсу претензия подаётся второй стороне напрямую, без оператора. */\n');
    if v_new = v_def then
      raise exception 'file_claim: место правки не найдено';
    end if;
    execute v_new;
  end if;

  /*
   * O8. Карточка претензии (тело 20260929200000 с правкой 20261012130000):
   * по прямому заказу вторая сторона видит всю ленту и пишет в кабинете
   * (channel CABINET), заказчик видит имя перевозчика, флаг direct.
   */
  v_def := replace(pg_get_functiondef('public.claim_detail(uuid)'::regprocedure), E'\r\n', E'\n');
  if position('''direct'', app.claim_is_direct(v_claim)' in v_def) = 0 then
    v_new := replace(v_def,
      E'  v_counterparty := not v_admin and v_claim.filed_by_company_id <> v_company;\n',
      E'  v_counterparty := not v_admin and v_claim.filed_by_company_id <> v_company;\n  /* Прямой заказ (08.12.2026): спор ведут стороны в кабинете, лента общая. */\n  if v_counterparty and app.claim_is_direct(v_claim) then\n    v_counterparty := false;\n  end if;\n');
    v_new := replace(v_new,
      E'''mirrored_to'', case when v_admin then v_claim.mirrored_to end\n',
      E'''mirrored_to'', case when v_admin then v_claim.mirrored_to end,\n      ''direct'', app.claim_is_direct(v_claim)\n');
    v_new := replace(v_new,
      E'''carrier_name'', case when v_viewer = ''ADMIN'' then ca.name end',
      E'''carrier_name'', case\n          when v_viewer = ''ADMIN'' or (v_viewer = ''SHIPPER'' and o.contract_party = ''CARRIER'') then ca.name\n        end');
    if position('''direct'', app.claim_is_direct(v_claim)' in v_new) = 0
       or position('if v_counterparty and app.claim_is_direct(v_claim)' in v_new) = 0
       or position('(v_viewer = ''SHIPPER'' and o.contract_party = ''CARRIER'') then ca.name' in v_new) = 0 then
      raise exception 'claim_detail: место правки не найдено';
    end if;
    execute v_new;
  end if;

  /* O8. Список претензий: по прямому заказу стороны видят имена друг друга (как в отчётах). Косметика — без падения. */
  v_def := replace(pg_get_functiondef('public.my_claims(public.claim_status)'::regprocedure), E'\r\n', E'\n');
  v_new := replace(v_def,
    E'    case when v_admin then sh.name end,\n    case when v_admin then ca.name end,\n',
    E'    case when v_admin or (v_role = ''CARRIER'' and o.contract_party = ''CARRIER'') then sh.name end,\n    case when v_admin or (v_role = ''SHIPPER'' and o.contract_party = ''CARRIER'') then ca.name end,\n');
  if v_new <> v_def then
    execute v_new;
  else
    raise notice 'my_claims: место правки не найдено — имена сторон в списке не меняются';
  end if;
end;
$$;
