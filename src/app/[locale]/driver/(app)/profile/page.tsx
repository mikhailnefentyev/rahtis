import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n';

/**
 * Профиль водителя. Экран рисуется в телефоне (ProfileScreen через
 * DriverTabs, 07.12.2026): нажатие на вкладку не ждёт сервера. Адрес
 * остаётся — на него ведут напоминания о сроках удостоверений.
 */
export default async function DriverProfile({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return null;
}