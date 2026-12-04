/*
 * Тесты справочного калькулятора. Запуск: npm test.
 *
 * Время в данных — в UTC, а ожидания — в местном времени Хельсинки:
 * именно это расхождение и проверяется. В сентябре Хельсинки UTC+3.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  splitShift,
  summarizeDriver,
  totalsOf,
  payableKm,
  payCurrency,
  profileOn,
  finnishHolidays,
  tesBaseOn,
  tesGradeOn,
} from './driverPay.ts';

const NOW = Date.parse('2026-12-31T00:00:00Z');

const tes = {
  baseHourlyCents: 1500,
  dailyRegularMinutes: 480,
  overtime1Minutes: 120,
  overtime1Bps: 5000,
  overtime2Bps: 10000,
  eveningStart: '18:00',
  eveningEnd: '22:00',
  eveningCents: 100,
  nightStart: '22:00',
  nightEnd: '06:00',
  nightCents: 200,
  saturdayBps: 0,
  sundayBps: 10000,
};

const shift = (start, end, breaks = [], odo = [null, null]) => ({
  id: start,
  start,
  end,
  breaks,
  odometerStart: odo[0],
  odometerEnd: odo[1],
});

test('перерыв вычитается, вечер и ночь считаются по местному времени', () => {
  // пятница 18.09.2026, 16:00–23:00 по Хельсинки, перерыв 30 минут
  const s = splitShift(
    shift('2026-09-18T13:00:00Z', '2026-09-18T20:00:00Z', [
      { start: '2026-09-18T15:00:00Z', end: '2026-09-18T15:30:00Z' },
    ]),
    tes,
    NOW,
  );
  assert.equal(s.date, '2026-09-18');
  assert.equal(s.workMinutes, 390);
  assert.equal(s.breakMinutes, 30);
  // вечер 18:00–22:00 минус перерыв 18:00–18:30
  assert.equal(s.eveningMinutes, 210);
  assert.equal(s.nightMinutes, 60);
});

test('ночная смена относится к дню начала, воскресенье — по минутам', () => {
  // суббота 19.09 22:00 → воскресенье 20.09 06:00 местного
  const s = splitShift(shift('2026-09-19T19:00:00Z', '2026-09-20T03:00:00Z'), tes, NOW);
  assert.equal(s.date, '2026-09-19');
  assert.equal(s.workMinutes, 480);
  assert.equal(s.nightMinutes, 480);
  assert.equal(s.saturdayMinutes, 120);
  assert.equal(s.sundayMinutes, 360);
});

test('переход на зимнее время не теряет и не удваивает час', () => {
  // 25.10.2026 в 04:00 местного часы переводятся на 03:00: 00:00–08:00 местного = 9 часов
  const s = splitShift(shift('2026-10-24T21:00:00Z', '2026-10-25T06:00:00Z'), null, NOW);
  assert.equal(s.workMinutes, 540);
});

test('TES: сверхурочные двумя ступенями по сумме смен дня', () => {
  const summary = summarizeDriver({
    // две смены четверга 17.09: 06:00–12:00 и 13:00–18:00 местного = 11 часов
    shifts: [
      shift('2026-09-17T03:00:00Z', '2026-09-17T09:00:00Z'),
      shift('2026-09-17T10:00:00Z', '2026-09-17T15:00:00Z'),
    ],
    trips: [],
    profiles: [{ validFrom: '2026-01-01', model: 'TES', perKmCents: null, tripBps: null, hourlyCents: null, tes }],
    now: NOW,
  });
  const [day] = summary.days;
  assert.equal(day.workMinutes, 660);
  assert.equal(day.overtime1Minutes, 120);
  assert.equal(day.overtime2Minutes, 60);
  assert.equal(day.parts.baseCents, 16500); // 11 ч × 15 €
  assert.equal(day.parts.overtimeCents, 1500 + 1500); // 2 ч × 7,50 + 1 ч × 15
  assert.equal(day.amountCents, 19500);
});

test('ставка берётся действующая на дату, без ставки сумма неполная', () => {
  const profiles = [
    { validFrom: '2026-09-10', model: 'FLAT_HOURLY', perKmCents: null, tripBps: null, hourlyCents: 2000, tes: null },
    { validFrom: '2026-09-15', model: 'FLAT_HOURLY', perKmCents: null, tripBps: null, hourlyCents: 2200, tes: null },
  ];
  assert.equal(profileOn(profiles, '2026-09-14').hourlyCents, 2000);
  assert.equal(profileOn(profiles, '2026-09-15').hourlyCents, 2200);
  assert.equal(profileOn(profiles, '2026-09-01'), null);

  const summary = summarizeDriver({
    shifts: [
      shift('2026-09-05T05:00:00Z', '2026-09-05T06:00:00Z'),
      shift('2026-09-16T05:00:00Z', '2026-09-16T07:00:00Z'),
    ],
    trips: [],
    profiles,
    now: NOW,
  });
  assert.equal(summary.totals.amountCents, 4400);
  assert.equal(summary.totals.missingRate, true);
});

test('км: одометр важнее пробега рейсов, процент — от выплаты', () => {
  assert.equal(payableKm({ odometerKm: 0, tripKm: 120 }), 120);
  assert.equal(payableKm({ odometerKm: 180, tripKm: 120 }), 180);

  const summary = summarizeDriver({
    shifts: [],
    trips: [
      { closedAt: '2026-09-16T10:00:00Z', distanceKm: 120, stopsDone: 3, payoutCents: 30000 },
      { closedAt: '2026-09-16T14:00:00Z', distanceKm: 80, stopsDone: 2, payoutCents: 20000 },
    ],
    profiles: [{ validFrom: '2026-01-01', model: 'TRIP_PERCENT', perKmCents: null, tripBps: 2500, hourlyCents: null, tes: null }],
    now: NOW,
  });
  assert.equal(summary.totals.trips, 2);
  assert.equal(summary.totals.stops, 5);
  assert.equal(summary.totals.tripKm, 200);
  assert.equal(summary.totals.amountCents, 12500);
});

test('незакрытая смена считается до текущей минуты', () => {
  const s = splitShift(shift('2026-09-18T05:00:00Z', null), null, Date.parse('2026-09-18T07:30:00Z'));
  assert.equal(s.workMinutes, 150);
});

/* ── Kuorma-autoalan TES 2025–2028 ─────────────────────────────── */

