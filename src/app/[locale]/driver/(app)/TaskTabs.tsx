'use client';

import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n/provider';

/**
 * «Aktiiviset / Valmiit» — вкладки с линией под активной, как нижнее меню
 * (15.11.2026: капсулы читались игрушечно). Цель — во всю ширину половины
 * и 48 px высотой, под палец в перчатке.
 *
 * Переключение — в телефоне (07.12.2026): адрес не меняется, иначе Next
 * загружал бы страницу с сервера, а без сети перезагружал приложение.
 */
export function TaskTabs({ showDone, onChange }: { showDone: boolean; onChange: (done: boolean) => void }) {
  const { t } = useI18n();

  const tab = (active: boolean) =>
    cn(
      'flex h-12 flex-1 items-center justify-center border-b-[3px] text-[15px] transition-colors',
      active ? 'border-accent font-semibold text-ink' : 'border-transparent font-medium text-ink-muted',
    );

  return (
    <div role="tablist" className="flex border-b border-line">
      <button type="button" role="tab" aria-selected={!showDone} onClick={() => onChange(false)} className={tab(!showDone)}>
        {t.driverApp.tabActive}
      </button>
      <button type="button" role="tab" aria-selected={showDone} onClick={() => onChange(true)} className={tab(showDone)}>
        {t.driverApp.tabDone}
      </button>
    </div>
  );
}