'use client';

import { useEffect, useState } from 'react';
import {
  nativePushSubscribeAction,
  nativePushUnsubscribeAction,
  pushSubscribeAction,
  pushUnsubscribeAction,
} from '@/lib/driverApp/actions';
import {
  ensureAndroidChannel,
  FirebaseMessaging,
  nativePlatform,
  rememberNativeToken,
  rememberedNativeToken,
} from '@/lib/driverApp/native';
import { useI18n } from '@/lib/i18n/provider';

type State = 'loading' | 'unsupported' | 'denied' | 'off' | 'on';

/* Ключ VAPID в формате base64url — в байты для pushManager.subscribe. */
function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/* Когда подписку этого телефона последний раз сверяли с сервером (на загрузку страницы). */
let syncedAt = 0;
const SYNC_EVERY_MS = 10 * 60_000;

/** Подписка браузера → форма для сохранения на сервере. */
function subscriptionForm(subscription: PushSubscription, locale: string): FormData {
  const json = subscription.toJSON();
  const form = new FormData();
  form.set('locale', locale);
  form.set('endpoint', subscription.endpoint);
  form.set('p256dh', json.keys?.p256dh ?? '');
  form.set('auth', json.keys?.auth ?? '');
  return form;
}

/**
 * Подписка в браузере есть — есть ли она на сервере и у этого ли водителя?
 *
 * Раньше экран судил по одному браузеру: «уведомления включены», хотя
 * сервер подписку не сохранил (сбой при включении) или она числится за
 * прежним водителем этого телефона. Поэтому подписка отправляется на
 * сервер ещё раз — сохранение там «вставь или обнови», и оно же
 * переписывает водителя и язык (22.11.2026).
 *
 * Сервер ответил отказом — подписка в браузере снимается: экран честно
 * покажет «выключены» и кнопку. Запрос не дошёл (нет сети) — ничего не
 * меняем: сверим в следующий раз.
 */
async function syncSubscription(subscription: PushSubscription, locale: string): Promise<boolean> {
  if (Date.now() - syncedAt < SYNC_EVERY_MS) return true;
  let ok: boolean;
  try {
    ({ ok } = await pushSubscribeAction(subscriptionForm(subscription, locale)));
  } catch {
    return true;
  }
  if (ok) {
    syncedAt = Date.now();
    return true;
  }
  try {
    await subscription.unsubscribe();
  } catch {
    /* Не снялась — всё равно показываем «выключены»: на сервере её нет. */
  }
  return false;
}

/*
 * Приложение из магазинов (9.12.2026): push через FCM, а не веб-push.
 * Разрешение спрашивает сам телефон, токен выдаёт оболочка; сервер хранит
 * его в driver_native_push_tokens. Сверка с сервером — как у веб-push:
 * токен отправляется ещё раз, сохранение «вставь или обнови».
 */
async function saveNativeToken(token: string, platform: 'ios' | 'android', locale: string): Promise<boolean> {
  const form = new FormData();
  form.set('token', token);
  form.set('platform', platform);
  form.set('locale', locale);
  const { ok } = await nativePushSubscribeAction(form);
  rememberNativeToken(ok ? token : null);
  return ok;
}

/*
 * Токен телефона — из Firebase. Сервер отказал (токен числится за другим
 * водителем: телефон сменил хозяина без выхода) — прежний токен гасится,
 * и один раз сохраняется новый.
 */
async function registerNativeToken(platform: 'ios' | 'android', locale: string): Promise<boolean> {
  const { token } = await FirebaseMessaging.getToken();
  if (await saveNativeToken(token, platform, locale)) return true;
  await FirebaseMessaging.deleteToken();
  const { token: fresh } = await FirebaseMessaging.getToken();
  return fresh !== token && saveNativeToken(fresh, platform, locale);
}

async function nativeState(platform: 'ios' | 'android', locale: string): Promise<State> {
  const { receive } = await FirebaseMessaging.checkPermissions();
  if (receive === 'denied') return 'denied';
  if (receive !== 'granted' || !rememberedNativeToken()) return 'off';
  if (Date.now() - syncedAt < SYNC_EVERY_MS) return 'on';
  try {
    if (!(await registerNativeToken(platform, locale))) return 'off';
    syncedAt = Date.now();
  } catch {
    /* Нет сети — сверим в следующий раз. */
  }
  return 'on';
}

/*
 * Блок стоит сразу на нескольких экранах (вкладки «Рейсы» и «Профиль»
 * держатся в памяти, 07.12.2026): одновременные сверки при открытии идут
 * одним запросом. Иначе две копии могли бы гасить и выпускать токен
 * Firebase наперегонки.
 */
const PUSH_STATE_EVENT = 'rahtis-push-state';

let nativeCheck: Promise<State> | null = null;
function nativeStateOnce(platform: 'ios' | 'android', locale: string): Promise<State> {
  nativeCheck ??= nativeState(platform, locale).finally(() => {
    nativeCheck = null;
  });
  return nativeCheck;
}

let webSync: Promise<boolean> | null = null;
function syncSubscriptionOnce(subscription: PushSubscription, locale: string): Promise<boolean> {
  webSync ??= syncSubscription(subscription, locale).finally(() => {
    webSync = null;
  });
  return webSync;
}

/**
 * Включить push-уведомления на этом телефоне.
 *
 * Разрешение браузер спрашивает только по нажатию — поэтому кнопка, а не
 * автоматический запрос при входе: отказ по привычке потом не отменить
 * из приложения. На iPhone push есть только у приложения, установленного
 * на экран «Домой», и здесь это сказано вместо кнопки, которая не
 * сработает.
 *
 * compact — карточка на главном экране: показывается, только пока
 * уведомления не включены, и не мешает, когда включены.
 */
