import 'server-only';

import { createHash } from 'node:crypto';
import { isValidContainerNumber } from '@/lib/containerNumber';
import { recordIncident } from '@/lib/incidents/record';
import { dispatchPublishedOrder } from '@/lib/orders/dispatch';
import { metresToKm, routeFingerprint, routingConfigured } from '@/lib/routing';
import { findPlaces, toSuggestion } from '@/lib/routing/places';
import { truckProfile } from '@/lib/routing/profiles';
import { normalizeQuery } from '@/lib/routing/query';
import { tomtom } from '@/lib/routing/tomtom';
import type { AddressSuggestion } from '@/lib/routing/types';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Json } from '@/types/database';
import { ApiError, type ApiContext } from './handler';
import { isCalendarDate, isObj, locationOf, oneOf, sameAddress, streetOf, text, type LatLon } from './input';
import { getOrder } from './orders';
import { translateRule } from './rules';
import { HAUL_MAX_CARGO_KG, isSemiFeature } from '@/lib/orders/haul';
import { DOCS_GATE_API_MESSAGE, isDocsGateError } from '@/lib/forwarders/docsGate';

/**
 * Создание заказа через API.
 *
 * Правила те же, что у формы: без точных координат каждой точки заказ не
 * публикуется, километраж считает маршрут грузовика по дорогам, а всё
 * остальное проверяет create_order в базе. Разница одна — у API нет
 * человека, который выберет адрес из подсказки. Поэтому точка приходит
 * либо с координатами, либо адресом, который геокодер узнал точно (номер
 * дома и уверенная оценка); иначе — ошибка с просьбой прислать
 * координаты, а не молчаливая догадка в соседнем городе.
 */

const ORDER_TYPES = ['TRAILER_SWAP', 'ROUND_TRIP', 'ONE_WAY'] as const;
const HAUL_KINDS = ['TRAILER', 'CONTAINER', 'VAN', 'TRUCK', 'SEMI', 'TIPPER'] as const;
export const ROLES = ['PICKUP', 'DELIVERY', 'EXTRA_LOAD', 'EXTRA_UNLOAD', 'TRAILER_RETURN'] as const;
const PLACE_KINDS = ['PORT', 'TERMINAL', 'PARKING', 'ADDRESS'] as const;

/*
 * Нижняя граница оценки — только от совсем случайных совпадений. Главная
 * проверка — сверка улицы, номера дома и города (см. geocode).
 */
const MIN_SCORE = 3;

type Issue = { field: string; issue: string };

type StopIn = Record<string, unknown>;

/** Адрес → координаты. Своё место (порт, терминал) — первым, как в форме. */
export async function geocode(address: string, city: string | undefined): Promise<AddressSuggestion | null> {
  const query = [address, city].filter(Boolean).join(', ');
  const own = findPlaces(query)[0];
  if (own) return toSuggestion(own);

  if (!routingConfigured()) return null;

  /*
   * Точность проверяется сверкой, а не оценкой. Замер 29.09: настоящий
   * «Tikkurilantie 10, Vantaa» пришёл домом (Point Address) с оценкой 5,8
   * — ниже любого разумного порога, — а первым геокодер вообще поставил
   * улицу. Поэтому адрес принимается, только если результат — дом или
   * диапазон домов, начинается той же улицей с тем же номером, что в
   * запросе, и лежит в указанном городе. «Satama» без номера так не
   * пройдёт никогда — для таких мест есть location.
   */
  const street = streetOf(address);
  if (!street) return null;

  const found = (await tomtom.suggest(normalizeQuery(query), { limit: 6 })).find(
    (s) => s.precise && s.score >= MIN_SCORE && sameAddress(s.label, s.city, street, city),
  );
  if (!found) return null;

  return found.position ? found : await tomtom.resolve(found.id);
}

type Prepared = { order: Record<string, unknown>; stops: Record<string, unknown>[] };

