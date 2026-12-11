'use client';

import { useState } from 'react';
import type { TripPhoto } from '@/lib/driverApp/photos';
import { PhotoThumb } from '@/components/domain/PhotoThumb';
import { useI18n } from '@/lib/i18n/provider';
import { PhotoCapture, useQueuedPhotos, type PhotoTarget } from './PhotoCapture';

type Item = {
  key: string;
  label: string;
  subject: PhotoTarget['subject'];
  angle?: PhotoTarget['angle'];
};

/**
 * Осмотр на точке — список по сторонам, как у DFDS.
 *
 * У полуприцепа и контейнера — четыре стороны и пломба, если она
 * требуется. У экспресса единицы нет, и снимается груз. Повреждение
 * отмечается переключателем до съёмки: снимок ложится видом «фото
 * повреждения», и в споре его не надо искать среди обычных.
 *
 * На сдаче рядом со стороной — её снимок при взятии: новая вмятина
 * отличима от старой прямо у ворот.
 */
export function Inspection({
  orderId,
  stopId,
  unit,
  sealRequired,
  delivery,
  photos,
}: {
  orderId: string;
  stopId: string;
  /** Полуприцеп или контейнер — единица, у которой есть стороны. */
  unit: boolean;
  sealRequired: boolean;
  /** Точка сдачи: показывать снимок взятия для сравнения. */
  delivery: boolean;
  photos: TripPhoto[];
}) {
  const { t } = useI18n();
  const [damage, setDamage] = useState<Record<string, boolean>>({});
  const queued = useQueuedPhotos(stopId);

  const items: Item[] = unit
    ? [
        { key: 'FRONT', label: t.driverApp.angle.FRONT, subject: 'TRAILER', angle: 'FRONT' },
        { key: 'LEFT', label: t.driverApp.angle.LEFT, subject: 'TRAILER', angle: 'LEFT' },
        { key: 'RIGHT', label: t.driverApp.angle.RIGHT, subject: 'TRAILER', angle: 'RIGHT' },
        { key: 'BACK', label: t.driverApp.angle.BACK, subject: 'TRAILER', angle: 'BACK' },
        ...(sealRequired ? [{ key: 'SEAL', label: t.driverApp.sealPhoto, subject: 'SEAL' as const }] : []),
      ]
    : [{ key: 'CARGO', label: t.driverApp.cargoPhoto, subject: 'CARGO' }];

  const here = photos.filter((p) => p.stopId === stopId);
  const matches = (item: Item, p: { angle: string | null; subject: string | null }) =>
    item.angle ? p.angle === item.angle : p.subject === item.subject;
  /* Свежее — из очереди телефона: оно снято позже всего, что уже на сервере. */
  const shotOf = (item: Item) => {
    const local = queued.filter((q) => matches(item, q)).at(-1);
    if (local) return { url: local.url, damage: local.damage, queued: true };
    const server = here.filter((p) => matches(item, p)).at(-1);
    return server ? { url: server.url, damage: server.kind === 'DAMAGE_PHOTO', queued: false } : undefined;
  };
  const pickupOf = (item: Item) =>
    delivery && item.angle
      ? photos.filter((p) => p.phase === 'PICKUP' && p.angle === item.angle).at(-1)
      : undefined;

  const extra = here.filter((p) => p.subject === 'OTHER').length + queued.filter((q) => q.subject === 'OTHER').length;

  return (
    <section className="flex flex-col gap-3">
      <div>
        <h3 className="text-[16px] font-semibold">{t.driverApp.inspection}</h3>
        <p className="text-sm text-ink-muted">{t.driverApp.inspectionHint}</p>
      </div>

      {items.map((item) => {
        const shot = shotOf(item);
        const before = pickupOf(item);
        return (
          <div key={item.key} className="rounded-card border border-line bg-surface p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[16px] font-semibold">
                {shot ? '✓ ' : ''}
                {item.label}
              </span>
              {/* Вся плашка — цель нажатия: квадратик в 20 px перчаткой не попасть. */}
              <label className="-my-1 flex min-h-12 cursor-pointer items-center gap-2.5 rounded-control border border-line px-3 text-[15px] has-checked:border-danger has-checked:bg-danger/10 has-checked:text-danger">
                <input
                  type="checkbox"
                  checked={Boolean(damage[item.key])}
                  onChange={(e) => setDamage((d) => ({ ...d, [item.key]: e.target.checked }))}
                  className="size-6 accent-[var(--color-danger)]"
                />
                {t.driverApp.damageToggle}
              </label>
            </div>

            {(before?.url || shot?.url) && (
              <div className="mt-2 flex gap-2">
                {before?.url && (
                  <figure className="flex-1">
                    <a href={before.url} target="_blank" rel="noreferrer" className="block">
                      <PhotoThumb src={before.url} alt="" className="h-24 w-full rounded-control object-cover" />
                    </a>
                    <figcaption className="mt-0.5 text-[13px] text-ink-muted">{t.driverApp.atPickup}</figcaption>
                  </figure>
                )}
                {shot?.url && (
                  <figure className="flex-1">
                    <a href={shot.url} target="_blank" rel="noreferrer" className="block">
                      <PhotoThumb src={shot.url} alt="" className="h-24 w-full rounded-control object-cover" />
                    </a>
                    <figcaption className="mt-0.5 text-[13px] text-ink-muted">
                      {shot.damage ? t.driverApp.damageToggle : t.driverApp.stopDone}
                      {shot.queued ? ` · ${t.driverApp.queuedBadge}` : ''}
                    </figcaption>
                  </figure>
                )}
              </div>
            )}

            <PhotoCapture
              className="mt-2"
              target={{ orderId, stopId, subject: item.subject, angle: item.angle }}
              damage={Boolean(damage[item.key])}
              label={t.driverApp.takePhoto}
              done={Boolean(shot)}
            />
          </div>
        );
      })}

      <div className="rounded-card border border-line bg-surface p-3">
        <span className="text-[16px] font-semibold">
          {t.driverApp.extraPhoto}
          {extra > 0 ? ` · ${extra}` : ''}
        </span>
        <PhotoCapture
          className="mt-2"
          target={{ orderId, stopId, subject: 'OTHER' }}
          label={t.driverApp.takePhoto}
        />
      </div>
    </section>
  );
}
