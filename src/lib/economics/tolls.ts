/**
 * Справочник километровых сборов для грузовиков BE и NL (25.11.2026).
 *
 * Не расчёт: в доходности машины дорожные сборы — строка журнала «Tiemaksut»
 * по счёту провайдера бортового устройства. Таблица нужна, чтобы показать
 * перевозчику порядок цифр (€/км) и не потерять дату действия ставки.
 * Ставки хранятся в тысячных долях евро за км (233 = 0,233 €/км; у AT с
 * одним знаком после запятой — 572,4), без НДС.
 *
 * Источники:
 *   BE — Viapass, тарифы с 1.7.2026, автомагистрали (https://www.viapass.be/en/rates/;
 *        изменения: viapass.be/en/news/kilometer-charge-changes-planned-from-july-1-2026-1.html).
 *        Фландрия — CO₂-класс 1 (машины до 1.7.2019 всегда класс 1), для > 32 т
 *        Euro VI ещё классы 2–4; Валлония — решение SOFICO 28.11.2025 (утверждено
 *        2.04.2026); Брюссель — индексация. Ставки 3,5–12 т и не-автомагистралей
 *        не прочитаны — для них null.
 *   NL — vrachtwagenheffing с 1.7.2026 (https://www.vrachtwagenheffing.nl/dit-gaat-u-betalen;
 *        rijksoverheid.nl «Vrachtwagenheffing»): по технической массе, классу CO₂
 *        и (для класса 1) классу Euro. Скидка 22,3 % с 1.9 по 31.12.2026
 *        (goedkeurend beleidsbesluit, Stcrt. 2026, 18058). С 1.1.2027 ставки
 *        +2,6 %, точные суммы ещё не утверждены (RDW, «Tarieven vrachtwagenheffing
 *        2027») — после 31.12.2026 null, пока не внесём.
 *   Масса для класса у тягача (своя или с полуприцепом) — не подтверждено.
 *   AT — GO-Maut 2026 (26.11.2026): инфолист WKO «Lkw- und Bus-Maut in
 *        Österreich 2026» по Mauttarifverordnung 2025 (BGBl. II 298/2025),
 *        цент/км без НДС, на автомагистралях и скоростных дорогах для ТС
 *        > 3,5 т. Ставка — по ЧИСЛУ ОСЕЙ (2, 3, 4+) и тарифной группе
 *        (E — электро и водород = CO₂-класс 5; A — Euro 6 CO₂-класс 1;
 *        B — Euro 5/EEV; C — Euro 4). Euro 6 CO₂-классов 2–4 — на 0,50–0,99
 *        ц/км дешевле, точные значения не прочитаны — null. Sondermautstrecken
 *        (A13, S16, A9, A10, A11) и надбавка A12/A13 не учитываются. 2027 — не
 *        опубликовано, после 31.12.2026 null.
 *   LU — Eurovignette (26.11.2026, eurovignettes.eu «Tariffs in Euro»):
 *        сбор по времени, а не по км, для ТС от 12 т на автомагистралях LU
 *        (и SE); тарифы 01.01–31.12.2026 и 01.01–25.03.2027 одинаковы.
 *   CZ — mýtné (03.12.2026): nařízení vlády 240/2014 Sb., přílohy 1 a 2 ve
 *        znění NV 327/2025 Sb., od 1.1.2026 (docs/countries/cz.md, раздел 10).
 *        Kč/км без НДС на платных dálnicích (D) и silnicích I. třídy (I) для
 *        ТС от 12 т; по числу осей (2, 3, 4, 5+), классу Euro и CO₂. Ставки
 *        3,5–12 т не внесены — null. Повышение с 1.7.2027 — проект, не
 *        утверждён: после 30.06.2027 null, пока не внесём.
 */

export type TollCountry = 'BE' | 'NL' | 'AT';
export type BelgianRegion = 'VL' | 'WAL' | 'BXL';
export type EuroClass = 4 | 5 | 6;

type Period = { from: string; to: string | null };

/* BE: [12–32 т Euro V, 12–32 т Euro VI, > 32 т Euro V, > 32 т Euro VI]. */
const BE_2026_07: Record<BelgianRegion, [number, number, number, number]> = {
  VL: [246, 233, 299, 285],
  WAL: [188, 172, 221, 205],
  BXL: [179, 166, 184, 171],
};
/* Фландрия, > 32 т Euro VI, CO₂-классы 2–4 (класс 5 — без выхлопа, ставка не прочитана). */
const BE_VL_CO2_HEAVY: Record<number, number> = { 2: 281, 3: 277, 4: 245 };

