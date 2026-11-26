import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import {
  commissionLines,
  companyTotals,
  monthTotals,
  partnerBalance,
  quarterTotals,
  type CommissionLine,
  type CompanyTotal,
  type PeriodTotal,
} from './commission';

/**
 * Всё о партнёре одним заходом: условия, приведённые компании, оплаченные
 * сборы с комиссией, выплаты и баланс (26.11.2026).
 *
 * partnerId NULL — партнёр вошедшего (кабинет /partner); оператор
 * передаёт id. Чужого партнёра база не отдаст (app.partner_scope, 42501).
 */

type Rpc<Name extends keyof Database['public']['Functions']> = Database['public']['Functions'][Name]['Returns'];

export type PartnerInfo = Rpc<'partner_me'>[number];
export type PartnerClient = Rpc<'partner_clients'>[number];
export type PartnerPayout = Rpc<'partner_payouts_list'>[number];

export type PartnerData = {
  partner: PartnerInfo;
  clients: PartnerClient[];
  lines: CommissionLine[];
  byCompany: Map<string, CompanyTotal>;
  months: PeriodTotal[];
  quarters: PeriodTotal[];
  payouts: PartnerPayout[];
  balance: { accrued_cents: number; paid_out_cents: number; balance_cents: number };
};

export async function loadPartnerData(
  supabase: SupabaseClient<Database>,
  partnerId: string | null,
): Promise<PartnerData | null> {
  const args = partnerId ? { p_partner_id: partnerId } : {};
  const [me, clients, fees, payouts, refunds] = await Promise.all([
    supabase.rpc('partner_me', args),
    supabase.rpc('partner_clients', args),
    supabase.rpc('partner_fee_lines', args),
    supabase.rpc('partner_payouts_list', args),
    /* Кредит-ноты по сборам (26.11.2026): снимают долю комиссии. */
    supabase.rpc('partner_refund_lines', args),
  ]);

  const partner = me.data?.[0];
  if (me.error || !partner) {
    if (me.error) console.error('Партнёр не прочитан:', me.error.code);
    return null;
  }
  for (const failed of [clients.error, fees.error, payouts.error, refunds.error]) {
    if (failed) console.error('Данные партнёра прочитаны не полностью:', failed.code);
  }

  const lines = commissionLines(fees.data ?? [], partner, refunds.data ?? []);
  const payoutRows = payouts.data ?? [];

  return {
    partner,
    clients: clients.data ?? [],
    lines,
    byCompany: companyTotals(lines),
    months: monthTotals(lines),
    quarters: quarterTotals(lines),
    payouts: payoutRows,
    balance: partnerBalance(lines, payoutRows),
  };
}

/** Ссылка партнёра на форму заявки: на языке кабинета, код в параметре. */
export function partnerLink(site: string, locale: string, code: string): string {
  return `${site.replace(/\/$/, '')}/${locale}/apply?partner=${encodeURIComponent(code)}`;
}
