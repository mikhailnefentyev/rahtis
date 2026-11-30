'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth/guard';
import { flashError, flashFailure } from '@/lib/forms/flash';
import { defaultLocale, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { isPartnerCode, normalizePartnerCode } from './commission';
import { sendPartnerInvite } from './invite';

/**
 * Оператор и партнёры-реселлеры (26.11.2026): карточка партнёра, входы,
 * привязка компании, выплаты. Права проверяет база (app.is_admin в
 * каждой admin_* функции); requireRole здесь — первый слой и защита
 * секретного ключа в приглашении.
 */

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? '').trim();
}

function optionalDate(formData: FormData, name: string): string | null {
  const value = text(formData, name);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

/** «20», «20,5», «20.5» % → базисные пункты. Не число — NULL. */
function percentToBps(raw: string): number | null {
  if (!raw) return null;
  const n = Number(raw.replace(',', '.'));
  if (!Number.isFinite(n) || n < 0 || n > 100) return null;
  return Math.round(n * 100);
}

/** «1 234,56» / «1234.56» € → центы. */
function eurosToCents(raw: string): number | null {
  const cleaned = raw.replace(/[\s €]/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

const adminPath = (locale: Locale, id?: string) => `/${locale}/admin/partners${id ? `/${id}` : ''}`;

const EMAIL = /^\S+@\S+\.\S+$/;

/** Новый партнёр или правка карточки. */
export async function savePartnerAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const t = (await getDictionary(locale)).partnerProgram;

  const id = text(formData, 'partner_id') || null;
  const back = id ? adminPath(locale, id) : `${adminPath(locale)}#new`;
  const code = normalizePartnerCode(text(formData, 'code'));
  const country = text(formData, 'country').toUpperCase();
  const bps = percentToBps(text(formData, 'commission_percent'));
  const months = Number(text(formData, 'commission_months'));
  const email = text(formData, 'billing_email').toLowerCase();

  const invalid =
    text(formData, 'legal_name').length < 2 ||
    /* У партнёра-физлица (через сервис laskutus) номера компании нет. */
    (text(formData, 'kind') !== 'INDIVIDUAL' && text(formData, 'business_id').length < 2) ||
    !/^[A-Z]{2}$/.test(country) ||
    !EMAIL.test(email) ||
    !isPartnerCode(code) ||
    bps === null ||
    !Number.isInteger(months) ||
    months < 1 ||
    months > 120;
  if (invalid) {
    await flashError(t.adminInvalid);
    redirect(back);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('admin_save_partner', {
    p_id: id,
    p_legal_name: text(formData, 'legal_name'),
    p_business_id: text(formData, 'business_id'),
    p_vat_number: text(formData, 'vat_number') || null,
    p_country: country,
    p_billing_email: email,
    p_code: code,
    p_commission_bps: bps,
    p_commission_months: months,
    p_active: formData.get('active') === 'on',
    p_contract_start: optionalDate(formData, 'contract_start'),
    p_contract_end: optionalDate(formData, 'contract_end'),
    p_notes: text(formData, 'notes') || null,
  });

  if (error || !data) {
    console.error('Партнёр не сохранён:', error?.code);
    await flashFailure(locale, error ?? {}, { '23505': t.adminCodeTaken, '23514': t.adminInvalid });
    redirect(back);
  }

  revalidatePath(adminPath(locale));
  redirect(adminPath(locale, data));
}

/** Вход партнёра по почте — общий модуль invite.ts (его же зовёт одобрение заявки). */
export async function invitePartnerMemberAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const t = (await getDictionary(locale)).partnerProgram;

  const partnerId = text(formData, 'partner_id');
  const email = text(formData, 'email').toLowerCase();
  const back = adminPath(locale, partnerId);
  if (!EMAIL.test(email)) {
    await flashError(t.adminInvalid);
    redirect(back);
  }

  const result = await sendPartnerInvite(partnerId, email);
  if (result === 'notFound') redirect(adminPath(locale));
  if (result === 'hasCompany') await flashError(t.adminMemberHasCompany);
  else if (result === 'failed') await flashError(t.adminInviteFailed);

  revalidatePath(back);
  redirect(back);
}

export async function removePartnerMemberAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');

  const partnerId = text(formData, 'partner_id');
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_remove_partner_member', {
    p_partner_id: partnerId,
    p_user_id: text(formData, 'user_id'),
  });
  await flashFailure(locale, error);
  revalidatePath(adminPath(locale, partnerId));
}

/**
 * Поставить, сменить или снять партнёра компании. Форма есть и на
 * карточке компании, и на странице партнёра.
 */
