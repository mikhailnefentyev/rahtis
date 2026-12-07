'use client';

import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

/**
 * Приложение водителя из App Store и Google Play (9.12.2026).
 *
 * Это оболочка Capacitor (папка mobile/) вокруг тех же страниц /driver с
 * сайта: страницы грузятся с www.rahtis.eu, а оболочка добавляет в них
 * мост к телефону. В браузере и в PWA моста нет — isNativeApp() false, и
 * всё работает как раньше.
 *
 * Push в оболочке — через Firebase Cloud Messaging (плагин
 * @capacitor-firebase/messaging в mobile/). Здесь только вызовы моста по
 * имени плагина: веб-часть плагина тянет за собой Firebase JS SDK, а сайту
 * она не нужна.
 */

export function isNativeApp(): boolean {
  return typeof window !== 'undefined' && Capacitor.isNativePlatform();
}

export function nativePlatform(): 'ios' | 'android' | null {
  if (!isNativeApp()) return null;
  const platform = Capacitor.getPlatform();
  return platform === 'ios' || platform === 'android' ? platform : null;
}

type Permission = 'prompt' | 'prompt-with-rationale' | 'granted' | 'denied';

type Notification = { data?: Record<string, unknown> | null };

interface FirebaseMessagingPlugin {
  checkPermissions(): Promise<{ receive: Permission }>;
  requestPermissions(): Promise<{ receive: Permission }>;
  getToken(): Promise<{ token: string }>;
  deleteToken(): Promise<void>;
  createChannel(channel: { id: string; name: string; importance?: 1 | 2 | 3 | 4 | 5; sound?: string }): Promise<void>;
  addListener(event: 'tokenReceived', listener: (event: { token: string }) => void): Promise<PluginListenerHandle>;
  /* Push пришёл, пока приложение открыто: вкладки обновляют данные (07.12.2026). */
  addListener(event: 'notificationReceived', listener: (event: { notification: Notification }) => void): Promise<PluginListenerHandle>;
  addListener(
    event: 'notificationActionPerformed',
    listener: (event: { actionId: string; notification: Notification }) => void,
  ): Promise<PluginListenerHandle>;
}

export const FirebaseMessaging = registerPlugin<FirebaseMessagingPlugin>('FirebaseMessaging');

/* Токен этого телефона: нужен выходу и «Удалить аккаунт», чтобы снять его на сервере. */
const TOKEN_KEY = 'rahtis-native-push-token';

export function rememberNativeToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* Хранилище недоступно — снимем по ответу FCM «токена нет». */
  }
}

export function rememberedNativeToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

/** Канал уведомлений Android: без него Android 8+ показывает push без звука и всплытия. */
export async function ensureAndroidChannel(name: string) {
  if (nativePlatform() !== 'android') return;
  await FirebaseMessaging.createChannel({ id: 'tasks', name, importance: 5, sound: 'default' }).catch(() => {});
}
