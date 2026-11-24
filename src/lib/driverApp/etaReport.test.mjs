/*
 * Время прибытия от водителя: быстрые кнопки, поле времени и окно базы.
 * Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkEta, etaBase, etaFromTime, etaPlus, wallTime, ETA_FUTURE_MS, ETA_PAST_MS } from './etaReport.ts';

const now = Date.parse('2026-11-24T10:00:20Z');

test('кнопки считают от текущей оценки, если она впереди', () => {
  assert.equal(etaPlus('2026-11-24T11:00:00Z', 15, now), '2026-11-24T11:15:00.000Z');
  assert.equal(etaPlus('2026-11-24T11:00:00Z', 120, now), '2026-11-24T13:00:00.000Z');
});

test('оценка с секундами считается от показанной минуты: 11:00:40 + 15 = 11:15', () => {
  assert.equal(etaPlus('2026-11-24T11:00:40Z', 15, now), '2026-11-24T11:15:00.000Z');
});

test('без оценки или с прошедшей — от «сейчас», с округлением до минуты вверх', () => {
  assert.equal(etaPlus(null, 30, now), '2026-11-24T10:31:00.000Z');
  assert.equal(etaPlus('2026-11-24T09:00:00Z', 60, now), '2026-11-24T11:01:00.000Z');
  assert.equal(etaPlus('не время', 15, now), '2026-11-24T10:16:00.000Z');
  assert.equal(etaBase(undefined, Date.parse('2026-11-24T10:00:00Z')), Date.parse('2026-11-24T10:00:00Z'));
});

test('окно совпадает с базой: полчаса назад — неделя вперёд', () => {
  assert.equal(checkEta(new Date(now).toISOString(), now), 'ok');
  assert.equal(checkEta(new Date(now - ETA_PAST_MS).toISOString(), now), 'ok');
  assert.equal(checkEta(new Date(now - ETA_PAST_MS - 60_000).toISOString(), now), 'past');
  assert.equal(checkEta(new Date(now + ETA_FUTURE_MS).toISOString(), now), 'ok');
  assert.equal(checkEta(new Date(now + ETA_FUTURE_MS + 60_000).toISOString(), now), 'far');
  assert.equal(checkEta('', now), 'invalid');
  assert.equal(checkEta(null, now), 'invalid');
  assert.equal(checkEta('2026-13-45', now), 'invalid');
});

test('поле времени — по часам точки: Хельсинки UTC+2 зимой', () => {
  /* 10:00 UTC = 12:00 в Хельсинки; 14:30 — сегодня. */
  assert.equal(etaFromTime('14:30', 'Europe/Helsinki', now), '2026-11-24T12:30:00.000Z');
  /* Варшава UTC+1: те же 14:30 — на час позже по UTC. */
  assert.equal(etaFromTime('14:30', 'Europe/Warsaw', now), '2026-11-24T13:30:00.000Z');
});

test('время раньше окна — это уже завтра (после полуночи)', () => {
  const late = Date.parse('2026-11-24T21:10:00Z'); /* 23:10 в Хельсинки */
  assert.equal(etaFromTime('01:30', 'Europe/Helsinki', late), '2026-11-24T23:30:00.000Z');
  /* 22:50 — двадцать минут назад: окно ещё пускает, остаётся сегодня. */
  assert.equal(etaFromTime('22:50', 'Europe/Helsinki', late), '2026-11-24T20:50:00.000Z');
  /* 22:30 — сорок минут назад: завтра. */
  assert.equal(etaFromTime('22:30', 'Europe/Helsinki', late), '2026-11-25T20:30:00.000Z');
});

test('переход на летнее время: сутки вперёд считаются по местным часам', () => {
  /* 28.03.2026 23:00 в Хельсинки (UTC+2); 29.03 часы переводят на UTC+3. */
  const eve = Date.parse('2026-03-28T21:00:00Z');
  assert.equal(etaFromTime('08:00', 'Europe/Helsinki', eve), '2026-03-29T05:00:00.000Z');
});

test('кривое поле не превращается во время', () => {
  assert.equal(etaFromTime('', 'Europe/Helsinki', now), null);
  assert.equal(etaFromTime('25:00', 'Europe/Helsinki', now), null);
  assert.equal(etaFromTime('9:5', 'Europe/Helsinki', now), null);
});

test('значение поля из момента — по поясу точки', () => {
  assert.equal(wallTime('2026-11-24T12:30:00Z', 'Europe/Helsinki'), '14:30');
  assert.equal(wallTime('2026-11-24T23:30:00Z', 'Europe/Helsinki'), '01:30');
});
