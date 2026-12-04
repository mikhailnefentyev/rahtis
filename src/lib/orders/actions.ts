'use server';

import { parseMoneyCents } from '@/lib/money/amount';
import { isDowntimeConflict } from '@/lib/maintenance/conflict';
import { perKmTotal } from './routePricing';
import { flashError } from '@/lib/forms/flash';

import { isValidContainerNumber } from '@/lib/containerNumber';
import { revalidatePath } from 'next/cache';
import { getViewer } from '@/lib/auth/viewer';
import { getDictionary, isLocale, type Dictionary, type Locale, defaultLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { dispatchPublishedOrder, notifyDirectOrder } from '@/lib/orders/dispatch';
import { HAUL_KINDS, HAUL_MAX_CARGO_KG, type HaulKind, isSemiFeature, isSitePricing, isTipperConfig } from '@/lib/orders/haul';
import { cityOf, hasCoordinates, tonnesToKg, type FieldReader } from '@/lib/orders/stopFields';
import type { StopRole } from '@/types/db';
import type { Json } from '@/types/database';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmail, operatorInbox } from '@/lib/email';
import { emailLocaleOf } from '@/lib/email/text';
import { ownTrackEmail } from '@/lib/email/templates/ownTrack';
import { checkBusinessId, isCountryCode } from '@/lib/country';
import { routeLabel } from '@/lib/orders/route';
import { siteUrl } from '@/lib/config';
import { isCurrency, type Currency } from '@/lib/money/currency';
import { explainCapacityError } from '@/lib/capacity/explain';
import { isDocsGateError } from '@/lib/forwarders/docsGate';
import { explainDualRole } from '@/lib/companies/roles';

export type PublishState = {
  error: string | null;
  ref: string | null;
  /** Сохранён черновиком под запрос свободного места; requestError — запрос не ушёл. */
  held?: { orderId: string; requestError: string | null };
  /** Сохранён черновиком: работа экспедитора закрыта до документов (11.11.2026). */
  draft?: boolean;
};

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

const str = (form: FormData, key: string): string =>
  String(form.get(key) ?? '').trim();

/**
 * Сумма из формы в центы: деньги в системе целые (см. lib/config.ts).
 * Знак валюты не важен — «480 €», «1200 zł», «5000 kr» читаются как число;
 * валюта приходит отдельным полем. Разбор — общий (lib/money/amount):
 * «1.200,50» — это 1200,50, а «1.200» не угадывается (22.11.2026: прежде
 * оба читались как 1,20).
 */
const toCents = (value: string): number | null => parseMoneyCents(value);

type StopInput = {
  role: StopRole;
  place_kind?: string;
  place_name?: string;
  company_name?: string;
  address: string;
  city: string;
  country?: string;
  contact_name?: string;
  contact_phone?: string;
  scheduled_date?: string;
  scheduled_time?: string;
  external_ref?: string;
  /** Прицеп с грузом или пустой — только на заборе и на отцепке. */
  trailer_loaded?: boolean;
  note?: string;
  cargo_weight_kg?: string;
  consignee?: string;
  seal_required?: boolean;
  lat?: string;
  lon?: string;
  geocode_score?: string;
  leg_distance_m?: string;
  leg_duration_s?: string;
};

/**
 * Пломба приходит списком из трёх значений, а не флажком: у повторяемых
 * точек снятый флажок не отправляется вовсе и сбил бы позиции в массиве.
 * Пустая строка означает «про пломбу не сказали» — это не «не нужна».
 */
