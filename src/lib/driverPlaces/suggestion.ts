/**
 * Предложение водителя для карты: что принимается в payload.
 *
 * Форма собирает поля на телефоне, сервер оставляет только известные
 * ключи и значения — в базу не попадает ничего, что оператор потом
 * не сможет прочитать или что весит больше нужного.
 *
 * Без импортов: проверяется node --test.
 */

export const SUGGEST_TYPES = ['PARKING', 'FUEL', 'GAS', 'CHARGING', 'SHOWER', 'SERVICE'] as const;
export const FACILITIES = ['TOILET', 'SHOWER', 'RESTAURANT', 'SHOP', 'WIFI'] as const;
export const PRICE_STATES = ['PAID', 'FREE', 'UNKNOWN'] as const;
export const ADR_STATES = ['ALLOWED', 'NOT_ALLOWED', 'UNKNOWN'] as const;

export type SuggestType = (typeof SUGGEST_TYPES)[number];

export type NewPayload = {
  type: SuggestType;
  name: string | null;
  price: (typeof PRICE_STATES)[number];
  price_text: string | null;
  adr: (typeof ADR_STATES)[number];
  secured: boolean;
  facilities: Array<(typeof FACILITIES)[number]>;
  capacity: number | null;
  comment: string | null;
};

export type CorrectionPayload = {
  price: (typeof PRICE_STATES)[number];
  price_text: string | null;
  adr: (typeof ADR_STATES)[number];
  closed: boolean;
  comment: string | null;
};

const text = (v: unknown, max: number) => {
  if (typeof v !== 'string') return null;
  const t = v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return t ? t.slice(0, max) : null;
};
const oneOf = <T extends string>(list: readonly T[], v: unknown, fallback: T): T =>
  typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : fallback;

export function cleanNew(raw: Record<string, unknown>): NewPayload {
  const facilities = Array.isArray(raw.facilities)
    ? [...new Set(raw.facilities.filter((f): f is (typeof FACILITIES)[number] => (FACILITIES as readonly unknown[]).includes(f)))]
    : [];
  const cap = Number(raw.capacity);
  return {
    type: oneOf(SUGGEST_TYPES, raw.type, 'PARKING'),
    name: text(raw.name, 120),
    price: oneOf(PRICE_STATES, raw.price, 'UNKNOWN'),
    price_text: text(raw.price_text, 200),
    adr: oneOf(ADR_STATES, raw.adr, 'UNKNOWN'),
    secured: raw.secured === true,
    facilities,
    capacity: Number.isInteger(cap) && cap > 0 && cap <= 9999 ? cap : null,
    comment: text(raw.comment, 1000),
  };
}

export function cleanCorrection(raw: Record<string, unknown>): CorrectionPayload {
  return {
    price: oneOf(PRICE_STATES, raw.price, 'UNKNOWN'),
    price_text: text(raw.price_text, 200),
    adr: oneOf(ADR_STATES, raw.adr, 'UNKNOWN'),
    closed: raw.closed === true,
    comment: text(raw.comment, 1000),
  };
}

/** Исправление без единого изменения — отправлять нечего. */
export function correctionIsEmpty(p: CorrectionPayload): boolean {
  return p.price === 'UNKNOWN' && !p.price_text && p.adr === 'UNKNOWN' && !p.closed && !p.comment;
}

/** Точка в пределах карты (как ограничение driver_places). */
export function pointOk(lat: number, lon: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lon) && lat >= 34 && lat <= 72 && lon >= -11 && lon <= 34;
}
