/*
 * Справочник километровых сборов BE и NL (25.11.2026). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eurPerKm, tollRate } from './tolls.ts';

test('NL: тягач > 32 т Euro VI — 0,201 €/км в июле, 0,156 €/км со скидкой с 1.9.2026', () => {
  assert.equal(tollRate({ country: 'NL', on: '2026-07-15', massKg: 40_000, euro: 6 })?.milliEurPerKm, 201);
  const sep = tollRate({ country: 'NL', on: '2026-09-01', massKg: 40_000, euro: 6 });
  assert.equal(eurPerKm(sep), 0.156);
  assert.equal(sep.validTo, '2026-12-31');
});

test('NL: класс CO₂ важнее класса Euro; 12–18 т Euro V', () => {
  assert.equal(tollRate({ country: 'NL', on: '2026-10-01', massKg: 26_000, euro: 6, co2Class: 4 })?.milliEurPerKm, 78);
  assert.equal(tollRate({ country: 'NL', on: '2026-08-01', massKg: 18_000, euro: 5 })?.milliEurPerKm, 186);
});

test('NL: до 1.7.2026 и с 2027 (ставки не утверждены) — нет ставки; до 3,5 т — нет сбора', () => {
  assert.equal(tollRate({ country: 'NL', on: '2026-06-30', massKg: 40_000, euro: 6 }), null);
  assert.equal(tollRate({ country: 'NL', on: '2027-01-01', massKg: 40_000, euro: 6 }), null);
  assert.equal(tollRate({ country: 'NL', on: '2026-10-01', massKg: 3_500, euro: 6 }), null);
});

test('BE: Viapass с 1.7.2026 по регионам; Фландрия > 32 т Euro VI CO₂ 3 — 0,277', () => {
  assert.equal(tollRate({ country: 'BE', on: '2026-11-25', massKg: 40_000, euro: 6, region: 'VL' })?.milliEurPerKm, 285);
  assert.equal(tollRate({ country: 'BE', on: '2026-11-25', massKg: 40_000, euro: 6, region: 'WAL' })?.milliEurPerKm, 205);
  assert.equal(tollRate({ country: 'BE', on: '2026-11-25', massKg: 26_000, euro: 5, region: 'BXL' })?.milliEurPerKm, 179);
  assert.equal(tollRate({ country: 'BE', on: '2026-11-25', massKg: 40_000, euro: 6, region: 'VL', co2Class: 3 })?.milliEurPerKm, 277);
  assert.equal(tollRate({ country: 'BE', on: '2026-11-25', massKg: 40_000, euro: 6 })?.validTo, null);
});

test('BE: 3,5–12 т и даты до 1.7.2026 не прочитаны — null', () => {
  assert.equal(tollRate({ country: 'BE', on: '2026-11-25', massKg: 11_000, euro: 6 }), null);
  assert.equal(tollRate({ country: 'BE', on: '2026-06-01', massKg: 40_000, euro: 6 }), null);
});

/* Австрия и Люксембург (26.11.2026). */
test('AT: GO-Maut 2026 — 4+ оси Euro VI 0,5724 €/км, 2 оси 0,2774; CO₂ 2–4 не прочитаны; 2027 — нет ставки', async () => {
  const { eurovignetteCents } = await import('./tolls.ts');
  assert.equal(eurPerKm(tollRate({ country: 'AT', on: '2026-11-26', massKg: 40_000, euro: 6 })), 0.5724);
  assert.equal(eurPerKm(tollRate({ country: 'AT', on: '2026-11-26', massKg: 18_000, euro: 6, axles: 2 })), 0.2774);
  assert.equal(eurPerKm(tollRate({ country: 'AT', on: '2026-11-26', massKg: 40_000, euro: 5, axles: 5 })), 0.6024);
  assert.equal(eurPerKm(tollRate({ country: 'AT', on: '2026-11-26', massKg: 40_000, euro: 6, co2Class: 5 })), 0.1189);
  assert.equal(tollRate({ country: 'AT', on: '2026-11-26', massKg: 40_000, euro: 6, co2Class: 3 }), null);
  assert.equal(tollRate({ country: 'AT', on: '2027-01-01', massKg: 40_000, euro: 6 }), null);
  /* LU: Eurovignette — 13 € в день и 1 274 € в год для 4+ осей Euro VI; легче 12 т — не нужна. */
  assert.equal(eurovignetteCents({ on: '2026-11-26', massKg: 40_000, axles: 5, euro: 6, period: 'DAY' }), 1300);
  assert.equal(eurovignetteCents({ on: '2026-11-26', massKg: 40_000, axles: 5, euro: 6, period: 'YEAR' }), 127_400);
  assert.equal(eurovignetteCents({ on: '2026-11-26', massKg: 18_000, axles: 2, euro: 6, co2Class: 3, period: 'DAY' }), 600);
  assert.equal(eurovignetteCents({ on: '2026-11-26', massKg: 11_000, axles: 2, euro: 6, period: 'DAY' }), null);
  assert.equal(eurovignetteCents({ on: '2027-04-01', massKg: 40_000, axles: 5, euro: 6, period: 'DAY' }), null);
});

test('CZ: mýtné NV 327/2025 — 5 осей Euro VI: dálnice 5,9644, I. třída 3,6509 Kč/км; легче 12 т — нет', async () => {
  const { czTollKcPerKm } = await import('./tolls.ts');
  const q = { on: '2026-12-03', massKg: 40_000, euro: 6, axles: 5 };
  assert.equal(czTollKcPerKm({ ...q, road: 'D' }).kcPerKm, 5.9644);
  assert.equal(czTollKcPerKm({ ...q, road: 'I' }).kcPerKm, 3.6509);
  assert.equal(czTollKcPerKm({ ...q, road: 'D', co2Class: 5 }).kcPerKm, 4.7262);
  assert.equal(czTollKcPerKm({ ...q, road: 'D', axles: 2, euro: 4 }).kcPerKm, 3.5346);
  assert.equal(czTollKcPerKm({ ...q, road: 'D', massKg: 11_000 }), null);
  assert.equal(czTollKcPerKm({ ...q, road: 'D', on: '2027-07-01' }), null);
});
