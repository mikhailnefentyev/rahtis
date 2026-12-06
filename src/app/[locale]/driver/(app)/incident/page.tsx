import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDriver } from '@/lib/driverApp/session';
import { getDriverI18n } from '@/lib/driverApp/i18n';
import { getDriverTasks } from '@/lib/driverApp/tasks';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { IncidentScreen, type IncidentEntry } from './IncidentScreen';

/**
 * Авария или «чуть не случилось». Рейс подставляется сам — идущий первым:
 * перевозчику важно сразу видеть, чей груз задет.
 */
export default async function DriverIncident({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [driver, { t }] = await Promise.all([getDriver(), getDriverI18n(locale)]);
  if (!driver) return null;

  const supabase = await createClient();
  const [{ data }, tasks] = await Promise.all([supabase.rpc('driver_incident_list'), getDriverTasks()]);
  const entries = (data ?? []) as unknown as IncidentEntry[];
  const jobs = tasks
    .filter((task) => !task.closed_at && task.status !== 'AWAIT_DRIVER')
    .sort((a, b) => Number(b.status === 'IN_PROGRESS') - Number(a.status === 'IN_PROGRESS'))
    .map((task) => ({ id: task.id, ref: task.ref }));

  return (
    <main className="flex flex-col gap-4 pb-6">
      <Link href={`/${locale}/driver`} className="flex h-12 items-center text-[16px] font-semibold text-accent">
        ← {t.driverApp.back}
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{t.driverApp.incident.title}</h1>
      <IncidentScreen entries={entries} jobs={jobs} />
    </main>
  );
}
