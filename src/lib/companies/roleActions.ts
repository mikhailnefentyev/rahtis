'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cabinetPath } from '@/lib/auth/paths';
import { getViewer } from '@/lib/auth/viewer';
import { explainAdmin, withAdminError } from '@/lib/admin/errors';
import { requireRole } from '@/lib/auth/guard';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import type { WorkRole } from './roles';

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

function toRole(value: FormDataEntryValue | null): WorkRole | null {
  const raw = String(value ?? '');
  return raw === 'CARRIER' || raw === 'SHIPPER' ? raw : null;
}

/**
 * Переключатель роли в шапке (25.11.2026). Решает база: set_active_role
 * примет только роль, которую компания имеет; подменённое значение формы
 * вернёт отказ, и пользователь останется в своём кабинете.
 */
export async function switchRoleAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const role = toRole(formData.get('role'));
  const viewer = await getViewer();

  if (viewer.status !== 'ready' || !role || !viewer.roles.includes(role)) {
    redirect(viewer.status === 'ready' ? cabinetPath(locale, viewer.role) : `/${locale}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('set_active_role', { p_role: role });
  if (error) {
    console.error('Роль не переключилась:', error.code);
    redirect(cabinetPath(locale, viewer.role));
  }

  revalidatePath(`/${locale}`, 'layout');
  redirect(cabinetPath(locale, role));
}

/** Оператор включает или снимает вторую роль компании — с заметкой. */
export async function setCompanyRoleAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');

  const companyId = String(formData.get('company_id') ?? '');
  const role = toRole(formData.get('role'));
  const back = `/${locale}/admin/company/${companyId}`;
  if (!role) redirect(withAdminError(back, 'generic'));

  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_set_company_role', {
    p_company_id: companyId,
    p_role: role,
    p_enabled: formData.get('enabled') === 'true',
    p_note: String(formData.get('note') ?? ''),
  });

  revalidatePath(back);
  if (error) {
    console.error('Вторая роль не изменилась:', error.code);
    redirect(withAdminError(back, error.code === '22023' ? 'dualRoleNote' : explainAdmin(error)));
  }
}

/**
 * Оператор разрешает опубликовать один заказ компании вопреки правилу
 * перепродажи (номер RS-…, заметка обязательна). Заказ ищется только среди
 * заказов этой компании.
 */
export async function allowOrderResaleAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');

  const companyId = String(formData.get('company_id') ?? '');
  const ref = String(formData.get('ref') ?? '').trim().toUpperCase();
  const back = `/${locale}/admin/company/${companyId}`;

  const supabase = await createClient();
  const { data: order } = await supabase
    .from('orders')
    .select('id')
    .eq('shipper_company_id', companyId)
    .eq('ref', ref)
    .maybeSingle();
  if (!order) redirect(withAdminError(back, 'generic'));

  const { error } = await supabase.rpc('admin_allow_order_resale', {
    p_order_id: order.id,
    p_note: String(formData.get('note') ?? ''),
  });

  revalidatePath(back);
  if (error) {
    console.error('Перевыставление не разрешено:', error.code);
    redirect(withAdminError(back, error.code === '22023' ? 'dualRoleNote' : explainAdmin(error)));
  }
}
