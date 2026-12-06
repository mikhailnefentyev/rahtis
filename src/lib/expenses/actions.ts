'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth/guard';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

/**
 * Отметить расход водителя возмещённым (или снять отметку). Права —
 * в базе: carrier_expense_reimburse меняет только расход своей компании,
 * который водитель оплатил сам.
 */
export async function reimburseExpenseAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'CARRIER');
  const id = String(formData.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;

  const supabase = await createClient();
  await supabase.rpc('carrier_expense_reimburse', { p_id: id, p_done: formData.get('done') === '1' });
  revalidatePath(`/${locale}/carrier/expenses`);
}
