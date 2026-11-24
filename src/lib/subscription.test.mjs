/*
 * Абонемент с 3.11.2026: первая машина бесплатно, каждая следующая 14,90 €;
 * год вперёд −10 % (тот же расчёт — app.subscription_ladder_cents). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { annualPlanCents, billedVehicles, subscriptionLadderCents } from './config.ts';

test('первая машина бесплатно, следующие по 14,90 €', () => {
  assert.equal(subscriptionLadderCents(0), 0);
  assert.equal(subscriptionLadderCents(1), 0);
  assert.equal(subscriptionLadderCents(2), 1490);
  assert.equal(subscriptionLadderCents(3), 2980);
  assert.equal(subscriptionLadderCents(10), 13410);
  assert.equal(subscriptionLadderCents(100), 147510);
  assert.equal(billedVehicles(1), 0);
  assert.equal(billedVehicles(5), 4);
});

test('со второй машины каждая следующая добавляет к сумме', () => {
  for (let n = 1; n < 200; n += 1) assert.ok(subscriptionLadderCents(n + 1) > subscriptionLadderCents(n), String(n));
});

test('год вперёд: 12 месяцев минус 10 %', () => {
  assert.equal(annualPlanCents(1), 0);
  assert.equal(annualPlanCents(3), 32184);
  assert.equal(annualPlanCents(10), 144828);
});

/* 6.11.2026: подряда нет; переведённым с подряда подписка начисляется с 1.1.2027. */
import { annualPlanStart, subscriptionMonthCharged } from './config.ts';

test('переведённым с подряда — сбор с января 2027', () => {
  assert.equal(subscriptionMonthCharged('2026-11-01', '2027-01-01'), false);
  assert.equal(subscriptionMonthCharged('2026-12-01', '2027-01-01'), false);
  assert.equal(subscriptionMonthCharged('2027-01-01', '2027-01-01'), true);
  assert.equal(subscriptionMonthCharged('2027-02-01', '2027-01-01'), true);
});

test('новым перевозчикам — по общему правилу', () => {
  assert.equal(subscriptionMonthCharged('2026-11-01', null), true);
  assert.equal(subscriptionMonthCharged('2026-11-01', undefined), true);
});

test('год вперёд не раньше начала начислений', () => {
  assert.equal(annualPlanStart('2026-12-01', '2027-01-01'), '2027-01-01');
  assert.equal(annualPlanStart('2027-03-01', '2027-01-01'), '2027-03-01');
  assert.equal(annualPlanStart('2026-12-01', null), '2026-12-01');
});

/*
 * 24.11.2026: платная машина — любая, использованная в RAHTIS за месяц.
 * Список источников в config.ts и функция app.vehicles_in_use не должны
 * разойтись: каждая таблица из списка есть в SQL, и наоборот.
 */
import { readFileSync } from 'node:fs';
import { VEHICLE_USE_SOURCES } from './config.ts';

test('машина в использовании: список источников совпадает с SQL', () => {
  const sql = readFileSync(new URL('../../supabase/migrations/20261205110000_billing_vehicle_use.sql', import.meta.url), 'utf8');
  const body = sql.slice(sql.indexOf('create or replace function app.vehicles_in_use'), sql.indexOf('revoke all on function app.vehicles_in_use'));
  const tables = new Set([...body.matchAll(/from public\.(\w+)/g)].map((m) => m[1]).filter((t) => t !== 'vehicles'));
  assert.deepEqual([...tables].sort(), [...VEHICLE_USE_SOURCES].sort());
});

test('сбор за месяц считает машины через app.vehicles_in_use, а не только рейсы', () => {
  const sql = readFileSync(new URL('../../supabase/migrations/20261205110000_billing_vehicle_use.sql', import.meta.url), 'utf8');
  const fee = sql.slice(sql.indexOf('create or replace function public.issue_monthly_subscriptions'));
  assert.match(fee, /app\.vehicles_in_use\(v_month, v_end\)/);
  assert.doesNotMatch(fee, /o\.status = 'DONE'/);
  /* Остальное как было: первая бесплатна, лестница, год, тестовые, SUBSCRIBER, бесплатный период, начало начислений. */
  for (const piece of ['greatest(least(a.vehicles', 'app.subscription_ladder_cents', 'carrier_annual_plans', 'not c.is_test', "c.partnership = 'SUBSCRIBER'", 'app.free_until', 'subscription_fees_from', '2550']) {
    assert.ok(fee.includes(piece), piece);
  }
});
