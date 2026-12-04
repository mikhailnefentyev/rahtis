/**
 * Что заказчик может править в своём заказе — и как (25.11.2026).
 *
 * Заказчик не нашёл, как исправить заказ: правка маршрута пряталась в
 * раскрытой карточке под откликами и картой, а у черновика её не было
 * вовсе. Здесь одно правило на кнопку «Muokkaa» в строке списка, на
 * кнопку в шапке карточки и на раздел правки внутри неё — чтобы они не
 * разошлись.
 *
 * Модуль чистый (без '@/…'): его проверяют node-тесты (orderEdit.test.mjs).
 */

/**
 * Стадия правки.
 *
 *   'details'  — черновик или заказ на столе без выбранного перевозчика:
 *                поля заказа (груз, цена, свой номер, примечание) и точки.
 *                Поля правит public.shipper_edit_order.
 *   'offers'   — отклики пришли (REQUESTED): только точки; поля заказа
 *                стоят, чтобы отклики были на один и тот же рейс.
 *   'assigned' — перевозчик выбран (AWAIT_DRIVER, IN_PROGRESS): только
 *                непройденные точки, цена — предложением.
 *   null       — править нечего: закрыт, снят или все точки пройдены.
 */
export type EditStage = 'details' | 'offers' | 'assigned';

export function orderEditStage(input: {
  status: string;
  /** Есть ли назначенный отклик (offers.is_assigned). */
  assigned: boolean;
  /** Сколько точек ещё не пройдено. */
  pendingStops: number;
}): EditStage | null {
  const { status, assigned, pendingStops } = input;

  if (status === 'DRAFT') return 'details';
  if (status === 'OPEN' && !assigned) return 'details';

  /* Дальше правятся только точки — значит, нужны непройденные. */
  if (pendingStops === 0) return null;
  if (status === 'OPEN' || status === 'REQUESTED') return assigned ? 'assigned' : 'offers';
  if (status === 'AWAIT_DRIVER' || status === 'IN_PROGRESS') return 'assigned';
  return null;
}

/** Какие поля заказа показывает форма — по единице и режиму цены. */
export function editableDetailFields(order: {
  haul_kind: string;
  pricing_mode: string | null;
}): {
  unit: boolean;
  ldm: boolean;
  price: 'FIXED' | 'PER_KM' | null;
} {
  const unit = order.haul_kind === 'TRAILER' || order.haul_kind === 'CONTAINER';
  const ldm = order.haul_kind === 'VAN' || order.haul_kind === 'TRUCK' || order.haul_kind === 'SEMI';
  /* Цену стройки считает объект (ставка × ориентир) — здесь её не правят. */
  /* У запроса цены до выбора цены нет — её предлагают перевозчики (25.11.2026). */
  const price =
    order.haul_kind === 'TIPPER' || order.pricing_mode === 'QUOTE' ? null : order.pricing_mode === 'PER_KM' ? 'PER_KM' : 'FIXED';
  return { unit, ldm, price };
}

export type DetailsError = 'positive' | 'ldm' | 'plate';

/**
 * Патч для shipper_edit_order из полей формы.
 *
 * read(key) возвращает null, если поля в форме не было, — такой ключ в
 * патч не попадает (база отличает «не трогал» от «стёр»). Деньги
 * разбирает parseMoney — общий разборщик сумм приложения
 * (lib/money/amount), он передаётся снаружи, чтобы модуль оставался
 * чистым.
 *
 * Проверки — те же, что при публикации и что повторит база: метры
 * больше нуля и не больше 20, цена и ставка за км больше нуля (ставка —
 * не больше 1000 за км), номер единицы — 4–15 знаков A–Z, 0–9 и дефис
 * после снятия пробелов (orders_trailer_plate_format).
 */
export function buildDetailsPatch(
  read: (key: string) => string | null,
  parseMoney: (value: string) => number | null,
): { patch: Record<string, string | number> } | { error: DetailsError } {
  const patch: Record<string, string | number> = {};

  for (const key of ['shipper_ref', 'comment', 'trailer'] as const) {
    const value = read(key);
    if (value !== null) patch[key] = value.trim();
  }

  const plate = read('trailer_plate');
  if (plate !== null) {
    const clean = plate.toUpperCase().replace(/\s+/g, '');
    if (clean !== '' && !/^[A-Z0-9-]{4,15}$/.test(clean)) return { error: 'plate' };
    patch.trailer_plate = clean;
  }

  const ldm = read('ldm');
  if (ldm !== null) {
    const value = Number(ldm.trim().replace(',', '.'));
    if (ldm.trim() === '' || !Number.isFinite(value) || value <= 0 || value > 20) return { error: 'ldm' };
    patch.ldm = String(value);
  }

  const rate = read('rate');
  if (rate !== null) {
    const cents = parseMoney(rate.trim());
    if (!cents || cents <= 0) return { error: 'positive' };
    patch.rate_cents = cents;
  }

  const perKm = read('rate_per_km');
  if (perKm !== null) {
    const cents = parseMoney(perKm.trim());
    /* Как orders_rate_per_km (под форинт — 20261213100200_huf_limits). */
    if (!cents || cents <= 0 || cents > 10_000_000) return { error: 'positive' };
    patch.rate_per_km_cents = cents;
  }

  return { patch };
}
