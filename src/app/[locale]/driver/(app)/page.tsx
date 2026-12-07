import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n';

/**
 * Главный экран водителя — «Рейсы». Рисуется в телефоне (HomeScreen через
 * DriverTabs, 07.12.2026): нажатие на вкладку не ждёт сервера. Адрес
 * остаётся — сюда ведут запуск приложения, push и «назад».
 */
export default async function DriverHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return null;
}