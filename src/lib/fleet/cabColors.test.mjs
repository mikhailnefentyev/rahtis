/*
 * Палитра цвета кабины (24.11.2026). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAB_COLORS, cabColorFromForm, cabColorOverlay, isCabColor } from './cabColors.ts';

test('перламутр первый, значения и цвета без повторов', () => {
  assert.equal(CAB_COLORS[0].id, 'PEARL');
  assert.equal(new Set(CAB_COLORS.map((c) => c.id)).size, CAB_COLORS.length);
  for (const c of CAB_COLORS) assert.match(c.hex, /^#[0-9A-F]{6}$/);
});

test('значение из формы: пусто и перламутр — NULL, чужое — undefined', () => {
  assert.equal(cabColorFromForm(''), null);
  assert.equal(cabColorFromForm(null), null);
  assert.equal(cabColorFromForm('PEARL'), null);
  assert.equal(cabColorFromForm('RED'), 'RED');
  assert.equal(cabColorFromForm(' DARK_BLUE '), 'DARK_BLUE');
  assert.equal(cabColorFromForm('red'), undefined);
  assert.equal(cabColorFromForm('#ff0000'), undefined);
  assert.equal(cabColorFromForm("RED'; drop table vehicles"), undefined);
  assert.equal(isCabColor('ORANGE'), true);
  assert.equal(isCabColor('PINK'), false);
});

test('слой поверх снимка: перламутр и неизвестное — без слоя', () => {
  assert.equal(cabColorOverlay(null), null);
  assert.equal(cabColorOverlay('PEARL'), null);
  assert.equal(cabColorOverlay('PINK'), null);
  assert.equal(cabColorOverlay('RED'), '#C8202E');
});

test('ограничение базы перечисляет ту же палитру без перламутра', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20261205100000_vehicle_cab_color.sql', import.meta.url), 'utf8');
  const list = sql.match(/cab_color in \(([^)]*)\)/);
  assert.ok(list, 'check constraint');
  const values = [...list[1].matchAll(/'([A-Z_]+)'/g)].map((m) => m[1]).sort();
  assert.deepEqual(values, CAB_COLORS.map((c) => c.id).filter((id) => id !== 'PEARL').sort());
});
