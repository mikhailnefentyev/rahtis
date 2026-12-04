import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildDetailsPatch, editableDetailFields, orderEditStage } from './orderEdit.ts';

/* Простой разборщик денег для тестов: «1 200,50» → 120050. */
const money = (value) => {
  const n = Number(value.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && value !== '' ? Math.round(n * 100) : null;
};
const form = (fields) => (key) => (key in fields ? fields[key] : null);

test('черновик и заказ на столе без перевозчика — правка полей', () => {
  assert.equal(orderEditStage({ status: 'DRAFT', assigned: false, pendingStops: 0 }), 'details');
  assert.equal(orderEditStage({ status: 'OPEN', assigned: false, pendingStops: 2 }), 'details');
});

test('отклики пришли — только точки', () => {
  assert.equal(orderEditStage({ status: 'REQUESTED', assigned: false, pendingStops: 2 }), 'offers');
});

test('перевозчик выбран — точки, пока есть непройденные', () => {
  assert.equal(orderEditStage({ status: 'AWAIT_DRIVER', assigned: true, pendingStops: 2 }), 'assigned');
  assert.equal(orderEditStage({ status: 'IN_PROGRESS', assigned: true, pendingStops: 1 }), 'assigned');
  assert.equal(orderEditStage({ status: 'IN_PROGRESS', assigned: true, pendingStops: 0 }), null);
});

test('закрытый и снятый не правятся', () => {
  assert.equal(orderEditStage({ status: 'DONE', assigned: true, pendingStops: 0 }), null);
  assert.equal(orderEditStage({ status: 'CANCELLED', assigned: false, pendingStops: 3 }), null);
});

test('поля формы — по единице и режиму цены', () => {
  assert.deepEqual(editableDetailFields({ haul_kind: 'TRAILER', pricing_mode: 'FIXED' }), { unit: true, ldm: false, price: 'FIXED' });
  assert.deepEqual(editableDetailFields({ haul_kind: 'SEMI', pricing_mode: 'PER_KM' }), { unit: false, ldm: true, price: 'PER_KM' });
  assert.deepEqual(editableDetailFields({ haul_kind: 'TIPPER', pricing_mode: 'FIXED' }), { unit: false, ldm: false, price: null });
});

test('патч берёт только присланные поля', () => {
  const result = buildDetailsPatch(form({ shipper_ref: ' PO-17 ', comment: '' }), money);
  assert.deepEqual(result, { patch: { shipper_ref: 'PO-17', comment: '' } });
});

test('номер единицы без пробелов и заглавными; кривой — отказ', () => {
  assert.deepEqual(buildDetailsPatch(form({ trailer_plate: 'gd 9e2e9' }), money), { patch: { trailer_plate: 'GD9E2E9' } });
  assert.deepEqual(buildDetailsPatch(form({ trailer_plate: 'A_1' }), money), { error: 'plate' });
});

test('метры с запятой; ноль и больше 20 — отказ', () => {
  assert.deepEqual(buildDetailsPatch(form({ ldm: '2,4' }), money), { patch: { ldm: '2.4' } });
  assert.deepEqual(buildDetailsPatch(form({ ldm: '0' }), money), { error: 'ldm' });
  assert.deepEqual(buildDetailsPatch(form({ ldm: '21' }), money), { error: 'ldm' });
  assert.deepEqual(buildDetailsPatch(form({ ldm: '' }), money), { error: 'ldm' });
});

test('цена и ставка за км — в центах, больше нуля', () => {
  assert.deepEqual(buildDetailsPatch(form({ rate: '1 200,50' }), money), { patch: { rate_cents: 120050 } });
  assert.deepEqual(buildDetailsPatch(form({ rate_per_km: '1,80' }), money), { patch: { rate_per_km_cents: 180 } });
  assert.deepEqual(buildDetailsPatch(form({ rate: '0' }), money), { error: 'positive' });
  /* Ставка в форинтах — сотни за км (предел 100 000, 20261213100200_huf_limits). */
  assert.deepEqual(buildDetailsPatch(form({ rate_per_km: '2000' }), money), { patch: { rate_per_km_cents: 200000 } });
  assert.deepEqual(buildDetailsPatch(form({ rate_per_km: '100001' }), money), { error: 'positive' });
});
