import 'server-only';

import {
  summarizeDriver,
  totalsOf,
  type DriverSummary,
  type PayProfileInput,
  type ShiftInput,
  type TesRate,
  type TesRules,
} from '@/lib/driverPay';
import { getViewer } from '@/lib/auth/viewer';
import { stopTimeZone } from '@/lib/country';
import { dateInZone } from '@/lib/dates';
import { viewerMoney } from '@/lib/i18n/viewer';
import { asCurrency } from '@/lib/money/currency';
import { loadFxHistory } from '@/lib/money/fx';
import { fetchAll } from '@/lib/money/paging';
import {
  computeAllowances,
  wageWarnings,
  type AllowanceRule,
  type AllowanceSet,
  type AllowanceSummary,
  type AllowanceWarning,
  type NightType,
  type WageWarning,
} from '@/lib/pay/allowances';
import { compareAgreement, type Agreement, type AgreedModel, type AgreedResult, type AgreedWarning } from '@/lib/pay/agreed';
import {
  agreedDayInputs,
  agreementOf,
  isAgreedModel,
  isAwayNight,
  monthsIn,
  profileSegments,
  spreadCents,
} from '@/lib/pay/agreedPeriods';
import { createClient } from '@/lib/supabase/server';
import type { Driver, TesRuleSet } from '@/types/db';
import { allowanceDayInputs, fullMonths, groupDaysBySet, type DayCountrySource, type DayFact } from './allowanceDays';

/**
 * Отчёт по водителям за период.
 *
 * Собирается под сессией перевозчика: RLS отдаёт только его водителей,
 * их смены и ставки, а driver_trips — только его рейсы. Секретный ключ
 * здесь не нужен и не участвует.
 *
 * Числа считает lib/driverPay; здесь только выборка и приведение строк
 * базы к входу калькулятора. Экран, PDF и таблицы берут один и тот же
 * результат этой функции. Суточные — lib/pay/allowances по набору
 * профиля оплаты и стране дня.
 */

/** Страна и суточные рабочего дня. Суммы — в валюте дня (currency). */
export type ReportDayAllowance = {
  country: string | null;
  /** manual — правка перевозчика, auto — по точкам рейсов, null — неизвестна. */
  source: DayCountrySource;
  /** Все страны точек рейсов дня. */
  countries: string[];
  night: NightType | null;
  meals: string | null;
  /** У дня есть набор суточных (через профиль оплаты). */
  hasSet: boolean;
  fraction: number;
  allowanceCents: number;
  lodgingCents: number;
  taxFreeCents: number;
  taxableCents: number;
  currency: string;
  kind: 'PER_DIEM' | 'WAGE';
};

/** Предупреждение отчёта; set — имя набора, к которому оно относится. */
export type ReportWarning = (AllowanceWarning | WageWarning | AgreedWarning) & { set?: string };

/**
 * Договорённость «на руки» за отрезок периода, где действовал профиль
 * DAY_NET / MONTHLY_NET / PER_TRIP, против законной схемы (lib/pay/agreed).
 * Суммы result — в валюте договорённости.
 */
export type ReportAgreement = {
  from: string;
  to: string;
  model: AgreedModel;
  agreement: Agreement;
  /** Доля месяцев отрезка. */
  months: number;
  /** Минимум и оклад по бумагам в месяц, в валюте договорённости. */
  minMonthlyCents: number | null;
  baseMonthlyCents: number | null;
  result: AgreedResult;
  /** Расходы работодателя: законная схема, а без коэффициентов страны — сама договорённость. */
  employerCents: number;
  /** Договорённость и расходы в валюте отчёта; null — нет курса. */
  agreedReportCents: number | null;
  /** Разрыв «на руки» в валюте отчёта; null — нет курса или законной схемы. */
  gapReportCents: number | null;
  employerReportCents: number | null;
  /** Расходы по дням отрезка (валюта договорённости) — для экономики машин. */
  costByDay: Record<string, number>;
};

export type DriverReportEntry = {
  driver: Pick<Driver, 'id' | 'full_name' | 'phone' | 'status'>;
  summary: DriverSummary;
  /** По дате рабочего дня. */
  allowanceDays: Record<string, ReportDayAllowance>;
  /** Итог суточных в валюте отчёта. */
  allowanceTotals: AllowanceSummary['totals'];
  warnings: ReportWarning[];
  /** Отрезки с договорённостью «на руки»; пусто — у водителя обычные модели. */
  agreements: ReportAgreement[];
  /**
   * Расходы работодателя за период в валюте отчёта (оценка): по обычным
   * моделям — зарплата + суточные + ночлег без взносов, по договорённости —
   * законная схема (оклад и разрыв со взносами, суточные внутри).
   */
  employerCostCents: number;
};

