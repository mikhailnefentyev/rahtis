/*
 * Выгрузка Peppol BIS Billing 3.0 (UBL 2.1): структура по XSD UBL 2.1
 * (xmllint-wasm, схемы OASIS os-UBL-2.1 xsdrt в ./schemas), правила BIS,
 * которые проверяет validateUbl, и перевод строки счёта RAHTIS. Полного
 * Schematron BIS 3.0 офлайн нет — его проверяет программа перевозчика или
 * Hermes при отправке. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  amount,
  belgianStructuredReference,
  buildUbl,
  CUSTOMIZATION_ID,
  isBelgianStructuredReference,
  peppolEndpoint,
  PROFILE_ID,
  ublTotals,
  validateUbl,
  validBelgianEnterprise,
  xmlEscape,
} from './ubl.ts';
import { belgianPeppolRequired, carrierInvoiceUbl, splitAddress, vatCategoryFor } from './carrierInvoice.ts';
import { paymentReference } from '../../sites/invoice.ts';

const SCHEMA_DIR = fileURLToPath(new URL('./schemas/', import.meta.url));
const schemaFiles = ['common', 'maindoc'].flatMap((dir) =>
  readdirSync(path.join(SCHEMA_DIR, dir)).map((name) => ({
    fileName: `${dir}/${name}`,
    contents: readFileSync(path.join(SCHEMA_DIR, dir, name), 'utf8'),
  })),
);

async function xsd(xml, kind) {
  const { validateXML } = await import('xmllint-wasm');
  const main = schemaFiles.find((f) => f.fileName === `maindoc/UBL-${kind}-2.1.xsd`);
  const result = await validateXML({
    xml: [{ fileName: 'document.xml', contents: xml }],
    schema: [main],
    preload: schemaFiles.filter((f) => f !== main),
    maxMemoryPages: 4096,
  });
  return { valid: result.valid, errors: result.errors.map((e) => e.rawMessage) };
}

/* Бельгийский перевозчик → бельгийский заказчик, 21 %. Номера — Proximus и AB InBev (сверены в KBO/VIES 25.11.2026). */
const beDoc = () => ({
  kind: 'INVOICE',
  number: '2026-0007',
  issueDate: '2026-11-25',
  dueDate: '2026-12-09',
  currency: 'EUR',
  buyerReference: 'PO-4711',
  seller: {
    name: 'Transport Peeters NV',
    country: 'BE',
    street: 'Scheldelaan 450',
    postalCode: '2040',
    city: 'Antwerpen',
    vatId: 'BE0202239951',
    companyId: '0202.239.951',
    email: 'factuur@peeters.be',
  },
  buyer: { name: 'NV Anheuser-Busch InBev', country: 'BE', street: 'Grote Markt 1', postalCode: '1000', city: 'Brussel', vatId: 'BE0417497106', companyId: '0417497106' },
  lines: [
    { name: 'R-1001 · Antwerpen - Gent', quantity: 1, unitCode: 'C62', unitPriceCents: 45_000, amountCents: 45_000, vatCategory: 'S', vatBps: 2100, date: '2026-11-20' },
    { name: 'Wachttijd & <laden>', quantity: 1.5, unitCode: 'HUR', unitPriceCents: 6_000, amountCents: 9_000, vatCategory: 'S', vatBps: 2100, date: '2026-11-20' },
  ],
  payment: { iban: 'BE68 5390 0754 7034', reference: belgianStructuredReference('2026-0007'), accountName: 'Transport Peeters NV' },
});

