import Link from 'next/link';
import type { Locale } from '@/lib/i18n';

/**
 * Кнопки «App Store» и «Google Play» у приложения водителя на главной.
 *
 * Пока RAHTIS Driver нет в магазинах (07.12.2026), обе ведут на
 * регистрацию перевозчика и подписаны «Скоро»: водитель получает
 * приложение от своего перевозчика, а перевозчик начинает с заявки.
 *
 * Значки нарисованы разметкой, а не официальными картинками Apple и
 * Google: их правила разрешают официальные значки только со ссылкой на
 * опубликованное приложение. После публикации — заменить на официальные
 * значки нужного языка и ссылки на страницы магазинов (STORE_LINKS).
 */

/** Ссылки на страницы приложения в магазинах; null — ещё не опубликовано. */
const STORE_LINKS: Record<'ios' | 'android', string | null> = {
  ios: null,
  android: null,
};

export function StoreBadges({ locale, soon }: { locale: Locale; soon: string }) {
  const register = `/${locale}/apply`;
  const badges = [
    { id: 'ios' as const, store: 'App Store', icon: <AppleIcon /> },
    { id: 'android' as const, store: 'Google Play', icon: <PlayIcon /> },
  ];

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {badges.map(({ id, store, icon }) => {
        const href = STORE_LINKS[id] ?? register;
        return (
          <Link
            key={id}
            href={href}
            className="inline-flex h-[52px] min-w-[168px] items-center gap-3 rounded-[10px] border border-white/25 bg-black px-4 text-white transition-colors hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {icon}
            <span className="flex flex-col leading-none">
              {!STORE_LINKS[id] && <span className="text-[11px] font-medium text-white/75">{soon}</span>}
              <span className="mt-1 text-[19px] font-semibold tracking-tight">{store}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.27-1.6 2.78-.41 6.9 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.66zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.67 1.37-.58.68-1.1 1.76-.96 2.8 1.01.08 2.05-.52 2.69-1.28z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M4.2 2.6 13.6 12l-9.4 9.4c-.33-.2-.55-.58-.55-1.05V3.65c0-.47.22-.85.55-1.05z" fill="#00d7fe" />
      <path d="M16.75 15.15 13.6 12l3.15-3.15 3.6 2.05c1.03.59 1.03 1.61 0 2.2l-3.6 2.05z" fill="#ffce00" />
      <path d="M16.75 15.15 13.6 12l-9.4 9.4c.35.21.82.2 1.33-.09l11.22-6.16z" fill="#ff3a44" />
      <path d="M16.75 8.85 5.53 2.69c-.51-.29-.98-.3-1.33-.09L13.6 12l3.15-3.15z" fill="#00f076" />
    </svg>
  );
}
