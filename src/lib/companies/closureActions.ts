'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth/viewer';
import { siteUrl } from '@/lib/config';
import { operatorInbox, sendEmail } from '@/lib/email';
import { renderEmail, renderText, type EmailBlock } from '@/lib/email/layout';
import { defaultLocale, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

/**
 * Palvelun käytön lopettaminen (26.11.2026, миграция
 * 20261208400000_subscription_refunds; пункт условий — черновик
 * 20261208400100_legal_termination).
 *
 * Владелец компании отправляет пожелание закончить пользование из
 * настроек компании видимой кнопкой «Lopeta palvelun käyttö»: строка в
 * базе первична, письмо оператору вторично (как вопрос в поддержку).
 * Оператор обрабатывает на карточке компании и видит открытые в
 * ежемесячной сверке.
 */

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export async function requestClosureAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || !viewer.company) redirect(`/${locale}/account`);

  const rawDay = String(formData.get('last_day') ?? '');
  const lastDay = ISO_DAY.test(rawDay) ? rawDay : null;
  const reason = String(formData.get('reason') ?? '').trim().slice(0, 2000) || null;
  if (formData.get('confirm') !== 'yes') redirect(`/${locale}/account?closure=confirm#closure`);

  const supabase = await createClient();
  const { error } = await supabase.rpc('request_company_closure', { p_last_day: lastDay, p_reason: reason });
  if (error) {
    console.error('Lopettamispyyntö ei tallentunut:', error.code, error.message);
    redirect(`/${locale}/account?closure=failed#closure`);
  }

  /* Письмо оператору — по-фински: ящик оператора один. */
  const t = await getDictionary('fi');
  const operator = operatorInbox();
  const company = viewer.company;
  const subject = `${t.closure.title}: ${company.name}`;
  const blocks: EmailBlock[] = [
    { kind: 'text', value: `${company.name} (${company.business_id ?? '—'}) · ${viewer.email ?? ''}` },
    { kind: 'text', value: `${t.closure.colLastDay}: ${lastDay ?? t.closure.asap}` },
    ...(reason ? [{ kind: 'text' as const, value: `${t.closure.colReason}: ${reason}` }] : []),
    { kind: 'button', label: t.closure.adminTitle, href: `${siteUrl()}/fi/admin/company/${company.id}#subscription` },
  ];
  await sendEmail({
    template: 'company.closure_request',
    to: operator,
    replyTo: viewer.email ?? undefined,
    subject: `RAHTIS · ${subject}`,
    text: renderText({ heading: subject, blocks, operatorEmail: operator, incoming: true }),
    html: renderEmail({ heading: subject, preheader: subject, blocks, operatorEmail: operator, incoming: true }),
    companyId: company.id,
  });

  revalidatePath(`/${locale}/account`);
  revalidatePath(`/${locale}/admin/reconciliation`);
  redirect(`/${locale}/account#closure`);
}

export async function cancelClosureAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const supabase = await createClient();
  const { error } = await supabase.rpc('cancel_company_closure', { p_id: String(formData.get('id') ?? '') });
  if (error) {
    console.error('Lopettamispyynnön peruminen epäonnistui:', error.code, error.message);
    redirect(`/${locale}/account?closure=failed#closure`);
  }
  revalidatePath(`/${locale}/account`);
  revalidatePath(`/${locale}/admin/reconciliation`);
  redirect(`/${locale}/account#closure`);
}

/** Оператор: обработано (DONE) или вернуть в работу (OPEN). */
export async function setClosureRequestAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') throw new Error('forbidden');

  const companyId = String(formData.get('company_id') ?? '');
  const status = String(formData.get('status') ?? '') === 'OPEN' ? 'OPEN' : 'DONE';
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_set_closure_request', {
    p_id: String(formData.get('id') ?? ''),
    p_status: status,
    p_note: String(formData.get('note') ?? '').trim() || undefined,
  });
  if (error) {
    console.error('Lopettamispyynnön käsittely epäonnistui:', error.code, error.message);
    redirect(`/${locale}/admin/company/${companyId}?credit=failed#subscription`);
  }
  revalidatePath(`/${locale}/admin/company/${companyId}`);
  revalidatePath(`/${locale}/admin/reconciliation`);
  redirect(`/${locale}/admin/company/${companyId}#subscription`);
}
