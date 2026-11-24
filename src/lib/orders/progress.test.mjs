/*
 * Этап рейса и вес оценки прибытия. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isManualEta, tripProgress, tripStageKey } from './progress.ts';

const done = '2026-11-24T10:00:00Z';
const stop = (sequence, role, completed = true) => ({
  sequence,
  role,
  city: 'Turku',
  completed_at: completed ? done : null,
});

test('рейс с возвратом прицепа кончается «Сдал прицеп»', () => {
  const p = tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY'), stop(3, 'TRAILER_RETURN')]);
  assert.equal(tripStageKey(p), 'handedOver');
});

test('фургон и грузовик без прицепа кончаются нейтрально', () => {
  const p = tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY')]);
  assert.equal(tripStageKey(p), 'finished');
});

test('ONE_WAY с прицепом без возврата тоже не «сдал прицеп»', () => {
  const p = tripProgress([stop(1, 'PICKUP'), stop(2, 'EXTRA_UNLOAD'), stop(3, 'DELIVERY')]);
  assert.equal(tripStageKey(p), 'finished');
});

test('порядок точек берётся по sequence, а не по массиву', () => {
  const p = tripProgress([stop(3, 'TRAILER_RETURN'), stop(1, 'PICKUP'), stop(2, 'DELIVERY')]);
  assert.equal(tripStageKey(p), 'handedOver');
});

test('незаконченный рейс — прежние этапы', () => {
  assert.equal(tripStageKey(tripProgress([stop(1, 'PICKUP', false), stop(2, 'DELIVERY', false)])), 'accepted');
  assert.equal(tripStageKey(tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY', false)]), 'TRAILER'), 'trailerPicked');
  assert.equal(
    tripStageKey(tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY'), stop(3, 'TRAILER_RETURN', false)])),
    'unloaded',
  );
});

test('«Забрал прицеп» — у прицепа, «Забрал контейнер» — у контейнера', () => {
  const p = tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY', false)]);
  assert.equal(tripStageKey(p, 'TRAILER'), 'trailerPicked');
  assert.equal(tripStageKey(p, 'CONTAINER'), 'containerPicked');
});

test('контейнер сдаётся своими словами, прицеп — прежними', () => {
  const full = tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY'), stop(3, 'TRAILER_RETURN')]);
  assert.equal(tripStageKey(full, 'CONTAINER'), 'containerReturned');
  assert.equal(tripStageKey(full, 'TRAILER'), 'handedOver');
  assert.equal(tripStageKey(full), 'handedOver');
  const oneWay = tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY')]);
  assert.equal(tripStageKey(oneWay, 'CONTAINER'), 'finished');
});

test('фургон, грузовик, свой полуприцеп и самосвал после забора — «Загружен»', () => {
  const p = tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY', false)]);
  for (const kind of ['VAN', 'TRUCK', 'SEMI', 'TIPPER']) assert.equal(tripStageKey(p, kind), 'loaded', kind);
});

test('вид заказа не передан — нейтрально, без прицепа', () => {
  const p = tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY', false)]);
  assert.equal(tripStageKey(p), 'loaded');
  assert.equal(tripStageKey(p, null), 'loaded');
});

test('вид заказа не меняет прочие этапы и конец рейса', () => {
  assert.equal(tripStageKey(tripProgress([stop(1, 'PICKUP', false)]), 'VAN'), 'accepted');
  assert.equal(tripStageKey(tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY')]), 'TRAILER'), 'finished');
  assert.equal(tripStageKey(tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY')]), 'VAN'), 'finished');
  assert.equal(
    tripStageKey(tripProgress([stop(1, 'PICKUP'), stop(2, 'DELIVERY'), stop(3, 'TRAILER_RETURN')]), 'TRAILER'),
    'handedOver',
  );
  assert.equal(
    tripStageKey(tripProgress([stop(1, 'PICKUP'), stop(2, 'EXTRA_LOAD'), stop(3, 'DELIVERY', false)]), 'TRAILER'),
    'loaded',
  );
});

test('ручная оценка — перевозчика и водителя', () => {
  assert.equal(isManualEta('CARRIER'), true);
  assert.equal(isManualEta('DRIVER'), true);
  assert.equal(isManualEta('TRAFFIC'), false);
  assert.equal(isManualEta('ROUTE'), false);
  assert.equal(isManualEta(null), false);
  assert.equal(isManualEta(undefined), false);
});
