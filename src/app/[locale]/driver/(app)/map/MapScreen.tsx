'use client';

import { useQuery } from '@tanstack/react-query';
import type { DriverMapData } from '@/app/api/driver/map/route';
import { driverFetch, driverKeys } from '@/lib/driverApp/query';
import { useI18n } from '@/lib/i18n/provider';
import { DriverSkeleton } from '../../DriverSkeleton';
import { PlacesMap } from './PlacesMap';
import type { MySuggestion } from './SuggestPlace';

const STATUSES: MySuggestion['status'][] = ['NEW', 'PUBLISHED', 'REJECTED', 'DUPLICATE'];

/**
 * Kartta — заправки, стоянки, душ и сервис для водителя.
 *
 * Справочник на 12 000+ точек (data/driver-places) телефон держит в своём
 * кэше по адресу с версией (/api/driver-places); поиск, фильтры и
 * ближайшие работают по нему и без связи. Тексты карточки (часы, цены,
 * описание) — по нажатию (placeCardAction).
 *
 * Рисуется в телефоне (07.12.2026): карта создаётся один раз и остаётся
 * в памяти — повторное нажатие на вкладку не пересобирает её.
 */
export function MapScreen() {
  const { t, locale } = useI18n();
  const { data } = useQuery({
    queryKey: driverKeys.map,
    queryFn: () => driverFetch<DriverMapData>(`/api/driver/map?locale=${locale}`),
  });

  if (!data) return <DriverSkeleton />;

  const kinds = t.places.kind as Record<string, string>;
  const mine: MySuggestion[] = data.mine.map((x) => ({
    id: x.id,
    kind: x.kind === 'CORRECTION' ? 'CORRECTION' : 'NEW',
    status: STATUSES.includes(x.status as MySuggestion['status']) ? (x.status as MySuggestion['status']) : 'NEW',
    createdAt: x.createdAt,
    title: x.placeName ?? x.name ?? kinds[x.type ?? 'PARKING'] ?? t.places.kind.PARKING,
    note: x.note,
  }));

  return (
    <main className="flex flex-col gap-3">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t.driverApp.map}</h1>
      </header>
      <PlacesMap src={data.src} mine={mine} />
      <p className="text-xs leading-relaxed text-ink-dim">
        {t.places.source} {t.places.sourceMore}
      </p>
    </main>
  );
}
