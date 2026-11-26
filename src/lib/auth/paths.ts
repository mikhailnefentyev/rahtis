import type { Locale } from '@/lib/i18n';
import type { PartyRole } from '@/types/db';

/**
 * Адреса, завязанные на роль и локаль.
 *
 * Собраны в одном месте, чтобы переименование раздела не превратилось
 * в охоту за строками по всему проекту.
 */

const cabinetSegment: Record<PartyRole, string> = {
  CARRIER: 'carrier',
  SHIPPER: 'shipper',
  ADMIN: 'admin',
};

/** Личные настройки: пароль и почта. Общие для всех ролей. */
export const ACCOUNT_SEGMENT = 'account';

/** Недельные отчёты: страница выдаёт подписанную ссылку на файл. */
export const REPORTS_SEGMENT = 'reports';

/** Кабинет партнёра-реселлера (26.11.2026): вход без профиля компании. */
export const PARTNER_SEGMENT = 'partner';

/** Разделы, доступные только вошедшим. Проверяется в proxy.ts. */
export const PROTECTED_SEGMENTS = [
  ...Object.values(cabinetSegment),
  ACCOUNT_SEGMENT,
  REPORTS_SEGMENT,
  PARTNER_SEGMENT,
];

export function partnerPath(locale: Locale): string {
  return `/${locale}/${PARTNER_SEGMENT}`;
}

export function accountPath(locale: Locale): string {
  return `/${locale}/${ACCOUNT_SEGMENT}`;
}

export function cabinetPath(locale: Locale, role: PartyRole): string {
  return `/${locale}/${cabinetSegment[role]}`;
}

/** Подключение двухэтапного входа: блок на странице своих данных. */
export function twoStepSetupPath(locale: Locale): string {
  return `${accountPath(locale)}#two-step`;
}

export function signInPath(locale: Locale, redirectTo?: string): string {
  const base = `/${locale}/signin`;
  return redirectTo ? `${base}?next=${encodeURIComponent(redirectTo)}` : base;
}

export function noAccessPath(locale: Locale): string {
  return `/${locale}/no-access`;
}

export function homePath(locale: Locale): string {
  return `/${locale}`;
}

/**
 * Куда вести после входа. Адрес из параметра next принимается, только если
 * он ведёт внутрь сайта: открытый редирект по чужому URL — классический
 * способ увести пользователя на фишинговую копию страницы входа.
 */
export function safeRedirect(next: string | null | undefined, fallback: string): string {
  if (!next) return fallback;
  if (!next.startsWith('/') || next.startsWith('//')) return fallback;
  /*
   * Обратная косая и управляющие символы — отказ. Браузер и new URL читают
   * «/\evil.com» как «//evil.com» и уводят на чужой хост; табуляция и
   * перевод строки вырезаются парсером и склеивают такие же обходы.
   * Найдено проверкой безопасности 29.09.2026.
   */
  if (/[\\\u0000-\u001f\u007f]/.test(next)) return fallback;
  /* Последняя сверка — тем же парсером, что поведёт браузер: хост не должен смениться. */
  try {
    const base = 'https://rahtis.invalid';
    const url = new URL(next, base);
    if (url.origin !== base) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