const kuorma = {
  ...tes,
  baseHourlyCents: 1609,
  overtimeBasis: 'PERIOD',
  periodRegularMinutes: 4800,
  periodAnchor: '2026-01-05',
  overtime1Minutes: 720,
  overtime1Bps: 5000,
  overtime2Bps: 10000,
  eveningCents: 0,
  eveningBps: 1500,
  nightCents: 0,
  nightBps: 2000,
  saturdayBps: 0,
  sundayBps: 10000,
  holidaysAsSunday: true,
  minPaidMinutes: 285,
  rates: [
    { grade: 'TRUCK_0', validFrom: '2025-03-01', hourlyCents: 1577 },
    { grade: 'TRUCK_0', validFrom: '2026-06-01', hourlyCents: 1623 },
    { grade: 'TRUCK_4', validFrom: '2025-03-01', hourlyCents: 1594 },
    { grade: 'TRUCK_4', validFrom: '2026-06-01', hourlyCents: 1640 },
  ],
};
const kuormaProfile = (grade = null) => ({
  validFrom: '2025-03-01',
  model: 'TES',
  perKmCents: null,
  tripBps: null,
  hourlyCents: null,
  tes: kuorma,
  tesGrade: grade,
});

test('праздники Финляндии 2026: подвижные и кануны', () => {
  const h = finnishHolidays(2026);
  for (const d of ['2026-04-03', '2026-04-04', '2026-04-06', '2026-05-14', '2026-06-19', '2026-06-20', '2026-10-31', '2026-12-24']) {
    assert.ok(h.has(d), d);
  }
  assert.ok(!h.has('2026-04-05'), 'пасхальное воскресенье узнаётся по дню недели');
});

