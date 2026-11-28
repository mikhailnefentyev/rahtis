'use client';

import { useSyncExternalStore } from 'react';
import { isNativeApp } from '@/lib/driverApp/native';

const subscribe = () => () => {};

/**
 * Только в браузере и PWA, не в приложении из магазинов: например,
 * совет «установите на экран Домой» — приложение уже установлено.
 */
export function WebOnly({ children }: { children: React.ReactNode }) {
  const native = useSyncExternalStore(subscribe, isNativeApp, () => false);
  return native ? null : children;
}
