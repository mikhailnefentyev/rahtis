/**
 * Вход калькулятора суточных из смен и правок дня — без базы, чтобы
 * проверялось тестом (node --test, только type-импорты).
 *
 * День — местная дата начала смены, как у driverPay. Страна дня —
 * правка перевозчика (driver_day_facts), иначе последняя страна точек
 * рейсов этого дня (driver_day_countries).
 */

import type { AllowanceDayInput, NightType } from '@/lib/pay/allowances';

export type DayFact = {
  country: string | null;
  night: string | null;
  meals: string | null;
};

export type DayShift = { start: string; end: string | null };

export type DayCountrySource = 'manual' | 'auto' | null;

const NIGHTS = new Set(['HOME', 'CAB', 'HOTEL', 'FREE']);

export const asNight = (value: string | null | undefined): NightType | null =>
  value && NIGHTS.has(value) ? (value as NightType) : null;

/** Нормализация «B L D» → «BLD» в порядке ограничения базы (^B?L?D?$). */
export function normalizeMeals(value: string | null | undefined): string | null {
  const m = (value ?? '').toUpperCase();
  const out = (m.includes('B') ? 'B' : '') + (m.includes('L') ? 'L' : '') + (m.includes('D') ? 'D' : '');
  return out || null;
}

/**
 * Строки калькулятора для рабочих дней.
 *   spanMinutes — от начала первой смены дня до конца последней, с перерывами
 *     (открытая смена — до now);
 *   страна — правка, иначе последняя страна рейсов дня, иначе null.
 */
export function allowanceDayInputs(input: {
  dates: string[];
  shifts: DayShift[];
  /** Местная дата начала смены. */
  dayOf: (iso: string) => string;
  facts: Map<string, DayFact>;
  /** Последняя страна дня по точкам рейсов. */
  auto: Map<string, string | null>;
  now: number;
  /**
   * Местная минута суток момента (0–1439) — для startMinute: время
   * выезда нужно суточным BE и NL (25.11.2026). Нет — startMinute не
   * заполняется.
   */
  minuteOf?: (iso: string) => number;
}): Array<AllowanceDayInput & { source: DayCountrySource }> {
  const span = new Map<string, { start: number; end: number; startIso: string }>();
  for (const s of input.shifts) {
    const date = input.dayOf(s.start);
    const start = Date.parse(s.start);
    const end = s.end ? Date.parse(s.end) : input.now;
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) continue;
    const cur = span.get(date);
    span.set(
      date,
      cur
        ? { start: Math.min(cur.start, start), end: Math.max(cur.end, end), startIso: start < cur.start ? s.start : cur.startIso }
        : { start, end, startIso: s.start },
    );
  }

  return [...new Set(input.dates)].sort().map((date) => {
    const fact = input.facts.get(date);
    const auto = input.auto.get(date) ?? null;
    const manual = fact?.country ? fact.country.toUpperCase() : null;
    const s = span.get(date);
    return {
      date,
      country: manual ?? (auto ? auto.toUpperCase() : null),
      source: manual ? 'manual' : auto ? 'auto' : null,
      spanMinutes: s ? Math.round((s.end - s.start) / 60_000) : 0,
      startMinute: s && input.minuteOf ? input.minuteOf(s.startIso) : null,
      night: asNight(fact?.night),
      meals: normalizeMeals(fact?.meals),
    };
  });
}

/**
 * Дни по наборам суточных: набор дня — у профиля оплаты, действующего в
 * этот день (последний valid_from ≤ дня). Дни без набора не попадают.
 */
export function groupDaysBySet(
  dates: string[],
  profiles: Array<{ validFrom: string; setId: string | null }>,
): Map<string, string[]> {
  const sorted = [...profiles].sort((a, b) => a.validFrom.localeCompare(b.validFrom));
  const out = new Map<string, string[]>();
  for (const date of [...dates].sort()) {
    let setId: string | null = null;
    for (const p of sorted) if (p.validFrom <= date) setId = p.setId;
    if (!setId) continue;
    const list = out.get(setId) ?? [];
    list.push(date);
    out.set(setId, list);
  }
  return out;
}

