'use server';

import { isDowntimeConflict } from '@/lib/maintenance/conflict';
import { dispatchPublishedOrder, notifyDirectOrder, wasPublished } from '@/lib/orders/dispatch';
import { revalidateOrder } from '@/lib/orders/revalidate';
import { getViewer } from '@/lib/auth/viewer';
import { getDictionary, isLocale, type Locale, defaultLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { flashError } from '@/lib/forms/flash';
import { after } from 'next/server';
import { syncCapacity } from '@/lib/capacity/load';
import { isDocsGateError } from '@/lib/forwarders/docsGate';
import { explainDualRole } from '@/lib/companies/roles';
import { quoteCents, quoteNote } from '@/lib/orders/quote';

export type MatchingState = { error: string | null };

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

/**
 * Превращает код ошибки из базы в понятный текст.
 *
 * Все отказы матчинга — это гонки: пока человек смотрел на экран, срок
 * вышел, места заняли или заказ забрал другой. Показывать код или
 * английское сообщение Postgres здесь бессмысленно.
 */
async function explain(locale: Locale, code: string | undefined, message: string | undefined, hint?: string | null) {
  const t = await getDictionary(locale);

  if (code === '23505') return t.matching.alreadyTaken;
  /*
   * 55021–55024 — правила двух ролей: свой заказ, перепродажа, подсмотр цен (25.11.2026).
   * Подсказка базы (own_route) — у компании свой заказ на этот маршрут.
   */
  const dual = explainDualRole(t, code, hint);
  if (dual) return dual;
  /* 55018 — заказчику-экспедитору нужны принятые выписка и полис (forwarder_docs_gate). */
  if (isDocsGateError({ code })) return t.docsGate.error;
  /* 55009 — есть непринятая новая редакция условий (миграция legal_reaccept). */
  if (code === '55009') return t.legal.reacceptNeeded;
  /*
   * 55001 — своя ошибка take_order: груза больше, чем берёт тягач с
   * таким числом осей. Отдельный код, а не разбор текста: сообщение из
   * базы содержит килограммы и по-русски, а перевозчику нужно сказать,
   * какая машина подойдёт.
   */
  if (code === '55001') return t.fleet.tooHeavy;
  /*
   * 55002 — контейнер не встал на шасси. Свой код, а не общий 55000, по
   * той же причине, что и вес: перевозчику нужно понять, что дело в
   * машине, а не в занятом заказе, и выбрать другую.
   */
  if (code === '55002') return t.matching.noChassis;
  /*
   * 55003 — машина не того класса или кузова не хватает по метрам. Свой
   * код по той же причине: перевозчику нужно понять, что дело в машине,
   * а не в занятом заказе, и выбрать другую.
   */
  /* «Вне работы» приходит тем же 55003 — узнаём по тексту: машина в сервисе или с дефектом, а не «не тот кузов». */
  if (code === '55003' && isDowntimeConflict({ message })) return t.maintenance.downtime.orderConflict;
  if (code === '55003') return t.matching.wrongClass;
  /* 55005 — окно группы машин заказчика ещё открыто (take_order). */
  if (code === '55005') return t.direct.groupOnly;
  if (code === '55000' && message?.includes('Мест нет')) return t.matching.noSlotsLeft;
  /* Машина без водителя или с просроченными документами — это не «время вышло». */
  if (code === '55000' && message?.includes('не допущена')) return t.matching.vehicleNotReady;
  if (code === '55000') return t.matching.tooLate;
  /* Проверка валюты (orders_zz_currency_guard): цена не в евро — только напрямую. */
  if (code === '22023' && message?.includes('только в евро')) return t.orderForm.currencyErrorRahtis;
  if (code === '22023' && message?.includes('другой валюте')) return t.orderForm.currencyErrorDirect;

  return t.matching.failed;
}

/** «Беру» — отклик перевозчика конкретной машиной. */
export async function takeOrderAction(
  _previous: MatchingState,
  formData: FormData,
): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER') {
    return { error: (await getDictionary(locale)).error.forbidden };
  }

  const supabase = await createClient();
  /* Выбор «c:<id>» — сцепка из конструктора, иначе машина как раньше. */
  const choice = String(formData.get('vehicle_id') ?? '');
  const { error } = choice.startsWith('c:')
    ? await supabase.rpc('take_order_combo', {
        p_order_id: String(formData.get('order_id') ?? ''),
        p_combo_id: choice.slice(2),
      })
    : await supabase.rpc('take_order', {
        p_order_id: String(formData.get('order_id') ?? ''),
        p_vehicle_id: choice,
      });

  revalidateOrder(locale);

  return { error: error ? await explain(locale, error.code, error.message, error.hint) : null };
}

