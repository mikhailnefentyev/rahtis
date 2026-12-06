import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LegalDocument } from '@/components/domain/LegalDocument';
import { driverLocaleOf, getDriverI18n } from '@/lib/driverApp/i18n';
import { isLocale } from '@/lib/i18n';

/**
 * Политика конфиденциальности внутри приложения водителя (07.12.2026).
 *
 * Раньше строка профиля вела на страницу сайта /tietosuoja: у той своя
 * шапка, «←» вела на главную сайта, а язык брался из адреса, а не из
 * выбора водителя (владелец: «перекинуло на сайт, слетел язык»). Здесь —
 * тот же текст в оболочке приложения: нижнее меню на месте, «←» в профиль.
 *
 * Текст документа есть на финском и английском (машинного перевода
 * договора нет): водителю на другом языке — английский с пометкой.
 */
export default async function DriverPrivacy({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [{ t }, driverLocale] = await Promise.all([getDriverI18n(locale), driverLocaleOf(locale)]);
  const docLocale = isLocale(driverLocale) ? driverLocale : 'en';

  return (
    <main className="flex flex-col gap-2 pb-6">
      <Link href={`/${locale}/driver/profile`} className="flex h-12 w-fit items-center text-[16px] font-semibold text-accent">
        ← {t.driverApp.nav.profile}
      </Link>
      <h1 className="text-[28px] leading-tight font-bold tracking-tight">{t.driverApp.privacy}</h1>
      <LegalDocument locale={docLocale} kind="PRIVACY" />
    </main>
  );
}
