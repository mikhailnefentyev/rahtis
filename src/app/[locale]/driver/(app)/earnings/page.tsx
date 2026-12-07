import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n';

/**
 * Ansiot — заработок водителя. Экран рисуется в телефоне (EarningsScreen
 * через DriverTabs, 07.12.2026): нажатие на вкладку и смена месяца не ждут
 * сервера. Адрес (и ?month=) остаётся для ссылок.
 */
export default async function DriverEarnings({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return null;
}