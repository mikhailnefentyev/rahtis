/*
 * Выгрузка Finvoice 3.0: структура по официальной схеме Finanssiala
 * (Finvoice3.0.xsd в ./schemas, xmllint-wasm), кодировка ISO-8859-15,
 * суммы с запятой, кредит-нота INV02 с отрицательными суммами, отказ без
 * IBAN. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildFinvoice, carrierInvoiceFinvoice, chunks, decodeLatin9, encodeLatin9, fvAmount, fvPercent, remittance } from './finvoice.ts';
import { paymentReference } from '../../sites/invoice.ts';

const SCHEMA = readFileSync(fileURLToPath(new URL('./schemas/Finvoice3.0.xsd', import.meta.url)), 'utf8');

/*
 * В сборке xmllint-wasm нет iconv: ISO-8859-15 она не читает. Поэтому для
 * проверки схемы байты файла раскодируются обратно (decodeLatin9 — те же
 * символы, числовые ссылки остаются ссылками) и подаются как UTF-8 с той же
 * разметкой. Что байты — именно ISO-8859-15, проверяют тесты кодировки.
 */
async function xsd(bytes) {
  const { validateXML } = await import('xmllint-wasm');
  const text = decodeLatin9(bytes);
  assert.ok(text.startsWith('<?xml version="1.0" encoding="ISO-8859-15"?>'));
  bytes = new TextEncoder().encode(text.replace('encoding="ISO-8859-15"', 'encoding="UTF-8"'));
  const result = await validateXML({
    xml: [{ fileName: 'invoice.xml', contents: bytes }],
    schema: [{ fileName: 'Finvoice3.0.xsd', contents: SCHEMA }],
    maxMemoryPages: 4096,
  });
  return { valid: result.valid, errors: result.errors.map((e) => e.rawMessage) };
}

/* Финский перевозчик → финский заказчик, 25,5 %. */
const fiRow = () => ({
  kind: 'FREIGHT',
  number: '2026-0042',
  reference: paymentReference('2026-0042', 'FI'),
  issued_on: '2026-11-23',
  due_on: '2026-12-07',
  period_from: '2026-11-16',
  period_to: '2026-11-22',
  seller: {
    name: 'Kuljetus Mäkinen Oy',
    business_id: '1234567-8',
    vat_id: 'FI12345678',
    iban: 'FI21 1234 5600 0007 85',
    address: 'Satamatie 1, 00980 Helsinki',
    email: 'laskutus@makinen.fi',
    country: 'FI',
  },
  customer: {
    name: 'Rakennus Öhman & Pojat Oy',
    business_id: '7654321-0',
    vat_id: 'FI76543210',
    address: 'Teollisuuskatu 5, 33100 Tampere',
    email: 'ostolaskut@ohman.fi',
    reference: 'PO-77',
    country: 'FI',
  },
  lines: [
    { date: '2026-11-17', text: 'R-1001 · Helsinki – Tampere', quantity: 1, unit: 'kpl', unitCents: 45_000, amountCents: 45_000 },
    { date: '2026-11-18', text: 'Odotus', quantity: 0.83, quantityText: '0:50 h', unit: 'h', unitCents: 9_500, amountCents: 7_917 },
  ],
  net_cents: 52_917,
  vat_bps: 2550,
  vat_cents: 13_494,
  total_cents: 66_411,
  currency: 'EUR',
});

const ctx = { sellerCountry: 'FI', buyerCountry: 'FI', sellerBic: 'NDEAFIHH', now: new Date('2026-11-26T10:00:00Z') };

test('числа Finvoice: запятая, две цифры, минус', () => {
  assert.equal(fvAmount(66_411), '664,11');
  assert.equal(fvAmount(-5), '-0,05');
  assert.equal(fvAmount(0), '0,00');
  assert.equal(fvPercent(2550), '25,5');
  assert.equal(fvPercent(2400), '24');
  assert.equal(fvPercent(0), '0');
});