test('ставка по категории меняется в день повышения', () => {
  assert.equal(tesBaseOn(kuormaProfile('TRUCK_0'), '2026-05-31'), 1577);
  assert.equal(tesBaseOn(kuormaProfile('TRUCK_0'), '2026-06-01'), 1623);
  assert.equal(tesBaseOn(kuormaProfile(null), '2026-06-01'), 1609);
});

test('TES § 14.2: сверхурочные сверх 80 ч за 2 недели, 12 ч по +50 %, дальше +100 %', () => {
  // период 14.–27.9.2026; десять дней по 10 ч, 06:00–16:00 местного
  const days = ['14', '15', '16', '17', '18', '21', '22', '23', '24', '25'];
  const summary = summarizeDriver({
    shifts: days.map((d) => shift(`2026-09-${d}T03:00:00Z`, `2026-09-${d}T13:00:00Z`)),
    trips: [],
    profiles: [kuormaProfile('TRUCK_0')],
    now: NOW,
  });
  const byDate = Object.fromEntries(summary.days.map((d) => [d.date, d]));
  assert.equal(byDate['2026-09-23'].overtime1Minutes, 0); // 80 ч ровно к концу 8-го дня
  assert.equal(byDate['2026-09-24'].overtime1Minutes, 600);
  assert.equal(byDate['2026-09-25'].overtime1Minutes, 120);
  assert.equal(byDate['2026-09-25'].overtime2Minutes, 480);
  // ставка с 1.6.2026: 10 ч × 16,23 + 2 ч × 8,115 + 8 ч × 16,23
  assert.equal(byDate['2026-09-25'].amountCents, 16230 + 1623 + 12984);
});

test('TES § 11.3: короткий день оплачивается как 4 ч 45 мин', () => {
  const summary = summarizeDriver({
    shifts: [shift('2026-09-16T05:00:00Z', '2026-09-16T07:00:00Z')],
    trips: [],
    profiles: [kuormaProfile('TRUCK_0')],
    now: NOW,
  });
  const [day] = summary.days;
  assert.equal(day.workMinutes, 120);
  assert.equal(day.paidMinutes, 285);
  assert.equal(day.parts.baseCents, Math.round((285 * 1623) / 60));
});

test('TES § 10.1: вечер +15 %, ночь +20 % от ставки категории', () => {
  // пятница 18.09.2026, 16:00–23:00 местного
  const summary = summarizeDriver({
    shifts: [shift('2026-09-18T13:00:00Z', '2026-09-18T20:00:00Z')],
    trips: [],
    profiles: [kuormaProfile('TRUCK_0')],
    now: NOW,
  });
  const [day] = summary.days;
  assert.equal(day.parts.eveningCents, Math.round((240 * 1623 * 1500) / 60 / 10_000));
  assert.equal(day.parts.nightCents, Math.round((60 * 1623 * 2000) / 60 / 10_000));
});

test('TES § 11.4, § 14.5: сочельник оплачивается как воскресенье', () => {
  // четверг 24.12.2026, 10:00–12:00 местного (UTC+2)
  const summary = summarizeDriver({
    shifts: [shift('2026-12-24T08:00:00Z', '2026-12-24T10:00:00Z')],
    trips: [],
    profiles: [kuormaProfile('TRUCK_0')],
    now: NOW,
  });
  const [day] = summary.days;
  assert.equal(day.sundayMinutes, 120);
  assert.equal(day.parts.weekendCents, Math.round((120 * 1623 * 10_000) / 60 / 10_000));
});

test('TES § 8: ступень стажа считается от даты начала стажа', () => {
  const profile = { ...kuormaProfile('TRUCK'), tesExperienceSince: '2022-10-01' };
  assert.equal(tesGradeOn(profile, '2026-09-30'), 'TRUCK_0');
  assert.equal(tesGradeOn(profile, '2026-10-01'), 'TRUCK_4');
  assert.equal(tesBaseOn(profile, '2026-09-30'), 1623);
  assert.equal(tesBaseOn(profile, '2026-10-01'), 1640);
  // явная ступень не пересчитывается
  assert.equal(tesGradeOn({ ...profile, tesGrade: 'TRUCK_0' }, '2030-01-01'), 'TRUCK_0');
});

