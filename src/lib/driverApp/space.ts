import 'server-only';

import { cache } from 'react';
import { sharesSpace } from '@/lib/orders/haul';
import { createClient } from '@/lib/supabase/server';
import type { DriverTask } from './tasks';

/**
 * Свободное место в кузове со слов водителя (24.11.2026): что нужно листу
 * «Paljonko tilaa jäi?» — вместимость машины рейса в EUR-паллетоместах
 * (верх счётчика и кнопка «Tyhjä») и последнее сообщение водителя.
 */
export type DriverSpaceContext = {
  orderId: string;
  /** null — вместимость машины неизвестна: счётчик до запасного предела, «Tyhjä» нет. */
  capacityPallets: number | null;
  last: { freePallets: number; sealed: boolean; stackable: boolean; reportedAt: string; hasPhoto: boolean } | null;
};

/** Лист нужен только идущему рейсу экспресса, где кузов можно делить. */
export function spaceTask(task: Pick<DriverTask, 'status' | 'haul_kind'>): boolean {
  return task.status === 'IN_PROGRESS' && sharesSpace(task.haul_kind);
}

type Raw = {
  capacity_pallets: number | null;
  last: { free_pallets: number; sealed: boolean; stackable: boolean; reported_at: string; has_photo: boolean } | null;
} | null;

/* Функции ещё нет (миграция не применена) или рейс не его — листа нет. */
export const getSpaceContext = cache(async (orderId: string): Promise<DriverSpaceContext | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('driver_space_context', { p_order_id: orderId });
  if (error || !data) return null;
  const raw = data as unknown as Raw;
  if (!raw) return null;
  return {
    orderId,
    capacityPallets: raw.capacity_pallets ?? null,
    last: raw.last
      ? {
          freePallets: raw.last.free_pallets,
          sealed: raw.last.sealed,
          stackable: raw.last.stackable,
          reportedAt: raw.last.reported_at,
          hasPhoto: raw.last.has_photo,
        }
      : null,
  };
});
