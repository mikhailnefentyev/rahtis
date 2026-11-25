'use server';

import { companyHasRole } from '@/lib/companies/roles';
import { revalidatePath } from 'next/cache';
import { getViewer } from '@/lib/auth/viewer';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/server';

export type NewOrdersEmailState = { error: string | null; saved: boolean };

/**
 * Письма о новых заказах стола (25.11.2026): по умолчанию включены,
 * приходят сводкой не чаще раза в час. Уведомление в кабинете приходит
 * всегда. Меняет любой участник компании-перевозчика — это настройка
 * почты, а не денег; запись открыта колоночным грантом
 * (companies.notify_new_orders_email) и политикой своей компании.
 */
export async function saveNewOrdersEmailAction(
  _previous: NewOrdersEmailState,
  formData: FormData,
): Promise<NewOrdersEmailState> {
  const raw = String(formData.get('locale') ?? '');
  const locale: Locale = isLocale(raw) ? raw : defaultLocale;
  const t = await getDictionary(locale);
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || !viewer.company || !companyHasRole(viewer.company, 'CARRIER')) {
    return { error: t.forwarder.roleError, saved: false };
  }

  const enabled = formData.get('notify_new_orders_email') === '1';
  const supabase = await createClient();
  const { error } = await supabase
    .from('companies')
    .update({ notify_new_orders_email: enabled })
    .eq('id', viewer.company.id);
  if (error) return { error: t.forwarder.roleError, saved: false };

  revalidatePath(`/${locale}/account`);
  return { error: null, saved: true };
}
