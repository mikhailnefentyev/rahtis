import 'server-only';

import webpush from 'web-push';
import { createI18n, locales } from '@/lib/i18n';
import { DRIVER_LOCALES, driverDictionary } from '@/lib/i18n/driver';
import { eventValues, firstKnown, routeLocale } from './notice';
import { createAdminClient } from '@/lib/supabase/admin';
import { fcmConfigured, sendFcm } from './fcm';

/**
 * Отправка push-уведомления водителю.
 *
 * Зовёт маршрут /api/push/driver по сигналу из базы (триггер
 * driver_notifications_push). Текст собирается здесь, на языке, в котором
 * водитель пользуется приложением: в базе лежат только код события и
 * подстановки — так же, как у уведомлений кабинета.
 *
 * Подписка, которую служба push объявила мёртвой (404/410 — приложение
 * удалено, разрешение снято), удаляется: слать в неё незачем.
 */

let configured: boolean | null = null;

/* Веб-push: ключи VAPID. */
function configure(): boolean {
  if (configured !== null) return configured;

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject = process.env.VAPID_SUBJECT?.trim() || 'mailto:admin@rahtis.eu';

  configured = Boolean(publicKey && privateKey);
  if (configured) webpush.setVapidDetails(subject, publicKey!, privateKey!);
  return configured;
}

export type PushResult = { sent: number; removed: number; skipped?: string };

export async function sendDriverPush(notificationId: number): Promise<PushResult> {
  const web = configure();
  const native = fcmConfigured();
  if (!web && !native) return { sent: 0, removed: 0, skipped: 'VAPID keys and FCM_SERVICE_ACCOUNT are not set' };

  const admin = createAdminClient();

  const { data: note } = await admin
    .from('driver_notifications')
    .select('id, driver_id, code, params, order_id')
    .eq('id', notificationId)
    .maybeSingle();
  if (!note) return { sent: 0, removed: 0, skipped: 'notification not found' };

  /*
   * Водитель в архиве (уволен, ушёл) push не получает (аудит 08.12.2026,
   * D2): его подписки — телефон, которого у компании больше нет. База
   * стирает их при архиве; здесь — вторая проверка на случай гонки.
   */
  const { data: driver } = await admin
    .from('drivers')
    .select('app_language, status')
    .eq('id', note.driver_id)
    .maybeSingle();
  if (!driver || driver.status !== 'ACTIVE') return { sent: 0, removed: 0, skipped: 'driver is not active' };

  const [{ data: subscriptions }, { data: tokens }] = await Promise.all([
    web
      ? admin.from('driver_push_subscriptions').select('id, endpoint, p256dh, auth, locale').eq('driver_id', note.driver_id)
      : Promise.resolve({ data: [] }),
    /* Приложение из App Store и Google Play (миграция 20261209100000). */
    native
      ? admin.from('driver_native_push_tokens').select('id, token, locale').eq('driver_id', note.driver_id)
      : Promise.resolve({ data: [] }),
  ]);

  /*
   * Язык текста — выбор водителя в профиле (app_language), а не адрес
   * страницы, с которой он подписался: норвежец и датчанин подписываются
   * с /fi или /en, а читают на своём (аудит 21.11.2026).
   *
   * 22.11.2026: выбор в профиле пуст — приложение идёт по языку телефона,
   * и он записан в подписке (раньше там были только fi и en, и такой
   * водитель получал push по-фински). Адрес по нажатию строится с языком
   * сайта: норвежского и датского среди маршрутов нет — им /en.
   */

  let sent = 0;
  let removed = 0;

  /* Текст и адрес по нажатию — на языке водителя (см. выше), одинаковые для обоих каналов. */
  async function messageFor(subscriptionLocale: string) {
    const own = firstKnown([driver?.app_language, subscriptionLocale], DRIVER_LOCALES, 'fi');
    const site = routeLocale(own, locales, 'en');
    const { t, m, f } = createI18n(site, await driverDictionary(site, own));

    let body: string;
    try {
      /* Даты в подстановках лежат как YYYY-MM-DD — в тексте они датой на языке водителя. */
      body = m(
        `driverEvent.${note!.code}` as Parameters<typeof m>[0],
        eventValues(note!.params, (day) => f.date(`${day}T12:00:00Z`)),
      );
    } catch {
      body = note!.code;
    }

    return {
      title: t.driverApp.title,
      body,
      url: note!.order_id ? `/${site}/driver/task/${note!.order_id}` : `/${site}/driver/inbox`,
      tag: note!.order_id ?? `note-${note!.id}`,
    };
  }

  for (const row of tokens ?? []) {
    const result = await sendFcm(row.token, await messageFor(row.locale));
    if (result === 'sent') {
      sent += 1;
      await admin.from('driver_native_push_tokens').update({ last_sent_at: new Date().toISOString() }).eq('id', row.id);
    } else if (result === 'gone') {
      await admin.from('driver_native_push_tokens').delete().eq('id', row.id);
      removed += 1;
    }
  }

  for (const sub of subscriptions ?? []) {
    const payload = JSON.stringify(await messageFor(sub.locale));

    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        payload,
        { TTL: 60 * 60 * 24, urgency: 'high' },
      );
      sent += 1;
      await admin
        .from('driver_push_subscriptions')
        .update({ last_sent_at: new Date().toISOString() })
        .eq('id', sub.id);
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) {
        await admin.from('driver_push_subscriptions').delete().eq('id', sub.id);
        removed += 1;
      } else {
        console.error('push не ушёл:', status, error instanceof Error ? error.message : error);
      }
    }
  }

  return { sent, removed };
}
