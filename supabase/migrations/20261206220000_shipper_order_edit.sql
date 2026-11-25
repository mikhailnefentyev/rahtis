-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · заказчик правит свой заказ, пока перевозчик не выбран (25.11.2026)
--
-- Заказчик не нашёл, как исправить заказ. Править можно было только
-- точки маршрута (amend_stop / add_stop / remove_stop — с OPEN) и цену
-- через «пересчёт» в самом низу карточки; поля самого заказа — свой
-- номер, описание единицы и её номер, погрузочные метры, цену,
-- примечание — после публикации не правило ничего, а у черновика не
-- правилось вообще ничего: прямого UPDATE на orders у заказчика нет.
--
-- Два решения.
--
-- ПЕРВОЕ: поля заказа правятся только до выбора перевозчика — черновик
-- и заказ на столе (OPEN) без выбранного отклика и без назначения.
-- После выбора перевозчик согласился на конкретный рейс за конкретные
-- деньги, и правка идёт прежними путями: точки — живой корректировкой
-- (amend_stop и соседи, каждая правка в журнале), цена — предложением
-- (propose_price → respond_price_proposal). REQUESTED тоже закрыт:
-- отклики поданы на тот заказ, который перевозчики видели, и тихо
-- поменять под ними цену или метры значило бы подменить предмет выбора.
--
-- ВТОРОЕ: правка — строка журнала, как любая другая (order_amendments,
-- новый вид ORDER_EDITED, {поле: {from, to}}). Перевозчики, которые уже
-- откликнулись (у OPEN такое бывает редко — отклик переводит заказ в
-- REQUESTED, — но строки order_offers могут остаться), получают
-- уведомление order.amended, если поменялось существенное: цена,
-- метры, единица, примечание. Свой номер заказчика им не важен.
--
-- Плюс: живая корректировка точек открыта и у черновика (DRAFT) — даты,
-- время, вес, ссылки точек правятся той же панелью, что у заказа на
-- столе. app.assert_amendable взята из 20261106170000_trust_quick_wins
-- (последнее определение), добавлен только статус DRAFT.
--
-- Значение enum добавляется в этой же миграции: Postgres не даёт
-- ИСПОЛЬЗОВАТЬ новое значение в транзакции, где оно добавлено, но тело
-- plpgsql при создании не исполняется — литерал 'ORDER_EDITED' в нём
-- разбирается при первом вызове, уже после фиксации миграции.
-- ═══════════════════════════════════════════════════════════════════

alter type public.amendment_kind add value if not exists 'ORDER_EDITED';


-- ── Живая корректировка точек — и у черновика ──────────────────────

create or replace function app.assert_amendable(p_stop public.order_stops)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_me uuid := (select app.current_company_id());
  v_carrier boolean;
begin
  select * into v_order from public.orders where id = p_stop.order_id;

  v_carrier := coalesce(
    v_order.assigned_company_id = v_me and (select app.current_party_role()) = 'CARRIER',
    false
  );

  if not coalesce(
    v_order.shipper_company_id = v_me
    or app.is_own_order_of_caller(v_order.shipper_company_id)
    or v_carrier
    or (select app.is_admin()),
    false
  ) then
    raise exception 'Править маршрут могут заказчик и назначенный перевозчик этого рейса.'
      using errcode = '42501';
  end if;

  /* 25.11.2026: и черновик — его точки заказчик правит той же панелью. */
  if v_order.status not in ('DRAFT', 'OPEN', 'REQUESTED', 'AWAIT_DRIVER', 'IN_PROGRESS') then
    raise exception 'Маршрут правится до закрытия рейса, текущий статус: %.', v_order.status
      using errcode = '55000';
  end if;

  if p_stop.completed_at is not null then
    raise exception 'Точка уже пройдена — её маршрут не меняет.'
      using errcode = '55000';
  end if;

  return v_order;
end;
$$;

revoke all on function app.assert_amendable(public.order_stops) from public, anon, authenticated;
grant execute on function app.assert_amendable(public.order_stops) to service_role;


-- ── Правка полей заказа до выбора перевозчика ──────────────────────

