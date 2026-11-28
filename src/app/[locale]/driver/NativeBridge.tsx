'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { nativePushSubscribeAction } from '@/lib/driverApp/actions';
import {
  ensureAndroidChannel,
  FirebaseMessaging,
  nativePlatform,
  rememberNativeToken,
  rememberedNativeToken,
} from '@/lib/driverApp/native';
import { useI18n } from '@/lib/i18n/provider';

/**
 * Связь с оболочкой приложения из магазинов. В браузере ничего не делает.
 *
 * — Нажатие на уведомление открывает его адрес (задание или входящие).
 * — FCM сменил токен телефона — новый сохраняется на сервере, если
 *   водитель уже включал уведомления (иначе push перестали бы приходить
 *   молча).
 * — Канал уведомлений Android создаётся сразу, до первого push.
 */
export function NativeBridge() {
  const router = useRouter();
  const { t, locale } = useI18n();

  useEffect(() => {
    const platform = nativePlatform();
    if (!platform) return;

    void ensureAndroidChannel(t.driverApp.pushTitle);

    const handles = [
      FirebaseMessaging.addListener('notificationActionPerformed', ({ notification }) => {
        const url = notification?.data?.url;
        /* Только свой адрес: путь внутри сайта, не чужая ссылка. */
        if (typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')) router.push(url);
      }),
      FirebaseMessaging.addListener('tokenReceived', ({ token }) => {
        const previous = rememberedNativeToken();
        if (!previous || previous === token) return;
        const form = new FormData();
        form.set('token', token);
        form.set('platform', platform);
        form.set('locale', locale);
        void nativePushSubscribeAction(form).then(({ ok }) => ok && rememberNativeToken(token));
      }),
    ];

    return () => {
      for (const handle of handles) void handle.then((h) => h.remove());
    };
  }, [router, locale, t.driverApp.pushTitle]);

  return null;
}
