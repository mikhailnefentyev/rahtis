import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDriver } from '@/lib/driverApp/session';
import { getDriverI18n } from '@/lib/driverApp/i18n';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { ExpenseScreen, type ExpenseState } from './ExpenseScreen';

/**
 * Kulut — расходы водителя: стоянка, дорога, паром, мойка, штраф.
 * Состояние отдаёт база (driver_expense_state): машина водителя и
 * тридцать последних расходов. Машина не обязательна: стоянку платит и
 * водитель без закреплённой машины.
 */
export default async function DriverExpense({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [driver, { t }] = await Promise.all([getDriver(), getDriverI18n(locale)]);
  if (!driver) return null;

  const supabase = await createClient();
  const { data } = await supabase.rpc('driver_expense_state');
  const state = data as unknown as ExpenseState | null;

  return (
    <main className="flex flex-col gap-4 pb-6">
      <Link href={`/${locale}/driver`} className="flex h-12 items-center text-[16px] font-semibold text-accent">
        ← {t.driverApp.back}
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{t.driverApp.expense.title}</h1>
      {state ? <ExpenseScreen state={state} /> : <p className="text-[15px] text-ink-muted">{t.driverApp.failed}</p>}
    </main>
  );
}
