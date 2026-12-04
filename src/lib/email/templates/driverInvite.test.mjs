/*
 * Письмо-приглашение водителю. Запуск: npm test.
 *
 * Проверяем то, что типы не ловят: на каждом из двенадцати языков есть
 * тема с компанией, кнопка со ссылкой, код и срок; незнакомый язык —
 * английский; предупреждение о прежнем телефоне — только когда вход уже
 * есть; лимиты и проверка адреса — как задумано.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DRIVER_INVITE_EMAIL_LIMITS,
  driverInviteContent,
  driverInviteThrottleKeys,
  isDriverEmail,
} from './driverInviteText.ts';
import { renderEmail, renderText } from '../layout.ts';

const LOCALES = ['fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru', 'ro', 'cs', 'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'];
const LINK = 'https://rahtis.eu/et/driver-invite/abc123';
const input = { companyName: 'Kuljetus <Virtanen> Oy', link: LINK, code: '042917', relinked: false };

function render(c) {
  return {
    text: renderText({ heading: c.heading, blocks: c.blocks, operatorEmail: 'admin@rahtis.eu', signature: c.signature, neverAsk: c.neverAsk }),
    html: renderEmail({ heading: c.heading, preheader: c.preheader, blocks: c.blocks, operatorEmail: 'admin@rahtis.eu', tagline: c.tagline, neverAsk: c.neverAsk }),
  };
}

test('каждый язык: тема с компанией, ссылка, код и срок', () => {
  const subjects = new Set();
  for (const locale of LOCALES) {
    const c = driverInviteContent(locale, input);
    const { text, html } = render(c);

    assert.ok(c.subject.includes('Kuljetus <Virtanen> Oy'), `${locale}: компания в теме`);
    assert.match(c.subject, /RAHTIS/, `${locale}: марка в теме`);
    subjects.add(c.subject);

    assert.ok(text.includes(LINK), `${locale}: ссылка в тексте`);
    assert.ok(html.includes(`href="${LINK}"`), `${locale}: кнопка`);
    assert.ok(text.includes('042917') && html.includes('042917'), `${locale}: код`);
    assert.match(text, /24/, `${locale}: срок`);
    assert.ok(text.includes('Kuljetus <Virtanen> Oy'), `${locale}: компания в тексте`);
    /* Название компании экранируется в HTML. */
    assert.ok(html.includes('Kuljetus &lt;Virtanen&gt; Oy'), `${locale}: экранирование`);
    assert.ok(!html.includes('<Virtanen>'), `${locale}: без сырого HTML`);
  }
  assert.equal(subjects.size, LOCALES.length, 'темы разные — каждая на своём языке');
});

test('незнакомый язык — английский', () => {
  assert.deepEqual(driverInviteContent('nb', input).subject, driverInviteContent('en', input).subject);
  assert.deepEqual(driverInviteContent('xx', input).heading, driverInviteContent('en', input).heading);
});

test('предупреждение о прежнем телефоне — только при уже привязанном входе', () => {
  const plain = driverInviteContent('fi', input).blocks.length;
  const relinked = driverInviteContent('fi', { ...input, relinked: true }).blocks.length;
  assert.equal(relinked, plain + 1);
});

test('без кода — срок остаётся', () => {
  const { text } = render(driverInviteContent('en', { ...input, code: null }));
  assert.match(text, /24 hours/);
  assert.ok(!text.includes('Code:'));
});

test('лимиты и ключи счётчика', () => {
  assert.equal(DRIVER_INVITE_EMAIL_LIMITS.perDriver.limit, 5);
  assert.equal(DRIVER_INVITE_EMAIL_LIMITS.perDriver.seconds, 3600);
  assert.ok(DRIVER_INVITE_EMAIL_LIMITS.perCompany.seconds <= 86400, 'окно не длиннее суток: старые записи чистит prune');
  const keys = driverInviteThrottleKeys('d-1', 'c-1');
  assert.notEqual(keys.driver, keys.company);
  assert.ok(keys.driver.includes('d-1') && keys.company.includes('c-1'));
});

test('проверка адреса', () => {
  assert.ok(isDriverEmail('kuski@example.fi'));
  assert.ok(!isDriverEmail('kuski@example'));
  assert.ok(!isDriverEmail('ku ski@example.fi'));
  assert.ok(!isDriverEmail(''));
  assert.ok(!isDriverEmail(`${'a'.repeat(250)}@x.fi`));
});
