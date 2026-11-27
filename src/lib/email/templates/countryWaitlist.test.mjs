/*
 * Письма листа ожидания стран. Запуск: npm test.
 *
 * На каждом из двенадцати языков: своя тема, страна и компания в
 * фактах, честное «пока не работаем», обещание письма, маршруты через
 * страну и как отозвать согласие; незнакомый язык — английский;
 * компания экранируется в HTML. Письмо оператору — по-фински, со всеми
 * полями и ссылкой на страницу листа.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countryWaitlistContent, countryWaitlistOperatorContent, waitlistCountryName } from './countryWaitlistText.ts';
import { renderEmail, renderText } from '../layout.ts';

const LOCALES = ['fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru', 'ro'];
const input = { country: 'BG', companyName: 'Sofia <Trans> EOOD' };

function render(c) {
  return {
    text: renderText({ heading: c.heading, blocks: c.blocks, operatorEmail: 'admin@rahtis.eu', signature: c.signature, neverAsk: c.neverAsk }),
    html: renderEmail({ heading: c.heading, preheader: c.preheader, blocks: c.blocks, operatorEmail: 'admin@rahtis.eu', tagline: c.tagline, neverAsk: c.neverAsk }),
  };
}

test('каждый язык: своя тема, страна, компания, 24 месяца', () => {
  const subjects = new Set();
  for (const locale of LOCALES) {
    const c = countryWaitlistContent(locale, input);
    const { text, html } = render(c);
    assert.match(c.subject, /RAHTIS/, `${locale}: марка в теме`);
    subjects.add(c.subject);
    assert.ok(text.includes(waitlistCountryName(locale, 'BG')), `${locale}: страна на языке письма`);
    assert.ok(text.includes('Sofia <Trans> EOOD'), `${locale}: компания в тексте`);
    assert.ok(html.includes('Sofia &lt;Trans&gt; EOOD') && !html.includes('<Trans>'), `${locale}: экранирование`);
    assert.match(text, /24/, `${locale}: срок хранения`);
    assert.equal(c.blocks.filter((b) => b.kind === 'button').length, 0, `${locale}: без кнопок — аккаунта нет`);
  }
  assert.equal(subjects.size, LOCALES.length, 'темы разные — каждая на своём языке');
});

test('страна по-болгарски не нужна: название на языке письма', () => {
  assert.equal(waitlistCountryName('fi', 'BG'), 'Bulgaria');
  assert.equal(waitlistCountryName('de', 'BG'), 'Bulgarien');
  assert.equal(waitlistCountryName('en', 'XK'), 'Kosovo');
});

test('незнакомый язык — английский', () => {
  assert.equal(countryWaitlistContent('xx', input).subject, countryWaitlistContent('en', input).subject);
  assert.equal(countryWaitlistContent('toString', input).subject, countryWaitlistContent('en', input).subject);
});

test('письмо оператору: по-фински, все поля, ссылка на лист', () => {
  const c = countryWaitlistOperatorContent({
    country: 'UA',
    companyName: 'Kyiv Cargo',
    contactName: 'Olena',
    email: 'olena@example.ua',
    phone: '+380 44 123 4567',
    role: 'BOTH',
    vehicles: 7,
    comment: 'Rekat Suomeen',
    partnerCode: 'PART1',
    locale: 'ru',
    adminLink: 'https://www.rahtis.eu/fi/admin/waitlist',
  });
  const text = renderText({ heading: c.heading, blocks: c.blocks, operatorEmail: 'admin@rahtis.eu', incoming: true });
  assert.match(c.subject, /Ukraina/);
  for (const v of ['Kyiv Cargo', 'Olena', 'olena@example.ua', '+380 44 123 4567', 'Molemmat', '7', 'Rekat Suomeen', 'PART1', 'ru']) {
    assert.ok(text.includes(v), `оператору: ${v}`);
  }
  assert.ok(text.includes('https://www.rahtis.eu/fi/admin/waitlist'));
});