/**
 * Отказы по запросу цены словами (25.11.2026). Места, цена, «уже выбрано»
 * — свои тексты; остальное (машина, вес, кузов, срок) — как у отклика.
 */
async function explainQuote(locale: Locale, code: string | undefined, message: string | undefined, hint?: string | null) {
  const t = await getDictionary(locale);
  if (code === '55000' && message?.includes('Мест нет')) return t.boardQuotes.noSlotsLeft;
  if (code === '55000' && message?.includes('уже выбрано')) return t.boardQuotes.notEditable;
  if (code === '22023' && message?.includes('цену')) return t.boardQuotes.priceRequired;
  if (code === 'P0002') return t.matching.tooLate;
  return explain(locale, code, message, hint);
}

/**
 * Отклик на запрос цены: машина или сцепка («c:<id>»), цена (итог в
 * валюте заказа, без НДС) и заметка. Цену разбирает quoteCents — пустая
 * или неверная не уходит в базу.
 */
export async function quoteOfferAction(_previous: MatchingState, formData: FormData): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER') return { error: t.error.forbidden };

  const price = quoteCents(String(formData.get('price') ?? ''));
  if (price === null) return { error: t.boardQuotes.priceRequired };

  const choice = String(formData.get('vehicle_id') ?? '');
  const supabase = await createClient();
  const { error } = await supabase.rpc('quote_offer', {
    p_order_id: String(formData.get('order_id') ?? ''),
    p_vehicle_id: choice.startsWith('c:') ? null : choice,
    p_combo_id: choice.startsWith('c:') ? choice.slice(2) : null,
    p_price_cents: price,
    p_note: quoteNote(String(formData.get('note') ?? '')) ?? '',
  });

  revalidateOrder(locale);
  return { error: error ? await explainQuote(locale, error.code, error.message, error.hint) : null };
}

/** Новая цена своего предложения, пока заказчик не выбрал. */
export async function updateQuoteAction(_previous: MatchingState, formData: FormData): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER') return { error: t.error.forbidden };

  const price = quoteCents(String(formData.get('price') ?? ''));
  if (price === null) return { error: t.boardQuotes.priceRequired };

  const supabase = await createClient();
  const { error } = await supabase.rpc('update_quote', {
    p_order_id: String(formData.get('order_id') ?? ''),
    p_price_cents: price,
    p_note: quoteNote(String(formData.get('note') ?? '')) ?? '',
  });

  revalidateOrder(locale);
  return { error: error ? await explainQuote(locale, error.code, error.message, error.hint) : null };
}

/** Перевозчик снимает своё предложение, пока заказчик не выбрал. */
export async function withdrawQuoteAction(_previous: MatchingState, formData: FormData): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER') return { error: t.error.forbidden };

  const supabase = await createClient();
  const { error } = await supabase.rpc('withdraw_quote', {
    p_order_id: String(formData.get('order_id') ?? ''),
  });

  revalidateOrder(locale);
  return { error: error ? await explainQuote(locale, error.code, error.message, error.hint) : null };
}

