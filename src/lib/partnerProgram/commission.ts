/**
 * Комиссия партнёра-реселлера (26.11.2026, миграция 20261208100000_partners).
 *
 * Единственное место расчёта: кабинет партнёра, выписка CSV и админка
 * берут цифры отсюда. База отдаёт только оплаченные сборы подписки
 * приведённых компаний (public.partner_fee_lines) и выплаты.
 *
 * Правило владельца:
 *   · ставка — commission_bps от суммы без НДС (2000 = 20 %);
 *   · только платежи с датой оплаты внутри окна: от даты ПЕРВОГО
 *     оплаченного платежа компании (с суммой больше нуля) и
 *     commission_months месяцев вперёд, конец не включая;
 *   · неоплаченный сбор в строки не попадает вовсе: снятая отметка
 *     оплаты (возврат) убирает и комиссию, баланс может уйти в минус;
 *   · год вперёд (kind ANNUAL) — одна строка: комиссия со всей суммы,
 *     если дата оплаты в окне;
 *   · ставка и срок — снятые в момент привязки компании
 *     (partner_company_terms, приходят в каждой строке); текущие
 *     условия партнёра — только запасной вариант для строки без снимка;
 *   · кредит-нота (hyvityslasku, 26.11.2026) по оплаченному сбору
 *     уменьшает комиссию пропорционально: сумма кредит-ноты / сумма
 *     сбора × комиссия сбора — отрицательной строкой в периоде, когда
 *     кредит-нота записана. Сбор вне окна или уже без отметки оплаты —
 *     строка с нулём: снимать нечего. Сумма снятого не больше комиссии
 *     сбора.
 *
 * Даты — строки YYYY-MM-DD (дата оплаты по Хельсинки считается в базе).
 * Без зависимостей: модуль читает node --test.
 */

export type FeeLine = {
  fee_id: string;
  company_id: string;
  /** Месяц сбора, первое число. У года вперёд — первый месяц года. */
  month: string;
  kind: string;
  active_vehicles: number;
  net_cents: number;
  /** Дата оплаты, YYYY-MM-DD. */
  paid_on: string;
  /** Условия, снятые при привязке компании. NULL — берутся текущие условия партнёра. */
  commission_bps?: number | null;
  commission_months?: number | null;
};

export type CommissionTerms = { commission_bps: number; commission_months: number };

export type CommissionLine = FeeLine & {
  window_start: string;
  /** Первый день после окна. */
  window_end: string;
  in_window: boolean;
  commission_cents: number;
  /** Строка кредит-ноты: fee_id — id кредит-ноты, refund_of — исходный сбор, суммы отрицательные. */
  refund_of?: string | null;
  /** Доля главного с клиента подагента (30.11.2026): название подагента. */
  via?: string | null;
};

/** Кредит-нота по сбору приведённой компании (public.partner_refund_lines). */
export type RefundLine = {
  credit_note_id: string;
  fee_id: string;
  company_id: string;
  month: string;
  kind: string;
  /** Сумма кредит-ноты без НДС, положительная. */
  net_cents: number;
  /** Дата записи кредит-ноты, YYYY-MM-DD: в этом периоде снимается комиссия. */
  recorded_on: string;
};

export type Payout = { amount_cents: number; paid_on: string };

