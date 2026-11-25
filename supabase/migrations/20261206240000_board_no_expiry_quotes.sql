-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · запрос цены на столе и заказ без срока годности (25.11.2026)
--
-- Два решения владельца 25.11.2026.
--
-- 1. «Заказ висит на столе, пока заказчик его не удалит.» Проверка всех
--    путей (отчёт задачи): ни одно задание по расписанию не снимает и не
--    отменяет заказ OPEN; release_expired_order и expire_order_deadlines
--    касаются только REQUESTED и AWAIT_DRIVER и возвращают заказ на стол
--    (OPEN), а не убирают его; desk_orders не фильтрует по дате забора,
--    сроку или возрасту публикации; run_no_offer_alerts и run_group_release
--    только уведомляют. Прятало заказ одно: стол отдаёт не больше 100
--    заказов (страница теперь просит 500 — максимум функции). Заказ с
--    прошедшей датой забора остаётся на столе с пометкой для перевозчика
--    и напоминанием заказчику — это интерфейс, в базе правок не нужно.
--
-- 2. «Цена по запросу — перевозчики предлагают цену.» orders.pricing_mode
--    получает третье значение QUOTE:
--      · заказ публикуется без цены (rate_cents пуст, пока не выбран
--        отклик); стройке (TIPPER), своему рейсу, прямому заказу и группе
--        запрос цены недоступен — там цена нужна сразу;
--      · отклик на такой заказ — только с ценой (итог, валюта заказа,
--        без НДС) и необязательной заметкой: quote_offer;
--      · пока отклик не выбран, перевозчик меняет цену (update_quote) или
--        снимает отклик (withdraw_quote); заказчику — уведомление;
--      · при выборе отклика цена отклика становится ценой заказа
--        (rate_cents) — дальше заказ живёт как FIXED: счёт, выплаты и
--        правки цены читают rate_cents; вернулся на стол — цена снова
--        пуста;
--      · откликов на запрос цены — до 10 (решение владельца 25.11.2026),
--        у FIXED и PER_KM по-прежнему 3;
--      · у запроса цены нет 15-минутного срока на выбор: предложения
--        ждут, пока заказчик выберет, а перевозчик может отозвать своё.
--        Подтверждение выбранным перевозчиком — как раньше, 15 минут.
--
-- Режим цены — текст с ограничением, не enum, поэтому ALTER TYPE не нужен.
-- Новые колонки откликов пишут только функции (security definer): у
-- authenticated нет insert/update на order_offers, чтение — табличным
-- грантом select и политикой «свои отклики».
-- ═══════════════════════════════════════════════════════════════════


-- ── 1. Режим цены QUOTE ────────────────────────────────────────────

alter table public.orders drop constraint orders_pricing_mode;
alter table public.orders
  add constraint orders_pricing_mode
    check (pricing_mode in ('FIXED', 'PER_KM', 'QUOTE')),
  add constraint orders_quote_not_tipper
    check (pricing_mode <> 'QUOTE' or haul_kind <> 'TIPPER');

comment on column public.orders.pricing_mode is
  'FIXED — rate_cents согласованная сумма; PER_KM — rate_cents = rate_per_km_cents × distance_km, пересчитывается при правке маршрута; QUOTE — запрос цены: до выбора отклика rate_cents пуст, после — цена выбранного отклика (25.11.2026).';

/*
 * Опубликованный заказ по-прежнему обязан иметь пробег и цену — кроме
 * запроса цены, пока перевозчик не выбран (на столе, с откликами, снят).
 */
alter table public.orders drop constraint orders_published_has_numbers;
alter table public.orders
  add constraint orders_published_has_numbers
    check (
      status = 'DRAFT'
      or (
        distance_km is not null
        and (
          rate_cents is not null
          or (pricing_mode = 'QUOTE' and status in ('OPEN', 'REQUESTED', 'CANCELLED'))
        )
      )
    );


-- ── 2. Цена в отклике ──────────────────────────────────────────────

alter table public.order_offers
  add column price_cents integer
    constraint order_offers_price check (price_cents is null or price_cents between 1 and 100000000),
  add column note text
    constraint order_offers_note check (note is null or char_length(note) <= 500),
  add column price_updated_at timestamptz;

comment on column public.order_offers.price_cents is
  'Цена перевозчика на запрос цены (QUOTE): итог в валюте заказа, без НДС. У FIXED и PER_KM пусто (25.11.2026).';
comment on column public.order_offers.note is
  'Заметка перевозчика к цене (необязательно, до 500 знаков).';
