/**
 * Запрос цены на столе (25.11.2026).
 *
 * Заказчик может не назначать цену, а запросить её: перевозчики
 * откликаются со своей ценой (итог в валюте заказа, без НДС), заказчик
 * выбирает. Здесь — чистые правила, общие для стола, кабинета заказчика
 * и API; база повторяет их сама (app.order_offer_limit, триггеры
 * orders_quote_state и order_offers_quote_fill).
 *
 * Модуль без импортов: его читают тесты node напрямую.
 */

export type PricingMode = 'FIXED' | 'PER_KM' | 'QUOTE';

/** Откликов на запрос цены — до 10 (решение владельца 25.11.2026), на остальные — 3. */
export const MAX_OFFERS = 3;
export const MAX_QUOTE_OFFERS = 10;

/**
 * Цена отклика — от 1 цента до 20 миллионов в валюте заказа (как
 * orders_rate_positive и order_offers_price; под форинт —
 * 20261213100200_huf_limits, integer дальше не вмещает).
 */
export const MAX_QUOTE_CENTS = 2_000_000_000;

/** Заметка к цене — до 500 знаков (order_offers_note). */
export const MAX_QUOTE_NOTE = 500;

export function isPricingMode(value: unknown): value is PricingMode {
  return value === 'FIXED' || value === 'PER_KM' || value === 'QUOTE';
}

/** Режим из строки заказа или формы; незнакомое — FIXED, как default колонки. */
export function pricingModeOf(value: unknown): PricingMode {
  return isPricingMode(value) ? value : 'FIXED';
}

/** Сколько откликов принимает заказ — то же правило, что app.order_offer_limit. */
export function offerLimit(mode: unknown): number {
  return mode === 'QUOTE' ? MAX_QUOTE_OFFERS : MAX_OFFERS;
}

/**
 * Сумма из поля формы в центах: «1 250,50» → 125050. Пусто, не число,
 * ноль и больше предела — null (форма скажет «укажите цену»).
 */
export function quoteCents(raw: string | null | undefined): number | null {
  const text = String(raw ?? '')
    .replace(/[\s  ]/g, '')
    .replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const cents = Math.round(Number(text) * 100);
  return cents >= 1 && cents <= MAX_QUOTE_CENTS ? cents : null;
}

/** Заметка: без крайних пробелов, не длиннее предела; пустая — null. */
export function quoteNote(raw: string | null | undefined): string | null {
  const text = String(raw ?? '').trim().slice(0, MAX_QUOTE_NOTE);
  return text === '' ? null : text;
}

export type QuotedOffer = { offer_id: string; created_at: string };
export type OfferQuote = { offer_id: string; price_cents: number | null };

/**
 * Предложения по цене, дешёвые первыми. Без цены (не успела прийти,
 * старый отклик) — в конце; при равной цене — кто раньше откликнулся.
 */
export function sortByQuote<T extends QuotedOffer>(offers: readonly T[], quotes: readonly OfferQuote[]): T[] {
  const price = new Map(quotes.map((q) => [q.offer_id, q.price_cents]));
  return [...offers].sort((a, b) => {
    const pa = price.get(a.offer_id) ?? null;
    const pb = price.get(b.offer_id) ?? null;
    if (pa !== pb) {
      if (pa === null) return 1;
      if (pb === null) return -1;
      return pa - pb;
    }
    return a.created_at.localeCompare(b.created_at);
  });
}

/**
 * Дата забора прошла, а заказ всё ещё на столе: перевозчику — пометка
 * «договоритесь о новом дне», заказчику — напоминание. Заказ со стола не
 * снимается (решение владельца 25.11.2026). Даты — «YYYY-MM-DD» по
 * Хельсинки, сравниваются строкой.
 */
export function pickupPassed(pickupDate: string | null | undefined, today: string): boolean {
  return Boolean(pickupDate) && Boolean(today) && String(pickupDate) < today;
}

/** Заказ ещё на столе (без выбранного перевозчика) — к нему относится пометка о прошедшей дате. */
export function onBoard(status: string): boolean {
  return status === 'OPEN' || status === 'REQUESTED';
}
