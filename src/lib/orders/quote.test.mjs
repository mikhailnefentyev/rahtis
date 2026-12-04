import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_OFFERS,
  MAX_QUOTE_OFFERS,
  offerLimit,
  onBoard,
  pickupPassed,
  pricingModeOf,
  quoteCents,
  quoteNote,
  sortByQuote,
} from './quote.ts';

test('запрос цены — до 10 откликов, остальные — до 3', () => {
  assert.equal(MAX_OFFERS, 3);
  assert.equal(MAX_QUOTE_OFFERS, 10);
  assert.equal(offerLimit('QUOTE'), 10);
  assert.equal(offerLimit('FIXED'), 3);
  assert.equal(offerLimit('PER_KM'), 3);
  assert.equal(offerLimit(null), 3);
});

test('режим цены: незнакомое — FIXED', () => {
  assert.equal(pricingModeOf('QUOTE'), 'QUOTE');
  assert.equal(pricingModeOf('PER_KM'), 'PER_KM');
  assert.equal(pricingModeOf('quote'), 'FIXED');
  assert.equal(pricingModeOf(undefined), 'FIXED');
});

test('цена отклика из поля формы', () => {
  assert.equal(quoteCents('480'), 48000);
  assert.equal(quoteCents('1 250,50'), 125050);
  assert.equal(quoteCents('1 250.5'), 125050);
  assert.equal(quoteCents('0,01'), 1);
  assert.equal(quoteCents(''), null);
  assert.equal(quoteCents('0'), null);
  assert.equal(quoteCents('-5'), null);
  assert.equal(quoteCents('12,345'), null);
  assert.equal(quoteCents('abc'), null);
  /* Рейс в форинтах — миллионы (20261213100200_huf_limits); предел — 20 000 000. */
  assert.equal(quoteCents('1 500 000'), 150_000_000);
  assert.equal(quoteCents('20000000'), 2_000_000_000);
  assert.equal(quoteCents('20000001'), null);
  assert.equal(quoteCents(null), null);
});

test('заметка: пробелы по краям, предел 500, пустая — null', () => {
  assert.equal(quoteNote('  ok  '), 'ok');
  assert.equal(quoteNote('   '), null);
  assert.equal(quoteNote(undefined), null);
  assert.equal(quoteNote('x'.repeat(600)).length, 500);
});

test('предложения — по цене, без цены в конце, при равной — кто раньше', () => {
  const offers = [
    { offer_id: 'a', created_at: '2026-11-25T08:00:00Z' },
    { offer_id: 'b', created_at: '2026-11-25T08:01:00Z' },
    { offer_id: 'c', created_at: '2026-11-25T08:02:00Z' },
    { offer_id: 'd', created_at: '2026-11-25T07:59:00Z' },
  ];
  const quotes = [
    { offer_id: 'a', price_cents: 50000 },
    { offer_id: 'b', price_cents: 42000 },
    { offer_id: 'd', price_cents: 50000 },
  ];
  assert.deepEqual(
    sortByQuote(offers, quotes).map((o) => o.offer_id),
    ['b', 'd', 'a', 'c'],
  );
  /* Исходный массив не меняется. */
  assert.equal(offers[0].offer_id, 'a');
});

test('дата забора прошла — пометка, заказ остаётся на столе', () => {
  assert.equal(pickupPassed('2026-11-24', '2026-11-25'), true);
  assert.equal(pickupPassed('2026-11-25', '2026-11-25'), false);
  assert.equal(pickupPassed('2026-11-26', '2026-11-25'), false);
  assert.equal(pickupPassed(null, '2026-11-25'), false);
  assert.equal(pickupPassed('2026-11-24', ''), false);
  assert.equal(onBoard('OPEN'), true);
  assert.equal(onBoard('REQUESTED'), true);
  assert.equal(onBoard('AWAIT_DRIVER'), false);
});
