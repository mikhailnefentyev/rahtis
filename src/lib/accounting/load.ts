import 'server-only';

import { nextMonth } from '@/lib/fuel/month';
import type { CarrierInvoiceRow } from '@/lib/invoices/peppol/carrierInvoice';
import type { StoredParty } from '@/lib/invoices/peppol/carrierInvoice';
import type { FinvoiceTransmission } from '@/lib/invoices/finvoice/finvoice';
import { createAdminClient } from '@/lib/supabase/admin';
import { journalInstallmentIds, type InstallmentDealRefs } from './installmentDocs';
import type { createClient } from '@/lib/supabase/server';

/**
 * Счета перевозчика за месяц для выгрузок Kirjanpito (26.11.2026).
 *
 * Берутся счета, которые RAHTIS выставил от имени перевозчика: за прямые
 * перевозки (FREIGHT) и за работу на объектах (SITE), по дате счёта в
 * выбранном месяце; черновики (DRAFT-…) — нет. Не входят:
 *   · документы рассрочки (INSTALLMENT), кроме счетов продавца на цену и
 *     кредит-нот к ним (installmentDocs.ts, решение 26.11.2026): остальные —
 *     уведомления, проформы и взносы, продажу они бы задвоили;
 *   · счета, которые перевозчик выставил сам в своей программе и только
 *     отметил в RAHTIS (freight_invoices): они уже в его бухгалтерии.
 *
 * Строки читаются под сессией (RLS — только своя компания, плюс сверка
 * company_id). Страны сторон — из снимка счёта, у старых — из companies
 * или объекта; адреса электронных счетов и BIC — из карточек компаний
 * служебным клиентом по id из уже допущенных строк, как в peppol/download.
 */

export type AccountingInvoice = CarrierInvoiceRow & {
  id: string;
  kind: string;
  reference: string;
  paid_at: string | null;
  sellerCountry: string;
  buyerCountry: string | null;
  sellerBic: string | null;
  transmission: FinvoiceTransmission | null;
};

export function monthBounds(month: string): { from: string; to: string } {
  return { from: `${month}-01`, to: `${nextMonth(month)}-01` };
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

const compact = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, '').toUpperCase();

const COLUMNS =
  'id, kind, company_id, customer_company_id, job_id, number, reference, issued_on, due_on, period_from, period_to, seller, customer, lines, net_cents, vat_bps, vat_cents, total_cents, currency, paid_at';

/**
 * Счета рассрочки, где компания — продавец, которые идут в журнал продаж
 * (правило — installmentDocs.ts). Сделки и документы читаются под сессией:
 * сделку видят стороны, счёт — выставитель (company_id сверяется).
 * Документы сделок берутся все, а не только за месяц: кредит-нота идёт в
 * журнал, только если у сделки есть настоящий счёт, а он мог быть раньше.
 */
async function loadInstallmentRows(supabase: Supabase, companyId: string, from: string, to: string) {
  /* Столбца vat_invoice_id (миграция 20261201100000) ещё нет в src/types/database.ts — читаем через select('*'). */
  const { data: deals } = await supabase.from('installment_deals').select('*').eq('seller_company_id', companyId).limit(1000);
  const refs = (deals ?? []) as InstallmentDealRefs[];
  const ids = [...new Set(refs.flatMap((d) => [d.first_invoice_id, d.vat_invoice_id, d.credit_note_id]).filter((id): id is string => Boolean(id)))];
  if (ids.length === 0) return [];
  const { data: docs } = await supabase.from('carrier_invoices').select(COLUMNS).eq('company_id', companyId).eq('kind', 'INSTALLMENT').in('id', ids);
  const keep = journalInstallmentIds(refs, docs ?? []);
  return (docs ?? []).filter((r) => keep.has(r.id) && r.issued_on >= from && r.issued_on < to);
}

export async function loadAccountingInvoices(supabase: Supabase, companyId: string, month: string): Promise<AccountingInvoice[]> {
  const { from, to } = monthBounds(month);
  const [{ data }, installments] = await Promise.all([
    supabase
    .from('carrier_invoices')
    .select(COLUMNS)
    .eq('company_id', companyId)
    .in('kind', ['FREIGHT', 'SITE'])
    .gte('issued_on', from)
    .lt('issued_on', to)
    .not('number', 'like', 'DRAFT-%')
    .order('issued_on', { ascending: true })
    .order('number', { ascending: true })
    .limit(2000),
    loadInstallmentRows(supabase, companyId, from, to),
  ]);
  const rows = [...(data ?? []), ...installments];
  if (rows.length === 0) return [];

  const admin = createAdminClient();
  const companyIds = [...new Set([companyId, ...rows.map((r) => r.customer_company_id).filter((id): id is string => Boolean(id))])];
  const jobIds = [...new Set(rows.map((r) => r.job_id).filter((id): id is string => Boolean(id)))];
  const [{ data: companies }, { data: jobs }] = await Promise.all([
    admin.from('companies').select('id, country, iban, bic, einvoice_ovt, einvoice_operator').in('id', companyIds),
    jobIds.length ? admin.from('site_jobs').select('id, customer_country').in('id', jobIds) : Promise.resolve({ data: [] as { id: string; customer_country: string }[] }),
  ]);
  const byId = new Map((companies ?? []).map((c) => [c.id, c]));
  const jobCountry = new Map((jobs ?? []).map((j) => [j.id, j.customer_country]));
  const own = byId.get(companyId);

  return rows.flatMap((r) => {
    const seller = (r.seller ?? {}) as StoredParty;
    const customer = (r.customer ?? {}) as StoredParty;
    const buyerCompany = r.customer_company_id ? byId.get(r.customer_company_id) : undefined;
    const sellerCountry = (seller.country ?? own?.country ?? '').toUpperCase();
    if (!sellerCountry) return [];
    const buyerCountry = (customer.country ?? buyerCompany?.country ?? (r.job_id ? jobCountry.get(r.job_id) : null) ?? sellerCountry).toUpperCase();
    /* BIC — к тому же счёту, что в снимке: сменённый IBAN со старым BIC не смешиваем. */
    const sellerBic = own?.bic && compact(own.iban) === compact(seller.iban) ? own.bic : null;
    const transmission =
      own?.einvoice_ovt && own.einvoice_operator && buyerCompany?.einvoice_ovt && buyerCompany.einvoice_operator
        ? {
            fromIdentifier: compact(own.einvoice_ovt),
            fromIntermediator: compact(own.einvoice_operator),
            toIdentifier: compact(buyerCompany.einvoice_ovt),
            toIntermediator: compact(buyerCompany.einvoice_operator),
          }
        : null;
    return [{ ...r, sellerCountry, buyerCountry, sellerBic, transmission }];
  });
}
