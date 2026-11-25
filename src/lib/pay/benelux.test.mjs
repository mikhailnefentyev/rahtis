/*
 * Оплата и суточные Бельгии и Нидерландов (25.11.2026). Запуск: npm test.
 * Цифры — docs/countries/be.md и nl.md, разд. 4. Время смен — UTC, расчёт в UTC.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countryHolidays, hourlyFloorOn, monthNormMinutes, summarizeDriver, tesBaseOn, tesGradeOn } from '../driverPay.ts';
import { computeAllowances } from './allowances.ts';

const NOW = Date.parse('2027-12-31T00:00:00Z');
const shift = (date, from, to, extra = {}) => ({
  id: `${date}-${from}`,
  start: `${date}T${from}:00Z`,
  end: `${date}T${to}:00Z`,
  breaks: [],
  odometerStart: null,
  odometerEnd: null,
  ...extra,
});

const base = {
  baseHourlyCents: 1600,
  dailyRegularMinutes: 480,
  overtime1Minutes: 1440,
  overtime1Bps: 3000,
  overtime2Bps: 3000,
  eveningStart: null,
  eveningEnd: null,
  eveningCents: 0,
  nightStart: null,
  nightEnd: null,
  nightCents: 0,
  saturdayBps: 5000,
  sundayBps: 10000,
};

const profile = (tes, extra = {}) => ({
  validFrom: '2026-01-01',
  model: 'TES',
  perKmCents: null,
  tripBps: null,
  hourlyCents: null,
  tes,
  ...extra,
});

const run = (tes, shifts, extra) =>
  summarizeDriver({ shifts, trips: [], profiles: [profile(tes, extra)], now: NOW, timeZone: 'UTC', currency: 'EUR' });

test('праздники BE 2026: 10 дней, Пасхальный и Духов понедельник, 21.7, 11.11', () => {
  const be = countryHolidays('BE', 2026);
  assert.equal(be.size, 10);
  for (const d of ['2026-01-01', '2026-04-06', '2026-05-01', '2026-05-14', '2026-05-25', '2026-07-21', '2026-08-15', '2026-11-01', '2026-11-11', '2026-12-25']) {
    assert.ok(be.has(d), d);
  }
  assert.ok(!be.has('2026-12-26'));
});

test('праздники NL: Koningsdag 26.4, если 27.4 — воскресенье; 5 мая только в год, кратный 5', () => {
  const nl2026 = countryHolidays('NL', 2026);
  assert.ok(nl2026.has('2026-04-27'));
  assert.ok(!nl2026.has('2026-05-05'));
  assert.ok(nl2026.has('2026-04-06') && nl2026.has('2026-05-14') && nl2026.has('2026-05-25'));
  assert.ok(nl2026.has('2026-12-25') && nl2026.has('2026-12-26'));
  const nl2025 = countryHolidays('NL', 2025);
  assert.ok(nl2025.has('2025-04-26') && !nl2025.has('2025-04-27'));
  assert.ok(nl2025.has('2025-05-05'));
  /* Май 2026 NL: 21 будний день − Вознесение 14.5 − Духов понедельник 25.5 = 19. */
  assert.equal(monthNormMinutes('NL', '2026-05', 480), 19 * 480);
});

test('NL WEEK: сверх 40 ч пн–пт +30 %, суббота не в норме недели, а +50 %', () => {
  const tes = { ...base, overtimeBasis: 'WEEK', weeklyRegularMinutes: 2400, weekDailyLimitMinutes: null, weekWeekdaysOnly: true, country: 'NL' };
  /* Неделя 2026-11-02 (пн): пн–чт по 10 ч = 40 ч, пт 8 ч — всё сверхурочно, сб 5 ч. */
  const shifts = [
    shift('2026-11-02', '06:00', '16:00'),
    shift('2026-11-03', '06:00', '16:00'),
    shift('2026-11-04', '06:00', '16:00'),
    shift('2026-11-05', '06:00', '16:00'),
    shift('2026-11-06', '06:00', '14:00'),
    shift('2026-11-07', '06:00', '11:00'),
    /* Следующая неделя — счёт с нуля. */
    shift('2026-11-09', '06:00', '14:00'),
  ];
  const { days } = run(tes, shifts);
  const by = Object.fromEntries(days.map((d) => [d.date, d]));
  assert.equal(by['2026-11-05'].overtime1Minutes, 0);
  assert.equal(by['2026-11-06'].overtime1Minutes, 480);
  assert.equal(by['2026-11-06'].parts.overtimeCents, Math.round((480 * 1600 * 3000) / 60 / 10000));
  assert.equal(by['2026-11-07'].overtime1Minutes, 0);
  assert.equal(by['2026-11-07'].saturdayMinutes, 300);
  assert.equal(by['2026-11-07'].parts.weekendCents, Math.round((300 * 1600 * 5000) / 60 / 10000));
  assert.equal(by['2026-11-09'].overtime1Minutes, 0);
});