async function prepare(body: unknown): Promise<Prepared> {
  if (!isObj(body)) throw new ApiError('bad_request', 'Request body must be a JSON object.');
  const issues: Issue[] = [];

  const orderType = oneOf(body.order_type, ORDER_TYPES);
  if (!orderType) issues.push({ field: 'order_type', issue: `one of ${ORDER_TYPES.join(', ')}` });

  const haulKind = oneOf(body.haul_kind ?? 'TRAILER', HAUL_KINDS);
  if (!haulKind) issues.push({ field: 'haul_kind', issue: `one of ${HAUL_KINDS.join(', ')}` });

  /*
   * Режим цены (25.11.2026): FIXED — цена в rate; QUOTE — запрос цены,
   * rate не передаётся, цену предложат перевозчики. У стройки — только FIXED.
   */
  const pricingMode = body.pricing_mode === undefined ? 'FIXED' : oneOf(body.pricing_mode, ['FIXED', 'QUOTE'] as const);
  if (!pricingMode) issues.push({ field: 'pricing_mode', issue: 'FIXED or QUOTE' });
  const quote = pricingMode === 'QUOTE';
  if (quote && body.haul_kind === 'TIPPER') issues.push({ field: 'pricing_mode', issue: 'QUOTE is not available for TIPPER' });
  if (quote && body.rate !== undefined && body.rate !== null) issues.push({ field: 'rate', issue: 'omit rate when pricing_mode is QUOTE' });

  const rateRaw = isObj(body.rate) ? body.rate.amount : undefined;
  const rateEur = typeof rateRaw === 'number' ? rateRaw : Number(String(rateRaw ?? '').replace(',', '.'));
  if (!quote && (!Number.isFinite(rateEur) || rateEur <= 0)) issues.push({ field: 'rate.amount', issue: 'positive number of euros, VAT excluded' });
  if (isObj(body.rate) && body.rate.currency !== undefined && body.rate.currency !== 'EUR') {
    issues.push({ field: 'rate.currency', issue: 'only EUR is supported' });
  }

  /*
   * С 6.11.2026 договор всегда напрямую с перевозчиком. RAHTIS принимается
   * ради старых интеграций и тоже становится DIRECT (база ставит то же).
   */
  const contract = body.contract === undefined ? 'DIRECT' : body.contract;
  if (contract !== 'RAHTIS' && contract !== 'DIRECT') issues.push({ field: 'contract', issue: 'DIRECT (RAHTIS is accepted as an alias)' });

  /* Без пробелов, как в форме: база хранит номер слитно (orders_trailer_plate_format). */
  const trailerPlate = text(body.trailer_plate, 20)?.toUpperCase().replace(/\s+/g, '');
  if (haulKind === 'CONTAINER' && trailerPlate && !isValidContainerNumber(trailerPlate)) {
    issues.push({ field: 'trailer_plate', issue: 'not a valid ISO 6346 container number' });
  }

  if (!Array.isArray(body.stops) || body.stops.length < 2 || body.stops.length > 20) {
    issues.push({ field: 'stops', issue: 'array of 2–20 stops' });
  }
  if (issues.length) throw new ApiError('bad_request', 'Invalid request.', issues);

  const stopsIn = body.stops as unknown[];
  const stops: Record<string, unknown>[] = [];
  const points: LatLon[] = [];

  for (const [i, raw] of stopsIn.entries()) {
    const f = (name: string) => `stops[${i}].${name}`;
    if (!isObj(raw)) {
      issues.push({ field: `stops[${i}]`, issue: 'object' });
      continue;
    }
    const s = raw as StopIn;
    const role = oneOf(s.role, ROLES);
    if (!role) issues.push({ field: f('role'), issue: `one of ${ROLES.join(', ')}` });

    const address = text(s.address, 200);
    let city = text(s.city, 100);
    let country = text(s.country, 2)?.toUpperCase();
    let location = locationOf(s.location);
    let score: number | undefined;

    if (s.location !== undefined && !location) issues.push({ field: f('location'), issue: '{ lat, lon } in degrees' });
    if (!address) issues.push({ field: f('address'), issue: 'required' });

    if (address && !location && s.location === undefined) {
      const hit = await geocode(address, city);
      if (!hit?.position) {
        issues.push({ field: f('address'), issue: 'address could not be located precisely; send location { lat, lon }' });
      } else {
        location = hit.position;
        score = hit.score;
        city = city ?? hit.city ?? undefined;
        country = country ?? hit.country ?? undefined;
      }
    }
    if (!city) issues.push({ field: f('city'), issue: 'required' });

    const date = text(s.scheduled_date, 10);
    if (date && !isCalendarDate(date)) issues.push({ field: f('scheduled_date'), issue: 'YYYY-MM-DD' });
    const time = text(s.scheduled_time, 5);
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) issues.push({ field: f('scheduled_time'), issue: 'HH:MM' });

    const weight = s.cargo_weight_kg;
    if (weight !== undefined && !(Number.isInteger(weight) && (weight as number) > 0)) {
      issues.push({ field: f('cargo_weight_kg'), issue: 'positive integer (kg)' });
    }
    const maxCargo = haulKind ? HAUL_MAX_CARGO_KG[haulKind] : undefined;
    if (maxCargo && Number.isInteger(weight) && (weight as number) > maxCargo) {
      issues.push({ field: f('cargo_weight_kg'), issue: `at most ${maxCargo} kg for haul_kind ${haulKind}` });
    }

    const contact = isObj(s.contact) ? s.contact : {};
    const placeKind = s.place_kind === undefined ? undefined : oneOf(s.place_kind, PLACE_KINDS);
    if (s.place_kind !== undefined && !placeKind) issues.push({ field: f('place_kind'), issue: `one of ${PLACE_KINDS.join(', ')}` });

    if (location) points.push(location);
    stops.push({
      role,
      place_kind: placeKind ?? '',
      place_name: text(s.place_name, 120) ?? '',
      company_name: text(s.company_name, 120) ?? '',
      address: address ?? '',
      city: city ?? '',
      country: country ?? '',
      contact_name: text(contact.name, 120) ?? '',
      contact_phone: (text(contact.phone, 30) ?? '').replace(/[\s-]/g, ''),
      scheduled_date: date ?? '',
      scheduled_time: time ?? '',
      external_ref: text(s.external_ref, 100) ?? '',
      note: text(s.note, 1000) ?? '',
      cargo_weight_kg: weight === undefined ? '' : String(weight),
      consignee: text(s.consignee, 200) ?? '',
      ...(typeof s.trailer_loaded === 'boolean' ? { trailer_loaded: s.trailer_loaded } : {}),
      ...(typeof s.seal_required === 'boolean' ? { seal_required: s.seal_required } : {}),
      lat: location ? String(location.lat) : '',
      lon: location ? String(location.lon) : '',
      geocode_score: score === undefined ? '' : String(score),
    });
  }

  /*
   * Те же проверки дат, что в форме кабинета: забор не в прошлом и точки
   * по порядку. API принимал заказ с забором три дня назад и с доставкой
   * раньше забора (прогон 13.10.2026).
   */
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki' }).format(new Date());
  let previous = '';
  stops.forEach((stop, i) => {
    const date = String(stop.scheduled_date ?? '');
    if (!date || !isCalendarDate(date)) return;
    if (i === 0 && date < today) issues.push({ field: 'stops[0].scheduled_date', issue: 'must not be in the past' });
    if (previous && date < previous) issues.push({ field: `stops[${i}].scheduled_date`, issue: 'earlier than a previous stop' });
    previous = date;
  });
  if (issues.length) throw new ApiError('unprocessable', 'Some stops are invalid.', issues);

  /* Маршрут по дорогам для грузовика — как кнопка «Laske» в форме. */
  if (!routingConfigured()) throw new ApiError('internal', 'Routing is temporarily unavailable.');
  const countryCode = String(stops[0].country || 'FI');
  let route;
  try {
    route = await tomtom.route(points, truckProfile(countryCode));
  } catch {
    throw new ApiError('unprocessable', 'No truck route found between the stops. Check the locations.');
  }
  route.legs.forEach((leg, i) => {
    const stop = stops[i + 1];
    if (stop) {
      stop.leg_distance_m = String(leg.distanceM);
      stop.leg_duration_s = String(leg.durationS);
    }
  });
  const km = metresToKm(route.distanceM);

  return {
    order: {
      order_type: orderType,
      haul_kind: haulKind,
      container_feet: body.container_feet === undefined ? '' : String(body.container_feet),
      ldm: body.ldm === undefined ? '' : String(body.ldm),
      semi_features: haulKind === 'SEMI' && Array.isArray(body.semi_features) ? body.semi_features.filter(isSemiFeature) : [],
      ...(haulKind === 'TIPPER'
        ? {
            tipper_config: typeof body.tipper_config === 'string' ? body.tipper_config : '',
            site_pricing: typeof body.site_pricing === 'string' ? body.site_pricing : '',
            site_rate_cents: body.site_rate_cents === undefined ? '' : String(body.site_rate_cents),
            planned_qty: body.planned_qty === undefined ? '' : String(body.planned_qty),
            material_code: typeof body.material_code === 'string' ? body.material_code : '',
            planned_volume_m3: body.planned_volume_m3 === undefined ? '' : String(body.planned_volume_m3),
          }
        : {}),
      shipper_ref: text(body.shipper_ref, 100) ?? '',
      trailer: text(body.trailer, 120) ?? '',
      trailer_plate: trailerPlate ?? '',
      distance_km: String(km),
      rate_cents: quote ? '' : String(Math.round(rateEur * 100)),
      ...(quote ? { pricing_mode: 'QUOTE' } : {}),
      comment: text(body.comment, 2000) ?? '',
      distance_source: 'AUTO',
      distance_auto_km: String(km),
      route_geometry: route.geometry,
      route_bounds: route.bounds,
      route_fingerprint: routeFingerprint(points, countryCode),
      desk_contract: 'CARRIER',
    },
    stops,
  };
}