/*
 * Патч — объект; ключ присутствует — поле тронуто, пустая строка —
 * «стёр». Отсутствующий ключ не меняет ничего (как у amend_stop).
 *
 * Принимаются:
 *   shipper_ref, comment            — у любого заказа;
 *   trailer, trailer_plate          — у прицепа и контейнера (единица);
 *   ldm                             — у фургона, грузовика и фуры;
 *   rate_cents                      — цена при FIXED (не у стройки);
 *   rate_per_km_cents               — ставка при PER_KM, итог = ставка × пробег.
 * Ключ, неприменимый к единице заказа, — ошибка 22023, а не тихий пропуск:
 * форма не должна присылать того, чего не показывала.
 *
 * Что заказ на столе обязан иметь при публикации (номер единицы, метры,
 * цену), правка стереть не может — те же требования, что в create_order.
 */
create or replace function public.shipper_edit_order(
  p_order_id uuid,
  p_patch jsonb,
  p_reason text default null
)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_new public.orders;
  v_unit boolean;
  v_express_ldm boolean;
  v_changes jsonb;
  v_ldm numeric;
  v_rate integer;
  v_per_km integer;
  v_plate text;
  v_carrier uuid;
  v_reason text := nullif(btrim(left(coalesce(p_reason, ''), 500)), '');