test('BE WEEK: сверх 9 ч в день сразу, в недельную сумму 40 ч не идут дважды', () => {
  const tes = { ...base, overtimeBasis: 'WEEK', weeklyRegularMinutes: 2400, weekDailyLimitMinutes: 540, weekWeekdaysOnly: false, overtime1Bps: 5000, overtime2Bps: 5000, country: 'BE' };
  /* пн 10 ч (1 ч сверх дня, 9 ч в неделю), вт–пт по 8,5 ч = 34 ч → всего в неделе 43 ч, сверх 40 — 3 ч в пятницу. */
  const shifts = [
    shift('2026-11-02', '06:00', '16:00'),
    shift('2026-11-03', '06:00', '14:30'),
    shift('2026-11-04', '06:00', '14:30'),
    shift('2026-11-05', '06:00', '14:30'),
    shift('2026-11-06', '06:00', '14:30'),
  ];
  const { days, totals } = run(tes, shifts);
  const by = Object.fromEntries(days.map((d) => [d.date, d]));
  assert.equal(by['2026-11-02'].overtime1Minutes, 60);
  assert.equal(by['2026-11-05'].overtime1Minutes, 0);
  assert.equal(by['2026-11-06'].overtime1Minutes, 180);
  assert.equal(totals.overtime1Minutes + totals.overtime2Minutes, 240);
});

test('BE: время готовности оплачивается 99 % и не идёт в рабочее время', () => {
  const tes = { ...base, availabilityBps: 9900, country: 'BE', saturdayBps: 0 };
  const shifts = [
    shift('2026-11-03', '06:00', '16:00', { availability: [{ start: '2026-11-03T10:00:00Z', end: '2026-11-03T12:00:00Z' }] }),
  ];
  const { days } = run(tes, shifts);
  assert.equal(days[0].workMinutes, 480);
  assert.equal(days[0].availabilityMinutes, 120);
  assert.equal(days[0].parts.baseCents, Math.round((480 * 1600) / 60) + Math.round((120 * 1600 * 9900) / 60 / 10000));
});

test('NL WML: ставка не ниже минимума на дату (14,71 → 14,99 с 1.7.2026 → 15,29 с 1.1.2027)', () => {
  const floor = [
    { validFrom: '2026-01-01', hourlyCents: 1471 },
    { validFrom: '2026-07-01', hourlyCents: 1499 },
    { validFrom: '2027-01-01', hourlyCents: 1529 },
  ];
  const tes = { ...base, baseHourlyCents: 1471, minHourlyFloor: floor, country: 'NL' };
  const p = profile(tes);
  assert.equal(hourlyFloorOn(tes, '2025-12-31'), 0);
  assert.equal(tesBaseOn(p, '2026-03-01'), 1471);
  assert.equal(tesBaseOn(p, '2026-07-01'), 1499);
  assert.equal(tesBaseOn(p, '2027-02-01'), 1529);
  /* Ставка выше минимума не трогается. */
  assert.equal(tesBaseOn(profile({ ...tes, baseHourlyCents: 1600 }), '2027-02-01'), 1600);
});

test('ступени стажа любые: NL C_0…C_5 по году, BE N1_0/1/3/5…', () => {
  const nl = {
    ...base,
    rates: [0, 1, 2, 3, 4, 5].map((s) => ({ grade: `C_${s}`, validFrom: '2026-01-01', hourlyCents: [1563, 1625, 1690, 1758, 1828, 1901][s] })),
  };
  const p = profile(nl, { tesGrade: 'C', tesExperienceSince: '2023-03-01' });
  assert.equal(tesGradeOn(p, '2026-02-28'), 'C_2');
  assert.equal(tesGradeOn(p, '2026-03-01'), 'C_3');
  assert.equal(tesBaseOn(p, '2026-03-01'), 1758);
  assert.equal(tesGradeOn(profile(nl, { tesGrade: 'C', tesExperienceSince: '2010-01-01' }), '2026-03-01'), 'C_5');
  /* Явная ступень — как есть. */
  assert.equal(tesGradeOn(profile(nl, { tesGrade: 'C_1', tesExperienceSince: '2010-01-01' }), '2026-03-01'), 'C_1');

  const be = { ...base, rates: [0, 1, 3, 5, 8].map((y) => ({ grade: `N1_${y}`, validFrom: '2026-01-01', hourlyCents: 1493 + y })) };
  assert.equal(tesGradeOn(profile(be, { tesGrade: 'N1', tesExperienceSince: '2022-01-01' }), '2026-06-01'), 'N1_3');
  /* Финский TES 0/4/8/12 считается как раньше. */
  const fi = { ...base, rates: [0, 4, 8, 12].map((y) => ({ grade: `TRUCK_${y}`, validFrom: '2025-01-01', hourlyCents: 1600 + y })) };
  assert.equal(tesGradeOn(profile(fi, { tesGrade: 'TRUCK', tesExperienceSince: '2017-05-01' }), '2026-06-01'), 'TRUCK_8');
});

