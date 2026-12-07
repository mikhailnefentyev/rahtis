import type { DriverStop, DriverTask } from './tasks';

/**
 * Следующая непройденная точка — по ней строится главная кнопка задания.
 * Без сервера: нужна и вкладке «Рейсы» в телефоне (07.12.2026).
 */
export function nextStop(task: Pick<DriverTask, 'stops'>): DriverStop | null {
  return task.stops.find((s) => !s.completed_at) ?? null;
}