comment on column public.order_offers.price_updated_at is
  'Когда перевозчик последний раз поставил или изменил цену.';


-- ── 3. Сколько откликов принимает заказ ────────────────────────────

/* Запрос цены — 10 (решение владельца 25.11.2026), остальные — 3. */
create or replace function app.order_offer_limit(p_order_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select case when o.pricing_mode = 'QUOTE' then 10 else 3 end
     from public.orders o where o.id = p_order_id),
    3);
$$;

revoke all on function app.order_offer_limit(uuid) from public, anon, authenticated;


-- ── 4. Заказ: цена запроса следует за выбором ──────────────────────

/*
 * Одно место для всех путей, которые двигают заказ: публикация,
 * отклик, выбор, возврат на стол по сроку, отказ перевозчика.
 *
 *   · при создании режим QUOTE берётся из настройки транзакции, как
 *     PER_KM (create_order кладёт её в rahtis.order_pricing);
 *   · DRAFT, OPEN, REQUESTED — цены нет: её предлагают перевозчики;
 *     у REQUESTED нет срока выбора (заказчик собирает предложения);
 *   · выбран отклик — цена заказа = цена отклика;
 *   · дальше без цены заказ не идёт (прямое назначение или группа с
 *     запросом цены — отказ словами, а не именем ограничения).
 *
 * Имя триггера после orders_pricing_fill: триггеры одного момента
 * срабатывают по алфавиту.
 */
create or replace function app.order_quote_state()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_price integer;
  v_chosen_changed boolean := false;
begin
  if tg_op = 'INSERT' then
    if nullif(current_setting('rahtis.order_pricing', true), '') = 'QUOTE' then
      new.pricing_mode := 'QUOTE';
      new.rate_per_km_cents := null;
    end if;
    v_chosen_changed := new.chosen_offer_id is not null;
  else
    v_chosen_changed := new.chosen_offer_id is distinct from old.chosen_offer_id;
  end if;

  if new.pricing_mode is distinct from 'QUOTE' then
    return new;
  end if;

  if new.haul_kind = 'TIPPER' then
    raise exception 'Цену стройки считает объект — запрос цены у неё не бывает.' using errcode = '22023';
  end if;

  if new.status in ('DRAFT', 'OPEN', 'REQUESTED') then
    new.rate_cents := null;
    if new.status = 'REQUESTED' then
      new.deadline_at := null;
    end if;
  elsif new.chosen_offer_id is not null and v_chosen_changed then
    select f.price_cents into v_price from public.order_offers f where f.id = new.chosen_offer_id;
    if v_price is null then
      raise exception 'Цена по запросу не согласована: у отклика нет цены.' using errcode = '22023';
    end if;
    new.rate_cents := v_price;
  end if;

  if new.status not in ('DRAFT', 'OPEN', 'REQUESTED', 'CANCELLED') and new.rate_cents is null then
    raise exception 'Цена по запросу не согласована: выберите предложение перевозчика.' using errcode = '22023';
  end if;

  return new;
end;
$fn$;

revoke all on function app.order_quote_state() from public, anon, authenticated;

create trigger orders_quote_state
  before insert or update on public.orders
  for each row execute function app.order_quote_state();


-- ── 5. Отклик: цена обязательна у запроса цены ─────────────────────

/*
 * Цена приходит настройкой транзакции из quote_offer — так отклик идёт
 * через те же take_order / take_order_combo со всеми их проверками
 * (машина, вес, кузов, окно группы, места). Отклик на запрос цены без
 * цены (take_order напрямую, API) — отказ. У FIXED и PER_KM цены в
 * отклике нет никогда.
 */
create or replace function app.offer_quote_fill()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_mode text;
  v_price integer;
begin
  select o.pricing_mode into v_mode from public.orders o where o.id = new.order_id;

  if v_mode = 'QUOTE' and new.origin = 'DESK' then
    v_price := nullif(current_setting('rahtis.offer_price', true), '')::integer;
    if v_price is null or v_price not between 1 and 100000000 then
      raise exception 'Укажите цену предложения: заказ — запрос цены.' using errcode = '22023';
    end if;
    new.price_cents := v_price;
    new.note := nullif(btrim(left(coalesce(current_setting('rahtis.offer_note', true), ''), 500)), '');
    new.price_updated_at := now();
  elsif v_mode is distinct from 'QUOTE' then
    new.price_cents := null;
    new.note := null;
    new.price_updated_at := null;
  end if;

  return new;
end;
$fn$;

revoke all on function app.offer_quote_fill() from public, anon, authenticated;

