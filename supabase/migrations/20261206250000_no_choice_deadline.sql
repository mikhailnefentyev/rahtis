-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · у выбора заказчика нет срока, отказ выбранного не стирает
-- остальные отклики (25.11.2026)
--
-- Решения владельца 25.11.2026.
--
-- 1. Для всех заказов стола (FIXED и PER_KM — как уже у запроса цены
--    QUOTE): после первого отклика у заказчика нет срока на выбор.
--    Отклики ждут, пока заказчик выберет один или откатит заказ.
--
--    Было: take_order / take_order_combo ставили REQUESTED и
--    deadline_at = первый отклик + 15 минут; release_expired_order (и
--    задание expire_order_deadlines раз в минуту) по истечении возвращали
--    заказ в OPEN и удаляли ВСЕ отклики.
--    Стало: REQUESTED всегда без deadline_at (уже стоящие сроки
--    снимаются); 15 минут остаются только у выбранного перевозчика на
--    подтверждение (AWAIT_DRIVER после choose_offer).
--
-- 2. Выбранный перевозчик не подтвердил за 15 минут или отказался сам
--    (cancel_order перевозчиком или водителем в AWAIT_DRIVER).
--    Было: заказ в OPEN, все отклики удалены, заказчику order.released.
--    Стало (app.drop_chosen_offer): удаляется только выбранный отклик,
--    назначение снимается; остались другие отклики — заказ снова
--    REQUESTED (без срока), заказчику новое уведомление offer.lapsed
--    («выберите другое предложение»); не осталось — OPEN, как раньше
--    (order.released). Перевозчику и водителю — order.released, как
--    раньше. Вебхук: переход AWAIT_DRIVER → REQUESTED тоже даёт
--    order.reopened (интеграция уже получила order.taken).
--
--    Откат заказчиком («вернуть на стол») не меняется: все отклики
--    снимаются, заказ в OPEN. Прямое назначение, группа и свой рейс
--    других откликов не имеют — для них итог прежний (OPEN или, у своего
--    рейса, CANCELLED триггером own_order_never_open).
--
-- Что не меняется и почему:
--   · стол (desk_orders) показывает REQUESTED, пока мест меньше лимита
--     (app.order_offer_limit) — после снятия выбранного место
--     освобождается, заказ снова виден с этим числом мест;
--   · рассылка о новых заказах (20261206230000) срабатывает только на
--     первый выход на стол (published_at пуст) и после окна группы —
--     возврат в REQUESTED или OPEN её не повторяет;
--   · удаление выбранного отклика идёт ПОСЛЕ снятия назначения: иначе
--     ON DELETE SET NULL обнулил бы chosen_offer_id при живом назначении
--     и сторона договора пересчиталась бы раньше времени.
--
-- Функции правятся по месту (pg_get_functiondef + replace) — их тела
-- менялись многими миграциями, последняя — 20261206240000; место правки
-- обязано найтись, иначе миграция падает. release_expired_order
-- определялась один раз (20260817130000) — переписана целиком.
-- ═══════════════════════════════════════════════════════════════════


-- ── 1. Снять выбранный отклик ──────────────────────────────────────

/*
 * Выбранный перевозчик не подтвердил вовремя или отказался. Снимается
 * назначение и удаляется только выбранный отклик; остальные ждут выбора
 * заказчика. Вызывающий уже держит строку заказа (for update).
 */
