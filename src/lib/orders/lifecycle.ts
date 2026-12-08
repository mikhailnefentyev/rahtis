'use server';

import { parseMoneyCents } from '@/lib/money/amount';
import { revalidateOrder, revalidateOrderFinished } from '@/lib/orders/revalidate';
import { getViewer } from '@/lib/auth/viewer';
import { getDictionary, isLocale, type Locale, defaultLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { dispatchPublishedOrder, wasPublished } from '@/lib/orders/dispatch';

/**
 * Что делать, когда всё пошло не так.
 *
 * До сих пор у заказа был один способ уйти из работы — доехать. Заказ,
 * опубликованный по ошибке, висел на столе; перевозчик со сломанной
 * машиной не мог отказаться; заказчик, увидевший неверный километраж, не
 * мог исправить ни цену, ни заказ.
 *
 * Четыре действия закрывают это, и все четыре пишут в журнал заказа —
 * тот же, в котором живут правки маршрута. Одна лента на все события
 * рейса, а не три: спор о том, почему рейс сорвался и откуда взялась
 * сумма, разбирается по одной странице.
 *
 * Права проверяют функции базы, а не эти обёртки: они security definer,
 * и проверка в приложении была бы вторым источником правды, который
 * однажды разойдётся с первым.
 */

export type LifecycleState = { error: string | null; done: boolean };

const idle: LifecycleState = { error: null, done: false };

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

const str = (form: FormData, key: string): string => String(form.get(key) ?? '').trim();

/**
 * Отказ базы человеческим языком.
 *
 * Сообщения кода 55000 показываются как есть: их пишет та же функция,
 * которая знает, почему отказала, — «выполненный рейс снять нельзя», «к
 * заказу приложены документы». Заменить их общей фразой значило бы
 * отнять единственную подсказку, что делать дальше.
 */
async function explain(
  locale: Locale,
  code: string | undefined,
  message: string | undefined,
): Promise<string> {
  const t = await getDictionary(locale);

  if (code === '42501') return t.lifecycle.notAllowed;
  if (code === 'P0002') return t.lifecycle.notFound;
  /* 55011 — reprice_order: после назначения перевозчика ставку только повышают. */
  if (code === '55011') return t.lifecycle.noLowering;
  /* 55012 — abandon_order, withdraw_order: после первой пройденной точки рейс не отменяется. */
  if (code === '55012') return t.lifecycle.started;
  /* 55013 — abandon_order: отказ от рейса без причины. */
  if (code === '55013') return t.lifecycle.reasonNeeded;
  /* 55041 — reprice_order: отклики поданы на прежнюю цену (прогон 08.12.2026, O2). */
  if (code === '55041') return t.lifecycle.offersPending;
  /* 55042 — reprice_order: запрос цены до выбора — цена заказа = цена выбранного предложения (O9). */
  if (code === '55042') return t.lifecycle.quoteNoReprice;
  /*
   * Текст ошибки базы — по-русски, для разработчика: на экран финскому
   * пользователю он не идёт (прогон 26.09.2026). Причина остаётся в журнале.
   */
  if (code === '55000') {
    console.warn('[orders] отказ 55000:', message);
    return t.lifecycle.failed;
  }

  /*
   * Незнакомый код — это наша поломка, а не действие пользователя, и
   * молчать о ней нельзя. Так и вышло с отказом от рейса: функция падала
   * на приведении типа (42804), человек видел «попробуйте ещё раз», и в
   * логах не оставалось ничего. Общая фраза остаётся — показывать код
   * Postgres перевозчику незачем, — но сама ошибка теперь доезжает до
   * журнала площадки.
   */
  console.error('lifecycle: неизвестный отказ базы:', code, message);

  return t.lifecycle.failed;
}

/* ── Снятие заказа ──────────────────────────────────────────────── */

/**
 * Заказ уходит из работы совсем.
 *
 * Не то же, что откат (cancelOrderAction): откат возвращает заказ на
 * стол — «пусть возьмёт другой», — а снятие означает «везти не надо».
 * Две кнопки, а не одна: заказчик, нажавший «отмена» с намерением снять
 * груз, получил бы его обратно на стол и новые отклики.
 */
export async function withdrawOrderAction(
  _previous: LifecycleState,
  formData: FormData,
): Promise<LifecycleState> {
  const locale = toLocale(formData.get('locale'));

  const viewer = await getViewer();
  if (viewer.status !== 'ready') {
    return { error: (await getDictionary(locale)).error.forbidden, done: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('withdraw_order', {
    p_order_id: str(formData, 'order_id'),
    p_reason: str(formData, 'reason'),
  });

  if (error) return { error: await explain(locale, error.code, error.message), done: false };

  revalidateOrderFinished(locale);
  return { ...idle, done: true };
}

/* ── Отказ перевозчика ──────────────────────────────────────────── */

/**
 * Перевозчик отказывается от взятого рейса.
 *
 * Куда уйдёт заказ, решает база по состоянию груза: нетронутый рейс
 * возвращается на стол, начатый снимается. Приложение этого не выбирает
 * и не показывает выбор — иначе перевозчик решал бы за заказчика, можно
 * ли ещё передать рейс другому.
 */
export async function abandonOrderAction(
  _previous: LifecycleState,
  formData: FormData,
): Promise<LifecycleState> {
  const locale = toLocale(formData.get('locale'));

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER') {
    return { error: (await getDictionary(locale)).error.forbidden, done: false };
  }

  const orderId = str(formData, 'order_id');
  /* Причину читает заказчик, у которого рейс вернулся на стол, — без неё отказ не принимается. */
  if (str(formData, 'reason').length < 3) {
    return { error: (await getDictionary(locale)).lifecycle.reasonNeeded, done: false };
  }
  /* Отказ от прямого назначения — первый выход заказа на стол, см. cancelOrderAction. */
  const published = await wasPublished(orderId);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('abandon_order', {
    p_order_id: orderId,
    p_reason: str(formData, 'reason'),
  });

  if (error) return { error: await explain(locale, error.code, error.message), done: false };

  if (!published && data?.status === 'OPEN') await dispatchPublishedOrder(orderId);

  revalidateOrderFinished(locale);
  return { ...idle, done: true };
}

/* ── Пересчёт пробега и цены ────────────────────────────────────── */

/**
 * Новый пробег и подтянувшаяся за ним ставка.
 *
 * Оба числа приходят из формы, потому что заказчик их видел: экран
 * показывает «было 836 км / 900 €, стало 937 км / 1008 €», и в базу
 * едет ровно то, что человек принял. Пересчитать здесь заново значило бы
 * записать не то, что было показано.
 *
 * Ставку заказчик может и переписать: подсказка предлагает цену по
 * прежней €/км, но последнее слово о деньгах остаётся за тем, кто платит.
 */
export async function repriceOrderAction(
  _previous: LifecycleState,
  formData: FormData,
): Promise<LifecycleState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready') {
    return { error: t.error.forbidden, done: false };
  }

  const km = Number.parseInt(str(formData, 'distance_km').replace(/\D/g, ''), 10);
  /* Сумма в валюте заказа (она не меняется): знак «€», «zł», «kr» не важен. */
  /* Общий разбор: «1.200,50» — 1200,50, «1.200» не угадывается (22.11.2026). */
  const rateCents = parseMoneyCents(str(formData, 'rate'));

  if (!Number.isFinite(km) || km <= 0 || rateCents === null) {
    return { error: t.validation.positiveNumber, done: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('reprice_order', {
    p_order_id: str(formData, 'order_id'),
    p_distance_km: km,
    p_rate_cents: rateCents,
  });

  if (error) return { error: await explain(locale, error.code, error.message), done: false };

  revalidateOrder(locale);
  return { ...idle, done: true };
}

/* ── Удаление ───────────────────────────────────────────────────── */

/**
 * Настоящее удаление, только оператором.
 *
 * Нужно для пробных и ошибочных заказов, которые иначе копятся в базе
 * навсегда. Границы — в базе: удаляется только то, по чему ничего не
 * произошло. Снятый заказ остаётся снятым; удаление означает, что заказа
 * не было вовсе.
 */
export async function deleteOrderAction(
  _previous: LifecycleState,
  formData: FormData,
): Promise<LifecycleState> {
  const locale = toLocale(formData.get('locale'));

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') {
    return { error: (await getDictionary(locale)).error.forbidden, done: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('delete_order', {
    p_order_id: str(formData, 'order_id'),
  });

  if (error) return { error: await explain(locale, error.code, error.message), done: false };

  revalidateOrder(locale);
  return { ...idle, done: true };
}
