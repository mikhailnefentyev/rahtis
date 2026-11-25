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