create trigger order_offers_quote_fill
  before insert on public.order_offers
  for each row execute function app.offer_quote_fill();


-- ── 6. Отклик с ценой, смена цены, отзыв ───────────────────────────

/*
 * Отклик на запрос цены: машина (p_vehicle_id) или сцепка (p_combo_id),
 * цена в центах валюты заказа без НДС, заметка до 500 знаков.
 */
create or replace function public.quote_offer(
  p_order_id uuid,
  p_vehicle_id uuid,
  p_combo_id uuid,
  p_price_cents integer,
  p_note text default null
)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_mode text;
  v_order public.orders;
begin
  if (select app.current_party_role()) is distinct from 'CARRIER' then
    raise exception 'Откликаться может только перевозчик.' using errcode = '42501';
  end if;

  select o.pricing_mode into v_mode from public.orders o where o.id = p_order_id;
  if v_mode is null then
    raise exception 'Заказ не найден.' using errcode = 'P0002';
  end if;
  if v_mode <> 'QUOTE' then
    raise exception 'Цену предлагают только на запрос цены.' using errcode = '22023';
  end if;
  if p_price_cents is null or p_price_cents not between 1 and 100000000 then
    raise exception 'Укажите цену предложения: заказ — запрос цены.' using errcode = '22023';
  end if;
  if (p_vehicle_id is null) = (p_combo_id is null) then
    raise exception 'Выберите машину или сцепку.' using errcode = '22023';
  end if;

  perform set_config('rahtis.offer_price', p_price_cents::text, true);
  perform set_config('rahtis.offer_note', coalesce(p_note, ''), true);

  if p_combo_id is not null then
    v_order := public.take_order_combo(p_order_id, p_combo_id);
  else
    v_order := public.take_order(p_order_id, p_vehicle_id);
  end if;

  perform set_config('rahtis.offer_price', '', true);
  perform set_config('rahtis.offer_note', '', true);

  return v_order;
end;
$$;

comment on function public.quote_offer(uuid, uuid, uuid, integer, text) is
  'Отклик перевозчика на запрос цены: машина или сцепка, цена (валюта заказа, без НДС) и заметка (25.11.2026).';

revoke all on function public.quote_offer(uuid, uuid, uuid, integer, text) from public, anon;
grant execute on function public.quote_offer(uuid, uuid, uuid, integer, text) to authenticated;