/**
 * Перевозчик отзывает свой отклик с фиксированной ценой или ценой за км,
 * пока заказчик не выбрал (withdraw_offer, прогон 08.12.2026, O3).
 */
export async function withdrawOfferAction(_previous: MatchingState, formData: FormData): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER') return { error: t.error.forbidden };

  const supabase = await createClient();
  const { error } = await supabase.rpc('withdraw_offer', {
    p_order_id: String(formData.get('order_id') ?? ''),
  });

  revalidateOrder(locale);
  return { error: error ? await explainQuote(locale, error.code, error.message, error.hint) : null };
}

/**
 * Перевозчик берёт заказ, предложенный группе машин заказчика: первый
 * получает, сразу подтверждено (group_take_order).
 */
export async function groupTakeAction(
  _previous: MatchingState,
  formData: FormData,
): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER') {
    return { error: (await getDictionary(locale)).error.forbidden };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('group_take_order', {
    p_order_id: String(formData.get('order_id') ?? ''),
    p_vehicle_id: String(formData.get('vehicle_id') ?? ''),
  });

  revalidateOrder(locale);

  if (!error) return { error: null };

  /*
   * 55000 здесь — заказ взяла другая машина группы или окно закрылось. Он
   * тут же уходит со стола вместе с карточкой, и отказ в её состоянии
   * никто бы не увидел: заказ молча исчезал (прогон 13.10.2026). Поэтому
   * всплывающим сообщением, которое переживает перерисовку.
   */
  await flashError(
    error.code === '55000'
      ? (await getDictionary(locale)).direct.groupGone
      : /* Заказчик — экспедитор без принятых документов: объясняем перевозчику, а не «заказчику». */
        isDocsGateError(error)
        ? (await getDictionary(locale)).docsGate.carrierError
        : await explain(locale, error.code, error.message, error.hint),
  );
  return { error: null };
}

/**
 * Выбор заказчиком одного отклика из трёх.
 *
 * Отказ базы возвращается человеку. Раньше оба действия ниже молчали:
 * если срок вышел или машина перестала быть допущенной, кнопка просто
 * ничего не делала (прогон 13.10.2026).
 */
export async function chooseOfferAction(
  _previous: MatchingState,
  formData: FormData,
): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));

  const supabase = await createClient();
  const offerId = String(formData.get('offer_id') ?? '');
  /*
   * Запрос цены: выбор по той цене, что была на экране (choose_quote).
   * Перевозчик мог поменять её, пока страница была открыта, — тогда отказ
   * и свежая цена после обновления, а не заказ по сумме, которую
   * заказчик не видел (ревью 25.11.2026).
   */
  const shownPrice = Number(formData.get('price_cents') ?? '');
  const quoted = formData.has('price_cents') && Number.isInteger(shownPrice) && shownPrice > 0;
  const { error } = quoted
    ? await supabase.rpc('choose_quote', { p_offer_id: offerId, p_price_cents: shownPrice })
    : await supabase.rpc('choose_offer', { p_offer_id: offerId });

  revalidateOrder(locale);

  if (error?.code === '55000' && error.message?.includes('Цена предложения изменилась')) {
    return { error: (await getDictionary(locale)).boardQuotes.priceChanged };
  }
  /*
   * Машина отклика стала недопущенной или вне работы в дни заказа
   * (choose_offer, прогон 08.12.2026, O3): заказчику — выбрать другое
   * предложение, а не перевозчичье «ваша машина не готова».
   */
  if ((error?.code === '55000' && error.message?.includes('Машина отклика')) || error?.code === '55003') {
    return { error: (await getDictionary(locale)).matching.offerVehicleUnavailable };
  }
  return { error: error ? await explain(locale, error.code, error.message, error.hint) : null };
}