function toSeal(value: string): boolean | undefined {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

/**
 * Одна точка маршрута из полей формы.
 *
 * Поля собираются все подряд, без оглядки на роль: что из них вообще
 * применимо, решают ограничения базы (миграция stop_details) — здесь
 * повторять ту же матрицу значило бы завести второй источник правды.
 * Форма неприменимые поля просто не показывает и присылает пустыми.
 */
function readStop(read: FieldReader, role: StopRole): StopInput {
  return {
    role,
    place_kind: read('place_kind'),
    place_name: read('place_name'),
    company_name: read('company'),
    address: read('address'),
    city: cityOf(read),
    country: read('address_country'),
    contact_name: read('contact'),
    contact_phone: read('phone').replace(/[\s-]/g, ''),
    scheduled_date: read('date'),
    scheduled_time: read('time'),
    external_ref: read('ref'),
    note: read('note'),
    /* Тонны формы в килограммы базы: вес хранится целым, как и деньги. */
    cargo_weight_kg: tonnesToKg(read('weight'))?.toString(),
    consignee: read('consignee'),
    seal_required: toSeal(read('seal')),
    /*
     * Координаты приходят скрытыми полями рядом с адресом: их проставляет
     * поле подсказки в момент выбора. Набранный руками адрес координат не
     * имеет — и это правильно, потому что геокодер несуществующий адрес не
     * отвергает, а подбирает похожий в другом городе.
     */
    lat: read('address_lat'),
    lon: read('address_lon'),
    geocode_score: read('address_score'),
  };
}

/**
 * Собирает точки маршрута из полей формы.
 *
 * Доп.точек может быть сколько угодно, поэтому их поля приходят массивами
 * с одинаковыми именами — форма добавляет и убирает блоки, а порядок
 * сохраняется порядком элементов в FormData. Форма обязана присылать
 * каждое поле для каждой доп.точки, в том числе пустым: пропуск сдвинул
 * бы все последующие точки на одну позицию.
 */
function collectStops(formData: FormData): StopInput[] {
  const stops: StopInput[] = [];

  const single =
    (prefix: string): FieldReader =>
    (field) =>
      str(formData, `${prefix}_${field}`);

  /*
   * Состояние единицы спрашивается только там, где единица есть.
   *
   * У экспресса поля в форме нет, и FormData отдал бы пустую строку —
   * то есть false, «груз пустой», чего никто не говорил. Ключ в таком
   * случае не отправляется вовсе: create_order пишет trailer_loaded,
   * только если он пришёл.
   */
  const unitState = formData.has('pickup_trailer_loaded')
    ? { trailer_loaded: str(formData, 'pickup_trailer_loaded') === 'true' }
    : {};

  stops.push({ ...readStop(single('pickup'), 'PICKUP'), ...unitState });

  /*
   * Экспресс: вторая точка — доставка, и на этом маршрут кончается.
   * Отдельным блоком, а не через список действий: у неё своя роль в базе
   * (DELIVERY), и именно её требует публикация.
   */
  if (formData.get('has_delivery') === 'on') {
    stops.push(readStop(single('delivery'), 'DELIVERY'));
  }

  /*
   * Действия рейса — выгрузки и загрузки, сколько угодно и в любом
   * порядке. Порядок в массиве и есть порядок рейса: перецеп это
   * «забрали прицеп → сколько-то действий → отцепили».
   */
  const extraRoles = formData.getAll('extra_role').map(String);
  const columns = new Map<string, string[]>();
  const atIndex =
    (index: number): FieldReader =>
    (field) => {
      const key = `extra_${field}`;
      if (!columns.has(key)) columns.set(key, formData.getAll(key).map(String));
      return columns.get(key)![index]?.trim() ?? '';
    };

  extraRoles.forEach((role, index) => {
    stops.push(readStop(atIndex(index), role === 'EXTRA_UNLOAD' ? 'EXTRA_UNLOAD' : 'EXTRA_LOAD'));
  });

  if (formData.get('has_return') === 'on') {
    stops.push({
      ...readStop(single('ret'), 'TRAILER_RETURN'),
      trailer_loaded: str(formData, 'ret_trailer_loaded') === 'true',
    });
  }

  /*
   * Плечи маршрута раскладываются по точкам: плечо N — это путь ДО точки
   * N от предыдущей, поэтому у первой точки его нет. Роутер возвращает их
   * ровно столько, сколько промежутков между точками.
   */
  const legs = parseLegs(formData.get('route_legs'));
  if (legs.length === stops.length - 1) {
    legs.forEach((leg, index) => {
      const stop = stops[index + 1];
      stop.leg_distance_m = String(leg.distanceM);
      stop.leg_duration_s = String(leg.durationS);
    });
  }

  return stops;
}

type Leg = { distanceM: number; durationS: number };

/** Плечи приходят строкой JSON из скрытого поля формы. */
function parseLegs(value: FormDataEntryValue | null): Leg[] {
  if (typeof value !== 'string' || value.length === 0) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (leg): leg is Leg =>
        typeof leg === 'object' &&
        leg !== null &&
        typeof (leg as Leg).distanceM === 'number' &&
        typeof (leg as Leg).durationS === 'number',
    );
  } catch {
    return [];
  }
}

