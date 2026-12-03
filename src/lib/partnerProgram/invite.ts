import 'server-only';

import { confirmLink } from '@/lib/auth/links';
import { siteUrl } from '@/lib/config';
import { operatorInbox, sendEmail } from '@/lib/email';
import { partnerInviteEmail } from '@/lib/email/templates/partnerInvite';
import { emailLocaleOf } from '@/lib/email/text';
import { isLocale, type Locale } from '@/lib/i18n';
import { countryPack } from '@/lib/country';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export type PartnerInviteResult = 'sent' | 'failed' | 'hasCompany' | 'notFound';

/**
 * Вход партнёра по почте (вынесено из actions.ts 30.11.2026: то же
 * приглашение шлёт и одобрение заявки). Одноразовая ссылка установки
 * пароля, как у приглашения компании (generateLink + своё письмо). Роли
 * в app_metadata нет — профиль не создаётся, вход ведёт в /partner.
 * Почта, уже занятая пользователем компании, не подходит (55030).
 * Повторное приглашение уже заведённому — ссылка восстановления пароля.
 *
 * Права проверяет база: admin_add_partner_member зовётся под сессией
 * оператора. Вызывать только из действий, где уже стоит requireRole ADMIN.
 */
export async function sendPartnerInvite(partnerId: string, rawEmail: string, preferred?: string): Promise<PartnerInviteResult> {
  const email = rawEmail.trim().toLowerCase();
  const supabase = await createClient();
  const { data: partner } = await supabase
    .from('partners')
    .select('id, legal_name, country')
    .eq('id', partnerId)
    .maybeSingle();
  if (!partner) return 'notFound';

  const admin = createAdminClient();
  /*
   * Страница пароля — на языке заявки, иначе на языке страны партнёра, если он
   * есть на сайте (SE → sv, EE → et, CZ → cs: код страны — не код языка), иначе по-английски.
   */
  const pack = countryPack(partner.country);
  const own = pack.code === partner.country.toUpperCase() ? pack.driverLanguage.toLowerCase() : '';
  const linkLocale: Locale = preferred && isLocale(preferred) ? preferred : isLocale(own) ? own : 'en';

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
    return 'failed';
  }

  /* Сначала членство: пользователя компании база партнёром не сделает. */
  const { error: memberError } = await supabase.rpc('admin_add_partner_member', {
    p_partner_id: partner.id,
    p_user_id: user.id,
    p_email: email,
  });
  if (memberError) {
    console.error('Вход партнёра не выдан:', memberError.code);
    return memberError.code === '55030' ? 'hasCompany' : 'failed';
  }

  const { error: metaError } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { partner_id: partner.id },
  });
  if (metaError) console.error('app_metadata партнёра не записано:', metaError.message);

  const link = confirmLink({ site: siteUrl(), locale: linkLocale, hashedToken, type, next: '/set-password' });
  const sent = await sendEmail(
    partnerInviteEmail({
      to: email,
      partnerName: partner.legal_name,
      link,
      operatorEmail: operatorInbox(),
      locale: emailLocaleOf(linkLocale),
    }),
  );
  return sent.outboxId === null ? 'failed' : 'sent';
}
