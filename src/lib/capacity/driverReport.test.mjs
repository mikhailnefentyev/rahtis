/*
 * Догрузы: слово водителя поверх расчёта (24.11.2026). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  activeReport,
  applyDriverReport,
  clampPallets,
  FALLBACK_PALLETS,
  palletPlaces,
  palletsToLdm,
  REPORT_TTL_MS,
  reportCap,
} from './compute.ts';

const NOW = Date.parse('2026-11-24T14:20:00Z');
const iso = (msBefore) => new Date(NOW - msBefore).toISOString();
const HOUR = 60 * 60_000;

const report = (extra = {}) => ({
  id: 'r1',
  vehicleId: 'v1',
  orderId: 'a',
  freePallets: 10,
  capacityPallets: 34,
  sealed: false,
  stackable: false,
  photoPath: null,
  reportedAt: iso(HOUR),
  ...extra,
});

const semi = { ldm: 13.6, kg: 24000, pallets: null };

test('паллетоместа и метры: 0,4 ldm на EUR-место', () => {
  assert.equal(palletPlaces(13.6), 34);
  assert.equal(palletPlaces(7.2), 18);
  assert.equal(palletPlaces(8.3), 20);
  assert.equal(palletPlaces(null), null);
  assert.equal(palletPlaces(0), null);
  assert.equal(palletPlaces(40), 66);
  assert.equal(palletsToLdm(10), 4);
  assert.equal(palletsToLdm(34), 13.6);
  assert.equal(palletsToLdm(-3), 0);
});

test('счётчик водителя: верх — вместимость, неизвестна — запасной предел', () => {
  assert.equal(reportCap(18), 18);
  assert.equal(reportCap(null), FALLBACK_PALLETS);
  assert.equal(reportCap(0), FALLBACK_PALLETS);
  assert.equal(clampPallets('7', 18), 7);
  assert.equal(clampPallets(40, 18), 18);
  assert.equal(clampPallets(-2, 18), 0);
  assert.equal(clampPallets('abc', 18), null);
  assert.equal(clampPallets('', 18), null);
});

test('слово водителя действует до следующей отметки погрузки или выгрузки', () => {
  const r = report();
  assert.equal(activeReport([r], 'v1', ['a', 'b'], [iso(2 * HOUR)], NOW)?.id, 'r1');
  /* Отметка после слова — место уже другое. */
  assert.equal(activeReport([r], 'v1', ['a'], [iso(30 * 60_000)], NOW), null);
  /* Незаполненные отметки не мешают. */
  assert.equal(activeReport([r], 'v1', ['a'], [null, undefined], NOW)?.id, 'r1');
});

test('слово водителя живёт не дольше 12 часов', () => {
  assert.equal(activeReport([report({ reportedAt: iso(REPORT_TTL_MS - 60_000) })], 'v1', ['a'], [], NOW)?.id, 'r1');
  assert.equal(activeReport([report({ reportedAt: iso(REPORT_TTL_MS) })], 'v1', ['a'], [], NOW), null);
  /* Из будущего (часы телефона) — не больше пяти минут. */
  assert.equal(activeReport([report({ reportedAt: iso(-10 * 60_000) })], 'v1', ['a'], [], NOW), null);
});

test('чужая машина или заказ вне отрезка — не берётся; из нескольких — последнее', () => {
  const older = report({ id: 'old', reportedAt: iso(3 * HOUR) });
  const newer = report({ id: 'new', reportedAt: iso(HOUR) });
  assert.equal(activeReport([older, newer], 'v1', ['a'], [], NOW)?.id, 'new');
  assert.equal(activeReport([newer], 'v2', ['a'], [], NOW), null);
  assert.equal(activeReport([newer], 'v1', ['z'], [], NOW), null);
});

test('сказано водителем: метры из мест, вес — расчётный', () => {
  const computed = { ldm: 6, kg: 9000, pallets: null };
  const space = applyDriverReport(computed, semi, report({ freePallets: 10 }));
  assert.deepEqual(space.free, { ldm: 4, kg: 9000, pallets: 10 });
  assert.deepEqual(space.computed, { ldm: 6, kg: 9000, pallets: 15 });
  assert.equal(space.differs, true);
});

test('небольшая разница — без предупреждения', () => {
  const space = applyDriverReport({ ldm: 6, kg: 9000, pallets: null }, semi, report({ freePallets: 14 }));
  assert.equal(space.free.ldm, 5.6);
  assert.equal(space.differs, false);
});

test('пломба — ноль во всём', () => {
  const space = applyDriverReport({ ldm: 6, kg: 9000, pallets: null }, semi, report({ sealed: true, freePallets: 0 }));
  assert.deepEqual(space.free, { ldm: 0, kg: 0, pallets: 0 });
  assert.equal(space.differs, false);
});

test('больше вместимости не бывает; неизвестна вместимость — по месту в базе', () => {
  const capped = applyDriverReport({ ldm: 2, kg: 1000, pallets: null }, { ldm: 7.2, kg: 9000, pallets: null }, report({ freePallets: 30 }));
  assert.equal(capped.free.pallets, 18);
  assert.equal(capped.free.ldm, 7.2);
  const unknown = applyDriverReport({ ldm: null, kg: null, pallets: null }, { ldm: null, kg: null, pallets: null }, report({ freePallets: 12, capacityPallets: 10 }));
  assert.equal(unknown.free.pallets, 10);
  assert.equal(unknown.differs, false);
});

test('нет слова — расчёт как был', () => {
  assert.equal(applyDriverReport({ ldm: 6, kg: 9000, pallets: null }, semi, null), null);
});

test('кузов делят только VAN, TRUCK, SEMI — как в расчёте и в базе', async () => {
  const { sharesSpace, HAUL_KINDS } = await import('../orders/haul.ts');
  const { GROUPAGE_HAULS } = await import('./compute.ts');
  for (const kind of HAUL_KINDS) assert.equal(sharesSpace(kind), GROUPAGE_HAULS.has(kind), kind);
});
