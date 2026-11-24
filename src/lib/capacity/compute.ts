/*
 * Догрузы (6.11.2026): свободное место в машине по ходу рейса.
 *
 * Чистый модуль без базы и путей @/ — его гоняет node --test.
 *
 * Модель:
 *   · вместимость — сцепка из конструктора (машина + прицеп рейса), без
 *     неё — машина и прицеп по отдельности; неизвестная часть прицепа
 *     добавляет ноль (лучше недодать места, чем продать лишнее);
 *   · заказ занимает свои погрузочные метры и вес самой тяжёлой точки
 *     (как app.order_max_weight_kg) от первой погрузки до последней
 *     выгрузки. Промежуточная выгрузка места не освобождает: сколько
 *     снято — неизвестно;
 *   · время точки без часа — весь день (с 00:00 по 23:59): заказы одного
 *     дня без времени считаются едущими вместе;
 *   · перецеп, контейнер и самосвал занимают машину целиком;
 *   · «отрезок» (run) — непрерывная часть маршрута, где в машине есть
 *     груз; свободное место отрезка — наименьшее по его участкам.
 * Паллеты в RAHTIS не моделируются: их число перевозчик вписывает сам.
 * Исключение — слово водителя (24.11.2026, внизу модуля): он считает
 * EUR-паллетоместа, а метры из них выводятся как 0,4 ldm на место.
 */

export type Dims = { ldm: number | null; kg: number | null; pallets: number | null };

export type TripStopInput = {
  sequence: number;
  role: string;
  city: string;
  country: string | null;
  lat: number | null;
  lon: number | null;
  /** YYYY-MM-DD */
  date: string | null;
  /** HH:MM или HH:MM:SS */
  time: string | null;
  weightKg: number | null;
  completed: boolean;
  /** Точка в базе — граница места в пути (24.11.2026). */
  id?: string | null;
  /** ISO, когда точку отметили пройденной. */
  doneAt?: string | null;
};

export type TripOrderInput = {
  id: string;
  ref: string;
  haulKind: string;
  ldm: number | null;
  pallets?: number | null;
  stops: TripStopInput[];
};

export type UnitInput = { ldm: number | null; payloadKg: number | null };

export type CapacityInput = {
  vehicleClass: string;
  vehicle: UnitInput;
  trailer?: UnitInput | null;
  combo?: UnitInput | null;
  pallets?: number | null;
};

export type Place = { city: string; country: string | null; lat: number | null; lon: number | null };

export type Leg = { from: Place; to: Place; onboard: Dims; free: Dims };

export type Proposal = {
  vehicleId: string;
  /** Первый заказ отрезка — ключ предложения вместе с машиной. */
  anchorOrderId: string;
  orderIds: string[];
  refs: string[];
  from: Place;
  to: Place;
  availableFrom: string;
  availableTo: string;
  capacity: Dims;
  onboard: Dims;
  free: Dims;
  legs: Leg[];
  /** Отрезок начался: машина прошла его первую точку. */
  started: boolean;
  /** Есть что показать: место выше порога, отрезок не начался и не в прошлом. */
  offerable: boolean;
};

const LOAD_ROLES = new Set(['PICKUP', 'EXTRA_LOAD']);
const UNLOAD_ROLES = new Set(['DELIVERY', 'EXTRA_UNLOAD']);
/** Груз едет в кузове перевозчика — только тогда в машине бывает место. */
export const GROUPAGE_HAULS = new Set(['VAN', 'TRUCK', 'SEMI']);

/** Меньше этого — не место, а щель: не предлагаем. */
export const MIN_FREE_LDM = 1;
export const MIN_FREE_KG = 500;
/** Полуприцеп до 8 м из 13,6 — частичная загрузка. */
export const PARTIAL_SEMI_LDM = 8;

/** Каботаж: регламент 1072/2009, ст. 8 (ред. 2020/1055). */
export const CABOTAGE = { maxOps: 3, days: 7, coolingDays: 4 } as const;

