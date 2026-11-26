import 'server-only';

import { commissionLines, partnerBalance } from '@/lib/partnerProgram/commission';
import { createAdminClient } from '@/lib/supabase/admin';
import { summarizeReconciliation, type FeeRow, type ReconciliationSummary } from './summary';

/**
 * Живые цифры ежемесячной сверки (26.11.2026): страница
 * /admin/reconciliation и письмо 5-го числа читают одно и то же.
 *
 * Служебным ключом: письмо уходит из задания планировщика без сессии, а
 * страница открывается только оператору (requireRole ADMIN) — разных
 * дорог к одним цифрам быть не должно. Тестовые компании не считаются.
 */

export type ClosureRow = { id: string; company_id: string; company_name: string; last_day: string | null; requested_at: string };

export type ReconciliationData = {
  summary: ReconciliationSummary;
  closures: ClosureRow[];
  reconciled: { at: string; by: string | null; note: string | null } | null;
  reminders: number;
};

const MISSING = new Set(['42P01', 'PGRST205', '42883', 'PGRST202']);

export async function loadReconciliation(month: string, today: string): Promise<ReconciliationData> {
  const admin = createAdminClient();

  const feeColumns = 'id, month, gross_cents, invoice_id, paid_at, carrier_company_id, invoices(issued_on)';
  const [monthFees, openFees, tests, credits, partners, integrations, closures, row] = await Promise.all([
    admin.from('carrier_subscription_fees').select(feeColumns).eq('month', month),
    /* Для просрочки — неоплаченные со счётом за любой месяц. */
    admin.from('carrier_subscription_fees').select(feeColumns).is('paid_at', null).not('invoice_id', 'is', null).limit(2000),
    admin.from('companies').select('id').eq('is_test', true),
    admin.from('subscription_credit_notes').select('id, gross_cents, refunded_on, company_id').is('refunded_on', null),
    admin.from('partners').select('id, legal_name, code, commission_bps, commission_months').order('legal_name'),
    /* Таблица заявок на интеграцию появляется отдельной миграцией — без неё null. */
    admin.from('accounting_integration_requests').select('id', { count: 'exact', head: true }).eq('status', 'NEW'),
    admin
      .from('company_closure_requests')
      .select('id, company_id, last_day, requested_at, companies(name)')
      .eq('status', 'OPEN')
      .order('requested_at'),
    admin.from('reconciliation_months').select('reconciled_at, reconciled_by, note, reminders').eq('month', month).maybeSingle(),
  ]);

  for (const failed of [monthFees.error, openFees.error, credits.error, partners.error, closures.error, row.error]) {
    if (failed && !MISSING.has(failed.code ?? '')) console.error('Täsmäytys: lukeminen epäonnistui:', failed.code, failed.message);
  }

  const test = new Set((tests.data ?? []).map((c) => c.id));
  const byId = new Map<string, NonNullable<typeof monthFees.data>[number]>();
  for (const fee of [...(monthFees.data ?? []), ...(openFees.data ?? [])]) {
    if (!test.has(fee.carrier_company_id)) byId.set(fee.id, fee);
  }

  /* Остаток = начислено минус удержано из выплат (как app.subscription_open_cents). */
  const ids = [...byId.keys()];
  const deducted = new Map<string, number>();
  for (let i = 0; i < ids.length; i += 500) {
    const { data } = await admin.from('carrier_fee_deductions').select('fee_id, amount_cents').in('fee_id', ids.slice(i, i + 500));
    for (const d of data ?? []) deducted.set(d.fee_id, (deducted.get(d.fee_id) ?? 0) + d.amount_cents);
  }

  const fees: FeeRow[] = [...byId.values()].map((fee) => ({
    id: fee.id,
    month: fee.month,
    gross_cents: fee.gross_cents,
    open_cents: Math.max(fee.gross_cents - (deducted.get(fee.id) ?? 0), 0),
    invoice_id: fee.invoice_id,
    invoiced_on: (fee.invoices as { issued_on: string } | null)?.issued_on ?? null,
    paid: Boolean(fee.paid_at),
  }));

  /* Балансы партнёров — тем же расчётом, что выписка (commission.ts). */
  const balances = await Promise.all(
    (partners.data ?? []).map(async (p) => {
      const args = { p_partner_id: p.id };
      const [lines, refunds, payouts] = await Promise.all([
        admin.rpc('partner_fee_lines', args),
        admin.rpc('partner_refund_lines', args),
        admin.rpc('partner_payouts_list', args),
      ]);
      const computed = commissionLines(lines.data ?? [], p, refunds.data ?? []);
      return { id: p.id, name: p.legal_name, code: p.code, balance_cents: partnerBalance(computed, payouts.data ?? []).balance_cents };
    }),
  );

  const closureRows: ClosureRow[] = (closures.data ?? [])
    .filter((r) => !test.has(r.company_id))
    .map((r) => ({
      id: r.id,
      company_id: r.company_id,
      company_name: (r.companies as { name: string } | null)?.name ?? '—',
      last_day: r.last_day,
      requested_at: r.requested_at,
    }));

  const summary = summarizeReconciliation({
    month,
    today,
    fees,
    creditNotes: (credits.data ?? []).filter((n) => !test.has(n.company_id)),
    partners: balances,
    integrationsNew: integrations.error ? null : (integrations.count ?? 0),
    closuresOpen: closureRows.length,
  });

  let reconciled: ReconciliationData['reconciled'] = null;
  if (row.data?.reconciled_at) {
    let by: string | null = null;
    if (row.data.reconciled_by) {
      const { data: user } = await admin.auth.admin.getUserById(row.data.reconciled_by);
      by = user?.user?.email ?? null;
    }
    reconciled = { at: row.data.reconciled_at, by, note: row.data.note };
  }

  return { summary, closures: closureRows, reconciled, reminders: row.data?.reminders ?? 0 };
}

/** Отметить, что напоминание ушло (счётчик и время) — служебным ключом. */
export async function recordReminder(month: string): Promise<void> {
  const admin = createAdminClient();
  const { data } = await admin.from('reconciliation_months').select('reminders').eq('month', month).maybeSingle();
  const { error } = await admin
    .from('reconciliation_months')
    .upsert({ month, reminded_at: new Date().toISOString(), reminders: (data?.reminders ?? 0) + 1 }, { onConflict: 'month' });
  if (error) console.error('Täsmäytys: muistutusta ei kirjattu:', error.code, error.message);
}