test('счёт BE → BE: проходит XSD UBL 2.1 и правила BIS без замечаний', async () => {
  const doc = beDoc();
  assert.deepEqual(validateUbl(doc), []);
  const xml = buildUbl(doc);
  const result = await xsd(xml, 'Invoice');
  assert.equal(result.valid, true, result.errors.join('\n'));
  assert.ok(xml.includes(`<cbc:CustomizationID>${CUSTOMIZATION_ID}</cbc:CustomizationID>`));
  assert.ok(xml.includes(`<cbc:ProfileID>${PROFILE_ID}</cbc:ProfileID>`));
  assert.ok(xml.includes('<cbc:EndpointID schemeID="0208">0202239951</cbc:EndpointID>'));
  assert.ok(xml.includes('<cbc:EndpointID schemeID="0208">0417497106</cbc:EndpointID>'));
  assert.ok(xml.includes('<cbc:CompanyID schemeID="0208">0202239951</cbc:CompanyID>'));
  assert.ok(xml.includes('<cbc:PaymentMeansCode name="SEPA credit transfer">58</cbc:PaymentMeansCode>'));
  assert.ok(xml.includes('<cbc:ID>BE68539007547034</cbc:ID>'));
  assert.ok(xml.includes('Wachttijd &amp; &lt;laden&gt;'));
  /* 540 € + 21 % = 113,40 €. */
  assert.ok(xml.includes('<cbc:TaxAmount currencyID="EUR">113.40</cbc:TaxAmount>'));
  assert.ok(xml.includes('<cbc:PayableAmount currencyID="EUR">653.40</cbc:PayableAmount>'));
  assert.ok(xml.includes('<cbc:InvoicedQuantity unitCode="HUR">1.5</cbc:InvoicedQuantity>'));
  assert.ok(!/<(\w+:\w+)[^>]*><\/\1>/.test(xml), 'пустых элементов нет (PEPPOL-EN16931-R008)');
});

test('кредит-нота: XSD CreditNote, срок — в PaymentMeans, ссылка на исходный счёт', async () => {
  const doc = { ...beDoc(), kind: 'CREDIT_NOTE', number: '2026-0008', preceding: { number: '2026-0007', issueDate: '2026-11-25' } };
  const xml = buildUbl(doc);
  const result = await xsd(xml, 'CreditNote');
  assert.equal(result.valid, true, result.errors.join('\n'));
  assert.ok(xml.includes('<cbc:CreditNoteTypeCode>381</cbc:CreditNoteTypeCode>'));
  assert.ok(xml.includes('<cbc:PaymentDueDate>2026-12-09</cbc:PaymentDueDate>'));
  assert.ok(xml.includes('<cac:InvoiceDocumentReference><cbc:ID>2026-0007</cbc:ID>'));
  assert.ok(!xml.includes('<cbc:DueDate>'));
  assert.ok(xml.includes('<cbc:CreditedQuantity'));
});

test('reverse charge FI → NL: AE, 0 %, VATEX-EU-AE, KVK как адрес покупателя; XSD', async () => {
  const doc = {
    ...beDoc(),
    seller: { name: 'Kuljetus Oy', country: 'FI', street: 'Satamatie 1', postalCode: '00980', city: 'Helsinki', vatId: 'FI12345678', companyId: '1234567-8' },
    buyer: { name: 'Bas Kooij Transport B.V.', country: 'NL', street: 'Pieter Hoebeeweg 46', postalCode: '3316 BT', city: 'Dordrecht', vatId: 'NL815801981B01', companyId: '24395749' },
    lines: [{ name: 'Helsinki - Rotterdam', quantity: 1, unitCode: 'C62', unitPriceCents: 180_000, amountCents: 180_000, vatCategory: 'AE', vatBps: 0 }],
    payment: { iban: 'FI2112345600000785', reference: 'RF18539007547034' },
  };
  assert.deepEqual(validateUbl(doc), []);
  const xml = buildUbl(doc);
  assert.equal((await xsd(xml, 'Invoice')).valid, true);
  assert.ok(xml.includes('<cbc:EndpointID schemeID="0216">003712345678</cbc:EndpointID>'));
  assert.ok(xml.includes('<cbc:EndpointID schemeID="0106">24395749</cbc:EndpointID>'));
  assert.ok(xml.includes('<cbc:TaxExemptionReasonCode>VATEX-EU-AE</cbc:TaxExemptionReasonCode>'));
  assert.ok(xml.includes('<cbc:TaxAmount currencyID="EUR">0.00</cbc:TaxAmount>'));
});

