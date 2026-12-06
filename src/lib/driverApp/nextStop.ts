'use client';

import { Capacitor, registerPlugin } from '@capacitor/core';
import { isNativeApp } from './native';

/**
 * Следующая точка на экране блокировки (06.12.2026, этап 7): плагин
 * NextStop в оболочке приложения (mobile/plugins/next-stop). iPhone —
 * Live Activity, Android — постоянное уведомление. В браузере, в PWA и в
 * старых сборках без плагина вызовы молча пропускаются.
 */
export type NextStopPayload = {
  ref: string;
  title: string;
  place: string;
  address: string;
  step: string;
  /** ISO для iPhone; миллисекунды для Android (java.time на Android 7 нет). */
  plannedAt: string | null;
  plannedAtMs: number | null;
  etaAt: string | null;
  etaAtMs: number | null;
  arrived: boolean;
  plannedLabel: string;
  etaLabel: string;
  arrivedLabel: string;
  channelName: string;
};

interface NextStopPlugin {
  isAvailable(): Promise<{ available: boolean }>;
  show(payload: NextStopPayload): Promise<{ started: boolean }>;
  end(): Promise<void>;
}

const NextStop = registerPlugin<NextStopPlugin>('NextStop');

function available(): boolean {
  return isNativeApp() && Capacitor.isPluginAvailable('NextStop');
}

export async function showNextStop(payload: NextStopPayload): Promise<void> {
  if (!available()) return;
  await NextStop.show(payload).catch(() => {});
}

export async function endNextStop(): Promise<void> {
  if (!available()) return;
  await NextStop.end().catch(() => {});
}