/** Координата для показа и поиска — сетка 0,1° (как у стола): точный адрес не вычисляется. */
export function coarse(value: number | null | undefined): number | null {
  return value === null || value === undefined || !Number.isFinite(value) ? null : Math.round(value * 10) / 10;
}

export function coarsePlace(place: Place): Place {
  return { ...place, lat: coarse(place.lat), lon: coarse(place.lon) };
}

const sum = (a: number | null, b: number | null): number | null => (a === null ? null : a + (b ?? 0));

/** Вместимость машины на рейсе. */
export function vehicleCapacity(input: CapacityInput): Dims {
  const pallets = input.pallets ?? null;
  if (input.combo && (input.combo.ldm !== null || input.combo.payloadKg !== null)) {
    return { ldm: input.combo.ldm, kg: input.combo.payloadKg, pallets };
  }
  const trailer = input.trailer ?? null;
  if (input.vehicleClass === 'TRACTOR') {
    /* Тягач без полуприцепа рейса места не имеет. */
    return trailer ? { ldm: trailer.ldm, kg: trailer.payloadKg, pallets } : { ldm: null, kg: null, pallets };
  }
  if (trailer) {
    return {
      ldm: sum(input.vehicle.ldm, trailer.ldm),
      kg: sum(input.vehicle.payloadKg, trailer.payloadKg),
      pallets,
    };
  }
  return { ldm: input.vehicle.ldm, kg: input.vehicle.payloadKg, pallets };
}

/** Частичная загрузка: фургон и грузовик — всегда, фура — до 8 погрузочных метров. */
export function isPartialLoad(haulKind: string, ldm: number | null): boolean {
  if (haulKind === 'VAN' || haulKind === 'TRUCK') return true;
  return haulKind === 'SEMI' && ldm !== null && ldm <= PARTIAL_SEMI_LDM;
}

/** Груз помещается: по каждому измерению, где известны обе величины. */
export function fits(load: Dims, free: Dims): boolean {
  const ok = (need: number | null, room: number | null) => need === null || room === null || need <= room + 1e-9;
  return ok(load.ldm, free.ldm) && ok(load.kg, free.kg) && ok(load.pallets, free.pallets);
}

/** Каботаж: погрузка и выгрузка в одной стране, а перевозчик из другой. */
export function isCabotage(carrierCountry: string | null, fromCountry: string | null, toCountry: string | null): boolean {
  return Boolean(carrierCountry && fromCountry && toCountry && fromCountry === toCountry && fromCountry !== carrierCountry);
}

/** Сколько каботажных операций осталось в окне (информационно; решает перевозчик). */
export function cabotageLeft(opsLast7Days: number): number {
  return Math.max(CABOTAGE.maxOps - opsLast7Days, 0);
}

type Span = {
  order: TripOrderInput;
  start: string;
  end: string;
  startStop: TripStopInput | null;
  endStop: TripStopInput | null;
  load: Dims;
  full: boolean;
  started: boolean;
};

const stamp = (stop: TripStopInput, edge: 'start' | 'end'): string | null => {
  if (!stop.date) return null;
  const time = stop.time ? stop.time.slice(0, 5) : edge === 'start' ? '00:00' : '23:59';
  return `${stop.date} ${time}`;
};

/** Интервал заказа: от первой погрузки до последней выгрузки. Без дат — весь горизонт. */
function spanOf(order: TripOrderInput): Span {
  const stops = [...order.stops].sort((a, b) => a.sequence - b.sequence);
  const loads = stops.filter((s) => LOAD_ROLES.has(s.role));
  const unloads = stops.filter((s) => UNLOAD_ROLES.has(s.role));
  const startStop = loads[0] ?? stops[0] ?? null;
  const endStop = unloads[unloads.length - 1] ?? stops[stops.length - 1] ?? null;
  /* Дата не указана у точки — берём ближайшую известную того же заказа. */
  const dated = stops.filter((s) => s.date);
  const startKey = startStop ? (stamp(startStop, 'start') ?? (dated[0] ? stamp(dated[0], 'start') : null)) : null;
  const endKey = endStop ? (stamp(endStop, 'end') ?? (dated.length ? stamp(dated[dated.length - 1], 'end') : null)) : null;
  const weights = stops.map((s) => s.weightKg ?? 0);
  const full = !GROUPAGE_HAULS.has(order.haulKind) || order.ldm === null;
  return {
    order,
    start: startKey ?? '0000-00-00 00:00',
    end: endKey && startKey && endKey >= startKey ? endKey : '9999-12-31 23:59',
    startStop,
    endStop,
    load: { ldm: order.ldm, kg: weights.length ? Math.max(...weights) : 0, pallets: order.pallets ?? 0 },
    full,
    started: stops.some((s) => s.completed),
  };
}

