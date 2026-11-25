/*
 * Письмо-сводка о новых заказах стола и круг получателей (решение
 * владельца 25.11.2026). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DIGEST_INTERVAL_MS,
  canSendDigest,
  digestPlan,
  isBoardRecipient,
  newRecipients,
  place,
  routeText,
  unitText,
} from './newOrderDigest.ts';

const card = (id, ref, pickup_date, extra = {}) => ({
  id,
  ref,
  haul_kind: 'TRAILER',
  container_feet: null,
  ldm: null,
  cargo_weight_kg: null,
  trailer: null,
  required_body: null,
  distance_km: null,
  rate_cents: null,
  currency: 'EUR',
  pickup_city: 'Tampere',
  pickup_country: 'FI',
  pickup_date,
  pickup_time: null,
  end_city: 'Tallinn',
  end_country: 'EE',
  ...extra,
});

const order = (extra = {}) => ({
  status: 'OPEN',
  shipperCompanyId: 'shipper',
  offers: [],
  deadlinePassed: false,
  groupOpen: false,
  groupCompanyIds: [],
  isTest: false,
  haulKind: 'TRAILER',
  ...extra,
});

const carrier = (id, extra = {}) => ({
  id,
  kind: 'CARRIER',
  status: 'ACTIVE',
  frozen: false,
  clientOf: null,
  isTest: false,
  dispatchable: true,
  hauls: ['TRAILER', 'VAN'],
  ...extra,
});

test('место: город и страна, без страны — город, без города — прочерк', () => {
  assert.equal(place('Tampere', 'fi'), 'Tampere (FI)');
  assert.equal(place('Tampere', null), 'Tampere');
  assert.equal(place(null, 'FI'), '— (FI)');
});

test('маршрут со странами; без конца — город забора', () => {
  assert.equal(routeText(card('a', 'RS-1', null)), 'Tampere (FI) → Tallinn (EE)');
  assert.equal(routeText(card('a', 'RS-1', null, { end_city: null, end_country: null })), 'Tampere (FI) → Tampere (FI)');
});

test('единица: контейнер, полуприцеп, экспресс с кузовом, метрами и весом', () => {
  const labels = { haulKind: { CONTAINER: 'Kontti', TRAILER: 'Perävaunu', VAN: 'Pakettiauto' }, bodies: { CURTAIN: 'Kapelli' } };
  assert.equal(unitText(card('a', 'r', null, { haul_kind: 'CONTAINER', container_feet: 40 }), labels), 'Kontti 40 ft');
  assert.equal(unitText(card('a', 'r', null, { trailer: 'ABC-123' }), labels), 'ABC-123');
  assert.equal(unitText(card('a', 'r', null), labels), 'Perävaunu');
  assert.equal(
    unitText(card('a', 'r', null, { haul_kind: 'VAN', required_body: 'CURTAIN', ldm: '1.2', cargo_weight_kg: 800 }), labels),
    'Pakettiauto · Kapelli · 1,2 ldm · 800 kg',
  );
});

test('сводка: без повторов, по дате забора, без даты в конце, лишнее — числом', () => {
  const plan = digestPlan(
    [
      card('c', 'RS-3', null),
      card('b', 'RS-2', '2026-11-27'),
      card('a', 'RS-1', '2026-11-26'),
      card('b', 'RS-2', '2026-11-27'),
      card('d', 'RS-0', '2026-11-27'),
    ],
    3,
  );
  assert.deepEqual(plan.shown.map((c) => c.ref), ['RS-1', 'RS-0', 'RS-2']);
  assert.equal(plan.more, 1);
});

test('не чаще раза в час: первое — сразу, следующее — через час', () => {
  const now = new Date('2026-11-25T12:00:00Z');
  assert.equal(canSendDigest(null, now), true);
  assert.equal(canSendDigest(new Date(now.getTime() - DIGEST_INTERVAL_MS + 1000), now), false);
  assert.equal(canSendDigest(new Date(now.getTime() - DIGEST_INTERVAL_MS), now), true);
});

test('получатель — тот, кто видит заказ на столе', () => {
  assert.equal(isBoardRecipient(order(), carrier('c1')), true);
  assert.equal(isBoardRecipient(order(), carrier('c1', { status: 'PENDING' })), false);
  assert.equal(isBoardRecipient(order(), carrier('c1', { frozen: true })), false);
  assert.equal(isBoardRecipient(order(), carrier('c1', { dispatchable: false })), false);
  assert.equal(isBoardRecipient(order(), carrier('c1', { kind: 'SHIPPER' })), false);
  assert.equal(isBoardRecipient(order({ haulKind: 'CONTAINER' }), carrier('c1')), false);
});

test('тестовый мир и настоящий друг другу не пишут', () => {
  assert.equal(isBoardRecipient(order({ isTest: true }), carrier('c1')), false);
  assert.equal(isBoardRecipient(order(), carrier('c1', { isTest: true })), false);
  assert.equal(isBoardRecipient(order({ isTest: true }), carrier('c1', { isTest: true })), true);
});

test('не пишем заказчику, откликнувшимся и когда мест нет', () => {
  assert.equal(isBoardRecipient(order({ shipperCompanyId: 'c1' }), carrier('c1')), false);
  assert.equal(isBoardRecipient(order({ status: 'REQUESTED', offers: ['c1'] }), carrier('c1')), false);
  assert.equal(isBoardRecipient(order({ status: 'REQUESTED', offers: ['x'] }), carrier('c1')), true);
  assert.equal(isBoardRecipient(order({ status: 'REQUESTED', offers: ['x', 'y', 'z'] }), carrier('c1')), false);
  assert.equal(isBoardRecipient(order({ status: 'REQUESTED', offers: ['x'], deadlinePassed: true }), carrier('c1')), false);
});

test('запрос цены: мест 10 — с тремя откликами заказ ещё на столе', () => {
  const three = ['x', 'y', 'z'];
  const ten = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
  assert.equal(isBoardRecipient(order({ status: 'REQUESTED', offers: three, pricingMode: 'QUOTE' }), carrier('c1')), true);
  assert.equal(isBoardRecipient(order({ status: 'REQUESTED', offers: ten, pricingMode: 'QUOTE' }), carrier('c1')), false);
});

test('прямые и свои заказы на стол не выходят — рассылки нет', () => {
  assert.equal(isBoardRecipient(order({ status: 'AWAIT_DRIVER' }), carrier('c1')), false);
  assert.equal(isBoardRecipient(order({ status: 'DRAFT' }), carrier('c1')), false);
});

test('окно группы: сначала группа, после окна — остальные, без повторов', () => {
  const carriers = [carrier('g1'), carrier('g2'), carrier('c3'), carrier('c4', { hauls: ['VAN'] })];
  const during = order({ groupOpen: true, groupCompanyIds: ['g1', 'g2'] });
  const first = newRecipients(during, carriers, []);
  assert.deepEqual(first, ['g1', 'g2']);

  const after = order({ groupOpen: false, groupCompanyIds: ['g1', 'g2'] });
  assert.deepEqual(newRecipients(after, carriers, first), ['c3']);
  assert.deepEqual(newRecipients(after, carriers, ['g1', 'g2', 'c3']), []);
});
