/*
 * Успевает ли водитель к плановому времени точки.
 * Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { durationText, punctuality } from './punctuality.ts';

const planned = Date.parse('2026-12-07T06:00:00Z');
const min = 60_000;

test('без планового времени — ничего не показываем', () => {
  assert.equal(punctuality(null, null, null, planned), null);
});

test('ещё едет, оценки нет, время не прошло — неизвестно', () => {
  assert.equal(punctuality(planned, null, null, planned - 30 * min), null);
});

test('оценка в пределах четверти часа — вовремя', () => {
  assert.deepEqual(punctuality(planned, null, new Date(planned + 15 * min).toISOString(), planned - 60 * min), { state: 'onTime', minutes: 0 });
});

test('оценка позже на 80 минут — опаздывает на 80', () => {
  assert.deepEqual(punctuality(planned, null, new Date(planned + 80 * min).toISOString(), planned - 60 * min), { state: 'late', minutes: 80 });
});

test('оценки нет, плановое прошло 40 минут назад — опаздывает на 40', () => {
  assert.deepEqual(punctuality(planned, null, null, planned + 40 * min), { state: 'late', minutes: 40 });
});

test('приехал — сравнивается прибытие, а не оценка', () => {
  const arrived = new Date(planned + 25 * min).toISOString();
  assert.deepEqual(punctuality(planned, arrived, new Date(planned).toISOString(), planned + 5 * 60 * min), { state: 'arrivedLate', minutes: 25 });
  assert.deepEqual(punctuality(planned, new Date(planned - 10 * min).toISOString(), null, planned), { state: 'onTime', minutes: 0 });
});

test('длительность: минуты, часы, часы с минутами', () => {
  assert.equal(durationText(45), '45 min');
  assert.equal(durationText(120), '2 h');
  assert.equal(durationText(80), '1 h 20 min');
});
