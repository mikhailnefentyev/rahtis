'use client';

import { useSearchParams } from 'next/navigation';
import { useI18n } from '@/lib/i18n/provider';

/** «Ваш аккаунт удалён» — после «Удалить мой аккаунт» (deleteDriverAccountAction ведёт сюда с ?deleted=1). */
export function DeletedNotice() {
  const { t } = useI18n();
  if (useSearchParams().get('deleted') !== '1') return null;
  return (
    <p role="status" className="w-full rounded-card border border-ok/40 bg-ok/10 px-4 py-3 text-[16px] font-semibold text-ok">
      {t.driverApp.accountDeleted}
    </p>
  );
}