export type DriverReport = {
  from: string;
  to: string;
  /** Валюта итогов: рабочая валюта компании. Суммы дней — каждая в своей валюте (day.currency). */
  currency: string;
  /** Страна компании: первая в выборе страны дня. */
  country: string;
  entries: DriverReportEntry[];
};

/** Строки набора и его таблицы ставок → правила калькулятора. */
export function tesRules(
  set: TesRuleSet,
  rates: Array<{
    grade: string;
    valid_from: string;
    hourly_cents: number;
  }> = [],
): TesRules {
  return {
    rates: rates.map((r): TesRate => ({
      grade: r.grade,
      validFrom: r.valid_from,
      hourlyCents: r.hourly_cents,
    })),
    overtimeBasis: set.overtime_basis === 'PERIOD' || set.overtime_basis === 'WEEK' ? set.overtime_basis : 'DAY',
    periodRegularMinutes: set.period_regular_minutes,
    /* Недельная норма, готовность и минимум часа — с 25.11.2026 (BE, NL). */
    weeklyRegularMinutes: set.weekly_regular_minutes ?? 2400,
    weekDailyLimitMinutes: set.week_daily_limit_minutes ?? null,
    weekWeekdaysOnly: set.week_weekdays_only ?? false,
    availabilityBps: set.availability_bps ?? 10_000,
    minHourlyFloor: hourlyFloor(set.min_hourly_floor),
    periodAnchor: set.period_anchor,
    eveningBps: set.evening_bps,
    nightBps: set.night_bps,
    holidaysAsSunday: set.holidays_as_sunday,
    minPaidMinutes: set.min_paid_minutes,
    baseHourlyCents: set.base_hourly_cents,
    dailyRegularMinutes: set.daily_regular_minutes,
    overtime1Minutes: set.overtime1_minutes,
    overtime1Bps: set.overtime1_bps,
    overtime2Bps: set.overtime2_bps,
    eveningStart: set.evening_start,
    eveningEnd: set.evening_end,
    eveningCents: set.evening_cents,
    nightStart: set.night_start,
    nightEnd: set.night_end,
    nightCents: set.night_cents,
    saturdayBps: set.saturday_bps,
    sundayBps: set.sunday_bps,
    currency: asCurrency(set.currency, 'EUR'),
    /* До миграции стран колонок нет — финские правила. */
    country: set.country ?? 'FI',
    holidayBps: set.holiday_bps ?? 0,
    baseMonthlyCents: set.base_monthly_cents ?? null,
  };
}

/** Минимум ставки часа по датам из jsonb [{ "from": "2026-07-01", "cents": 1499 }]. */
function hourlyFloor(value: unknown): Array<{ validFrom: string; hourlyCents: number }> {
  if (!Array.isArray(value)) return [];
  const out: Array<{ validFrom: string; hourlyCents: number }> = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const { from, cents } = item as { from?: unknown; cents?: unknown };
    if (typeof from === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(from) && typeof cents === 'number' && cents > 0) {
      out.push({ validFrom: from, hourlyCents: Math.round(cents) });
    }
  }
  return out;
}

/** Сдвиг даты YYYY-MM-DD на n дней. */
function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const RULES = new Set([
  'PL_DOMESTIC',
  'PL_INTERNATIONAL',
  'EE_ABROAD',
  'LV_TRIP',
  'LT_ABROAD',
  'GENERIC',
  'BE_SEJOUR',
  'NL_CAO_HOURLY',
  'CZ_ZP',
]);

const emptyAllowanceTotals = (currency: string): AllowanceSummary['totals'] => ({
  currency,
  allowanceCents: 0,
  lodgingCents: 0,
  taxFreeCents: 0,
  taxableCents: 0,
  missingRate: false,
});