const placeOf = (stop: TripStopInput | null): Place => ({
  city: stop?.city ?? '',
  country: stop?.country ?? null,
  lat: stop?.lat ?? null,
  lon: stop?.lon ?? null,
});

/** Сумма грузов заказов; «целиком» — вся вместимость. */
function onboardOf(spans: Span[], capacity: Dims): Dims {
  const full = spans.some((s) => s.full);
  const add = (pick: (d: Dims) => number | null, cap: number | null) =>
    full ? cap : spans.reduce((total, s) => total + (pick(s.load) ?? 0), 0);
  return {
    ldm: add((d) => d.ldm, capacity.ldm ?? Number.POSITIVE_INFINITY),
    kg: add((d) => d.kg, capacity.kg ?? Number.POSITIVE_INFINITY),
    pallets: add((d) => d.pallets, capacity.pallets ?? Number.POSITIVE_INFINITY),
  };
}

/** Свободно = вместимость − груз; неизвестная вместимость — неизвестно. Вниз: до 0,1 м и 100 кг. */
export function freeOf(capacity: Dims, onboard: Dims): Dims {
  const room = (cap: number | null, used: number | null, step: number) =>
    cap === null ? null : Math.max(Math.floor(((cap - (used ?? 0)) / step) + 1e-9) * step, 0);
  return {
    ldm: capacity.ldm === null ? null : Math.round(room(capacity.ldm, onboard.ldm, 0.1)! * 10) / 10,
    kg: room(capacity.kg, onboard.kg, 100),
    pallets: room(capacity.pallets, onboard.pallets, 1),
  };
}

const minDims = (a: Dims, b: Dims): Dims => ({
  ldm: a.ldm === null ? b.ldm : b.ldm === null ? a.ldm : Math.min(a.ldm, b.ldm),
  kg: a.kg === null ? b.kg : b.kg === null ? a.kg : Math.min(a.kg, b.kg),
  pallets: a.pallets === null ? b.pallets : b.pallets === null ? a.pallets : Math.min(a.pallets, b.pallets),
});

/** Место стоит показывать: хоть одно измерение известно и все известные выше порога. */
export function worthOffering(free: Dims): boolean {
  if (free.ldm === null && free.kg === null) return false;
  return (free.ldm === null || free.ldm >= MIN_FREE_LDM) && (free.kg === null || free.kg >= MIN_FREE_KG);
}

/**
 * Предложения по одной машине: заказы рейса → отрезки с грузом →
 * свободное место по участкам и наименьшее на отрезке.
 */
