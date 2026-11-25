/**
 * Строка carrier_invoices (счёт за перевозки или за объект) → UblDocument
 * (25.11.2026). Чистая функция: строку читает маршрут выгрузки, тесты
 * передают её как есть.
 *
 * Всё берётся из снимка в строке счёта — те же реквизиты, что в PDF;
 * новый IBAN или адрес компании в выгрузку старого счёта не попадают. Из
 * базы приходят только страны сторон (companies.country — её проверяют при
 * заявке): по ним выбираются категория НДС и схемы номеров.
 *
 * Счёт с отрицательной суммой выгружается кредит-нотой с положительными
 * суммами (так требует UBL CreditNote); исходный счёт — ctx.preceding.
 */
import { countryPack, isCountryCode } from '../../country/index.ts';
import { EU_COUNTRIES, OUTSIDE_EU_NOTE_EU, REVERSE_CHARGE_NOTE_EU } from '../freightVat.ts';
import { ublTotals, validateUbl, type UblDocument, type UblIssue, type UblLine, type UblParty, type UblVatCategory } from './ubl.ts';

/** Снимок стороны в строке счёта (seller / customer). street…city — с 25.11.2026, у старых счетов только address. */
export type StoredParty = {
  name?: string;
  business_id?: string | null;
  vat_id?: string | null;
  iban?: string;
  address?: string;
  street?: string | null;
  postal_code?: string | null;
  city?: string | null;
  /** Страна стороны (с 25.11.2026); у старых счетов нет — берётся из companies. */
  country?: string | null;
  email?: string | null;
  reference?: string | null;
};

export type StoredInvoiceLine = {
  date?: string;
  text: string;
  quantity?: number;
  quantityText?: string;
  unit?: string;
  unitCents: number;
  amountCents: number;
};

export type CarrierInvoiceRow = {
  kind?: string;
  number: string;
  reference: string;
  issued_on: string;
  due_on: string;
  period_from?: string | null;
  period_to?: string | null;
  seller: unknown;
  customer: unknown;
  lines: unknown;
  net_cents: number;
  vat_bps: number;
  vat_cents: number;
  total_cents: number;
  currency: string;
};

export type CarrierInvoiceContext = {
  sellerCountry: string;
  buyerCountry: string | null;
  /** Исходный счёт, если строка — кредит-нота. */
  preceding?: { number: string; issueDate?: string | null } | null;
};

/* Единицы RAHTIS → UN/ECE Rec. 20. */
const UNIT: Readonly<Record<string, string>> = { h: 'HUR', t: 'TNE', kpl: 'C62', kuorma: 'C62', pv: 'DAY', day: 'DAY' };

/**
 * Адрес из одной строки снимка «улица, индекс город[, страна]» → поля UBL.
 * Индекс ищется регуляркой пакета страны (у NL он с пробелом: «3316 BT»).
 */
