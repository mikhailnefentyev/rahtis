'use client';

import { useEffect } from 'react';
import { FirebaseMessaging, isNativeApp } from '@/lib/driverApp/native';
import { useDriverRefresh } from '@/lib/driverApp/query';

/**
 * Push пришёл, пока приложение открыто, — данные вкладок обновляются сразу
 * (07.12.2026): новый рейс или сообщение видно, не дожидаясь, пока водитель
 * переключит экран.
 *
 * Приложение из магазинов узнаёт о push от плагина Firebase, браузер — от
 * service worker (сообщение 'rahtis-push', public/driver-sw.js).
 */
export function LiveUpdates() {
  const refresh = useDriverRefresh();

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'rahtis-push') refresh();
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, [refresh]);

  useEffect(() => {
    if (!isNativeApp()) return;
    let handle: { remove: () => Promise<void> } | null = null;
    let gone = false;
    FirebaseMessaging.addListener('notificationReceived', () => refresh())
      .then((h) => {
        if (gone) void h.remove();
        else handle = h;
      })
      .catch(() => {});
    return () => {
      gone = true;
      void handle?.remove();
    };
  }, [refresh]);

  return null;
}
