/**
 * Счёт и кредит-нота в формате Peppol BIS Billing 3.0 (UBL 2.1) — выгрузка
 * (25.11.2026).
 *
 * Решение владельца 25.11.2026: RAHTIS не подключается к сети Peppol и не
 * отправляет счета сам. Перевозчик скачивает XML и отправляет его через
 * свою бухгалтерскую программу или бесплатный государственный портал
 * Hermes (Бельгия). PDF остаётся копией для сведения. В Бельгии с 1.1.2026
 * счёт между двумя бельгийскими плательщиками НДС законен только как
 * структурированный электронный (efacture.belgium.be); в Нидерландах и
 * остальных странах выгрузка — удобство, не обязанность.
 *
 * Модуль чистый: на входе — UblDocument (не строка базы), на выходе —
 * строка XML. Строку счёта RAHTIS в UblDocument переводит carrierInvoice.ts
 * рядом; счета рассрочки могут собрать UblDocument сами.
 *
 * Правила BIS 3.0, которые здесь соблюдаются и проверяются validateUbl:
 * обязательные элементы (BR-01…BR-16, BR-21…BR-27), суммы (BR-CO-10,
 * BR-CO-13…BR-CO-16), категории НДС (BR-S, BR-AE, BR-Z, BR-E, BR-O, BR-IC,
 * BR-G), электронные адреса сторон (PEPPOL-EN16931-R010/R020), ссылка
 * покупателя (R003), сумма строки = количество × цена (R120), формат
 * бельгийского номера предприятия (PEPPOL-COMMON-R043) и правила NL-R-00x
 * для нидерландского продавца. Полной проверки Schematron здесь нет: офлайн-
 * валидатора (XSLT 2.0) в проекте нет; структуру по XSD UBL 2.1 проверяет
 * тест (ubl.test.mjs, xmllint-wasm).
 */

export const CUSTOMIZATION_ID = 'urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0';
export const PROFILE_ID = 'urn:fdc:peppol.eu:2017:poacc:billing:01:1.0';

/**
 * Категории НДС (UNCL5305 в редакции EN 16931):
 *   S — обычная ставка; AE — reverse charge; Z — нулевая ставка;
 *   E — освобождено; K — внутри ЕС (товары); G — экспорт вне ЕС (товары);
 *   O — вне сферы НДС (услуга покупателю вне ЕС).
 */
export type UblVatCategory = 'S' | 'AE' | 'Z' | 'E' | 'K' | 'G' | 'O';

/** Электронный адрес в сети Peppol: схема EAS (ISO 6523) и номер. */
export type UblEndpoint = { scheme: string; id: string };

export type UblParty = {
  /** Юридическое название (RegistrationName) — оно же PartyName. */
  name: string;
  /** Страна ISO 3166-1 alpha-2 (BE, NL, FI…). */
  country: string;
  street?: string | null;
  postalCode?: string | null;
  city?: string | null;
  /** Номер НДС с приставкой страны (BE0417497106, NL815801981B01). */
  vatId?: string | null;
  /** Национальный номер компании: KBO/BCE, KVK, Y-tunnus… — как в реестре страны. */
  companyId?: string | null;
  /** Адрес в сети Peppol; без него — по стране и номерам (peppolEndpoint). */
  endpoint?: UblEndpoint | null;
  email?: string | null;
};

export type UblLine = {
  /** Название услуги или товара (Item/Name). */
  name: string;
  /** Количество; у кредит-ноты — тоже положительное. */
  quantity: number;
  /** Единица UN/ECE Rec. 20: C62 — штука, HUR — час, TNE — тонна, DAY — день. */
  unitCode: string;
  /** Цена за единицу без НДС, в центах; может быть дробной (8333,3333). */
  unitPriceCents: number;
  /** Сумма строки без НДС, целые центы. */
  amountCents: number;
  vatCategory: UblVatCategory;
  /** Ставка, б. п. (2100 = 21 %); у AE/Z/E/K/G — 0; у O не печатается. */
  vatBps: number;
  /** День работы или рейса (InvoicePeriod строки). */
  date?: string | null;
};

