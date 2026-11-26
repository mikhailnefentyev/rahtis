/**
 * Счёт перевозчика в формате Finvoice 3.0 — для выгрузки в бухгалтерию
 * (Kirjanpito, 26.11.2026).
 *
 * Finvoice — финский стандарт электронного счёта (Finanssiala). Схема —
 * Finvoice3.0.xsd (версия 11/2019, восстановлена 17.12.2020) в ./schemas,
 * правила — «Finvoice 3.0 Implementation Guidelines» (Finanssiala):
 *   · кодировка ISO-8859-15 (п. 9.3); символы вне неё (ł, ė, ș, «–»)
 *     пишутся числовыми ссылками &#x…; — так файл остаётся валидным XML;
 *   · суммы — с запятой и двумя знаками (п. 9.4), проценты — до трёх;
 *   · счёт — INV01 «INVOICE», кредит-нота — INV02 «CREDIT NOTE», суммы
 *     кредит-ноты отрицательные (п. 10.5–10.8);
 *   · причина без НДС — VatCode (UNCL5305: AE, O, Z) и VatFreeText (п. 10.4);
 *   · EpiDetails обязателен: IBAN получателя, ссылка платежа (SPY —
 *     финский viitenumero, ISO — RF), сумма и срок (п. 13).
 *
 * MessageTransmissionDetails (адреса электронных счетов и операторы) —
 * необязательный по схеме; пишется, только когда известны все четыре
 * адреса: файл предназначен для импорта в бухгалтерию продавца, а не для
 * отправки через банк — маршрут добавляет программа или оператор.
 *
 * Модуль чистый: строку счёта переводит в UblDocument carrierInvoice.ts
 * (те же стороны, строки, категории НДС и проверка сумм, что у Peppol),
 * здесь — только разметка Finvoice. Без импортов '@/': его читают тесты.
 */
import { carrierInvoiceUbl, type CarrierInvoiceContext, type CarrierInvoiceRow, type StoredParty } from '../peppol/carrierInvoice.ts';
import { ublTotals, xmlEscape, type UblDocument, type UblParty, type UblVatCategory } from '../peppol/ubl.ts';

export type FinvoiceTransmission = {
  fromIdentifier: string;
  fromIntermediator: string;
  toIdentifier: string;
  toIntermediator: string;
};

export type FinvoiceContext = CarrierInvoiceContext & {
  /** BIC банка продавца (companies.bic); без него — только IBAN. */
  sellerBic?: string | null;
  /** Адреса электронных счетов обеих сторон; null — блок не пишется. */
  transmission?: FinvoiceTransmission | null;
  /** Время создания сообщения (ISO); по умолчанию — сейчас. */
  now?: Date;
};

export type FinvoiceIssue = { rule: string; message: string };

/* ---------- числа и даты ---------- */

/** Центы → «1234,50»; минус у отрицательных. */
export function fvAmount(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)},${String(abs % 100).padStart(2, '0')}`;
}

/** Цена за единицу: от 2 до 5 знаков после запятой. */
function fvUnitPrice(cents: number): string {
  const fixed = (cents / 100).toFixed(5).replace(/0{1,3}$/, '');
  return fixed.replace('.', ',');
}

/** Ставка, б. п. → «25,5», «24», «0». */
export function fvPercent(bps: number): string {
  const fixed = (bps / 100).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  return fixed.replace('.', ',');
}

/** Количество: до 4 знаков, без лишних нулей. */
function fvQuantity(q: number): string {
  return q.toFixed(4).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
}

/** 'YYYY-MM-DD' → 'YYYYMMDD'. */
const fvDate = (iso: string) => iso.slice(0, 10).replace(/-/g, '');

/* ---------- кодировка ---------- */

/* ISO-8859-15 отличается от Latin-1 восемью позициями. */
const LATIN9_SPECIAL: Readonly<Record<number, number>> = {
  0x20ac: 0xa4, 0x0160: 0xa6, 0x0161: 0xa8, 0x017d: 0xb4, 0x017e: 0xb8, 0x0152: 0xbc, 0x0153: 0xbd, 0x0178: 0xbe,
};
const LATIN1_REPLACED = new Set([0xa4, 0xa6, 0xa8, 0xb4, 0xb8, 0xbc, 0xbd, 0xbe]);

/**
 * Строка XML → байты ISO-8859-15. Символ вне кодировки — числовая ссылка
 * &#x…; (разметка Finvoice — ASCII, так что не-ASCII бывает только в тексте
 * и значениях атрибутов, где ссылка допустима).
 */
export function encodeLatin9(xml: string): Uint8Array {
  const out: number[] = [];
  for (const ch of xml) {
    const cp = ch.codePointAt(0)!;
    if (cp < 0x80) out.push(cp);
    else if (LATIN9_SPECIAL[cp] !== undefined) out.push(LATIN9_SPECIAL[cp]);
    else if (cp >= 0xa0 && cp <= 0xff && !LATIN1_REPLACED.has(cp)) out.push(cp);
    else for (const b of `&#x${cp.toString(16).toUpperCase()};`) out.push(b.charCodeAt(0));
  }
  return Uint8Array.from(out);
}

