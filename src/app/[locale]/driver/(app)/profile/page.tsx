import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LanguagePicker } from './LanguagePicker';
import { getDriver } from '@/lib/driverApp/session';
import { isLocale } from '@/lib/i18n';
import { getDriverI18n } from '@/lib/driverApp/i18n';
import { createClient } from '@/lib/supabase/server';
import { todayInHelsinki } from '@/lib/dates';
import { DriverCertificates } from '@/components/domain/DriverCertificates';
import { PushSetup } from '../PushSetup';
import { SignOut } from './SignOut';
import { DeleteAccount } from './DeleteAccount';
import { WebOnly } from '../../WebOnly';

/**
 * Профиль водителя: кто он, чей, на какой машине, язык, установка и выход.
 *
 * Имя, телефон и машину ведёт перевозчик: водитель видит, что о нём
 * записано, — и знает, к кому идти, если это неверно. Сам водитель
 * правит только сроки своих удостоверений и карт.
 */
export default async function DriverProfile({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [driver, { t }, supabase] = await Promise.all([getDriver(), getDriverI18n(locale), createClient()]);
  if (!driver) return null;

  const { data: certificates } = await supabase
    .from('driver_certificates')
    .select('id, type, issued_at, expires_at')
    .eq('driver_id', driver.id)
    .order('expires_at');

  const rows: Array<[string, string]> = [
    [t.driverApp.phone, driver.phone],
    [t.driverApp.company, driver.company_name],
    [t.driverApp.vehicle, driver.plate ?? t.driverApp.noVehicle],
  ];

  return (
    <main className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{driver.full_name}</h1>
      </header>

      <dl className="divide-y divide-line rounded-card border border-line bg-surface">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3 px-4 py-3.5">
            <dt className="text-[15px] text-ink-muted">{label}</dt>
            <dd className="text-[16px] font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface px-4 py-3.5">
        <span className="text-[15px] text-ink-muted">{t.driverApp.language}</span>
        <LanguagePicker current={driver.app_language} />
      </section>

      <section className="rounded-card border border-line bg-surface px-4 py-3.5">
        <h2 className="text-[16px] font-semibold">{t.certificates.title}</h2>
        <p className="mt-1 mb-2 text-[14px] text-ink-muted">{t.certificates.hint}</p>
        <DriverCertificates driverId={driver.id} rows={certificates ?? []} today={todayInHelsinki()} variant="app" />
      </section>

      <Link
        href={`/${locale}/driver/training`}
        className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface px-4 py-3.5"
      >
        <span className="text-[16px] font-semibold">{t.training.title}</span>
        <span aria-hidden className="text-xl text-accent">
          ›
        </span>
      </Link>

      <PushSetup />

      {/*
        * Установка на экран «Домой» — часть первого входа, а не совет в
        * подвале: на iPhone без неё не будет push-уведомлений.
        */}
      <WebOnly>
        <section className="rounded-card border border-line bg-surface px-4 py-3.5">
          <p className="text-[16px] font-semibold">{t.driverApp.install}</p>
          <p className="mt-1 text-[15px] text-ink-muted">{t.driverApp.installIos}</p>
          <p className="text-[15px] text-ink-muted">{t.driverApp.installAndroid}</p>
        </section>
      </WebOnly>

      <Link href={`/${locale}/tietosuoja`} className="px-1 text-[15px] text-accent underline">
        {t.driverApp.privacy}
      </Link>

      <SignOut />

      <DeleteAccount />
    </main>
  );
}
