import { driverLocaleOf } from '@/lib/driverApp/i18n';
import { getDriver } from '@/lib/driverApp/session';
import { placesVersion } from '@/lib/driverPlaces/load';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

export type DriverMapSuggestion = {
  id: string;
  kind: string;
  status: string;
  createdAt: string;
  /** Название точки, которую водитель поправил (на языке карты). */
  placeName: string | null;
  /** Имя и вид новой точки из предложения. */
  name: string | null;
  type: string | null;
  note: string | null;
};

export type DriverMapData = {
  /** Адрес справочника точек с версией: телефон держит его в кэше (/api/driver-places). */
  src: string;
  mine: DriverMapSuggestion[];
};

/**
 * Вкладка «Карта» для приложения (07.12.2026): версия справочника точек и
 * свои предложения водителя со статусом. Подписи по виду точки — в
 * телефоне, по словарю.
 */
export async function GET(request: Request) {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });

  const asked = new URL(request.url).searchParams.get('locale');
  const locale = asked && isLocale(asked) ? asked : 'en';

  const supabase = await createClient();
  const [driverLocale, version, { data: suggestions, error }] = await Promise.all([
    driverLocaleOf(locale),
    placesVersion(supabase),
    /* Свои предложения со статусом — RLS отдаёт водителю только его строки. */
    supabase
      .from('driver_place_suggestions')
      .select('id, kind, status, created_at, payload, place_id, operator_note')
      .order('created_at', { ascending: false })
      .limit(20),
  ]);
  if (error) return Response.json({ error: 'failed' }, { status: 500 });

  /* Точки переведены на финский и английский: финну финский, остальным английский. */
  const fi = driverLocale === 'fi';

  /* Названия точек, к которым относятся правки водителя, — только их, не весь список. */
  const placeIds = [...new Set((suggestions ?? []).map((x) => x.place_id).filter((id): id is string => Boolean(id)))];
  const { data: named } = placeIds.length
    ? await supabase.from('driver_places').select('id, name_fi, name_en').in('id', placeIds)
    : { data: [] as { id: string; name_fi: string; name_en: string }[] };

  const body: DriverMapData = {
    src: `/api/driver-places?lang=${fi ? 'fi' : 'en'}&v=${version}`,
    mine: (suggestions ?? []).map((x) => {
      const payload = (x.payload ?? {}) as { name?: string | null; type?: string };
      const place = x.place_id ? (named ?? []).find((p) => p.id === x.place_id) : null;
      return {
        id: x.id,
        kind: x.kind,
        status: x.status,
        createdAt: x.created_at,
        placeName: place ? (fi ? place.name_fi : place.name_en) : null,
        name: payload.name || null,
        type: payload.type ?? null,
        note: x.operator_note,
      };
    }),
  };
  return Response.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
}