test('вне ЕС (O): номеров НДС в документе нет (BR-O-02), процента нет', async () => {
  const doc = {
    ...beDoc(),
    buyer: { name: 'Norsk Frakt AS', country: 'NO', street: 'Havnegata 1', postalCode: '0150', city: 'Oslo', vatId: null, companyId: '923609016' },
    lines: [{ name: 'Antwerpen - Oslo', quantity: 1, unitCode: 'C62', unitPriceCents: 200_000, amountCents: 200_000, vatCategory: 'O', vatBps: 0 }],
  };
  const xml = buildUbl(doc);
  assert.equal((await xsd(xml, 'Invoice')).valid, true);
  assert.ok(!xml.includes('<cac:PartyTaxScheme>'));
  assert.ok(xml.includes('<cbc:EndpointID schemeID="0192">923609016</cbc:EndpointID>'));
  assert.ok(xml.includes('VATEX-EU-O'));
});

test('правила: обязательные элементы, адреса, ссылка покупателя, R120', () => {
  const rules = (doc) => validateUbl(doc).map((i) => i.rule);
  assert.ok(rules({ ...beDoc(), number: '' }).includes('BR-02'));
  assert.ok(rules({ ...beDoc(), lines: [] }).includes('BR-16'));
  assert.ok(rules({ ...beDoc(), buyerReference: null }).includes('PEPPOL-EN16931-R003'));
  assert.ok(!rules({ ...beDoc(), buyerReference: null, orderReference: 'PO-1' }).includes('PEPPOL-EN16931-R003'));
  assert.ok(rules({ ...beDoc(), buyer: { ...beDoc().buyer, companyId: null, vatId: null } }).includes('PEPPOL-EN16931-R010'));
  assert.ok(rules({ ...beDoc(), seller: { ...beDoc().seller, name: '' } }).includes('BR-06'));
  assert.ok(rules({ ...beDoc(), seller: { ...beDoc().seller, endpoint: { scheme: '0208', id: '0202239950' } } }).includes('PEPPOL-COMMON-R043'));
  const bad = beDoc();
  bad.lines[1] = { ...bad.lines[1], quantity: 0.83, unitPriceCents: 9500, amountCents: 7917 };
  assert.ok(rules(bad).includes('PEPPOL-EN16931-R120'));
  assert.ok(rules({ ...beDoc(), dueDate: null }).includes('BR-CO-25'));
  assert.ok(!rules({ ...beDoc(), dueDate: null, paymentTerms: '14 dagen' }).includes('BR-CO-25'));
  const ae = { ...beDoc(), seller: { ...beDoc().seller, vatId: null }, lines: [{ ...beDoc().lines[0], vatCategory: 'AE', vatBps: 0 }] };
  assert.ok(rules(ae).includes('BR-AE-02'));
  assert.ok(rules({ ...beDoc(), lines: [{ ...beDoc().lines[0], vatBps: 0 }] }).includes('BR-S-05'));
  assert.ok(rules({ ...beDoc(), lines: [{ ...beDoc().lines[0], vatCategory: 'E', vatBps: 0 }] }).includes('BR-E-10'));
  assert.ok(rules({ ...beDoc(), payment: { iban: '' } }).includes('BR-61'));
});

test('правила NL-R для нидерландского продавца', () => {
  const nl = {
    ...beDoc(),
    seller: { name: 'Van Duijn B.V.', country: 'NL', street: null, postalCode: '2678 AG', city: 'De Lier', vatId: 'NL009123337B01', companyId: null },
    buyer: { name: 'Klant B.V.', country: 'NL', street: 'Kade 1', postalCode: null, city: 'Rotterdam', vatId: 'NL815801981B01', companyId: '24395749' },
  };
  const rules = validateUbl(nl).map((i) => i.rule);
  for (const r of ['NL-R-002', 'NL-R-003', 'NL-R-004']) assert.ok(rules.includes(r), r);
  assert.ok(validateUbl({ ...nl, kind: 'CREDIT_NOTE' }).some((i) => i.rule === 'NL-R-001'));
});