/** Границы маршрута приходят строкой JSON: [minLon, minLat, maxLon, maxLat]. */
function parseBounds(value: FormDataEntryValue | null): number[] | undefined {
  if (typeof value !== 'string' || value.length === 0) return undefined;

  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) && parsed.length === 4 && parsed.every((n) => typeof n === 'number')
      ? parsed
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Публикация заказа.
 *
 * Заказ и его точки пишутся одним вызовом create_order: они лежат в разных
 * таблицах, а половина маршрута без второй половины — состояние, которого
 * быть не должно.
 */
/**
 * Единица рейса из формы.
 *
 * Сверка по списку, а не приведение типа: значение приходит от браузера,
 * и незнакомая строка должна стать умолчанием здесь, а не ошибкой
 * enum-каста в базе, из которой человеку ничего не понятно.
 */
function haulKind(value: string): HaulKind {
  return (HAUL_KINDS as readonly string[]).includes(value) ? (value as HaulKind) : 'TRAILER';
}

/**
 * Отказ публикации словами.
 *
 * У прямого назначения свои причины, и все они — про машину, а не про
 * форму: машина перестала быть знакомой, сейчас не выходит на рейсы или
 * не подходит заказу. Коды те же, что у отклика со стола.
 */
function explainPublish(t: Dictionary, code: string | undefined, message: string | undefined, hint?: string | null): string {
  /* 55018 — экспедитору нужны принятые выписка и полис (forwarder_docs_gate). */
  if (isDocsGateError({ code })) return t.docsGate.error;
  /*
   * 55021–55024 — правила двух ролей: свой заказ, перепродажа (25.11.2026).
   * Подсказка базы различает случаи кода: исполнитель прямого заказа со
   * своим заказом на этот маршрут (own_route), запрос цены при открытых
   * своих предложениях цены той же полосы (open_quotes).
   */
  const dual = explainDualRole(t, code, hint);
  if (dual) return dual;
  if (code === '55009') return t.legal.reacceptNeeded;
  if (code === '55000' && message?.includes('реквизиты')) return t.orderForm.needActive;
  if (code === '42501') return t.direct.notKnown;
  if (code === '55004') return t.direct.unavailable;
  if (code === '55003' && isDowntimeConflict({ message })) return t.maintenance.downtime.orderConflict;
  if (code === '55001' || code === '55002' || code === '55003') return t.direct.notFit;
  if (code === '55000') return t.orderForm.needActive;
  /* Запрос цены с прямым заказом или группой (app.create_order_for, 25.11.2026). */
  if (code === '22023' && message?.includes('Запрос цены')) return t.boardQuotes.onlyDesk;
  if (code === '22023' && message?.includes('групп')) return t.direct.groupPickTwo;
  /* Проверка валюты в базе (orders_zz_currency_guard): не евро — только напрямую. */
  if (code === '22023' && message?.includes('другой валюте')) return t.orderForm.currencyErrorDirect;
  if (code === '22023' && message?.includes('только в евро')) return t.orderForm.currencyErrorRahtis;
  return t.orderForm.failed;
}

/**
 * Общая часть формы заказа: деньги, единица, маршрут.
 *
 * Одна и та же у заказа заказчика и у своего рейса перевозчика: форма
 * одна, и проверки у неё должны быть одни.
 */
