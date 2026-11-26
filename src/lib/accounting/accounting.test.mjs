/*
 * Kirjanpito: журнал продаж CSV (точка, ISO-даты, кредит-нота минусом,
 * reverse charge) и ZIP-архив выгрузок (читается обратно, CRC сходится).
 * Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateRawSync } from 'node:zlib';
import { buildZip, crc32 } from './zip.ts';
import { dotAmount, dotPercent, JOURNAL_COLUMNS, salesJournalCsv } from './salesJournal.ts';
import { groupsForCountry, isProgramCode, programName, PROGRAM_GROUPS } from './programs.ts';
import { isRealInvoiceDocument, journalInstallmentIds } from './installmentDocs.ts';

const inv = (over = {}) => ({
  number: '2026-0042',
  kind: 'FREIGHT',
  issued_on: '2026-11-23',
  due_on: '2026-12-07',
  period_from: '2026-11-16',
  period_to: '2026-11-22',
  customer: { name: 'Rakennus "Öhman" Oy', business_id: '7654321-0', vat_id: 'FI76543210' },
  net_cents: 123_456,
  vat_bps: 2550,
  vat_cents: 31_481,
  total_cents: 154_937,
  currency: 'EUR',
  reference: '20260004200',
  paid_at: null,
  sellerCountry: 'FI',
  buyerCountry: 'FI',
  ...over,
});

test('числа журнала: точка, без разделителя тысяч', () => {
  assert.equal(dotAmount(123_456), '1234.56');
  assert.equal(dotAmount(-5), '-0.05');
  assert.equal(dotPercent(2550), '25.5');
  assert.equal(dotPercent(2400), '24');
});

test('журнал: BOM, «;», CRLF, постоянный заголовок, строки по дате', () => {
  const csv = salesJournalCsv([inv({ number: '2026-0050', issued_on: '2026-11-30' }), inv()]);
  assert.ok(csv.startsWith('﻿'));
  const lines = csv.slice(1).split('\r\n');
  assert.equal(lines.at(-1), '');
  assert.equal(lines[0], JOURNAL_COLUMNS.map((c) => `"${c}"`).join(';'));
  const first = lines[1].split(';');
  assert.equal(first[0], '"2026-0042"');
  assert.equal(first[1], '"INVOICE"');
  assert.equal(first[2], '"2026-11-23"');
  assert.equal(first[6], '"Rakennus ""Öhman"" Oy"');
  assert.equal(first[10], '"1234.56"');
  assert.equal(first[11], '"25.5"');
  assert.equal(first[13], '"1549.37"');
  assert.equal(first[15], '"S"');
  assert.equal(first[16], '"DOMESTIC"');
  assert.equal(first[18], '"UNPAID"');
  assert.equal(lines[2].split(';')[0], '"2026-0050"');
});

test('журнал: кредит-нота минусом, reverse charge, оплаченный', () => {
  const csv = salesJournalCsv([
    inv({ net_cents: -10_000, vat_cents: -2_550, total_cents: -12_550 }),
    inv({ number: '2026-0043', vat_bps: 0, vat_cents: 0, total_cents: 123_456, buyerCountry: 'EE', paid_at: '2026-11-25' }),
  ]);
  const [, credit, rc] = csv.slice(1).split('\r\n').map((l) => l.split(';'));
  assert.equal(credit[1], '"CREDIT_NOTE"');
  assert.equal(credit[10], '"-100.00"');
  assert.equal(rc[9], '"EE"');
  assert.equal(rc[11], '"0"');
  assert.equal(rc[15], '"AE"');
  assert.equal(rc[16], '"REVERSE_CHARGE_EU"');
  assert.equal(rc[18], '"PAID"');
  assert.equal(rc[19], '"2026-11-25"');
});

test('журнал: имя клиента с «=» не станет формулой', () => {
  const csv = salesJournalCsv([inv({ customer: { name: '=HYPERLINK("x")' } })]);
  assert.match(csv, /"'=HYPERLINK\(""x""\)"/);
});

/* Разбор архива: локальные заголовки по порядку. */
function unzip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = [];
  let at = 0;
  while (view.getUint32(at, true) === 0x04034b50) {
    const crc = view.getUint32(at + 14, true);
    const packed = view.getUint32(at + 18, true);
    const size = view.getUint32(at + 22, true);
    const nameLen = view.getUint16(at + 26, true);
    const name = new TextDecoder().decode(bytes.slice(at + 30, at + 30 + nameLen));
    const data = new Uint8Array(inflateRawSync(bytes.slice(at + 30 + nameLen, at + 30 + nameLen + packed)));
    out.push({ name, data, crc, size });
    at += 30 + nameLen + packed;
  }
  const endAt = bytes.length - 22;
  assert.equal(view.getUint32(endAt, true), 0x06054b50);
  assert.equal(view.getUint16(endAt + 10, true), out.length);
  return out;
}

