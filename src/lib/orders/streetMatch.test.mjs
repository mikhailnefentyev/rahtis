import assert from 'node:assert/strict';
import { test } from 'node:test';
import { streetMatches } from './streetMatch.ts';

test('чужая улица с тем же индексом не проходит (Altenwerder, 01.12.2026)', () => {
  assert.equal(streetMatches('Am Ballinkai 1', 'Altenwerder Bioreservat — Kirchdorfweg, 21129 Hamburg'), false);
});

test('та же улица проходит', () => {
  assert.equal(streetMatches('Am Ballinkai 1', 'Am Ballinkai 1, 21129 Hamburg'), true);
  assert.equal(streetMatches('Billstraße 120', 'Billstraße 120, 20539 Hamburg'), true);
});

test('сокращения и написание без ß', () => {
  assert.equal(streetMatches('Billstr. 120', 'Billstraße 120, 20539 Hamburg'), true);
  assert.equal(streetMatches('Kurt-Eckelmann-Strasse 1', 'Kurt-Eckelmann-Straße 1, 21129 Hamburg'), true);
  assert.equal(streetMatches('Mannerheimintie 5', 'Mannerheimintie 5, 00100 Helsinki'), true);
  assert.equal(streetMatches('Savanorių pr. 178', 'Savanorių prospektas 178, 03154 Vilnius'), true);
});

test('без названия улицы — не мешает', () => {
  assert.equal(streetMatches('12', 'Teollisuustie 12, 10900 Hanko'), true);
  assert.equal(streetMatches('', 'Anything'), true);
});
