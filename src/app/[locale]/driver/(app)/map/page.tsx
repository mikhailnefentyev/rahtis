import { notFound } from 'next/navigation';
import { getDriver } from '@/lib/driverApp/session';
import { isLocale } from '@/lib/i18n';
import { driverLocaleOf, getDriverI18n } from '@/lib/driverApp/i18n';
import { createClient } from '@/lib/supabase/server';
import { placesVersion } from '@/lib/driverPlaces/load';
import { PlacesMap } from './PlacesMap';
import type { MySuggestion } from './SuggestPlace';

/**
 * Kartta — заправки, стоянки, душ и сервис для водителя.
 *
 * Справочник на 12 000+ точек (data/driver-places). Сам список страница
 * больше не несёт: она даёт адрес /api/driver-places с версией
 * справочника, а телефон держит ответ в кэше — карта открывается сразу,
 * а не после загрузки ~1,5 МБ на каждое нажатие вкладки (07.12.2026,
 * владелец: «карта долго грузится»). Поиск, фильтры и ближайшие работают
 * по этому списку и без связи. Тексты карточки (часы, цены, описание) —
 * по нажатию (placeCardAction).
 */
export default async function DriverMap({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [driver, { t }, driverLocale, supabase] = await Promise.all([
    getDriver(),
    getDriverI18n(locale),
    driverLocaleOf(locale),
    createClient(),
  ]);
  if (!driver) return null;

  /* Точки переведены на финский и английский: финну финский, остальным английский. */
  const fi = driverLocale === 'fi';

  const [version, { data: suggestions }] = await Promise.all([
    placesVersion(supabase),
    /* Свои предложения со статусом — RLS отдаёт водителю только его строки. */
    supabase
      .from('driver_place_suggestions')
      .select('id, kind, status, created_at, payload, place_id, operator_note')
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  /* Названия точек, к которым относятся правки водителя, — только их, не весь список. */
  const placeIds = [...new Set((suggestions ?? []).map((x) => x.place_id).filter((id): id is string => Boolean(id)))];
  const { data: named } = placeIds.length
    ? await supabase.from('driver_places').select('id, name_fi, name_en').in('id', placeIds)
    : { data: [] as { id: string; name_fi: string; name_en: string }[] };

  const mine: MySuggestion[] = (suggestions ?? []).map((x) => {
    const payload = (x.payload ?? {}) as { name?: string | null; type?: string };
    const place = x.place_id ? (named ?? []).find((p) => p.id === x.place_id) : null;
    const kindLabel = (t.places.kind as Record<string, string>)[payload.type ?? 'PARKING'] ?? t.places.kind.PARKING;
    return {
      id: x.id,
      kind: x.kind === 'CORRECTION' ? 'CORRECTION' : 'NEW',
      status: (['NEW', 'PUBLISHED', 'REJECTED', 'DUPLICATE'].includes(x.status) ? x.status : 'NEW') as MySuggestion['status'],
      createdAt: x.created_at,
      title: place ? (fi ? place.name_fi : place.name_en) : payload.name || kindLabel,
      note: x.operator_note,
    };
  });

  return (
    <main className="flex flex-col gap-3">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t.driverApp.map}</h1>
      </header>
      <PlacesMap src={`/api/driver-places?lang=${fi ? 'fi' : 'en'}&v=${version}`} mine={mine} />
      <p className="text-xs leading-relaxed text-ink-dim">
        {t.places.source} {t.places.sourceMore}
      </p>
    </main>
  );
}