export function PushSetup({ compact = false, onlyWhenOn = false }: { compact?: boolean; onlyWhenOn?: boolean }) {
  const { t, locale } = useI18n();
  const [state, setState] = useState<State>('loading');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const platform = nativePlatform();
      if (platform) {
        const next = await nativeStateOnce(platform, locale);
        if (active) setState(next);
        return;
      }
      const supported =
        'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
      let next: State;
      if (!supported || !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) next = 'unsupported';
      else if (Notification.permission === 'denied') next = 'denied';
      else {
        const registration = await navigator.serviceWorker.getRegistration();
        const subscription = await registration?.pushManager.getSubscription();
        next = subscription && (await syncSubscriptionOnce(subscription, locale)) ? 'on' : 'off';
      }
      if (active) setState(next);
    })().catch(() => active && setState('unsupported'));
    return () => {
      active = false;
    };
  }, [locale]);

  /* Включили или выключили в другой копии блока (другая вкладка в памяти) — показываем то же. */
  useEffect(() => {
    const onChange = (event: Event) => setState((event as CustomEvent<State>).detail);
    window.addEventListener(PUSH_STATE_EVENT, onChange);
    return () => window.removeEventListener(PUSH_STATE_EVENT, onChange);
  }, []);

  function announce(next: State) {
    setState(next);
    window.dispatchEvent(new CustomEvent<State>(PUSH_STATE_EVENT, { detail: next }));
  }

  async function enable() {
    setBusy(true);
    const platform = nativePlatform();
    if (platform) {
      try {
        const { receive } = await FirebaseMessaging.requestPermissions();
        if (receive !== 'granted') {
          announce(receive === 'denied' ? 'denied' : 'off');
          return;
        }
        await ensureAndroidChannel(t.driverApp.pushTitle);
        const ok = await registerNativeToken(platform, locale);
        if (ok) syncedAt = Date.now();
        announce(ok ? 'on' : 'off');
      } catch {
        announce('off');
      } finally {
        setBusy(false);
      }
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        announce(permission === 'denied' ? 'denied' : 'off');
        return;
      }

      const registration =
        (await navigator.serviceWorker.getRegistration()) ??
        (await navigator.serviceWorker.register('/driver-sw.js', { scope: '/' }));
      await navigator.serviceWorker.ready;

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBytes(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
      });
      const { ok } = await pushSubscribeAction(subscriptionForm(subscription, locale));
      if (ok) syncedAt = Date.now();
      /* Сервер не сохранил — подписка в браузере снимается, иначе при следующем открытии экран сказал бы «включены». */
      else await subscription.unsubscribe().catch(() => {});
      announce(ok ? 'on' : 'off');
    } catch {
      announce('off');
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    if (nativePlatform()) {
      try {
        const token = rememberedNativeToken();
        if (token) {
          const form = new FormData();
          form.set('token', token);
          await nativePushUnsubscribeAction(form);
        }
        await FirebaseMessaging.deleteToken().catch(() => {});
        rememberNativeToken(null);
        syncedAt = 0;
        announce('off');
      } finally {
        setBusy(false);
      }
      return;
    }
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const form = new FormData();
        form.set('endpoint', subscription.endpoint);
        await pushUnsubscribeAction(form);
        await subscription.unsubscribe();
      }
      syncedAt = 0;
      announce('off');
    } finally {
      setBusy(false);
    }
  }

  if (state === 'loading') return null;
  /*
   * На главном — пока уведомления не работают по любой причине: не
   * включены, запрещены или телефон не умеет (iPhone без установки на
   * экран «Домой»). Раньше карточка показывалась только для «не включены»,
   * и водитель с запретом или без установки не узнавал, что прямые
   * заказы до него не дойдут.
   */
  if (compact && state === 'on') return null;
  /*
   * Профиль (06.12.2026): сверху — compact, пока уведомления не работают;
   * в настройках — только включённые, чтобы их можно было выключить. Без
   * этого при выключенных кнопка «Включить» стояла на экране дважды.
   */
  if (onlyWhenOn && state !== 'on') return null;

  return (
    <section
      className={
        compact
          ? 'rounded-card border-2 border-warn bg-surface px-4 py-3.5'
          : 'rounded-card border border-line bg-surface px-4 py-3.5'
      }
    >
      <p className="text-[16px] font-semibold">{t.driverApp.pushTitle}</p>
      {compact && <p className="mt-1 text-[15px] font-semibold text-warn">{t.driverApp.pushWhy}</p>}
      <p className="mt-1 text-[15px] text-ink-muted">
        {state === 'unsupported'
          ? t.driverApp.pushUnsupported
          : state === 'denied'
            ? t.driverApp.pushDenied
            : state === 'on'
              ? t.driverApp.pushOn
              : t.driverApp.pushHint}
      </p>

      {state === 'off' && (
        <button
          type="button"
          onClick={enable}
          disabled={busy}
          className="mt-3 h-12 w-full rounded-control bg-accent text-[16px] font-semibold text-accent-ink disabled:opacity-60"
        >
          {t.driverApp.pushEnable}
        </button>
      )}
      {state === 'on' && !compact && (
        <button
          type="button"
          onClick={disable}
          disabled={busy}
          className="mt-3 h-12 w-full rounded-control border border-line text-[15px] font-semibold disabled:opacity-60"
        >
          {t.driverApp.pushDisable}
        </button>
      )}
    </section>
  );
}
