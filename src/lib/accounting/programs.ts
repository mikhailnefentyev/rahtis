/**
 * Бухгалтерские программы для заявки на интеграцию (Kirjanpito, 26.11.2026).
 *
 * Коды хранятся в accounting_integration_requests.program; названия —
 * собственные имена продуктов, не переводятся. Группы — по странам, где
 * программой пользуются чаще всего; список не обещание интеграции, а
 * подсказка в форме. OTHER — своё название в поле рядом.
 *
 * Без импортов из приложения: модуль читают сервер, клиент и тесты.
 */

export type AccountingProgram = { code: string; name: string };
export type ProgramGroup = { countries: string[]; programs: AccountingProgram[] };

export const PROGRAM_GROUPS: readonly ProgramGroup[] = [
  {
    countries: ['FI'],
    programs: [
      { code: 'NETVISOR', name: 'Netvisor' },
      { code: 'PROCOUNTOR', name: 'Procountor' },
      { code: 'FENNOA', name: 'Fennoa' },
      { code: 'VISMA_FIVALDI', name: 'Visma Fivaldi' },
      { code: 'TALENOM', name: 'Talenom' },
      { code: 'HEEROS', name: 'Heeros' },
    ],
  },
  {
    countries: ['SE'],
    programs: [
      { code: 'FORTNOX', name: 'Fortnox' },
      { code: 'VISMA_EEKONOMI', name: 'Visma eEkonomi' },
      { code: 'BOKIO', name: 'Bokio' },
    ],
  },
  {
    countries: ['NO'],
    programs: [
      { code: 'TRIPLETEX', name: 'Tripletex' },
      { code: 'POWEROFFICE', name: 'PowerOffice Go' },
      { code: 'FIKEN', name: 'Fiken' },
    ],
  },
  {
    countries: ['DK'],
    programs: [
      { code: 'ECONOMIC', name: 'e-conomic' },
      { code: 'DINERO', name: 'Dinero' },
      { code: 'BILLY', name: 'Billy' },
    ],
  },
  {
    countries: ['EE'],
    programs: [
      { code: 'MERIT', name: 'Merit Aktiva' },
      { code: 'DIRECTO', name: 'Directo' },
      { code: 'SIMPLBOOKS', name: 'SimplBooks' },
    ],
  },
  {
    countries: ['LV', 'LT'],
    programs: [
      { code: 'JUMIS', name: 'Jumis' },
      { code: 'RIVILE', name: 'Rivilė' },
      { code: 'B1_LT', name: 'B1.lt' },
    ],
  },
  {
    countries: ['PL'],
    programs: [
      { code: 'COMARCH', name: 'Comarch ERP Optima' },
      { code: 'SYMFONIA', name: 'Symfonia' },
      { code: 'INSERT_SUBIEKT', name: 'InsERT Subiekt' },
      { code: 'WFIRMA', name: 'wFirma' },
    ],
  },
  {
    countries: ['DE', 'AT'],
    programs: [
      { code: 'DATEV', name: 'DATEV' },
      { code: 'LEXOFFICE', name: 'lexoffice' },
      { code: 'SEVDESK', name: 'sevDesk' },
    ],
  },
  {
    countries: ['NL'],
    programs: [
      { code: 'EXACT_ONLINE', name: 'Exact Online' },
      { code: 'TWINFIELD', name: 'Twinfield' },
      { code: 'MONEYBIRD', name: 'Moneybird' },
    ],
  },
  /* Чехия (03.12.2026, docs/countries/cz.md § 8): POHODA и Money S3 — XML-импорт задокументирован. */
  {
    countries: ['CZ'],
    programs: [
      { code: 'POHODA', name: 'POHODA' },
      { code: 'MONEY_S3', name: 'Money S3' },
      { code: 'ABRA_FLEXI', name: 'ABRA Flexi' },
      { code: 'HELIOS', name: 'Helios' },
    ],
  },
  {
    countries: ['BE', 'LU'],
    programs: [
      { code: 'ODOO', name: 'Odoo' },
      { code: 'YUKI', name: 'Yuki' },
      { code: 'WINBOOKS', name: 'WinBooks' },
    ],
  },
  {
    countries: ['RO'],
    programs: [
      { code: 'SMARTBILL', name: 'SmartBill' },
      { code: 'SAGA', name: 'Saga' },
    ],
  },
];

export const OTHER_PROGRAM = 'OTHER';

export const INTEGRATION_SCOPES = ['SALES_INVOICES', 'PAYMENTS', 'CUSTOMERS', 'PAYROLL', 'COSTS'] as const;
export type IntegrationScope = (typeof INTEGRATION_SCOPES)[number];

export const INTEGRATION_STATUSES = ['NEW', 'IN_PROGRESS', 'DONE', 'DECLINED'] as const;
export type IntegrationStatus = (typeof INTEGRATION_STATUSES)[number];

const NAMES = new Map(PROGRAM_GROUPS.flatMap((g) => g.programs.map((p) => [p.code, p.name] as const)));

export function isProgramCode(code: string): boolean {
  return code === OTHER_PROGRAM || NAMES.has(code);
}

/** Название для списка: у OTHER — то, что вписал клиент. */
export function programName(code: string, other?: string | null): string {
  if (code === OTHER_PROGRAM) return (other ?? '').trim() || code;
  return NAMES.get(code) ?? code;
}

/** Группы в порядке: сначала страна компании, потом остальные как в списке. */
export function groupsForCountry(country: string | null | undefined): ProgramGroup[] {
  const c = (country ?? '').toUpperCase();
  const own = PROGRAM_GROUPS.filter((g) => g.countries.includes(c));
  return [...own, ...PROGRAM_GROUPS.filter((g) => !g.countries.includes(c))];
}