test('итоги BR-CO: налог по каждой паре «категория — ставка»', () => {
  const doc = beDoc();
  doc.lines.push({ name: 'Brug', quantity: 1, unitCode: 'C62', unitPriceCents: 1001, amountCents: 1001, vatCategory: 'S', vatBps: 600 });
  const t = ublTotals(doc);
  assert.equal(t.subtotals.length, 2);
  assert.equal(t.taxCents, 11_340 + 60);
  assert.equal(t.payableCents, t.taxInclusiveCents);
  assert.equal(ublTotals({ ...doc, prepaidCents: 10_000 }).payableCents, t.taxInclusiveCents - 10_000);
});

test('номера: KBO mod 97, схемы EAS, OGM/VCS', () => {
  assert.ok(validBelgianEnterprise('0202239951'));
  assert.ok(validBelgianEnterprise('0417497106'));
  assert.ok(!validBelgianEnterprise('0417497107'));
  assert.deepEqual(peppolEndpoint('BE', '417.497.106'), { scheme: '0208', id: '0417497106' });
  assert.deepEqual(peppolEndpoint('NL', null, 'NL815801981B01'), { scheme: '9944', id: 'NL815801981B01' });
  assert.deepEqual(peppolEndpoint('DE', 'HRB 123', 'DE300536616'), { scheme: '9930', id: 'DE300536616' });
  assert.deepEqual(peppolEndpoint('SE', '556036-0793'), { scheme: '0007', id: '5560360793' });
  assert.equal(peppolEndpoint('PL', '123', null), null);
  /* 0020260007 mod 97 = 5 → +++002/0260/00705+++ */
  assert.equal(belgianStructuredReference('2026-0007'), '+++002/0260/00705+++');
  assert.ok(isBelgianStructuredReference('+++002/0260/00705+++'));
  assert.ok(isBelgianStructuredReference('+++090/9337/55493+++'));
  assert.ok(!isBelgianStructuredReference('+++002/0260/00706+++'));
  /* Остаток 0 → контрольные 97. */
  assert.match(belgianStructuredReference('97'), /97\+\+\+$/);
  /* Бельгийскому продавцу ссылка платежа — OGM, остальным не-FI — по-прежнему RF. */
  assert.equal(paymentReference('2026-0007', 'BE'), '+++002/0260/00705+++');
  assert.match(paymentReference('2026-0007', 'NL'), /^RF\d{2}/);
});

test('экранирование и суммы', () => {
  assert.equal(xmlEscape(`A&B <"x"> 'y'\u0001`), 'A&amp;B &lt;&quot;x&quot;&gt; &apos;y&apos;');
  assert.equal(amount(5), '0.05');
  assert.equal(amount(123456), '1234.56');
  assert.equal(amount(-250), '-2.50');
});

/* Строка счёта RAHTIS: как её пишет lib/invoices/freight.ts. */
const freightRow = () => ({
  kind: 'FREIGHT',
  number: '2026-0012',
  reference: belgianStructuredReference('2026-0012'),
  issued_on: '2026-11-23',
  due_on: '2026-12-07',
  period_from: '2026-11-16',
  period_to: '2026-11-20',
  seller: { name: 'Transport Peeters NV', business_id: '0202239951', vat_id: 'BE0202239951', iban: 'BE68539007547034', address: 'Scheldelaan 450, 2040 Antwerpen', email: 'factuur@peeters.be' },
  customer: { name: 'NV Anheuser-Busch InBev', business_id: '0417497106', vat_id: 'BE0417497106', address: 'Grote Markt 1, 1000 Brussel', email: 'ap@ab-inbev.com', reference: null },
  lines: [
    { date: '2026-11-17', text: 'R-1001 · Antwerpen - Gent · 1-ABC-123', quantity: 1, unit: 'kpl', unitCents: 45_000, amountCents: 45_000, orderId: 'a' },
    { date: '2026-11-17', text: 'R-1001 · odotus / waiting', quantity: 1, unit: 'kpl', unitCents: 4_000, amountCents: 4_000, orderId: 'a' },
  ],
  net_cents: 49_000,
  vat_bps: 2100,
  vat_cents: 10_290,
  total_cents: 59_290,
  currency: 'EUR',
});