/* NL: по классам массы [3,5–12, 12–18, 18–32, > 32 т]; столбцы — Euro VI, V, IV (CO₂ 1), затем CO₂ 2, 3, 4, 5. */
type NlRow = { euro6: number; euro5: number; euro4: number; co2: [number, number, number, number] };
const NL_TABLES: { period: Period; rows: [NlRow, NlRow, NlRow, NlRow] }[] = [
  {
    period: { from: '2026-07-01', to: '2026-08-31' },
    rows: [
      { euro6: 113, euro5: 131, euro4: 162, co2: [103, 92, 63, 25] },
      { euro6: 160, euro5: 186, euro4: 229, co2: [145, 129, 88, 35] },
      { euro6: 182, euro5: 212, euro4: 264, co2: [165, 148, 100, 37] },
      { euro6: 201, euro5: 236, euro4: 298, co2: [183, 165, 111, 38] },
    ],
  },
  {
    /* Скидка 22,3 % (Stcrt. 2026, 18058). */
    period: { from: '2026-09-01', to: '2026-12-31' },
    rows: [
      { euro6: 88, euro5: 102, euro4: 126, co2: [79, 71, 49, 19] },
      { euro6: 125, euro5: 145, euro4: 178, co2: [113, 100, 69, 27] },
      { euro6: 141, euro5: 165, euro4: 205, co2: [128, 114, 78, 28] },
      { euro6: 156, euro5: 183, euro4: 231, co2: [143, 129, 87, 30] },
    ],
  },
];
const BE_PERIOD: Period = { from: '2026-07-01', to: null };

/* AT: цент/км без НДС по осям [2, 3, 4+]; группа E — CO₂-класс 5 (электро, водород). */
const AT_PERIOD: Period = { from: '2026-01-01', to: '2026-12-31' };
const AT_2026: Record<'E' | 6 | 5 | 4, [number, number, number]> = {
  E: [5.87, 8.06, 11.89],
  6: [27.74, 38.56, 57.24],
  5: [29.24, 40.86, 60.24],
  4: [31.14, 42.96, 63.24],
};

/* CZ: Kč/км × 10 000 по осям [2, 3, 4, 5+], ТС от 12 т. */
const CZ_PERIOD: Period = { from: '2026-01-01', to: '2027-06-30' };
export type CzRoad = 'D' | 'I';
type CzClass = 4 | 5 | 6 | 'CO2_2' | 'CO2_3' | 'CO2_4' | 'ZE';
const CZ_2026: Record<CzRoad, Record<CzClass, [number, number, number, number]>> = {
  D: {
    4: [35346, 46346, 58656, 68939],
    5: [30697, 40906, 53935, 64536],
    6: [28340, 37433, 49285, 59644],
    CO2_2: [28171, 37221, 48914, 59201],
    CO2_3: [28001, 37009, 48544, 58759],
    CO2_4: [26644, 35313, 45576, 55217],
    ZE: [22871, 30725, 38990, 47262],
  },
  I: {
    4: [24169, 31333, 39604, 45804],
    5: [19520, 25893, 34883, 41401],
    6: [17163, 22420, 30233, 36509],
    CO2_2: [16994, 22208, 29862, 36066],
    CO2_3: [16824, 21996, 29492, 35624],
    CO2_4: [15467, 20300, 26524, 32082],
    ZE: [11694, 15712, 19938, 24127],
  },
};

/**
 * Чешское mýtné, Kč/км без НДС (в кронах, а не в евро: ставку задаёт
 * государство в кронах, пересчёт — по курсу дня у вызывающего). Null —
 * легче 12 т или вне срока таблицы.
 */
export function czTollKcPerKm(q: { on: string; massKg: number; euro: EuroClass; co2Class?: number; axles?: number; road: CzRoad }): { kcPerKm: number; validFrom: string; validTo: string | null } | null {
  if (q.massKg < 12_000 || !within(q.on, CZ_PERIOD)) return null;
  const co2 = q.co2Class ?? 1;
  const cls: CzClass = co2 === 5 ? 'ZE' : q.euro === 6 && co2 >= 2 && co2 <= 4 ? (`CO2_${co2}` as CzClass) : q.euro;
  const col = Math.min(Math.max((q.axles ?? 5) - 2, 0), 3);
  return { kcPerKm: CZ_2026[q.road][cls][col] / 10_000, ...periodOf(CZ_PERIOD) };
}

export type TollQuery = {
  country: TollCountry;
  /** Дата поездки, YYYY-MM-DD. */
  on: string;
  /** Техническая допустимая масса, кг. */
  massKg: number;
  euro: EuroClass;
  /** Класс CO₂ (1–5); по умолчанию 1. */
  co2Class?: number;
  /** Регион Бельгии; для NL не нужен. */
  region?: BelgianRegion;
  /** Число осей (AT: ставка по осям — 2, 3, 4 и больше); по умолчанию 4+. */
  axles?: number;
};

export type TollRate = { milliEurPerKm: number; validFrom: string; validTo: string | null };

const within = (on: string, p: Period) => on >= p.from && (p.to === null || on <= p.to);