/** Отказ базы словами для программы: код и понятная причина. */
function explain(error: { code?: string; message?: string; hint?: string }): ApiError {
  const msg = error.message ?? '';
  if (error.code === '55009') return new ApiError('forbidden', 'The current terms must be accepted in the RAHTIS cabinet first.');
  /* 55018 — экспедитору нужны принятые выписка и полис (forwarder_docs_gate). */
  if (isDocsGateError(error)) return new ApiError('forbidden', DOCS_GATE_API_MESSAGE);
  /* 55022 own_route — исполнитель прямого заказа держит свой заказ на этот маршрут (25.11.2026). */
  if (error.code === '55022' && error.hint === 'own_route')
    return new ApiError('conflict', "The vehicle's carrier has its own open order on the same route and cannot carry this one.");
  /* 55023 open_quotes — свой запрос цены при открытых своих предложениях цены той же полосы (25.11.2026). */
  if (error.code === '55023' && error.hint === 'open_quotes')
    return new ApiError('forbidden', "Your company has open price offers on other shippers' quote requests for the same route; withdraw them before publishing a quote request.");
  /* 55022 — правило перепродажи у компании с двумя ролями (25.11.2026). */
  if (error.code === '55022')
    return new ApiError('forbidden', 'The route matches a transport your company is carrying as a carrier; a transport accepted as a carrier may not be re-posted.');
  if (error.code === '42501') return new ApiError('forbidden', 'This key cannot create orders.');
  if (error.code === '55000') return new ApiError('forbidden', 'The company account must be active with billing details filled in.');
  if (error.code === '23514') {
    /* Нарушено правило точки: например, вес груза у выгрузки. Имя правила — программисту. */
    const rule = msg.match(/check constraint "([^"]+)"/)?.[1];
    /* Частые правила — словами; имя правила остаётся в issues. */
    if (rule === 'order_stops_delivery_has_company') {
      return new ApiError('unprocessable', 'company_name is required on DELIVERY stops.', [{ field: 'stops', issue: rule }]);
    }
    return new ApiError(
      'unprocessable',
      `A field is not allowed for this order or stop${rule ? ` (rule: ${rule})` : ''}.`,
      rule ? [{ field: 'stops', issue: rule }] : undefined,
    );
  }
  if (error.code === '22023') {
    const rule = translateRule(msg);
    return rule
      ? new ApiError('unprocessable', rule.message, [{ field: rule.field, issue: rule.message }])
      : new ApiError('unprocessable', 'The order was rejected by a business rule.');
  }
  return new ApiError('internal', 'The order could not be created.');
}