/** Дата + N месяцев; 31.1 + 1 → 28/29.2, как interval в Postgres. */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const index = y * 12 + (m - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${String(month).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
}

/** Комиссия с одной суммы: округление до цента, половина — вверх. */
export function commissionOf(netCents: number, bps: number): number {
  return Math.round((netCents * bps) / 10000);
}

/**
 * Строки с окном и комиссией. Без кредит-нот порядок строк сохраняется;
 * с ними строки кредит-нот встают по дате записи. terms — запасные
 * условия для строк без снимка.
 */
export function commissionLines(lines: FeeLine[], terms: CommissionTerms, refunds: RefundLine[] = []): CommissionLine[] {
  const fees = feeCommissionLines(lines, terms);
  if (refunds.length === 0) return fees;

  const byFee = new Map(fees.map((line) => [line.fee_id, line]));
  const taken = new Map<string, number>();
  const refundRows = [...refunds]
    .sort((a, b) => (a.recorded_on < b.recorded_on ? -1 : a.recorded_on > b.recorded_on ? 1 : 0))
    .map((refund): CommissionLine => {
      const original = byFee.get(refund.fee_id);
      let commission = 0;
      if (original && original.in_window && original.net_cents > 0 && original.commission_cents > 0) {
        const share = Math.round((original.commission_cents * refund.net_cents) / original.net_cents);
        const left = original.commission_cents - (taken.get(refund.fee_id) ?? 0);
        commission = Math.min(share, left);
        taken.set(refund.fee_id, (taken.get(refund.fee_id) ?? 0) + commission);
      }
      return {
        fee_id: refund.credit_note_id,
        refund_of: refund.fee_id,
        company_id: refund.company_id,
        month: refund.month,
        kind: refund.kind,
        active_vehicles: original?.active_vehicles ?? 0,
        net_cents: -refund.net_cents,
        paid_on: refund.recorded_on,
        commission_bps: original?.commission_bps ?? null,
        commission_months: original?.commission_months ?? null,
        window_start: original?.window_start ?? refund.recorded_on,
        window_end: original?.window_end ?? refund.recorded_on,
        in_window: Boolean(original?.in_window),
        commission_cents: commission === 0 ? 0 : -commission,
      };
    });

  /* Стабильно по дате: сборы в прежнем порядке, кредит-нота — после сборов того же дня. */
  return [...fees, ...refundRows]
    .map((line, index) => ({ line, index }))
    .sort((a, b) => (a.line.paid_on < b.line.paid_on ? -1 : a.line.paid_on > b.line.paid_on ? 1 : a.index - b.index))
    .map(({ line }) => line);
}

function feeCommissionLines(lines: FeeLine[], terms: CommissionTerms): CommissionLine[] {
  const first = new Map<string, string>();
  for (const line of lines) {
    if (line.net_cents <= 0) continue;
    const seen = first.get(line.company_id);
    if (!seen || line.paid_on < seen) first.set(line.company_id, line.paid_on);
  }

  return lines.map((line) => {
    const bps = line.commission_bps ?? terms.commission_bps;
    const months = line.commission_months ?? terms.commission_months;
    const start = first.get(line.company_id) ?? line.paid_on;
    const end = addMonths(start, months);
    const inWindow = line.net_cents > 0 && line.paid_on >= start && line.paid_on < end;
    return {
      ...line,
      window_start: start,
      window_end: end,
      in_window: inWindow,
      commission_cents: inWindow ? commissionOf(line.net_cents, bps) : 0,
    };
  });
}

/** Квартал даты: начало квартала YYYY-MM-01 и метка «2027 Q1». */
export function quarterOf(date: string): { start: string; label: string } {
  const [y, m] = date.split('-').map(Number);
  const q = Math.floor((m - 1) / 3);
  return { start: `${y}-${String(q * 3 + 1).padStart(2, '0')}-01`, label: `${y} Q${q + 1}` };
}

export type PeriodTotal = {
  /** Начало периода: месяц YYYY-MM-01 или квартал. */
  start: string;
  label: string;
  paid_net_cents: number;
  commission_net_cents: number;
  commission_cents: number;
  payments: number;
};

function totalsBy(lines: CommissionLine[], key: (date: string) => { start: string; label: string }): PeriodTotal[] {
  const map = new Map<string, PeriodTotal>();
  for (const line of lines) {
    const { start, label } = key(line.paid_on);
    const row = map.get(start) ?? { start, label, paid_net_cents: 0, commission_net_cents: 0, commission_cents: 0, payments: 0 };
    row.paid_net_cents += line.net_cents;
    if (line.in_window) row.commission_net_cents += line.net_cents;
    row.commission_cents += line.commission_cents;
    if (!line.refund_of) row.payments += 1;
    map.set(start, row);
  }
  return [...map.values()].sort((a, b) => (a.start < b.start ? 1 : -1));
}

/** По кварталам даты оплаты, новые первыми. */
export function quarterTotals(lines: CommissionLine[]): PeriodTotal[] {
  return totalsBy(lines, quarterOf);
}

/** По месяцам даты оплаты, новые первыми. */
export function monthTotals(lines: CommissionLine[]): PeriodTotal[] {
  return totalsBy(lines, (date) => ({ start: `${date.slice(0, 7)}-01`, label: date.slice(0, 7) }));
}

export type CompanyTotal = {
  paid_net_cents: number;
  commission_cents: number;
  window_start: string | null;
  window_end: string | null;
};

/** Итог по компании: сколько заплатила, комиссия, окно. */
export function companyTotals(lines: CommissionLine[]): Map<string, CompanyTotal> {
  const map = new Map<string, CompanyTotal>();
  for (const line of lines) {
    const row = map.get(line.company_id) ?? { paid_net_cents: 0, commission_cents: 0, window_start: null, window_end: null };
    row.paid_net_cents += line.net_cents;
    row.commission_cents += line.commission_cents;
    if (line.net_cents > 0) {
      row.window_start = line.window_start;
      row.window_end = line.window_end;
    }
    map.set(line.company_id, row);
  }
  return map;
}

/** Баланс: начислено минус выплачено. Может быть отрицательным (возврат после выплаты). */
export function partnerBalance(lines: CommissionLine[], payouts: Payout[]): { accrued_cents: number; paid_out_cents: number; balance_cents: number } {
  const accrued = lines.reduce((sum, line) => sum + line.commission_cents, 0);
  const paidOut = payouts.reduce((sum, payout) => sum + payout.amount_cents, 0);
  return { accrued_cents: accrued, paid_out_cents: paidOut, balance_cents: accrued - paidOut };
}

/** Код партнёра: A–Z и 0–9, 3–20 знаков (как partners_code в базе). */
export function normalizePartnerCode(raw: string | null | undefined): string {
  return String(raw ?? '').trim().toUpperCase();
}

export function isPartnerCode(code: string): boolean {
  return /^[A-Z0-9]{3,20}$/.test(code);
}
