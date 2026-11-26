'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth/viewer';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

/**
 * «Merkitse täsmäytetyksi» / «Peru merkintä» (26.11.2026): кто и когда
 * отметил месяц сверенным — public.admin_set_reconciled (с audit_log).
 * После отметки напоминания 12., 19. и 26. не уходят.
 */
export async function setReconciledAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') throw new Error('forbidden');

  const month = String(formData.get('month') ?? '');
  if (!/^\d{4}-\d{2}-01$/.test(month)) redirect(`/${locale}/admin/reconciliation`);
  const done = String(formData.get('done') ?? '') === 'true';

  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_set_reconciled', {
    p_month: month,
    p_done: done,
    p_note: String(formData.get('note') ?? '').trim() || undefined,
  });
  const back = `/${locale}/admin/reconciliation?month=${month.slice(0, 7)}`;
  if (error) {
    console.error('Täsmäytysmerkintä ei tallentunut:', error.code, error.message);
    redirect(`${back}&error=generic`);
  }

  revalidatePath(`/${locale}/admin/reconciliation`);
  revalidatePath(`/${locale}/admin`);
  redirect(back);
}
