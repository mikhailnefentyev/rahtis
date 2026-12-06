'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth/guard';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

/*
 * Аварии и «чуть не случилось» от водителей (driver_incidents). Не путать с
 * src/lib/incidents — там журнал сбоев платформы для оператора.
 */

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

/**
 * Отметить отчёт разобранным (или вернуть в работу). Права — в базе:
 * carrier_incident_handle меняет только отчёт своей компании.
 */
export async function handleRoadIncidentAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'CARRIER');
  const id = String(formData.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;

  const supabase = await createClient();
  await supabase.rpc('carrier_incident_handle', {
    p_id: id,
    p_done: formData.get('done') === '1',
    p_note: String(formData.get('note') ?? '').slice(0, 1000) || undefined,
  });
  revalidatePath(`/${locale}/carrier/incidents`);
}
