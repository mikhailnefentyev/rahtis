/**
 * Суточные водителя по правилам страны работодателя.
 *
 * СПРАВКА, А НЕ РАСЧЁТ ЗАРПЛАТЫ — как и финский калькулятор
 * (src/lib/driverPay.ts). Считает ровно то, что настроено в наборе
 * суточных, и показывает, где правило страны требует внимания: потолок
 * Латвии, налогооблагаемая часть в Литве, польская «диета», которая с
 * 2022 года — зарплата. Источники и цифры:
 * docs/pay/research-driver-pay-countries.md.
 *
 * День — местная дата смены (как у driverPay). Страна дня — где водитель
 * его провёл (правка перевозчика или последняя страна точек рейсов).
 *
 * Модуль без импортов: тесты гоняются голым `node --test`.
 */

export type AllowanceRule =
  | 'PL_DOMESTIC'
  | 'PL_INTERNATIONAL'
  | 'EE_ABROAD'
  | 'LV_TRIP'
  | 'LT_ABROAD'
  | 'GENERIC'
  | 'BE_SEJOUR'
  | 'NL_CAO_HOURLY'
  | 'CZ_ZP';

/** Правила, которым нужно время выезда и возврата, а не страна дня (BE, NL — 25.11.2026). */
export const TIME_BASED_RULES: readonly AllowanceRule[] = ['BE_SEJOUR', 'NL_CAO_HOURLY'];

export type AllowanceRate = {
  country: string;
  currency: string;
  dayCents: number;
  hotelLimitCents?: number | null;
};

export type AllowanceSet = {
  rule: AllowanceRule;
  /** Страна работодателя: дни в ней — внутренние. */
  country: string;
  /** Валюта набора (польская внутренняя диета — злотые). */
  currency: string;
  /** Параметры правила (см. ниже по правилам); числа — центы и б.п. */
  params: Record<string, unknown>;
  rates: AllowanceRate[];
};

export type NightType = 'HOME' | 'CAB' | 'HOTEL' | 'FREE';

export type AllowanceDayInput = {
  date: string;
  /** Страна дня; null — неизвестна (нет точек рейсов и правки). */
  country: string | null;
  /** Продолжительность смены от начала до конца, с перерывами, — для неполного дня. */
  spanMinutes: number;
  /**
   * Местная минута суток начала первой смены дня (0–1439); конец — это
   * startMinute + spanMinutes. Нужна BE_SEJOUR и NL_CAO_HOURLY: выезд и
   * возврат. NULL — смен в этот день не было.
   */
  startMinute?: number | null;
  night?: NightType | null;
  /** Бесплатное питание: B, L, D. */
  meals?: string | null;
};

export type AllowanceDay = {
  date: string;
  country: string | null;
  abroad: boolean;
  /** Доля дня: 0, 1/3, 1/2, 1 — по правилу неполного дня. */
  fraction: number;
  /** Суточные (или надбавка за день за границей) в валюте строки. */
  allowanceCents: number;
  /** Ночлег без счёта (польский ryczałt) — в валюте строки. */
  lodgingCents: number;
  currency: string;
  /**
   * PER_DIEM — возмещение расходов, не зарплата; WAGE — польская
   * надбавка за день за границей: с 2022 это часть зарплаты.
   */
  kind: 'PER_DIEM' | 'WAGE';
  /** Без налога (по правилу страны) / облагается — справочно. */
  taxFreeCents: number;
  taxableCents: number;
};

export type AllowanceWarning =
  | { code: 'NO_COUNTRY'; days: number }
  | { code: 'NO_RATE'; countries: string[] }
  | { code: 'PL_INTL_IS_WAGE' }
  | { code: 'PL_ZUS_RELIEF'; days: number; eurCents: number }
  | { code: 'EE_LATER_RATE'; days: number }
  | { code: 'LV_CAP'; month: string; excessCents: number; currency: string }
  | { code: 'LT_TAXABLE'; month: string; taxableCents: number; currency: string };

export type AllowanceSummary = {
  days: AllowanceDay[];
  /** Итог в валюте отчёта (target): суточные, ночлег, без налога, облагается. */
  totals: {
    currency: string;
    allowanceCents: number;
    lodgingCents: number;
    taxFreeCents: number;
    taxableCents: number;
    /** Есть суммы, которые не пересчитать в валюту отчёта (нет курса). */
    missingRate: boolean;
  };
  warnings: AllowanceWarning[];
};

