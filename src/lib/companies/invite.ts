import 'server-only';

import { confirmLink } from '@/lib/auth/links';
import { siteUrl } from '@/lib/config';
import { operatorInbox, sendEmail } from '@/lib/email';
import { inviteEmail } from '@/lib/email/templates/invite';
import { emailLocaleOf } from '@/lib/email/text';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';
import type { CompanyRole } from '@/types/db';

/*
 * Вынесено из companies/actions.ts: приглашение шлёт и одобрение
 * заявки в админке, и напоминание тем, кто не открыл первое письмо
 * (companies/onboarding.ts). Ссылка каждый раз новая — старая живёт сутки.
 */

export type CompanyUserLink =
  | {
      ok: true;
      userId: string;
      hashedToken: string;
      type: 'invite' | 'recovery';
      /** Пользователь уже был в Auth (партнёр, прежнее приглашение) — удалять его при сбое нельзя. */
      existed: boolean;
    }
  | { ok: false; reason: 'otherCompany' | 'sameCompany' | 'failed' };

/**
 * Ссылка входа для пользователя компании — с проверкой, чей это адрес
 * (прогон 08.12.2026, C5 и M22 от 22.11.2026).
 *
 * Раньше generateLink звался вслепую. Почта пользователя другой компании
 * либо роняла приглашение («уже зарегистрирован» — тупик при одобрении),
 * либо — у ещё не вошедшего — переписывала его app_metadata, и человек
 * оказывался в чужой компании (профиль создаётся on conflict do nothing).
 *
 * Теперь сначала поиск по почте (public.auth_user_by_email, служебный ключ):
 *   · профиль в другой компании, оператор или водитель — отказ otherCompany;
 *   · профиль в этой же компании — sameCompany, если вызывающий так просит
 *     (приглашение диспетчера), иначе новая ссылка (повтор приглашения);
 *   · пользователь без профиля (например, партнёр) — привязывается к
 *     компании, ему уходит ссылка восстановления пароля, как в
 *     partnerProgram/invite.ts;
 *   · нет пользователя — обычное приглашение.
 */
export async function companyUserLink(
  email: string,
  companyId: string,
  options: { sameCompanyIsError: boolean },
): Promise<CompanyUserLink> {
  const admin = createAdminClient();

  const { data: rows, error: lookupError } = await admin.rpc('auth_user_by_email', { p_email: email });
  if (lookupError) {
    console.error('Поиск пользователя по почте не удался:', lookupError.code);
    return { ok: false, reason: 'failed' };
  }
  const found = rows?.[0] ?? null;

  if (found) {
    if (found.is_driver) return { ok: false, reason: 'otherCompany' };
    if (found.has_profile && found.company_id !== companyId) return { ok: false, reason: 'otherCompany' };
    if (found.has_profile && options.sameCompanyIsError) return { ok: false, reason: 'sameCompany' };
  }

  /*
   * generateLink(invite) заводит пользователя, если его нет, и возвращает
   * ссылку; письмо шлём сами (почему — в sendInvite ниже). Уже вошедшему
   * пользователю приглашение не выдаётся — ему ссылка восстановления.
   */
  let result = await admin.auth.admin.generateLink({ type: 'invite', email });
  let type: 'invite' | 'recovery' = 'invite';
  if (result.error && (result.error.code === 'email_exists' || result.error.status === 422)) {
    result = await admin.auth.admin.generateLink({ type: 'recovery', email });
    type = 'recovery';
  }

  const user = result.data?.user;
  const hashedToken = result.data?.properties?.hashed_token;
  if (result.error || !user || !hashedToken) {
    console.error('Ссылка входа не создана:', result.error?.code ?? result.error?.message);
    return { ok: false, reason: 'failed' };
  }

  /* Пользователь появился между поиском и ссылкой — сверяем ещё раз по id. */
  if (found && found.user_id !== user.id) return { ok: false, reason: 'failed' };

  return { ok: true, userId: user.id, hashedToken, type, existed: Boolean(found) };
}

/** Итог приглашения: отправлено, не собралось, почта занята пользователем другой компании. */
export type InviteResult = 'sent' | 'failed' | 'otherCompany';

/**
 * Приглашение пользователя компании.
 *
 * Роль и компания кладутся в app_metadata: это единственное место, где
 * их можно записать так, чтобы пользователь не мог подменить их сам.
 * Триггер в базе увидит появление роли и создаст профиль.
 *
 * inviteUserByEmail сам app_metadata не принимает — только user_metadata,
 * которое пользователю доступно на запись. Поэтому метаданные ставятся
 * отдельным вызовом сразу после приглашения.
 */
export async function sendInvite(
  companyId: string,
  companyName: string,
  email: string,
  role: CompanyRole,
  language: string | null,
): Promise<InviteResult> {
  const admin = createAdminClient();
  const site = siteUrl();
  /* Страница установки пароля — на языке компании, а не всегда по-фински (22.11.2026). */
  const l = isLocale(language ?? '') ? (language as Locale) : defaultLocale;

  /*
   * generateLink вместо inviteUserByEmail.
   *
   * inviteUserByEmail отправляет письмо сам — почтой Supabase, у которой
   * на проекте по умолчанию лимит в считанные письма в час, общий адрес
   * отправителя и репутация, из-за которой письма падают в спам. Именно
   * поэтому приглашения не доходили.
   *
   * generateLink делает ту же работу без отправки: заводит пользователя,
   * если его нет, и возвращает ссылку. Письмо дальше собираем и шлём мы
   * сами — на своём бланке и через свой провайдер. Почта Supabase из
   * цепочки уходит совсем.
   *
   * Чей это адрес, проверяет companyUserLink: занятая другой компанией
   * почта — понятный отказ оператору, а не чужая компания у владельца.
   */
  const access = await companyUserLink(email.trim().toLowerCase(), companyId, { sameCompanyIsError: false });
  if (!access.ok) {
    if (access.reason === 'otherCompany') return 'otherCompany';
    return 'failed';
  }

  /* Ссылку строим сами: почему — в lib/auth/links.ts. */
  const link = confirmLink({ site, locale: l, hashedToken: access.hashedToken, type: access.type, next: '/set-password' });

  /*
   * Роль и компания кладутся в app_metadata: это единственное место, где
   * их можно записать так, чтобы пользователь не мог подменить их сам.
   * Триггер в базе увидит появление роли и создаст профиль.
   */
  const { error: metaError } = await admin.auth.admin.updateUserById(access.userId, {
    app_metadata: { role, company_id: companyId },
  });

  if (metaError) {
    console.error('Не удалось записать app_metadata:', metaError.message);
    return 'failed';
  }

  const result = await sendEmail(
    inviteEmail({
      to: email,
      companyName,
      companyId,
      link,
      operatorEmail: operatorInbox(),
      locale: emailLocaleOf(language),
    }),
  );

  /*
   * Письмо в журнале есть в любом случае, даже когда провайдер —
   * заглушка. Оператор откроет журнал и скопирует ссылку вручную, пока
   * реальная отправка не подключена.
   */
  return result.outboxId !== null ? 'sent' : 'failed';
}