/** Байты ISO-8859-15 → строка (для тестов и проверки). */
export function decodeLatin9(bytes: Uint8Array): string {
  const back = new Map(Object.entries(LATIN9_SPECIAL).map(([cp, b]) => [b, Number(cp)]));
  return Array.from(bytes, (b) => String.fromCodePoint(back.get(b) ?? b)).join('');
}

/* ---------- разметка ---------- */

type Node = string | null | false | undefined;

/** Текст обрезается по длине поля схемы; пустое значение — элемента нет. */
function el(name: string, value: string | null | undefined, attrs: Record<string, string> = {}, max?: number): string | null {
  let v = (value ?? '').replace(/\s+/g, ' ').trim();
  if (!v) return null;
  if (max && [...v].length > max) v = [...v].slice(0, max).join('').trim();
  const a = Object.entries(attrs)
    .map(([k, x]) => ` ${k}="${xmlEscape(x)}"`)
    .join('');
  return `<${name}${a}>${xmlEscape(v)}</${name}>`;
}

function group(name: string, children: Node[]): string | null {
  const inner = children.filter((c): c is string => Boolean(c));
  return inner.length ? `<${name}>${inner.join('')}</${name}>` : null;
}

/** Текст по кускам не длиннее max — по словам (для повторяемых полей). */
export function chunks(text: string | null | undefined, max: number, limit: number): string[] {
  const words = (text ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const out: string[] = [];
  let cur = '';
  for (const w of words) {
    const word = [...w].length > max ? [...w].slice(0, max).join('') : w;
    if (!cur) cur = word;
    else if ([...`${cur} ${word}`].length <= max) cur = `${cur} ${word}`;
    else {
      out.push(cur);
      cur = word;
    }
  }
  if (cur) out.push(cur);
  return out.slice(0, limit);
}

const len = (s: string | null | undefined) => [...(s ?? '').trim()].length;
const fits = (s: string | null | undefined, min: number, max: number) => len(s) >= min && len(s) <= max;

/** Y-tunnus «1234567-8» — схема 0037 (ISO 6523, финский номер компании). */
function legalId(country: string, id: string | null | undefined): { id: string; scheme?: string } | null {
  const v = (id ?? '').trim();
  if (!v || len(v) > 35) return null;
  if (country === 'FI' && /^\d{7}-\d$/.test(v)) return { id: v, scheme: '0037' };
  return { id: v };
}

function address(prefix: 'Seller' | 'Buyer', p: UblParty): string | null {
  /* Схема требует улицу, город и индекс вместе (2–35 знаков каждый); неполный адрес не пишется. */
  const streets = chunks(p.street, 35, 3);
  if (streets.length === 0 || !fits(p.city, 2, 35) || !fits(p.postalCode, 2, 35) || streets.some((s) => len(s) < 2)) return null;
  return group(`${prefix}PostalAddressDetails`, [
    ...streets.map((s) => el(`${prefix}StreetName`, s)),
    el(`${prefix}TownName`, p.city),
    el(`${prefix}PostCodeIdentifier`, p.postalCode),
    el('CountryCode', p.country),
  ]);
}

function partyDetails(prefix: 'Seller' | 'Buyer', p: UblParty): string {
  const id = legalId(p.country, p.companyId);
  const names = chunks(p.name, 70, 3);
  return group(`${prefix}PartyDetails`, [
    id && el(`${prefix}PartyIdentifier`, id.id, id.scheme ? { SchemeID: id.scheme } : {}),
    ...(names.length ? names : ['—']).map((n) => el(`${prefix}OrganisationName`, n.length < 2 ? `${n}.` : n)),
    el(`${prefix}OrganisationTaxCode`, (p.vatId ?? '').replace(/\s+/g, '').toUpperCase(), {}, 35),
    address(prefix, p),
  ])!;
}

/** Ссылка платежа: финская (цифры) — SPY, RF — ISO; иное (бельгийская OGM) не пишется. */
export function remittance(reference: string | null | undefined): { value: string; scheme: 'SPY' | 'ISO' } | null {
  const v = (reference ?? '').replace(/\s+/g, '').toUpperCase();
  if (/^\d{2,20}$/.test(v)) return { value: v, scheme: 'SPY' };
  if (/^RF\d{2}[0-9A-Z]{1,21}$/.test(v)) return { value: v, scheme: 'ISO' };
  return null;
}

const TYPE_TEXT = { INV01: 'INVOICE', INV02: 'CREDIT NOTE' } as const;

/** Код причины освобождения (VATEX, EN 16931) по категории. */
const VATEX: Partial<Record<UblVatCategory, string>> = { AE: 'VATEX-EU-AE', O: 'VATEX-EU-O', K: 'VATEX-EU-IC', G: 'VATEX-EU-G' };

/**
 * Finvoice 3.0 из строки carrier_invoices. Замечание FINVOICE-* или
 * RAHTIS-TOTALS — файл не годится (нет IBAN, номер длиннее 20 знаков,
 * суммы не сошлись со счётом): xml тогда null.
 */
export function carrierInvoiceFinvoice(row: CarrierInvoiceRow, ctx: FinvoiceContext): { xml: string | null; issues: FinvoiceIssue[] } {
  const { doc, issues: ublIssues } = carrierInvoiceUbl(row, ctx);
  const issues: FinvoiceIssue[] = ublIssues.filter((i) => i.rule === 'RAHTIS-TOTALS');
  const seller = (row.seller ?? {}) as StoredParty;
  const iban = (seller.iban ?? '').replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{1,30}$/.test(iban)) issues.push({ rule: 'FINVOICE-IBAN', message: 'Seller IBAN is missing' });
  if (!fits(doc.number, 1, 20)) issues.push({ rule: 'FINVOICE-NUMBER', message: 'Invoice number is longer than 20 characters' });
  if (issues.length > 0) return { xml: null, issues };
  return { xml: buildFinvoice(doc, { ...ctx, iban, reference: row.reference }), issues };
}