const d = (date, startHour, spanHours, night = null) => ({
  date,
  country: null,
  spanMinutes: spanHours * 60,
  startMinute: startHour == null ? null : startHour * 60,
  night,
});

test('BE_SEJOUR: каждые начатые 24 ч от выезда — 47,93 €, поездка короче суток — 19,43 €', () => {
  const set = { rule: 'BE_SEJOUR', country: 'BE', currency: 'EUR', params: { over24Cents: 4793, under24Cents: 1943 }, rates: [] };
  /* Выезд пн 06:00, две ночи вне дома, возврат ср в 18:00: 60 ч → 3 начатых периода. */
  const r = computeAllowances({
    set,
    currency: 'EUR',
    days: [d('2026-11-02', 6, 12, 'CAB'), d('2026-11-03', 6, 12, 'HOTEL'), d('2026-11-04', 6, 12, 'HOME')],
  });
  assert.deepEqual(r.days.map((x) => x.allowanceCents), [4793, 4793, 4793]);
  assert.equal(r.totals.taxFreeCents, 3 * 4793);

  /* Выезд 14:00, ночь в кабине, возврат на следующий день в 10:00 — 20 ч. */
  const short = computeAllowances({ set, currency: 'EUR', days: [d('2026-11-02', 14, 8, 'CAB'), d('2026-11-03', 6, 4)] });
  assert.deepEqual(short.days.map((x) => x.allowanceCents), [1943, 0]);

  /* Без ночи вне дома суточных нет. */
  const home = computeAllowances({ set, currency: 'EUR', days: [d('2026-11-02', 6, 12, 'HOME')] });
  assert.equal(home.totals.allowanceCents, 0);
});

test('NL_CAO_HOURLY: однодневный рейс — 0,83 €/ч, вечер 3,77 €/ч, поздний выезд +15,73 €', () => {
  const set = { rule: 'NL_CAO_HOURLY', country: 'NL', currency: 'EUR', params: {}, rates: [] };
  const r = computeAllowances({
    set,
    currency: 'EUR',
    days: [
      d('2026-11-02', 6, 13), // 06–19: 12 ч × 0,83 + 1 ч (18–19) × 3,77
      d('2026-11-03', 15, 12), // выезд после 14:00, 12 ч: 12 × 0,83 + 15,73
      d('2026-11-04', 6, 4), // ровно 4 ч — ничего
    ],
  });
  assert.deepEqual(r.days.map((x) => x.allowanceCents), [996 + 377, 996 + 1573, 0]);
});

test('NL_CAO_HOURLY: многодневный — первый день по часам, промежуточный 65,04 €, последний по часам, overstaan', () => {
  const set = { rule: 'NL_CAO_HOURLY', country: 'NL', currency: 'EUR', params: {}, rates: [] };
  const r = computeAllowances({
    set,
    currency: 'EUR',
    days: [
      d('2026-11-05', 8, 10, 'CAB'), // чт: 08–17 × 1,65 + 17–24 × 3,77
      d('2026-11-06', 6, 10, 'CAB'), // пт: промежуточный
      d('2026-11-07', null, 0, 'CAB'), // сб без работы вне базы: overstaan
      d('2026-11-08', 6, 8, 'HOME'), // вс: возврат в 14:00 — 14 ч × 1,65
    ],
  });
  const by = Object.fromEntries(r.days.map((x) => [x.date, x]));
  assert.equal(by['2026-11-05'].allowanceCents, Math.round((540 * 165) / 60 + (420 * 377) / 60));
  assert.equal(by['2026-11-06'].allowanceCents, 6504);
  assert.equal(by['2026-11-07'].taxFreeCents, 1573);
  assert.equal(by['2026-11-07'].taxableCents, 2820);
  assert.equal(by['2026-11-08'].allowanceCents, Math.round((840 * 165) / 60));
});
