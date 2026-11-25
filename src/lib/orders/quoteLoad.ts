import 'server-only';

/**
 * Заказы стола, у которых цену запрашивают (QUOTE, 25.11.2026).
 *
 * Служебным ключом — как perKmByOrder: страница уже отобрала видимые
 * перевозчику заказы (desk_orders, backhaul_suggestions), а режим цены
 * эти функции не отдают. Ошибка — пустое множество: стол покажет заказ
 * без пометки, а отклик без цены база всё равно не примет.
 */
export async function quoteOrderIds(orderIds: readonly string[]): Promise<Set<string>> {
  const ids = [...new Set(orderIds.filter(Boolean))];
  if (ids.length === 0) return new Set();
  try {
    const { createAdminClient } = await import('@/lib/supabase/admin');
    const { data } = await createAdminClient()
      .from('orders')
      .select('id')
      .in('id', ids)
      .eq('pricing_mode', 'QUOTE');
    return new Set((data ?? []).map((o) => o.id));
  } catch {
    return new Set();
  }
}
