import { notFound } from 'next/navigation';
import { getDriver } from '@/lib/driverApp/session';
import { isLocale } from '@/lib/i18n';
import { driverLocaleOf, getDriverI18n } from '@/lib/driverApp/i18n';
import { createClient } from '@/lib/supabase/server';
import { PlacesMap } from './PlacesMap';
import type { MySuggestion } from './SuggestPlace';
import { toWire, type Adr, type WirePlace } from '@/lib/driverPlaces/wire';

const PAGE = 1000;
const COLUMNS = 'id, country, kinds, name_fi, name_en, network, address, lat, lon, approx, free, paid, secured, sauna, warning, adr';
type PlaceRow = {
  id: string;
  country: string;
  kinds: string[];
  name_fi: string;
  name_en: string;
  network: string | null;
  address: string | null;
  lat: number;
  lon: number;
  approx: boolean;
  free: boolean;
  paid: boolean;
  secured: boolean;
  sauna: boolean;
  warning: boolean;
  adr: string | null;
};

/**
 * Kartta — заправки, стоянки, душ и сервис для водителя.
 *
 * Справочник на 12 000+ точек в 18 странах (data/driver-places). Список
 * приходит целиком, но облегчённым (lib/driverPlaces/wire): название,
 * координаты и признаки — так поиск, фильтры и ближайшие работают и без
 * связи. Тексты карточки (часы, цены, описание) — по нажатию
 * (placeCardAction): все разом весили бы несколько мегабайт.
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

  /*
   * Постранично: база отдаёт не больше 1000 строк за запрос, а точек
   * больше двенадцати тысяч — без страниц хвост списка молча пропадал бы
   * с карты. Страницы идут параллельно: последовательно это 13 походов
   * в базу подряд до первого кадра.
   */
  const [{ count }, { data: suggestions }] = await Promise.all([
    supabase.from('driver_places').select('id', { count: 'exact', head: true }),
    /* Свои предложения со статусом — RLS отдаёт водителю только его строки. */
    supabase
      .from('driver_place_suggestions')
      .select('id, kind, status, created_at, payload, place_id, operator_note')
      .order('created_at', { ascending: false })
      .limit(20),
  ]);
  const pages = await Promise.all(
    Array.from({ length: Math.max(1, Math.ceil((count ?? 0) / PAGE)) }, (_, i) =>
      supabase
        .from('driver_places')
        .select(COLUMNS)
        .order('id')
        .range(i * PAGE, i * PAGE + PAGE - 1),
    ),
  );
  const data = pages.flatMap(({ data: page }) => (page ?? []) as PlaceRow[]);

  /* Точки переведены на финский и английский: финну финский, остальным английский. */
  const fi = driverLocale === 'fi';
  const places: WirePlace[] = data.map((p) =>
    toWire({
      id: p.id,
      country: p.country,
      kinds: p.kinds,
      name: fi ? p.name_fi : p.name_en,
      network: p.network,
      address: p.address,
      lat: p.lat,
      lon: p.lon,
      approx: p.approx,
      free: p.free,
      paid: p.paid,
      secured: p.secured,
      sauna: p.sauna,
      warning: p.warning,
      adr: p.adr === 'ALLOWED' || p.adr === 'NOT_ALLOWED' ? (p.adr as Adr) : null,
    }),
  );

  const mine: MySuggestion[] = (suggestions ?? []).map((x) => {
    const payload = (x.payload ?? {}) as { name?: string | null; type?: string };
    const place = x.place_id ? data.find((p) => p.id === x.place_id) : null;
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
      <PlacesMap rows={places} mine={mine} />
      <p className="text-xs leading-relaxed text-ink-dim">
        {t.places.source} {t.places.sourceMore}
      </p>
    </main>
  );
}
