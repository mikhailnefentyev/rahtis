/**
 * Hyvityslasku tilausmaksusta (26.11.2026, миграция
 * 20261208400000_subscription_refunds): помощник «неиспользованные
 * месяцы» годового плана и суммы кредит-ноты.
 *
 * Правило условий (черновик TERMS, пункт «Palvelun käytön
 * lopettaminen»): год вперёд не возвращается, кроме случаев, когда
 * Aivomaa Oy прекращает доступ не по вине клиента или сервис был
 * существенно недоступен, — тогда возвращается доля за ПОЛНЫЕ
 * неиспользованные календарные месяцы: сумма года без НДС × N / 12.
 *
 * Даты — строки YYYY-MM-DD. Без зависимостей: модуль читает node --test.
 */

/** Первое число месяца даты. */
export function monthStart(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

/** Первое число следующего месяца. */
export function nextMonth(date: string): string {
  const [y, m] = date.split('-').map(Number);
  return m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
}

/**
 * Сколько полных календарных месяцев годового плана не использовано,
 * если пользование кончается в день lastDay (включительно). Месяц, в
 * котором есть lastDay, считается использованным; неиспользованные —
 * месяцы плана, начинающиеся после него. План: starts_on — первое число,
 * ends_on — последний день (включительно). Не больше 12.
 */
export function unusedMonths(plan: { starts_on: string; ends_on: string }, lastDay: string): number {
  const from = lastDay < plan.starts_on ? monthStart(plan.starts_on) : nextMonth(lastDay);
  let count = 0;
  for (let month = from; month <= plan.ends_on && count < 12; month = nextMonth(month)) {
    if (month >= monthStart(plan.starts_on)) count += 1;
  }
  return count;
}

/** Доля года за N месяцев: сумма без НДС × N / 12, до цента, половина вверх. */
export function unusedMonthsNet(annualNetCents: number, months: number): number {
  const n = Math.max(0, Math.min(12, Math.trunc(months)));
  return Math.round((annualNetCents * n) / 12);
}

/** Сумма с НДС по ставке исходного сбора — тем же округлением, что в базе. */
export function creditGross(netCents: number, vatBps: number): number {
  return netCents + Math.round((netCents * vatBps) / 10_000);
}

/** Сколько ещё можно вернуть: сумма сбора без НДС минус прежние кредит-ноты. */
export function refundableNet(feeNetCents: number, creditedNetCents: number[]): number {
  return Math.max(feeNetCents - creditedNetCents.reduce((sum, value) => sum + value, 0), 0);
}

/** Евро из поля формы («12,50», «12.50», «1 200») в центы; null — не число. */
export function parseEuroCents(raw: string): number | null {
  const clean = raw.replace(/[\s €]/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}
