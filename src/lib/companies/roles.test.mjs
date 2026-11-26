import { test } from 'node:test';
import assert from 'node:assert/strict';
import { companyHasRole, companyRoles, dualRoleGuardOf, isDualRole, resolveActiveRole } from './roles.ts';

const shipper = { kind: 'SHIPPER', also_carrier: false, also_shipper: false, client_of: null };
const dualShipper = { ...shipper, also_carrier: true };
const carrier = { kind: 'CARRIER', also_carrier: false, also_shipper: false, client_of: null };
const dualCarrier = { ...carrier, also_shipper: true };

test('роли компании: основная первой, вторая — только по флагу оператора', () => {
  assert.deepEqual(companyRoles(shipper), ['SHIPPER']);
  assert.deepEqual(companyRoles(dualShipper), ['SHIPPER', 'CARRIER']);
  assert.deepEqual(companyRoles(carrier), ['CARRIER']);
  assert.deepEqual(companyRoles(dualCarrier), ['CARRIER', 'SHIPPER']);
  assert.deepEqual(companyRoles(null), []);
  assert.deepEqual(companyRoles({ kind: 'ADMIN' }), []);
});

test('флаг своей же роли ничего не добавляет', () => {
  assert.deepEqual(companyRoles({ kind: 'CARRIER', also_carrier: true }), ['CARRIER']);
  assert.deepEqual(companyRoles({ kind: 'SHIPPER', also_shipper: true }), ['SHIPPER']);
});

test('клиент перевозчика (client_of) второй роли не получает', () => {
  assert.deepEqual(companyRoles({ ...dualShipper, client_of: 'x' }), ['SHIPPER']);
});

test('строка без флагов (до миграции) — одна роль', () => {
  assert.equal(isDualRole({ kind: 'SHIPPER' }), false);
  assert.equal(companyHasRole({ kind: 'SHIPPER' }, 'CARRIER'), false);
});

test('выбранная роль действует, только если компания её имеет', () => {
  assert.equal(resolveActiveRole('SHIPPER', 'CARRIER', dualShipper), 'CARRIER');
  assert.equal(resolveActiveRole('SHIPPER', 'CARRIER', shipper), 'SHIPPER');
  assert.equal(resolveActiveRole('SHIPPER', null, dualShipper), 'SHIPPER');
  assert.equal(resolveActiveRole('CARRIER', 'SHIPPER', dualCarrier), 'SHIPPER');
  /* Оператор снял вторую роль — выбор в профиле больше не действует. */
  assert.equal(resolveActiveRole('CARRIER', 'SHIPPER', carrier), 'CARRIER');
  /* ADMIN не выбирается и не меняется. */
  assert.equal(resolveActiveRole('SHIPPER', 'ADMIN', dualShipper), 'SHIPPER');
  assert.equal(resolveActiveRole('ADMIN', 'CARRIER', null), 'ADMIN');
});

test('коды правил двух ролей', () => {
  assert.equal(dualRoleGuardOf('55021'), 'ownOrder');
  assert.equal(dualRoleGuardOf('55022'), 'resale');
  assert.equal(dualRoleGuardOf('55023'), 'quotePeek');
  assert.equal(dualRoleGuardOf('55024'), 'roleNotEnabled');
  assert.equal(dualRoleGuardOf('55018'), null);
  assert.equal(dualRoleGuardOf(undefined), null);
});

test('случаи одного кода различает подсказка базы (hint)', () => {
  assert.equal(dualRoleGuardOf('55022', 'own_route'), 'resaleOwnRoute');
  assert.equal(dualRoleGuardOf('55023', 'open_quotes'), 'quoteOpenOffers');
  /* Без подсказки или с чужой — прежний текст кода. */
  assert.equal(dualRoleGuardOf('55022', null), 'resale');
  assert.equal(dualRoleGuardOf('55022', 'open_quotes'), 'resale');
  assert.equal(dualRoleGuardOf('55023', 'own_route'), 'quotePeek');
  assert.equal(dualRoleGuardOf('55018', 'own_route'), null);
});