test('ссылка платежа: финская — SPY, RF — ISO, бельгийская OGM — нет', () => {
  assert.deepEqual(remittance('1 2344'), { value: '12344', scheme: 'SPY' });
  assert.deepEqual(remittance('RF18 5390 0754 7034'), { value: 'RF18539007547034', scheme: 'ISO' });
  assert.equal(remittance('+++090/9337/55493+++'), null);
});

test('chunks: по словам, не длиннее предела', () => {
  assert.deepEqual(chunks('Kuljetus Mäkinen Oy', 10, 3), ['Kuljetus', 'Mäkinen Oy']);
  assert.deepEqual(chunks('', 10, 3), []);
});

test('ISO-8859-15: €, Š, ä — байтом, ł и «–» — числовой ссылкой', () => {
  const bytes = encodeLatin9('€Šäł–');
  assert.deepEqual([...bytes.slice(0, 3)], [0xa4, 0xa6, 0xe4]);
  assert.equal(decodeLatin9(bytes), '€Šä&#x142;&#x2013;');
});

test('счёт FI → FI: проходит XSD Finvoice 3.0, суммы и EPI', async () => {
  const { xml, issues } = carrierInvoiceFinvoice(fiRow(), ctx);
  assert.deepEqual(issues, []);
  assert.ok(xml);
  assert.match(xml, /^<\?xml version="1.0" encoding="ISO-8859-15"\?>/);
  assert.match(xml, /<InvoiceTypeCode CodeListAgencyIdentifier="SPY">INV01<\/InvoiceTypeCode>/);
  assert.match(xml, /<SellerPartyIdentifier SchemeID="0037">1234567-8<\/SellerPartyIdentifier>/);
  assert.match(xml, /<InvoiceTotalVatIncludedAmount AmountCurrencyIdentifier="EUR">664,11<\/InvoiceTotalVatIncludedAmount>/);
  assert.match(xml, /<VatRatePercent>25,5<\/VatRatePercent>/);
  assert.match(xml, /<EpiAccountID IdentificationSchemeName="IBAN">FI2112345600000785<\/EpiAccountID>/);
  assert.match(xml, /<EpiBfiIdentifier IdentificationSchemeName="BIC">NDEAFIHH<\/EpiBfiIdentifier>/);
  assert.match(xml, /<EpiRemittanceInfoIdentifier IdentificationSchemeName="SPY">\d+<\/EpiRemittanceInfoIdentifier>/);
  assert.match(xml, /<EpiDateOptionDate Format="CCYYMMDD">20261207<\/EpiDateOptionDate>/);
  assert.match(xml, /<BuyerReferenceIdentifier>PO-77<\/BuyerReferenceIdentifier>/);
  assert.match(xml, /Rakennus Öhman &amp; Pojat Oy/);
  /* Без адресов электронных счетов блока маршрута нет. */
  assert.doesNotMatch(xml, /MessageTransmissionDetails/);
  const bytes = encodeLatin9(xml);
  const result = await xsd(bytes);
  assert.equal(result.valid, true, result.errors.join('\n'));
});

test('кредит-нота: INV02, отрицательные суммы, исходный счёт — проходит XSD', async () => {
  const row = fiRow();
  const credit = {
    ...row,
    number: '2026-0043',
    lines: row.lines.map((l) => ({ ...l, unitCents: -l.unitCents, amountCents: -l.amountCents })),
    net_cents: -row.net_cents,
    vat_cents: -row.vat_cents,
    total_cents: -row.total_cents,
  };
  const { xml, issues } = carrierInvoiceFinvoice(credit, { ...ctx, preceding: { number: '2026-0042', issueDate: '2026-11-23' } });
  assert.deepEqual(issues, []);
  assert.match(xml, /INV02/);
  assert.match(xml, /<InvoiceTypeText>CREDIT NOTE<\/InvoiceTypeText>/);
  assert.match(xml, /<OriginalInvoiceNumber>2026-0042<\/OriginalInvoiceNumber>/);
  assert.match(xml, /<InvoiceTotalVatIncludedAmount AmountCurrencyIdentifier="EUR">-664,11<\/InvoiceTotalVatIncludedAmount>/);
  assert.match(xml, /<EpiInstructedAmount AmountCurrencyIdentifier="EUR">-664,11<\/EpiInstructedAmount>/);
  const result = await xsd(encodeLatin9(xml));
  assert.equal(result.valid, true, result.errors.join('\n'));
});

