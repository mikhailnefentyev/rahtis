/*
 * Австрия и Люксембург (26.11.2026): раздел рассрочки открыт (решение
 * владельца), договоры — черновики без проверки местным юристом.
 * Проверяется: реестр и база в согласии; пороги (AT — как Германия, LU —
 * как Бельгия); договоры — текст шаблонов с данными сделки; счета — PDF
 * (без Peppol); тексты кабинета на двенадцати языках. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { locales } from '../i18n/config.ts';
import { INSTALLMENT_COUNTRIES, installmentCountry, installmentPeppolInvoices, installmentSellerInvoices, installmentTimeZone, statutoryLateInterestBps } from './countries.ts';
import { COUNTRY_CONTRACTS, contractTemplateExists } from './contractText/index.ts';
import { contractPlainText } from './contractText/blocks.ts';
import { LAW_TEXTS, countryTextsExist } from './countryTexts/index.ts';
import { defaultStepPlan } from './defaultSteps.ts';
import { firstDocumentKind, invoiceTextsExist, invoicesReady } from './invoiceTexts.ts';
import { INSTALLMENT_RULES, installmentRules } from './rules.ts';
import { buildSchedule } from './calc.ts';

function latestSql(marker) {
  const dir = new URL('../../../supabase/migrations/', import.meta.url);
  let found = null;
  for (const f of readdirSync(dir).filter((name) => name.endsWith('.sql')).sort()) {
    const sql = readFileSync(new URL(f, dir), 'utf8');
    const at = sql.lastIndexOf(marker);
    if (at < 0) continue;
    const end = sql.indexOf('$$;', sql.indexOf('$$', at) + 2);
    found = sql.slice(at, end < 0 ? undefined : end);
  }
  return found;
}

test('реестр: AT и LU закрыты до проверки договоров юристом, но готовы: свои правилами и договором, весь НДС первым счётом, счета — PDF', () => {
  assert.deepEqual(INSTALLMENT_COUNTRIES.AT, { open: false, rules: 'AT_ABGB1063', contract: 'AT_RATENKAUF', contractLanguage: 'de', vatOnFirstInvoice: true, repossessionVatAuto: false });
  assert.deepEqual(INSTALLMENT_COUNTRIES.LU, { open: false, rules: 'LU_CC1184', contract: 'LU_VENTE_TEMPERAMENT', contractLanguage: 'fr', vatOnFirstInvoice: true, repossessionVatAuto: false });
  assert.equal(installmentCountry('AT'), null);
  assert.equal(installmentCountry('LU'), null);
  for (const code of ['AT', 'LU']) {
    assert.ok(contractTemplateExists(INSTALLMENT_COUNTRIES[code].contract) && invoiceTextsExist(code) && invoicesReady(code) && countryTextsExist(code), code);
    assert.equal(installmentSellerInvoices(code), false);
    assert.equal(installmentPeppolInvoices(code), false);
    for (const day of ['2026-12-01', '2027-06-01', '2028-06-01']) assert.equal(firstDocumentKind(code, day, day), 'INVOICE', `${code} ${day}`);
    /* Законная ставка за просрочку в числах не известна — не выдумывается. */
    assert.equal(statutoryLateInterestBps(code, '2026-11-26'), null);
    for (const l of locales) assert.ok(LAW_TEXTS[code][l]?.intro && LAW_TEXTS[code][l]?.threshold, `${code}/${l}`);
  }
  assert.equal(installmentTimeZone('AT'), 'Europe/Vienna');
  assert.equal(installmentTimeZone('LU'), 'Europe/Luxembourg');
});

test('база: AT и LU пока закрыты, текущая версия договора и срок после порога — те же, что в коде', () => {
  const open = latestSql('create or replace function app.installment_country_open(');
  for (const code of ['AT', 'LU']) assert.ok(!open.includes(`'${code}'`), code);
  const current = latestSql('create or replace function app.installment_contract_current(');
  assert.ok(current.includes("when 'AT' then 'AT_RATENKAUF@2026-11-26'"));
  assert.ok(current.includes("when 'LU' then 'LU_VENTE_TEMPERAMENT@2026-11-26'"));
  const grace = latestSql('create or replace function app.installment_grace_days(');
  assert.ok(/in \([^)]*'AT'[^)]*\) then 14/.test(grace));
  assert.ok(/in \([^)]*'LU'[^)]*\) then 15/.test(grace));
  assert.equal(INSTALLMENT_RULES.AT_ABGB1063.graceDays, 14);
  assert.equal(INSTALLMENT_RULES.LU_CC1184.graceDays, 15);
  const vat = latestSql('create or replace function app.country_vat_standard_bps(');
  assert.ok(vat.includes("when 'AT' then 2000") && vat.includes("when 'LU' then 1700"));
  for (const f of ['20261208200000_at_lu.sql', '20261208200100_at_lu_pay.sql', '20261208200200_at_lu_installments.sql', '20261208200300_legal_at_lu.sql']) {
    const sql = readFileSync(new URL(`../../../supabase/migrations/${f}`, import.meta.url), 'utf8');
    assert.ok(!/end case/i.test(sql), f);
  }
});