/**
 * Валюта цены из формы. Пусто — null (решает база: свой рейс — валюта
 * перевозчика, иначе евро); не из списка — ошибка, а не тихие евро.
 */
function readCurrency(formData: FormData): { currency: Currency | null } | { error: true } {
  const raw = str(formData, 'currency').toUpperCase();
  if (!raw) return { currency: null };
  return isCurrency(raw) ? { currency: raw } : { error: true };
}

type OrderPricingInput = { mode: 'FIXED' | 'PER_KM' | 'QUOTE'; perKmCents: number | null };


function readOrderForm(
  formData: FormData,
  t: Dictionary,
): { error: string } | { order: Record<string, unknown>; stops: StopInput[]; pricing: OrderPricingInput } {
  const distance = Number.parseInt(str(formData, 'distance_km').replace(/\D/g, ''), 10);
  /*
   * Цена за км (6.11.2026): итог = ставка × пробег, считается здесь, а при
   * правке маршрута — базой (apply_route_distance). У стройки — только
   * фиксированная: там цена своя (ставка × ориентир).
   */
  const perKmMode = str(formData, 'pricing_mode') === 'PER_KM' && haulKind(str(formData, 'haul_kind')) !== 'TIPPER';
  /* Запрос цены (25.11.2026): цены нет — её предложат перевозчики; режим база ставит при создании. */
  const quoteMode = str(formData, 'pricing_mode') === 'QUOTE' && haulKind(str(formData, 'haul_kind')) !== 'TIPPER';
  const perKmCents = perKmMode ? toCents(str(formData, 'rate_per_km')) : null;
  /* Предел — как orders_rate_per_km (под форинт — 20261213100200_huf_limits). */
  if (perKmMode && (!perKmCents || perKmCents > 10_000_000)) return { error: t.validation.positiveNumber };
  const rateCents = quoteMode
    ? null
    : perKmMode && perKmCents && Number.isFinite(distance) && distance > 0
      ? perKmTotal(perKmCents, distance)
      : toCents(str(formData, 'rate'));
  const pricing: OrderPricingInput = quoteMode
    ? { mode: 'QUOTE', perKmCents: null }
    : perKmMode && perKmCents
      ? { mode: 'PER_KM', perKmCents }
      : { mode: 'FIXED', perKmCents: null };

  if ((!quoteMode && !rateCents) || !Number.isFinite(distance) || distance <= 0) {
    return { error: t.validation.positiveNumber };
  }

  /* Та же проверка, что в форме: форму можно обойти, сервер — нет. */
  if (haulKind(str(formData, 'haul_kind')) === 'CONTAINER' && !isValidContainerNumber(str(formData, 'trailer_plate'))) {
    return { error: t.orderForm.containerNumberInvalid };
  }

  const stops = collectStops(formData);

  /*
   * Заказ без координат не публикуется.
   *
   * Раньше набранный руками адрес просто не давал посчитать маршрут:
   * километраж заказчик вписывал сам, и заказ уезжал с числом, взятым
   * из головы. Починить это потом нельзя — distance_km после публикации
   * неизменен намеренно, потому что от него посчитана ставка, о которой
   * договорились с перевозчиком. Правка адреса на идущем рейсе меняет
   * линию на карте, но не деньги: об этом прямо написано в панели правок
   * (amend.rateUnchanged).
   *
   * Значит единственное место, где эту ошибку ещё можно не сделать, —
   * здесь. Проверка стоит на сервере, а не только в форме: форма гасит
   * кнопку, но действие вызывается по сети, и запрет обязан жить там,
   * где пишутся данные.
   */
  if (stops.some((stop) => !hasCoordinates(stop))) {
    return { error: t.routing.addressRequired };
  }

  /*
   * Даты маршрута. Забор «вчера» — опечатка: водитель получил бы задание
   * с прошедшим днём. Точка раньше предыдущей — тоже: заказ с доставкой
   * до забора база принимала молча (прогон 13.10.2026).
   */
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki' }).format(new Date());
  const dates = stops.map((stop) => stop.scheduled_date).filter((date): date is string => Boolean(date));
  if (stops[0]?.scheduled_date && stops[0].scheduled_date < today) return { error: t.own.pickupPast };
  if (dates.some((date, index) => index > 0 && date < dates[index - 1])) {
    return { error: t.orderForm.datesOutOfOrder };
  }

  /* Груз тяжелее класса машины не возьмёт никто — отказ здесь, а не пустой стол потом. */
  const kind = haulKind(str(formData, 'haul_kind'));
  const maxCargo = HAUL_MAX_CARGO_KG[kind];
  if (maxCargo && stops.some((stop) => Number(stop.cargo_weight_kg ?? 0) > maxCargo)) {
    return { error: kind === 'VAN' ? t.orderForm.vanTooHeavy : kind === 'SEMI' ? t.semi.tooHeavy : t.orderForm.truckTooHeavy };
  }

  return {
    stops,
    pricing,
    order: {
      /* Режим цены — в самом заказе: база ставит его при создании (orders_pricing_fill). */
      pricing_mode: pricing.mode,
      rate_per_km_cents: pricing.perKmCents,
      order_type: str(formData, 'order_type'),
      /*
       * Чем выполняется рейс — вторая ось рядом с типом рейса. Значение
       * сверяется со списком, а не передаётся как есть: форма приходит по
       * сети, и незнакомая строка упала бы приведением типа уже внутри
       * базы, без внятного ответа человеку.
       *
       * Лишнее база обнуляет сама — футы у всего, кроме контейнера, метры
       * у всего, кроме экспресса, — поэтому переключение единицы в форме
       * не может оставить в заказе размер от прошлого выбора.
       */
      haul_kind: haulKind(str(formData, 'haul_kind')),
      container_feet: str(formData, 'container_feet'),
      ldm: str(formData, 'ldm').replace(',', '.'),
      /* Пометки полуприцепа — только у фуры; база берёт их только у SEMI и сверяет со списком. */
      semi_features: kind === 'SEMI' ? formData.getAll('semi_features').filter(isSemiFeature) : [],
      /* Нужный кузов и загрузка — у экспресса (фургон, грузовик, фура); база берёт их только там. */
      required_body: kind === 'VAN' || kind === 'TRUCK' || kind === 'SEMI' ? str(formData, 'required_body') : '',
      required_loading:
        kind === 'VAN' || kind === 'TRUCK' || kind === 'SEMI'
          ? [...new Set(formData.getAll('required_loading').map(String))].filter((x) => x === 'TOP' || x === 'SIDE' || x === 'REAR')
          : [],
      /*
       * Стройка: чем возить, как платят и ориентир. Цену заказа база
       * считает сама (ставка × ориентир), итог — по факту при закрытии.
       */
      ...(kind === 'TIPPER'
        ? {
            tipper_config: isTipperConfig(str(formData, 'tipper_config')) ? str(formData, 'tipper_config') : '',
            site_pricing: isSitePricing(str(formData, 'site_pricing')) ? str(formData, 'site_pricing') : '',
            site_rate_cents: String(toCents(str(formData, 'site_rate')) ?? ''),
            planned_qty: str(formData, 'planned_qty').replace(',', '.'),
            material_code: str(formData, 'material_code'),
            planned_volume_m3: str(formData, 'planned_volume_m3').replace(',', '.'),
          }
        : {}),
      shipper_ref: str(formData, 'shipper_ref'),
      trailer: str(formData, 'trailer'),
      /*
       * Без пробелов — как номер машины во флоте: польский «GD 9E2E9» и
       * немецкий «HH-AB 1234» пишут с пробелом, а база (orders_trailer_plate_format)
       * его не принимает, и рейс падал с «проверьте поля» (прогон 21.10.2026).
       */
      trailer_plate: str(formData, 'trailer_plate').toUpperCase().replace(/\s+/g, ''),
      distance_km: String(distance),
      rate_cents: rateCents === null ? '' : String(rateCents),
      comment: str(formData, 'comment'),
      /*
       * Источник пробега и кэш маршрута. distance_km остаётся тем, что
       * в поле: расчёт его предлагает, а не присваивает, и заказчик,
       * поправивший километраж руками, остаётся источником правды.
       */
      distance_source: str(formData, 'distance_source') === 'AUTO' ? 'AUTO' : 'MANUAL',
      distance_auto_km: str(formData, 'distance_auto_km'),
      route_geometry: str(formData, 'route_geometry'),
      route_bounds: parseBounds(formData.get('route_bounds')),
      route_fingerprint: str(formData, 'route_fingerprint'),
    },
  };
}

