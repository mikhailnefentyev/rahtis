/*
 * Догрузы: место машины в пути по слову водителя до следующей выгрузки
 * (решение владельца 24.11.2026). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyDriverReport, capToDriver, onTheWaySegment } from './compute.ts';

const TODAY = '2026-11-24';
const semi = { ldm: 13.6, kg: 24000, pallets: null };

const stop = (sequence, role, city, extra = {}) => ({
  id: `s-${city}-${sequence}`,
  sequence,
  role,
  city,
  country: 'FI',
  lat: 60.1,
  lon: 24.9,
  date: TODAY,
  time: null,
  weightKg: 3000,
  completed: false,
  doneAt: null,
  ...extra,
});

const order = (id, stops, extra = {}) => ({ id, ref: id.toUpperCase(), haulKind: 'SEMI', ldm: 6, stops, ...extra });

const report = (extra = {}) => ({
  id: 'r1',
  vehicleId: 'v1',
  orderId: 'a',
  freePallets: 12,
  capacityPallets: 34,
  sealed: false,
  stackable: false,
  photoPath: null,
  reportedAt: '2026-11-24T10:00:00Z',
  ...extra,
});

const driver = (extra = {}) => applyDriverReport({ ldm: 7.6, kg: 18000, pallets: null }, semi, report(extra));

/* Погрузка в Хельсинки пройдена, впереди выгрузка в Тампере и затем в Оулу. */
const started = () => [
  order('a', [
    stop(1, 'PICKUP', 'Helsinki', { completed: true, doneAt: '2026-11-24T08:00:00Z' }),
    stop(2, 'DELIVERY', 'Tampere', { date: '2026-11-25' }),
  ]),
  order('b', [
    stop(1, 'PICKUP', 'Vantaa', { completed: true, doneAt: '2026-11-24T09:00:00Z' }),
    stop(2, 'DELIVERY', 'Oulu', { date: '2026-11-26' }),
  ]),
];

test('в пути: от последней пройденной точки до ближайшей выгрузки', () => {
  const way = onTheWaySegment(started(), driver(), TODAY);
  assert.ok(way);
  assert.equal(way.from.city, 'Vantaa');
  assert.equal(way.to.city, 'Tampere');
  assert.equal(way.untilStopId, 's-Tampere-2');
  assert.equal(way.reportId, 'r1');
  assert.equal(way.availableFrom, TODAY);
  assert.equal(way.availableTo, '2026-11-25');
});

test('место — паллетоместа водителя в метрах и расчётный вес', () => {
  const way = onTheWaySegment(started(), driver({ freePallets: 12 }), TODAY);
  assert.deepEqual(way.free, { ldm: 4.8, kg: 18000, pallets: 12 });
});

test('отрезок не начался — не «в пути» (обычная публикация)', () => {
  const orders = [order('a', [stop(1, 'PICKUP', 'Helsinki'), stop(2, 'DELIVERY', 'Tampere')])];
  assert.equal(onTheWaySegment(orders, driver(), TODAY), null);
});

test('нет слова водителя, пломба или мест нет — нельзя', () => {
  assert.equal(onTheWaySegment(started(), null, TODAY), null);
  assert.equal(onTheWaySegment(started(), driver({ sealed: true, freePallets: 0 }), TODAY), null);
  assert.equal(onTheWaySegment(started(), driver({ freePallets: 0 }), TODAY), null);
});

test('мало места (меньше 1 ldm) — нельзя', () => {
  assert.equal(onTheWaySegment(started(), driver({ freePallets: 2 }), TODAY), null);
});

test('ближайшая точка — погрузка: место ещё уменьшится, не предлагаем', () => {
  const orders = [
    order('a', [
      stop(1, 'PICKUP', 'Helsinki', { completed: true, doneAt: '2026-11-24T08:00:00Z' }),
      stop(2, 'EXTRA_LOAD', 'Hämeenlinna', { time: '12:00' }),
      stop(3, 'DELIVERY', 'Tampere', { time: '15:00' }),
    ]),
  ];
  assert.equal(onTheWaySegment(orders, driver(), TODAY), null);
});

test('промежуточная выгрузка — граница отрезка', () => {
  const orders = [
    order('a', [
      stop(1, 'PICKUP', 'Helsinki', { completed: true, doneAt: '2026-11-24T08:00:00Z' }),
      stop(2, 'EXTRA_UNLOAD', 'Lahti', { time: '11:00' }),
      stop(3, 'DELIVERY', 'Kuopio', { time: '17:00' }),
    ]),
  ];
  const way = onTheWaySegment(orders, driver(), TODAY);
  assert.equal(way.from.city, 'Helsinki');
  assert.equal(way.to.city, 'Lahti');
});

test('после пройденной выгрузки — от неё до следующей', () => {
  const orders = [
    order('a', [
      stop(1, 'PICKUP', 'Helsinki', { completed: true, doneAt: '2026-11-24T06:00:00Z' }),
      stop(2, 'EXTRA_UNLOAD', 'Lahti', { completed: true, doneAt: '2026-11-24T09:30:00Z' }),
      stop(3, 'DELIVERY', 'Kuopio', { date: '2026-11-23' }),
    ]),
  ];
  const way = onTheWaySegment(orders, driver(), TODAY);
  assert.equal(way.from.city, 'Lahti');
  assert.equal(way.to.city, 'Kuopio');
  /* Выгрузка по плану вчера (машина опаздывает) — место до сегодня, а не в прошлом. */
  assert.equal(way.availableTo, TODAY);
});

test('точка без идентификатора (база до миграции) — нельзя', () => {
  const orders = started();
  orders[0].stops[1].id = undefined;
  assert.equal(onTheWaySegment(orders, driver(), TODAY), null);
});

test('в отрезке груз «целиком» (перецеп) — нельзя', () => {
  const orders = started();
  orders[1].haulKind = 'TRAILER_SWAP';
  assert.equal(onTheWaySegment(orders, driver(), TODAY), null);
});

test('все точки пройдены — выгрузки впереди нет', () => {
  const orders = [
    order('a', [
      stop(1, 'PICKUP', 'Helsinki', { completed: true, doneAt: '2026-11-24T06:00:00Z' }),
      stop(2, 'DELIVERY', 'Tampere', { completed: true, doneAt: '2026-11-24T09:00:00Z' }),
    ]),
  ];
  assert.equal(onTheWaySegment(orders, driver(), TODAY), null);
});

test('поправка диспетчера — только вниз от слова водителя', () => {
  const top = { ldm: 4.8, kg: 18000, pallets: 12 };
  assert.deepEqual(capToDriver({ ldm: 6, kg: 20000, pallets: 15 }, top), top);
  assert.deepEqual(capToDriver({ ldm: 3.2, kg: 5000, pallets: 8 }, top), { ldm: 3.2, kg: 5000, pallets: 8 });
  assert.deepEqual(capToDriver({ ldm: null, kg: null, pallets: null }, top), top);
});
