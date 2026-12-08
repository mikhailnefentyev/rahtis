/*
 * Числа из полей приложения водителя (аудит 08.12.2026, D6).
 * Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDriverNumber, parseDriverWhole } from './number.ts';

test('европейская запись: точка — тысячи, запятая — дробь', () => {
  assert.equal(parseDriverNumber('1.234,56'), 1234.56);
  assert.equal(parseDriverNumber('12,5'), 12.5);
  assert.equal(parseDriverNumber('1 234,56'), 1234.56);
  assert.equal(parseDriverNumber('1 234,56'), 1234.56);
});

test('английская запись: запятая — тысячи, точка — дробь', () => {
  assert.equal(parseDriverNumber('1,234.56'), 1234.56);
  assert.equal(parseDriverNumber('12.5'), 12.5);
  assert.equal(parseDriverNumber('1,234,567'), 1234567);
});

test('одна точка и три цифры — тысячи', () => {
  assert.equal(parseDriverNumber('5.000'), 5000);
  assert.equal(parseDriverNumber('245.300'), 245300);
  assert.equal(parseDriverNumber('1.234.567'), 1234567);
  assert.equal(parseDriverNumber('0.500'), 0.5);
});

test('простые числа и мусор', () => {
  assert.equal(parseDriverNumber('42'), 42);
  assert.equal(parseDriverNumber(' 42 '), 42);
  assert.equal(parseDriverNumber('12.'), 12);
  assert.equal(parseDriverNumber(''), null);
  assert.equal(parseDriverNumber('abc'), null);
  assert.equal(parseDriverNumber('1,2,3'), null);
  assert.equal(parseDriverNumber('1.2.3'), null);
  assert.equal(parseDriverNumber('1..2'), null);
  assert.equal(parseDriverNumber('1.234,5,6'), null);
});

test('целое: одометр', () => {
  assert.equal(parseDriverWhole('245.300'), 245300);
  assert.equal(parseDriverWhole('245 300'), 245300);
  assert.equal(parseDriverWhole('245300,4'), 245300);
  assert.equal(parseDriverWhole('x'), null);
});
