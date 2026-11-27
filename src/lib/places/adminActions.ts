'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth/guard';
import { flashFailure } from '@/lib/forms/flash';
import { isLocale, type Locale, defaultLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

/**
 * Решения оператора по предложениям водителей (/admin/places).
 *
 * Права решает база: admin_place_suggestion_* проверяют app.is_admin().
 * Публикация создаёт или правит точку driver_places с source = 'DRIVER',
 * водитель получает уведомление в приложении.
 */

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

const str = (form: FormData, key: string) => String(form.get(key) ?? '').trim();

export async function publishSuggestionAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_place_suggestion_publish', {
    p_id: str(formData, 'id'),
    p_name: str(formData, 'name') || undefined,
    p_country: str(formData, 'country') || undefined,
  });
  if (error) await flashFailure(locale, error);
  revalidatePath(`/${locale}/admin/places`);
}

/** Отметить выбранные чекбоксами и опубликовать с названием и страной по умолчанию. */
export async function publishSelectedAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const supabase = await createClient();
  const ids = formData.getAll('ids').map(String).filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 200);
  for (const id of ids) {
    const { error } = await supabase.rpc('admin_place_suggestion_publish', { p_id: id });
    if (error) {
      await flashFailure(locale, error);
      break;
    }
  }
  revalidatePath(`/${locale}/admin/places`);
}

export async function decideSuggestionAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const status = str(formData, 'status') === 'DUPLICATE' ? 'DUPLICATE' : 'REJECTED';
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_place_suggestion_decide', {
    p_id: str(formData, 'id'),
    p_status: status,
    p_note: str(formData, 'note') || undefined,
    p_duplicate_of: str(formData, 'duplicate_of') || undefined,
  });
  if (error) await flashFailure(locale, error);
  revalidatePath(`/${locale}/admin/places`);
}