export async function setCompanyPartnerAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');

  const companyId = text(formData, 'company_id');
  const partnerId = text(formData, 'partner_id') || null;
  const previous = text(formData, 'previous_partner_id');

  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_set_company_partner', {
    p_company_id: companyId,
    p_partner_id: partnerId,
    p_note: text(formData, 'note') || null,
  });
  if (error) console.error('Партнёр компании не изменён:', error.code);
  await flashFailure(locale, error);

  revalidatePath(`/${locale}/admin/company/${companyId}`);
  if (partnerId) revalidatePath(adminPath(locale, partnerId));
  if (previous) revalidatePath(adminPath(locale, previous));
}

/** Выплата партнёру по его счёту. */
export async function recordPartnerPayoutAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const t = (await getDictionary(locale)).partnerProgram;

  const partnerId = text(formData, 'partner_id');
  const back = adminPath(locale, partnerId);
  const amount = eurosToCents(text(formData, 'amount'));
  const paidOn = optionalDate(formData, 'paid_on');
  const invoice = text(formData, 'invoice_number');
  if (!amount || amount <= 0 || !paidOn || !invoice) {
    await flashError(t.adminInvalid);
    redirect(back);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_record_partner_payout', {
    p_partner_id: partnerId,
    p_amount_cents: amount,
    p_invoice_number: invoice,
    p_paid_on: paidOn,
    p_note: text(formData, 'note') || null,
  });
  if (error) console.error('Выплата партнёру не записана:', error.code);
  await flashFailure(locale, error, { '23505': t.adminPayoutDuplicate, '23514': t.adminInvalid });
  revalidatePath(back);
}

export async function deletePartnerPayoutAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');

  const partnerId = text(formData, 'partner_id');
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_delete_partner_payout', { p_payout_id: text(formData, 'payout_id') });
  await flashFailure(locale, error);
  revalidatePath(adminPath(locale, partnerId));
}

/**
 * Решение по заявке в партнёрскую программу (30.11.2026). Одобрение
 * создаёт партнёра из заявки с кодом и условиями оператора и сразу
 * высылает вход на почту заявки; отклонение закрывает заявку.
 */
export async function reviewPartnerApplicationAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const t = (await getDictionary(locale)).partnerProgram;
  const back = `${adminPath(locale)}#applications`;

  const id = text(formData, 'application_id');
  const approve = formData.get('decision') === 'approve';
  const note = text(formData, 'note') || null;
  const supabase = await createClient();

  if (!approve) {
    const { error } = await supabase.rpc('admin_review_partner_application', { p_id: id, p_approve: false, p_note: note ?? undefined });
    if (error) await flashFailure(locale, error, { '55000': t.appsAlreadyDecided });
    revalidatePath(adminPath(locale));
    redirect(back);
  }

  const code = normalizePartnerCode(text(formData, 'code'));
  const bps = percentToBps(text(formData, 'commission_percent'));
  const months = Number(text(formData, 'commission_months'));
  if (!isPartnerCode(code) || bps === null || !Number.isInteger(months) || months < 1 || months > 120) {
    await flashError(t.adminInvalid);
    redirect(back);
  }

  const { data: application } = await supabase
    .from('partner_applications')
    .select('email, locale')
    .eq('id', id)
    .maybeSingle();

  const { data: partnerId, error } = await supabase.rpc('admin_review_partner_application', {
    p_id: id,
    p_approve: true,
    p_code: code,
    p_commission_bps: bps,
    p_commission_months: months,
    p_note: note ?? undefined,
  });
  if (error || !partnerId || !application) {
    console.error('Заявка партнёра не одобрена:', error?.code);
    await flashFailure(locale, error ?? {}, { '23505': t.adminCodeTaken, '55000': t.appsAlreadyDecided, '23514': t.adminInvalid });
    redirect(back);
  }

  const invite = await sendPartnerInvite(partnerId, application.email, application.locale);
  if (invite === 'hasCompany') await flashError(t.adminMemberHasCompany);
  else if (invite !== 'sent') await flashError(t.adminInviteFailed);

  revalidatePath(adminPath(locale));
  redirect(adminPath(locale, partnerId));
}

/** Главный представитель и его доля с клиентов этого партнёра (30.11.2026). */
export async function setPartnerParentAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const t = (await getDictionary(locale)).partnerProgram;
  const partnerId = text(formData, 'partner_id');
  const parentId = text(formData, 'parent_id') || null;
  const bps = percentToBps(text(formData, 'override_percent'));
  const back = adminPath(locale, partnerId);
  if (bps === null || bps > 5000 || (parentId !== null && !/^[0-9a-f-]{36}$/.test(parentId))) {
    await flashError(t.adminInvalid);
    redirect(back);
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_set_partner_parent', { p_partner_id: partnerId, p_parent_id: parentId, p_override_bps: bps });
  if (error) await flashFailure(locale, error, { '23514': t.adminInvalid });
  revalidatePath(adminPath(locale));
  redirect(back);
}