test('забытая незакрытая смена считается не дольше суток', () => {
  // начата в понедельник 14.09.2026 в 08:00 по Хельсинки и не закрыта до конца года
  const s = splitShift(shift('2026-09-14T05:00:00Z', null), null, NOW);
  assert.equal(s.workMinutes, 24 * 60);
  assert.equal(s.date, '2026-09-14');
});

/* ── Валюта ─────────────────────────────────────────────────────── */

/* Курс-заглушка: 1 € = 4 zł = 11 kr, на любой день. */
const PER_EUR = { EUR: 1, PLN: 4, SEK: 11 };
const fx = (cents, from, to) =>
  PER_EUR[from] && PER_EUR[to] ? Math.round((cents / PER_EUR[from]) * PER_EUR[to]) : null;

test('валюта: сумма дня — в валюте ставки, у TES — в валюте набора', () => {
  const hourly = { validFrom: '2026-01-01', model: 'FLAT_HOURLY', perKmCents: null, tripBps: null, hourlyCents: 8000, tes: null, currency: 'PLN' };
  assert.equal(payCurrency(hourly), 'PLN');
  const tesProfile = { validFrom: '2026-01-01', model: 'TES', perKmCents: null, tripBps: null, hourlyCents: null, tes: { ...tes, currency: 'EUR' }, currency: 'PLN' };
  assert.equal(payCurrency(tesProfile), 'EUR');
  assert.equal(payCurrency({ ...hourly, currency: null }, 'SEK'), 'SEK');

  const summary = summarizeDriver({
    shifts: [shift('2026-09-14T05:00:00Z', '2026-09-14T06:00:00Z')],
    trips: [],
    profiles: [hourly],
    now: NOW,
    currency: 'PLN',
  });
  assert.equal(summary.days[0].currency, 'PLN');
  assert.equal(summary.days[0].amountCents, 8000);
  assert.equal(summary.totals.currency, 'PLN');
  assert.equal(summary.totals.amountCents, 8000);
});

test('валюта: процент от выплаты в злотых при ставке в евро — по курсу дня', () => {
  const profile = { validFrom: '2026-01-01', model: 'TRIP_PERCENT', perKmCents: null, tripBps: 2500, hourlyCents: null, tes: null, currency: 'EUR' };
  const summary = summarizeDriver({
    shifts: [],
    trips: [{ closedAt: '2026-09-14T10:00:00Z', distanceKm: 100, stopsDone: 2, payoutCents: 400_00 }],
    profiles: [profile],
    now: NOW,
    currency: 'PLN',
    fx,
  });
  const [day] = summary.days;
  // 400 zł = 100 €, 25 % = 25 €
  assert.equal(day.currency, 'EUR');
  assert.equal(day.amountCents, 25_00);
  // итог — в злотых
  assert.equal(summary.totals.currency, 'PLN');
  assert.equal(summary.totals.amountCents, 100_00);
});

test('валюта: доля уже в валюте ставки (payoutCurrency: null) не пересчитывается', () => {
  const profile = { validFrom: '2026-01-01', model: 'TRIP_PERCENT', perKmCents: null, tripBps: 10_000, hourlyCents: null, tes: null, currency: 'EUR' };
  const summary = summarizeDriver({
    shifts: [],
    trips: [{ closedAt: '2026-09-14T10:00:00Z', distanceKm: null, stopsDone: 1, payoutCents: 30_00 }],
    profiles: [profile],
    now: NOW,
    currency: 'PLN',
    payoutCurrency: null,
    fx,
  });
  assert.equal(summary.days[0].amountCents, 30_00);
  assert.equal(summary.totals.amountCents, 120_00);
});

