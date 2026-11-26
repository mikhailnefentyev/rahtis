'use server';

import { revalidatePath } from 'next/cache';
import { getViewer } from '@/lib/auth/viewer';
import { siteUrl } from '@/lib/config';
import { EMAIL_LOCALE, operatorInbox, sendEmail } from '@/lib/email';
import { renderEmail, renderText, type EmailBlock } from '@/lib/email/layout';
import { defaultLocale, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { notify } from '@/lib/notify';
import { createClient } from '@/lib/supabase/server';
import { INTEGRATION_SCOPES, INTEGRATION_STATUSES, isProgramCode, OTHER_PROGRAM, programName } from './programs';

/**
 * Заявка на интеграцию с бухгалтерской программой и ответ оператора
 * (Kirjanpito, 26.11.2026).
 *
 * Пишет база (request_accounting_integration / admin_set_accounting_
 * integration_status): роль, заморозку, лимит открытых заявок и права
 * оператора проверяют функции. Здесь — разбор формы, письмо оператору о
 * новой заявке и уведомление компании, когда статус сменился. Письмо и
 * уведомление — по возможности: заявка уже сохранена, сбой почты её не
 * отменяет.
 */

export type IntegrationFormState = { error: string | null; done: boolean };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function localeOf(formData: FormData): Locale {
  const raw = String(formData.get('locale') ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

export async function requestIntegrationAction(_prev: IntegrationFormState, formData: FormData): Promise<IntegrationFormState> {
  const locale = localeOf(formData);
  const t = await getDictionary(locale);
  const a = t.accounting;

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER' || !viewer.company) return { error: t.error.forbidden, done: false };

  const program = String(formData.get('program') ?? '').trim().toUpperCase();
  const other = String(formData.get('program_other') ?? '').trim();
  const scopes = formData.getAll('scopes').map(String).filter((s) => (INTEGRATION_SCOPES as readonly string[]).includes(s));
  const contactName = String(formData.get('contact_name') ?? '').trim();
  const contactEmail = String(formData.get('contact_email') ?? '').trim().toLowerCase();
  const comment = String(formData.get('comment') ?? '').trim();

  if (!isProgramCode(program)) return { error: a.errProgram, done: false };
  if (program === OTHER_PROGRAM && (other.length < 2 || other.length > 100)) return { error: a.errOther, done: false };
  if (scopes.length === 0) return { error: a.errScopes, done: false };
  if (contactName.length < 2 || contactName.length > 120) return { error: a.errContact, done: false };
  if (!EMAIL.test(contactEmail) || contactEmail.length > 254) return { error: a.errEmail, done: false };
  if (comment.length > 2000) return { error: a.errComment, done: false };

  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc('request_accounting_integration', {
    p_program: program,
    p_program_other: program === OTHER_PROGRAM ? other : '',
    p_scopes: scopes,
    p_contact_name: contactName,
    p_contact_email: contactEmail,
    p_comment: comment,
  });
  if (error || !id) return { error: error?.code === '54000' ? a.errTooMany : t.error.generic, done: false };

  /* Письмо оператору — по-фински, как остальные письма о заявках. */
  try {
    const fi = (await getDictionary(EMAIL_LOCALE)).accounting;
    const operator = operatorInbox();
    const scopeText = scopes.map((s) => fi.scopes[s as keyof typeof fi.scopes] ?? s).join(', ');
    const blocks: EmailBlock[] = [
      {
        kind: 'facts',
        rows: [
          [fi.mailCompany, `${viewer.company.name} (${viewer.company.business_id ?? ''}, ${viewer.company.country})`],
          [fi.program, programName(program, other)],
          [fi.scopesLabel, scopeText],
          [fi.contactName, contactName],
          [fi.contactEmail, contactEmail],
        ],
      },
      ...(comment ? [{ kind: 'text' as const, value: comment }] : []),
      { kind: 'button', label: fi.mailOpen, href: `${siteUrl()}/${EMAIL_LOCALE}/admin/integrations` },
    ];
    const heading = fi.mailSubject.replace('{program}', programName(program, other));
    await sendEmail({
      template: 'accounting.integration_request',
      to: operator,
      replyTo: contactEmail,
      subject: `RAHTIS · ${heading}`,
      text: renderText({ heading, blocks, operatorEmail: operator, incoming: true }),
      html: renderEmail({ heading, preheader: viewer.company.name, blocks, operatorEmail: operator, incoming: true }),
      companyId: viewer.company.id,
    });
  } catch (cause) {
    console.error('kirjanpito: письмо оператору не ушло:', cause instanceof Error ? cause.message : cause);
  }

  revalidatePath(`/${locale}/carrier/accounting`);
  return { error: null, done: true };
}

export async function setIntegrationStatusAction(_prev: IntegrationFormState, formData: FormData): Promise<IntegrationFormState> {
  const locale = localeOf(formData);
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') return { error: t.error.forbidden, done: false };

  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? '');
  const note = String(formData.get('note') ?? '').trim().slice(0, 2000);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !(INTEGRATION_STATUSES as readonly string[]).includes(status)) return { error: t.error.generic, done: false };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('admin_set_accounting_integration_status', { p_id: id, p_status: status, p_note: note });
  const row = data?.[0];
  if (error || !row) return { error: t.error.generic, done: false };

  /* Компании — уведомление в кабинет, когда статус действительно сменился. */
  if (row.previous_status !== status) {
    try {
      const { data: req } = await supabase.from('accounting_integration_requests').select('program, program_other').eq('id', id).maybeSingle();
      const program = req ? programName(req.program, req.program_other) : '';
      const fi = (await getDictionary(EMAIL_LOCALE)).accounting;
      await notify({
        companyId: row.company_id,
        kind: 'ADMIN_MESSAGE',
        code: 'accounting.integration_status',
        params: { program, status },
        title: fi.notifyTitle.replace('{program}', program),
        body: note || null,
        link: '/carrier/accounting',
      });
    } catch (cause) {
      console.error('kirjanpito: уведомление компании не записано:', cause instanceof Error ? cause.message : cause);
    }
  }

  revalidatePath(`/${locale}/admin/integrations`);
  return { error: null, done: true };
}