export async function buildDriverReport(input: {
  from: string;
  to: string;
  driverId?: string | null;
}): Promise<DriverReport> {
  const supabase = await createClient();

  /*
   * Смены берутся с запасом: граница периода — местная дата начала смены,
   * а в запросе время в UTC, и сверхурочные по TES считаются за
   * 2-недельный период, который может начаться до начала отчёта. Лишнее
   * отсекается после расчёта, по дате дня.
   */
  const since = `${shiftDate(input.from, -14)}T00:00:00Z`;
  const until = `${shiftDate(input.to, 2)}T00:00:00Z`;

  let driversQuery = supabase.from('drivers').select('id, full_name, phone, status').order('full_name');
  if (input.driverId) driversQuery = driversQuery.eq('id', input.driverId);

  /*
   * Смены, отметки дня, рейсы и страны дня — страницами (22.11.2026):
   * PostgREST отдаёт не больше 1000 строк и об обрезке молчит. Двадцать
   * водителей за квартал — уже больше тысячи смен, и последним по времени
   * часы и зарплата считались бы без части смен. Порядок у каждого запроса
   * устойчивый — заканчивается уникальным полем.
   */
  const shiftsQuery = fetchAll((a, b) => {
    let query = supabase
      .from('driver_shifts')
      .select('id, driver_id, started_at, ended_at, odometer_start, odometer_end, driver_breaks(started_at, ended_at)')
      .gte('started_at', since)
      .lt('started_at', until);
    if (input.driverId) query = query.eq('driver_id', input.driverId);
    return query.order('started_at').order('id').range(a, b);
  });

  const factsQuery = fetchAll((a, b) => {
    let query = supabase
      .from('driver_day_facts')
      .select('driver_id, day, country, night, meals')
      .gte('day', input.from)
      .lte('day', input.to);
    if (input.driverId) query = query.eq('driver_id', input.driverId);
    return query.order('day').order('driver_id').range(a, b);
  });

  /*
   * Суточные и страны дня: до применения миграции стран таблиц нет —
   * запрос вернёт ошибку и пустые данные, отчёт считается без суточных.
   */
  const [
    { data: drivers },
    { data: shifts },
    { data: trips },
    { data: profiles },
    { data: sets },
    { data: rates },
    { data: allowanceSets },
    { data: facts },
    { data: dayCountries },
    viewer,
  ] = await Promise.all([
    driversQuery,
    shiftsQuery,
    fetchAll((a, b) =>
      supabase.rpc('driver_trips', { p_from: input.from, p_to: input.to }).order('closed_at').order('order_id').range(a, b),
    ),
    supabase.from('driver_pay_profiles').select('*'),
    supabase.from('tes_rule_sets').select('*'),
    supabase.from('tes_wage_rates').select('rule_set_id, grade, valid_from, hourly_cents'),
    supabase.from('allowance_rule_sets').select('id, name, country, currency, rule, params, legality'),
    factsQuery,
    fetchAll((a, b) =>
      supabase
        .rpc('driver_day_countries', { p_from: input.from, p_to: input.to })
        .order('day')
        .order('driver_id')
        .range(a, b),
    ),
    getViewer(),
  ]);

  const companyCountry =
    (viewer.status === 'ready' ? (viewer.company as { country?: string } | null)?.country : null)?.toUpperCase() ??
    'FI';
  /*
   * Ночь, вечер, выходные и граница суток — по поясу страны компании
   * (аудит 21.11.2026, 2.10): польская смена 21:00–05:00 по Варшаве не
   * должна считаться как 22:00–06:00 по Хельсинки.
   */
  const companyTimeZone = stopTimeZone(companyCountry);

  /* Наборы суточных, на которые ссылаются профили, — с их ставками по странам. */
  const usedSetIds = [
    ...new Set((profiles ?? []).map((p) => p.allowance_rule_set_id).filter((id): id is string => Boolean(id))),
  ];
  const { data: allowanceRates } = usedSetIds.length
    ? await supabase
        .from('allowance_rates')
        .select('rule_set_id, country, currency, day_cents, hotel_limit_cents')
        .in('rule_set_id', usedSetIds)
    : { data: [] };

  const allowanceById = new Map<string, AllowanceSet & { name: string; legality: string }>();
  for (const s of allowanceSets ?? []) {
    if (!usedSetIds.includes(s.id) || !RULES.has(s.rule)) continue;
    allowanceById.set(s.id, {
      name: s.name,
      legality: s.legality,
      rule: s.rule as AllowanceRule,
      country: s.country,
      currency: s.currency,
      params:
        s.params && typeof s.params === 'object' && !Array.isArray(s.params)
          ? (s.params as Record<string, unknown>)
          : {},
      rates: (allowanceRates ?? [])
        .filter((r) => r.rule_set_id === s.id)
        .map((r) => ({
          country: r.country,
          currency: r.currency,
          dayCents: r.day_cents,
          hotelLimitCents: r.hotel_limit_cents,
        })),
    });
  }

  /*
   * Курсы нужны, только если есть ставка не в валюте компании (компания
   * сменила валюту, набор из финского шаблона в евро, польские суточные
   * за границей в евро): тогда процент от рейса и итог пересчитываются
   * по курсу дня.
   */
  const { currency } = await viewerMoney();
  const foreign =
    (profiles ?? []).some((p) => p.currency !== currency) ||
    (sets ?? []).some((s) => s.currency !== currency) ||
    [...allowanceById.values()].some((s) => s.currency !== currency || s.rates.some((r) => r.currency !== currency));
  const fx = foreign ? await loadFxHistory(supabase, since.slice(0, 10), input.to) : null;
  const convert = fx
    ? (cents: number, from: string, to: string, day: string) => fx.convert(cents, asCurrency(from), asCurrency(to), day)
    : undefined;

  const setById = new Map((sets ?? []).map((s) => [s.id, s]));
  const rulesById = new Map(
    (sets ?? []).map((s) => [
      s.id,
      tesRules(
        s,
        (rates ?? []).filter((r) => r.rule_set_id === s.id),
      ),
    ]),
  );
  const now = Date.now();
  const months = fullMonths(input.from, input.to);
  /* Местная минута начала смены — время выезда для суточных BE и NL. */
  const minuteFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: companyTimeZone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  });
  const minuteOf = (iso: string) => {
    const [h, m] = minuteFormat.format(new Date(iso)).split(':').map(Number);
    return h * 60 + m;
  };

  const entries: DriverReportEntry[] = [];

  for (const driver of drivers ?? []) {
    const own = (shifts ?? []).filter((s) => s.driver_id === driver.id);
    const shiftInputs: ShiftInput[] = own.map((s) => ({
      id: s.id,
      start: s.started_at,
      end: s.ended_at,
      breaks: (s.driver_breaks ?? []).map((b) => ({
        start: b.started_at,
        end: b.ended_at,
      })),
      odometerStart: s.odometer_start,
      odometerEnd: s.odometer_end,
    }));

    const ownProfiles = (profiles ?? [])
      .filter((p) => p.driver_id === driver.id)
      .sort((a, b) => a.valid_from.localeCompare(b.valid_from));
    const payProfiles: PayProfileInput[] = ownProfiles.map((p) => ({
      validFrom: p.valid_from,
      model: p.model,
      perKmCents: p.per_km_cents,
      tripBps: p.trip_bps,
      hourlyCents: p.hourly_cents,
      tes: p.tes_rule_set_id ? (rulesById.get(p.tes_rule_set_id) ?? null) : null,
      tesGrade: p.tes_grade,
      tesExperienceSince: p.tes_experience_since,
      currency: p.currency,
      bonusPerKmCents: p.bonus_per_km_cents ?? null,
      bonusTripBps: p.bonus_trip_bps ?? null,
    }));

    const ownFacts = new Map<string, DayFact>();
    for (const f of facts ?? []) if (f.driver_id === driver.id) ownFacts.set(f.day, f);

    /*
     * «За день на руки» платится и за дни в рейсе без смены (выходной в
     * кабине за границей): такие дни — по правке дня с ночью не дома.
     */
    const modelOn = (date: string) => ownProfiles.filter((p) => p.valid_from <= date).at(-1)?.model ?? null;
    const extraDates = [...ownFacts.entries()]
      .filter(([date, fact]) => isAwayNight(fact.night) && modelOn(date) === 'DAY_NET')
      .map(([date]) => date);

    const summary = summarizeDriver({
      extraDates,
      shifts: shiftInputs,
      trips: (trips ?? [])
        .filter((t) => t.driver_id === driver.id)
        .map((t) => ({
          closedAt: t.closed_at,
          distanceKm: t.distance_km,
          stopsDone: t.stops_done,
          payoutCents: t.payout_cents,
        })),
      profiles: payProfiles,
      now,
      timeZone: companyTimeZone,
      /* driver_trips отдаёт выплату уже в валюте компании. */
      currency,
      fx: convert,
    });

    let days = summary.days.filter((d) => d.date >= input.from && d.date <= input.to);

    /* Отрезки периода с договорённостью «на руки». */
    const segments = profileSegments(
      ownProfiles.map((p) => ({ validFrom: p.valid_from })),
      input.from,
      input.to,
    ).filter((s) => isAgreedModel(ownProfiles[s.index].model));

    /* Водитель без единой строки за период в отчёт не попадает — кроме выбранного явно и с окладом по договорённости. */
    if (days.length === 0 && !input.driverId && !segments.some((s) => ownProfiles[s.index].model === 'MONTHLY_NET'))
      continue;

    /*
     * Минимум и оклад по бумагам для договорённости — в её валюте на дату:
     * минимум из набора профиля, а нет — из шаблона оператора для страны
     * компании; оклад — из набора профиля (нет — минимум).
     */
    const paperBase = (p: (typeof ownProfiles)[number], day: string, target: string) => {
      const own = p.tes_rule_set_id ? setById.get(p.tes_rule_set_id) : undefined;
      const template = (sets ?? [])
        .filter(
          (s) =>
            s.company_id == null &&
            (s.country ?? 'FI').toUpperCase() === companyCountry &&
            s.min_monthly_cents &&
            s.valid_from <= day,
        )
        .sort((a, b) => a.valid_from.localeCompare(b.valid_from))
        .at(-1);
      const minSet = own?.min_monthly_cents ? own : template;
      const conv = (cents: number, from: string) =>
        from === target ? cents : (convert?.(cents, from, target, day) ?? null);
      return {
        minMonthlyCents: minSet?.min_monthly_cents ? conv(minSet.min_monthly_cents, minSet.currency) : null,
        baseMonthlyCents: own?.base_monthly_cents ? conv(own.base_monthly_cents, own.currency) : null,
      };
    };

    /*
     * Зарплата полных месяцев с работой (без суточных) в нужной валюте — для
     * потолков и минимума. В месяце с договорённостью «на руки» зарплата по
     * бумагам — оклад (не ниже минимума): сумма на руки уже включает
     * суточные, и потолок суточных от неё был бы завышен.
     */
    const wageByMonth = (target: string): Record<string, number> | undefined => {
      const out: Record<string, number> = {};
      for (const month of months) {
        const inMonth = days.filter((d) => d.date.startsWith(month));
        const agreed = segments.find((s) => s.from <= `${month}-31` && s.to >= `${month}-01`);
        if (agreed) {
          const paper = paperBase(ownProfiles[agreed.index], `${month}-01` > agreed.from ? `${month}-01` : agreed.from, target);
          const wage = Math.max(paper.baseMonthlyCents ?? 0, paper.minMonthlyCents ?? 0);
          if (wage > 0) out[month] = wage;
          continue;
        }
        if (inMonth.length === 0) continue;
        const t = totalsOf(inMonth, { currency: target, fx: convert });
        if (!t.missingRate) out[month] = t.amountCents;
      }
      return Object.keys(out).length ? out : undefined;
    };

    /* ── Страна дня и суточные ── */
    const auto = new Map<string, string | null>();
    const autoList = new Map<string, string[]>();
    for (const c of dayCountries ?? []) {
      if (c.driver_id !== driver.id) continue;
      auto.set(c.day, c.last_country);
      autoList.set(c.day, c.countries ?? []);
    }

    const dayInputs = allowanceDayInputs({
      dates: days.map((d) => d.date),
      shifts: own.map((s) => ({ start: s.started_at, end: s.ended_at })),
      dayOf: (iso) => dateInZone(new Date(iso), companyTimeZone),
      minuteOf,
      facts: ownFacts,
      auto,
      now,
    });

    const allowanceDays: Record<string, ReportDayAllowance> = {};
    for (const d of dayInputs) {
      allowanceDays[d.date] = {
        country: d.country,
        source: d.source,
        countries: autoList.get(d.date) ?? [],
        night: d.night ?? null,
        meals: d.meals ?? null,
        hasSet: false,
        fraction: 0,
        allowanceCents: 0,
        lodgingCents: 0,
        taxFreeCents: 0,
        taxableCents: 0,
        currency,
        kind: 'PER_DIEM',
      };
    }

    const allowanceTotals = emptyAllowanceTotals(currency);
    const warnings: ReportWarning[] = [];
    const seen = new Set<string>();
    const warn = (w: ReportWarning) => {
      const key = JSON.stringify(w);
      if (seen.has(key)) return;
      seen.add(key);
      warnings.push(w);
    };

    const groups = groupDaysBySet(
      days.map((d) => d.date),
      ownProfiles.map((p) => ({
        validFrom: p.valid_from,
        setId: p.allowance_rule_set_id ?? null,
      })),
    );
    for (const [setId, dates] of groups) {
      const set = allowanceById.get(setId);
      if (!set) continue;
      const inSet = new Set(dates);
      const last = dates[dates.length - 1];
      /* Оклад по договору — из набора оплаты профиля, действующего в последний день группы. */
      const profile = ownProfiles.filter((p) => p.valid_from <= last).at(-1);
      const tes = profile?.tes_rule_set_id ? setById.get(profile.tes_rule_set_id) : undefined;
      let baseMonthlyCents: number | null = null;
      if (tes?.base_monthly_cents) {
        baseMonthlyCents =
          tes.currency === set.currency
            ? tes.base_monthly_cents
            : (convert?.(tes.base_monthly_cents, tes.currency, set.currency, last) ?? null);
      }

      const result = computeAllowances({
        set,
        days: dayInputs.filter((d) => inSet.has(d.date)),
        currency,
        fx: convert,
        wageByMonth: wageByMonth(set.currency),
        baseMonthlyCents,
      });

      for (const day of result.days) {
        const row = allowanceDays[day.date];
        if (!row) continue;
        Object.assign(row, {
          hasSet: true,
          fraction: day.fraction,
          allowanceCents: day.allowanceCents,
          lodgingCents: day.lodgingCents,
          taxFreeCents: day.taxFreeCents,
          taxableCents: day.taxableCents,
          currency: day.currency,
          kind: day.kind,
        });
      }
      allowanceTotals.allowanceCents += result.totals.allowanceCents;
      allowanceTotals.lodgingCents += result.totals.lodgingCents;
      allowanceTotals.taxFreeCents += result.totals.taxFreeCents;
      allowanceTotals.taxableCents += result.totals.taxableCents;
      allowanceTotals.missingRate ||= result.totals.missingRate;
      for (const w of result.warnings) warn({ ...w, set: set.name });
      if (set.legality === 'GREY' || set.legality === 'NON_COMPLIANT') {
        warn({ code: 'LEGALITY', level: set.legality, set: set.name });
      }
    }

    /* ── Предупреждения об оплате: по профилям, действовавшим в периоде ── */
    ownProfiles.forEach((p, i) => {
      const next = ownProfiles[i + 1];
      if (p.valid_from > input.to || (next && next.valid_from <= input.from)) return;
      const tes = p.tes_rule_set_id ? setById.get(p.tes_rule_set_id) : undefined;
      const minCurrency = tes?.currency ?? p.currency ?? currency;
      for (const w of wageWarnings({
        model: p.model,
        country: companyCountry,
        legality: tes?.legality ?? null,
        minMonthlyCents: tes?.min_monthly_cents ?? null,
        currency: minCurrency,
        /* У договорённости оклад по бумагам не ниже минимума по построению — проверять нечего. */
        wageByMonth: tes?.min_monthly_cents && !isAgreedModel(p.model) ? wageByMonth(minCurrency) : undefined,
      })) {
        warn(w.code === 'LEGALITY' && tes ? { ...w, set: tes.name } : w);
      }
    });

    /* ── Договорённость «на руки» против законной схемы ── */
    const toCurrency = (cents: number, from: string, to: string, day: string): number | null =>
      from === to ? cents : (convert?.(cents, from, to, day) ?? null);
    const agreements: ReportAgreement[] = [];
    const agreedCents = new Map<string, { cents: number; currency: string }>();

    for (const seg of segments) {
      const p = ownProfiles[seg.index];
      const agreement = agreementOf(p, currency);
      if (!agreement) continue;
      const segDays = days.filter((d) => d.date >= seg.from && d.date <= seg.to);
      const dayInputsAgreed = agreedDayInputs({
        days: segDays,
        country: (date) => allowanceDays[date]?.country ?? null,
        night: (date) => ownFacts.get(date)?.night ?? null,
        home: companyCountry,
      });

      /* Суточные без налога за отрезок — в валюту договорённости; без курса день не в сумме. */
      let taxFreeCents = 0;
      for (const d of segDays) {
        const al = allowanceDays[d.date];
        if (!al?.hasSet || !al.taxFreeCents) continue;
        taxFreeCents += toCurrency(al.taxFreeCents, al.currency, agreement.currency, d.date) ?? 0;
      }

      const paper = paperBase(p, seg.to, agreement.currency);
      const months = monthsIn(seg.from, seg.to);
      const result = compareAgreement({
        agreement,
        days: dayInputsAgreed,
        country: companyCountry,
        months,
        minMonthlyCents: paper.minMonthlyCents,
        baseMonthlyCents: paper.baseMonthlyCents,
        taxFreeCents,
        thirdCountryDriver: p.third_country_driver ?? false,
      });
      for (const w of result.warnings) warn(w);
      for (const d of result.days) agreedCents.set(d.date, { cents: d.cents, currency: agreement.currency });

      const employerCents = result.legal ? result.legal.employerTotalCents : result.agreedNetCents;
      /*
       * Расходы по дням — для машины дня в экономике: по сумме дня, у оклада
       * за месяц — поровну по дням со сменой или в рейсе; дней нет —
       * последним днём отрезка.
       */
      const weights =
        agreement.model === 'MONTHLY_NET'
          ? dayInputsAgreed.filter((d) => d.worked || d.away).map((d) => ({ date: d.date, weight: 1 }))
          : result.days.map((d) => ({ date: d.date, weight: d.cents }));
      const costByDay = weights.length ? spreadCents(employerCents, weights) : { [seg.to]: employerCents };

      agreements.push({
        from: seg.from,
        to: seg.to,
        model: agreement.model,
        agreement,
        months,
        minMonthlyCents: paper.minMonthlyCents,
        baseMonthlyCents: paper.baseMonthlyCents,
        result,
        employerCents,
        agreedReportCents: toCurrency(result.agreedNetCents, agreement.currency, currency, seg.to),
        gapReportCents: result.legal ? toCurrency(result.legal.gapNetCents, agreement.currency, currency, seg.to) : null,
        employerReportCents: toCurrency(employerCents, agreement.currency, currency, seg.to),
        costByDay,
      });
    }

    /*
     * Сумма дня по договорённости — в сводку: итог и экономика берут «на
     * руки». Оклад за месяц днём не раскладывается: он строкой отрезка
     * ниже прибавлен к итогу.
     */
    if (agreedCents.size) {
      days = days.map((d) => {
        const own = agreedCents.get(d.date);
        if (!own || !isAgreedModel(d.model)) return d;
        return {
          ...d,
          amountCents: own.cents,
          currency: own.currency,
          parts: { ...d.parts, baseCents: own.cents, overtimeCents: 0, eveningCents: 0, nightCents: 0, weekendCents: 0, bonusCents: 0 },
        };
      });
    }

    /*
     * Итоги пересчитываются по отфильтрованным дням: смена, взятая с
     * запасом, не должна попасть в сумму периода, которому не
     * принадлежит.
     */
    const trimmed = totalsOf(days, { currency, fx: convert });
    for (const a of agreements) {
      if (a.model !== 'MONTHLY_NET') continue;
      if (a.agreedReportCents == null) {
        trimmed.missingRate = true;
        continue;
      }
      trimmed.amountCents += a.agreedReportCents;
      trimmed.parts.baseCents += a.agreedReportCents;
    }

    /* Расходы работодателя (оценка) в валюте отчёта. */
    let employerCostCents = totalsOf(
      days.filter((d) => !isAgreedModel(d.model)),
      { currency, fx: convert },
    ).amountCents;
    for (const d of days) {
      if (isAgreedModel(d.model)) continue;
      const al = allowanceDays[d.date];
      if (!al?.hasSet) continue;
      employerCostCents += toCurrency(al.allowanceCents + al.lodgingCents, al.currency, currency, d.date) ?? 0;
    }
    for (const a of agreements) employerCostCents += a.employerReportCents ?? 0;

    entries.push({
      driver,
      summary: { days, totals: trimmed },
      allowanceDays,
      allowanceTotals,
      warnings,
      agreements,
      employerCostCents,
    });
  }

  return {
    from: input.from,
    to: input.to,
    currency,
    country: companyCountry,
    entries,
  };
}