test('валюта: итог не складывает разные валюты, без курса день пропускается', () => {
  const day = (date, amountCents, currency) => ({
    date, workMinutes: 60, paidMinutes: 60, breakMinutes: 0, eveningMinutes: 0, nightMinutes: 0,
    saturdayMinutes: 0, sundayMinutes: 0, overtime1Minutes: 0, overtime2Minutes: 0, odometerKm: 0,
    tripKm: 0, stops: 0, trips: 0, payoutCents: 0, model: 'FLAT_HOURLY', amountCents, currency,
    parts: { baseCents: amountCents, overtimeCents: 0, eveningCents: 0, nightCents: 0, weekendCents: 0 },
  });
  const days = [day('2026-09-14', 10_00, 'EUR'), day('2026-09-15', 40_00, 'PLN'), day('2026-09-16', 5_00, 'NOK')];

  const totals = totalsOf(days, { currency: 'PLN', fx });
  assert.equal(totals.currency, 'PLN');
  // 10 € = 40 zł, + 40 zł; кроны без курса — мимо суммы, итог помечен неполным
  assert.equal(totals.amountCents, 80_00);
  assert.equal(totals.parts.baseCents, 80_00);
  assert.equal(totals.missingRate, true);

  // без курсов вовсе — в итог только своя валюта
  const plain = totalsOf(days, { currency: 'EUR' });
  assert.equal(plain.amountCents, 10_00);
  assert.equal(plain.missingRate, true);

  // старый вызов без валюты — валюта первого дня
  assert.equal(totalsOf([days[0]]).currency, 'EUR');
});

test('валюта: процент без курса — сумма дня пустая, а не злотые как евро', () => {
  const profile = { validFrom: '2026-01-01', model: 'TRIP_PERCENT', perKmCents: null, tripBps: 2500, hourlyCents: null, tes: null, currency: 'EUR' };
  const summary = summarizeDriver({
    shifts: [],
    trips: [{ closedAt: '2026-09-14T10:00:00Z', distanceKm: 100, stopsDone: 2, payoutCents: 400_00 }],
    profiles: [profile],
    now: NOW,
    currency: 'PLN',
  });
  assert.equal(summary.days[0].amountCents, null);
  assert.equal(summary.totals.missingRate, true);
});

/*
 * Праздники SE, NO, DK, DE, RO (аудит 21.11.2026, 2.11). Даты сверены:
 * SE — lag 1989:253 1 §; NO — helligdagsloven § 2 и lov om 1. og 17. mai;
 * DK — helligdage после отмены store bededag (2024); DE — общие для всех
 * земель; RO — Codul muncii art. 139, православная Пасха.
 */
test('праздники SE, NO, DK, DE, RO — конкретные даты 2026–2027', async () => {
  const { countryHolidays } = await import('./driverPay.ts');
  const list = (c, y) => [...countryHolidays(c, y)].sort();
  assert.deepEqual(list('SE', 2026), ['2026-01-01', '2026-01-06', '2026-04-03', '2026-04-05', '2026-04-06', '2026-05-01',
    '2026-05-14', '2026-05-24', '2026-06-06', '2026-06-20', '2026-10-31', '2026-12-25', '2026-12-26']);
  assert.ok(countryHolidays('SE', 2027).has('2027-06-26')); // midsommardagen
  assert.ok(countryHolidays('SE', 2027).has('2027-11-06')); // alla helgons dag
  assert.deepEqual(list('NO', 2027), ['2027-01-01', '2027-03-25', '2027-03-26', '2027-03-28', '2027-03-29', '2027-05-01',
    '2027-05-06', '2027-05-16', '2027-05-17', '2027-12-25', '2027-12-26']); // 2. pinsedag = 17. mai
  assert.deepEqual(list('DK', 2026), ['2026-01-01', '2026-04-02', '2026-04-03', '2026-04-05', '2026-04-06', '2026-05-14',
    '2026-05-24', '2026-05-25', '2026-12-25', '2026-12-26']);
  assert.ok(!countryHolidays('DK', 2026).has('2026-05-01')); // store bededag 2026 был бы 1.5 — отменён
  assert.deepEqual(list('DE', 2026), ['2026-01-01', '2026-04-03', '2026-04-06', '2026-05-01', '2026-05-14', '2026-05-25',
    '2026-10-03', '2026-12-25', '2026-12-26']);
  assert.deepEqual(list('RO', 2026), ['2026-01-01', '2026-01-02', '2026-01-06', '2026-01-07', '2026-01-24', '2026-04-10',
    '2026-04-12', '2026-04-13', '2026-05-01', '2026-05-31', '2026-06-01', '2026-08-15', '2026-11-30', '2026-12-01',
    '2026-12-25', '2026-12-26']);
  /* Православная Пасха 2027 — 2 мая (западная — 28 марта). */
  const ro27 = countryHolidays('RO', 2027);
  for (const d of ['2027-04-30', '2027-05-02', '2027-05-03', '2027-06-20', '2027-06-21']) assert.ok(ro27.has(d), d);
  assert.ok(!ro27.has('2027-03-28'));
  assert.ok(!ro27.has('2027-03-29'));
});