export function proposalsForVehicle(
  vehicleId: string,
  capacity: Dims,
  orders: TripOrderInput[],
  today: string,
): Proposal[] {
  const spans = orders.map(spanOf).sort((a, b) => (a.start === b.start ? a.order.id.localeCompare(b.order.id) : a.start < b.start ? -1 : 1));

  /* Отрезки: пересекающиеся интервалы (закрытые — касание считается пересечением). */
  const runs: Span[][] = [];
  let current: Span[] = [];
  let currentEnd = '';
  for (const span of spans) {
    if (current.length && span.start <= currentEnd) {
      current.push(span);
      if (span.end > currentEnd) currentEnd = span.end;
    } else {
      if (current.length) runs.push(current);
      current = [span];
      currentEnd = span.end;
    }
  }
  if (current.length) runs.push(current);

  return runs.map((run) => {
    /* Точки участков: начала и концы заказов по времени. */
    const points = [
      ...run.map((s) => ({ key: s.start, place: placeOf(s.startStop) })),
      ...run.map((s) => ({ key: s.end, place: placeOf(s.endStop) })),
    ].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));

    const legs: Leg[] = [];
    for (let i = 0; i + 1 < points.length; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      if (a.key === b.key && a.place.city === b.place.city) continue;
      const aboard = run.filter((s) => s.start <= a.key && s.end >= b.key);
      const onboard = onboardOf(aboard, capacity);
      legs.push({ from: a.place, to: b.place, onboard, free: freeOf(capacity, onboard) });
    }

    /* Наибольшая загрузка — в одной из точек начала (интервалы закрытые). */
    let peak: Dims = { ldm: 0, kg: 0, pallets: 0 };
    for (const s of run) {
      const at = onboardOf(run.filter((o) => o.start <= s.start && o.end >= s.start), capacity);
      peak = {
        ldm: Math.max(peak.ldm ?? 0, at.ldm ?? 0),
        kg: Math.max(peak.kg ?? 0, at.kg ?? 0),
        pallets: Math.max(peak.pallets ?? 0, at.pallets ?? 0),
      };
    }
    const free = legs.reduce((acc, leg) => minDims(acc, leg.free), freeOf(capacity, peak));

    const first = run[0];
    const last = run.reduce((a, b) => (b.end > a.end ? b : a));
    const availableFrom = first.start.slice(0, 10);
    const availableTo = last.end.slice(0, 10);
    /* Любая пройденная точка отрезка — машина уже в пути, предлагать поздно. */
    const started = run.some((s) => s.started);
    const dated = !availableFrom.startsWith('0000') && !availableTo.startsWith('9999');

    return {
      vehicleId,
      anchorOrderId: first.order.id,
      orderIds: run.map((s) => s.order.id),
      refs: run.map((s) => s.order.ref),
      from: placeOf(first.startStop),
      to: placeOf(last.endStop),
      availableFrom: dated ? availableFrom : today,
      availableTo: dated ? availableTo : today,
      capacity,
      onboard: peak,
      free,
      legs,
      started,
      offerable: dated && !started && availableFrom >= today && worthOffering(free),
    };
  });
}

/** Коротко для строки: «6 ldm · 9 t». Метры и тонны пишутся одинаково на всех языках платформы. */
export function spaceLabel(free: Dims, locale: string): string {
  const n = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const parts: string[] = [];
  if (free.ldm !== null) parts.push(`${n.format(free.ldm)} ldm`);
  if (free.kg !== null) parts.push(`${n.format(free.kg / 1000)} t`);
  return parts.join(' · ');
}

/** Режим публикации: своя строка машины, иначе компании, иначе «спрашивать». */
export type PublishMode = 'ASK' | 'AUTO' | 'NEVER';

export function effectiveMode(
  settings: readonly { vehicleId: string | null; mode: string }[],
  vehicleId: string,
): PublishMode {
  const own = settings.find((s) => s.vehicleId === vehicleId);
  const company = settings.find((s) => s.vehicleId === null);
  const mode = own?.mode ?? company?.mode ?? 'ASK';
  return mode === 'AUTO' || mode === 'NEVER' ? mode : 'ASK';
}

/** Поправка перевозчика: в разумных пределах, не больше вместимости. */
export function correctFree(computed: Dims, capacity: Dims, input: Partial<Dims>): Dims {
  const clamp = (value: number | null | undefined, fallback: number | null, cap: number | null, max: number, step: number) => {
    if (value === undefined) return fallback;
    if (value === null || !Number.isFinite(value) || value < 0) return fallback;
    const top = Math.min(cap ?? max, max);
    return Math.round(Math.min(value, top) / step) * step;
  };
  return {
    ldm: (() => {
      const v = clamp(input.ldm, computed.ldm, capacity.ldm, 20, 0.1);
      return v === null ? null : Math.round(v * 10) / 10;
    })(),
    kg: clamp(input.kg, computed.kg, capacity.kg, 60000, 1),
    pallets: clamp(input.pallets, computed.pallets, capacity.pallets, 66, 1),
  };
}

