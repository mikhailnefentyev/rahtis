/*
 * «Paljonko tilaa jäi?» — только пока у машины впереди погрузка или
 * выгрузка (сквозной прогон 24.11.2026). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { askSpaceAfter, spaceStopsLeft } from './spaceStops.ts';

const stop = (id, sequence, role, done = false) => ({ id, sequence, role, completed_at: done ? '2026-11-24T10:00:00Z' : null });
const trip = (id, stops, extra = {}) => ({ id, status: 'IN_PROGRESS', haul_kind: 'VAN', plate: 'ABC-123', stops, ...extra });

test('последняя выгрузка единственного рейса — не спрашивать, кнопки нет после неё', () => {
  const a = trip('a', [stop('p', 0, 'PICKUP', true), stop('d', 1, 'DELIVERY')]);
  assert.equal(askSpaceAfter(a, [a], a.stops[1]), false);
  assert.equal(spaceStopsLeft(a, [a]), true);
  const done = trip('a', [stop('p', 0, 'PICKUP', true), stop('d', 1, 'DELIVERY', true)]);
  assert.equal(spaceStopsLeft(done, [done]), false);
});

test('после погрузки впереди выгрузка — спрашивать', () => {
  const a = trip('a', [stop('p', 0, 'PICKUP'), stop('d', 1, 'DELIVERY')]);
  assert.equal(askSpaceAfter(a, [a], a.stops[0]), true);
});

test('без связи прежние точки ещё открыты на сервере — считаются только дальнейшие', () => {
  const a = trip('a', [stop('p', 0, 'PICKUP'), stop('x', 1, 'EXTRA_UNLOAD'), stop('d', 2, 'DELIVERY')]);
  assert.equal(askSpaceAfter(a, [a], a.stops[2]), false);
  assert.equal(askSpaceAfter(a, [a], a.stops[1]), true);
});

test('у той же машины идёт другой рейс с погрузкой — спрашивать и после последней выгрузки', () => {
  const a = trip('a', [stop('p', 0, 'PICKUP', true), stop('d', 1, 'DELIVERY')]);
  const b = trip('b', [stop('bp', 0, 'PICKUP'), stop('bd', 1, 'DELIVERY')]);
  assert.equal(askSpaceAfter(a, [a, b], a.stops[1]), true);
  const done = trip('a', [stop('p', 0, 'PICKUP', true), stop('d', 1, 'DELIVERY', true)]);
  assert.equal(spaceStopsLeft(done, [done, b]), true);
});

test('рейс другой машины, не начатый или перецеп не в счёт', () => {
  const a = trip('a', [stop('p', 0, 'PICKUP', true), stop('d', 1, 'DELIVERY')]);
  const other = trip('b', [stop('bp', 0, 'PICKUP')], { plate: 'XYZ-9' });
  const waiting = trip('c', [stop('cp', 0, 'PICKUP')], { status: 'ASSIGNED' });
  const unit = trip('e', [stop('ep', 0, 'PICKUP')], { haul_kind: 'TRAILER' });
  assert.equal(askSpaceAfter(a, [a, other, waiting, unit], a.stops[1]), false);
});

test('точка без смены места и рейс без деления кузова — не спрашивать', () => {
  const a = trip('a', [stop('p', 0, 'PICKUP'), stop('r', 1, 'TRAILER_RETURN'), stop('d', 2, 'DELIVERY')]);
  assert.equal(askSpaceAfter(a, [a], a.stops[1]), false);
  const tipper = trip('t', [stop('p', 0, 'PICKUP'), stop('d', 1, 'DELIVERY')], { haul_kind: 'TIPPER' });
  assert.equal(askSpaceAfter(tipper, [tipper], tipper.stops[0]), false);
  assert.equal(spaceStopsLeft(tipper, [tipper]), false);
});

test('без госномера — только сам рейс', () => {
  const a = trip('a', [stop('p', 0, 'PICKUP', true), stop('d', 1, 'DELIVERY')], { plate: null });
  const b = trip('b', [stop('bp', 0, 'PICKUP')], { plate: null });
  assert.equal(askSpaceAfter(a, [a, b], a.stops[1]), false);
});
