/*
 * Бельгия и Нидерланды (25.11.2026): раздел рассрочки открыт «с изменениями».
 * Проверяется: реестр и база в согласии; пороги договоров (BE — два взноса и
 * 10 % / 5 % цены с НДС; NL — два месяца просрочки); законные ставки
 * процентов с датами; договоры — текст шаблонов с данными сделки, у Бельгии
 * язык по региону сторон; счета Бельгии — копия, законный счёт — Peppol;
 * счета Нидерландов — PDF с согласия покупателя; тексты кабинета на
 * двенадцати языках с главными оговорками (Peppol, оговорка до передачи,
 * реестр RDW и BW 3:86, НДС при возврате — к местному бухгалтеру); Норвегия
 * закрыта. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { locales } from '../i18n/config.ts';
import {
  INSTALLMENT_COUNTRIES,
  STATUTORY_LATE_INTEREST,
  installmentCountry,
  installmentPeppolInvoices,
  installmentRepossessionVatAuto,
  installmentSellerInvoices,
  installmentTimeZone,
  openInstallmentCountries,
  statutoryLateInterestBps,
} from './countries.ts';
import { COUNTRY_CONTRACTS, contractTemplateExists } from './contractText/index.ts';
import { contractPlainText } from './contractText/blocks.ts';
import { beContractLanguages, beRegion } from './contractText/be.ts';
import { noticeLetter } from './contractText/noticeLetters.ts';
import { LAW_TEXTS, countryTextsExist, withCountryTexts } from './countryTexts/index.ts';
import { defaultStepPlan } from './defaultSteps.ts';
import { firstDocumentKind, invoiceTexts, invoiceTextsExist, invoicesReady, plainDoc } from './invoiceTexts.ts';
import { INSTALLMENT_RULES, addMonthsIso, installmentRules } from './rules.ts';
import { buildSchedule } from './calc.ts';
import { installmentCountryView } from '../landing/installmentCountryView.ts';

const COUNTRIES = ['BE', 'NL'];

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

test('реестр: Бельгия и Нидерланды открыты со своими правилами и договором, весь НДС первым счётом; Норвегия закрыта', () => {
  assert.deepEqual(INSTALLMENT_COUNTRIES.BE, {
    open: true,
    rules: 'BE_PANDWET69',
    contract: 'BE_AFBETALING',
    contractLanguage: 'nl',
    vatOnFirstInvoice: true,
    peppolInvoices: true,
    repossessionVatAuto: false,
  });
  assert.deepEqual(INSTALLMENT_COUNTRIES.NL, {
    open: true,
    rules: 'NL_BW7_90',
    contract: 'NL_HUURKOOP',
    contractLanguage: 'nl',
    vatOnFirstInvoice: true,
    repossessionVatAuto: false,
  });
  for (const code of COUNTRIES) {
    const c = installmentCountry(code);
    assert.equal(c.currency, 'EUR', code);
    assert.equal(c.vatStandardBps, 2100, code);
    assert.ok(contractTemplateExists(c.contract) && invoiceTextsExist(code) && invoicesReady(code) && countryTextsExist(code), code);
    /* Счета делает платформа (не «только у продавца», как в Польше и Румынии). */
    assert.equal(installmentSellerInvoices(code), false, code);
    assert.equal(installmentRepossessionVatAuto(code), false, code);
    assert.equal(firstDocumentKind(code, '2026-12-01', '2026-12-05'), 'INVOICE', code);
  }
  assert.equal(installmentTimeZone('BE'), 'Europe/Brussels');
  assert.equal(installmentTimeZone('NL'), 'Europe/Amsterdam');
  assert.equal(installmentPeppolInvoices('BE'), true);
  assert.equal(installmentPeppolInvoices('NL'), false);
  for (const code of ['FI', 'DE', 'PL', 'NO']) {
    assert.equal(installmentPeppolInvoices(code), false, code);
    assert.equal(installmentRepossessionVatAuto(code), true, code);
  }
  assert.equal(installmentCountry('NO'), null);
  assert.ok(!openInstallmentCountries().includes('NO'));
});