export function splitAddress(address: string | null | undefined, country: string): { street: string | null; postalCode: string | null; city: string | null } {
  const parts = (address ?? '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    /* Последняя часть «BE», «NL» — страна, её печатает IdentificationCode. */
    .filter((p, i, all) => !(i === all.length - 1 && i > 0 && /^[A-Z]{2}$/.test(p)));
  if (parts.length === 0) return { street: null, postalCode: null, city: null };
  const cityPart = parts.length > 1 ? parts[parts.length - 1] : parts[0];
  const street = parts.length > 1 ? parts.slice(0, -1).join(', ') : null;
  const pattern = isCountryCode(country) ? countryPack(country).postcode : /\b\d{4,6}\b/;
  const m = cityPart.match(pattern);
  if (!m || m.index === undefined) return { street, postalCode: null, city: cityPart };
  const city = `${cityPart.slice(0, m.index)} ${cityPart.slice(m.index + m[0].length)}`.replace(/\s+/g, ' ').trim();
  return { street, postalCode: m[0], city: city || null };
}

function party(stored: StoredParty, country: string): UblParty {
  const parsed = splitAddress(stored.address, country);
  return {
    name: (stored.name ?? '').trim(),
    country,
    street: stored.street ?? parsed.street,
    postalCode: stored.postal_code ?? parsed.postalCode,
    city: stored.city ?? parsed.city,
    vatId: stored.vat_id ?? null,
    companyId: stored.business_id ?? null,
    email: stored.email ?? null,
  };
}

/** Категория НДС счёта: ставка > 0 — S; ЕС, разные страны — reverse charge; одна из сторон вне ЕС — вне сферы НДС. */
export function vatCategoryFor(vatBps: number, sellerCountry: string, buyerCountry: string): UblVatCategory {
  if (vatBps > 0) return 'S';
  if (sellerCountry === buyerCountry) return 'Z';
  if (EU_COUNTRIES.has(sellerCountry) && EU_COUNTRIES.has(buyerCountry)) return 'AE';
  return 'O';
}

/** Количество и цена строки так, чтобы количество × цена сходилось с суммой (PEPPOL-EN16931-R120). */
function lineQuantity(l: StoredInvoiceLine, sign: number): { quantity: number; unitPriceCents: number } {
  let quantity = l.quantity && l.quantity > 0 ? l.quantity : 1;
  /* Часы печатаются «0:50 h» — точное количество из минут, а не округлённое 0,83. */
  const hm = l.unit === 'h' && l.quantityText ? /^(\d+):(\d{2})/.exec(l.quantityText) : null;
  if (hm) quantity = Math.round(((Number(hm[1]) * 60 + Number(hm[2])) / 60) * 10_000) / 10_000;
  const amount = sign * l.amountCents;
  let unitPriceCents = Math.abs(sign * l.unitCents);
  if (Math.abs(quantity * unitPriceCents - amount) > 1) unitPriceCents = Math.round((amount / quantity) * 100) / 100;
  return { quantity, unitPriceCents };
}

/**
 * UblDocument из строки счёта и замечания проверки. Замечание RAHTIS-TOTALS —
 * суммы выгрузки не сошлись с суммами счёта (PDF); такой XML отдавать нельзя.
 */
export function carrierInvoiceUbl(row: CarrierInvoiceRow, ctx: CarrierInvoiceContext): { doc: UblDocument; issues: UblIssue[] } {
  const sellerCountry = ctx.sellerCountry.toUpperCase();
  const buyerCountry = (ctx.buyerCountry ?? sellerCountry).toUpperCase();
  const seller = (row.seller ?? {}) as StoredParty;
  const customer = (row.customer ?? {}) as StoredParty;
  const stored = (Array.isArray(row.lines) ? row.lines : []) as StoredInvoiceLine[];

  const credit = row.net_cents < 0 || row.total_cents < 0;
  const sign = credit ? -1 : 1;
  const category = vatCategoryFor(row.vat_bps, sellerCountry, buyerCountry);

  const lines: UblLine[] = stored.map((l) => ({
    name: l.text,
    ...lineQuantity(l, sign),
    unitCode: UNIT[l.unit ?? 'kpl'] ?? 'C62',
    amountCents: sign * l.amountCents,
    vatCategory: category,
    vatBps: category === 'S' ? row.vat_bps : 0,
    date: l.date ?? null,
  }));

  const doc: UblDocument = {
    kind: credit ? 'CREDIT_NOTE' : 'INVOICE',
    number: row.number,
    issueDate: row.issued_on,
    dueDate: row.due_on,
    currency: row.currency.toUpperCase(),
    /* Ссылка покупателя (billing_reference); без неё — номер счёта: Peppol требует BuyerReference или OrderReference. */
    buyerReference: (customer.reference ?? '').trim() || row.number,
    note:
      row.kind === 'FREIGHT'
        ? 'Transports performed and confirmed in RAHTIS. The invoice is issued by the carrier; RAHTIS (Aivomaa Oy) is not a party to the transport contract.'
        : null,
    period: row.period_from && row.period_to ? { start: row.period_from, end: row.period_to } : null,
    preceding: credit ? (ctx.preceding ?? null) : null,
    seller: party(seller, sellerCountry),
    buyer: party(customer, buyerCountry),
    lines,
    exemptionReason: category === 'AE' ? REVERSE_CHARGE_NOTE_EU : category === 'O' ? OUTSIDE_EU_NOTE_EU : null,
    payment: !credit && seller.iban ? { iban: seller.iban, reference: row.reference || null, accountName: seller.name ?? null } : null,
  };

  const issues = validateUbl(doc);
  const t = ublTotals(doc);
  if (t.lineCents !== sign * row.net_cents || t.taxCents !== sign * row.vat_cents || t.taxInclusiveCents !== sign * row.total_cents) {
    issues.push({ rule: 'RAHTIS-TOTALS', message: 'UBL totals differ from the stored invoice totals' });
  }
  return { doc, issues };
}

/**
 * Пометка «законный счёт — только через Peppol» (Бельгия с 1.1.2026):
 * продавец и покупатель — бельгийские плательщики НДС. Судим по номерам НДС
 * в снимке счёта: у бельгийской фирмы он «BE» + номер предприятия.
 */
export function belgianPeppolRequired(seller: unknown, customer: unknown): boolean {
  const vat = (p: unknown) => String((p as StoredParty | null)?.vat_id ?? '').replace(/\s+/g, '').toUpperCase();
  return vat(seller).startsWith('BE') && vat(customer).startsWith('BE');
}
