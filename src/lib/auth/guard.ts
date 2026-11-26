import { redirect } from 'next/navigation';
import type { Locale } from '@/lib/i18n';
import type { PartyRole } from '@/types/db';
import { cabinetPath, noAccessPath, partnerPath, signInPath, twoStepSetupPath } from './paths';
import { getViewer, type Viewer } from './viewer';

type ReadyViewer = Extract<Viewer, { status: 'ready' }>;

/**
 * Пропускает в кабинет только владельца соответствующей роли.
 *
 * Это второй слой защиты, не единственный. Первый — proxy.ts, он отсекает
 * неавторизованных без запроса к базе. Третий и главный — RLS: даже если
 * первые два обойти, база чужих строк не отдаст. У Next.js уже бывали
 * уязвимости с обходом middleware, поэтому навигация и доступ к данным
 * защищены раздельно.
 */
export async function requireRole(locale: Locale, role: PartyRole): Promise<ReadyViewer> {
  const viewer = await getViewer();

  if (viewer.status === 'guest') {
    redirect(signInPath(locale, cabinetPath(locale, role)));
  }

  /*
   * Вход не закончен: код не введён — на шаг кода; оператор без
   * двухэтапного входа — подключать. Админку без aal2 не открываем:
   * getViewer отдаёт ready оператору только с введённым кодом.
   */
  if (viewer.status === 'mfa') {
    redirect(viewer.step === 'code' ? signInPath(locale, cabinetPath(locale, role)) : twoStepSetupPath(locale));
  }

  if (viewer.status === 'orphan') {
    redirect(viewer.partnerId ? partnerPath(locale) : noAccessPath(locale));
  }

  /*
   * Компания отклонена — кабинет закрыт. Пользователь при этом остаётся
   * в системе: удалять его нельзя, иначе исчезнет история модерации.
   */
  if (viewer.company?.status === 'REJECTED') {
    redirect(noAccessPath(locale));
  }

  /*
   * Заморожена — тоже закрыт, но по другой причине и с другим текстом.
   * Отклонённая компания не начинала работать, замороженная работала и
   * может вернуться, поэтому «обратитесь к нам» здесь не отписка.
   */
  if (viewer.company?.frozen_at) {
    redirect(noAccessPath(locale));
  }

  /* Чужой кабинет — не ошибка, а промах: уводим в свой. */
  if (viewer.role !== role) {
    redirect(cabinetPath(locale, viewer.role));
  }

  return viewer;
}

type PartnerViewer = Extract<Viewer, { status: 'orphan' }> & { partnerId: string };

/**
 * Кабинет партнёра-реселлера (26.11.2026). Партнёр — пользователь без
 * профиля компании со строкой в partner_members. Пользователя компании
 * или оператора уводим в его кабинет, остальных без профиля — в тупик.
 * Данные всё равно отдаёт только база (app.partner_scope).
 */
export async function requirePartner(locale: Locale): Promise<PartnerViewer> {
  const viewer = await getViewer();

  if (viewer.status === 'guest') redirect(signInPath(locale, partnerPath(locale)));
  if (viewer.status === 'mfa') {
    redirect(viewer.step === 'code' ? signInPath(locale, partnerPath(locale)) : twoStepSetupPath(locale));
  }
  if (viewer.status === 'ready') redirect(cabinetPath(locale, viewer.role));
  if (!viewer.partnerId) redirect(noAccessPath(locale));

  return { ...viewer, partnerId: viewer.partnerId };
}