test('строка счёта за перевозки → UBL: суммы как в PDF, адрес разобран, XSD', async () => {
  const { doc, issues } = carrierInvoiceUbl(freightRow(), { sellerCountry: 'BE', buyerCountry: 'BE' });
  assert.deepEqual(issues, []);
  assert.equal(doc.seller.postalCode, '2040');
  assert.equal(doc.seller.city, 'Antwerpen');
  assert.equal(doc.buyer.street, 'Grote Markt 1');
  assert.equal(doc.buyerReference, '2026-0012');
  assert.equal((await xsd(buildUbl(doc), 'Invoice')).valid, true);
});

test('счёт объекта: часы «0:50» — точное количество, R120 сходится', () => {
  const row = {
    ...freightRow(),
    kind: 'SITE',
    lines: [{ date: '2026-11-17', text: 'Kuljettaja · ABC-123', quantity: 0.83, quantityText: '0:50 h', unit: 'h', unitCents: 9_500, amountCents: 7_917 }],
    net_cents: 7_917,
    vat_cents: 1_663,
    total_cents: 9_580,
  };
  const { doc, issues } = carrierInvoiceUbl(row, { sellerCountry: 'BE', buyerCountry: 'BE' });
  assert.deepEqual(issues, []);
  assert.equal(doc.lines[0].quantity, 0.8333);
  assert.equal(doc.lines[0].unitCode, 'HUR');
});

test('reverse charge и кредит-нота из строки; расхождение сумм — RAHTIS-TOTALS', () => {
  const ae = { ...freightRow(), vat_bps: 0, vat_cents: 0, total_cents: 49_000, customer: { ...freightRow().customer, vat_id: 'NL815801981B01', business_id: '24395749', address: 'Pieter Hoebeeweg 46, 3316 BT Dordrecht, NL' } };
  const { doc, issues } = carrierInvoiceUbl(ae, { sellerCountry: 'BE', buyerCountry: 'NL' });
  assert.deepEqual(issues, []);
  assert.equal(doc.lines[0].vatCategory, 'AE');
  assert.equal(doc.buyer.postalCode, '3316 BT');
  assert.equal(doc.buyer.city, 'Dordrecht');

  const credit = { ...freightRow(), lines: freightRow().lines.map((l) => ({ ...l, unitCents: -l.unitCents, amountCents: -l.amountCents })), net_cents: -49_000, vat_cents: -10_290, total_cents: -59_290 };
  const c = carrierInvoiceUbl(credit, { sellerCountry: 'BE', buyerCountry: 'BE', preceding: { number: '2026-0011' } });
  assert.equal(c.doc.kind, 'CREDIT_NOTE');
  assert.equal(c.doc.lines[0].amountCents, 45_000);
  assert.deepEqual(c.issues, []);

  const broken = carrierInvoiceUbl({ ...freightRow(), vat_cents: 10_000 }, { sellerCountry: 'BE', buyerCountry: 'BE' });
  assert.ok(broken.issues.some((i) => i.rule === 'RAHTIS-TOTALS'));
});