create or replace function app.drop_chosen_offer(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_chosen uuid;
  v_left integer;
begin
  select * into v_order from public.orders where id = p_order_id for update;

  if v_order.id is null then
    return null;
  end if;

  v_chosen := v_order.chosen_offer_id;

  select count(*) into v_left
  from public.order_offers f
  where f.order_id = p_order_id
    and f.id is distinct from v_chosen;

  if v_left > 0 then
    update public.orders
    set status = 'REQUESTED'::public.order_status,
        deadline_at = null,
        chosen_offer_id = null,
        assigned_company_id = null,
        assigned_vehicle_id = null
    where id = p_order_id
    returning * into v_order;
  else
    update public.orders
    set status = 'OPEN'::public.order_status,
        deadline_at = null,
        chosen_offer_id = null,
        assigned_company_id = null,
        assigned_vehicle_id = null
    where id = p_order_id
    returning * into v_order;
  end if;

  if v_chosen is not null then
    delete from public.order_offers where id = v_chosen;
  end if;

  return v_order;
end;
$$;

comment on function app.drop_chosen_offer(uuid) is
  'Выбранный перевозчик не подтвердил или отказался: удаляется только его отклик; есть другие — REQUESTED без срока, нет — OPEN (25.11.2026).';

revoke all on function app.drop_chosen_offer(uuid) from public, anon, authenticated;


-- ── 2. Истёкший срок ───────────────────────────────────────────────

/*
 * Тело из 20260817130000. Срок теперь бывает только у выбранного
 * перевозчика (AWAIT_DRIVER): истёк — app.drop_chosen_offer. У REQUESTED
 * срока нет; если он остался от прежних правил, он просто снимается,
 * отклики не трогаются.
 *
 * Вызывается в начале каждой операции над заказом и заданием
 * expire_order_deadlines — правильность от расписания не зависит.
 */
create or replace function app.release_expired_order(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;

  if v_order.id is null then
    return null;
  end if;

  if not app.order_deadline_passed(v_order.status, v_order.deadline_at) then
    return v_order;
  end if;

  if v_order.status = 'REQUESTED' then
    update public.orders
    set deadline_at = null
    where id = p_order_id
    returning * into v_order;
    return v_order;
  end if;

  return app.drop_chosen_offer(p_order_id);
end;
$$;

comment on function app.release_expired_order(uuid) is
  'Выбранный перевозчик не подтвердил за 15 минут: снимается только его отклик, заказ — к выбору заказчика (REQUESTED) или на стол (OPEN). Идемпотентна (25.11.2026).';

comment on function public.expire_order_deadlines() is
  'Для планировщика: снимает выбор перевозчиков, не подтвердивших за 15 минут (app.release_expired_order). У выбора заказчика срока нет (25.11.2026).';


-- ── 3. Правки живых функций по месту ───────────────────────────────

do $$
declare
  v_def text;
  v_new text;
  v_sig text;
begin
  /*
   * Отклик: REQUESTED без срока. take_order (тело 20261001100000 с
   * правкой 20261206240000) и take_order_combo (20261028230000 с той же
   * правкой).
   */
  foreach v_sig in array array['public.take_order(uuid, uuid)', 'public.take_order_combo(uuid, uuid)'] loop
    v_def := replace(pg_get_functiondef(v_sig::regprocedure), E'\r\n', E'\n');
    v_new := replace(v_def,
      E'   * Отсчёт запускает первый отклик и дальше не сдвигается: пятнадцать\n   * минут даётся заказчику на решение, а не каждому новому отклику.\n',
      E'   * Срока на выбор у заказчика нет (решение владельца 25.11.2026):\n   * отклики ждут, пока он выберет один или откатит заказ.\n');
    v_new := replace(v_new,
      'deadline_at = coalesce(deadline_at, now() + interval ''15 minutes'')',
      'deadline_at = null');
    if position('interval ''15 minutes''' in v_new) > 0 or v_new = v_def then
      raise exception '%: место правки не найдено', v_sig;
    end if;
    execute v_new;
  end loop;

  /*
   * Выбор: отклик мог исчезнуть, пока снимался истёкший выбор (это был
   * выбранный и не подтвердивший). Тогда — «не найден», а не ошибка
   * внешнего ключа.
   */
  v_def := replace(pg_get_functiondef('public.choose_offer(uuid)'::regprocedure), E'\r\n', E'\n');
  if position('Отклик уже снят.' in v_def) = 0 then
    v_new := replace(v_def,
      E'  v_order := app.release_expired_order(v_offer.order_id);\n',
      E'  v_order := app.release_expired_order(v_offer.order_id);\n\n  if not exists (select 1 from public.order_offers f where f.id = p_offer_id) then\n    raise exception ''Отклик уже снят.'' using errcode = ''P0002'';\n  end if;\n');
    if v_new = v_def then
      raise exception 'choose_offer: место правки не найдено';
    end if;
    execute v_new;
  end if;

  /*
   * Отказ выбранного перевозчика или водителя до подтверждения — как
   * истёкший срок: снимается только его отклик. Откат заказчиком — как
   * раньше, все отклики и OPEN. Тело из 20260921130000.
   */
  v_def := replace(pg_get_functiondef('public.cancel_order(uuid)'::regprocedure), E'\r\n', E'\n');
  if position('app.drop_chosen_offer(p_order_id)' in v_def) = 0 then
    v_new := replace(v_def,
      E'  delete from public.order_offers where order_id = p_order_id;\n\n  update public.orders\n  set status = ''OPEN'',',
      E'  if v_order.status = ''AWAIT_DRIVER'' and v_order.shipper_company_id is distinct from v_company_id then\n    return app.drop_chosen_offer(p_order_id);\n  end if;\n\n  delete from public.order_offers where order_id = p_order_id;\n\n  update public.orders\n  set status = ''OPEN'',');
    if v_new = v_def then
      raise exception 'cancel_order: место правки не найдено';
    end if;
    execute v_new;
  end if;

  /*
   * Уведомления (тело 20260921130000 с правкой 20261007100000): выбор
   * снят, а другие отклики остались — заказчику offer.lapsed, бывшему
   * выбранному и его водителю — order.released, как при возврате на стол.
   */
  v_def := replace(pg_get_functiondef('app.on_order_status()'::regprocedure), E'\r\n', E'\n');
  if position('''offer.lapsed''' in v_def) = 0 then
    v_new := replace(v_def,
      E'  /*\n   * Рейс снят.\n',
      $b$  /*
   * Выбранный перевозчик не подтвердил или отказался, а другие отклики
   * остались (25.11.2026): заказчик выбирает следующий.
   */
  elsif new.status = 'REQUESTED' and old.status = 'AWAIT_DRIVER' then
    perform app.notify_event(
      new.shipper_company_id,
      'ORDER',
      'offer.lapsed',
      jsonb_build_object('ref', new.ref),
      '/shipper/orders'
    );

    if old.assigned_company_id is not null then
      perform app.notify_event(
        old.assigned_company_id,
        'ORDER',
        'order.released',
        jsonb_build_object('ref', new.ref),
        '/carrier/desk'
      );
    end if;

    perform app.notify_driver(
      old.assigned_driver_id,
      'order.released',
      jsonb_build_object('ref', new.ref),
      new.id
    );

  /*
   * Рейс снят.
$b$);
    if v_new = v_def then
      raise exception 'on_order_status: место правки не найдено';
    end if;
    execute v_new;
  end if;

  /* Вебхук (тело 20260929190000): выбор снят, заказ снова ждёт выбора — order.reopened. */
  v_def := replace(pg_get_functiondef('app.webhook_order_status()'::regprocedure), E'\r\n', E'\n');
  if position('new.status = ''REQUESTED'' and old.status = ''AWAIT_DRIVER''' in v_def) = 0 then
    v_new := replace(v_def,
      E'    when new.status = ''OPEN'' and old.status in (''REQUESTED'', ''AWAIT_DRIVER'', ''IN_PROGRESS'') then ''order.reopened''\n',
      E'    when new.status = ''OPEN'' and old.status in (''REQUESTED'', ''AWAIT_DRIVER'', ''IN_PROGRESS'') then ''order.reopened''\n    when new.status = ''REQUESTED'' and old.status = ''AWAIT_DRIVER'' then ''order.reopened''\n');
    if v_new = v_def then
      raise exception 'webhook_order_status: место правки не найдено';
    end if;
    execute v_new;
  end if;
end;
$$;


-- ── 4. Уже идущие сроки выбора ─────────────────────────────────────

/* Заказы, ждущие выбора по прежним правилам, — без срока, отклики остаются. */
update public.orders
set deadline_at = null
where status = 'REQUESTED'
  and deadline_at is not null;
