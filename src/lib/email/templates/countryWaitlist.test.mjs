/*
 * Письма листа ожидания стран. Запуск: npm test.
 *
 * На каждом из двенадцати языков: своя тема, страна в фактах, честное
 * «пока не работаем», обещание письма, маршруты через страну и как
 * отозвать согласие; незнакомый язык — английский. Адрес не проверен,
 * поэтому текста из формы (компании, имени, комментария) в письме нет. Письмо оператору — по-фински, со всеми
 * полями и ссылкой на страницу листа.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countryWaitlistContent, countryWaitlistOperatorContent, waitlistCountryName } from './countryWaitlistText.ts';
import { renderEmail, renderText } from '../layout.ts';

const LOCALES = ['fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru', 'ro', 'cs', 'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'];
const input = { country: 'BG' };

function render(c) {
  return {
    text: renderText({ heading: c.heading, blocks: c.blocks, operatorEmail: 'admin@rahtis.eu', signature: c.signature, neverAsk: c.neverAsk }),
    html: renderEmail({ heading: c.heading, preheader: c.preheader, blocks: c.blocks, operatorEmail: 'admin@rahtis.eu', tagline: c.tagline, neverAsk: c.neverAsk }),
  };
}

test('каждый язык: своя тема, страна, 24 месяца', () => {
  const subjects = new Set();
  for (const locale of LOCALES) {
    const c = countryWaitlistContent(locale, input);
    const { text } = render(c);
    assert.match(c.subject, /RAHTIS/, `${locale}: марка в теме`);
    subjects.add(c.subject);
    assert.ok(text.includes(waitlistCountryName(locale, 'BG')), `${locale}: страна на языке письма`);
    assert.equal(c.blocks.filter((b) => b.kind === 'facts').flatMap((b) => b.rows).length, 1, `${locale}: в фактах только страна`);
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

test('подтверждение не берёт текст из формы, даже если его передать', () => {
  const c = countryWaitlistContent('en', { country: 'BG', companyName: 'Visit evil.example <b>now</b>', comment: 'spam' });
  const { text, html } = render(c);
  for (const s of ['evil.example', 'spam', '<b>']) {
    assert.ok(!text.includes(s) && !html.includes(s), `нет «${s}»`);
  }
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

test('письмо оператору: текст из формы экранирован в HTML', () => {
  const c = countryWaitlistOperatorContent({
    country: 'UA', companyName: 'Evil <img src=x>', contactName: '<script>x</script>', email: 'a@example.ua',
    phone: null, role: 'CARRIER', vehicles: null, comment: '<a href="https://evil.example">klik</a>', partnerCode: null,
    locale: 'en', adminLink: 'https://www.rahtis.eu/fi/admin/waitlist',
  });
  const html = renderEmail({ heading: c.heading, preheader: c.preheader, blocks: c.blocks, operatorEmail: 'admin@rahtis.eu', incoming: true });
  for (const raw of ['<img src=x>', '<script>', '<a href="https://evil.example">']) assert.ok(!html.includes(raw), `без «${raw}»`);
  assert.ok(html.includes('Evil &lt;img src=x&gt;'));
});

test('письмо «страна открылась»: на всех языках, кнопка с личной ссылкой, без текста из формы (03.12.2026)', async () => {
  const { countryOpenContent } = await import('./countryWaitlistText.ts');
  for (const locale of LOCALES) {
    const c = countryOpenContent(locale, { country: 'CZ', link: 'https://www.rahtis.eu/x/apply?invite=abc' });
    assert.ok(c.subject.includes('RAHTIS'), locale); // с артиклем, где его требует язык: «O RAHTIS», «Το RAHTIS»
    const button = c.blocks.find((b) => b.kind === 'button');
    assert.equal(button.href, 'https://www.rahtis.eu/x/apply?invite=abc', locale);
    assert.ok(button.label.length > 3, locale);
  }
  assert.equal(countryOpenContent('xx', { country: 'CZ', link: 'l' }).heading, 'RAHTIS is now open in your country');
});