test('база: BE и NL открыты, текущая версия договора и срок после порога — те же, что в коде', () => {
  const open = latestSql('create or replace function app.installment_country_open(');
  for (const code of ['BE', 'NL']) assert.ok(open.includes(`'${code}'`), code);
  assert.ok(!open.includes("'NO'"));
  const current = latestSql('create or replace function app.installment_contract_current(');
  assert.ok(current.includes("when 'BE' then 'BE_AFBETALING@2026-11-25'"));
  assert.ok(current.includes("when 'NL' then 'NL_HUURKOOP@2026-11-25'"));
  const grace = latestSql('create or replace function app.installment_grace_days(');
  assert.ok(/in \([^)]*'NL'[^)]*\) then 14/.test(grace));
  assert.ok(/in \([^)]*'BE'[^)]*\) then 15/.test(grace));
  assert.equal(INSTALLMENT_RULES.BE_PANDWET69.graceDays, 15);
  assert.equal(INSTALLMENT_RULES.NL_BW7_90.graceDays, 14);
  /* Счета у продавца — по-прежнему только Польша и Румыния. */
  assert.ok(latestSql('create or replace function app.installment_seller_invoices(').includes("in ('PL', 'RO')"));
  const migration = readFileSync(new URL('../../../supabase/migrations/20261206120200_benelux_installments.sql', import.meta.url), 'utf8');
  assert.ok(!/end case/i.test(migration));
  assert.equal((migration.match(/set search_path = ''/g) ?? []).length, 3);
});

const schedule = (months = 24) =>
  buildSchedule({
    priceCents: 6_500_000,
    vatMode: 'STANDARD',
    vatBps: 2100,
    downPaymentCents: 1_000_000,
    months,
    finalCents: null,
    annualRateBps: 0,
    handoverDate: '2026-12-01',
    firstDueDate: '2027-01-01',
  });

test('Бельгия: порог — два неуплаченных взноса и 10 % (5 % при сроке больше трёх лет) цены с НДС, либо весь остаток', () => {
  const rules = installmentRules('BE');
  assert.equal(rules.id, 'BE_PANDWET69');
  assert.equal(rules.source, 'CONTRACT');
  const s = schedule(24);
  /* Цена с НДС 78 650 €, 10 % — 7 865 €. */
  assert.equal(s.installmentPriceCents, 7_865_000);
  assert.equal(rules.base(s), 786_500);
  assert.equal(rules.base(schedule(48)), 393_250);
  const t = rules.thresholds(s);
  assert.equal(t.tenthCents, 786_500);
  assert.ok(t.installmentsNeeded >= 2);
  const share = rules.base(s);
  const remaining = 5_500_000;
  const o = (n, due, cents) => ({ n, dueDate: due, unpaidCents: cents });
  /* Один взнос, даже крупный, — не порог (нужно два), пока это не весь остаток. */
  assert.equal(rules.remedyAllowed([o(1, '2027-01-01', 900_000)], '2027-03-01', share, remaining), false);
  /* Два взноса, не подряд, но меньше доли — не порог. */
  assert.equal(rules.remedyAllowed([o(1, '2027-01-01', 229_167), o(3, '2027-03-01', 229_167)], '2027-03-20', share, remaining), false);
  /* Два и больше и доля достигнута — порог (подряд не требуется). */
  const four = [1, 3, 5, 7].map((n) => o(n, `2027-0${n}-01`, 229_167));
  assert.equal(rules.remedyAllowed(four, '2027-08-01', share, remaining), true);
  /* Весь остаток просрочен — порог при любой сумме. */
  assert.equal(rules.remedyAllowed([o(24, '2028-12-01', 229_167)], '2028-12-02', share, 229_167), true);
  /* В день срока ещё не просрочено. */
  assert.equal(rules.remedyAllowed([o(24, '2028-12-01', 229_167)], '2028-12-01', share, 229_167), false);
});

