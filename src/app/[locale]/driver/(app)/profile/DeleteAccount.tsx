'use client';

import { useRef, useState } from 'react';
import { deleteDriverAccountAction } from '@/lib/driverApp/actions';
import { useI18n } from '@/lib/i18n/provider';
import { cleanupDevice } from './deviceCleanup';

/**
 * «Удалить мой аккаунт» — видимая кнопка в профиле (требование App Store:
 * удаление аккаунта в самом приложении). Что останется у перевозчика,
 * сказано до нажатия; подтверждение — вторая кнопка тут же, без окна
 * браузера. Сервер — deleteDriverAccountAction.
 */
export function DeleteAccount() {
  const { t, locale } = useI18n();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  async function remove() {
    setBusy(true);
    await cleanupDevice();
    form.current?.requestSubmit();
  }

  return (
    <section className="rounded-card border border-line bg-surface px-4 py-3.5">
      <p className="text-[16px] font-semibold">{t.driverApp.accountTitle}</p>
      <p className="mt-1 text-[15px] text-ink-muted">{t.driverApp.accountHint}</p>

      <form ref={form} action={deleteDriverAccountAction}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="confirm" value="yes" />
      </form>

      {asking ? (
        <div className="mt-3 flex flex-col gap-2">
          <p role="alert" className="text-[15px] font-semibold text-danger">
            {t.driverApp.accountConfirm}
          </p>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="h-12 w-full rounded-control bg-danger text-[16px] font-semibold text-white disabled:opacity-60"
          >
            {t.driverApp.accountConfirmYes}
          </button>
          <button
            type="button"
            onClick={() => setAsking(false)}
            disabled={busy}
            className="h-12 w-full rounded-control border border-line text-[15px] font-semibold disabled:opacity-60"
          >
            {t.driverApp.accountCancel}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="mt-3 h-12 w-full rounded-control border border-danger text-[15px] font-semibold text-danger"
        >
          {t.driverApp.accountDelete}
        </button>
      )}
    </section>
  );
}