begin
  if p_patch is null or jsonb_typeof(p_patch) <> 'object' then
    raise exception 'Правка приходит объектом.' using errcode = '22023';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if v_order.id is null then
    raise exception 'Заказ не найден.' using errcode = 'P0002';
  end if;

  /* Только заказчик этого заказа — не оператор и не перевозчик. */
  if not coalesce(
    v_order.shipper_company_id = (select app.current_company_id())
    and (select app.current_party_role()) = 'SHIPPER',
    false
  ) then
    raise exception 'Править заказ может только его заказчик.' using errcode = '42501';
  end if;

  if v_order.status not in ('DRAFT', 'OPEN') then
    raise exception 'Поля заказа правятся до выбора перевозчика, текущий статус: %.', v_order.status
      using errcode = '55000';
  end if;

  if v_order.chosen_offer_id is not null or v_order.assigned_company_id is not null then
    raise exception 'Перевозчик уже выбран — правка через маршрут и предложение цены.'
      using errcode = '55000';
  end if;

  /* Черновик под запрос свободного места: цену и даты меняют на странице места. */
  if exists (
    select 1 from public.capacity_requests r
    where r.order_id = v_order.id and r.status = 'PENDING'
  ) then
    raise exception 'Запрос на место ждёт ответа — сначала отмените его.' using errcode = '55000';
  end if;

  v_unit := app.haul_carries_unit(v_order.haul_kind);
  v_express_ldm := v_order.haul_kind in ('VAN', 'TRUCK', 'SEMI');

  if (p_patch ? 'trailer' or p_patch ? 'trailer_plate') and not v_unit then
    raise exception 'Номер и тип единицы — только у прицепа и контейнера.' using errcode = '22023';
  end if;
  if p_patch ? 'ldm' and not v_express_ldm then
    raise exception 'Погрузочные метры — только у экспресса.' using errcode = '22023';
  end if;
  if (p_patch ? 'rate_cents' or p_patch ? 'rate_per_km_cents') and v_order.haul_kind = 'TIPPER' then
    raise exception 'Цену стройки считает объект, а не заказ.' using errcode = '22023';
  end if;
  if p_patch ? 'rate_cents' and v_order.pricing_mode = 'PER_KM' then
    raise exception 'У заказа цена за км — меняется ставка, а не итог.' using errcode = '22023';
  end if;
  /* Запрос цены (20261206240000): до выбора цены нет — триггер молча стёр бы её, отказ словами. */
  if p_patch ? 'rate_cents' and v_order.pricing_mode = 'QUOTE' then
    raise exception 'Запрос цены: цену предлагают перевозчики, цена заказа — цена выбранного предложения.' using errcode = '22023';
  end if;
  if p_patch ? 'rate_per_km_cents' and v_order.pricing_mode <> 'PER_KM' then
    raise exception 'Ставка за км — только у заказа с ценой за км.' using errcode = '22023';
  end if;

  /* Разбор значений — до записи, чтобы отказ был словами, а не именем ограничения. */
  if p_patch ? 'ldm' then
    v_ldm := nullif(replace(btrim(coalesce(p_patch->>'ldm', '')), ',', '.'), '')::numeric;
    if v_ldm is null or v_ldm <= 0 or v_ldm > 20 then
      raise exception 'Погрузочные метры — от 0 до 20.' using errcode = '22023';
    end if;
  end if;

  if p_patch ? 'trailer_plate' then
    v_plate := nullif(upper(regexp_replace(coalesce(p_patch->>'trailer_plate', ''), '\s', '', 'g')), '');
    if v_plate is null and v_order.status = 'OPEN' then
      raise exception 'Укажите номер единицы — по нему водитель её находит.' using errcode = '22023';
    end if;
  end if;

  if p_patch ? 'rate_cents' then
    v_rate := nullif(p_patch->>'rate_cents', '')::integer;
    if v_rate is null or v_rate <= 0 then
      raise exception 'Цена — больше нуля.' using errcode = '22023';
    end if;
  end if;

  if p_patch ? 'rate_per_km_cents' then
    v_per_km := nullif(p_patch->>'rate_per_km_cents', '')::integer;
    if v_per_km is null or v_per_km not between 1 and 100000 then
      raise exception 'Ставка за км — больше нуля.' using errcode = '22023';
    end if;
  end if;

  update public.orders set
    shipper_ref = case when p_patch ? 'shipper_ref'
      then nullif(btrim(coalesce(p_patch->>'shipper_ref', '')), '') else shipper_ref end,
    comment = case when p_patch ? 'comment'
      then nullif(btrim(coalesce(p_patch->>'comment', '')), '') else comment end,
    trailer = case when p_patch ? 'trailer'
      then nullif(btrim(coalesce(p_patch->>'trailer', '')), '') else trailer end,
    trailer_plate = case when p_patch ? 'trailer_plate' then v_plate else trailer_plate end,
    ldm = case when p_patch ? 'ldm' then v_ldm else ldm end,
    rate_per_km_cents = case when p_patch ? 'rate_per_km_cents' then v_per_km else rate_per_km_cents end,
    /* Итог при цене за км — ставка × пробег, как в app.order_pricing_fill. */
    rate_cents = case
      when p_patch ? 'rate_cents' then v_rate
      when p_patch ? 'rate_per_km_cents' and coalesce(distance_km, 0) > 0
        then greatest(1, round(v_per_km::numeric * distance_km))::integer
      else rate_cents
    end
  where id = p_order_id
  returning * into v_new;

  /* Только действительно изменившееся: открытая и сохранённая без правок форма журнал не пополняет. */
  select jsonb_object_agg(k, jsonb_build_object('from', to_jsonb(v_order)->k, 'to', to_jsonb(v_new)->k))
  into v_changes
  from unnest(array['shipper_ref', 'comment', 'trailer', 'trailer_plate', 'ldm', 'rate_per_km_cents', 'rate_cents']) as k
  where to_jsonb(v_order)->k is distinct from to_jsonb(v_new)->k;

  if v_changes is null then
    return v_new;
  end if;

  /*
   * Строка журнала. Сторону (actor_side) и имя ставит триггер журнала;
   * перевозчика у заказа нет, так что app.on_amendment никому не пишет —
   * откликнувшимся пишем ниже сами.
   */
  insert into public.order_amendments (order_id, kind, changes, actor_id, reason)
  values (v_new.id, 'ORDER_EDITED', v_changes, (select auth.uid()), v_reason);

  /* Свой номер заказчика перевозчику ни к чему; всё прочее меняет предмет отклика. */
  if exists (select 1 from jsonb_object_keys(v_changes) as k where k <> 'shipper_ref') then
    for v_carrier in
      select distinct o.carrier_company_id from public.order_offers o where o.order_id = v_new.id
    loop
      perform app.notify_event(
        v_carrier,
        'ORDER',
        'order.amended',
        jsonb_build_object('ref', v_new.ref),
        '/carrier/desk'
      );
    end loop;
  end if;

  return v_new;
end;
$$;

comment on function public.shipper_edit_order(uuid, jsonb, text) is
  'Заказчик правит поля черновика или заказа на столе до выбора перевозчика; правка — строка журнала ORDER_EDITED, откликнувшимся — уведомление.';

revoke all on function public.shipper_edit_order(uuid, jsonb, text) from public, anon;
grant execute on function public.shipper_edit_order(uuid, jsonb, text) to authenticated;
