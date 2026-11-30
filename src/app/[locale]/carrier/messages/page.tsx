import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth/guard';
import { cn } from '@/lib/cn';
import type { DriverChatThread } from '@/lib/chat/langs';
import { isLocale } from '@/lib/i18n';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { createClient } from '@/lib/supabase/server';
import { BroadcastForm, ThreadChat } from './MessagesClient';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.driverChat.title };
}

/**
 * Переписка перевозчика со своими водителями — вне рейсов, заказчик её не
 * видит (миграция 20261210100000, вопрос пользователя 30.11.2026).
 *
 * Слева — все действующие водители и архивные с историей, сначала с
 * непрочитанными; справа — выбранная переписка. На телефоне — одно из
 * двух: список или переписка со ссылкой назад. Сверху — сообщение всем.
 */
export default async function DriverMessagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ driver?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireRole(locale, 'CARRIER');
  const { driver: selected } = await searchParams;

  const [{ t, f }, supabase] = await Promise.all([getViewerI18n(locale), createClient()]);
  const { data } = await supabase.rpc('driver_chat_threads');
  const threads = (data as unknown as DriverChatThread[] | null) ?? [];
  const current = threads.find((thread) => thread.driver_id === selected) ?? null;
  const d = t.driverChat;
  const quick = t.driverApp.chatQuick as Record<string, string>;

  return (
    <main className="cab-page">
      <h1 className="page-title">{d.title}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{d.lede}</p>

      {threads.length === 0 ? (
        <p className="rounded-card border border-line bg-surface px-4 py-6 text-[14px] text-ink-muted">
          {d.none}{' '}
          <Link href={`/${locale}/carrier/drivers`} className="font-semibold text-accent underline">
            {t.drivers.title}
          </Link>
        </p>
      ) : (
        <>
          <BroadcastForm locale={locale} />

          <div className="mt-6 grid gap-4 lg:grid-cols-[320px_1fr]">
            <ul
              className={cn(
                'flex flex-col overflow-hidden rounded-card border border-line bg-surface',
                current && 'max-lg:hidden',
              )}
            >
              {threads.map((thread) => {
                const last = thread.last_quick ? (quick[thread.last_quick] ?? thread.last_body) : thread.last_body;
                return (
                  <li key={thread.driver_id} className="border-b border-line last:border-b-0">
                    <Link
                      href={`/${locale}/carrier/messages?driver=${thread.driver_id}`}
                      aria-current={thread.driver_id === selected ? 'page' : undefined}
                      className={cn(
                        'flex items-start gap-3 px-4 py-3 hover:bg-sunken',
                        thread.driver_id === selected && 'bg-accent-wash',
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          {/* Архивный водитель — серым: история видна, писать нельзя (сказано в переписке). */}
                          <span
                            className={cn(
                              'truncate text-[14px]',
                              thread.unread > 0 ? 'font-bold' : 'font-semibold',
                              !thread.active && 'text-ink-dim line-through',
                            )}
                          >
                            {thread.name}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[12px] text-ink-muted">
                          {last
                            ? `${thread.last_role === 'CARRIER' ? `${t.driverApp.chatYou}: ` : ''}${last}`
                            : thread.has_app
                              ? '—'
                              : d.noApp}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        {thread.last_at && <span className="text-[11px] text-ink-dim">{f.date(thread.last_at)}</span>}
                        {thread.unread > 0 && (
                          <span className="min-w-5 rounded-full bg-accent px-1.5 text-center text-[11px] font-bold leading-5 text-accent-ink">
                            {thread.unread}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className={cn(!current && 'max-lg:hidden')}>
              {current ? (
                <>
                  <Link
                    href={`/${locale}/carrier/messages`}
                    className="mb-3 inline-block text-[14px] font-semibold text-accent lg:hidden"
                  >
                    {d.back}
                  </Link>
                  {!current.has_app && <p className="mb-2 text-[13px] text-ink-muted">{d.noApp}</p>}
                  <ThreadChat key={current.driver_id} driverId={current.driver_id} lang={locale} />
                </>
              ) : (
                <p className="rounded-card border border-dashed border-line px-4 py-10 text-center text-[14px] text-ink-muted">
                  {d.choose}
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}