/* Заказ запроса цены, по которому перевозчик ещё может менять своё предложение. */
create or replace function app.quote_editable(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  if (select app.current_party_role()) is distinct from 'CARRIER' then
    raise exception 'Менять предложение может только перевозчик.' using errcode = '42501';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if v_order.id is null then
    raise exception 'Заказ не найден.' using errcode = 'P0002';
  end if;
  if v_order.pricing_mode <> 'QUOTE' then
    raise exception 'Отклик с фиксированной ценой не меняется.' using errcode = '22023';
  end if;
  if v_order.status not in ('OPEN', 'REQUESTED') or v_order.chosen_offer_id is not null then
    raise exception 'Предложение уже выбрано — цена больше не меняется.' using errcode = '55000';
  end if;

  return v_order;
end;
$$;

revoke all on function app.quote_editable(uuid) from public, anon, authenticated;

create or replace function public.update_quote(p_order_id uuid, p_price_cents integer, p_note text default null)
returns public.order_offers
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_offer public.order_offers;
begin
  /* Строка заказа блокируется: выбор отклика (choose_offer) ждёт смену цены, а не читает её на середине. */
  v_order := app.quote_editable(p_order_id);

  if p_price_cents is null or p_price_cents not between 1 and 100000000 then
    raise exception 'Укажите цену предложения: заказ — запрос цены.' using errcode = '22023';
  end if;

  update public.order_offers
  set price_cents = p_price_cents,
      note = nullif(btrim(left(coalesce(p_note, ''), 500)), ''),
      price_updated_at = now()
  where order_id = p_order_id
    and carrier_company_id = (select app.current_company_id())
  returning * into v_offer;

  if v_offer.id is null then
    raise exception 'Предложение не найдено.' using errcode = 'P0002';
  end if;

  perform app.notify_event(v_order.shipper_company_id, 'ORDER', 'quote.updated',
    jsonb_build_object('ref', v_order.ref), '/shipper/orders');

  return v_offer;
end;
$$;

comment on function public.update_quote(uuid, integer, text) is
  'Перевозчик меняет цену своего предложения на запрос цены, пока заказчик не выбрал (25.11.2026).';

revoke all on function public.update_quote(uuid, integer, text) from public, anon;
grant execute on function public.update_quote(uuid, integer, text) to authenticated;

create or replace function public.withdraw_quote(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_deleted uuid;
begin
  v_order := app.quote_editable(p_order_id);

  delete from public.order_offers
  where order_id = p_order_id
    and carrier_company_id = (select app.current_company_id())
  returning id into v_deleted;

  if v_deleted is null then
    raise exception 'Предложение не найдено.' using errcode = 'P0002';
  end if;

  /* Последнее предложение снято — заказ снова просто на столе. */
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

comment on function public.withdraw_quote(uuid) is
  'Перевозчик снимает своё предложение на запрос цены, пока заказчик не выбрал (25.11.2026).';

revoke all on function public.withdraw_quote(uuid) from public, anon;
grant execute on function public.withdraw_quote(uuid) to authenticated;

/*
 * Цены предложений: заказчику — по своим заказам (без перевозчика:
 * связь с машиной — offer_id из offers_for_shipper), перевозчику — свои,
 * оператору — все.
 */
create or replace function public.offer_quotes(p_order_ids uuid[])
returns table (offer_id uuid, order_id uuid, price_cents integer, note text, price_updated_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select f.id, f.order_id, f.price_cents, f.note, f.price_updated_at
  from public.order_offers f
  join public.orders o on o.id = f.order_id
  where f.order_id = any (p_order_ids)
    and f.price_cents is not null
    and (
      o.shipper_company_id = (select app.current_company_id())
      or f.carrier_company_id = (select app.current_company_id())
      or (select app.is_admin())
    )
  order by f.order_id, f.price_cents, f.created_at;
$$;

comment on function public.offer_quotes(uuid[]) is
  'Цены предложений на запрос цены: заказчику по своим заказам, перевозчику свои, оператору все (25.11.2026).';

revoke all on function public.offer_quotes(uuid[]) from public, anon;
grant execute on function public.offer_quotes(uuid[]) to authenticated, service_role;

/*
 * Выбор предложения по цене, которую заказчик видел (ревью 25.11.2026).
 *
 * choose_offer берёт цену отклика в момент выбора, а перевозчик может
 * поменять её, пока страница заказчика открыта: заказчик нажал бы
 * «выбрать» при 900 € и получил бы заказ за 1 400 €. Здесь строка заказа
 * блокируется раньше чтения цены — так же, как в update_quote и
 * withdraw_quote, — и цена сверяется с той, что была на экране. Не
 * совпала — отказ, ничего не выбрано. Чужому заказу — отказ до сверки,
 * чтобы по ответу нельзя было подбирать цену.
 */
create or replace function public.choose_quote(p_offer_id uuid, p_price_cents integer)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_shipper uuid;
  v_price integer;
begin
  select f.order_id into v_order_id from public.order_offers f where f.id = p_offer_id;
  if v_order_id is null then
    raise exception 'Отклик не найден.' using errcode = 'P0002';
  end if;

  select o.shipper_company_id into v_shipper from public.orders o where o.id = v_order_id for update;
  if v_shipper is distinct from (select app.current_company_id()) then
    raise exception 'Выбирать перевозчика может только заказчик этого заказа.' using errcode = '42501';
  end if;

  select f.price_cents into v_price from public.order_offers f where f.id = p_offer_id;
  if not found then
    raise exception 'Отклик не найден.' using errcode = 'P0002';
  end if;
  if v_price is distinct from p_price_cents then
    raise exception 'Цена предложения изменилась — проверьте новую цену и выберите снова.' using errcode = '55000';
  end if;

  return public.choose_offer(p_offer_id);
end;
$$;

comment on function public.choose_quote(uuid, integer) is
  'Выбор предложения на запрос цены с проверкой цены, которую видел заказчик (25.11.2026).';

revoke all on function public.choose_quote(uuid, integer) from public, anon;
grant execute on function public.choose_quote(uuid, integer) to authenticated;


-- ── 7. Вебхук: цена в offer.received ───────────────────────────────

/* Тело из 20260929190000; добавлена цена предложения, если она есть. */
create or replace function app.webhook_offer_received()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = new.order_id;
  perform app.enqueue_webhook(v_order.shipper_company_id, 'offer.received', jsonb_build_object(
    'ref', v_order.ref, 'shipper_ref', v_order.shipper_ref,
    'offer', jsonb_build_object('id', new.id, 'origin', new.origin, 'created_at', new.created_at)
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


-- ── 8. Правки живых функций по месту ───────────────────────────────

do $$
declare
  v_def text;
  v_new text;
  v_sig text;
begin
  /*
   * Места в отклике: take_order и take_order_combo считали «три» числом.
   * Теперь — app.order_offer_limit: 10 у запроса цены, 3 у остальных.
   */
  foreach v_sig in array array['public.take_order(uuid, uuid)', 'public.take_order_combo(uuid, uuid)'] loop
    v_def := replace(pg_get_functiondef(v_sig::regprocedure), E'\r\n', E'\n');
    v_new := replace(v_def,
      'if v_offers >= 3 then',
      'if v_offers >= app.order_offer_limit(p_order_id) then');
    v_new := replace(v_new,
      'Мест нет: на заказ уже откликнулись три машины.',
      'Мест нет: на заказ уже откликнулось максимальное число машин.');
    if position('app.order_offer_limit(p_order_id)' in v_new) = 0 then
      raise exception '%: место правки не найдено', v_sig;
    end if;
    if v_new <> v_def then
      execute v_new;
    end if;
  end loop;

  /*
   * Публикация: запрос цены идёт на стол без цены. Своему рейсу, прямому
   * заказу и группе цена нужна сразу — им запрос цены не положен.
   */
  v_def := replace(pg_get_functiondef('app.create_order_for(uuid, jsonb, jsonb, boolean, uuid)'::regprocedure), E'\r\n', E'\n');
  v_new := replace(v_def,
    'if v_order.distance_km is null or v_order.rate_cents is null then',
    'if v_order.pricing_mode = ''QUOTE'' and (
         p_own_vehicle is not null
         or nullif(p_order->>''direct_vehicle_id'', '''') is not null
         or (jsonb_typeof(p_order->''group_vehicle_ids'') = ''array'' and jsonb_array_length(p_order->''group_vehicle_ids'') > 0)
       ) then
      raise exception ''Запрос цены — только на общем столе: прямому заказу, группе и своему рейсу нужна цена.'' using errcode = ''22023'';
    end if;

    if v_order.distance_km is null or (v_order.rate_cents is null and v_order.pricing_mode <> ''QUOTE'') then');
  if position('Запрос цены — только на общем столе' in v_new) = 0 then
    raise exception 'create_order_for: место правки не найдено';
  end if;
  if v_new <> v_def then
    execute v_new;
  end if;

  v_def := replace(pg_get_functiondef('public.publish_draft_order(uuid)'::regprocedure), E'\r\n', E'\n');
  v_new := replace(v_def,
    'if v_order.distance_km is null or v_order.rate_cents is null then',
    'if v_order.distance_km is null or (v_order.rate_cents is null and v_order.pricing_mode <> ''QUOTE'') then');
  if position('v_order.pricing_mode <> ''QUOTE''' in v_new) = 0 then
    raise exception 'publish_draft_order: место правки не найдено';
  end if;
  if v_new <> v_def then
    execute v_new;
  end if;

  /*
   * Рассылка о новых заказах (20261206230000 — применяется раньше этой
   * миграции, функции уже есть): «мест нет» считалось как три отклика.
   * Без правки запрос цены с 3–9 откликами выпал бы из рассылки, хотя он
   * ещё на столе, — поэтому место правки обязано найтись, иначе миграция
   * падает (ревью 25.11.2026: тихий no-op здесь был бы ошибкой).
   */
  foreach v_sig in array array['app.dispatch_audience(uuid)', 'public.new_order_digest_take(uuid)'] loop
    v_def := replace(pg_get_functiondef(v_sig::regprocedure), E'\r\n', E'\n');
    v_new := replace(v_def,
      '(select count(*) from public.order_offers f where f.order_id = o.id) < 3)',
      '(select count(*) from public.order_offers f where f.order_id = o.id) < app.order_offer_limit(o.id))');
    if position('app.order_offer_limit(o.id)' in v_new) = 0 then
      raise exception '%: место правки не найдено', v_sig;
    end if;
    if v_new <> v_def then
      execute v_new;
    end if;
  end loop;

  /* Строка письма о новом заказе: режим цены — чтобы напечатать «Hintapyyntö» вместо суммы. */
  v_def := replace(pg_get_functiondef('app.board_order_card(uuid)'::regprocedure), E'\r\n', E'\n');
  if position('''pricing_mode''' in v_def) = 0 then
    v_new := replace(v_def,
      '''rate_cents'', o.rate_cents,',
      '''rate_cents'', o.rate_cents,
    ''pricing_mode'', o.pricing_mode,');
    if v_new = v_def then
      raise exception 'board_order_card: место правки не найдено';
    end if;
    execute v_new;
  end if;
end;
$$;