const schedule = (months = 24) =>
  buildSchedule({
    priceCents: 6_500_000,
    vatMode: 'STANDARD',
    vatBps: 2000,
    downPaymentCents: 1_000_000,
    months,
    finalCents: null,
    annualRateBps: 0,
    handoverDate: '2026-12-01',
    firstDueDate: '2027-01-01',
  });

test('пороги: Австрия — два взноса ПОДРЯД и 10 % (5 %), Люксембург — два любых взноса и 10 % (5 %)', () => {
  const at = installmentRules('AT');
  const lu = installmentRules('LU');
  const s = schedule(24);
  /* Цена с НДС 78 000 €, 10 % — 7 800 €. */
  assert.equal(at.base(s), 780_000);
  assert.equal(at.base(schedule(48)), 390_000);
  const o = (n, due, cents) => ({ n, dueDate: due, unpaidCents: cents });
  const two = [o(1, '2027-01-01', 400_000), o(3, '2027-03-01', 400_000)];
  assert.equal(at.remedyAllowed(two, '2027-04-01', at.base(s), 5_500_000), false);
  assert.equal(lu.remedyAllowed(two, '2027-04-01', lu.base(s), 5_500_000), true);
  const consecutive = [o(1, '2027-01-01', 400_000), o(2, '2027-02-01', 400_000)];
  assert.equal(at.remedyAllowed(consecutive, '2027-03-01', at.base(s), 5_500_000), true);
  assert.deepEqual(defaultStepPlan('AT').grace, { kind: 'PERIOD', clause: '9.1', term: 'Nachfrist', law: '§ 918 Abs. 1 ABGB', days: 14 });
  assert.equal(defaultStepPlan('LU').grace.days, 15);
});

function input(intl, seller, buyer) {
  const m = (cents) => new Intl.NumberFormat(intl, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(cents / 100);
  const day = (y, mo, d) => `${String(d).padStart(2, '0')}.${String(mo).padStart(2, '0')}.${y}`;
  const plan = Array.from({ length: 24 }, (_, i) => ({
    n: i + 1,
    due: day(i < 12 ? 2027 : 2028, (i % 12) + 1, 1),
    principal: m(229_167),
    interest: '–',
    total: m(229_167),
    balance: m(Math.max(0, 5_500_000 - 229_167 * (i + 1))),
  }));
  return {
    number: 'OS-2026-00061',
    date: day(2026, 11, 26),
    seller,
    buyer,
    vehicle: { make: 'Scania R 450', plate: 'W-12345X', odometer: '420.000 km' },
    price: {
      net: m(6_500_000),
      vatLabel: '',
      vat: m(1_300_000),
      gross: m(7_800_000),
      downGross: m(2_300_000),
      rest: m(5_500_000),
      interestTotal: null,
      installmentPrice: m(7_800_000),
      tenth: m(780_000),
      twentieth: m(390_000),
      creditClaim: m(5_500_000),
      totalPayable: m(7_800_000),
    },
    vatMode: 'STANDARD',
    months: 24,
    ratePercent: null,
    handover: day(2026, 12, 1),
    schedule: [],
    vatPercent: '20',
    down: m(1_000_000),
    firstInvoiceNumber: null,
    plan,
    planTotals: { principal: m(5_500_000), interest: '–', all: m(7_800_000), instalments: m(5_500_000) },
    dueDay: 1,
  };
}

const party = (name, id, address) => ({ name, businessId: id, address, vatRegistered: true, email: 'x@example.com', phone: '' });

test('договоры: AT по ABGB (UID ATU…), LU по-французски с réserve de propriété; данные сделки подставлены', () => {
  const at = contractPlainText(
    COUNTRY_CONTRACTS.AT_RATENKAUF.build(
      input('de-AT', party('Huber Transporte GmbH', 'U43143200', 'Schnirchgasse 17, 1030 Wien'), party('Gruber KG', 'U13585627', 'Hafenstraße 1, 4020 Linz')),
    ),
  );
  assert.ok(at.includes('EIGENTUMSVORBEHALT'));
  assert.ok(at.includes('ATU43143200'));
  assert.ok(at.includes('ABGB'));
  assert.ok(at.includes('OS-2026-00061'));
  const lu = contractPlainText(
    COUNTRY_CONTRACTS.LU_VENTE_TEMPERAMENT.build(
      input('fr-LU', party('Transports Weber SA', 'B12345', '4, place de l’Europe, L-1499 Luxembourg'), party('Logistique Muller SARL', 'B67890', '1, rue de la Gare, L-3236 Bettembourg')),
    ),
  );
  assert.ok(lu.includes('RÉSERVE DE PROPRIÉTÉ'));
  assert.ok(lu.includes('B12345'));
  assert.ok(lu.includes('1184'));
  assert.ok(!/undefined|NaN/.test(at + lu));
});
