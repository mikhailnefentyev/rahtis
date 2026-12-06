'use client';

import { useEffect } from 'react';
import { endNextStop, showNextStop, type NextStopPayload } from '@/lib/driverApp/nextStop';

/**
 * Передаёт телефону следующую точку идущего рейса (этап 7). Рисовать
 * нечего: карточку на экране блокировки рисует сама система. Нет рейса в
 * пути — карточка убирается.
 */
export function NextStopNative({ payload }: { payload: NextStopPayload | null }) {
  const key = payload ? JSON.stringify(payload) : '';
  useEffect(() => {
    if (key) void showNextStop(JSON.parse(key) as NextStopPayload);
    else void endNextStop();
  }, [key]);
  return null;
}