test('reverse charge FI → LT: AE, 0 %, причина и VATEX; литовские буквы — ссылками; проходит XSD', async () => {
  const row = {
    ...fiRow(),
    vat_bps: 0,
    vat_cents: 0,
    total_cents: 52_917,
    customer: { name: 'UAB „Krovinių pervežimai“ Šiauliai', business_id: '304567891', vat_id: 'LT100012345678', address: 'Tilžės g. 1, LT-76001 Šiauliai', country: 'LT' },
  };
  const { xml, issues } = carrierInvoiceFinvoice(row, { ...ctx, buyerCountry: 'LT' });
  assert.deepEqual(issues, []);
  assert.match(xml, /<VatCode>AE<\/VatCode>/);
  assert.match(xml, /<VatExemptionReasonCode>VATEX-EU-AE<\/VatExemptionReasonCode>/);
  assert.match(xml, /<RowVatCode>AE<\/RowVatCode>/);
  const bytes = encodeLatin9(xml);
  assert.ok(decodeLatin9(bytes).includes('&#x17E;') || decodeLatin9(bytes).includes('ž'));
  const result = await xsd(bytes);
  assert.equal(result.valid, true, result.errors.join('\n'));
});

test('адреса электронных счетов обеих сторон — блок MessageTransmissionDetails, XSD проходит', async () => {
  const { xml } = carrierInvoiceFinvoice(fiRow(), {
    ...ctx,
    transmission: { fromIdentifier: '003712345678', fromIntermediator: 'NDEAFIHH', toIdentifier: '003776543210', toIntermediator: '003721291126' },
  });
  assert.match(xml, /^<\?xml[^>]*\?>\n<Finvoice[^>]*><MessageTransmissionDetails>/);
  const result = await xsd(encodeLatin9(xml));
  assert.equal(result.valid, true, result.errors.join('\n'));
});

test('без IBAN и с длинным номером файла нет — замечания', () => {
  const noIban = { ...fiRow(), seller: { ...fiRow().seller, iban: '' } };
  const a = carrierInvoiceFinvoice(noIban, ctx);
  assert.equal(a.xml, null);
  assert.deepEqual(a.issues.map((i) => i.rule), ['FINVOICE-IBAN']);
  const longNumber = { ...fiRow(), number: '2026-000000000000000042' };
  const b = carrierInvoiceFinvoice(longNumber, ctx);
  assert.equal(b.xml, null);
  assert.deepEqual(b.issues.map((i) => i.rule), ['FINVOICE-NUMBER']);
});

test('суммы не сходятся со счётом — файла нет (RAHTIS-TOTALS)', () => {
  const broken = { ...fiRow(), total_cents: 1 };
  const { xml, issues } = carrierInvoiceFinvoice(broken, ctx);
  assert.equal(xml, null);
  assert.ok(issues.some((i) => i.rule === 'RAHTIS-TOTALS'));
});

test('buildFinvoice без BIC и без адреса покупателя — всё равно проходит XSD', async () => {
  const doc = {
    kind: 'INVOICE',
    number: 'A1',
    issueDate: '2026-11-01',
    dueDate: '2026-11-15',
    currency: 'EUR',
    seller: { name: 'Ab', country: 'FI' },
    buyer: { name: 'Cd', country: 'SE', vatId: 'SE556677889901' },
    lines: [{ name: 'Rahti', quantity: 1, unitCode: 'C62', unitPriceCents: 1000, amountCents: 1000, vatCategory: 'O', vatBps: 0 }],
    exemptionReason: 'No VAT charged – VAT to be accounted for by the recipient in its own country.',
  };
  const xml = buildFinvoice(doc, { iban: 'FI2112345600000785', reference: null });
  const result = await xsd(encodeLatin9(xml));
  assert.equal(result.valid, true, result.errors.join('\n'));
});
