import { cn } from '@/lib/cn';
import { stopTimeZone } from '@/lib/country';
import { operationsInstant } from '@/lib/dates';
import { durationText, punctuality } from '@/lib/driverApp/punctuality';
import type { DriverStop } from '@/lib/driverApp/tasks';

/**
 * «Вовремя / опоздание 40 min» у планового времени точки (06.12.2026, этап 3):
 * сравнение с прибытием, оценкой прибытия или «сейчас» — см. punctuality.ts.
 * Плановое время местное, момент считается по поясу страны точки.
 * Цвет — не единственный признак: слово стоит рядом.
 */
export function PunctualityChip({
  stop,
  labels,
}: {
  stop: Pick<DriverStop, 'scheduled_date' | 'scheduled_time' | 'country' | 'arrived_at' | 'eta_at'>;
  labels: { stopOnTime: string; stopLateBy: string; stopArrivedLate: string };
}) {
  if (!stop.scheduled_date || !stop.scheduled_time) return null;
  const planned = operationsInstant(stop.scheduled_date, stop.scheduled_time.slice(0, 5), stopTimeZone(stop.country));
  // eslint-disable-next-line react-hooks/purity -- время запроса, одно на рендер страницы
  const result = punctuality(planned, stop.arrived_at, stop.eta_at, Date.now());
  if (!result) return null;
  const late = result.state !== 'onTime';
  return (
    <span className={cn('rounded-control px-2 py-0.5 text-[13px] font-semibold', late ? 'bg-danger/10 text-danger' : 'bg-ok/10 text-ok')}>
      {result.state === 'onTime'
        ? labels.stopOnTime
        : `${result.state === 'late' ? labels.stopLateBy : labels.stopArrivedLate} ${durationText(result.minutes)}`}
    </span>
  );
}
