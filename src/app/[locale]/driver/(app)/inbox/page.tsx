import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n';

/**
 * Входящие водителя. Экран рисуется в телефоне (InboxScreen через
 * DriverTabs, 07.12.2026): нажатие на вкладку не ждёт сервера. Адрес
 * остаётся — на него ведут push «Новое сообщение» и ссылки.
 */
export default async function DriverInbox({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return null;
}