/** Разметка Finvoice из UblDocument. Суммы кредит-ноты (в UBL положительные) печатаются со знаком минус. */
export function buildFinvoice(
  doc: UblDocument,
  ctx: { iban: string; reference?: string | null; sellerBic?: string | null; transmission?: FinvoiceTransmission | null; now?: Date },
): string {
  const credit = doc.kind === 'CREDIT_NOTE';
  const sign = credit ? -1 : 1;
  const cur = doc.currency;
  const money = (cents: number) => ({ AmountCurrencyIdentifier: cur, value: fvAmount(sign * cents) });
  const amountEl = (name: string, cents: number) => {
    const m = money(cents);
    return el(name, m.value, { AmountCurrencyIdentifier: m.AmountCurrencyIdentifier });
  };
  const dateEl = (name: string, iso: string | null | undefined) => (iso ? el(name, fvDate(iso), { Format: 'CCYYMMDD' }) : null);
  const t = ublTotals(doc);
  const typeCode = credit ? 'INV02' : 'INV01';
  const bic = (ctx.sellerBic ?? '').replace(/\s+/g, '').toUpperCase();
  const bicOk = /^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(bic);
  const ref = remittance(ctx.reference);
  const now = ctx.now ?? new Date();
  const tr = ctx.transmission;

  const transmission =
    tr &&
    group('MessageTransmissionDetails', [
      group('MessageSenderDetails', [el('FromIdentifier', tr.fromIdentifier), el('FromIntermediator', tr.fromIntermediator)]),
      group('MessageReceiverDetails', [el('ToIdentifier', tr.toIdentifier), el('ToIntermediator', tr.toIntermediator)]),
      group('MessageDetails', [
        el('MessageIdentifier', `${doc.number}-${fvDate(doc.issueDate)}`, {}, 48),
        el('MessageTimeStamp', now.toISOString().replace(/\.\d{3}Z$/, 'Z')),
      ]),
    ]);

  const vatSpecs = t.subtotals.map((g) =>
    group('VatSpecificationDetails', [
      amountEl('VatBaseAmount', g.taxableCents),
      el('VatRatePercent', fvPercent(g.category === 'S' ? g.vatBps : 0)),
      el('VatCode', g.category),
      amountEl('VatRateAmount', g.taxCents),
      ...(g.category === 'S' || g.category === 'Z' ? [] : chunks(doc.exemptionReason, 70, 3).map((c) => el('VatFreeText', c))),
      VATEX[g.category] ? el('VatExemptionReasonCode', VATEX[g.category]) : null,
    ]),
  );

  const rows = doc.lines.map((l) => {
    const bps = l.vatCategory === 'S' ? l.vatBps : 0;
    const vat = Math.round((l.amountCents * bps) / 10_000);
    const name = [...l.name];
    return group('InvoiceRow', [
      el('ArticleName', l.name, {}, 100),
      el('InvoicedQuantity', fvQuantity(l.quantity), { QuantityUnitCodeUN: l.unitCode }),
      el('UnitPriceAmount', fvUnitPrice(sign * l.unitPriceCents), { AmountCurrencyIdentifier: cur, QuantityUnitCodeUN: l.unitCode }),
      dateEl('RowDeliveryDate', l.date),
      /* Длинное название — полностью в свободный текст строки. */
      name.length > 100 ? el('RowFreeText', l.name, {}, 512) : null,
      el('RowVatRatePercent', fvPercent(bps)),
      el('RowVatCode', l.vatCategory),
      amountEl('RowVatAmount', vat),
      amountEl('RowVatExcludedAmount', l.amountCents),
      amountEl('RowAmount', l.amountCents + vat),
    ]);
  });

  const body = [
    transmission,
    partyDetails('Seller', doc.seller),
    doc.seller.email ? group('SellerCommunicationDetails', [el('SellerEmailaddressIdentifier', doc.seller.email, {}, 70)]) : null,
    group('SellerInformationDetails', [
      bicOk
        ? group('SellerAccountDetails', [
            el('SellerAccountID', ctx.iban, { IdentificationSchemeName: 'IBAN' }),
            el('SellerBic', bic, { IdentificationSchemeName: 'BIC' }),
          ])
        : null,
    ]),
    partyDetails('Buyer', doc.buyer),
    doc.buyer.email ? group('BuyerCommunicationDetails', [el('BuyerEmailaddressIdentifier', doc.buyer.email, {}, 70)]) : null,
    group('InvoiceDetails', [
      el('InvoiceTypeCode', typeCode, { CodeListAgencyIdentifier: 'SPY' }),
      el('InvoiceTypeCodeUN', credit ? '381' : '380'),
      el('InvoiceTypeText', TYPE_TEXT[typeCode]),
      el('OriginCode', 'Original'),
      el('InvoiceNumber', doc.number),
      dateEl('InvoiceDate', doc.issueDate),
      credit && doc.preceding && fits(doc.preceding.number, 1, 20) ? el('OriginalInvoiceNumber', doc.preceding.number) : null,
      credit && doc.preceding ? dateEl('OriginalInvoiceDate', doc.preceding.issueDate) : null,
      dateEl('InvoicingPeriodStartDate', doc.period?.start),
      dateEl('InvoicingPeriodEndDate', doc.period?.end),
      /* Ссылка покупателя — только настоящая: carrierInvoice подставляет номер счёта, если её нет. */
      doc.buyerReference && doc.buyerReference !== doc.number ? el('BuyerReferenceIdentifier', doc.buyerReference, {}, 70) : null,
      amountEl('RowsTotalVatExcludedAmount', t.lineCents),
      amountEl('InvoiceTotalVatExcludedAmount', t.taxExclusiveCents),
      amountEl('InvoiceTotalVatAmount', t.taxCents),
      amountEl('InvoiceTotalVatIncludedAmount', t.taxInclusiveCents),
      ...vatSpecs,
      el('InvoiceFreeText', doc.note, {}, 512),
      group('PaymentTermsDetails', [dateEl('InvoiceDueDate', doc.dueDate)]),
    ]),
    ...rows,
    group('EpiDetails', [
      group('EpiIdentificationDetails', [
        dateEl('EpiDate', doc.issueDate),
        /* EpiReference — NMTOKEN-символы; номер счёта, если подходит, иначе пустой элемент. */
        /^[\w.\-:]{1,35}$/.test(doc.number) ? el('EpiReference', doc.number) : '<EpiReference/>',
      ]),
      group('EpiPartyDetails', [
        `<EpiBfiPartyDetails>${bicOk ? el('EpiBfiIdentifier', bic, { IdentificationSchemeName: 'BIC' }) : ''}</EpiBfiPartyDetails>`,
        group('EpiBeneficiaryPartyDetails', [
          el('EpiNameAddressDetails', chunks(doc.seller.name, 35, 1)[0] ?? null),
          el('EpiAccountID', ctx.iban, { IdentificationSchemeName: 'IBAN' }),
        ]),
      ]),
      group('EpiPaymentInstructionDetails', [
        ref ? el('EpiRemittanceInfoIdentifier', ref.value, { IdentificationSchemeName: ref.scheme }) : null,
        amountEl('EpiInstructedAmount', t.payableCents),
        el('EpiCharge', 'SHA', { ChargeOption: 'SHA' }),
        dateEl('EpiDateOptionDate', doc.dueDate ?? doc.issueDate),
      ]),
    ]),
  ];

  return (
    '<?xml version="1.0" encoding="ISO-8859-15"?>\n' +
    '<Finvoice Version="3.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Finvoice3.0.xsd">' +
    body.filter((x): x is string => Boolean(x)).join('') +
    '</Finvoice>\n'
  );
}
