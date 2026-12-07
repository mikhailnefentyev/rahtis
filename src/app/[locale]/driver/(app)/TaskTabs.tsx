'use client';

import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n/provider';

/**
 * «Aktiiviset / Valmiit» — вкладки с линией под активной, как нижнее меню
 * (15.11.2026: капсулы читались игрушечно). Цель — во всю ширину половины
 * и 48 px высотой, под палец в перчатке.
 *
 * Переключение — в телефоне, без сервера (07.12.2026): адрес меняется
 * (?tab=done), и экран «Рейсы» читает его через useSearchParams.
 */
export function TaskTabs({ showDone }: { showDone: boolean }) {
  const { t, locale } = useI18n();
  const base = `/${locale}/driver`;

  const tab = (active: boolean) =>
    cn(
      'flex h-12 flex-1 items-center justify-center border-b-[3px] text-[15px] transition-colors',
      active ? 'border-accent font-semibold text-ink' : 'border-transparent font-medium text-ink-muted',
    );

  const go = (done: boolean) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    window.history.replaceState(null, '', done ? `${base}?tab=done` : base);
  };

  return (
    <div className="flex border-b border-line">
      <a href={base} onClick={go(false)} className={tab(!showDone)} aria-current={!showDone ? 'page' : undefined}>
        {t.driverApp.tabActive}
      </a>
      <a href={`${base}?tab=done`} onClick={go(true)} className={tab(showDone)} aria-current={showDone ? 'page' : undefined}>
        {t.driverApp.tabDone}
      </a>
    </div>
  );
}
