'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { confirmLink } from '@/lib/auth/links';
import { requireRole } from '@/lib/auth/guard';
import { siteUrl } from '@/lib/config';
import { operatorInbox, sendEmail } from '@/lib/email';
import { partnerInviteEmail } from '@/lib/email/templates/partnerInvite';
import { emailLocaleOf } from '@/lib/email/text';
import { flashError, flashFailure } from '@/lib/forms/flash';
import { defaultLocale, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { isPartnerCode, normalizePartnerCode } from './commission';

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
    text(formData, 'business_id').length < 2 ||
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

/**
 * Вход партнёра по почте: та же одноразовая ссылка установки пароля,
 * что у приглашения компании (generateLink + своё письмо). Роли в
 * app_metadata нет — профиль не создаётся, вход ведёт в /partner.
 * Почта, уже занятая пользователем компании, не подходит (55030).
 * Повторное приглашение уже заведённому — ссылка восстановления пароля.
 */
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

  const supabase = await createClient();
  const { data: partner } = await supabase
    .from('partners')
    .select('id, legal_name, country')
    .eq('id', partnerId)
    .maybeSingle();
  if (!partner) redirect(adminPath(locale));

  const admin = createAdminClient();
  const site = siteUrl();
  /* Страница пароля — на языке страны партнёра, если такой язык есть, иначе по-английски. */
  const own = partner.country.toLowerCase();
  const linkLocale: Locale = isLocale(own) ? own : 'en';

  let result = await admin.auth.admin.generateLink({ type: 'invite', email });
  let type: 'invite' | 'recovery' = 'invite';
  if (result.error && (result.error.code === 'email_exists' || result.error.status === 422)) {
    result = await admin.auth.admin.generateLink({ type: 'recovery', email });
    type = 'recovery';
  }

  const user = result.data?.user;
  const hashedToken = result.data?.properties?.hashed_token;
  if (result.error || !user || !hashedToken) {
    console.error('Ссылка для партнёра не создана:', result.error?.code);
    await flashError(t.adminInviteFailed);
    redirect(back);
  }

  /* Сначала членство: пользователя компании база партнёром не сделает. */
  const { error: memberError } = await supabase.rpc('admin_add_partner_member', {
    p_partner_id: partner.id,
    p_user_id: user.id,
    p_email: email,
  });
  if (memberError) {
    console.error('Вход партнёра не выдан:', memberError.code);
    await flashFailure(locale, memberError, { '55030': t.adminMemberHasCompany });
    redirect(back);
  }

  const { error: metaError } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { partner_id: partner.id },
  });
  if (metaError) console.error('app_metadata партнёра не записано:', metaError.message);

  const link = confirmLink({ site, locale: linkLocale, hashedToken, type, next: '/set-password' });
  const sent = await sendEmail(
    partnerInviteEmail({
      to: email,
      partnerName: partner.legal_name,
      link,
      operatorEmail: operatorInbox(),
      locale: emailLocaleOf(linkLocale),
    }),
  );
  if (sent.outboxId === null) await flashError(t.adminInviteFailed);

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