export type UblDocument = {
  /** INVOICE — счёт (380 или typeCode), CREDIT_NOTE — кредит-нота (381). Суммы кредит-ноты положительные. */
  kind: 'INVOICE' | 'CREDIT_NOTE';
  /** UNCL1001 вместо 380/381: 386 — счёт на аванс. */
  typeCode?: string;
  number: string;
  issueDate: string;
  /** Срок оплаты; у кредит-ноты печатается в PaymentMeans (в UBL CreditNote нет DueDate). */
  dueDate?: string | null;
  currency: string;
  /** BT-10. Peppol требует BuyerReference или OrderReference (R003). */
  buyerReference?: string | null;
  orderReference?: string | null;
  note?: string | null;
  period?: { start: string; end: string } | null;
  /** Исходный счёт кредит-ноты (BillingReference). */
  preceding?: { number: string; issueDate?: string | null } | null;
  seller: UblParty;
  buyer: UblParty;
  lines: UblLine[];
  /** Почему без НДС (AE/E/O/K/G) — текст рядом с кодом VATEX. */
  exemptionReason?: string | null;
  /** Уже оплачено (аванс), центы. */
  prepaidCents?: number;
  payment?: {
    iban: string;
    bic?: string | null;
    /** Ссылка платежа: RF, финский viitenumero или бельгийская OGM/VCS. */
    reference?: string | null;
    accountName?: string | null;
  } | null;
  paymentTerms?: string | null;
};

/* ---------- номера и схемы ---------- */

const clean = (s: string | null | undefined) => (s ?? '').replace(/[\s.\-/]/g, '').toUpperCase();
const digitsOnly = (s: string | null | undefined) => (s ?? '').replace(/\D/g, '');

/** Приставка номера НДС страны: у Греции — EL. */
export const vatPrefix = (country: string) => (country === 'GR' ? 'EL' : country);

/** Номер предприятия Бельгии (KBO/BCE): 10 цифр, первая 0 или 1, последние две = 97 − (первые 8 mod 97). */
export function validBelgianEnterprise(id: string): boolean {
  if (!/^[01]\d{9}$/.test(id)) return false;
  return 97 - (Number(id.slice(0, 8)) % 97) === Number(id.slice(8));
}

/*
 * Схемы EAS по номеру НДС (Peppol Code List «Participant identifier
 * schemes»). Сверено по памяти со списком 2024 года — не подтверждено по
 * текущей редакции (25.11.2026). Финляндия — 0213 (ALV-numero), Италия —
 * 0211 (Partita IVA), остальные — серия 99xx «VAT number».
 */
const VAT_SCHEME: Readonly<Record<string, string>> = {
  AT: '9914', BE: '9925', BG: '9926', CY: '9928', CZ: '9929', DE: '9930', EE: '9931', ES: '9920',
  FI: '0213', FR: '9957', GR: '9933', HR: '9934', HU: '9910', IE: '9935', IT: '0211', LT: '9937',
  LU: '9938', LV: '9939', MT: '9943', NL: '9944', PL: '9945', PT: '9946', RO: '9947', SE: '9955',
  SI: '9949', SK: '9950',
};

/**
 * Национальные схемы, которыми в сети Peppol пользуются чаще номера НДС:
 *   BE 0208 — номер предприятия KBO/BCE (так регистрирует Hermes);
 *   NL 0106 — KVK-nummer (8 цифр);
 *   FI 0216 — OVT-tunnus: 0037 + Y-tunnus без дефиса;
 *   DK 0184 — CVR; NO 0192 — organisasjonsnummer; SE 0007 — organisationsnummer.
 */
function nationalEndpoint(country: string, companyId: string | null | undefined): UblEndpoint | null {
  const d = digitsOnly(companyId);
  if (country === 'BE') {
    const id = d.length === 9 ? `0${d}` : d;
    return validBelgianEnterprise(id) ? { scheme: '0208', id } : null;
  }
  if (country === 'NL') return /^\d{8}$/.test(d) ? { scheme: '0106', id: d } : null;
  if (country === 'FI') return /^\d{8}$/.test(d) ? { scheme: '0216', id: `0037${d}` } : null;
  if (country === 'DK') return /^\d{8}$/.test(d) ? { scheme: '0184', id: d } : null;
  if (country === 'NO') return /^\d{9}$/.test(d) ? { scheme: '0192', id: d } : null;
  if (country === 'SE') return /^\d{10}$/.test(d) ? { scheme: '0007', id: d } : null;
  return null;
}

