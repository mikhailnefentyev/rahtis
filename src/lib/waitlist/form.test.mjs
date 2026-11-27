/*
 * Лист ожидания стран: разбор формы, счёт по странам, фильтры. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyWaitlistFilters, countByCountry, parseWaitlistForm, waitlistFilters } from './form.ts';

const ALLOWED = ['BG', 'RS', 'UA', 'HU'];

const form = (values) => ({ get: (k) => (k in values ? values[k] : null) });
const base = {
  country: 'bg',
  company_name: '  Sofia   Trans EOOD ',
  contact_name: '',
  email: ' Ivan@Example.BG ',
  phone: '',
  role: 'carrier',
  vehicles: '12',
  comment: '',
  consent: 'on',
  partner_code: 'abc123',
};

test('верная форма: нормализация полей', () => {
  const r = parseWaitlistForm(form(base), ALLOWED);
  assert.equal(r.ok, true);
  assert.deepEqual(r.value, {
    country: 'BG',
    companyName: 'Sofia Trans EOOD',
    contactName: null,
    email: 'ivan@example.bg',
    phone: null,
    role: 'CARRIER',
    vehicles: 12,
    comment: null,
    partnerCode: 'ABC123',
  });
});

test('страна только из списка листа ожидания (не страна пакета)', () => {
  assert.deepEqual(parseWaitlistForm(form({ ...base, country: 'FI' }), ALLOWED), { ok: false, error: 'country' });
  assert.deepEqual(parseWaitlistForm(form({ ...base, country: '' }), ALLOWED), { ok: false, error: 'country' });
});

test('согласие обязательно', () => {
  assert.deepEqual(parseWaitlistForm(form({ ...base, consent: null }), ALLOWED), { ok: false, error: 'consent' });
});

test('ошибки полей', () => {
  assert.equal(parseWaitlistForm(form({ ...base, company_name: 'A' }), ALLOWED).error, 'company');
  assert.equal(parseWaitlistForm(form({ ...base, email: 'nope' }), ALLOWED).error, 'email');
  assert.equal(parseWaitlistForm(form({ ...base, phone: 'call me' }), ALLOWED).error, 'phone');
  assert.equal(parseWaitlistForm(form({ ...base, role: 'DRIVER' }), ALLOWED).error, 'role');
  assert.equal(parseWaitlistForm(form({ ...base, vehicles: '-1' }), ALLOWED).error, 'vehicles');
  assert.equal(parseWaitlistForm(form({ ...base, vehicles: '2.5' }), ALLOWED).error, 'vehicles');
  assert.equal(parseWaitlistForm(form({ ...base, comment: 'x'.repeat(2001) }), ALLOWED).error, 'comment');
  assert.equal(parseWaitlistForm(form({ ...base, contact_name: 'x'.repeat(121) }), ALLOWED).error, 'contact');
});

test('необязательные поля и неверный код партнёра', () => {
  const r = parseWaitlistForm(form({ ...base, vehicles: '', phone: '+359 88 123 4567', partner_code: 'x!' , role: 'both' }), ALLOWED);
  assert.equal(r.ok, true);
  assert.equal(r.value.vehicles, null);
  assert.equal(r.value.phone, '+359 88 123 4567');
  assert.equal(r.value.partnerCode, null);
  assert.equal(r.value.role, 'BOTH');
});

test('счёт по странам: больше — выше, при равенстве по коду', () => {
  const rows = [{ country: 'UA' }, { country: 'BG' }, { country: 'UA' }, { country: 'RS' }, { country: 'BG' }, { country: 'UA' }];
  assert.deepEqual(countByCountry(rows), [
    { country: 'UA', count: 3 },
    { country: 'BG', count: 2 },
    { country: 'RS', count: 1 },
  ]);
});

test('фильтры из адреса и применение', () => {
  const f = waitlistFilters({ country: 'bg', status: 'contacted', role: 'nope', q: ' sofia ' });
  assert.deepEqual(f, { country: 'BG', status: 'CONTACTED', role: '', q: 'sofia' });

  const rows = [
    { country: 'BG', status: 'CONTACTED', role: 'CARRIER', company_name: 'Sofia Trans', contact_name: null, email: 'a@x.bg' },
    { country: 'BG', status: 'NEW', role: 'CARRIER', company_name: 'Sofia Trans 2', contact_name: null, email: 'b@x.bg' },
    { country: 'RS', status: 'CONTACTED', role: 'SHIPPER', company_name: 'Beograd Log', contact_name: 'Sofia P', email: 'c@x.rs' },
  ];
  assert.deepEqual(applyWaitlistFilters(rows, f).map((r) => r.email), ['a@x.bg']);
  assert.equal(applyWaitlistFilters(rows, { country: '', status: '', role: '', q: 'SOFIA' }).length, 3);
});