export async function publishOrderAction(
  _previous: PublishState,
  formData: FormData,
): Promise<PublishState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'SHIPPER' || !viewer.company) {
    return { error: t.error.forbidden, ref: null };
  }
  if (viewer.company.status !== 'ACTIVE') {
    return { error: t.orderForm.needActive, ref: null };
  }

  const form = readOrderForm(formData, t);
  if ('error' in form) return { error: form.error, ref: null };

  /*
   * Под запрос свободного места (?space=): черновик мимо стола — другой
   * перевозчик не возьмёт заказ раньше, чем ответит перевозчик места.
   */
  const spaceOffer = str(formData, 'capacity_offer_id');
  const hold = /^[0-9a-f-]{36}$/i.test(spaceOffer);
  if (hold && !['VAN', 'TRUCK', 'SEMI'].includes(str(formData, 'haul_kind'))) {
    return { error: t.capacity.holdOnlyExpress, ref: null };
  }
  /* Запрос цены — только общий стол: свободному месту, прямому заказу и группе нужна цена. */
  const quoting = form.pricing.mode === 'QUOTE';
  if (quoting && (hold || ['DIRECT', 'GROUP'].includes(str(formData, 'dispatch')))) {
    return { error: t.boardQuotes.onlyDesk, ref: null };
  }

  /*
   * Только черновик (11.11.2026): экспедитору без принятых документов
   * форма предлагает сохранить заказ, а не публиковать — база публикацию
   * всё равно не пропустит (forwarder_docs_gate).
   */
  const saveDraft = !hold && str(formData, 'save_draft') === '1';
  const direct = !hold && !saveDraft && str(formData, 'dispatch') === 'DIRECT';
  /* Группа своих машин: первые минуты заказ видят и берут только они. */
  const group = !hold && !saveDraft && str(formData, 'dispatch') === 'GROUP';
  const groupVehicles = group ? formData.getAll('group_vehicle_ids').map(String).filter(Boolean) : [];
  if (group && groupVehicles.length < 2) {
    return { error: t.direct.groupPickTwo, ref: null };
  }
  const directVehicle = str(formData, 'direct_vehicle_id');
  if (direct && !directVehicle) {
    return { error: t.direct.chooseVehicle, ref: null };
  }

  /*
   * С 6.11.2026 каждый заказ — договор напрямую с перевозчиком (база
   * ставит то же, app.order_direct_contract): валюту выбирает заказчик.
   */
  const deskContract = 'CARRIER';
  const chosenCurrency = readCurrency(formData);
  if ('error' in chosenCurrency) return { error: t.orderForm.failed, ref: null };
  const currency = chosenCurrency.currency ?? 'EUR';

  const supabase = await createClient();

  const { data, error } = await supabase.rpc('create_order', {
    p_order: {
      ...form.order,
      /*
       * Прямое назначение знакомой машине вместо стола. Машина берётся
       * только при явном выборе потока: скрытое поле от прошлого выбора
       * не должно увести заказ мимо стола.
       */
      direct_vehicle_id: direct ? directVehicle : '',
      ...(group ? { group_vehicle_ids: groupVehicles, group_minutes: str(formData, 'group_minutes') } : {}),
      desk_contract: deskContract,
      currency,
    },
    p_stops: form.stops,
    p_publish: !hold && !saveDraft,
  });

  if (error || !data) {
    return { error: explainPublish(t, error?.code, error?.message, error?.hint), ref: null };
  }
  await closeEmailDraft(supabase, formData, data.id);

  if (saveDraft) {
    revalidatePath(`/${locale}/shipper`, 'layout');
    return { error: null, ref: data.ref, draft: true };
  }

  /* Черновик готов — запрос перевозчику места по ставке заказа (цену и даты можно поменять на странице места). */
  if (hold) {
    const { error: requestError } = await supabase.rpc('capacity_request_create', {
      p_offer_id: spaceOffer,
      p_order_id: data.id,
      p_price_cents: data.rate_cents ?? 0,
    });
    if (requestError) console.error('запрос на место не отправлен:', requestError.message);
    revalidatePath(`/${locale}/shipper`, 'layout');
    return {
      error: null,
      ref: data.ref,
      held: { orderId: data.id, requestError: requestError ? explainCapacityError(t, requestError) : null },
    };
  }

  /*
   * Рассылка письмами. Уведомления в кабинеты перевозчиков уже написаны
   * триггером в той же транзакции, что и публикация, — здесь только
   * почтовый дубль, и он ждётся, а не бросается вдогонку: в серверном
   * действии работа после ответа не гарантирована, а отправка занимает
   * доли секунды. Своих ошибок функция наружу не выпускает.
   */
  if (direct) await notifyDirectOrder(data.id);
  else await dispatchPublishedOrder(data.id);

  revalidatePath(`/${locale}/shipper`, 'layout');
  return { error: null, ref: data.ref };
}

