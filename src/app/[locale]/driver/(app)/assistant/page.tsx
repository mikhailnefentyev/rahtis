import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDriver } from '@/lib/driverApp/session';
import { getDriverI18n } from '@/lib/driverApp/i18n';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { AssistantScreen, type AssistantState } from './AssistantScreen';

/** Ассистент водителя (06.12.2026, этап 6): его тред, 30 вопросов в день. */
export default async function DriverAssistant({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [driver, { t }] = await Promise.all([getDriver(), getDriverI18n(locale)]);
  if (!driver) return null;

  const supabase = await createClient();
  const { data } = await supabase.rpc('driver_assistant_state');
  const initial = (data ?? { conversation_id: null, pending: false, left: 30, messages: [] }) as unknown as AssistantState;

  return (
    <main className="flex flex-col gap-4 pb-6">
      <Link href={`/${locale}/driver`} className="flex h-12 items-center text-[16px] font-semibold text-accent">
        ← {t.driverApp.back}
      </Link>
      <h1 className="text-[28px] leading-tight font-bold tracking-tight">{t.driverApp.assistant.title}</h1>
      <AssistantScreen initial={initial} />
    </main>
  );
}
