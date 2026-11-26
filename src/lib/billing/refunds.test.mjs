/*
 * Hyvityslasku tilausmaksusta (26.11.2026): неиспользованные полные
 * месяцы годового плана, доля N/12, НДС исходного сбора.
 * Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creditGross, nextMonth, parseEuroCents, refundableNet, unusedMonths, unusedMonthsNet } from './refunds.ts';

const plan = { starts_on: '2027-01-01', ends_on: '2027-12-31' };

test('следующий месяц', () => {
  assert.equal(nextMonth('2027-01-31'), '2027-02-01');
  assert.equal(nextMonth('2027-12-15'), '2028-01-01');
});

test('неиспользованные полные месяцы: месяц последнего дня считается использованным', () => {
  assert.equal(unusedMonths(plan, '2027-04-15'), 8);
  assert.equal(unusedMonths(plan, '2027-04-30'), 8);
  assert.equal(unusedMonths(plan, '2027-01-01'), 11);
  assert.equal(unusedMonths(plan, '2027-12-01'), 0);
  assert.equal(unusedMonths(plan, '2028-02-01'), 0);
  /* Кончили до начала года — не использован весь год. */
  assert.equal(unusedMonths(plan, '2026-12-20'), 12);
  /* Год со сдвигом: март—февраль. */
  assert.equal(unusedMonths({ starts_on: '2027-03-01', ends_on: '2028-02-29' }, '2027-11-10'), 3);
});

test('доля года N/12 без НДС и сумма с НДС по ставке исходного сбора', () => {
  assert.equal(unusedMonthsNet(32184, 8), 21456);
  assert.equal(unusedMonthsNet(32184, 12), 32184);
  assert.equal(unusedMonthsNet(1000, 1), 83);
  assert.equal(unusedMonthsNet(1000, 13), 1000);
  assert.equal(creditGross(21456, 2550), 26927);
  /* Обратное начисление: НДС 0. */
  assert.equal(creditGross(21456, 0), 21456);
});

test('остаток к возврату и сумма из формы', () => {
  assert.equal(refundableNet(32184, [21456]), 10728);
  assert.equal(refundableNet(1000, [600, 600]), 0);
  assert.equal(parseEuroCents('214,56'), 21456);
  assert.equal(parseEuroCents('1 200.5'), 120050);
  assert.equal(parseEuroCents('12,345'), null);
  assert.equal(parseEuroCents('abc'), null);
});