export type FxConvert = (cents: number, from: string, to: string, day: string) => number | null;

const num = (value: unknown, fallback: number): number => {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
};

/** Неполный день по польским правилам командировки: < 8 ч — 0, 8–12 — ½, > 12 — 1. */
function plDomesticFraction(span: number): number {
  if (span < 8 * 60) return 0;
  if (span <= 12 * 60) return 0.5;
  return 1;
}

/** Дни за границей < 12 ч в польской льготе PIT: ≤ 8 ч — ⅓, 8–12 — ½, больше — целый. */
function plThirdsFraction(span: number): number {
  if (span <= 8 * 60) return 1 / 3;
  if (span < 12 * 60) return 0.5;
  return 1;
}

/** Вычет за бесплатное питание (PL § 7): завтрак 25 %, обед 50 %, ужин 25 %. */
/**
 * Чехия (03.12.2026), zákoník práce § 163 и § 170: доля дня по
 * продолжительности. За границей — по времени вне ČR в календарный день:
 * > 18 ч — вся ставка, > 12 ч — 2/3, от 1 ч — 1/3 (§ 170 odst. 3). Время
 * вне страны здесь — продолжительность смены дня (точного времени
 * пересечения границы нет), поэтому сумма — оценка.
 */
function czAbroadFraction(span: number): number {
  if (span > 1080) return 1;
  if (span > 720) return 2 / 3;
  return span >= 60 ? 1 / 3 : 0;
}

/** Полоса туземного стравного: 5–12 ч — 0, > 12 до 18 ч — 1, > 18 ч — 2; короче 5 ч — −1 (не положено). */
function czDomesticBand(span: number): number {
  if (span > 1080) return 2;
  if (span > 720) return 1;
  return span >= 300 ? 0 : -1;
}

/** Число бесплатных приёмов пищи (B, L, D). */
const mealCount = (meals: string | null | undefined) => ['B', 'L', 'D'].filter((m) => (meals ?? '').toUpperCase().includes(m)).length;

function mealCut(meals: string | null | undefined): number {
  const m = (meals ?? '').toUpperCase();
  return (m.includes('B') ? 0.25 : 0) + (m.includes('L') ? 0.5 : 0) + (m.includes('D') ? 0.25 : 0);
}

const monthOf = (date: string) => date.slice(0, 7);

