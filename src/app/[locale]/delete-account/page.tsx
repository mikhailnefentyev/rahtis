import type { Metadata } from 'next';
import { DeleteAccountPage } from '@/components/domain/DeleteAccountPage';
import { getI18n, isLocale } from '@/lib/i18n';

/* Удаление аккаунта RAHTIS Driver без приложения — для Google Play и App Store (07.12.2026). */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t.driverApp.deletePage.title, description: t.driverApp.deletePage.intro };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <DeleteAccountPage locale={locale} />;
}
