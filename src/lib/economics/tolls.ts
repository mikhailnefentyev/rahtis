/**
 * Справочник километровых сборов для грузовиков BE и NL (25.11.2026).
 *
 * Не расчёт: в доходности машины дорожные сборы — строка журнала «Tiemaksut»
 * по счёту провайдера бортового устройства. Таблица нужна, чтобы показать
 * перевозчику порядок цифр (€/км) и не потерять дату действия ставки.
 * Ставки хранятся в тысячных долях евро за км (233 = 0,233 €/км), без НДС.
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
 */

export type TollCountry = 'BE' | 'NL';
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
};

export type TollRate = { milliEurPerKm: number; validFrom: string; validTo: string | null };

const within = (on: string, p: Period) => on >= p.from && (p.to === null || on <= p.to);

/** Ставка €/км (в тысячных евро) или null, если её в справочнике нет. */
export function tollRate(q: TollQuery): TollRate | null {
  const co2 = q.co2Class ?? 1;
  if (q.massKg <= 3_500) return null;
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

/** Ставка в евро за км числом: 0,233. */
export function eurPerKm(rate: TollRate): number {
  return rate.milliEurPerKm / 1000;
}