test('crc32 — известное значение', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('ZIP: файлы читаются обратно, CRC и размеры сходятся, повтор имени получает суффикс', () => {
  const zip = buildZip([
    { name: '2026-0042-finvoice.xml', data: '<a>ä</a>' },
    { name: '2026-0042-finvoice.xml', data: new Uint8Array([1, 2, 3]) },
    { name: 'RAHTIS-README.txt', data: 'x'.repeat(5000) },
  ]);
  const files = unzip(zip);
  assert.deepEqual(files.map((f) => f.name), ['2026-0042-finvoice.xml', '2026-0042-finvoice-2.xml', 'RAHTIS-README.txt']);
  assert.equal(new TextDecoder().decode(files[0].data), '<a>ä</a>');
  for (const f of files) {
    assert.equal(f.crc, crc32(f.data));
    assert.equal(f.size, f.data.length);
  }
});

test('ZIP: пустой архив корректен', () => {
  const zip = buildZip([]);
  assert.equal(zip.length, 22);
  assert.equal(unzip(zip).length, 0);
});

test('программы: коды уникальны, OTHER допустим, своя страна первой', () => {
  const codes = PROGRAM_GROUPS.flatMap((g) => g.programs.map((p) => p.code));
  assert.equal(new Set(codes).size, codes.length);
  for (const c of codes) assert.match(c, /^[A-Z0-9_]{2,40}$/);
  assert.ok(isProgramCode('OTHER'));
  assert.ok(!isProgramCode('NOPE'));
  assert.equal(programName('OTHER', 'Oma ohjelma'), 'Oma ohjelma');
  assert.equal(programName('NETVISOR'), 'Netvisor');
  assert.deepEqual(groupsForCountry('SE')[0].countries, ['SE']);
  assert.equal(groupsForCountry('XX').length, PROGRAM_GROUPS.length);
});

/* ---------- Excel-версия журнала (решение 26.11.2026) ---------- */

test('журнал для Excel: те же колонки, числа через csvDecimal — запятая, у en точка', () => {
  const fi = salesJournalCsv([inv()], 'fi').slice(1).split('\r\n');
  const imp = salesJournalCsv([inv()]).slice(1).split('\r\n');
  assert.equal(fi[0], imp[0]);
  const row = fi[1].split(';');
  assert.equal(row[10], '"1234,56"');
  assert.equal(row[11], '"25,5"');
  assert.equal(row[13], '"1549,37"');
  assert.equal(row[2], '"2026-11-23"');
  const en = salesJournalCsv([inv()], 'en').slice(1).split('\r\n')[1].split(';');
  assert.equal(en[10], '"1234.56"');
  /* Отрицательная сумма кредит-ноты остаётся числом, без апострофа. */
  const credit = salesJournalCsv([inv({ net_cents: -100, vat_cents: 0, total_cents: -100 })], 'de').slice(1).split('\r\n')[1].split(';');
  assert.equal(credit[10], '"-1,00"');
});

/* ---------- Документы рассрочки в журнале (решение 26.11.2026) ---------- */

test('рассрочка: в журнал только счёт на цену и кредит-нота к нему', () => {
  const rows = [
    { id: 'fi-first', number: '2026-0100', seller: { name: 'Myyjä Oy' } },
    { id: 'fi-credit', number: '2026-0101', seller: { meta: { period: '2026-0100', title: 'Hyvityslasku' } } },
    { id: 'lt-proforma', number: 'SUT-1', seller: { document: 'PROFORMA' } },
    { id: 'lt-vat', number: '2026-0200', seller: { name: 'UAB' } },
    { id: 'pl-notice', number: 'UMOWA-1', seller: { document: 'NOTICE' } },
    { id: 'pl-handover', number: 'UMOWA-1-P', seller: { meta: { doc: 'HANDOVER' } } },
    { id: 'pl-cancel', number: 'UMOWA-1-A', seller: { meta: { doc: 'CANCEL' } } },
    { id: 'lv-notice', number: '2028-0001', seller: { meta: { docName: 'Maksājuma paziņojums' } } },
    { id: 'de-novat', number: '2027-0001', seller: { meta: { noVat: true } } },
    { id: 'draft', number: 'DRAFT-xyz', seller: {} },
    { id: 'orphan-credit', number: '2026-0300', seller: {} },
    { id: 'monthly', number: '2026-0102', seller: { meta: { period: '2027-01' } } },
  ];
  const ids = journalInstallmentIds(
    [
      { first_invoice_id: 'fi-first', credit_note_id: 'fi-credit' },
      { first_invoice_id: 'lt-proforma', vat_invoice_id: 'lt-vat' },
      { first_invoice_id: 'pl-notice', vat_invoice_id: 'pl-handover', credit_note_id: 'pl-cancel' },
      { first_invoice_id: 'lv-notice' },
      { first_invoice_id: 'de-novat' },
      { first_invoice_id: 'draft', credit_note_id: 'orphan-credit' },
    ],
    rows,
  );
  assert.deepEqual([...ids].sort(), ['fi-credit', 'fi-first', 'lt-vat']);
  assert.equal(isRealInvoiceDocument(rows.find((r) => r.id === 'monthly')), true);
  assert.ok(!ids.has('monthly'), 'взнос не связан со сделкой как счёт на цену');
});

test('рассрочка: строка журнала с source=INSTALLMENT', () => {
  const csv = salesJournalCsv([inv({ kind: 'INSTALLMENT', number: '2026-0100' })]);
  assert.equal(csv.slice(1).split('\r\n')[1].split(';')[20], '"INSTALLMENT"');
});