test('категория НДС, адреса, пометка Peppol для BE → BE', () => {
  assert.equal(vatCategoryFor(2100, 'BE', 'BE'), 'S');
  assert.equal(vatCategoryFor(0, 'FI', 'BE'), 'AE');
  assert.equal(vatCategoryFor(0, 'BE', 'NO'), 'O');
  assert.deepEqual(splitAddress('Europaweg 875, 3199 LD Maasvlakte Rotterdam', 'NL'), { street: 'Europaweg 875', postalCode: '3199 LD', city: 'Maasvlakte Rotterdam' });
  assert.deepEqual(splitAddress('Satamatie 1, 00980 Helsinki', 'FI'), { street: 'Satamatie 1', postalCode: '00980', city: 'Helsinki' });
  assert.deepEqual(splitAddress('', 'FI'), { street: null, postalCode: null, city: null });
  assert.equal(belgianPeppolRequired({ vat_id: 'BE0202239951' }, { vat_id: 'be 0417497106' }), true);
  assert.equal(belgianPeppolRequired({ vat_id: 'BE0202239951' }, { vat_id: 'NL815801981B01' }), false);
  assert.equal(belgianPeppolRequired({ vat_id: 'FI12345678' }, { vat_id: 'BE0417497106' }), false);
});

/*
 * Рассрочка Бельгии (25.11.2026): первый счёт сделки (вся цена и весь НДС,
 * строка как в lib/installments/firstInvoice.ts) и кредит-нота при отмене
 * (creditDocument: отрицательные суммы, номер исходного счёта в meta.period)
 * выгружаются тем же адаптером.
 */
test('рассрочка BE: первый счёт и кредит-нота → UBL, XSD', async () => {
  const first = {
    kind: 'INSTALLMENT',
    number: '2026-0040',
    reference: belgianStructuredReference('2026-0040'),
    issued_on: '2026-11-25',
    due_on: '2026-11-30',
    period_from: '2026-12-01',
    period_to: '2026-12-01',
    seller: { name: 'Transport Peeters NV', business_id: '0202239951', vat_id: 'BE0202239951', iban: 'BE68539007547034', address: 'Scheldelaan 450, 2040 Antwerpen', email: 'factuur@peeters.be', country: 'BE' },
    customer: { name: 'Janssens Grondwerken BV', business_id: '0417497106', vat_id: 'BE0417497106', address: 'Grote Markt 1, 1000 Brussel', email: 'boekhouding@janssens.be', reference: null },
    lines: [{ date: '2026-12-01', text: 'Volvo FH 1-ABC-123 · afbetaling AFB-2026-7', quantity: 1, unit: 'st. / pc', unitCents: 8_000_000, amountCents: 8_000_000 }],
    net_cents: 8_000_000,
    vat_bps: 2100,
    vat_cents: 1_680_000,
    total_cents: 9_680_000,
    currency: 'EUR',
  };
  const a = carrierInvoiceUbl(first, { sellerCountry: 'BE', buyerCountry: 'BE' });
  assert.deepEqual(a.issues, []);
  assert.equal(a.doc.kind, 'INVOICE');
  assert.equal(a.doc.lines[0].unitCode, 'C62');
  assert.equal((await xsd(buildUbl(a.doc), 'Invoice')).valid, true);

  const credit = {
    ...first,
    number: '2026-0041',
    seller: { ...first.seller, meta: { period: '2026-0040' } },
    lines: first.lines.map((l) => ({ ...l, unitCents: -l.unitCents, amountCents: -l.amountCents })),
    net_cents: -8_000_000,
    vat_cents: -1_680_000,
    total_cents: -9_680_000,
  };
  const c = carrierInvoiceUbl(credit, { sellerCountry: 'BE', buyerCountry: 'BE', preceding: { number: credit.seller.meta.period } });
  assert.deepEqual(c.issues, []);
  assert.equal(c.doc.kind, 'CREDIT_NOTE');
  assert.equal(c.doc.preceding?.number, '2026-0040');
  assert.match(buildUbl(c.doc), /<cac:BillingReference>/);
  assert.equal((await xsd(buildUbl(c.doc), 'CreditNote')).valid, true);
});
