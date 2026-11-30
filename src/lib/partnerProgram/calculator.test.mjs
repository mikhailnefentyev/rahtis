import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculate, CALCULATOR_DEFAULTS } from './calculator.ts';

const base = { ...CALCULATOR_DEFAULTS, churnPct: 0, subVehicles: 0 };

test('100 машин в месяц без оттока, без бонуса (решение 30.11.2026)', () => {
  const r = calculate({ ...base, vehicles: 100 });
  const [y1, y2] = r.years;
  assert.equal(CALCULATOR_DEFAULTS.bonusCents, 0);
  assert.equal(y1.revenue, 11622000); // 116 220 €
  assert.equal(y1.commission, 2905500); // 29 055 €
  assert.equal(y1.bonus, 0);
  assert.equal(y1.partner, 2905500);
  assert.equal(y1.us, 8716500); // 87 165 €
  assert.equal(y2.revenue, 21456000); // 214 560 €
  assert.equal(y2.partner, 2458500); // 24 585 €
  assert.equal(y2.us, 18997500); // 189 975 €
  assert.equal(r.lastMonth.vehicles, 1200);
  assert.equal(r.lastMonth.partner, 447000);
  assert.equal(r.recoupMonth, 3);
});

test('50 машин в месяц с оттоком 3 %: первый год', () => {
  const r = calculate({ ...base, vehicles: 50, churnPct: 3 });
  assert.equal(Math.round(r.years[0].revenue / 100), 52172);
  assert.equal(Math.round(r.years[0].partner / 100), 13043);
  assert.equal(r.recoupMonth, 4);
});

test('бонус за машину в модели остаётся, если его задать', () => {
  const r = calculate({ ...base, vehicles: 100, bonusCents: 1500 });
  assert.equal(r.years[0].bonus, 1650000); // 16 500 €
  assert.equal(r.years[0].partner, 2905500 + 1650000);
});

test('доля 5 % с подагентов: сверху, комиссия подагентов — расход', () => {
  const r = calculate({ ...base, vehicles: 0, subVehicles: 100, advanceCents: 0 });
  const [y1] = r.years;
  assert.equal(y1.override, Math.round(11622000 * 0.05));
  assert.equal(y1.subCommission, Math.round(11622000 * 0.25));
  assert.equal(y1.partner, y1.override);
  assert.equal(y1.us, y1.revenue - y1.override - y1.subCommission);
});

test('аванс без работы — потеря Aivomaa, не больше выданного', () => {
  const r = calculate({ ...base, vehicles: 0 });
  assert.equal(r.recoupMonth, null);
  assert.equal(r.advanceLoss, 150000);
  assert.equal(r.years[0].partner, 150000);
  assert.equal(r.years[0].us, -150000);
});
