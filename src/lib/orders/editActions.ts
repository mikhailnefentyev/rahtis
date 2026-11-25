'use server';

import { getViewer } from '@/lib/auth/viewer';
import { isValidContainerNumber } from '@/lib/containerNumber';
import { getDictionary, isLocale, defaultLocale, type Locale } from '@/lib/i18n';
import { parseMoneyCents } from '@/lib/money/amount';
import { revalidateOrder } from '@/lib/orders/revalidate';
import { createClient } from '@/lib/supabase/server';
import { buildDetailsPatch } from './orderEdit';

/**
 * Правка полей заказа до выбора перевозчика (25.11.2026).
 *
 * Черновик и заказ на столе: свой номер, единица, метры, цена,
 * примечание. Права, статус и журнал — в базе (public.shipper_edit_order,
 * миграция 20261206220000_shipper_order_edit); здесь — разбор формы теми
 * же правилами, что при публикации, и понятный текст отказа.
 */

export type EditDetailsState = { error: string | null; saved: boolean };

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

export async function editOrderDetailsAction(
  _previous: EditDetailsState,
  formData: FormData,
): Promise<EditDetailsState> {
  const locale = toLocale(formData.get('locale'));
  const t = await getDictionary(locale);

  const viewer = await getViewer();
  if (viewer.status !== 'ready' || viewer.role !== 'SHIPPER') {
    return { error: t.error.forbidden, saved: false };
  }

  /* Поле, которого форма не показывала, в FormData отсутствует — и в патч не идёт. */
  const read = (key: string): string | null => (formData.has(key) ? String(formData.get(key) ?? '') : null);
  const built = buildDetailsPatch(read, parseMoneyCents);
  if ('error' in built) {
    return {
      error: built.error === 'plate' ? t.orderEdit.invalid : t.validation.positiveNumber,
      saved: false,
    };
  }

  /* Контрольная цифра ISO 6346 — как при публикации: опечатка — это чужой контейнер. */
  const plate = built.patch.trailer_plate;
  if (String(formData.get('unit_kind')) === 'CONTAINER' && typeof plate === 'string' && plate && !isValidContainerNumber(plate)) {
    return { error: t.orderForm.containerNumberInvalid, saved: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('shipper_edit_order', {
    p_order_id: String(formData.get('order_id') ?? ''),
    p_patch: built.patch,
  });

  if (error) {
    /* Текст базы — по-русски, для разработчика; на экран идёт словарь. */
    console.warn('[orders] правка заказа отклонена:', error.code, error.message);
    if (error.code === '42501') return { error: t.amend.notYours, saved: false };
    if (error.code === '55000') return { error: t.orderEdit.locked, saved: false };
    if (error.code === '22023' || error.code === '23514') return { error: t.orderEdit.invalid, saved: false };
    return { error: t.amend.failed, saved: false };
  }

  revalidateOrder(locale);
  return { error: null, saved: true };
}
