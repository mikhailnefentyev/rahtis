'use server';

import { throttleAllowed } from '@/lib/auth/throttle';
import { driverLocaleOf } from '@/lib/driverApp/i18n';
import { getDriver } from '@/lib/driverApp/session';
import { isLocale, defaultLocale } from '@/lib/i18n';
import { routingConfigured } from '@/lib/routing';
import { normalizeQuery } from '@/lib/routing/query';
import { tomtom } from '@/lib/routing/tomtom';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';
import { cleanCorrection, cleanNew, correctionIsEmpty, pointOk } from '@/lib/driverPlaces/suggestion';
import type { Json } from '@/types/database';

/**
 * Карта водителя: карточка точки и «показать на карте» по названию места.
 *
 * Список точек приходит со страницы облегчённым (название, координаты,
 * признаки): с югом Европы точек больше двенадцати тысяч, и тексты
 * карточек всех точек разом весили бы мегабайты. Подробности — по
 * нажатию, одной строкой из базы под правами водителя (RLS).
 */

export type PlaceCardData = {
  hours: string | null;
  phone: string | null;
  details: Array<{ k: string; text: string }>;
  fuels: string[];
  chargeKw: number | null;
  connectors: string[];
  truckBays: number | null;
  website: string | null;
  provider: string | null;
  bookingUrl: string | null;
};

export async function placeCardAction(id: string, locale: string): Promise<PlaceCardData | null> {
  if (typeof id !== 'string' || id.length > 80) return null;
  const driver = await getDriver();
  if (!driver) return null;

  const fi = (await driverLocaleOf(isLocale(locale) ? locale : defaultLocale)) === 'fi';
  const supabase = await createClient();
  const { data } = await supabase
    .from('driver_places')
    .select('hours_fi, hours_en, phone, details, fuels, charge_kw, connectors, truck_bays, website, provider, booking_url')
    .eq('id', id)
    .maybeSingle();
  if (!data) return null;

  return {
    hours: fi ? data.hours_fi : data.hours_en,
    phone: data.phone,
    details: ((data.details ?? []) as Array<{ k: string; fi: string; en: string }>).map((d) => ({
      k: d.k,
      text: fi ? d.fi : d.en,
    })),
    fuels: data.fuels ?? [],
    chargeKw: data.charge_kw,
    connectors: data.connectors ?? [],
    truckBays: data.truck_bays,
    website: data.website,
    provider: data.provider,
    bookingUrl: data.booking_url,
  };
}

export type AreaState =
  | { ok: true; label: string; lat: number; lon: number }
  | { ok: false };

/**
 * Город или местность по названию — тот же геокодер TomTom, что у поля
 * адреса (ключ только на сервере). Только водителю приложения: вызов
 * платный, и поле поиска на карте зовёт его не на каждую клавишу, а по
 * кнопке «Näytä kartalla».
 */
export async function locateAreaAction(query: string): Promise<AreaState> {
  const trimmed = typeof query === 'string' ? query.trim().slice(0, 120) : '';
  if (trimmed.length < 2) return { ok: false };
  const driver = await getDriver();
  if (!driver || !routingConfigured()) return { ok: false };

  /*
   * Вызов TomTom платный (аудит 08.12.2026, D3): вход демо-водителя
   * магазинов приложений общий, и без предела им можно было бы крутить
   * геокодер скриптом. 10 поисков в минуту и 200 в сутки на водителя —
   * человеку с картой этого с запасом.
   */
  if (
    !(await throttleAllowed(`driver-locate:${driver.id}`, { limit: 10, seconds: 60 })) ||
    !(await throttleAllowed(`driver-locate-day:${driver.id}`, { limit: 200, seconds: 86_400 }))
  ) {
    return { ok: false };
  }

  try {
    const found = await tomtom.suggest(normalizeQuery(trimmed), { limit: 3 });
    const hit = found.find((s) => s.position);
    return hit?.position ? { ok: true, label: hit.label, lat: hit.position.lat, lon: hit.position.lon } : { ok: false };
  } catch {
    return { ok: false };
  }
}

/* ── Предложения водителей ───────────────────────────────────────── */

export type SuggestResult = { ok: true } | { ok: false; error: 'invalid' | 'limit' | 'photo' | 'failed' | 'forbidden' };

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const PHOTO_MAX = 4 * 1024 * 1024;

/**
 * «Ehdota paikkaa» и «Ilmoita korjaus».
 *
 * Права и лимит (20 в сутки) решает база — driver_place_suggest под
 * сессией водителя. Фото кладёт сервер служебным ключом в закрытое
 * place-photos/<водитель>/…: снимок уже перекодирован на телефоне
 * (compressPhoto), поэтому EXIF с координатами и моделью телефона не
 * уходит. Не прошла запись строки — фото удаляется.
 */
export async function suggestPlaceAction(formData: FormData): Promise<SuggestResult> {
  const driver = await getDriver();
  if (!driver) return { ok: false, error: 'forbidden' };

  const kind = String(formData.get('kind') ?? '');
  if (kind !== 'NEW' && kind !== 'CORRECTION') return { ok: false, error: 'invalid' };

  let raw: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(String(formData.get('payload') ?? '{}'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) raw = parsed as Record<string, unknown>;
  } catch {
    return { ok: false, error: 'invalid' };
  }

  const placeId = kind === 'CORRECTION' ? String(formData.get('place_id') ?? '').slice(0, 80) : null;
  const lat = Number(formData.get('lat'));
  const lon = Number(formData.get('lon'));
  let payload: Record<string, unknown>;
  if (kind === 'NEW') {
    if (!pointOk(lat, lon)) return { ok: false, error: 'invalid' };
    payload = cleanNew(raw);
  } else {
    if (!placeId) return { ok: false, error: 'invalid' };
    const correction = cleanCorrection(raw);
    if (correctionIsEmpty(correction)) return { ok: false, error: 'invalid' };
    payload = correction;
  }

  const file = formData.get('photo');
  let photo: string | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > PHOTO_MAX || !PHOTO_TYPES.includes(file.type)) return { ok: false, error: 'photo' };
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    photo = `${driver.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await createAdminClient()
      .storage.from('place-photos')
      .upload(photo, file, { contentType: file.type, upsert: false });
    if (error) return { ok: false, error: 'photo' };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('driver_place_suggest', {
    p_kind: kind,
    p_place_id: placeId ?? undefined,
    p_lat: kind === 'NEW' ? lat : undefined,
    p_lon: kind === 'NEW' ? lon : undefined,
    p_payload: payload as Json,
    p_photo_path: photo ?? undefined,
  });

  if (error) {
    if (photo) await createAdminClient().storage.from('place-photos').remove([photo]);
    return { ok: false, error: error.hint === 'RATE_LIMIT' ? 'limit' : error.code === '42501' ? 'forbidden' : 'failed' };
  }

  revalidatePath('/[locale]/driver/map', 'page');
  return { ok: true };
}
