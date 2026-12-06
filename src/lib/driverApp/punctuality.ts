/**
 * Успевает ли водитель к плановому времени точки (06.12.2026, этап 3).
 *
 * У лидеров (DFDS, Webfleet, Trans.eu) у точки видно не только «когда»,
 * но и «успеваю ли»: зелёным — вовремя, красным — на сколько опаздываю.
 * У нас у точки одно плановое время (окна «до» в заказе нет), поэтому
 * сравниваем с ним, с запасом в четверть часа: к складу на 08:00 приехать
 * в 08:10 — ещё вовремя.
 *
 * Что сравниваем:
 *   · водитель уже приехал — время прибытия;
 *   · ещё едет и есть оценка прибытия — оценку;
 *   · оценки нет — «сейчас», но только когда плановое время уже прошло:
 *     без оценки нельзя сказать, что он опоздает, а что опаздывает — можно.
 *
 * Плановый момент считает вызывающий (по поясу страны точки): модуль без
 * импортов, его проверяют тесты в node.
 */

export const GRACE_MS = 15 * 60_000;

export type Punctuality = { state: 'onTime' | 'late' | 'arrivedLate'; minutes: number };

export function punctuality(
  plannedMs: number | null,
  arrivedIso: string | null | undefined,
  etaIso: string | null | undefined,
  nowMs: number,
): Punctuality | null {
  if (plannedMs == null || !Number.isFinite(plannedMs)) return null;

  const arrived = arrivedIso ? Date.parse(arrivedIso) : NaN;
  if (Number.isFinite(arrived)) {
    const late = arrived - plannedMs;
    return late > GRACE_MS ? { state: 'arrivedLate', minutes: Math.round(late / 60_000) } : { state: 'onTime', minutes: 0 };
  }

  const eta = etaIso ? Date.parse(etaIso) : NaN;
  const reference = Number.isFinite(eta) ? eta : nowMs > plannedMs ? nowMs : NaN;
  if (!Number.isFinite(reference)) return null;

  const late = reference - plannedMs;
  return late > GRACE_MS ? { state: 'late', minutes: Math.round(late / 60_000) } : { state: 'onTime', minutes: 0 };
}

/** «45 min», «1 h 20 min», «2 h» — единицы одинаковые на всех языках приложения. */
export function durationText(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}
