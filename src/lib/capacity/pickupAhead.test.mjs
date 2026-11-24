/*
 * Погрузка догруза впереди машины и не в стороне от пути — зеркало
 * app.capacity_pickup_ahead (20261205160000). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kmBetween, pickupAhead } from './compute.ts';

const turku = { lat: 60.5, lon: 22.3 };
const helsinki = { lat: 60.2, lon: 24.9 };
const salo = { lat: 60.4, lon: 23.1 };
const lahti = { lat: 61.0, lon: 25.7 };
const tampere = { lat: 61.5, lon: 23.8 };

test('kmBetween: Турку — Хельсинки около 150 км', () => {
  const km = kmBetween(turku, helsinki);
  assert.ok(km > 140 && km < 160, String(km));
  assert.equal(kmBetween(turku, turku), 0);
});

test('погрузка по пути — да', () => {
  assert.equal(pickupAhead(turku, salo, helsinki), true);
});

test('погрузка в конце отрезка — да', () => {
  assert.equal(pickupAhead(turku, helsinki, helsinki), true);
});

test('погрузка позади машины — нет', () => {
  assert.equal(pickupAhead(salo, turku, helsinki), false);
});

test('погрузка далеко в стороне, хоть и ближе к концу, — нет', () => {
  /* До Хельсинки от Лахти ближе, чем от Турку, но крюк ≈ 290 км против 225. */
  assert.ok(kmBetween(lahti, helsinki) < kmBetween(turku, helsinki));
  assert.equal(pickupAhead(turku, lahti, helsinki), false);
  assert.equal(pickupAhead(turku, tampere, helsinki), false);
});

test('короткий отрезок: заезд в соседний район в пределах 30 км — да', () => {
  const vantaa = { lat: 60.3, lon: 25.0 };
  const espoo = { lat: 60.2, lon: 24.7 };
  assert.equal(pickupAhead(vantaa, espoo, helsinki), true);
});

test('погрузка округляется до сетки 0,1°', () => {
  assert.equal(pickupAhead(turku, { lat: 60.44, lon: 23.12 }, helsinki), true);
});

test('нет координат — нельзя', () => {
  assert.equal(pickupAhead(turku, { lat: null, lon: null }, helsinki), false);
  assert.equal(pickupAhead({ lat: null, lon: 22.3 }, salo, helsinki), false);
  assert.equal(pickupAhead(turku, salo, { lat: 60.2, lon: null }), false);
});