/**
 * Черновик под свободное место — на стол одним нажатием (запрос отклонён
 * или истёк). Проверки публикации — в базе (publish_draft_order).
 */
export async function publishDraftOrderAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'SHIPPER') return;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('publish_draft_order', { p_order_id: str(formData, 'order_id') });
  if (error || !data) {
    const gone = error?.code === 'P0002' || (error?.code === '55000' && !error.message.includes('реквизиты'));
    await flashError(gone ? t.capacity.unavailable : explainPublish(t, error?.code, error?.message, error?.hint));
  } else {
    await dispatchPublishedOrder(data.id);
  }
  revalidatePath(`/${locale}/shipper`, 'layout');
}

/**
 * Свой рейс перевозчика: клиент перевозчика, своя машина, мимо стола.
 *
 * Форма та же, что у заказчика, — общая часть читается readOrderForm.
 * Своё здесь только клиент и машина. Если указана почта клиента, ему
 * уходит ссылка на ход рейса; письмо ждётся, но его сбой рейс не
 * отменяет — ссылку перевозчик видит в карточке и может переслать сам.
 */
export async function ownOrderAction(_previous: PublishState, formData: FormData): Promise<PublishState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER' || !viewer.company) {
    return { error: t.error.forbidden, ref: null };
  }

  const form = readOrderForm(formData, t);
  if ('error' in form) return { error: form.error, ref: null };
  /* Свой рейс — со своей ценой: запроса цены у него нет. */
  if (form.pricing.mode === 'QUOTE') return { error: t.boardQuotes.onlyDesk, ref: null };

  const vehicle = str(formData, 'own_vehicle_id');
  if (!vehicle) return { error: t.direct.chooseVehicle, ref: null };

  /* Свой рейс — в любой валюте RAHTIS; не выбрана — база берёт валюту перевозчика. */
  const chosenCurrency = readCurrency(formData);
  if ('error' in chosenCurrency) return { error: t.orderForm.failed, ref: null };

  const clientId = str(formData, 'client_id');
  /* Лишние пробелы внутри имени заводили второго клиента с тем же названием. */
  const clientName = str(formData, 'client_name').replace(/\s+/g, ' ');
  if (!clientId && clientName.length < 2) return { error: t.own.clientRequired, ref: null };

  const clientEmail = str(formData, 'client_email').toLowerCase();
  if (clientEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clientEmail)) {
    return { error: t.own.clientInvalid, ref: null };
  }

  /*
   * Номер нового клиента необязателен, но если указан — верный для его
   * страны (Y-tunnus, NIP, USt-IdNr.…). Страна по умолчанию — страна
   * перевозчика.
   */
  const clientCountry = str(formData, 'client_country').toUpperCase() || viewer.company.country || 'FI';
  if (!isCountryCode(clientCountry)) return { error: t.own.clientInvalid, ref: null };
  const rawClientBusinessId = clientId ? '' : str(formData, 'client_business_id');
  const clientBusinessId = checkBusinessId(clientCountry, rawClientBusinessId);
  if (rawClientBusinessId && !clientBusinessId.valid) return { error: t.own.clientInvalid, ref: null };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('carrier_create_own_order', {
    p_client: clientId
      ? { id: clientId, email: clientEmail }
      : {
          name: clientName,
          country: clientCountry,
          business_id: rawClientBusinessId ? clientBusinessId.normalized : '',
          email: clientEmail,
        },
    p_order: (chosenCurrency.currency ? { ...form.order, currency: chosenCurrency.currency } : form.order) as Json,
    p_stops: form.stops as unknown as Json,
    p_vehicle_id: vehicle,
  });

  if (error || !data) {
    if (error?.code === '55010') return { error: t.own.subscriptionOnly, ref: null };
    if (error?.code === '22023' && error.message.includes('клиент')) return { error: t.own.clientInvalid, ref: null };
    return { error: explainPublish(t, error?.code, error?.message, error?.hint), ref: null };
  }
  await closeEmailDraft(supabase, formData, data.id);

  /* Прицеп рейса из формы — та же проверка, что в карточке рейса (carrier_set_trip_trailer). */
  const trailerId = str(formData, 'own_trailer_id');
  if (trailerId) {
    const { error: trailerError } = await supabase.rpc('carrier_set_trip_trailer', { p_order_id: data.id, p_trailer_id: trailerId });
    if (trailerError)
      await flashError(
        isDowntimeConflict(trailerError)
          ? t.maintenance.downtime.orderConflict
          : trailerError.code === '55003'
            ? t.matching.wrongClass
            : t.error.generic,
      );
  }

  if (data.track_token) await sendOwnTrack(data.id, data.ref, data.track_token, viewer.company.id);

  revalidatePath(`/${locale}/carrier`, 'layout');
  return { error: null, ref: data.ref };
}

