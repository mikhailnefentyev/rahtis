/**
 * Kuukausittainen täsmäytys (26.11.2026, миграция
 * 20261208400000_subscription_refunds): цифры для письма оператору 5-го
 * числа и для страницы /admin/reconciliation — одним расчётом.
 *
 * Сверяется прошлый месяц: сборы подписки за него — выставлены счётом,
 * не выставлены; по всем месяцам — неоплаченные после срока (14 дней от
 * даты счёта, как в счёте); кредит-ноты без возврата денег; балансы
 * партнёров и кто ждёт квартальной выписки (после конца квартала);
 * новые заявки на интеграцию с бухгалтерией и пожелания закончить
 * пользование.
 *
 * Без зависимостей: модуль читает node --test.
 */

/** Срок оплаты счёта за подписку, дней от даты счёта (generate.ts, договор п. 3.5). */
export const SUBSCRIPTION_DUE_DAYS = 14;

export type FeeRow = {
  id: string;
  month: string;
  gross_cents: number;
  /** Остаток с НДС: начислено минус удержано из выплат. */
  open_cents: number;
  invoice_id: string | null;
  /** Дата счёта, YYYY-MM-DD. */
  invoiced_on: string | null;
  paid: boolean;
};

export type CreditNoteRow = { id: string; gross_cents: number; refunded_on: string | null };

export type PartnerBalanceRow = { id: string; name: string; code: string; balance_cents: number };

export type Count = { count: number; cents: number };

export type ReconciliationSummary = {
  month: string;
  fees: { all: Count; invoiced: Count; notInvoiced: Count; covered: number; paid: Count };
  overdue: Count;
  creditNotes: Count;
  partners: PartnerBalanceRow[];
  quarterClosed: boolean;
  partnersDue: PartnerBalanceRow[];
  integrationsNew: number | null;
  closuresOpen: number;
  /** Нужно ли что-то делать — для текста письма и метки на странице. */
  attention: number;
};

/** Прошлый месяц относительно даты YYYY-MM-DD: первое число. */
export function previousMonth(today: string): string {
  const [y, m] = today.split('-').map(Number);
  return m === 1 ? `${y - 1}-12-01` : `${y}-${String(m - 1).padStart(2, '0')}-01`;
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Месяц — последний в квартале (март, июнь, сентябрь, декабрь). */
export function isQuarterEnd(month: string): boolean {
  return Number(month.slice(5, 7)) % 3 === 0;
}

const zero = (): Count => ({ count: 0, cents: 0 });
const add = (target: Count, cents: number) => {
  target.count += 1;
  target.cents += cents;
};

export function summarizeReconciliation(input: {
  month: string;
  today: string;
  fees: FeeRow[];
  creditNotes: CreditNoteRow[];
  partners: PartnerBalanceRow[];
  integrationsNew: number | null;
  closuresOpen: number;
}): ReconciliationSummary {
  const fees = { all: zero(), invoiced: zero(), notInvoiced: zero(), covered: 0, paid: zero() };
  const overdue = zero();

  for (const fee of input.fees) {
    if (fee.month === input.month) {
      add(fees.all, fee.gross_cents);
      if (fee.open_cents <= 0) fees.covered += 1;
      else if (fee.invoice_id) add(fees.invoiced, fee.open_cents);
      else add(fees.notInvoiced, fee.open_cents);
      if (fee.paid) add(fees.paid, fee.open_cents);
    }
    if (
      !fee.paid &&
      fee.open_cents > 0 &&
      fee.invoice_id &&
      fee.invoiced_on &&
      addDays(fee.invoiced_on, SUBSCRIPTION_DUE_DAYS) < input.today
    ) {
      add(overdue, fee.open_cents);
    }
  }

  const creditNotes = zero();
  for (const note of input.creditNotes) {
    if (!note.refunded_on) add(creditNotes, note.gross_cents);
  }

  const partners = [...input.partners].sort((a, b) => b.balance_cents - a.balance_cents || a.name.localeCompare(b.name));
  const quarterClosed = isQuarterEnd(input.month);
  const partnersDue = quarterClosed ? partners.filter((p) => p.balance_cents > 0) : [];

  const attention =
    fees.notInvoiced.count +
    overdue.count +
    creditNotes.count +
    partnersDue.length +
    (input.integrationsNew ?? 0) +
    input.closuresOpen;

  return {
    month: input.month,
    fees,
    overdue,
    creditNotes,
    partners,
    quarterClosed,
    partnersDue,
    integrationsNew: input.integrationsNew,
    closuresOpen: input.closuresOpen,
    attention,
  };
}

/** Показывать ли напоминание: с 5-го числа, пока прошлый месяц не отмечен сверенным. */
export function reminderDue(today: string, reconciledAt: string | null): boolean {
  return Number(today.slice(8, 10)) >= 5 && !reconciledAt;
}
