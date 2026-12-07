'use client';

import Link from 'next/link';
import { createContext, useContext, useSyncExternalStore } from 'react';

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

const TAB_IDS: readonly TabId[] = ['home', 'earnings', 'map', 'inbox', 'profile'];

/**
 * Какая вкладка у адреса — только сама вкладка, не её внутренние экраны
 * (/profile/privacy). Строка запроса (?month=) не мешает; метка после #
 * не учитывается — её читает DriverTabs (hashTab).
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

/*
 * Смена вкладки меняет у адреса только метку после # (/fi/driver/inbox#profile).
 *
 * Другой путь (/fi/driver/profile) Next 16 после history.pushState
 * подгружает с сервера: лишний запрос на каждое нажатие, а без сети его
 * сбой перезагружал приложение на «Нет связи» (проверено 07.12.2026). Метку
 * Next не загружает, а «назад» и перезагрузка открывают ту же вкладку.
 */
const TAB_EVENT = 'rahtis-tab';

function subscribeLocation(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  window.addEventListener(TAB_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener(TAB_EVENT, onChange);
  };
}

/** Путь и метка адреса в строке браузера — Next метку не отдаёт. */
export function useLocationHash(): { path: string; hash: string } | null {
  const snapshot = useSyncExternalStore(
    subscribeLocation,
    () => window.location.pathname + window.location.hash,
    () => null,
  );
  if (snapshot === null) return null;
  const at = snapshot.indexOf('#');
  return at < 0 ? { path: snapshot, hash: '' } : { path: snapshot.slice(0, at), hash: snapshot.slice(at + 1) };
}

export function hashTab(hash: string): TabId | null {
  return (TAB_IDS as readonly string[]).includes(hash) ? (hash as TabId) : null;
}

/** Новый адрес вкладки — новая запись истории (для «назад»), без сервера. */
export function pushTabUrl(url: string) {
  window.history.pushState(null, '', url);
  window.dispatchEvent(new Event(TAB_EVENT));
}

export type Tabs = {
  /** Вкладка, которую видно сейчас (с учётом нажатия, на которое сервер ещё не ответил). */
  shown: TabId | null;
  /** Перейти по ссылке; true — переход взяли вкладки, обычный переход не нужен. */
  open: (href: string) => boolean;
  /** /<язык>/driver — начало адресов вкладок. */
  base: string;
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
      /* На вкладку — экран в телефоне, страницу с сервера заранее не грузим. */
      prefetch={tabs && tabOf(href, tabs.base) ? false : undefined}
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