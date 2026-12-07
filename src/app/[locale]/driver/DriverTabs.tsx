'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { cn } from '@/lib/cn';
import { driverKeys } from '@/lib/driverApp/query';
import { useI18n } from '@/lib/i18n/provider';
import { EarningsScreen } from './(app)/earnings/EarningsScreen';
import { HomeScreen } from './(app)/HomeScreen';
import { InboxScreen } from './(app)/inbox/InboxScreen';
import { MapScreen } from './(app)/map/MapScreen';
import { ProfileScreen } from './(app)/profile/ProfileScreen';
import {
  hashTab,
  pushTabUrl,
  TabActiveContext,
  TabsContext,
  tabOf,
  useLocationHash,
  type TabId,
  type Tabs,
} from './driverTabsNav';
import { ScrollArea } from './ScrollArea';

/**
 * Вкладки приложения водителя — в телефоне (07.12.2026).
 *
 * Раньше нажатие на вкладку шло на сервер, и 1–2 секунды водитель видел
 * серые плашки. Теперь экран вкладки рисуется здесь: нажатие переключает
 * его сразу, данные приходят из сохранённого (src/lib/driverApp/query.tsx),
 * свежие — в фоне. Открытая однажды вкладка остаётся в памяти со своей
 * прокруткой, как в приложениях DFDS и Logiapp.
 *
 * Адреса те же (/fi/driver/inbox…): push, ссылки и «назад» работают как
 * раньше. Между вкладками меняется только метка после # (#profile) — без
 * сервера и без сети. С внутреннего экрана (рейс, заправка) на вкладку —
 * обычный переход Next, но вкладка показывается сразу, не дожидаясь ответа:
 * страница вкладки на сервере пустая.
 *
 * Внутренние экраны (рейс, заправка, политика…) — с сервера, как раньше
 * (children).
 */

const SCREENS: Record<TabId, ComponentType> = {
  home: HomeScreen,
  earnings: EarningsScreen,
  inbox: InboxScreen,
  map: MapScreen,
  profile: ProfileScreen,
};

/* Чьи данные обновлять, когда вкладку открыли (если они старше 15 секунд). */
const DATA: Record<TabId, readonly string[]> = {
  home: driverKeys.home,
  earnings: ['driver', 'earnings'],
  map: driverKeys.map,
  inbox: driverKeys.inbox,
  profile: driverKeys.profile,
};

export function DriverTabs({
  banner,
  nav,
  children,
}: {
  banner: React.ReactNode;
  /** Нижнее меню: внутри, чтобы его нажатия шли сюда (useDriverTabs), а не обычным переходом Next. */
  nav: React.ReactNode;
  children: React.ReactNode;
}) {
  const { locale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const base = `/${locale}/driver`;

  /* Вкладка пути (/fi/driver/inbox), а поверх неё — метка #profile, если она поставлена на этом же пути. */
  const pathTab = tabOf(pathname, base);
  const location = useLocationHash();
  const marked = location && location.path === pathname ? hashTab(location.hash) : null;
  const routeTab = pathTab ? (marked ?? pathTab) : null;
  /* Нажатие на вкладку с внутреннего экрана: показываем сразу, адрес догонит. */
  const [pending, setPending] = useState<TabId | null>(null);
  /* Адрес сменился — нажатие исполнено (или водитель ушёл в другое место): ждать больше нечего. */
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setPending(null);
  }
  const shown = pending ?? routeTab;

  /* Открытые вкладки остаются в памяти: возврат — без загрузки и с той же прокруткой. */
  const [visited, setVisited] = useState<TabId[]>(() => (shown ? [shown] : []));
  /* Новая вкладка добавляется во время отрисовки — без лишнего прохода через эффект. */
  if (shown && !visited.includes(shown)) setVisited([...visited, shown]);

  const panes = useRef(new Map<TabId, HTMLDivElement>());

  /*
   * Открыли вкладку — показываем сохранённое сразу, а устаревшее
   * подтягиваем в фоне: открытая однажды вкладка остаётся в памяти и
   * сама при возврате не перезапрашивается.
   */
  const client = useQueryClient();
  useEffect(() => {
    if (!shown) return;
    /* cancelRefetch: false — запрос, уже идущий при первом открытии, не обрывается и не повторяется. */
    void client.refetchQueries({ queryKey: DATA[shown], stale: true, type: 'active' }, { cancelRefetch: false });
    void client.refetchQueries({ queryKey: driverKeys.me, stale: true, type: 'active' }, { cancelRefetch: false });
  }, [client, shown]);

  const open = useCallback(
    (href: string): boolean => {
      const target = tabOf(href, base);
      if (!target) return false;

      /* Нажатие на открытую вкладку — наверх, как в приложениях телефона. */
      if (target === shown) {
        panes.current.get(target)?.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }

      if (routeTab) {
        /* С вкладки на вкладку — меняется только метка после #, без сервера. */
        /* Строка запроса (?month=) остаётся: её смену Next тоже грузил бы с сервера. */
        const here = window.location.pathname + window.location.search;
        pushTabUrl(target === pathTab ? here : `${here}#${target}`);
      } else {
        setPending(target);
        router.push(href);
      }
      return true;
    },
    [base, pathTab, routeTab, router, shown],
  );

  const tabs = useMemo<Tabs>(() => ({ shown, open, base }), [shown, open, base]);

  return (
    <TabsContext.Provider value={tabs}>
      <div className="relative min-h-0 flex-1">
        {visited.map((id) => {
          const Screen = SCREENS[id];
          const active = id === shown;
          return (
            <div
              key={id}
              ref={(node) => {
                if (node) panes.current.set(id, node);
                else panes.current.delete(id);
              }}
              inert={!active}
              aria-hidden={!active || undefined}
              className={cn(
                'absolute inset-0 overflow-y-auto overscroll-contain',
                /*
                 * visibility, а не display: скрытая вкладка сохраняет прокрутку.
                 * И прозрачность: подпись карты MapLibre сама ставит себе
                 * visibility: visible и просвечивала поверх «Рейсов» (07.12.2026).
                 */
                !active && 'invisible opacity-0',
              )}
            >
              <div className="mx-auto w-full max-w-lg px-4 pt-[max(env(safe-area-inset-top),16px)] pb-6">
                {active && banner}
                <TabActiveContext.Provider value={active}>
                  <Screen />
                </TabActiveContext.Provider>
              </div>
            </div>
          );
        })}

        {/* Внутренние экраны — с сервера, как раньше. */}
        <div
          inert={Boolean(shown)}
          aria-hidden={shown ? true : undefined}
          className={cn('absolute inset-0 flex flex-col', shown && 'invisible opacity-0')}
        >
          <ScrollArea>
            <div className="mx-auto w-full max-w-lg px-4 pt-[max(env(safe-area-inset-top),16px)] pb-6">
              {!shown && banner}
              {children}
            </div>
          </ScrollArea>
        </div>
      </div>
      {nav}
    </TabsContext.Provider>
  );
}
