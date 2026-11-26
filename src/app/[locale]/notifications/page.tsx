import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { CabinetShell } from '@/components/layout/CabinetShell';
import { LocaleSwitch } from '@/components/layout/LocaleSwitch';
import { Button, Card, CardBody, EmptyState, Mono } from '@/components/ui';
import { markAllReadAction } from '@/lib/notifications/actions';
import { notificationText, type NotificationRow } from '@/lib/notifications/text';
import { cabinetPath, noAccessPath, REPORTS_SEGMENT, signInPath } from '@/lib/auth/paths';
import { getViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { getViewerI18n } from '@/lib/i18n/viewer';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.notify.title };
}

/**
 * Уведомления компании.
 *
 * Первый из двух каналов и единственный, который работает всегда. Здесь
 * лежит то же, что дублируется письмом, — и текст написан так, чтобы
 * письма могло не быть вовсе.
 */
export default async function NotificationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const viewer = await getViewer();
  if (viewer.status === 'guest' || viewer.status === 'mfa') redirect(signInPath(locale, `/${locale}/notifications`));

  const [i18n, supabase] = await Promise.all([getViewerI18n(locale), createClient()]);
  const { t, f } = i18n;

  const { data: rows } = await supabase
    .from('notifications')
    .select('id, created_at, kind, code, params, title, body, link, read_at')
    .order('created_at', { ascending: false })
    .limit(100);

  const list = rows ?? [];

  /*
   * Ссылка к самому заказу (26.11.2026). Большая часть событий о заказах
   * пишет в базу просто «/shipper/orders» или «/carrier/desk», и «Avaa»
   * приводил в начало списка — заказ приходилось искать по номеру из
   * текста. Номер лежит в подстановках (params.ref): по нему находим заказ,
   * который видит компания (RLS), и ведём к его карточке — она раскрывается
   * сама (useHashTarget). Не нашли — прежняя ссылка.
   */
  const refOf = (row: { params: unknown }) => {
    const ref = (row.params as Record<string, unknown> | null)?.ref;
    return typeof ref === 'string' && ref ? ref : null;
  };
  const listLinks = new Set(['/shipper/orders', '/carrier/desk']);
  const refs = [...new Set(list.filter((row) => row.link && listLinks.has(row.link)).map(refOf).filter((r): r is string => r !== null))];
  const { data: linked } = refs.length
    ? await supabase.from('orders').select('id, ref, status').in('ref', refs)
    : { data: [] as { id: string; ref: string; status: string }[] };
  const orderByRef = new Map((linked ?? []).map((o) => [o.ref, o]));
  const linkOf = (row: { link: string | null; params: unknown }): string | null => {
    if (!row.link || !listLinks.has(row.link)) return row.link;
    const ref = refOf(row);
    const order = ref ? orderByRef.get(ref) : undefined;
    if (!order) return row.link;
    if (row.link === '/shipper/orders') {
      return order.status === 'DONE' ? `/shipper/done#done-${order.id}` : `/shipper/orders#order-${order.id}`;
    }
    if (order.status === 'DONE') return `/carrier/done#done-${order.id}`;
    if (order.status === 'AWAIT_DRIVER' || order.status === 'IN_PROGRESS') return `/carrier/desk#trip-${order.id}`;
    if (order.status === 'OPEN' || order.status === 'REQUESTED') return `/carrier/desk#desk-${order.id}`;
    return row.link;
  };
  const unread = list.filter((row) => row.read_at === null).length;
  const back = viewer.status === 'ready' ? cabinetPath(locale, viewer.role) : noAccessPath(locale);

  /*
   * Текст события собирается здесь, а не хранится в базе.
   *
   * В строке лежит код и подстановки — слово подбирает язык читающего
   * (и заголовок, и тело). Свободные сообщения оператора кода не имеют и
   * показываются как есть: их писал человек, и переводить их некому.
   */
  const text = (row: NotificationRow) => notificationText(row, i18n);

  const ready = viewer.status === 'ready';
  const content = (
    <main className="cab-page cab-page--narrow">
      {/* Без роли каркаса нет — остаётся возврат и язык. */}
      {!ready && (
        <nav className="mb-6 flex items-center justify-between gap-4">
          <Link href={back} className="text-[13px] text-ink-muted hover:text-ink">
            ← {t.brand.operator}
          </Link>
          <LocaleSwitch current={locale} />
        </nav>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{t.notify.title}</h1>

        {unread > 0 && (
          <form action={markAllReadAction}>
            <input type="hidden" name="locale" value={locale} />
            <Button type="submit" size="sm">
              {t.notify.markAllRead}
            </Button>
          </form>
        )}
      </div>

      {list.length === 0 ? (
        <EmptyState className="mt-6" title={t.notify.empty} description={t.notify.emptyHint} />
      ) : (
        <ul className="mt-6 flex flex-col gap-2.5">
          {list.map((row) => {
            const { title, body } = text(row);
            const link = linkOf(row);
            return (
            <li key={row.id}>
              {/* Непрочитанное отличается полосой, а не цветом текста: цвет уже занят статусами. */}
              <Card stripe={row.read_at === null ? 'info' : 'neutral'}>
                <CardBody className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="text-[14px] font-semibold">{title}</span>
                    <Mono className="text-xs text-ink-faint">{f.dateTime(row.created_at)}</Mono>
                  </div>

                  {body && (
                    <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink-muted">{body}</p>
                  )}

                  {/*
                    * Отчёт открывается соседней вкладкой: это файл, и уводить
                    * ради него с сайта незачем — человек читает уведомления
                    * дальше, а не возвращается кнопкой «назад». Остальные
                    * ссылки ведут внутрь кабинета и вкладку не плодят.
                    */}
                  {link && (
                    <Link
                      href={`/${locale}${link}`}
                      target={link.startsWith(`/${REPORTS_SEGMENT}/`) ? '_blank' : undefined}
                      rel={link.startsWith(`/${REPORTS_SEGMENT}/`) ? 'noopener' : undefined}
                      className="self-start text-[13px] font-semibold text-accent hover:underline"
                    >
                      {t.notify.open} →
                    </Link>
                  )}
                </CardBody>
              </Card>
            </li>
            );
          })}
        </ul>
      )}
    </main>
  );

  return ready ? (
    <CabinetShell locale={locale} role={viewer.role} company={viewer.company}>
      {content}
    </CabinetShell>
  ) : (
    content
  );
}