/** Подтверждение работы выбранным перевозчиком. */
export async function confirmOrderAction(
  _previous: MatchingState,
  formData: FormData,
): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));

  const supabase = await createClient();
  const { error } = await supabase.rpc('confirm_order', {
    p_order_id: String(formData.get('order_id') ?? ''),
  });

  /* Рейс подтверждён — догрузы машины пересчитываются (автопубликация — сразу). */
  const viewer = await getViewer();
  if (!error && viewer.status === 'ready' && viewer.role === 'CARRIER' && viewer.company) {
    const companyId = viewer.company.id;
    after(() => syncCapacity([companyId]).then(() => undefined, (e: unknown) => console.error('capacity sync:', e)));
  }

  revalidateOrder(locale);

  return { error: error ? await explain(locale, error.code, error.message, error.hint) : null };
}

/**
 * Откат до старта: доступен обеим сторонам (ТЗ §6).
 *
 * После прямого назначения откат — первый выход заказа на общий стол, и
 * перевозчики страны забора получают его письмом, как новую публикацию.
 * Уведомления в кабинеты пишет триггер; здесь только почтовый дубль.
 */
export async function cancelOrderAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const orderId = String(formData.get('order_id') ?? '');

  const published = await wasPublished(orderId);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('cancel_order', { p_order_id: orderId });
  if (error) await flashError(await explain(locale, error.code, error.message, error.hint));

  if (!published && data?.status === 'OPEN') await dispatchPublishedOrder(orderId);

  revalidateOrder(locale);
}

export type DirectState = { error: string | null; done: boolean };

/**
 * Заказ со стола, на который ещё никто не откликнулся, — знакомой машине.
 *
 * Ошибки те же, что у публикации напрямую: машина перестала быть
 * знакомой, не выходит на рейсы или не подходит заказу. Плюс гонка:
 * пока заказчик выбирал машину, на заказ откликнулись.
 */
export async function directAssignAction(
  _previous: DirectState,
  formData: FormData,
): Promise<DirectState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'SHIPPER') {
    return { error: t.error.forbidden, done: false };
  }

  const orderId = String(formData.get('order_id') ?? '');
  const vehicleId = String(formData.get('vehicle_id') ?? '');
  if (!vehicleId) return { error: t.direct.chooseVehicle, done: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc('direct_assign_order', {
    p_order_id: orderId,
    p_vehicle_id: vehicleId,
  });

  if (error) {
    const message =
      explainDualRole(t, error.code, error.hint) ??
      (isDocsGateError(error)
        ? t.docsGate.error
        : error.code === '55009'
        ? t.legal.reacceptNeeded
        : error.code === '42501'
          ? t.direct.notKnown
          : error.code === '55004'
            ? t.direct.unavailable
            : isDowntimeConflict(error)
              ? t.maintenance.downtime.orderConflict
            : error.code === '55001' || error.code === '55002' || error.code === '55003'
              ? t.direct.notFit
              : error.code === '55000'
                ? t.direct.hasOffers
                : error.code === '22023' && error.message.includes('только в евро')
                  ? t.orderForm.currencyErrorRahtis
                  : t.matching.failed);
    return { error: message, done: false };
  }

  await notifyDirectOrder(orderId);

  revalidateOrder(locale);
  return { error: null, done: true };
}

/**
 * Прицеп своего рейса (этап B конструктора): поставить, сменить или снять.
 * Подходит ли прицеп машине и кузову заказа, решает база (carrier_set_trip_trailer).
 */
export async function setTripTrailerAction(_previous: MatchingState, formData: FormData): Promise<MatchingState> {
  const locale = toLocale(formData.get('locale'));
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER') {
    return { error: (await getDictionary(locale)).error.forbidden };
  }
  const supabase = await createClient();
  const trailer = String(formData.get('trailer_id') ?? '');
  const { error } = await supabase.rpc('carrier_set_trip_trailer', {
    p_order_id: String(formData.get('order_id') ?? ''),
    p_trailer_id: (trailer || null) as string,
  });
  revalidateOrder(locale);
  return { error: error ? await explain(locale, error.code, error.message, error.hint) : null };
}