/** Заказ создан из черновика письма — черновик закрыт и больше не висит в «Требует действия». */
async function closeEmailDraft(supabase: Awaited<ReturnType<typeof createClient>>, formData: FormData, orderId: string): Promise<void> {
  const id = str(formData, 'email_draft_id');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const { error } = await supabase.rpc('close_order_email_draft', { p_id: id, p_order_id: orderId });
  if (error) console.error('черновик из письма не закрыт:', error.message);
}

/** Ссылка клиенту, если у него есть почта. Ошибки наружу не выпускает. */
async function sendOwnTrack(orderId: string, ref: string, token: string, carrierId: string): Promise<void> {
  try {
    const admin = createAdminClient();
    const [{ data: order }, { data: carrier }, { data: stops }] = await Promise.all([
      admin.from('orders').select('shipper_company_id').eq('id', orderId).single(),
      admin.from('companies').select('name, language, contact_email').eq('id', carrierId).single(),
      admin.from('order_stops').select('id, role, sequence, city').eq('order_id', orderId).order('sequence'),
    ]);
    if (!order || !carrier) return;
    const { data: client } = await admin
      .from('companies')
      .select('contact_email')
      .eq('id', order.shipper_company_id)
      .single();
    if (!client?.contact_email) return;

    const locale = emailLocaleOf(carrier.language);
    const route = routeLabel(stops ?? []) ?? '';

    await sendEmail(
      ownTrackEmail({
        to: client.contact_email,
        carrierName: carrier.name,
        ref,
        route,
        link: `${siteUrl()}/${locale}/track/${token}`,
        operatorEmail: operatorInbox(),
        /* Вопросы — перевозчику: ответ на письмо должен прийти ему, а не оператору. */
        replyTo: carrier.contact_email || null,
        locale,
      }),
    );
  } catch {
    /* Ссылка остаётся в карточке рейса — перевозчик перешлёт её сам. */
  }
}