const DAY_MINUTES = 1440;
const dayIndex = (date: string) => Math.round(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
const awayNight = (night: NightType | null | undefined) => night === 'CAB' || night === 'HOTEL' || night === 'FREE';
/** Пересечение отрезков минут [a1, a2) и [b1, b2). */
const overlap = (a1: number, a2: number, b1: number, b2: number) => Math.max(0, Math.min(a2, b2) - Math.max(a1, b1));
const minuteParam = (value: unknown, fallback: number): number => {
  if (typeof value === 'string' && /^\d{1,2}:\d{2}$/.test(value)) {
    const [h, m] = value.split(':').map(Number);
    return h * 60 + m;
  }
  return num(value, fallback);
};

/**
 * Поездки с ночёвкой вне дома: подряд идущие дни с ночью CAB/HOTEL/FREE и
 * день возврата (следующий за последней такой ночью, если он есть в
 * списке). Ночь — из правки перевозчика (driver_day_facts).
 */
type Trip = { days: AllowanceDayInput[]; returnDay: AllowanceDayInput | null };

function tripsOf(days: AllowanceDayInput[]): { trips: Trip[]; inTrip: Set<string> } {
  const trips: Trip[] = [];
  const inTrip = new Set<string>();
  let cur: Trip | null = null;
  for (let i = 0; i < days.length; i += 1) {
    const d = days[i];
    const prev = i > 0 ? days[i - 1] : null;
    const consecutive = prev !== null && dayIndex(d.date) - dayIndex(prev.date) === 1;
    if (cur && !consecutive) cur = null;
    if (awayNight(d.night)) {
      if (!cur) {
        cur = { days: [], returnDay: null };
        trips.push(cur);
      }
      cur.days.push(d);
      inTrip.add(d.date);
    } else if (cur) {
      cur.returnDay = d;
      inTrip.add(d.date);
      cur = null;
    }
  }
  return { trips, inTrip };
}

/** Минуты поездки от выезда до возврата. Нет дня возврата — до 24:00 последней ночи вне дома. */
function tripSpan(trip: Trip): { departure: number; minutes: number; returnEnd: number | null } {
  const first = trip.days[0];
  const departure = first.startMinute ?? 0;
  const firstIndex = dayIndex(first.date);
  if (!trip.returnDay) {
    const last = trip.days[trip.days.length - 1];
    return { departure, minutes: (dayIndex(last.date) - firstIndex + 1) * DAY_MINUTES - departure, returnEnd: null };
  }
  const r = trip.returnDay;
  const returnEnd = r.startMinute != null ? r.startMinute + r.spanMinutes : 0;
  return { departure, minutes: (dayIndex(r.date) - firstIndex) * DAY_MINUTES + returnEnd - departure, returnEnd };
}

/**
 * BE · indemnité de séjour / verblijfsvergoeding PC 140.03 (SIRS
 * Guidelines Transport 2024, 3.4.1): за каждый начатый период 24 ч от
 * выезда, если водитель по службе отдыхает вне дома. Поездка короче
 * 24 ч — сумма «−24u», иначе каждый начатый период — «+24u»; сумма
 * ложится на день начала периода. 25.11.2026: как делятся +24u и −24u —
 * не подтверждено текстом CCT, это оценка (docs/countries/be.md, разд. 4).
 */
function beSejourDays(set: AllowanceSet, days: AllowanceDayInput[]): Map<string, number> {
  const p = set.params ?? {};
  const over = num(p.over24Cents, 4793);
  const under = num(p.under24Cents, 1943);
  const out = new Map<string, number>();
  const { trips } = tripsOf(days);
  for (const trip of trips) {
    const { departure, minutes } = tripSpan(trip);
    const all = trip.returnDay ? [...trip.days, trip.returnDay] : trip.days;
    const firstIndex = dayIndex(trip.days[0].date);
    const dayAt = (offset: number) => {
      const index = firstIndex + Math.floor((departure + offset) / DAY_MINUTES);
      return (all.find((d) => dayIndex(d.date) === index) ?? all[all.length - 1]).date;
    };
    if (minutes < DAY_MINUTES) {
      out.set(dayAt(0), (out.get(dayAt(0)) ?? 0) + under);
      continue;
    }
    const periods = Math.ceil(minutes / DAY_MINUTES);
    for (let k = 0; k < periods; k += 1) {
      const date = dayAt(k * DAY_MINUTES);
      out.set(date, (out.get(date) ?? 0) + over);
    }
  }
  return out;
}

/**
 * NL · verblijfkosten CAO Beroepsgoederenvervoer 2026 ст. 40 (суммы нетто
 * с 1.1.2026, docs/countries/nl.md разд. 4.5):
 *   однодневный рейс — больше 4 ч отсутствия: 0,83 €/ч; часы 18–24 при
 *     выезде до 14:00 — 3,77 €/ч; выезд после 14:00 и ≥ 12 ч — +15,73 €;
 *   многодневный — первый день 1,65 €/ч от выезда, часы 17–24 при выезде
 *     до 17:00 — 3,77 €/ч; промежуточный день 65,04 €; последний день
 *     1,65 €/ч до возврата, часы 18–24 — 3,77 €/ч;
 *   overstaan — выходной вне базы без работы: 15,73 € нетто + 28,20 €
 *     брутто (облагаемая часть).
 * Часы — поминутно. 25.11.2026: окна последнего дня в PDF CAO свёрстаны
 * спутанно — оценка, сверить с текстом ст. 40 п. 3c.
 */
function nlCaoDays(set: AllowanceSet, days: AllowanceDayInput[]): Map<string, { free: number; taxable: number }> {
  const p = set.params ?? {};
  const one = (p.one_day ?? {}) as Record<string, unknown>;
  const multi = (p.multi_day ?? {}) as Record<string, unknown>;
  const stay = (p.overstaan ?? {}) as Record<string, unknown>;
  const perMinute = (minutes: number, hourCents: number) => (minutes * hourCents) / 60;

  const out = new Map<string, { free: number; taxable: number }>();
  const add = (date: string, free: number, taxable = 0) => {
    const cur = out.get(date) ?? { free: 0, taxable: 0 };
    out.set(date, { free: cur.free + free, taxable: cur.taxable + taxable });
  };

  const { trips, inTrip } = tripsOf(days);

  /* Однодневные рейсы: день не в поездке с ночёвкой. */
  const minHours = num(one.min_hours, 4) * 60;
  const hour = num(one.hour_cents, 83);
  const eveningFrom = minuteParam(one.evening_from, 18 * 60);
  const eveningTo = minuteParam(one.evening_to, 24 * 60);
  const evening = num(one.evening_cents, 377);
  const eveningBefore = minuteParam(one.evening_if_departure_before, 14 * 60);
  const late = num(one.late_bonus_cents, 1573);
  const lateAfter = minuteParam(one.late_bonus_if_departure_after, 14 * 60);
  const lateMin = num(one.late_bonus_min_hours, 12) * 60;
  for (const d of days) {
    if (inTrip.has(d.date) || d.startMinute == null || d.spanMinutes <= minHours) continue;
    const dep = d.startMinute;
    const ret = dep + d.spanMinutes;
    const eveningMinutes = dep < eveningBefore ? overlap(dep, ret, eveningFrom, eveningTo) : 0;
    let amount = perMinute(d.spanMinutes - eveningMinutes, hour) + perMinute(eveningMinutes, evening);
    if (dep >= lateAfter && d.spanMinutes >= lateMin) amount += late;
    add(d.date, Math.round(amount));
  }

  /* Многодневные рейсы. */
  const firstHour = num(multi.first_hour_cents, 165);
  const firstEveningFrom = minuteParam(multi.first_evening_from, 17 * 60);
  const firstEvening = num(multi.first_evening_cents, 377);
  const firstEveningBefore = minuteParam(multi.first_evening_if_departure_before, 17 * 60);
  const middle = num(multi.middle_day_cents, 6504);
  const lastHour = num(multi.last_hour_cents, 165);
  const lastEveningFrom = minuteParam(multi.last_evening_from, 18 * 60);
  const lastEvening = num(multi.last_evening_cents, 377);
  const stayNet = num(stay.net_cents, 1573);
  const stayGross = num(stay.gross_cents, 2820);

  for (const trip of trips) {
    const { departure, returnEnd } = tripSpan(trip);
    trip.days.forEach((d, i) => {
      if (i === 0) {
        const eveningMinutes = departure < firstEveningBefore ? overlap(departure, DAY_MINUTES, firstEveningFrom, DAY_MINUTES) : 0;
        const amount = perMinute(DAY_MINUTES - departure - eveningMinutes, firstHour) + perMinute(eveningMinutes, firstEvening);
        add(d.date, Math.round(amount));
        return;
      }
      const weekday = new Date(`${d.date}T00:00:00Z`).getUTCDay();
      if (d.spanMinutes === 0 && (weekday === 0 || weekday === 6)) add(d.date, stayNet, stayGross);
      else add(d.date, middle);
    });
    if (trip.returnDay && returnEnd != null && returnEnd > 0) {
      const end = Math.min(returnEnd, DAY_MINUTES);
      const eveningMinutes = overlap(0, end, lastEveningFrom, DAY_MINUTES);
      add(trip.returnDay.date, Math.round(perMinute(end - eveningMinutes, lastHour) + perMinute(eveningMinutes, lastEvening)));
    }
  }
  return out;
}

export function computeAllowances(input: {
  set: AllowanceSet;
  days: AllowanceDayInput[];
  /** Валюта итога (валюта компании). */
  currency: string;
  fx?: FxConvert;
  /**
   * Зарплата водителя за месяц (без суточных) в валюте набора — для
   * потолка Латвии (70 %) и 50 % Литвы. Нет — проверки не делаются.
   */
  wageByMonth?: Record<string, number>;
  /** Оклад по договору в месяц в валюте набора — для литовского 1,65 МЗП. */
  baseMonthlyCents?: number | null;
}): AllowanceSummary {
  const { set } = input;
  const p = set.params ?? {};
  const home = set.country.toUpperCase();
  const rateOf = (country: string) => set.rates.find((r) => r.country.toUpperCase() === country.toUpperCase()) ?? null;

  const days: AllowanceDay[] = [];
  const missingRates = new Set<string>();
  let noCountry = 0;
  let eeLater = 0;
  let plAbroadDays = 0;

  /* Эстония: номер дня в поездке и сколько «первых» дней уже ушло в месяце. */
  let tripDay = 0;
  let lastAbroadDate: string | null = null;
  const eeFirstInMonth = new Map<string, number>();

  const sorted = [...input.days].sort((a, b) => a.date.localeCompare(b.date));

  /* BE и NL: суммы по времени выезда и возврата, страна дня не нужна. */
  if (TIME_BASED_RULES.includes(set.rule)) {
    const amounts: Map<string, { free: number; taxable: number }> =
      set.rule === 'BE_SEJOUR'
        ? new Map([...beSejourDays(set, sorted)].map(([date, cents]) => [date, { free: cents, taxable: 0 }]))
        : nlCaoDays(set, sorted);
    for (const d of sorted) {
      const country = d.country ? d.country.toUpperCase() : null;
      const a = amounts.get(d.date);
      days.push({
        date: d.date,
        country,
        abroad: Boolean(country && country !== home),
        fraction: a ? 1 : 0,
        allowanceCents: a ? a.free + a.taxable : 0,
        lodgingCents: 0,
        currency: set.currency,
        kind: 'PER_DIEM',
        taxFreeCents: a?.free ?? 0,
        taxableCents: a?.taxable ?? 0,
      });
    }
  }

  for (const d of TIME_BASED_RULES.includes(set.rule) ? [] : sorted) {
    const country = d.country ? d.country.toUpperCase() : null;
    const abroad = Boolean(country && country !== home);
    const base: AllowanceDay = {
      date: d.date,
      country,
      abroad,
      fraction: 0,
      allowanceCents: 0,
      lodgingCents: 0,
      currency: set.currency,
      kind: 'PER_DIEM',
      taxFreeCents: 0,
      taxableCents: 0,
    };

    if (!country) {
      if (d.spanMinutes > 0) noCountry += 1;
      days.push(base);
      continue;
    }

    /* Поездка Эстонии: подряд идущие дни за границей. */
    if (abroad) {
      const prev = lastAbroadDate ? Date.parse(`${lastAbroadDate}T00:00:00Z`) : null;
      const cur = Date.parse(`${d.date}T00:00:00Z`);
      tripDay = prev !== null && cur - prev <= 86_400_000 ? tripDay + 1 : 1;
      lastAbroadDate = d.date;
    }

    switch (set.rule) {
      case 'PL_DOMESTIC': {
        if (abroad) break;
        const fraction = plDomesticFraction(d.spanMinutes);
        const dayCents = num(p.day_cents, 4500);
        const amount = Math.max(0, Math.round(dayCents * fraction - dayCents * mealCut(d.meals)));
        const cabLodging = p.cab_lodging === true;
        const lodging =
          d.night === 'HOTEL' || (d.night === 'CAB' && cabLodging) ? num(p.lodging_cents, Math.round(dayCents * 1.5)) : 0;
        Object.assign(base, {
          fraction,
          allowanceCents: amount,
          lodgingCents: lodging,
          taxFreeCents: amount + lodging,
        });
        break;
      }

      case 'PL_INTERNATIONAL': {
        if (!abroad) break;
        /* С 2022 не командировка: надбавка за день за границей — зарплата; без налога — до 20 € (⅓/½). */
        plAbroadDays += 1;
        const cur = String(p.day_currency ?? 'EUR');
        const dayCents = num(p.day_cents, 0);
        const fraction = plThirdsFraction(d.spanMinutes);
        const relief = Math.round(num(p.pit_relief_cents, 2000) * fraction);
        const amount = Math.round(dayCents * (fraction === 1 ? 1 : fraction));
        Object.assign(base, {
          fraction,
          allowanceCents: amount,
          currency: cur,
          kind: 'WAGE',
          taxFreeCents: Math.min(amount, relief),
          taxableCents: Math.max(0, amount - relief),
        });
        break;
      }

      case 'EE_ABROAD': {
        if (!abroad) break;
        const month = monthOf(d.date);
        const firstDays = num(p.first_days, 15);
        const used = eeFirstInMonth.get(month) ?? 0;
        const first = tripDay <= firstDays && used < firstDays;
        if (first) eeFirstInMonth.set(month, used + 1);
        else eeLater += 1;
        const amount = first ? num(p.first_cents, 7500) : num(p.later_cents, 4000);
        Object.assign(base, { fraction: 1, allowanceCents: amount, taxFreeCents: amount });
        break;
      }

      case 'CZ_ZP': {
        /*
         * Сокращение за каждое бесплатное питание — 70 / 35 / 25 % по
         * полосе (§ 163 odst. 2, § 170 odst. 5): от суммы, положенной за день.
         */
        const cuts = Array.isArray(p.meal_cut_bps) ? (p.meal_cut_bps as unknown[]).map((v) => num(v, 0)) : [7000, 3500, 2500];
        const cutOf = (band: number) => Math.min(1, (mealCount(d.meals) * (cuts[band] ?? 0)) / 10_000);
        if (!abroad) {
          const band = czDomesticBand(d.spanMinutes);
          if (band < 0) break;
          const bands = Array.isArray(p.domestic_cents) ? (p.domestic_cents as unknown[]).map((v) => num(v, 0)) : [15500, 23600, 37000];
          const amount = Math.round((bands[band] ?? 0) * (1 - cutOf(band)));
          Object.assign(base, { fraction: band === 2 ? 1 : band === 1 ? 2 / 3 : 1 / 3, allowanceCents: amount, taxFreeCents: amount });
          break;
        }
        const fraction = czAbroadFraction(d.spanMinutes);
        if (fraction === 0) break;
        const rate = rateOf(country);
        if (!rate) {
          missingRates.add(country);
          break;
        }
        const band = fraction === 1 ? 2 : fraction > 0.5 ? 1 : 0;
        const amount = Math.round(rate.dayCents * fraction * (1 - cutOf(band)));
        Object.assign(base, { fraction, allowanceCents: amount, currency: rate.currency, taxFreeCents: amount });
        break;
      }

      case 'LV_TRIP':
      case 'LT_ABROAD':
      case 'GENERIC': {
        /*
         * Внутренний день — по ставке страны работодателя (LV 8 €, LT 28 €,
         * SE 300 kr), только с ночёвкой вне дома: однодневная поездка
         * суточных не даёт (LV п. 43, LT — поездка дольше одного дня).
         */
        if (!abroad && !(d.night === 'CAB' || d.night === 'HOTEL' || d.night === 'FREE')) break;
        const rate = rateOf(country);
        if (!rate) {
          if (abroad) missingRates.add(country);
          break;
        }
        const amount = rate.dayCents;
        Object.assign(base, {
          fraction: 1,
          allowanceCents: amount,
          currency: rate.currency,
          taxFreeCents: amount,
        });
        break;
      }
    }

    days.push(base);
  }

  const warnings: AllowanceWarning[] = [];

  /* Месячные правила Латвии и Литвы — в валюте набора. */
  if ((set.rule === 'LV_TRIP' || set.rule === 'LT_ABROAD') && input.wageByMonth) {
    const byMonth = new Map<string, AllowanceDay[]>();
    for (const day of days) {
      if (day.allowanceCents <= 0) continue;
      const list = byMonth.get(monthOf(day.date)) ?? [];
      list.push(day);
      byMonth.set(monthOf(day.date), list);
    }

    for (const [month, list] of byMonth) {
      const wage = input.wageByMonth[month];
      if (wage == null) continue;
      /* Сумма суточных месяца в валюте набора. */
      let total = 0;
      for (const day of list) {
        const inSet =
          day.currency === set.currency ? day.allowanceCents : input.fx?.(day.allowanceCents, day.currency, set.currency, day.date);
        total += inSet ?? 0;
      }

      let limit: number;
      if (set.rule === 'LV_TRIP') {
        /* Суточные ≤ 70 % от (зарплата + суточные) ⇒ суточные ≤ зарплата × 0,7 / 0,3. */
        const cap = num(p.cap_bps, 7000) / 10_000;
        limit = cap >= 1 ? Infinity : Math.floor((wage * cap) / (1 - cap));
      } else {
        const coef = num(p.coef_bps, 16500) / 10_000;
        const mma = num(p.mma_cents, 115300);
        const contract = input.baseMonthlyCents ?? wage;
        limit = contract >= coef * mma ? Infinity : Math.floor((wage * num(p.half_bps, 5000)) / 10_000);
      }

      if (total > limit) {
        const excess = total - limit;
        /* Излишек — облагаемая часть: ложится на дни месяца с конца. */
        let left = excess;
        for (const day of [...list].reverse()) {
          if (left <= 0) break;
          const share = Math.min(day.taxFreeCents, left);
          day.taxFreeCents -= share;
          day.taxableCents += share;
          left -= share;
        }
        warnings.push(
          set.rule === 'LV_TRIP'
            ? { code: 'LV_CAP', month, excessCents: excess, currency: set.currency }
            : { code: 'LT_TAXABLE', month, taxableCents: excess, currency: set.currency },
        );
      }
    }
  }

  if (noCountry > 0) warnings.push({ code: 'NO_COUNTRY', days: noCountry });
  if (missingRates.size > 0) warnings.push({ code: 'NO_RATE', countries: [...missingRates].sort() });
  if (set.rule === 'PL_INTERNATIONAL' && plAbroadDays > 0) {
    warnings.push({ code: 'PL_INTL_IS_WAGE' });
    warnings.push({ code: 'PL_ZUS_RELIEF', days: plAbroadDays, eurCents: plAbroadDays * num(p.zus_relief_cents, 6000) });
  }
  if (eeLater > 0) warnings.push({ code: 'EE_LATER_RATE', days: eeLater });

  /* Итог в валюте отчёта: каждая строка — по курсу своего дня. */
  const totals = {
    currency: input.currency,
    allowanceCents: 0,
    lodgingCents: 0,
    taxFreeCents: 0,
    taxableCents: 0,
    missingRate: false,
  };
  for (const day of days) {
    if (day.allowanceCents === 0 && day.lodgingCents === 0) continue;
    const conv = (cents: number) =>
      cents === 0 || day.currency === input.currency ? cents : (input.fx?.(cents, day.currency, input.currency, day.date) ?? null);
    const a = conv(day.allowanceCents);
    const l = conv(day.lodgingCents);
    const f = conv(day.taxFreeCents);
    const t = conv(day.taxableCents);
    if (a == null || l == null || f == null || t == null) {
      totals.missingRate = true;
      continue;
    }
    totals.allowanceCents += a;
    totals.lodgingCents += l;
    totals.taxFreeCents += f;
    totals.taxableCents += t;
  }

  return { days, totals, warnings };
}

/** Предупреждения о самой оплате (не о суточных) — для профиля и отчёта. */
export type WageWarning =
  | { code: 'OUTPUT_PAY' }
  | { code: 'BELOW_MINIMUM'; month: string; wageCents: number; minCents: number; currency: string }
  | { code: 'LEGALITY'; level: 'GREY' | 'NON_COMPLIANT' }
  /**
   * Расчёт приблизительный по правилам страны (26.11.2026, решение владельца):
   * Австрия — KV Güterbeförderungsgewerbe платит ночную надбавку только за
   * сверхурочные, усредняет время до 26 недель и даёт 13-ю и 14-ю зарплаты;
   * движок этого не считает.
   */
  | { code: 'APPROXIMATION'; country: 'AT' };

/**
 * Проверки оплаты:
 *   OUTPUT_PAY — оплата только за км или процент от фрахта в стране ЕС
 *     (Reg. 561/2006 ст. 10): допустимо премией к часам или окладу;
 *   BELOW_MINIMUM — зарплата полного месяца ниже минимальной страны
 *     (суточные в минимум не входят);
 *   LEGALITY — шаблон помечен как серый или не соответствующий закону.
 */
export function wageWarnings(input: {
  model: string | null;
  /** Страна компании: проверка «только за км» — для стран ЕС/ЕЭЗ. */
  country: string;
  legality?: string | null;
  minMonthlyCents?: number | null;
  currency: string;
  /** Зарплата полных месяцев (без суточных) в валюте минимума. */
  wageByMonth?: Record<string, number>;
}): WageWarning[] {
  const out: WageWarning[] = [];
  if (input.model === 'PER_KM' || input.model === 'TRIP_PERCENT') out.push({ code: 'OUTPUT_PAY' });
  if (input.legality === 'GREY' || input.legality === 'NON_COMPLIANT') out.push({ code: 'LEGALITY', level: input.legality });
  if ((input.country ?? '').toUpperCase() === 'AT' && input.model) out.push({ code: 'APPROXIMATION', country: 'AT' });
  if (input.minMonthlyCents && input.wageByMonth) {
    for (const [month, wage] of Object.entries(input.wageByMonth)) {
      if (wage < input.minMonthlyCents) {
        out.push({ code: 'BELOW_MINIMUM', month, wageCents: wage, minCents: input.minMonthlyCents, currency: input.currency });
      }
    }
  }
  return out;
}