/** Месяцы YYYY-MM, целиком лежащие в периоде [from, to]. */
export function fullMonths(from: string, to: string): string[] {
  const out: string[] = [];
  let [y, m] = from.slice(0, 7).split('-').map(Number);
  for (;;) {
    const month = `${y}-${String(m).padStart(2, '0')}`;
    if (month > to.slice(0, 7)) break;
    const first = `${month}-01`;
    const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    if (first >= from && last <= to) out.push(month);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

/* Соседи страны — сразу после неё в списке выбора. */
const NEIGHBOURS: Record<string, string[]> = {
  FI: ['SE', 'NO', 'EE'],
  SE: ['NO', 'FI', 'DK', 'DE'],
  NO: ['SE', 'FI', 'DK'],
  DK: ['DE', 'SE', 'NO'],
  EE: ['LV', 'FI', 'LT'],
  LV: ['LT', 'EE', 'PL'],
  LT: ['LV', 'PL', 'EE'],
  PL: ['DE', 'CZ', 'SK', 'LT'],
  DE: ['PL', 'NL', 'DK', 'FR', 'AT', 'CZ'],
  /* Румыния (аудит 21.11.2026, 2.19): рейсы в Венгрию, Болгарию, Молдову, Украину, Сербию. */
  RO: ['HU', 'BG', 'MD', 'UA', 'RS'],
  /* Австрия и Люксембург (26.11.2026). */
  AT: ['DE', 'IT', 'SI', 'HU', 'SK', 'CZ', 'CH'],
  LU: ['BE', 'FR', 'DE'],
  /* Чехия (03.12.2026): границы с DE, SK, PL, AT; HU — частый транзит через SK. */
  CZ: ['DE', 'SK', 'PL', 'AT', 'HU'],
  /* Северная Македония (04.12.2026): границы с RS, XK, AL, GR, BG. */
  MK: ['RS', 'GR', 'BG', 'XK', 'AL'],
  /*
   * 13 стран ЕС (04.12.2026, docs/countries/<код>.md): сухопутные границы,
   * затем частый транзит или прямое сообщение. У Кипра и Мальты сухопутных
   * границ нет — пусто, паромы в соседи не идут.
   */
  FR: ['BE', 'LU', 'DE', 'CH', 'IT', 'ES', 'AD', 'MC', 'GB'], // GB — тоннель под Ла-Маншем
  ES: ['FR', 'PT', 'AD'],
  IT: ['FR', 'CH', 'AT', 'SI', 'SM', 'VA', 'DE'], // DE — транзит через AT и CH
  PT: ['ES', 'FR'], // FR — транзит через ES
  IE: ['GB', 'FR'], // GB — граница с Северной Ирландией; FR — прямые паромы на континент
  GR: ['BG', 'MK', 'AL', 'TR', 'IT'], // IT — паромы Патры/Игуменица — Анкона/Бари
  CY: [],
  MT: [],
  BG: ['RO', 'RS', 'MK', 'GR', 'TR'],
  HR: ['SI', 'HU', 'RS', 'BA', 'ME', 'AT', 'IT'], // AT и IT — транзит через SI
  SI: ['IT', 'AT', 'HU', 'HR', 'DE'], // DE — транзит через AT
  SK: ['CZ', 'PL', 'UA', 'HU', 'AT', 'DE'], // DE — транзит через CZ
  HU: ['AT', 'SK', 'UA', 'RO', 'RS', 'HR', 'SI', 'DE'], // DE — транзит через AT
};

/** ЕС и ЕЭЗ. */
export const EU_EEA = [
  'AT',
  'BE',
  'BG',
  'HR',
  'CY',
  'CZ',
  'DK',
  'EE',
  'FI',
  'FR',
  'DE',
  'GR',
  'HU',
  'IE',
  'IT',
  'LV',
  'LT',
  'LU',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SK',
  'SI',
  'ES',
  'SE',
  'NO',
  'IS',
  'LI',
];

/*
 * Страны дня вне ЕС/ЕЭЗ (аудит 21.11.2026, 2.19): румынский водитель в
 * рейсе в Молдову или Турцию должен отметить страну дня. В базе страна
 * дня проверяется только по виду (driver_day_facts_country — две буквы),
 * миграция не нужна.
 */
/* 04.12.2026: AD, MC, SM, VA — соседи Франции, Испании и Италии вне ЕС. */
const BEYOND_EU_EEA = ['CH', 'GB', 'UA', 'MD', 'RS', 'TR', 'BA', 'MK', 'AL', 'ME', 'XK', 'AD', 'MC', 'SM', 'VA'];

/** Выбор страны дня: страна компании, соседи, затем ЕС/ЕЭЗ и соседние страны вне их (по коду; экран сортирует по названию). */
export function countryChoices(home: string): {
  first: string[];
  rest: string[];
} {
  const h = home.toUpperCase();
  const first = [h, ...(NEIGHBOURS[h] ?? [])].filter((c, i, a) => a.indexOf(c) === i);
  return { first, rest: [...EU_EEA, ...BEYOND_EU_EEA].filter((c) => !first.includes(c)) };
}
