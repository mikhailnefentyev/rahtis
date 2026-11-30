/**
 * Калькулятор заработка представителя (30.11.2026).
 *
 * Помесячная модель на два года: каждый месяц из `months` представитель
 * подключает `vehicles` новых платных машин, его подагенты — `subVehicles`.
 * Машины уходят с долей `churnPct` в месяц. Платёж машины — `priceCents` без
 * НДС в месяц.
 *
 *   · комиссия — commissionPct от оплат его машин, `windowMonths` месяцев от
 *     первой оплаты (окно когорты);
 *   · бонус — bonusCents за машину, оплатившую второй месяц подряд;
 *   · доля с подагентов — overridePct от оплат их машин в том же окне;
 *     подагенты получают свою комиссию (commissionPct) отдельно;
 *   · аванс — advanceCents в месяц первые advanceMonths месяцев, в счёт
 *     заработанного: заработал больше — аванс погашен, нет — разница
 *     остаётся расходом Aivomaa.
 *
 * Оценка, не обещание: без НДС, без бесплатной первой машины компании, без
 * скидки за годовую оплату. Без зависимостей: тест — голым `node --test`.
 */

export type CalculatorInput = {
  vehicles: number;
  months: number;
  churnPct: number;
  priceCents: number;
  commissionPct: number;
  windowMonths: number;
  bonusCents: number;
  advanceCents: number;
  advanceMonths: number;
  subVehicles: number;
  overridePct: number;
};

export type YearTotals = {
  revenue: number;
  ownRevenue: number;
  commission: number;
  bonus: number;
  override: number;
  /** Комиссия подагентов с их клиентов — расход Aivomaa. */
  subCommission: number;
  /** Представителю: комиссия + бонус + доля + непогашенный аванс. */
  partner: number;
  /** Aivomaa: выручка минус всё, что ушло представителю и подагентам. */
  us: number;
};

export type CalculatorResult = {
  years: [YearTotals, YearTotals];
  /** Последний месяц подключений: машины, оплаты, заработок представителя за месяц. */
  lastMonth: { month: number; vehicles: number; revenue: number; partner: number };
  /** Месяц, к концу которого заработанное покрыло авансы; null — не покрыло за два года или авансов нет. */
  recoupMonth: number | null;
  /** Аванс, не покрытый заработанным за два года. */
  advanceLoss: number;
};

export const CALCULATOR_DEFAULTS: CalculatorInput = {
  vehicles: 50,
  months: 12,
  churnPct: 3,
  priceCents: 1490,
  commissionPct: 25,
  windowMonths: 12,
  /* Бонус за машину убран владельцем 30.11.2026 («пока»): в модели остаётся, по умолчанию 0. */
  bonusCents: 0,
  advanceCents: 50000,
  advanceMonths: 3,
  subVehicles: 0,
  overridePct: 5,
};

const HORIZON = 24;

function clamp(value: number, min: number, max: number): number {
  return Number.isFinite(value) ? Math.min(Math.max(value, min), max) : min;
}

export function calculate(raw: CalculatorInput): CalculatorResult {
  const i: CalculatorInput = {
    vehicles: clamp(raw.vehicles, 0, 100000),
    months: Math.round(clamp(raw.months, 0, HORIZON)),
    churnPct: clamp(raw.churnPct, 0, 100),
    priceCents: clamp(raw.priceCents, 0, 1000000),
    commissionPct: clamp(raw.commissionPct, 0, 100),
    windowMonths: Math.round(clamp(raw.windowMonths, 1, 120)),
    bonusCents: clamp(raw.bonusCents, 0, 1000000),
    advanceCents: clamp(raw.advanceCents, 0, 10000000),
    advanceMonths: Math.round(clamp(raw.advanceMonths, 0, HORIZON)),
    subVehicles: clamp(raw.subVehicles, 0, 100000),
    overridePct: clamp(raw.overridePct, 0, 50),
  };
  const keep = 1 - i.churnPct / 100;

  const own = new Array<number>(HORIZON + 1).fill(0);
  const ownRevenue = new Array<number>(HORIZON + 1).fill(0);
  const commission = new Array<number>(HORIZON + 1).fill(0);
  const bonus = new Array<number>(HORIZON + 1).fill(0);
  const subRevenue = new Array<number>(HORIZON + 1).fill(0);
  const override = new Array<number>(HORIZON + 1).fill(0);
  const subCommission = new Array<number>(HORIZON + 1).fill(0);

  for (let k = 1; k <= i.months; k += 1) {
    for (let m = k; m <= HORIZON; m += 1) {
      const age = m - k;
      const alive = i.vehicles * keep ** age;
      const subAlive = i.subVehicles * keep ** age;
      const revenue = alive * i.priceCents;
      const subRev = subAlive * i.priceCents;
      own[m] += alive;
      ownRevenue[m] += revenue;
      subRevenue[m] += subRev;
      if (age < i.windowMonths) {
        commission[m] += (revenue * i.commissionPct) / 100;
        override[m] += (subRev * i.overridePct) / 100;
        subCommission[m] += (subRev * i.commissionPct) / 100;
      }
      if (age === 1) bonus[m] += alive * i.bonusCents;
    }
  }

  /* Авансы: выплачены в первые месяцы, гасятся заработанным. */
  const advances = i.advanceCents * Math.min(i.advanceMonths, HORIZON);
  let earned = 0;
  let recoupMonth: number | null = null;
  for (let m = 1; m <= HORIZON; m += 1) {
    earned += commission[m] + bonus[m] + override[m];
    if (advances > 0 && recoupMonth === null && earned >= advances) recoupMonth = m;
  }
  const advanceLoss = Math.max(advances - earned, 0);

  const year = (from: number, to: number, withLoss: boolean): YearTotals => {
    const sum = (arr: number[]) => arr.slice(from, to + 1).reduce((a, b) => a + b, 0);
    const own$ = sum(ownRevenue);
    const sub$ = sum(subRevenue);
    const c = sum(commission);
    const b = sum(bonus);
    const o = sum(override);
    const sc = sum(subCommission);
    const loss = withLoss ? advanceLoss : 0;
    const partner = c + b + o + loss;
    return {
      revenue: Math.round(own$ + sub$),
      ownRevenue: Math.round(own$),
      commission: Math.round(c),
      bonus: Math.round(b),
      override: Math.round(o),
      subCommission: Math.round(sc),
      partner: Math.round(partner),
      us: Math.round(own$ + sub$ - partner - sc),
    };
  };

  const last = Math.max(i.months, 1);
  return {
    years: [year(1, 12, true), year(13, 24, false)],
    lastMonth: {
      month: last,
      vehicles: Math.round(own[last]),
      revenue: Math.round(ownRevenue[last]),
      partner: Math.round(commission[last] + bonus[last] + override[last]),
    },
    recoupMonth: advances > 0 ? recoupMonth : null,
    advanceLoss: Math.round(advanceLoss),
  };
}
