'use client';

import { useQuery } from '@tanstack/react-query';
import { useTransition } from 'react';
import type { DriverInboxData } from '@/app/api/driver/inbox/route';
import { DriverChatBox } from '@/components/domain/DriverChatBox';
import { markReadAction } from '@/lib/driverApp/actions';
import { eventValues } from '@/lib/driverApp/notice';
import { driverFetch, driverKeys, useDriverPatch, useDriverRefresh } from '@/lib/driverApp/query';
import type { DriverMe } from '@/lib/driverApp/session';
import { useI18n } from '@/lib/i18n/provider';
import { DriverSkeleton } from '../../DriverSkeleton';
import { DriverLink, useTabActive } from '../../driverTabsNav';

/**
 * Входящие водителя: новое задание, отмена, возврат на стол.
 *
 * Сверху — переписка с работодателем вне рейсов (30.11.2026): сюда же
 * ведёт push «Новое сообщение от работодателя».
 *
 * Рисуется в телефоне (07.12.2026): список — из сохранённого сразу, свежий
 * подтягивается в фоне. Текст подбирается здесь по коду события, на языке
 * приложения, — в базе лежат только код и подстановки.
 */
export function InboxScreen() {
  const { t, m, f, locale } = useI18n();
  const refresh = useDriverRefresh();
  const patch = useDriverPatch();
  const [, startTransition] = useTransition();
  const visible = useTabActive();

  const { data } = useQuery({
    queryKey: driverKeys.inbox,
    queryFn: () => driverFetch<DriverInboxData>(`/api/driver/inbox?locale=${locale}`),
  });

  if (!data) return <DriverSkeleton />;

  /* Номер рейса RS-2026-0418 не рвётся на две строки: после дефиса — соединитель слов (U+2060, невидим). */
  /* Даты лежат в подстановках как YYYY-MM-DD и становятся датой на языке водителя (22.11.2026: было «2026-12-01»). */
  const unbreakable = (params: unknown) =>
    Object.fromEntries(
      Object.entries(eventValues(params, (day) => f.date(`${day}T12:00:00Z`))).map(([k, v]) => [
        k,
        typeof v === 'string' && /^[A-Z]{1,4}-\d{4}-\d+$/.test(v) ? v.replace(/-/g, '-⁠') : v,
      ]),
    );
  const text = (code: string, params: unknown) => {
    const key = `driverEvent.${code}` as Parameters<typeof m>[0];
    try {
      return m(key, unbreakable(params));
    } catch {
      return code;
    }
  };

  const rows = data.rows;
  const unread = rows.some((r) => !r.read_at);

  /* Отметка сразу на экране и на значке меню; сервер догоняет. */
  function markRead() {
    const now = new Date().toISOString();
    patch<DriverInboxData>(driverKeys.inbox, (old) => ({
      ...old,
      rows: old.rows.map((row) => (row.read_at ? row : { ...row, read_at: now })),
    }));
    patch<DriverMe>(driverKeys.me, (old) => ({ ...old, unread: 0 }));

    const body = new FormData();
    body.set('locale', locale);
    startTransition(async () => {
      try {
        await markReadAction(body);
      } finally {
        refresh();
      }
    });
  }

  return (
    <main className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{t.driverApp.inbox}</h1>
        {unread && (
          <button
            type="button"
            onClick={markRead}
            className="h-11 rounded-control border border-line bg-surface px-3 text-[15px] font-semibold"
          >
            {t.driverApp.markRead}
          </button>
        )}
      </header>

      <DriverChatBox driverId={null} lang={data.lang} variant="driver" active={visible} />

      {/* Пустые уведомления не подписываются: выше переписка, и «Сообщений нет» под ней путало бы. */}
      {rows.length === 0 ? null : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => {
            const body = (
              <>
                <p className="text-[16px] font-semibold">{text(row.code, row.params)}</p>
                <p className="mt-0.5 text-sm text-ink-muted">{f.dateTime(row.created_at)}</p>
              </>
            );
            const className = `block rounded-card border px-4 py-3 ${
              row.read_at ? 'border-line bg-surface' : 'border-accent-line bg-accent-wash'
            }`;
            /* Напоминание о сроке документа ведёт туда, где дату правят. */
            const href = row.order_id
              ? `/${locale}/driver/task/${row.order_id}`
              : row.code.startsWith('certificate.')
                ? `/${locale}/driver/profile`
                : /* Решение по предложению места — на карту, там список своих предложений. */
                  row.code.startsWith('place.')
                  ? `/${locale}/driver/map`
                  : null;
            return (
              <li key={row.id}>
                {href ? (
                  /* На профиль и карту — вкладкой, сразу; на рейс — экраном рейса. */
                  <DriverLink href={href} className={className}>
                    {body}
                  </DriverLink>
                ) : (
                  <div className={className}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
