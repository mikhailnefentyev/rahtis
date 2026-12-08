'use server';

import { revalidatePath } from 'next/cache';
import { confirmLink } from '@/lib/auth/links';
import { stepUpRequired } from '@/lib/auth/mfa';
import { accountPath } from '@/lib/auth/paths';
import { getViewer } from '@/lib/auth/viewer';
import { siteUrl } from '@/lib/config';
import { operatorInbox, sendEmail } from '@/lib/email';
import { memberInviteEmail } from '@/lib/email/templates/memberInvite';
import { emailLocaleOf } from '@/lib/email/text';
import { getDictionary, isLocale, type Locale, defaultLocale } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { companyUserLink } from './invite';

/**
 * Диспетчеры компании: приглашение и удаление.
 *
 * Диспетчер — ещё один пользователь той же компании с той же ролью:
 * функции и допуски те же, пароль свой. Управляет ими только главный
 * пользователь (profiles.member_kind = 'OWNER').
 *
 * Пользователя в Auth заводит секретный ключ, а он RLS не подчиняется —
 * поэтому право проверяется здесь руками, до любого вызова под ключом.
 */

/** stepUp — у главного включён двухэтапный вход: сначала код, потом форма заново. */
export type MemberState = { error: string | null; done: boolean; stepUp?: boolean };

/* Кабинет на одного-двух диспетчеров — норма; сотня приглашений — ошибка или злоупотребление. */
const MAX_MEMBERS = 20;

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

const str = (form: FormData, key: string): string => String(form.get(key) ?? '').trim();

/** Главный пользователь действующей компании — или null. */
async function requireOwner() {
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || !viewer.company) return null;
  if (viewer.role !== 'CARRIER' && viewer.role !== 'SHIPPER') return null;
  if (viewer.profile.member_kind !== 'OWNER') return null;
  if (viewer.company.status === 'REJECTED' || viewer.company.frozen_at) return null;
  return { ...viewer, company: viewer.company, role: viewer.role };
}

export async function inviteMemberAction(_previous: MemberState, formData: FormData): Promise<MemberState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const owner = await requireOwner();
  if (!owner) return { error: t.members.ownerOnly, done: false };
  if (await stepUpRequired(owner)) return { error: t.twoStep.stepUpNeeded, done: false, stepUp: true };

  const fullName = str(formData, 'full_name').replace(/\s+/g, ' ');
  const email = str(formData, 'email').toLowerCase();

  if (fullName.length < 2 || fullName.length > 120) return { error: t.validation.required, done: false };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: t.validation.email, done: false };

  const supabase = await createClient();
  const { data: members, error: listError } = await supabase.rpc('company_members');
  if (listError) return { error: t.error.generic, done: false };
  if ((members ?? []).length >= MAX_MEMBERS) return { error: t.members.tooMany, done: false };

  const admin = createAdminClient();

  /*
   * Сначала — чей это адрес (companyUserLink, прогон 08.12.2026, M22).
   * Раньше generateLink(invite) звался вслепую: у ещё не вошедшего
   * пользователя другой компании он выдавал ссылку, и запись app_metadata
   * ниже перетягивала его в эту компанию. Теперь пользователь другой
   * компании — понятный отказ, уже свой — «уже в компании», а пользователь
   * без кабинета (партнёр) привязывается и получает ссылку восстановления.
   */
  const access = await companyUserLink(email, owner.company.id, { sameCompanyIsError: true });
  if (!access.ok) {
    return {
      error:
        access.reason === 'otherCompany'
          ? t.members.emailOtherCompany
          : access.reason === 'sameCompany'
            ? t.members.alreadyMember
            : t.error.generic,
      done: false,
    };
  }

  /*
   * Роль, компания и вид участника — в app_metadata: записать его может
   * только секретный ключ. Триггер увидит роль и создаст профиль
   * диспетчера. Имя в user_metadata — только новому: у партнёра оно своё.
   */
  const { error: metaError } = await admin.auth.admin.updateUserById(access.userId, {
    app_metadata: { role: owner.role, company_id: owner.company.id, member_kind: 'DISPATCHER' },
    ...(access.existed ? {} : { user_metadata: { full_name: fullName } }),
  });

  if (metaError) {
    console.error('Не удалось записать app_metadata диспетчера:', metaError.message);
    /* Новый пользователь без роли остался бы в Auth навсегда и занял бы почту; прежнего не трогаем. */
    if (!access.existed) await admin.auth.admin.deleteUser(access.userId);
    return { error: t.error.generic, done: false };
  }
  const { userId: newUserId, hashedToken, type: linkType } = access;

  /*
   * Имя — прямо в профиль. Триггер срабатывает на запись app_metadata, а
   * user_metadata Auth пишет отдельным шагом, и профиль создавался без
   * имени: в списке диспетчер значился одной почтой (прогон 12.10.2026).
   */
  await admin.from('profiles').update({ full_name: fullName }).eq('id', newUserId);

  await sendEmail(
    memberInviteEmail({
      to: email,
      toName: fullName,
      companyName: owner.company.name,
      companyId: owner.company.id,
      link: confirmLink({ site: siteUrl(), locale, hashedToken, type: linkType, next: '/set-password' }),
      operatorEmail: operatorInbox(),
      locale: emailLocaleOf(owner.company.language),
    }),
  );

  revalidatePath(accountPath(locale));
  return { error: null, done: true };
}

export async function removeMemberAction(_previous: MemberState, formData: FormData): Promise<MemberState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const owner = await requireOwner();
  if (!owner) return { error: t.members.ownerOnly, done: false };
  if (await stepUpRequired(owner)) return { error: t.twoStep.stepUpNeeded, done: false, stepUp: true };

  /* База проверяет ещё раз и снимает профиль: доступ пропадает в той же транзакции. */
  const supabase = await createClient();
  const { data: userId, error } = await supabase.rpc('remove_company_member', {
    p_user_id: str(formData, 'user_id'),
  });

  if (error || !userId) return { error: t.error.generic, done: false };

  /* Следом — сам пользователь: так гаснут его сессии и освобождается почта. */
  const { error: deleteError } = await createAdminClient().auth.admin.deleteUser(userId);
  if (deleteError) console.error('Пользователь диспетчера не удалён:', deleteError.message);

  revalidatePath(accountPath(locale));
  return { error: null, done: true };
}
