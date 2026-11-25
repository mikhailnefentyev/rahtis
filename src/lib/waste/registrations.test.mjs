/*
 * Регистрации перевозчика отходов. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRegistrations, registrationLine, registrationWarning } from './registrations.ts';

test('из базы берутся только известные страны и непустые номера', () => {
  assert.deepEqual(parseRegistrations({ PL: ' 000123456 ', XX: '1', DE: '', LT: 5 }), { PL: '000123456' });
  assert.deepEqual(parseRegistrations(null), {});
  assert.deepEqual(parseRegistrations(['PL']), {});
});

test('строка для документа — название регистрации страны и номер', () => {
  assert.equal(registrationLine({ PL: '000123456' }, 'PL'), 'Numer rejestrowy BDO: 000123456');
  assert.equal(registrationLine({ PL: '000123456' }, 'DE'), null);
});

test('NL: номер VIHB в документе и мягкая проверка формата (25.11.2026)', () => {
  assert.equal(registrationLine({ NL: '512345VIxx' }, 'NL'), 'VIHB-nummer (NIWO): 512345VIxx');
  assert.equal(registrationWarning({}, 'NL'), 'MISSING');
  assert.equal(registrationWarning({ NL: '512345VIxx' }, 'NL'), null);
  assert.equal(registrationWarning({ NL: '512345 VxHB' }, 'NL'), null);
  assert.equal(registrationWarning({ NL: 'abc' }, 'NL'), 'FORMAT');
  assert.equal(registrationWarning({}, 'DE'), null);
  assert.deepEqual(parseRegistrations({ NL: ' 512345VIxx ' }), { NL: '512345VIxx' });
});