test('праздники MK 2026: православный пасхальный понедельник, Рамазан Байрам, перенос с воскресенья (04.12.2026)', async () => {
  const { countryHolidays } = await import('./driverPay.ts');
  assert.deepEqual([...countryHolidays('MK', 2026)].sort(), ['2026-01-01', '2026-01-07', '2026-03-20', '2026-04-13', '2026-05-01',
    '2026-05-24', '2026-05-25', '2026-08-02', '2026-08-03', '2026-09-08', '2026-10-11', '2026-10-12', '2026-10-23', '2026-12-08']);
  assert.ok(countryHolidays('MK', 2027).has('2027-05-03')); // Втор ден Велигден
});

/* 13 стран ЕС (04.12.2026, docs/countries/<код>.md, раздел 4). */
test('праздники FR, ES, IT, PT, IE 2026: IT 4 октября с 2026, IE St Brigid по правилу пятницы', async () => {
  const { countryHolidays } = await import('./driverPay.ts');
  const list = (c, y) => [...countryHolidays(c, y)].sort();
  assert.deepEqual(list('FR', 2026), ['2026-01-01', '2026-04-06', '2026-05-01', '2026-05-08', '2026-05-14', '2026-05-25',
    '2026-07-14', '2026-08-15', '2026-11-01', '2026-11-11', '2026-12-25']);
  assert.deepEqual(list('ES', 2026), ['2026-01-01', '2026-01-06', '2026-04-03', '2026-05-01', '2026-08-15', '2026-10-12',
    '2026-11-01', '2026-12-06', '2026-12-08', '2026-12-25']);
  assert.deepEqual(list('IT', 2026), ['2026-01-01', '2026-01-06', '2026-04-06', '2026-04-25', '2026-05-01', '2026-06-02',
    '2026-08-15', '2026-10-04', '2026-11-01', '2026-12-08', '2026-12-25', '2026-12-26']);
  assert.ok(!countryHolidays('IT', 2025).has('2025-10-04')); // L. 151/2025 — с 2026
  assert.deepEqual(list('PT', 2026), ['2026-01-01', '2026-04-03', '2026-04-05', '2026-04-25', '2026-05-01', '2026-06-04',
    '2026-06-10', '2026-08-15', '2026-10-05', '2026-11-01', '2026-12-01', '2026-12-08', '2026-12-25']);
  assert.deepEqual(list('IE', 2026), ['2026-01-01', '2026-02-02', '2026-03-17', '2026-04-06', '2026-05-04', '2026-06-01',
    '2026-08-03', '2026-10-26', '2026-12-25', '2026-12-26']);
  assert.ok(countryHolidays('IE', 2027).has('2027-02-01')); // 1.2 — понедельник
  assert.ok(countryHolidays('IE', 2030).has('2030-02-01')); // 1.2 — пятница, а не 4.2
  assert.ok(!countryHolidays('IE', 2030).has('2030-02-04'));
  assert.ok(!countryHolidays('IE', 2026).has('2026-04-03')); // Good Friday — не праздник
});

