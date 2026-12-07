'use client';

import { nativePushUnsubscribeAction, pushUnsubscribeAction } from '@/lib/driverApp/actions';
import { FirebaseMessaging, isNativeApp, rememberNativeToken, rememberedNativeToken } from '@/lib/driverApp/native';
import { clearEvents } from '@/lib/driverApp/outbox';
import { clearDriverData } from '@/lib/driverApp/query';

/**
 * Чистка телефона перед выходом или удалением аккаунта.
 *
 * Следующий, кто войдёт на этом телефоне, не должен ни отправить чужие
 * отметки, ни увидеть чужие задания из кэша, ни получать чужие push.
 * Подписка снимается на сервере, пока вход ещё есть, и на телефоне в
 * любом случае. Всё здесь — забота, а не условие выхода: сбой не мешает.
 */
export async function cleanupDevice() {
  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager?.getSubscription();
      if (subscription) {
        const body = new FormData();
        body.set('endpoint', subscription.endpoint);
        /* Нет сети — сервер узнает сам: служба push ответит, что подписки больше нет, и строка удалится. */
        await pushUnsubscribeAction(body).catch(() => {});
        await subscription.unsubscribe();
      }
    }
  } catch {
    /* см. выше */
  }

  /* Приложение из магазинов: токен FCM снимается на сервере и гасится на телефоне. */
  if (isNativeApp()) {
    try {
      const token = rememberedNativeToken();
      if (token) {
        const body = new FormData();
        body.set('token', token);
        await nativePushUnsubscribeAction(body).catch(() => {});
      }
      await FirebaseMessaging.deleteToken().catch(() => {});
    } finally {
      rememberNativeToken(null);
    }
  }

  try {
    await clearEvents();
    /* Данные вкладок в телефоне (query.tsx): рейсы, сообщения, заработок. */
    await clearDriverData();
    if ('caches' in window) {
      for (const key of await caches.keys()) await caches.delete(key);
    }
  } catch {
    /* см. выше */
  }
}
