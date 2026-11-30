import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

/** Виды записи журнала, каналы и результаты — как в ограничениях partner_activities. */
export const ACTIVITY_KINDS = ['OFFER', 'MEETING', 'DEMO', 'FOLLOW_UP', 'OTHER'] as const;
export const ACTIVITY_CHANNELS = ['IN_PERSON', 'PHONE', 'EMAIL', 'ONLINE', 'EVENT', 'OTHER'] as const;
export const ACTIVITY_OUTCOMES = ['PLANNED', 'INTERESTED', 'THINKING', 'NO_ANSWER', 'NOT_INTERESTED', 'REGISTERED'] as const;

export type ActivityKind = (typeof ACTIVITY_KINDS)[number];
export type Activity = Database['public']['Tables']['partner_activities']['Row'];

export type KpiKey = 'offers' | 'meetings' | 'companies' | 'vehicles';
export const KPI_KEYS: KpiKey[] = ['offers', 'meetings', 'companies', 'vehicles'];

export type MonthKpi = { month: string } & Record<KpiKey, number>;
export type PartnerWork = {
  targets: Record<KpiKey, number | null>;
  months: MonthKpi[];
  activities: Activity[];
};

/**
 * Журнал и выполнение плана партнёра (30.11.2026). partnerId пуст — свой
 * партнёр (кабинет), иначе — оператор смотрит любого. Права решает база.
 */
export async function loadPartnerWork(
  supabase: SupabaseClient<Database>,
  partnerId: string | null,
  months = 6,
): Promise<PartnerWork | null> {
  const args = partnerId ? { p_partner_id: partnerId } : {};
  const [kpis, activities] = await Promise.all([
    supabase.rpc('partner_month_kpis', { ...args, p_months: months }),
    supabase.rpc('partner_activities_list', args),
  ]);
  if (kpis.error || activities.error || !kpis.data) return null;
  const data = kpis.data as unknown as { targets: Record<KpiKey, number | null>; months: MonthKpi[] };
  return { targets: data.targets, months: data.months ?? [], activities: activities.data ?? [] };
}