/* ── Слово водителя (24.11.2026) ─────────────────────────────────────
 *
 * Расчёт не видит кузова: укладка, груз вне системы, частичная выгрузка,
 * пломба. Водитель после отметки погрузки или выгрузки (или в любой
 * момент рейса) говорит, сколько EUR-паллетомест осталось. Его слово
 * заменяет расчёт места на отрезке до следующей отметки погрузки или
 * выгрузки на этой машине, но не дольше 12 часов. Прибытие на точку
 * место не меняет и слово не гасит. Вес остаётся расчётным: водитель
 * его не знает. Пломба — ноль во всём: догрузить нельзя.
 */

/** EUR-паллета 1,2 × 0,8 м: на полу шириной 2,4 м место занимает 0,4 погрузочного метра. */
export const LDM_PER_PALLET = 0.4;
/** Предел колонки базы (driver_space_reports, capacity_offers). */
export const MAX_PALLETS = 66;
/** Вместимость машины неизвестна — счётчик листа водителя до полуприцепа 13,6 м. */
export const FALLBACK_PALLETS = 34;
/** Сколько живёт слово водителя без новых отметок. */
export const REPORT_TTL_MS = 12 * 60 * 60_000;
/** Разница с расчётом, с которой кабинет предупреждает: 2 погрузочных метра — 5 мест. */
export const REPORT_GAP_LDM = 2;
/** Часы телефона могут спешить: столько «из будущего» ещё принимаем (как app.client_time). */
const CLOCK_SKEW_MS = 5 * 60_000;

/** Паллетоместа из погрузочных метров — вниз; неизвестно — неизвестно. */
export function palletPlaces(ldm: number | null | undefined): number | null {
  if (ldm === null || ldm === undefined || !Number.isFinite(ldm) || ldm <= 0) return null;
  return Math.min(Math.floor(ldm / LDM_PER_PALLET + 1e-6), MAX_PALLETS);
}

/** Погрузочные метры из паллетомест, до 0,1 м. */
export function palletsToLdm(pallets: number): number {
  return Math.round(Math.max(pallets, 0) * LDM_PER_PALLET * 10) / 10;
}

/** Верх счётчика у водителя: вместимость машины в местах, иначе запасной предел. */
export function reportCap(capacityPallets: number | null | undefined): number {
  return capacityPallets && capacityPallets > 0 ? Math.min(capacityPallets, MAX_PALLETS) : FALLBACK_PALLETS;
}

/** Число мест с телефона: целое, от 0 до верха; мусор — null. */
export function clampPallets(value: unknown, cap: number): number | null {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : Number.NaN;
  if (!Number.isFinite(n)) return null;
  return Math.min(Math.max(Math.round(n), 0), cap);
}

export type SpaceReport = {
  id: string;
  vehicleId: string;
  orderId: string;
  freePallets: number;
  /** Вместимость в местах, от которой считал водитель (база); пусто — неизвестна. */
  capacityPallets: number | null;
  sealed: boolean;
  stackable: boolean;
  photoPath: string | null;
  /** ISO, время нажатия на телефоне. */
  reportedAt: string;
};

/**
 * Действующее слово водителя для отрезка: та же машина, заказ отрезка,
 * не старше 12 часов и после него не было отметки погрузки или выгрузки
 * (marks — время отметок точек отрезка, ISO). Из нескольких — последнее.
 */
export function activeReport(
  reports: readonly SpaceReport[],
  vehicleId: string,
  orderIds: readonly string[],
  marks: readonly (string | null | undefined)[],
  now: number,
): SpaceReport | null {
  const markTimes = marks.map((m) => (m ? Date.parse(m) : Number.NaN)).filter((m) => Number.isFinite(m));
  let best: SpaceReport | null = null;
  let bestAt = Number.NEGATIVE_INFINITY;
  for (const r of reports) {
    if (r.vehicleId !== vehicleId || !orderIds.includes(r.orderId)) continue;
    const at = Date.parse(r.reportedAt);
    if (!Number.isFinite(at) || at > now + CLOCK_SKEW_MS || now - at >= REPORT_TTL_MS) continue;
    /* Отметка позже слова — место после неё уже другое. */
    if (markTimes.some((m) => m > at)) continue;
    if (at > bestAt) {
      best = r;
      bestAt = at;
    }
  }
  return best;
}