test('праздники GR, CY, BG 2026: православная Пасха 12.04; BG перенос с выходного и 2.1.2026', async () => {
  const { countryHolidays } = await import('./driverPay.ts');
  const list = (c, y) => [...countryHolidays(c, y)].sort();
  assert.deepEqual(list('GR', 2026), ['2026-01-01', '2026-01-06', '2026-03-25', '2026-04-13', '2026-05-01', '2026-08-15',
    '2026-10-28', '2026-12-25', '2026-12-26']);
  assert.deepEqual(list('CY', 2026), ['2026-01-01', '2026-01-06', '2026-02-23', '2026-03-25', '2026-04-01', '2026-04-10',
    '2026-04-13', '2026-05-01', '2026-06-01', '2026-08-15', '2026-10-01', '2026-10-28', '2026-12-25', '2026-12-26']);
  assert.deepEqual(list('BG', 2026), ['2026-01-01', '2026-01-02', '2026-03-03', '2026-04-10', '2026-04-11', '2026-04-12',
    '2026-04-13', '2026-05-01', '2026-05-06', '2026-05-24', '2026-05-25', '2026-09-06', '2026-09-07', '2026-09-22',
    '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-28']);
  /* 2027: Пасха 2.05, 1.5 — суббота → 4.05 (3.05 — уже Великденски понеделник); 25–26.12 → 27 и 28.12. */
  const bg27 = countryHolidays('BG', 2027);
  for (const d of ['2027-04-30', '2027-05-01', '2027-05-03', '2027-05-04', '2027-12-27', '2027-12-28']) assert.ok(bg27.has(d), d);
  assert.ok(!bg27.has('2027-01-02'));
  assert.ok(countryHolidays('GR', 2027).has('2027-05-03'));
});

test('праздники MT, HR, SI, SK, HU 2026: SK без 8.5 и 15.9 только в 2026', async () => {
  const { countryHolidays } = await import('./driverPay.ts');
  const list = (c, y) => [...countryHolidays(c, y)].sort();
  assert.deepEqual(list('MT', 2026), ['2026-01-01', '2026-02-10', '2026-03-19', '2026-03-31', '2026-04-03', '2026-05-01',
    '2026-06-07', '2026-06-29', '2026-08-15', '2026-09-08', '2026-09-21', '2026-12-08', '2026-12-13', '2026-12-25']);
  assert.deepEqual(list('HR', 2026), ['2026-01-01', '2026-01-06', '2026-04-05', '2026-04-06', '2026-05-01', '2026-05-30',
    '2026-06-04', '2026-06-22', '2026-08-05', '2026-08-15', '2026-11-01', '2026-11-18', '2026-12-25', '2026-12-26']);
  assert.deepEqual(list('SI', 2026), ['2026-01-01', '2026-01-02', '2026-02-08', '2026-04-05', '2026-04-06', '2026-04-27',
    '2026-05-01', '2026-05-02', '2026-05-24', '2026-06-25', '2026-08-15', '2026-10-31', '2026-11-01', '2026-12-25',
    '2026-12-26']);
  assert.deepEqual(list('SK', 2026), ['2026-01-01', '2026-01-06', '2026-04-03', '2026-04-06', '2026-05-01', '2026-07-05',
    '2026-08-29', '2026-11-01', '2026-12-24', '2026-12-25', '2026-12-26']);
  const sk27 = countryHolidays('SK', 2027);
  assert.ok(sk27.has('2027-05-08') && sk27.has('2027-09-15'));
  assert.ok(!sk27.has('2027-09-01') && !sk27.has('2027-11-17'));
  assert.deepEqual(list('HU', 2026), ['2026-01-01', '2026-03-15', '2026-04-03', '2026-04-05', '2026-04-06', '2026-05-01',
    '2026-05-24', '2026-05-25', '2026-08-20', '2026-10-23', '2026-11-01', '2026-12-24', '2026-12-25', '2026-12-26']);
});
