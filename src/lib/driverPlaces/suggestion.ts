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

/**
 * Точка в пределах карты (как ограничение driver_places и проверка в
 * public.driver_place_suggest, 20261213100000_eu_countries): широта 27…72
 * (Канары, Мадейра, Кипр), долгота −32…35 (Азоры, восток Кипра).
 */
export function pointOk(lat: number, lon: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lon) && lat >= 27 && lat <= 72 && lon >= -32 && lon <= 35;
}

/*
 * Зеркало проверки в базе (public.driver_place_suggest, миграция
 * 20261208800100): функция выдана водителю и зовётся мимо сервера,
 * поэтому сама отвергает всё, чего не собрали бы cleanNew и
 * cleanCorrection. Правила здесь и там должны совпадать — тесты
 * проверяют, что очищенный payload всегда проходит.
 */

const NEW_KEYS = ['type', 'name', 'price', 'price_text', 'adr', 'secured', 'facilities', 'capacity', 'comment'];
const CORRECTION_KEYS = ['price', 'price_text', 'adr', 'closed', 'comment'];
const TEXT_MAX: Record<string, number> = { name: 120, price_text: 200, comment: 1000 };
const CONTROL = /[\u0001-\u001f\u007f]/;

const inList = (list: readonly string[], v: unknown) => typeof v === 'string' && list.includes(v);

/** Примет ли база такой payload для этого вида предложения. */
export function payloadAccepted(kind: string, payload: unknown): boolean {
  if (kind !== 'NEW' && kind !== 'CORRECTION') return false;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  if (JSON.stringify(payload).length > 4000) return false;
  const allowed = kind === 'NEW' ? NEW_KEYS : CORRECTION_KEYS;
  for (const [key, value] of Object.entries(payload as Record<string, unknown>)) {
    if (!allowed.includes(key)) return false;
    if (key in TEXT_MAX) {
      if (value === null) continue;
      if (typeof value !== 'string') return false;
      const length = [...value].length;
      if (length < 1 || length > TEXT_MAX[key] || CONTROL.test(value)) return false;
    } else if (key === 'secured' || key === 'closed') {
      if (typeof value !== 'boolean') return false;
    } else if (key === 'type') {
      if (!inList(SUGGEST_TYPES, value)) return false;
    } else if (key === 'price') {
      if (!inList(PRICE_STATES, value)) return false;
    } else if (key === 'adr') {
      if (!inList(ADR_STATES, value)) return false;
    } else if (key === 'facilities') {
      if (!Array.isArray(value) || value.length > FACILITIES.length) return false;
      if (!value.every((f) => inList(FACILITIES, f)) || new Set(value).size !== value.length) return false;
    } else if (key === 'capacity') {
      if (value !== null && !(typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 9999)) return false;
    }
  }
  if (kind === 'CORRECTION') {
    const p = payload as Record<string, unknown>;
    const empty =
      (p.price ?? 'UNKNOWN') === 'UNKNOWN' && (p.adr ?? 'UNKNOWN') === 'UNKNOWN' && p.price_text == null && p.comment == null && p.closed !== true;
    if (empty) return false;
  }
  return true;
}

/** Путь фото, который примет база: <id водителя>/<uuid>.<jpg|jpeg|png|webp>. */
export function photoPathOk(driverId: string, path: string): boolean {
  return /^[0-9a-f-]{36}$/.test(driverId) && new RegExp(`^${driverId}/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$`).test(path);
}
