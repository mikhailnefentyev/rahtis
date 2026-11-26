/*
 * Австрия и Люксембург (26.11.2026): праздники и предупреждение «расчёт
 * приблизительный» для австрийской компании. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countryHolidays } from '../driverPay.ts';
import { wageWarnings } from './allowances.ts';

test('AT: 13 праздников ARG § 7 (Пасха и Троица — воскресенья — для надбавки), без Karfreitag', () => {
  const at = countryHolidays('AT', 2026);
  /* Пасха 2026 — 5 апреля. */
  for (const d of ['2026-01-01', '2026-01-06', '2026-04-06', '2026-05-01', '2026-05-14', '2026-05-25', '2026-06-04', '2026-08-15', '2026-10-26', '2026-11-01', '2026-12-08', '2026-12-25', '2026-12-26']) {
    assert.ok(at.has(d), d);
  }
  assert.ok(!at.has('2026-04-03'), 'Karfreitag');
});

test('LU: 11 праздников L.232-2, с 9 мая и 23 июня', () => {
  const lu = countryHolidays('LU', 2026);
  for (const d of ['2026-01-01', '2026-04-06', '2026-05-01', '2026-05-09', '2026-05-14', '2026-05-25', '2026-06-23', '2026-08-15', '2026-11-01', '2026-12-25', '2026-12-26']) {
    assert.ok(lu.has(d), d);
  }
  assert.ok(!lu.has('2026-07-21'));
});

test('оплата AT — с предупреждением «приблизительно», другие страны — без него', () => {
  const at = wageWarnings({ model: 'TES', country: 'AT', legality: 'LEGAL', currency: 'EUR' });
  assert.deepEqual(at, [{ code: 'APPROXIMATION', country: 'AT' }]);
  assert.deepEqual(wageWarnings({ model: 'TES', country: 'LU', legality: 'LEGAL', currency: 'EUR' }), []);
  assert.deepEqual(wageWarnings({ model: null, country: 'AT', legality: 'LEGAL', currency: 'EUR' }), []);
});
