/**
 * Письмо-сводка о новых заказах стола (решение владельца 25.11.2026).
 *
 * Здесь только чистая логика, без базы и без server-only, — её проверяет
 * npm test. Кому писать и когда, решает база (app.dispatch_audience и
 * public.new_order_digest_take, миграция 20261206230000); функции
 * isBoardRecipient и canSendDigest ниже — те же правила словами кода, по
 * ним тесты сверяют задуманное поведение. Меняя правило в базе, меняйте и
 * здесь.
 */

/** Заказ в строке письма: то, что отдаёт app.board_order_card. */
export type DigestCard = {
  id: string;
  ref: string;
  haul_kind: string | null;
  container_feet: number | null;
  ldm: number | string | null;
  cargo_weight_kg: number | null;
  trailer: string | null;
  required_body: string | null;
  distance_km: number | null;
  rate_cents: number | null;
  /* Режим цены (20261206240000): у запроса цены вместо суммы — «Hintapyyntö». */
  pricing_mode?: string | null;
  currency: string | null;
  pickup_city: string | null;
  pickup_country: string | null;
  pickup_date: string | null;
  pickup_time: string | null;
  end_city: string | null;
  end_country: string | null;
};

/** Больше строк письмо не показывает: остальное — «и ещё N» и ссылка на стол. */
export const DIGEST_MAX_ROWS = 20;

/** Не чаще одного письма компании за этот срок. */
export const DIGEST_INTERVAL_MS = 60 * 60 * 1000;

/** Мест на заказе: после трёх откликов он на столе, но взять его уже нельзя. */
export const DESK_OFFER_LIMIT = 3;
/** У запроса цены мест 10 (app.order_offer_limit, 20261206240000). */
export const QUOTE_OFFER_LIMIT = 10;

/** «Tampere (FI)»; без города — прочерк, без страны — один город. */
export function place(city: string | null, country: string | null): string {
  const name = city?.trim() || '—';
  const code = country?.trim().toUpperCase();
  return code ? `${name} (${code})` : name;
}

/** «Tampere (FI) → Tallinn (EE)»; без конца маршрута — город забора. */
export function routeText(card: Pick<DigestCard, 'pickup_city' | 'pickup_country' | 'end_city' | 'end_country'>): string {
  const from = place(card.pickup_city, card.pickup_country);
  const to = card.end_city ? place(card.end_city, card.end_country) : from;
  return `${from} → ${to}`;
}

/**
 * Единица и груз словами: «Kontti 40 ft», «Pakettiauto · Kapelli · 1,2 ldm · 800 kg»,
 * номер полуприцепа. Подписи — из словаря кабинета.
 */
export function unitText(
  card: Pick<DigestCard, 'haul_kind' | 'container_feet' | 'ldm' | 'cargo_weight_kg' | 'trailer' | 'required_body'>,
  labels: { haulKind: Record<string, string>; bodies: Record<string, string> },
): string | null {
  const kind = card.haul_kind ? (labels.haulKind[card.haul_kind] ?? null) : null;

  if (card.haul_kind === 'CONTAINER') {
    return card.container_feet ? `${kind} ${card.container_feet} ft` : kind;
  }

  if (card.haul_kind === 'TRAILER') {
    return card.trailer ?? kind;
  }

  const parts: string[] = [];
  if (kind) parts.push(kind);
  if (card.required_body && labels.bodies[card.required_body]) parts.push(labels.bodies[card.required_body]);
  if (card.ldm != null && card.ldm !== '' && Number(card.ldm) > 0) parts.push(`${String(card.ldm).replace('.', ',')} ldm`);
  if (card.cargo_weight_kg) parts.push(`${card.cargo_weight_kg} kg`);
  return parts.length ? parts.join(' · ') : null;
}

/**
 * Что войдёт в письмо: без повторов, по дате забора (без даты — в конце),
 * при равной дате — по номеру; не больше max строк, остаток — числом.
 */
export function digestPlan(cards: DigestCard[], max = DIGEST_MAX_ROWS): { shown: DigestCard[]; more: number } {
  const seen = new Set<string>();
  const unique = cards.filter((c) => {
    if (!c || !c.id || seen.has(c.id)) return false;
    seen.add(c.id);
    return true;
  });

  unique.sort((a, b) => {
    if (a.pickup_date !== b.pickup_date) {
      if (!a.pickup_date) return 1;
      if (!b.pickup_date) return -1;
      return a.pickup_date < b.pickup_date ? -1 : 1;
    }
    return a.ref.localeCompare(b.ref);
  });

  const limit = Math.max(1, max);
  return { shown: unique.slice(0, limit), more: Math.max(0, unique.length - limit) };
}

/** Пора ли компании письмо: первого не было или прошлое ушло час назад и раньше. */
export function canSendDigest(lastSentAt: Date | null, now: Date): boolean {
  return !lastSentAt || now.getTime() - lastSentAt.getTime() >= DIGEST_INTERVAL_MS;
}

/** Заказ глазами рассылки. */
export type BoardOrder = {
  status: string;
  shipperCompanyId: string;
  offers: string[];
  deadlinePassed: boolean;
  /** Окно группы ещё открыто — заказ видят только перевозчики машин группы. */
  groupOpen: boolean;
  groupCompanyIds: string[];
  isTest: boolean;
  haulKind: string;
  /** Режим цены: у запроса цены (QUOTE) мест 10, у остальных 3. */
  pricingMode?: string;
};

/** Перевозчик глазами рассылки. */
export type BoardCarrier = {
  id: string;
  kind: string;
  status: string;
  frozen: boolean;
  clientOf: string | null;
  isTest: boolean;
  /** app.has_dispatchable_vehicle — допущенная машина и документы. */
  dispatchable: boolean;
  /** Виды перевозок, для которых у компании есть машина (app.has_vehicle_for_haul). */
  hauls: string[];
};

/** Видит ли перевозчик заказ на столе и надо ли ему о нём сказать (модель app.dispatch_audience). */
export function isBoardRecipient(order: BoardOrder, carrier: BoardCarrier): boolean {
  const onDesk =
    (order.status === 'OPEN' || (order.status === 'REQUESTED' &&
        order.offers.length < (order.pricingMode === 'QUOTE' ? QUOTE_OFFER_LIMIT : DESK_OFFER_LIMIT))) &&
    !order.deadlinePassed;

  return (
    onDesk &&
    carrier.kind === 'CARRIER' &&
    carrier.status === 'ACTIVE' &&
    !carrier.frozen &&
    carrier.clientOf === null &&
    carrier.id !== order.shipperCompanyId &&
    !order.offers.includes(carrier.id) &&
    carrier.dispatchable &&
    carrier.hauls.includes(order.haulKind) &&
    carrier.isTest === order.isTest &&
    (!order.groupOpen || order.groupCompanyIds.includes(carrier.id))
  );
}

/**
 * Новые получатели: видят заказ и ещё не получали о нём (журнал
 * board_order_alerts). После окна группы так получают остальные.
 */
export function newRecipients(order: BoardOrder, carriers: BoardCarrier[], alreadyAlerted: Iterable<string>): string[] {
  const done = new Set(alreadyAlerted);
  return carriers.filter((c) => !done.has(c.id) && isBoardRecipient(order, c)).map((c) => c.id);
}