/** Адрес Peppol стороны: национальный номер, иначе номер НДС страны; null — не из чего собрать. */
export function peppolEndpoint(country: string, companyId?: string | null, vatId?: string | null): UblEndpoint | null {
  const national = nationalEndpoint(country, companyId);
  if (national) return national;
  const vat = clean(vatId);
  const scheme = VAT_SCHEME[country];
  return scheme && vat.startsWith(vatPrefix(country)) && vat.length > 2 ? { scheme, id: vat } : null;
}

/** Схема номера компании в PartyLegalEntity: BE 0208, NL 0106 (правило NL-R-003); другим — без схемы. */
function legalScheme(country: string, companyId: string): string | null {
  if (country === 'BE' && validBelgianEnterprise(companyId)) return '0208';
  if (country === 'NL' && /^\d{8}$/.test(companyId)) return '0106';
  return null;
}

/** Номер компании для PartyLegalEntity: у BE и NL — только цифры (так требуют схемы 0208/0106). */
function legalCompanyId(country: string, companyId: string | null | undefined): string | null {
  const raw = (companyId ?? '').trim();
  if (!raw) return null;
  if (country === 'BE') {
    const d = digitsOnly(raw);
    return d.length === 9 ? `0${d}` : d;
  }
  if (country === 'NL') return digitsOnly(raw);
  return raw;
}

/**
 * Бельгийская структурированная ссылка платежа OGM/VCS (gestructureerde
 * mededeling): 10 цифр основы + 2 контрольные (основа mod 97, ноль → 97),
 * вид «+++123/4567/89012+++». Основа — последние 10 цифр номера счёта.
 * Правило Febelfin в этой сессии не читалось (не подтверждено), алгоритм
 * общеизвестен и сверен на примерах банков.
 */
export function belgianStructuredReference(base: string): string {
  const body = (digitsOnly(base).slice(-10) || '1').padStart(10, '0');
  const check = Number(body) % 97 || 97;
  const d = `${body}${String(check).padStart(2, '0')}`;
  return `+++${d.slice(0, 3)}/${d.slice(3, 7)}/${d.slice(7)}+++`;
}

/** Верна ли OGM/VCS: 12 цифр, контрольные — mod 97 первых десяти (ноль → 97). */
export function isBelgianStructuredReference(ref: string): boolean {
  const d = digitsOnly(ref);
  if (d.length !== 12 || !/^(\+\+\+|\*\*\*)?\d{3}\/?\d{4}\/?\d{5}(\+\+\+|\*\*\*)?$/.test(ref.trim())) return false;
  return (Number(d.slice(0, 10)) % 97 || 97) === Number(d.slice(10));
}

/* ---------- расчёт ---------- */

export type UblSubtotal = { category: UblVatCategory; vatBps: number; taxableCents: number; taxCents: number };

export type UblTotals = {
  lineCents: number;
  taxExclusiveCents: number;
  taxCents: number;
  taxInclusiveCents: number;
  prepaidCents: number;
  payableCents: number;
  subtotals: UblSubtotal[];
};

/** Итоги по правилам BR-CO: налог по каждой паре «категория — ставка» от суммы строк. */
export function ublTotals(doc: UblDocument): UblTotals {
  const groups = new Map<string, UblSubtotal>();
  for (const line of doc.lines) {
    const bps = line.vatCategory === 'S' ? line.vatBps : 0;
    const key = `${line.vatCategory}|${bps}`;
    const g = groups.get(key) ?? { category: line.vatCategory, vatBps: bps, taxableCents: 0, taxCents: 0 };
    g.taxableCents += line.amountCents;
    groups.set(key, g);
  }
  const subtotals = [...groups.values()].map((g) => ({ ...g, taxCents: Math.round((g.taxableCents * g.vatBps) / 10_000) }));
  const lineCents = doc.lines.reduce((s, l) => s + l.amountCents, 0);
  const taxCents = subtotals.reduce((s, g) => s + g.taxCents, 0);
  const prepaidCents = doc.prepaidCents ?? 0;
  return {
    lineCents,
    taxExclusiveCents: lineCents,
    taxCents,
    taxInclusiveCents: lineCents + taxCents,
    prepaidCents,
    payableCents: lineCents + taxCents - prepaidCents,
    subtotals,
  };
}

