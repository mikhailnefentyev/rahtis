'use client';

import Link from 'next/link';
import { createContext, useContext } from 'react';

/**
 * Вкладки приложения водителя: какая вкладка у адреса и переход на неё
 * (07.12.2026). Отдельно от DriverTabs: экраны вкладок ссылаются друг на
 * друга (DriverLink), а DriverTabs импортирует экраны — так без кругового
 * импорта.
 */

export type TabId = 'home' | 'earnings' | 'map' | 'inbox' | 'profile';

const PATHS: Record<Exclude<TabId, 'home'>, string> = {
  earnings: '/earnings',
  map: '/map',
  inbox: '/inbox',
  profile: '/profile',
};

/**
 * Какая вкладка у адреса — только сама вкладка, не её внутренние экраны
 * (/profile/privacy). Строка запроса (?tab=done, ?month=) не мешает.
 */
export function tabOf(href: string, base: string): TabId | null {
  const pathname = href.split(/[?#]/)[0];
  if (pathname === base || pathname === `${base}/`) return 'home';
  for (const [id, path] of Object.entries(PATHS) as [TabId, string][]) {
    if (pathname === base + path) return id;
  }
  return null;
}

export function tabHref(base: string, tab: TabId): string {
  return tab === 'home' ? base : base + PATHS[tab];
}

export type Tabs = {
  /** Вкладка, которую видно сейчас (с учётом нажатия, на которое сервер ещё не ответил). */
  shown: TabId | null;
  /** Перейти по ссылке; true — переход взяли вкладки, обычный переход не нужен. */
  open: (href: string) => boolean;
};

export const TabsContext = createContext<Tabs | null>(null);

export function useDriverTabs(): Tabs | null {
  return useContext(TabsContext);
}

/**
 * Видна ли вкладка, в которой стоит компонент. Скрытые вкладки остаются в
 * памяти: опросы сервера и отметки «прочитано» им делать нельзя. Вне
 * вкладок (внутренние экраны, кабинет) — всегда видна.
 */
export const TabActiveContext = createContext(true);

export function useTabActive(): boolean {
  return useContext(TabActiveContext);
}

/** Обычное нажатие, без клавиш и средней кнопки (те открывают новую вкладку браузера). */
export function plainClick(event: React.MouseEvent): boolean {
  return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0);
}

/**
 * Ссылка внутри приложения водителя: на вкладку — мгновенно через
 * DriverTabs, на остальное — обычный Link.
 */
export function DriverLink({ href, onClick, ...rest }: React.ComponentProps<typeof Link> & { href: string }) {
  const tabs = useDriverTabs();
  return (
    <Link
      {...rest}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !tabs || !plainClick(event)) return;
        if (tabs.open(href)) event.preventDefault();
      }}
    />
  );
}