test('Нидерланды: порог — взнос просрочен два календарных месяца, либо последний взнос или весь остаток', () => {
  const rules = installmentRules('NL');
  assert.equal(rules.id, 'NL_BW7_90');
  assert.deepEqual(rules.thresholds(schedule(24)), { tenthCents: 0, twentiethCents: 0, installmentsNeeded: 1 });
  assert.equal(addMonthsIso('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonthsIso('2027-01-15', 2), '2027-03-15');
  assert.equal(addMonthsIso('2027-11-30', 2), '2028-01-30');
  const o = (n, due, cents) => ({ n, dueDate: due, unpaidCents: cents });
  const base = rules.base(schedule(24));
  /* Два взноса по месяцу — ещё не порог; один взнос два месяца — порог. */
  assert.equal(rules.remedyAllowed([o(1, '2027-01-01', 229_167), o(2, '2027-02-01', 229_167)], '2027-02-28', base, 5_500_000), false);
  assert.equal(rules.remedyAllowed([o(1, '2027-01-01', 229_167)], '2027-02-28', base, 5_500_000), false);
  assert.equal(rules.remedyAllowed([o(1, '2027-01-01', 229_167)], '2027-03-01', base, 5_500_000), true);
  /* Последний взнос (весь остаток) — со дня после срока. */
  assert.equal(rules.remedyAllowed([o(24, '2028-12-01', 229_167)], '2028-12-02', base, 229_167), true);
  assert.equal(rules.remedyAllowed([o(1, '2027-01-01', 0)], '2027-06-01', base, 5_500_000), false);
});

test('законная ставка процентов за просрочку — с датами: BE 10,50 % на 2-е полугодие 2026, NL 10,4 % с 01.07.2026', () => {
  assert.equal(statutoryLateInterestBps('BE', '2026-11-25'), 1050);
  assert.equal(statutoryLateInterestBps('be', '2026-07-01'), 1050);
  assert.equal(statutoryLateInterestBps('NL', '2026-12-31'), 1040);
  /* До и после известного срока — неизвестно, число не выдумывается. */
  assert.equal(statutoryLateInterestBps('BE', '2026-06-30'), null);
  assert.equal(statutoryLateInterestBps('NL', '2027-01-01'), null);
  assert.equal(statutoryLateInterestBps('FI', '2026-11-25'), null);
  for (const code of COUNTRIES) for (const r of STATUTORY_LATE_INTEREST[code]) assert.ok(r.source && r.from <= r.to, code);
});

/* Входные данные договора — так, как их собирает contract.ts для nl-BE / nl-NL. */
function money(intl) {
  return (cents) => new Intl.NumberFormat(intl, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(cents / 100);
}
function input(intl, seller, buyer, over = {}) {
  const m = money(intl);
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
    number: 'OS-2026-00051',
    date: day(2026, 11, 25),
    seller: { name: 'Transport Peeters BV', businessId: '0417497106', address: seller, vatRegistered: true, email: 's@voorbeeld.be', phone: '' },
    buyer: { name: 'Logistique Dupont SRL', businessId: '0202239951', address: buyer, vatRegistered: true, email: 'b@exemple.be', phone: '' },
    vehicle: { make: 'DAF XF', plate: '1-ABC-123', odometer: '420.000 km' },
    price: {
      net: m(6_500_000),
      vatLabel: '',
      vat: m(1_365_000),
      gross: m(7_865_000),
      downGross: m(2_365_000),
      rest: m(5_500_000),
      interestTotal: null,
      installmentPrice: m(7_865_000),
      tenth: m(786_500),
      twentieth: m(786_500),
      creditClaim: m(5_500_000),
      totalPayable: m(7_865_000),
    },
    vatMode: 'STANDARD',
    months: 24,
    ratePercent: null,
    handover: day(2026, 12, 1),
    schedule: [],
    vatPercent: '21',
    down: m(1_000_000),
    firstInvoiceNumber: null,
    plan,
    planTotals: { principal: m(5_500_000), interest: '–', all: m(7_865_000), instalments: m(5_500_000) },
    dueDay: 1,
    ...over,
  };
}

const ANTWERPEN = 'Scheldelaan 450, 2040 Antwerpen';
const GENT = 'Haven 1, 9000 Gent';
const LIEGE = 'Rue de la Gare 12, 4000 Liège';
const NAMUR = 'Avenue Prince de Liège 7, 5100 Namur';
const BRUSSEL = 'Koning Albert II-laan 27, 1030 Schaarbeek';

test('Бельгия: регион по индексу и язык договора — оба во Фландрии nl, оба в Валлонии fr, иначе оба текста', () => {
  assert.equal(beRegion(ANTWERPEN), 'VL');
  assert.equal(beRegion(LIEGE), 'WAL');
  assert.equal(beRegion('Chaussée 3, 1300 Wavre'), 'WAL');
  assert.equal(beRegion(BRUSSEL), 'BXL');
  /* Номер дома раньше индекса не мешает: берётся последнее число. */
  assert.equal(beRegion('Haven 1227, Scheldelaan 450, 2040 Antwerpen'), 'VL');
  assert.equal(beRegion(''), null);
  const p = (a, b) => ({ seller: { address: a }, buyer: { address: b } });
  assert.deepEqual(beContractLanguages(p(ANTWERPEN, GENT)), ['nl']);
  assert.deepEqual(beContractLanguages(p(LIEGE, NAMUR)), ['fr']);
  assert.deepEqual(beContractLanguages(p(ANTWERPEN, LIEGE)), ['nl', 'fr']);
  assert.deepEqual(beContractLanguages(p(BRUSSEL, BRUSSEL)), ['nl', 'fr']);
  assert.deepEqual(beContractLanguages(p('', GENT)), ['nl', 'fr']);
});

test('договор Бельгии: текст шаблона с данными сделки, оговорка до передачи, Peppol, порог 10 %, без пустых сумм', () => {
  const nl = contractPlainText(COUNTRY_CONTRACTS.BE_AFBETALING.build(input('nl-BE', ANTWERPEN, GENT))).replace(/[  ]/g, ' ');
  assert.ok(nl.includes('KOOPOVEREENKOMST OP AFBETALING MET EIGENDOMSVOORBEHOUD'));
  assert.ok(!nl.includes('CONTRAT DE VENTE'));
  assert.ok(nl.includes('Overeenkomst nr. OS-2026-00051 · Datum 25.11.2026'));
  assert.ok(nl.includes('Dit beding is schriftelijk opgesteld vóór de levering van het voertuig.'));
  assert.ok(nl.includes('gestructureerde elektronische factuur via het Peppol-netwerk'));
  assert.ok(nl.includes('Nationaal Pandregister'));
  assert.ok(nl.includes('ten minste twee termijnen') && nl.includes('ten minste 10 procent'));
  assert.ok(nl.includes('10 procent van de totale afbetalingsprijs van deze overeenkomst bedraagt 7.865,00 EUR.'));
  assert.ok(nl.includes('Btw 21 % op 65.000,00: 13.650,00'));
  assert.ok(nl.includes('Directie Inschrijvingen Voertuigen (DIV)'));
  assert.ok(!nl.includes('€'), 'суммы — с EUR словом, без знака');
  const fr = contractPlainText(COUNTRY_CONTRACTS.BE_AFBETALING.build(input('nl-BE', LIEGE, NAMUR))).replace(/[  ]/g, ' ');
  assert.ok(fr.includes('CONTRAT DE VENTE À TEMPÉRAMENT AVEC RÉSERVE DE PROPRIÉTÉ'));
  assert.ok(!fr.includes('KOOPOVEREENKOMST'));
  assert.ok(fr.includes('La présente clause est établie par écrit avant la livraison du véhicule.'));
  assert.ok(fr.includes('via le réseau Peppol') && fr.includes('Registre national des gages'));
  const both = contractPlainText(COUNTRY_CONTRACTS.BE_AFBETALING.build(input('nl-BE', ANTWERPEN, LIEGE)));
  assert.ok(both.includes('KOOPOVEREENKOMST OP AFBETALING') && both.includes('CONTRAT DE VENTE À TEMPÉRAMENT'));
  assert.ok(both.includes('beide teksten zijn gelijkwaardig') && both.includes('les deux textes font également foi'));
  /* Срок больше трёх лет — 5 %. */
  const long = contractPlainText(COUNTRY_CONTRACTS.BE_AFBETALING.build(input('nl-BE', ANTWERPEN, GENT, { months: 48 })));
  assert.ok(long.includes('ten minste 5 procent'));
  assert.equal(COUNTRY_CONTRACTS.BE_AFBETALING.intl, 'nl-BE');
});

test('договор Нидерландов: huurkoop, статья 5 об оговорке, PDF с согласия покупателя, порог два месяца', () => {
  const text = contractPlainText(COUNTRY_CONTRACTS.NL_HUURKOOP.build(input('nl-NL', 'Europaweg 875, 3199 LD Rotterdam', 'Pieter Hoebeeweg 46, 3316 BT Dordrecht'))).replace(/[  ]/g, ' ');
  assert.ok(text.includes('HUURKOOPOVEREENKOMST BEDRIJFSVOERTUIG'));
  assert.ok(text.includes('DE EIGENDOM VAN HET VOERTUIG GAAT PAS OP DE KOPER OVER'));
  assert.ok(text.includes('5. Eigendomsvoorbehoud, tenaamstelling en gebruik'));
  assert.ok(text.includes('artikel 3:92 BW; huurkoop in de zin van artikel 7:84 lid 3 onder b BW'));
  assert.ok(text.includes('Koper aanvaardt dat facturen en termijnnota’s elektronisch in pdf-formaat worden uitgereikt'));
  assert.ok(text.includes('ten minste twee maanden achterstallig'));
  assert.ok(text.includes('kentekencard') && text.includes('tenaamstellingscode'));
  assert.ok(text.includes('volledige verrekening plaats (artikel 7:92 BW)'));
  assert.ok(text.includes('Omzetbelasting 21% over 65.000,00: 13.650,00'));
  assert.equal(COUNTRY_CONTRACTS.NL_HUURKOOP.intl, 'nl-NL');
});

test('счета: Бельгия — PDF-копия, законный счёт через Peppol; Нидерланды — PDF с согласия покупателя; взносы — без НДС', () => {
  const be = invoiceTexts('BE');
  const nl = invoiceTexts('NL');
  assert.equal(be.country, 'BE');
  assert.equal(nl.country, 'NL');
  const args = { down: '10.000 €', vat: '13.650 €', rest: '55.000 €', months: 24, contract: 'OS-2026-00051', vatMode: 'STANDARD' };
  assert.ok(be.labels.title.includes('KOPIE / COPIE'));
  assert.ok(be.first.note(args).includes('Peppol') && be.first.note(args).includes('Hermes'));
  assert.ok(be.first.note(args).includes('Deze PDF is een kopie'));
  assert.ok(be.credit.note({ original: 'F-1', originalDate: '01.12.2026', contract: 'OS-1', refund: null }).includes('Peppol'));
  assert.ok(nl.first.note(args).includes('art. 35b'));
  assert.ok(!nl.first.note(args).includes('Peppol'));
  for (const tx of [be, nl]) {
    assert.equal(tx.notice, null);
    assert.equal(tx.paymentDoc.noVat, true);
    assert.equal(plainDoc(tx, 'PAYMENT'), tx.paymentDoc);
    assert.ok(tx.payment.interestLine.includes('btw'));
  }
  assert.equal(be.paymentDoc.number({ contract: 'OS-2026-00051', n: 3 }), 'BV-OS-2026-00051-03');
  assert.equal(nl.paymentDoc.number({ contract: 'OS-2026-00051', n: 12 }), 'TN-OS-2026-00051-12');
  assert.ok(nl.payment.note({ firstNumber: '2026-17' }).includes('geen factuur in de zin van art. 35a'));
});

test('письма после порога: Бельгия — на двух языках договора, Нидерланды — по-нидерландски', () => {
  const party = (name) => ({ name, businessId: '0417497106', address: 'Haven 1, 9000 Gent', email: 'x@y.be' });
  const base = {
    date: '01.03.2027',
    contract: { number: 'OS-2026-00051', date: '25.11.2026' },
    vehicle: 'DAF XF 1-ABC-123',
    seller: party('Transport Peeters BV'),
    buyer: party('Logistique Dupont SRL'),
    overdue: [{ n: 2, due: '01.02.2027', amount: '2.291,67 €' }],
    total: '2.291,67 €',
    iban: 'BE71 0961 2345 6769',
  };
  const beGrace = contractPlainText(noticeLetter({ ...base, step: 'GRACE', rules: 'BE_PANDWET69', deadline: '18.03.2027', grace: null }));
  assert.ok(beGrace.includes('INGEBREKESTELLING / MISE EN DEMEURE') && beGrace.includes('18.03.2027'));
  assert.ok(beGrace.includes('artikel 5.231') && beGrace.includes('article 5.231'));
  const nlFinal = contractPlainText(noticeLetter({ ...base, step: 'WITHDRAWAL', rules: 'NL_BW7_90', deadline: null, grace: { date: '01.03.2027', deadline: '16.03.2027' } }));
  assert.ok(nlFinal.includes('VERKLARING VAN ONTBINDING') && nlFinal.includes('artikel 7:90 BW') && nlFinal.includes('16.03.2027'));
  assert.equal(defaultStepPlan('BE').grace.days, 15);
  assert.equal(defaultStepPlan('NL').grace.days, 14);
  assert.equal(defaultStepPlan('NL').final.term, 'ontbinding');
});

test('тексты кабинета: все поля на двенадцати языках, главные оговорки страны на месте', () => {
  for (const code of COUNTRIES) {
    const keys = Object.keys(LAW_TEXTS[code].en).sort();
    for (const l of locales) {
      const t = LAW_TEXTS[code][l];
      assert.deepEqual(Object.keys(t).sort(), keys, `${code}/${l}`);
      for (const [k, v] of Object.entries(t)) {
        if (Array.isArray(v)) for (const x of v) assert.ok(x.trim().length > 20, `${code}/${l}/${k}`);
        else assert.ok(typeof v === 'string' && v.trim().length > 10, `${code}/${l}/${k}`);
      }
      assert.ok(t.thresholdTitle.includes('{plate}'), `${code}/${l}`);
      /* Ни слова о финском законе и финских органах. */
      for (const v of Object.values(t).flat()) assert.ok(!/Traficom|91\/1966|osamaksukauppalaki|ulosottomies/i.test(v), `${code}/${l}: финский термин`);
      /* НДС при возврате — к местному бухгалтеру (оговорка и расчёт). */
      assert.ok(t.listingNote.includes('RAHTIS'), `${code}/${l}`);
      assert.ok(t.settlement.includes('RAHTIS'), `${code}/${l}`);
    }
  }
  for (const l of locales) {
    const be = LAW_TEXTS.BE[l];
    for (const ph of ['{tenth}', '{needed}']) assert.ok(be.thresholdsText.includes(ph), `BE/${l}: ${ph}`);
    assert.ok(/Peppol/.test(be.invoiceNote) && /Peppol/.test(be.listingNote) && /Hermes/.test(be.invoiceNote), `BE/${l}`);
    assert.ok(/10[.,]50/.test(be.invoiceNote) && /10[.,]50/.test(be.threshold), `BE/${l}: ставка`);
    assert.ok(/Pandregister|Registre national des gages/.test(be.checkBefore[1]), `BE/${l}`);
    assert.ok(be.checkBefore[0].includes('69'), `BE/${l}: оговорка до передачи`);
    assert.ok(/XX\.194/.test(be.threshold), `BE/${l}: банкротство`);
    assert.ok(/DIV/.test(be.checkRegister) && /gebruiker|utilisateur/.test(be.checkRegister), `BE/${l}`);
    const nl = LAW_TEXTS.NL[l];
    assert.ok(/3:86/.test(nl.listingNote) && /3:86/.test(nl.checkBefore[0]) && /RDW/.test(nl.listingNote), `NL/${l}: риск 3:86`);
    assert.ok(/verstrekkingsvoorbehoud/.test(nl.checkBefore[0]), `NL/${l}`);
    assert.ok(/35b/.test(nl.invoiceNote) && /10[.,]4/.test(nl.invoiceNote), `NL/${l}`);
    assert.ok(/7:92/.test(nl.settlement) && /belastingadviseur/.test(nl.settlement), `NL/${l}`);
    assert.ok(/houder/.test(nl.checkRegister) && /kentekencard/.test(nl.checkRegister), `NL/${l}`);
    assert.ok(!/\{tenth\}|\{twentieth\}/.test(nl.thresholdsText), `NL/${l}: доли цены нет`);
  }
});

const fullBase = () => ({
  nav: 'NAV',
  intro: 'FI intro',
  introSeller: 'FI introSeller',
  notAllowed: 'FI notAllowed',
  listing: { vatFixed: 'FI vat', price: 'P' },
  deal: { title: 'T', contract: 'FI contract', nextSteps: 'FI nextSteps', invoice: 'First invoice (PDF)', invoiceMissing: 'FI missing {reason}' },
  invoiceReasons: { NO_IBAN: 'no iban', UNSENT: 'FI unsent' },
  notify: {
    thresholdTitle: 'FI tt', thresholdBody: 'FI tb', paidOffBody: 'FI pob', overdueTitle: 'OT',
    agreedBody: 'FI agreed', overdueBody: 'FI overdue', noIbanTitle: 'FI nit', noIbanBody: 'FI nib', terminatedBody: 'FI term',
  },
  termination: {
    hint: 'FI hint', reasons: { REPOSSESSED: 'FI rep', AGREEMENT: 'FI agr' }, settlement: 'FI set', title: 'TT',
    confirm: 'FI conf', stopped: 'FI stop', paidFirst: 'FI pf', invoicedUnpaid: 'FI iu', notInvoiced: 'FI ni',
  },
  stage3: {
    checklist: ['c0', 'c1', 'FI c2', 'FI c3', 'c4'], remedy: 'FI remedy', payoff: 'FI payoff', paidOff: 'FI paidOff', confirm: 'C',
    firstPaid: 'FI fp', firstUnpaid: 'FI fu', markFirstPaid: 'FI mfp', cancelCredit: 'FI cc', creditNote: 'FI cn', creditMissing: 'FI cm', makeCredit: 'FI mc', colInvoice: 'FI ci',
  },
});

test('кабинет: оговорка страны (listingNote) у BE и NL, чек-лист с оговоркой до передачи и риском RDW; слова о счетах платформы — прежние', () => {
  const b = fullBase();
  for (const code of COUNTRIES) {
    for (const l of locales) {
      const c = withCountryTexts(b, l, code);
      assert.equal(c.country.listingNote, LAW_TEXTS[code][l].listingNote, `${code}/${l}`);
      assert.equal(c.country.sellerInvoices, undefined, `${code}/${l}`);
      assert.equal(c.deal.invoice, 'First invoice (PDF)', `${code}/${l}`);
      assert.equal(c.termination.settlement, LAW_TEXTS[code][l].settlement);
    }
  }
  const be = withCountryTexts(b, 'en', 'BE');
  const B = LAW_TEXTS.BE.en;
  assert.deepEqual(be.stage3.checklist, ['c0', 'c1', ...B.checkBefore, B.checkRegister, B.checkInsurance, 'c4']);
  const nl = withCountryTexts(b, 'nl', 'NL');
  const N = LAW_TEXTS.NL.nl;
  assert.deepEqual(nl.stage3.checklist, ['c0', 'c1', N.checkBefore[0], N.checkRegister, N.checkInsurance, 'c4']);
  /* У других стран без listingNote ничего не появилось. */
  for (const code of ['EE', 'LV', 'SE', 'DK', 'LT', 'DE']) assert.equal(withCountryTexts(b, 'en', code).country.listingNote, undefined, code);
  assert.deepEqual(b, fullBase());
});

test('открытая страница калькулятора: у BE и NL — оговорка страны (НДС при возврате не считается), у Германии — нет', () => {
  /* Основной текст страницы — заглушка той же формы (как в installmentCountryView.test.mjs). */
  const base = {
    lede: 'FI lede',
    disclaimer: 'FI',
    f: { vatModes: { STANDARD: 'FI 25,5 %' }, rateHint: 'FI rate' },
    r: { firstInvoice: 'First invoice', firstInvoiceHint: 'FI hint', thresholdsTitle: 'FI law', thresholdsText: 'FI {tenth}', scenarioText: 'FI' },
    how: [1, 2, 3, 4, 5].map((n) => ({ title: `T${n}`, text: `FI ${n}` })),
    faq: [{ q: 'FI q', a: 'FI a' }],
  };
  for (const l of ['en', 'nl', 'fr']) {
    for (const code of COUNTRIES) {
      const view = installmentCountryView(base, l, code, 'VAT');
      assert.equal(view.calc.code, code);
      assert.equal(view.calc.note, LAW_TEXTS[code][l].listingNote, `${code}/${l}`);
      assert.equal(view.calc.vatBps, 2100);
    }
    assert.equal(installmentCountryView(base, l, 'DE', 'VAT').calc.note, undefined);
  }
});
