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
export type SubPartner = Rpc<'partner_sub_partners'>[number];

export type PartnerData = {
  partner: PartnerInfo;
  clients: PartnerClient[];
  lines: CommissionLine[];
  byCompany: Map<string, CompanyTotal>;
  months: PeriodTotal[];
  quarters: PeriodTotal[];
  payouts: PartnerPayout[];
  /** Подагенты и названия компаний в строках (свои клиенты и клиенты подагентов). */
  subPartners: SubPartner[];
  names: Map<string, string>;
  balance: { accrued_cents: number; paid_out_cents: number; balance_cents: number };
};

export async function loadPartnerData(
  supabase: SupabaseClient<Database>,
  partnerId: string | null,
): Promise<PartnerData | null> {
  const args = partnerId ? { p_partner_id: partnerId } : {};
  const [me, clients, fees, payouts, refunds, subs, overrideFees, overrideRefunds] = await Promise.all([
    supabase.rpc('partner_me', args),
    supabase.rpc('partner_clients', args),
    supabase.rpc('partner_fee_lines', args),
    supabase.rpc('partner_payouts_list', args),
    /* Кредит-ноты по сборам (26.11.2026): снимают долю комиссии. */
    supabase.rpc('partner_refund_lines', args),
    /* Подагенты и доля главного с их клиентов (30.11.2026). */
    supabase.rpc('partner_sub_partners', args),
    supabase.rpc('partner_override_fee_lines', args),
    supabase.rpc('partner_override_refund_lines', args),
  ]);

  const partner = me.data?.[0];
  if (me.error || !partner) {
    if (me.error) console.error('Партнёр не прочитан:', me.error.code);
    return null;
  }
  /*
   * Любая выборка не прочиталась — данных нет целиком (F5, 08.12.2026):
   * баланс по неполным строкам (без выплат — завышен, без кредит-нот —
   * тоже) вёл бы к двойной выплате. Страницы показывают ошибку, выписка —
   * не выгружается.
   */
  const failed = [clients.error, fees.error, payouts.error, refunds.error, subs.error, overrideFees.error, overrideRefunds.error].filter(Boolean);
  if (failed.length > 0) {
    for (const error of failed) console.error('Данные партнёра прочитаны не полностью:', error?.code);
    return null;
  }

  const own = commissionLines(fees.data ?? [], partner, refunds.data ?? []);
  /* Доля главного: те же правила окна и возвратов, ставка — override_bps подагента (приходит в строке). */
  const viaByCompany = new Map((overrideFees.data ?? []).map((row) => [row.company_id, row.sub_partner]));
  const override = commissionLines(overrideFees.data ?? [], partner, overrideRefunds.data ?? []).map((line) => ({
    ...line,
    via: viaByCompany.get(line.company_id) ?? null,
  }));
  const lines = [...own, ...override].sort((a, b) => (a.paid_on < b.paid_on ? -1 : a.paid_on > b.paid_on ? 1 : 0));
  const names = new Map<string, string>([
    ...(clients.data ?? []).map((c) => [c.company_id, c.name] as [string, string]),
    ...(overrideFees.data ?? []).map((row) => [row.company_id, row.company_name] as [string, string]),
  ]);
  const payoutRows = payouts.data ?? [];

  return {
    partner,
    clients: clients.data ?? [],
    lines,
    byCompany: companyTotals(own),
    months: monthTotals(lines),
    quarters: quarterTotals(lines),
    payouts: payoutRows,
    subPartners: subs.data ?? [],
    names,
    balance: partnerBalance(lines, payoutRows),
  };
}

/** Ссылка партнёра на форму заявки: на языке кабинета, код в параметре. */
export function partnerLink(site: string, locale: string, code: string): string {
  return `${site.replace(/\/$/, '')}/${locale}/apply?partner=${encodeURIComponent(code)}`;
}