export type DriverSpace = {
  report: SpaceReport;
  /** Действующее место: метры и места со слов водителя, вес — расчётный. */
  free: Dims;
  /** Расчёт для сравнения; места — из расчётных метров. */
  computed: Dims;
  /** Слово водителя и расчёт расходятся заметно — кабинет предупреждает. */
  differs: boolean;
};

/** «Сказано или посчитано»: слово водителя поверх расчёта отрезка. Нет слова — null. */
export function applyDriverReport(computed: Dims, capacity: Dims, report: SpaceReport | null): DriverSpace | null {
  if (!report) return null;
  const cap = palletPlaces(capacity.ldm) ?? report.capacityPallets;
  const pallets = report.sealed ? 0 : Math.min(Math.max(Math.round(report.freePallets), 0), cap ?? MAX_PALLETS);
  const ldmFromPallets = palletsToLdm(pallets);
  const ldm = capacity.ldm === null ? ldmFromPallets : Math.min(ldmFromPallets, capacity.ldm);
  const free: Dims = {
    ldm,
    kg: report.sealed ? 0 : computed.kg,
    pallets,
  };
  const computedView: Dims = { ...computed, pallets: computed.pallets ?? palletPlaces(computed.ldm) ?? (computed.ldm === 0 ? 0 : null) };
  /* Пломба — не расхождение, а запрет догрузки: значка «Sinetöity» достаточно. */
  const differs = !report.sealed && computed.ldm !== null && Math.abs(computed.ldm - ldm) >= REPORT_GAP_LDM - 1e-9;
  return { report, free, computed: computedView, differs };
}

/* ── Место машины в пути (решение владельца 24.11.2026) ───────────────
 *
 * Отрезок начался — прежде предлагать было поздно. Теперь по слову
 * водителя можно показать место на оставшемся пути до следующей
 * выгрузки:
 *   · слово действует (activeReport: не перекрыто отметкой, < 12 ч),
 *     без пломбы и с местами больше нуля;
 *   · от последней пройденной точки до ближайшей непройденной выгрузки,
 *     и ближайшая непройденная точка рейса — именно выгрузка: перед
 *     погрузкой место водителя ещё уменьшится (лучше недодать);
 *   · место — паллетоместа водителя (→ ldm) и расчётный вес; диспетчер
 *     может только уменьшить;
 *   · публикует диспетчер нажатием, автопубликации нет. Снимает база:
 *     следующая отметка точки, 12 часов, пломба или «мест нет» от водителя
 *     (app.capacity_offer_live). Погрузка догруза — впереди машины
 *     и не в стороне от пути (app.capacity_pickup_ahead, зеркало — pickupAhead).
 */

export type OnTheWay = {
  reportId: string;
  /** Последняя пройденная точка (город, сетка 0,1° — при показе). */
  from: Place;
  /** Ближайшая выгрузка. */
  to: Place;
  untilStopId: string;
  availableFrom: string;
  availableTo: string;
  free: Dims;
};

/** Порядок непройденных точек: время по плану, без даты — после датированных; в заказе — по номеру. */
function pendingKey(stop: TripStopInput, orderIndex: number): string {
  const at = stamp(stop, 'start') ?? '9999-12-31 23:59';
  return `${at}|${String(orderIndex).padStart(4, '0')}|${String(stop.sequence).padStart(6, '0')}`;
}

/**
 * Какой отрезок можно предложить по слову водителя, когда машина уже в
 * пути. orders — заказы отрезка (run), driver — applyDriverReport.
 * Нельзя — null.
 */