/** Ставка €/км (в тысячных евро) или null, если её в справочнике нет. */
export function tollRate(q: TollQuery): TollRate | null {
  const co2 = q.co2Class ?? 1;
  if (q.massKg <= 3_500) return null;
  if (q.country === 'AT') {
    if (!within(q.on, AT_PERIOD)) return null;
    const col = Math.min(Math.max((q.axles ?? 4) - 2, 0), 2);
    /* Тысячные евро с одним знаком: 57,24 ц/км → 572,4. */
    const milli = (cents: number) => Math.round(cents * 100) / 10;
    if (co2 === 5) return { milliEurPerKm: milli(AT_2026.E[col]), ...periodOf(AT_PERIOD) };
    if (co2 !== 1 && q.euro === 6) return null;
    return { milliEurPerKm: milli(AT_2026[q.euro][col]), ...periodOf(AT_PERIOD) };
  }
  if (q.country === 'NL') {
    const table = NL_TABLES.find((t) => within(q.on, t.period));
    if (!table) return null;
    const row = table.rows[q.massKg <= 12_000 ? 0 : q.massKg <= 18_000 ? 1 : q.massKg <= 32_000 ? 2 : 3];
    const value = co2 >= 2 && co2 <= 5 ? row.co2[co2 - 2] : q.euro === 6 ? row.euro6 : q.euro === 5 ? row.euro5 : row.euro4;
    return { milliEurPerKm: value, validFrom: table.period.from, validTo: table.period.to };
  }
  if (!within(q.on, BE_PERIOD) || q.massKg <= 12_000 || q.euro === 4) return null;
  const region = q.region ?? 'VL';
  const heavy = q.massKg > 32_000;
  if (region === 'VL' && heavy && q.euro === 6 && co2 >= 2) {
    const value = BE_VL_CO2_HEAVY[co2];
    return value ? { milliEurPerKm: value, ...periodOf(BE_PERIOD) } : null;
  }
  const row = BE_2026_07[region];
  const value = row[(heavy ? 2 : 0) + (q.euro === 6 ? 1 : 0)];
  return { milliEurPerKm: value, ...periodOf(BE_PERIOD) };
}

function periodOf(p: Period) {
  return { validFrom: p.from, validTo: p.to };
}

/** Ставка в евро за км числом: 0,233 (AT — до десятитысячных: 0,5724). */
export function eurPerKm(rate: TollRate): number {
  return Math.round(rate.milliEurPerKm * 10) / 10_000;
}

/* ── Люксембург: Eurovignette (по времени) ──────────────────────────────── */

export type VignettePeriod = 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';

/*
 * Евро за период: [1–3 оси, 4+ оси]. CO₂-класс 1 — по классу Euro (0–6),
 * классы 2–5 — независимо от Euro. eurovignettes.eu, 01.01.2026–25.03.2027.
 */
const EV_PERIOD: Period = { from: '2026-01-01', to: '2027-03-25' };
const EV_EURO: Record<VignettePeriod, Record<number, [number, number]>> = {
  YEAR: { 0: [1434, 2404], 1: [1246, 2081], 2: [1085, 1810], 3: [944, 1572], 4: [858, 1431], 5: [811, 1352], 6: [764, 1274] },
  MONTH: { 0: [143, 240], 1: [124, 208], 2: [108, 181], 3: [94, 157], 4: [85, 143], 5: [81, 135], 6: [76, 124] },
  WEEK: { 0: [50, 84], 1: [44, 73], 2: [38, 63], 3: [33, 55], 4: [30, 50], 5: [28, 47], 6: [27, 45] },
  DAY: { 0: [14, 24], 1: [12, 21], 2: [11, 18], 3: [9, 16], 4: [9, 14], 5: [8, 14], 6: [8, 13] },
};
const EV_CO2: Record<VignettePeriod, Record<number, [number, number]>> = {
  YEAR: { 2: [688, 1146], 3: [592, 987], 4: [459, 764], 5: [191, 319] },
  MONTH: { 2: [68, 114], 3: [59, 98], 4: [45, 76], 5: [19, 31] },
  WEEK: { 2: [24, 40], 3: [21, 35], 4: [16, 27], 5: [7, 12] },
  DAY: { 2: [7, 12], 3: [6, 10], 4: [5, 8], 5: [2, 4] },
};

/** Eurovignette в евро-центах (НДС не облагается — сбор) или null: вне известных дат, легче 12 т. */
export function eurovignetteCents(q: { on: string; massKg: number; axles: number; euro: number; co2Class?: number; period: VignettePeriod }): number | null {
  if (!within(q.on, EV_PERIOD) || q.massKg < 12_000) return null;
  const col = q.axles >= 4 ? 1 : 0;
  const co2 = q.co2Class ?? 1;
  const row = co2 >= 2 ? EV_CO2[q.period][co2] : EV_EURO[q.period][Math.min(Math.max(Math.round(q.euro), 0), 6)];
  return row ? row[col] * 100 : null;
}