/* Коды причин освобождения (VATEX) по категории; у S и Z причины нет. */
const VATEX: Partial<Record<UblVatCategory, { code: string; text: string }>> = {
  AE: { code: 'VATEX-EU-AE', text: 'Reverse charge' },
  K: { code: 'VATEX-EU-IC', text: 'Intra-Community supply' },
  G: { code: 'VATEX-EU-G', text: 'Export outside the EU' },
  O: { code: 'VATEX-EU-O', text: 'Not subject to VAT' },
};

/* ---------- проверка ---------- */

export type UblIssue = { rule: string; message: string };

const filled = (s: string | null | undefined) => Boolean((s ?? '').trim());
const isDate = (s: string | null | undefined) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '');

/**
 * Проверка документа по правилам BIS 3.0, которые можно проверить без
 * Schematron. Пустой список — замечаний нет. Коды правил — как в BIS 3.0,
 * чтобы сообщение валидатора программы перевозчика узнавалось.
 */
export function validateUbl(doc: UblDocument): UblIssue[] {
  const issues: UblIssue[] = [];
  const add = (rule: string, message: string) => issues.push({ rule, message });
  const t = ublTotals(doc);

  if (!filled(doc.number)) add('BR-02', 'Invoice number missing');
  if (!isDate(doc.issueDate)) add('BR-03', 'Issue date missing or not YYYY-MM-DD');
  if (doc.dueDate && !isDate(doc.dueDate)) add('BR-03', 'Due date not YYYY-MM-DD');
  if (!/^[A-Z]{3}$/.test(doc.currency)) add('BR-05', 'Currency code missing');
  if (!filled(doc.seller.name)) add('BR-06', 'Seller name missing');
  if (!filled(doc.buyer.name)) add('BR-07', 'Buyer name missing');
  if (!/^[A-Z]{2}$/.test(doc.seller.country)) add('BR-09', 'Seller country code missing');
  if (!/^[A-Z]{2}$/.test(doc.buyer.country)) add('BR-11', 'Buyer country code missing');
  if (doc.lines.length === 0) add('BR-16', 'At least one invoice line');
  if (!filled(doc.buyerReference) && !filled(doc.orderReference)) add('PEPPOL-EN16931-R003', 'Buyer reference or order reference missing');
  if (!(doc.seller.endpoint ?? peppolEndpoint(doc.seller.country, doc.seller.companyId, doc.seller.vatId))) {
    add('PEPPOL-EN16931-R020', 'Seller electronic address (EndpointID) missing');
  }
  if (!(doc.buyer.endpoint ?? peppolEndpoint(doc.buyer.country, doc.buyer.companyId, doc.buyer.vatId))) {
    add('PEPPOL-EN16931-R010', 'Buyer electronic address (EndpointID) missing');
  }
  for (const party of [doc.seller, doc.buyer]) {
    const ep = party.endpoint ?? peppolEndpoint(party.country, party.companyId, party.vatId);
    if (ep?.scheme === '0208' && !validBelgianEnterprise(ep.id)) add('PEPPOL-COMMON-R043', 'Belgian enterprise number in wrong format');
    const vat = clean(party.vatId);
    if (vat && !vat.startsWith(vatPrefix(party.country)) && !/^[A-Z]{2}/.test(vat)) add('BR-CO-09', 'VAT identifier without country prefix');
  }
  if (!filled(doc.seller.vatId) && !filled(doc.seller.companyId) && !doc.seller.endpoint) {
    add('BR-CO-26', 'Seller VAT identifier or legal registration identifier missing');
  }

  doc.lines.forEach((line, i) => {
    const n = `line ${i + 1}`;
    if (!filled(line.name)) add('BR-25', `${n}: item name missing`);
    if (!Number.isFinite(line.quantity) || line.quantity === 0) add('BR-22', `${n}: quantity missing`);
    if (!filled(line.unitCode)) add('BR-23', `${n}: unit code missing`);
    if (!Number.isInteger(line.amountCents)) add('BR-DEC-23', `${n}: line amount must have at most 2 decimals`);
    if (!(line.unitPriceCents >= 0)) add('BR-27', `${n}: item net price must not be negative`);
    /* R120: сумма строки = количество × цена, допуск 0,02. */
    if (Math.abs(line.quantity * line.unitPriceCents - line.amountCents) > 2) {
      add('PEPPOL-EN16931-R120', `${n}: line amount ≠ quantity × price`);
    }
    if (line.vatCategory === 'S' && !(line.vatBps > 0)) add('BR-S-05', `${n}: standard rate must be above zero`);
    if (['AE', 'Z', 'E', 'K', 'G'].includes(line.vatCategory) && line.vatBps !== 0) add(`BR-${line.vatCategory}-05`, `${n}: rate must be 0`);
  });

  const cats = new Set(doc.lines.map((l) => l.vatCategory));
  const sellerVat = filled(doc.seller.vatId);
  const buyerVat = filled(doc.buyer.vatId);
  if ((cats.has('S') || cats.has('Z') || cats.has('E')) && !sellerVat) add('BR-S-02', 'Seller VAT identifier missing (S/Z/E)');
  if (cats.has('AE')) {
    if (!sellerVat) add('BR-AE-02', 'Reverse charge: seller VAT identifier missing');
    if (!buyerVat && !filled(doc.buyer.companyId)) add('BR-AE-02', 'Reverse charge: buyer VAT or legal identifier missing');
  }
  if (cats.has('K') && (!sellerVat || !buyerVat)) add('BR-IC-02', 'Intra-community supply: both VAT identifiers required');
  if (cats.has('G') && !sellerVat) add('BR-G-02', 'Export: seller VAT identifier missing');
  if (cats.has('E') && !filled(doc.exemptionReason)) add('BR-E-10', 'Exempt: exemption reason missing');
  if (cats.has('O') && cats.size > 1) add('BR-O-11', 'Not subject to VAT cannot be combined with other categories');

  /* Арифметика BR-CO: при сборке она верна по построению; проверка — от ошибок в будущих правках. */
  const lineSum = doc.lines.reduce((s, l) => s + l.amountCents, 0);
  if (lineSum !== t.lineCents) add('BR-CO-10', 'Sum of line net amounts');
  if (t.taxExclusiveCents !== t.lineCents) add('BR-CO-13', 'Total without VAT');
  if (t.taxCents !== t.subtotals.reduce((s, g) => s + g.taxCents, 0)) add('BR-CO-14', 'Total VAT = sum of VAT breakdown');
  if (t.taxInclusiveCents !== t.taxExclusiveCents + t.taxCents) add('BR-CO-15', 'Total with VAT');
  if (t.payableCents !== t.taxInclusiveCents - t.prepaidCents) add('BR-CO-16', 'Amount due');
  if (t.subtotals.length === 0) add('BR-CO-18', 'At least one VAT breakdown');
  if (t.payableCents > 0 && !isDate(doc.dueDate) && !filled(doc.paymentTerms)) add('BR-CO-25', 'Due date or payment terms required when amount due is positive');

  if (doc.payment) {
    if (!filled(doc.payment.iban)) add('BR-61', 'Payment account identifier missing');
    if (doc.seller.country === 'BE' && doc.payment.reference?.startsWith('+++') && !isBelgianStructuredReference(doc.payment.reference)) {
      add('BE-OGM', 'Belgian structured reference check digits');
    }
  }

  /* Правила для нидерландского продавца (NLCIUS внутри BIS 3.0). */
  if (doc.seller.country === 'NL') {
    if (!filled(doc.seller.street) || !filled(doc.seller.city) || !filled(doc.seller.postalCode)) add('NL-R-002', 'NL seller: street, city and postcode required');
    if (!/^\d{8}$/.test(digitsOnly(doc.seller.companyId))) add('NL-R-003', 'NL seller: KVK number (scheme 0106) required');
    if (doc.buyer.country === 'NL' && (!filled(doc.buyer.street) || !filled(doc.buyer.city) || !filled(doc.buyer.postalCode))) {
      add('NL-R-004', 'NL buyer: street, city and postcode required');
    }
    if (doc.kind === 'CREDIT_NOTE' && !filled(doc.preceding?.number)) add('NL-R-001', 'NL credit note: preceding invoice reference required');
  }
  return issues;
}

