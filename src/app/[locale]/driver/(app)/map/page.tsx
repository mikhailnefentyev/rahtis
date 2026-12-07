import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n';

/**
 * Kartta — точки для водителя. Экран рисуется в телефоне (MapScreen через
 * DriverTabs, 07.12.2026): карта создаётся один раз и не ждёт сервера.
 * Адрес остаётся — на него ведут уведомления о предложенных местах.
 */
export default async function DriverMap({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return null;
}