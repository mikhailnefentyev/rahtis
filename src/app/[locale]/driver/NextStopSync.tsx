import { stopTimeZone } from '@/lib/country';
import { operationsInstant } from '@/lib/dates';
import { getDriverI18n } from '@/lib/driverApp/i18n';
import type { NextStopPayload } from '@/lib/driverApp/nextStop';
import { getDriverTasks } from '@/lib/driverApp/tasks';
import type { Locale } from '@/lib/i18n';
import { addressWithCity } from '@/lib/orders/stopTime';
import { stopTitle } from '@/lib/orders/haul';
import { NextStopNative } from './NextStopNative';

/**
 * Следующая точка идущего рейса — для экрана блокировки (06.12.2026, этап 7).
 * Подписи готовятся здесь, на языке водителя: у виджета своих словарей нет.
 * Задания берутся тем же кэшированным запросом, что и у страниц.
 */
export async function NextStopSync({ locale }: { locale: Locale }) {
  const [tasks, { t }] = await Promise.all([getDriverTasks(), getDriverI18n(locale)]);
  const task = tasks.find((x) => x.status === 'IN_PROGRESS');
  const index = task ? task.stops.findIndex((s) => !s.completed_at) : -1;
  if (!task || index < 0) return <NextStopNative payload={null} />;

  const stop = task.stops[index];
  const plannedMs =
    stop.scheduled_date && stop.scheduled_time
      ? operationsInstant(stop.scheduled_date, stop.scheduled_time.slice(0, 5), stopTimeZone(stop.country))
      : null;
  const etaMs = stop.eta_at ? Date.parse(stop.eta_at) : null;
  const l = t.driverApp.lockScreen;

  const payload: NextStopPayload = {
    ref: task.ref,
    title: `${stopTitle(t, stop.role, task.haul_kind)} · ${stop.city}`,
    place: stop.place_name ?? stop.company_name ?? stop.city,
    address: addressWithCity(stop.address, stop.city),
    step: `${index + 1}/${task.stops.length}`,
    plannedAt: plannedMs != null ? new Date(plannedMs).toISOString() : null,
    plannedAtMs: plannedMs,
    etaAt: etaMs != null && Number.isFinite(etaMs) ? new Date(etaMs).toISOString() : null,
    etaAtMs: etaMs != null && Number.isFinite(etaMs) ? etaMs : null,
    arrived: Boolean(stop.arrived_at),
    plannedLabel: l.planned,
    etaLabel: l.eta,
    arrivedLabel: l.arrived,
    channelName: l.channel,
  };
  return <NextStopNative payload={payload} />;
}
