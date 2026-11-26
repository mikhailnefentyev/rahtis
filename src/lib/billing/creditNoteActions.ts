'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth/viewer';
import { todayInHelsinki } from '@/lib/dates';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { issueCreditNoteDocument } from './creditNotePdf';
import { parseEuroCents, refundableNet, unusedMonths, unusedMonthsNet } from './refunds';

/**
 * Hyvityslasku tilausmaksusta — оператор на карточке компании
 * (26.11.2026, миграция 20261208400000_subscription_refunds).
 *
 * Два способа задать сумму, оба видимыми кнопками: сумма вручную или
 * «неиспользованные месяцы» годового плана по последнему дню
 * пользования (N/12 суммы года без НДС — сервер пересчитывает сам, не
 * доверяя форме). Проверку «не больше оплаченного» делает база.
 * Галочка «Päätä vuosisopimus» заканчивает годовой план в той же
 * транзакции, что и кредит-нота (см. миграцию).
 */

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

async function requireAdmin() {
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') throw new Error('forbidden');
}

const companyPath = (locale: Locale, companyId: string, notice?: string) =>
  `/${locale}/admin/company/${companyId}${notice ? `?credit=${notice}` : ''}#subscription`;

const UUID = /^[0-9a-f-]{36}$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export async function issueCreditNoteAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireAdmin();

  const companyId = String(formData.get('company_id') ?? '');
  const feeId = String(formData.get('fee_id') ?? '');
  const mode = String(formData.get('mode') ?? 'amount');
  const reason = String(formData.get('reason') ?? '').trim();
  if (!UUID.test(companyId) || !UUID.test(feeId)) redirect(`/${locale}/admin`);

  const supabase = await createClient();
  const [{ data: fee }, { data: notes }] = await Promise.all([
    supabase.from('carrier_subscription_fees').select('id, kind, net_cents').eq('id', feeId).maybeSingle(),
    supabase.from('subscription_credit_notes').select('net_cents').eq('fee_id', feeId),
  ]);
  if (!fee) redirect(companyPath(locale, companyId, 'invalid'));
  const left = refundableNet(fee.net_cents, (notes ?? []).map((n) => n.net_cents));

  let net: number | null = null;
  let months: number | null = null;
  /* «Päätä vuosisopimus» — видимая галочка у годового сбора, по умолчанию включена. */
  const cancelPlan = fee.kind === 'ANNUAL' && formData.get('cancel_plan') === 'yes';
  const rawLastDay = String(formData.get('last_day') ?? '');
  const planLastDay = ISO_DAY.test(rawLastDay) ? rawLastDay : null;
  if (mode === 'unused') {
    const lastDay = rawLastDay;
    const { data: plan } = await supabase
      .from('carrier_annual_plans')
      .select('starts_on, ends_on')
      .eq('fee_id', feeId)
      .maybeSingle();
    if (fee.kind !== 'ANNUAL' || !plan || !ISO_DAY.test(lastDay)) redirect(companyPath(locale, companyId, 'invalid'));
    months = unusedMonths(plan, lastDay);
    net = Math.min(unusedMonthsNet(fee.net_cents, months), left);
  } else {
    net = parseEuroCents(String(formData.get('amount') ?? ''));
  }

  if (!net || net < 1 || net > left || reason.length < 3 || (months !== null && months < 1)) {
    redirect(companyPath(locale, companyId, 'invalid'));
  }

  const { data: id, error } = await supabase.rpc('admin_issue_subscription_credit_note', {
    p_fee_id: feeId,
    p_net_cents: net,
    p_reason: reason,
    ...(months ? { p_months: months } : {}),
    ...(cancelPlan ? { p_cancel_plan: true, ...(planLastDay ? { p_last_day: planLastDay } : {}) } : {}),
  });
  if (error || !id) {
    console.error('Hyvityslasku ei tallentunut:', error?.code, error?.message);
    redirect(companyPath(locale, companyId, error?.code === '22023' || error?.code === '55000' ? 'invalid' : 'failed'));
  }

  /* Документ и письмо — после записи; сбой печати не отменяет кредит-ноту (кнопка PDF напечатает заново). */
  const printed = await issueCreditNoteDocument(id, { announce: true });
  if (!printed.ok) console.error('Hyvityslasku PDF:', printed.error);

  revalidatePath(`/${locale}/admin/company/${companyId}`);
  revalidatePath(`/${locale}/admin/reconciliation`);
  redirect(companyPath(locale, companyId, printed.ok ? 'issued' : 'pdf'));
}

/** Деньги возвращены (дата, по умолчанию сегодня) или отметка снята. */
export async function setCreditNoteRefundedAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireAdmin();

  const companyId = String(formData.get('company_id') ?? '');
  const id = String(formData.get('id') ?? '');
  const refunded = String(formData.get('refunded') ?? '') === 'true';
  const raw = String(formData.get('refunded_on') ?? '');
  const day = ISO_DAY.test(raw) ? raw : todayInHelsinki();

  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_set_credit_note_refunded', { p_id: id, p_refunded_on: refunded ? day : null });
  if (error) {
    console.error('Palautusmerkintä ei tallentunut:', error.code, error.message);
    redirect(companyPath(locale, companyId, 'failed'));
  }

  revalidatePath(`/${locale}/admin/company/${companyId}`);
  revalidatePath(`/${locale}/admin/reconciliation`);
  redirect(companyPath(locale, companyId));
}

/** Напечатать PDF заново (печать при выпуске не удалась) — без второго письма. */
export async function printCreditNoteAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireAdmin();

  const companyId = String(formData.get('company_id') ?? '');
  const id = String(formData.get('id') ?? '');
  if (!UUID.test(id)) redirect(companyPath(locale, companyId, 'failed'));

  const printed = await issueCreditNoteDocument(id, { announce: false });
  if (!printed.ok) console.error('Hyvityslasku PDF:', printed.error);

  revalidatePath(`/${locale}/admin/company/${companyId}`);
  redirect(companyPath(locale, companyId, printed.ok ? undefined : 'pdf'));
}