export function onTheWaySegment(orders: readonly TripOrderInput[], driver: DriverSpace | null, today: string): OnTheWay | null {
  if (!driver || driver.report.sealed || driver.report.freePallets <= 0) return null;
  if (!orders.every((o) => GROUPAGE_HAULS.has(o.haulKind))) return null;

  const all = orders.flatMap((o, i) => o.stops.map((s) => ({ s, i })));
  const done = all.filter((x) => x.s.completed);
  if (done.length === 0) return null;

  const pending = all.filter((x) => !x.s.completed).sort((a, b) => (pendingKey(a.s, a.i) < pendingKey(b.s, b.i) ? -1 : 1));
  const next = pending[0];
  if (!next || !UNLOAD_ROLES.has(next.s.role) || !next.s.id) return null;

  /* Где машина сейчас: последняя отметка по времени, без времени — по плану. */
  const doneAt = (x: { s: TripStopInput }) => (x.s.doneAt ? Date.parse(x.s.doneAt) : Number.NaN);
  const last = done.reduce((a, b) => {
    const ta = doneAt(a);
    const tb = doneAt(b);
    if (Number.isFinite(ta) && Number.isFinite(tb)) return tb > ta ? b : a;
    if (Number.isFinite(tb) !== Number.isFinite(ta)) return Number.isFinite(tb) ? b : a;
    return pendingKey(b.s, b.i) > pendingKey(a.s, a.i) ? b : a;
  });

  const free: Dims = { ldm: driver.free.ldm, kg: driver.free.kg, pallets: driver.free.pallets };
  if (!worthOffering(free)) return null;

  const until = next.s.date && next.s.date > today ? next.s.date : today;
  return {
    reportId: driver.report.id,
    from: placeOf(last.s),
    to: placeOf(next.s),
    untilStopId: next.s.id,
    availableFrom: today,
    availableTo: until,
    free,
  };
}

/** Поправка диспетчера к месту в пути: только вниз от слова водителя и расчётного веса. */
export function capToDriver(input: Dims, driverFree: Dims): Dims {
  const cap = (v: number | null, top: number | null) => (top === null ? v : v === null ? top : Math.min(v, top));
  return { ldm: cap(input.ldm, driverFree.ldm), kg: cap(input.kg, driverFree.kg), pallets: cap(input.pallets, driverFree.pallets) };
}

/* ── Погрузка догруза впереди машины (24.11.2026) ─────────────────────
 *
 * Зеркало app.capacity_pickup_ahead (20261205160000_capacity_pickup_detour):
 * для места в пути погрузка догруза
 *   · не дальше от конца отрезка, чем машина (впереди, а не позади);
 *   · не в стороне: машина → погрузка → конец отрезка не длиннее, чем
 *     машина → конец × 1,3 + 30 км. Без этого погрузка в Лахти проходила
 *     для машины Турку → Хельсинки: до Хельсинки от Лахти ближе.
 * Все точки — по сетке 0,1°, расстояния по прямой (гаверсинус, как
 * app.km_between). Нет координат — нельзя.
 */

export const PICKUP_DETOUR_FACTOR = 1.3;
export const PICKUP_DETOUR_KM = 30;

type LatLon = { lat: number | null; lon: number | null };

const grid = (v: number) => Math.round(v * 10) / 10;

/** Километры между точками по гаверсинусу — как app.km_between. */
export function kmBetween(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return (2 * 6371000 * Math.asin(Math.sqrt(h))) / 1000;
}

/** Погрузка впереди машины и не в стороне от пути до конца отрезка. vehicle и to — уже по сетке (точки from и to предложения). */
export function pickupAhead(vehicle: LatLon, pickup: LatLon, to: LatLon): boolean {
  if (vehicle.lat === null || vehicle.lon === null || pickup.lat === null || pickup.lon === null || to.lat === null || to.lon === null) {
    return false;
  }
  const v = { lat: vehicle.lat, lon: vehicle.lon };
  const k = { lat: grid(pickup.lat), lon: grid(pickup.lon) };
  const end = { lat: to.lat, lon: to.lon };
  const direct = kmBetween(v, end);
  const fromPickup = kmBetween(k, end);
  if (fromPickup > direct) return false;
  return kmBetween(v, k) + fromPickup <= direct * PICKUP_DETOUR_FACTOR + PICKUP_DETOUR_KM;
}