export async function createOrder(ctx: ApiContext, body: unknown) {
  const prepared = await prepare(body);
  const admin = createAdminClient();

  const { data, error } = await admin.rpc('api_create_order', {
    p_key_id: ctx.keyId,
    /* JSON.parse(JSON.stringify(…)) — то же тело, но уже гарантированно Json. */
    p_order: JSON.parse(JSON.stringify(prepared.order)) as Json,
    p_stops: JSON.parse(JSON.stringify(prepared.stops)) as Json,
  });
  if (error || !data?.[0]) {
    /* Отказ без перевода — в инциденты: заказчик видит общий текст, а перевод надо добавить в rules.ts. */
    if (error?.code === '22023' && !translateRule(error.message)) {
      await recordIncident({ source: 'route', error, path: '/api/v1/orders', severity: 'WARN' });
    }
    throw explain(error ?? {});
  }

  /* Письма перевозчикам — как после формы; их ошибки заказ не отменяют. */
  await dispatchPublishedOrder(data[0].id);

  return getOrder(ctx, data[0].ref);
}

export async function withdrawOrder(ctx: ApiContext, ref: string, body: unknown) {
  const reason = isObj(body) ? text(body.reason, 500) : undefined;
  const admin = createAdminClient();
  const { error } = await admin.rpc('api_withdraw_order', { p_key_id: ctx.keyId, p_ref: ref, p_reason: reason ?? '' });
  if (error) {
    if (error.code === 'P0002') throw new ApiError('not_found', 'Order not found.');
    if (error.code === '55000') throw new ApiError('conflict', error.message.includes('Выполненный') ? 'A completed order cannot be withdrawn.' : 'The order is already withdrawn.');
    if (error.code === '55012') throw new ApiError('conflict', 'The trip has started (a stop is completed) and can no longer be cancelled; contact the operator.');
    if (error.code === '42501') throw new ApiError('forbidden', 'This key cannot withdraw orders.');
    throw new ApiError('internal', 'The order could not be withdrawn.');
  }
  return getOrder(ctx, ref);
}

/** Хэш тела для сверки повторов с одним Idempotency-Key. */
export function bodyHash(raw: string): string {
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}