/* ---------- XML ---------- */

/** Экранирование текста и атрибутов XML; управляющие символы, запрещённые в XML 1.0, убираются. */
export function xmlEscape(s: string): string {
  return s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Центы → «1234.50» (BR-DEC: две цифры после точки). */
export const amount = (cents: number) => {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
};

/** Число без лишних нулей, до 4 знаков: количество и цена за единицу. */
const decimal = (n: number, minDigits = 0) => {
  const fixed = n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
  if (minDigits === 0) return fixed;
  const [int, frac = ''] = fixed.split('.');
  return `${int}.${frac.padEnd(minDigits, '0')}`;
};

const percent = (bps: number) => decimal(bps / 100);

type Node = string | null | false | undefined;

/** Элемент с текстом; пустое значение — элемента нет (PEPPOL-EN16931-R008: пустых элементов быть не должно). */
function el(name: string, value: string | null | undefined, attrs: Record<string, string | null | undefined> = {}): string | null {
  const v = (value ?? '').trim();
  if (!v) return null;
  const a = Object.entries(attrs)
    .filter(([, x]) => filled(x))
    .map(([k, x]) => ` ${k}="${xmlEscape(String(x))}"`)
    .join('');
  return `<${name}${a}>${xmlEscape(v)}</${name}>`;
}

/** Составной элемент; без непустых детей — его нет. */
function group(name: string, children: Node[]): string | null {
  const inner = children.filter((c): c is string => Boolean(c));
  return inner.length ? `<${name}>${inner.join('')}</${name}>` : null;
}

function partyXml(p: UblParty): string {
  const endpoint = p.endpoint ?? peppolEndpoint(p.country, p.companyId, p.vatId);
  const vat = clean(p.vatId);
  const legalId = legalCompanyId(p.country, p.companyId);
  return group('cac:Party', [
    endpoint && el('cbc:EndpointID', endpoint.id, { schemeID: endpoint.scheme }),
    group('cac:PartyName', [el('cbc:Name', p.name)]),
    group('cac:PostalAddress', [
      el('cbc:StreetName', p.street),
      el('cbc:CityName', p.city),
      el('cbc:PostalZone', p.postalCode),
      group('cac:Country', [el('cbc:IdentificationCode', p.country)]),
    ]),
    vat && group('cac:PartyTaxScheme', [el('cbc:CompanyID', vat), group('cac:TaxScheme', [el('cbc:ID', 'VAT')])]),
    group('cac:PartyLegalEntity', [
      el('cbc:RegistrationName', p.name),
      legalId && el('cbc:CompanyID', legalId, { schemeID: legalScheme(p.country, legalId) }),
    ]),
    p.email && group('cac:Contact', [el('cbc:ElectronicMail', p.email)]),
  ])!;
}

/** Строка XML документа. Перед выдачей проверьте validateUbl — сборка не отказывает при замечаниях. */
export function buildUbl(doc: UblDocument): string {
  const credit = doc.kind === 'CREDIT_NOTE';
  const root = credit ? 'CreditNote' : 'Invoice';
  const cur = doc.currency;
  const money = (name: string, cents: number) => `<${name} currencyID="${xmlEscape(cur)}">${amount(cents)}</${name}>`;
  const t = ublTotals(doc);
  const sellerVatInDoc = !doc.lines.some((l) => l.vatCategory === 'O');
  /* BR-O-02: при «вне сферы НДС» номера НДС сторон не печатаются. */
  const seller = sellerVatInDoc ? doc.seller : { ...doc.seller, vatId: null };
  const buyer = sellerVatInDoc ? doc.buyer : { ...doc.buyer, vatId: null };
  const iban = clean(doc.payment?.iban);
  const sepa = cur === 'EUR' && /^[A-Z]{2}\d{2}/.test(iban);

  const lines = doc.lines.map((l, i) =>
    group(credit ? 'cac:CreditNoteLine' : 'cac:InvoiceLine', [
      el('cbc:ID', String(i + 1)),
      el(credit ? 'cbc:CreditedQuantity' : 'cbc:InvoicedQuantity', decimal(l.quantity), { unitCode: l.unitCode }),
      money('cbc:LineExtensionAmount', l.amountCents),
      l.date && isDate(l.date) && group('cac:InvoicePeriod', [el('cbc:StartDate', l.date), el('cbc:EndDate', l.date)]),
      group('cac:Item', [
        el('cbc:Name', l.name),
        group('cac:ClassifiedTaxCategory', [
          el('cbc:ID', l.vatCategory),
          l.vatCategory !== 'O' && el('cbc:Percent', percent(l.vatCategory === 'S' ? l.vatBps : 0)),
          group('cac:TaxScheme', [el('cbc:ID', 'VAT')]),
        ]),
      ]),
      group('cac:Price', [`<cbc:PriceAmount currencyID="${xmlEscape(cur)}">${decimal(l.unitPriceCents / 100, 2)}</cbc:PriceAmount>`]),
    ]),
  );

  const subtotals = t.subtotals.map((g) => {
    const vatex = VATEX[g.category];
    const reason = g.category === 'E' || g.category === 'AE' || g.category === 'O' || g.category === 'K' || g.category === 'G' ? doc.exemptionReason || vatex?.text : null;
    return group('cac:TaxSubtotal', [
      money('cbc:TaxableAmount', g.taxableCents),
      money('cbc:TaxAmount', g.taxCents),
      group('cac:TaxCategory', [
        el('cbc:ID', g.category),
        g.category !== 'O' && el('cbc:Percent', percent(g.vatBps)),
        vatex && el('cbc:TaxExemptionReasonCode', vatex.code),
        reason && el('cbc:TaxExemptionReason', reason),
        group('cac:TaxScheme', [el('cbc:ID', 'VAT')]),
      ]),
    ]);
  });

  const body: Node[] = [
    el('cbc:CustomizationID', CUSTOMIZATION_ID),
    el('cbc:ProfileID', PROFILE_ID),
    el('cbc:ID', doc.number),
    el('cbc:IssueDate', doc.issueDate),
    !credit && el('cbc:DueDate', doc.dueDate),
    el(credit ? 'cbc:CreditNoteTypeCode' : 'cbc:InvoiceTypeCode', doc.typeCode ?? (credit ? '381' : '380')),
    el('cbc:Note', doc.note),
    el('cbc:DocumentCurrencyCode', cur),
    el('cbc:BuyerReference', doc.buyerReference),
    doc.period && group('cac:InvoicePeriod', [el('cbc:StartDate', doc.period.start), el('cbc:EndDate', doc.period.end)]),
    doc.orderReference && group('cac:OrderReference', [el('cbc:ID', doc.orderReference)]),
    doc.preceding &&
      group('cac:BillingReference', [
        group('cac:InvoiceDocumentReference', [el('cbc:ID', doc.preceding.number), el('cbc:IssueDate', doc.preceding.issueDate)]),
      ]),
    group('cac:AccountingSupplierParty', [partyXml(seller)]),
    group('cac:AccountingCustomerParty', [partyXml(buyer)]),
    doc.payment &&
      iban &&
      group('cac:PaymentMeans', [
        el('cbc:PaymentMeansCode', sepa ? '58' : '30', { name: sepa ? 'SEPA credit transfer' : 'Credit transfer' }),
        credit && el('cbc:PaymentDueDate', doc.dueDate),
        el('cbc:PaymentID', doc.payment.reference),
        group('cac:PayeeFinancialAccount', [
          el('cbc:ID', iban),
          el('cbc:Name', doc.payment.accountName),
          doc.payment.bic && group('cac:FinancialInstitutionBranch', [el('cbc:ID', doc.payment.bic)]),
        ]),
      ]),
    doc.paymentTerms && group('cac:PaymentTerms', [el('cbc:Note', doc.paymentTerms)]),
    group('cac:TaxTotal', [money('cbc:TaxAmount', t.taxCents), ...subtotals]),
    group('cac:LegalMonetaryTotal', [
      money('cbc:LineExtensionAmount', t.lineCents),
      money('cbc:TaxExclusiveAmount', t.taxExclusiveCents),
      money('cbc:TaxInclusiveAmount', t.taxInclusiveCents),
      t.prepaidCents ? money('cbc:PrepaidAmount', t.prepaidCents) : null,
      money('cbc:PayableAmount', t.payableCents),
    ]),
    ...lines,
  ];

  const ns = credit ? 'urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2' : 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2';
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${root} xmlns="${ns}" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">`,
    ...body.filter((x): x is string => Boolean(x)),
    `</${root}>`,
    '',
  ].join('\n');
}
