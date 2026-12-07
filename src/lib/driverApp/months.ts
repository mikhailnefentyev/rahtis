import { stopTimeZone } from '@/lib/country';
import { dateInZone } from '@/lib/dates';

/**
 * Месяцы экрана «Заработок»: без сервера, чтобы и телефон листал месяцы
 * сам (07.12.2026). Сервер берёт их отсюда же (earnings.ts).
 */

const MONTH = /^\d{4}-\d{2}$/;

/**
 * Текущий месяц YYYY-MM по поясу компании водителя.
 *
 * Раньше — по Хельсинки: у румынской или польской компании в последний
 * вечер месяца экран уже показывал следующий месяц (или ещё прошлый), а
 * дни раскладываются по поясу компании (22.11.2026).
 */
export function currentMonth(companyCountry: string | null | undefined, now: Date = new Date()): string {
  return dateInZone(now, stopTimeZone(companyCountry)).slice(0, 7);
}

/** Месяц YYYY-MM: из адреса, если он правильный и не в будущем, иначе текущий (current — currentMonth). */
export function monthOf(value: string | null | undefined, current: string): string {
  return value && MONTH.test(value) && value <= current ? value : current;
}

export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}