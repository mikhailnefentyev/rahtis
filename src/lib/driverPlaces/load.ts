import 'server-only';

import { createClient } from '@/lib/supabase/server';
import { toWire, type Adr, type WirePlace } from './wire';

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

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * Версия справочника точек: число строк и время последней правки.
 * Входит в адрес списка (/api/driver-places?v=…), поэтому телефон держит
 * список в своём кэше, пока справочник не поменялся, — и карта
 * открывается сразу, а не после загрузки 12 000+ точек (07.12.2026,
 * владелец: «карта долго грузится»). Два лёгких запроса вместо тринадцати.
 */
export async function placesVersion(supabase: Supabase): Promise<string> {
  const [{ count }, { data: latest }] = await Promise.all([
    supabase.from('driver_places').select('id', { count: 'exact', head: true }),
    supabase.from('driver_places').select('updated_at').order('updated_at', { ascending: false }).limit(1).maybeSingle(),
  ]);
  const at = latest?.updated_at ? Date.parse(latest.updated_at) : 0;
  return `${count ?? 0}-${Number.isFinite(at) ? at.toString(36) : '0'}`;
}

/*
 * Готовый список держится в памяти функции: следующий водитель на том же
 * экземпляре получает его без похода в базу. Ключ — версия и язык.
 */
const memo = new Map<string, { at: number; rows: WirePlace[] }>();
const MEMO_MS = 30 * 60_000;

/**
 * Весь справочник в облегчённом виде (lib/driverPlaces/wire).
 *
 * Постранично: база отдаёт не больше 1000 строк за запрос, а точек больше
 * двенадцати тысяч — без страниц хвост списка молча пропадал бы с карты.
 * Страницы идут параллельно.
 */
export async function loadWirePlaces(supabase: Supabase, fi: boolean, version: string): Promise<WirePlace[]> {
  const key = `${version}:${fi ? 'fi' : 'en'}`;
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < MEMO_MS) return hit.rows;

  const total = Number(version.split('-')[0]) || 0;
  const pages = await Promise.all(
    Array.from({ length: Math.max(1, Math.ceil(total / PAGE)) }, (_, i) =>
      supabase
        .from('driver_places')
        .select(COLUMNS)
        .order('id')
        .range(i * PAGE, i * PAGE + PAGE - 1),
    ),
  );
  if (pages.some((p) => p.error)) throw new Error('driver_places page failed');

  const rows = pages
    .flatMap(({ data }) => (data ?? []) as PlaceRow[])
    .map((p) =>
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

  memo.clear();
  memo.set(key, { at: Date.now(), rows });
  return rows;
}
