'use client';

import { useQuery } from '@tanstack/react-query';
import type { DriverHomeData } from '@/app/api/driver/home/route';
import { driverFetch, driverKeys } from '@/lib/driverApp/query';
import { useI18n } from '@/lib/i18n/provider';

/**
 * Данные вкладки «Рейсы» (07.12.2026): задания, объекты, осмотр, «требует
 * действия». Один запрос на экран и на карточку следующей точки для
 * экрана блокировки (NextStopSync) — сервер не собирает их дважды.
 */
export function useHomeData(): DriverHomeData | undefined {
  const { locale } = useI18n();
  return useQuery({
    queryKey: driverKeys.home,
    queryFn: () => driverFetch<DriverHomeData>(`/api/driver/home?locale=${locale}`),
  }).data;
}