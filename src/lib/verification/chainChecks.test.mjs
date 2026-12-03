/*
 * Проверки контрагента BE и NL вместо финского пакета (25.11.2026). Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chainChecksFor, chainCountry } from './chainChecks.ts';

test('финский и прочие пакеты — без местных проверок', () => {
  assert.equal(chainCountry('FI'), null);
  assert.deepEqual(chainChecksFor('FI', '1234567-8'), []);
  assert.deepEqual(chainChecksFor(null), []);
});

test('BE: KBO по номеру, удержание 30bis только для земляных работ', () => {
  const checks = chainChecksFor('BE', 'BE 0417.497.106');
  assert.deepEqual(checks.map((c) => c.id), ['BE_KBO', 'BE_VIES', 'BE_LICENCE', 'BE_RETENTION', 'BE_POSTING']);
  assert.match(checks[0].url, /ondernemingsnummer=0417497106$/);
  assert.equal(checks.find((c) => c.id === 'BE_RETENTION').url, 'https://www.checkobligationderetenue.be');
  assert.deepEqual(checks.filter((c) => c.earthworks).map((c) => c.id), ['BE_RETENTION']);
  /* Старый номер без ведущего нуля. */
  assert.match(chainChecksFor('BE', '417497106')[0].url, /=0417497106$/);
});

test('NL: KVK по номеру, G-rekening только для земляных работ', () => {
  const checks = chainChecksFor('NL', '04073282');
  assert.deepEqual(checks.map((c) => c.id), ['NL_KVK', 'NL_VIES', 'NL_LICENCE', 'NL_WAGES', 'NL_PAYMENT']);
  assert.match(checks[0].url, /q=04073282$/);
  assert.deepEqual(checks.filter((c) => c.earthworks).map((c) => c.id), ['NL_PAYMENT']);
  assert.match(chainChecksFor('NL', null)[0].url, /kvk\.nl\/zoeken\/$/);
});

test('AT и LU (26.11.2026): свои проверки; HFU-лист — только для строительных работ', () => {
  assert.equal(chainCountry('AT'), 'AT');
  assert.equal(chainCountry('LU'), 'LU');
  const at = chainChecksFor('AT', 'U43143200');
  assert.deepEqual(at.map((c) => c.id), ['AT_UID', 'AT_REGISTER', 'AT_LICENCE', 'AT_HFU', 'AT_POSTING']);
  assert.deepEqual(at.filter((c) => c.earthworks).map((c) => c.id), ['AT_HFU']);
  const lu = chainChecksFor('LU', 'B12345');
  assert.deepEqual(lu.map((c) => c.id), ['LU_RCS', 'LU_VIES', 'LU_LICENCE', 'LU_POSTING']);
  assert.ok(lu.every((c) => !c.earthworks));
});

test('CZ: ARES по IČO с нулями слева, реестр DPH (§ 109), ISIR, RPSD, IMI', () => {
  assert.equal(chainCountry('CZ'), 'CZ');
  const cz = chainChecksFor('CZ', '177041');
  assert.deepEqual(cz.map((c) => c.id), ['CZ_ARES', 'CZ_VAT', 'CZ_INSOLVENCY', 'CZ_LICENCE', 'CZ_POSTING']);
  assert.equal(cz[0].url, 'https://ares.gov.cz/ekonomicke-subjekty?ico=00177041');
  assert.equal(chainChecksFor('CZ', null)[0].url, 'https://ares.gov.cz');
});
