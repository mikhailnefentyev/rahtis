/**
 * Myyntipäiväkirja — журнал продаж за месяц в CSV (Kirjanpito, 26.11.2026).
 *
 * Одна строка на счёт (у счёта RAHTIS одна ставка НДС); кредит-нота —
 * той же строкой с отрицательными суммами. Формат один для всех языков и
 * программ — его читают импорт бухгалтерских программ, а не Excel:
 *   · разделитель «;», UTF-8 с BOM, CRLF (csvFile);
 *   · десятичная ТОЧКА, две цифры, без разделителя тысяч — в отличие от
 *     остальных выгрузок кабинета (запятая для Excel, lib/csv): программа
 *     импорта иначе прочла бы «1234,50» по-разному в разных настройках;
 *   · даты ISO 8601 (ГГГГ-ММ-ДД);
 *   · заголовки — постоянные технические имена на английском: по ним
 *     настраивается сопоставление колонок при импорте, и они не меняются
 *     вместе с языком кабинета. Пояснение колонок — на странице.
 *
 * Вторая версия — для Excel (решение владельца 26.11.2026): те же колонки и
 * строки, но числа — csvDecimal на языке читателя, как в остальных
 * выгрузках кабинета (решение 22.11.2026: запятая везде, кроме 'en').
 * Включается параметром excelLocale.
 *
 * Без импортов '@/': модуль читают тесты (node --test).
 */
import { csvDecimal, csvFile, csvNumber, csvText } from '../csv.ts';
import { vatCategoryFor, type StoredParty } from '../invoices/peppol/carrierInvoice.ts';

export type JournalInvoice = {
  number: string;
  kind: string;
  issued_on: string;
  due_on: string;
  period_from?: string | null;
  period_to?: string | null;
  customer: unknown;
  net_cents: number;
  vat_bps: number;
  vat_cents: number;
  total_cents: number;
  currency: string;
  reference: string | null;
  paid_at: string | null;
  sellerCountry: string;
  buyerCountry: string | null;
};

export const JOURNAL_COLUMNS = [
  'invoice_number',
  'document_type',
  'invoice_date',
  'due_date',
  'period_start',
  'period_end',
  'customer_name',
  'customer_business_id',
  'customer_vat_id',
  'customer_country',
  'net_amount',
  'vat_rate',
  'vat_amount',
  'gross_amount',
  'currency',
  'vat_code',
  'vat_treatment',
  'payment_reference',
  'status',
  'paid_date',
  'source',
] as const;

const TREATMENT: Readonly<Record<string, string>> = {
  S: 'DOMESTIC',
  Z: 'ZERO_RATED',
  AE: 'REVERSE_CHARGE_EU',
  O: 'OUTSIDE_EU',
};

/** Центы → «1234.50» (точка, без разделителя тысяч). */
export function dotAmount(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** Ставка, б. п. → «25.5», «24», «0». */
export function dotPercent(bps: number): string {
  return (bps / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}

/**
 * Строка журнала. excelLocale — версия для Excel: числа через csvDecimal
 * на языке читателя (как в остальных выгрузках); без него — точка.
 */
export function journalRow(inv: JournalInvoice, excelLocale?: string): string[] {
  const num = (cents: number) => (excelLocale ? csvDecimal(cents / 100, excelLocale, 2) : csvNumber(dotAmount(cents)));
  const pct = (bps: number) => (excelLocale ? csvDecimal(bps / 100, excelLocale) : csvNumber(dotPercent(bps)));
  const customer = (inv.customer ?? {}) as StoredParty;
  const seller = inv.sellerCountry.toUpperCase();
  const buyer = (inv.buyerCountry ?? seller).toUpperCase();
  const code = vatCategoryFor(inv.vat_bps, seller, buyer);
  const credit = inv.total_cents < 0 || inv.net_cents < 0;
  return [
    csvText(inv.number),
    csvText(credit ? 'CREDIT_NOTE' : 'INVOICE'),
    csvText(inv.issued_on),
    csvText(inv.due_on),
    csvText(inv.period_from),
    csvText(inv.period_to),
    csvText(customer.name ?? ''),
    csvText(customer.business_id ?? ''),
    csvText(customer.vat_id ?? ''),
    csvText(buyer),
    num(inv.net_cents),
    pct(code === 'S' ? inv.vat_bps : 0),
    num(inv.vat_cents),
    num(inv.total_cents),
    csvText(inv.currency.toUpperCase()),
    csvText(code),
    csvText(TREATMENT[code] ?? code),
    csvText(inv.reference ?? ''),
    csvText(inv.paid_at ? 'PAID' : 'UNPAID'),
    csvText(inv.paid_at ? inv.paid_at.slice(0, 10) : ''),
    csvText(inv.kind),
  ];
}

/** Файл журнала: заголовок и строки по дате счёта, затем по номеру. excelLocale — версия для Excel. */
export function salesJournalCsv(invoices: JournalInvoice[], excelLocale?: string): string {
  const sorted = [...invoices].sort((a, b) => a.issued_on.localeCompare(b.issued_on) || a.number.localeCompare(b.number));
  return csvFile([JOURNAL_COLUMNS.map((c) => csvText(c)), ...sorted.map((inv) => journalRow(inv, excelLocale))]);
}
