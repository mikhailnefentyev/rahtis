'use server';

import { revalidatePath } from 'next/cache';
import { createHash, randomBytes } from 'node:crypto';
import { clientIp, fingerprint } from '@/lib/auth/throttle';
import { getViewer } from '@/lib/auth/viewer';
import { siteUrl } from '@/lib/config';
import { EMAIL_LOCALE, operatorInbox, sendEmail } from '@/lib/email';
import { countryOpenEmail, countryWaitlistEmail, countryWaitlistOperatorEmail } from '@/lib/email/templates/countryWaitlist';
import { enabledCountries, waitlistCountries } from '@/lib/country';
import { defaultLocale, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { parseWaitlistForm, WAITLIST_STATUSES, type WaitlistError } from './form';

/**
 * Лист ожидания стран (27.11.2026).
 *
 * Запись — функция базы join_country_waitlist под служебным ключом: она
 * же проверяет поля и считает частоту по отпечаткам адреса клиента и
 * почты (app.auth_throttle). Аккаунт и компания не создаются. Письма —
 * по возможности: запись уже в базе, сбой почты её не отменяет.
 */

export type WaitlistState = { error: string | null; done: boolean };

function localeOf(formData: FormData): Locale {
  const raw = String(formData.get('locale') ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

export async function joinWaitlistAction(_prev: WaitlistState, formData: FormData): Promise<WaitlistState> {
  const locale = localeOf(formData);
  const t = await getDictionary(locale);
  const w = t.waitlist;

  const parsed = parseWaitlistForm(formData, waitlistCountries());
  if (!parsed.ok) {
    const messages: Record<WaitlistError, string> = {
      country: w.errCountry,
      company: w.errCompany,
      contact: w.errContact,
      email: t.validation.email,
      phone: w.errPhone,
      role: w.errRole,
      vehicles: w.errVehicles,
      comment: w.errComment,
      consent: w.errConsent,
    };
    return { error: messages[parsed.error], done: false };
  }
  const v = parsed.value;

  const admin = createAdminClient();
  const { data, error } = await admin.rpc('join_country_waitlist', {
    p_country: v.country,
    p_company_name: v.companyName,
    p_contact_name: v.contactName ?? '',
    p_email: v.email,
    p_phone: v.phone ?? '',
    p_role: v.role,
    p_vehicles: v.vehicles,
    p_comment: v.comment ?? '',
    p_partner_code: v.partnerCode ?? '',
    p_locale: locale,
    p_ip_hash: fingerprint(`waitlist:ip:${await clientIp()}`),
    p_email_hash: fingerprint(`waitlist:email:${v.email}`),
  });
  const row = data?.[0];
  if (error || !row) {
    if (error) console.error('waitlist:', error.code, error.message);
    return { error: w.failed, done: false };
  }
  if (row.outcome === 'THROTTLED') return { error: w.tooMany, done: false };

  /*
   * Повтор с той же почтой и страной (UPDATED) — новых писем не шлём.
   * CREATED_QUIET — исчерпан общий потолок подтверждений (50 в час на
   * сайт, миграция 20261208800000): оператору пишем, человеку — нет.
   */
  if (row.outcome === 'CREATED' || row.outcome === 'CREATED_QUIET') {
    const operator = operatorInbox();
    try {
      await sendEmail(
        countryWaitlistOperatorEmail({
          operatorEmail: operator,
          country: v.country,
          companyName: v.companyName,
          contactName: v.contactName,
          email: v.email,
          phone: v.phone,
          role: v.role,
          vehicles: v.vehicles,
          comment: v.comment,
          partnerCode: v.partnerCode,
          locale,
          adminLink: `${siteUrl()}/${EMAIL_LOCALE}/admin/waitlist`,
        }),
      );
    } catch (cause) {
      console.error('waitlist: письмо оператору не ушло:', cause instanceof Error ? cause.message : cause);
    }
    /* Адрес не проверен — в письме ни слова из формы, только страна из нашего списка. */
    if (row.outcome === 'CREATED') {
      try {
        await sendEmail(countryWaitlistEmail({ to: v.email, country: v.country, locale, operatorEmail: operator }));
      } catch (cause) {
        console.error('waitlist: подтверждение не ушло:', cause instanceof Error ? cause.message : cause);
      }
    }
  }

  return { error: null, done: true };
}

/* ── Оператор ───────────────────────────────────────────────────── */

export type WaitlistAdminState = { error: string | null; done: boolean };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function setWaitlistStatusAction(_prev: WaitlistAdminState, formData: FormData): Promise<WaitlistAdminState> {
  const locale = localeOf(formData);
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') return { error: t.error.forbidden, done: false };

  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? '');
  if (!UUID.test(id) || !(WAITLIST_STATUSES as readonly string[]).includes(status)) return { error: t.error.generic, done: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_set_country_waitlist_status', { p_id: id, p_status: status });
  if (error) return { error: t.error.generic, done: false };

  revalidatePath(`/${locale}/admin/waitlist`);
  return { error: null, done: true };
}

/** Стирание по GDPR: строка удаляется сразу, без возврата. */
export async function removeWaitlistEntryAction(_prev: WaitlistAdminState, formData: FormData): Promise<WaitlistAdminState> {
  const locale = localeOf(formData);
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') return { error: t.error.forbidden, done: false };

  const id = String(formData.get('id') ?? '');
  if (!UUID.test(id)) return { error: t.error.generic, done: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_remove_country_waitlist', { p_id: id });
  if (error) return { error: t.error.generic, done: false };

  revalidatePath(`/${locale}/admin/waitlist`);
  return { error: null, done: true };
}

/**
 * «Пригласить» (03.12.2026): страна записи открыта — личное приглашение в
 * заявку (shipper_invites, origin OPERATOR, как ежедневная рассылка) и письмо
 * «RAHTIS открылся в вашей стране» на языке записи; запись — в статус OPENED.
 * Раньше статус OPENED ставился без письма, и обещание из подтверждения
 * («напишем, когда откроемся») не выполнялось.
 */
export async function inviteWaitlistEntryAction(_prev: WaitlistAdminState, formData: FormData): Promise<WaitlistAdminState> {
  const locale = localeOf(formData);
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') return { error: t.error.forbidden, done: false };

  const id = String(formData.get('id') ?? '');
  if (!UUID.test(id)) return { error: t.error.generic, done: false };

  const admin = createAdminClient();
  const { data: row } = await admin
    .from('country_waitlist')
    .select('id, country, company_name, email, role, locale')
    .eq('id', id)
    .maybeSingle();
  if (!row) return { error: t.error.generic, done: false };
  if (!(enabledCountries() as string[]).includes(row.country)) return { error: t.waitlist.adminInviteClosed, done: false };

  const token = randomBytes(32).toString('hex');
  const { data: invite, error: inviteError } = await admin
    .from('shipper_invites')
    .insert({
      carrier_company_id: null,
      origin: 'OPERATOR',
      invite_kind: row.role === 'SHIPPER' ? 'SHIPPER' : 'CARRIER',
      token_hash: createHash('sha256').update(token).digest('hex'),
      company_name: row.company_name,
      business_id: '',
      email: row.email,
      country: row.country,
    })
    .select('id')
    .single();
  if (inviteError || !invite) return { error: t.error.generic, done: false };

  const mailLocale = isLocale(row.locale) ? row.locale : 'en';
  const mail = await sendEmail(
    countryOpenEmail({
      to: row.email,
      country: row.country,
      locale: mailLocale,
      link: `${siteUrl()}/${mailLocale}/apply?invite=${token}`,
      operatorEmail: operatorInbox(),
    }),
  );
  if (!mail.sent) {
    await admin.from('shipper_invites').delete().eq('id', invite.id);
    return { error: t.waitlist.failed, done: false };
  }

  const supabase = await createClient();
  await supabase.rpc('admin_set_country_waitlist_status', { p_id: id, p_status: 'OPENED' });
  revalidatePath(`/${locale}/admin/waitlist`);
  return { error: null, done: true };
}
