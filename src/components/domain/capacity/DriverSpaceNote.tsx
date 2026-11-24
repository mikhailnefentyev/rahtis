import { Badge } from '@/components/ui';
import type { DriverSpace } from '@/lib/capacity/compute';
import type { Dictionary } from '@/lib/i18n';
import { spaceText } from './CabotageNote';

/**
 * Слово водителя о свободном месте под строкой «Vapaa tila» (24.11.2026):
 * «Kuljettajan ilmoitus 14.20», миниатюра фото кузова, расчёт для
 * сравнения («laskettu: …») и предупреждение, если они заметно
 * расходятся. Пломба — значок «Sinetöity».
 *
 * Без хуков: его рисуют и серверная страница места, и клиентская
 * карточка рейса на столе — словарь и время приходят готовыми.
 */
export function DriverSpaceNote({
  t,
  locale,
  driver,
  time,
  photoUrl,
}: {
  t: Dictionary;
  locale: string;
  driver: DriverSpace;
  /** Время сообщения, уже отформатированное (f.time). */
  time: string;
  photoUrl: string | null;
}) {
  const c = t.capacity;
  return (
    <div className="flex items-start gap-3 rounded-control border border-line bg-sunken px-3 py-2">
      {photoUrl && (
        <a href={photoUrl} target="_blank" rel="noreferrer" className="shrink-0" aria-label={c.driverPhoto} title={c.driverPhoto}>
          {/* eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка хранилища на десять минут */}
          <img src={photoUrl} alt={c.driverPhoto} className="size-14 rounded-control border border-line object-cover" />
        </a>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="font-semibold">{c.driverReport.replace('{time}', time)}</span>
          {driver.report.sealed && <Badge tone="warn">{c.driverSealed}</Badge>}
          {driver.report.stackable && !driver.report.sealed && <Badge tone="info">{c.driverStackable}</Badge>}
        </p>
        <p className="text-[12.5px] text-ink-muted">{c.driverComputed.replace('{space}', spaceText(t, locale, driver.computed))}</p>
        {driver.differs && <p className="text-[12.5px] font-semibold text-warn">{c.driverDiffers}</p>}
      </div>
    </div>
  );
}
