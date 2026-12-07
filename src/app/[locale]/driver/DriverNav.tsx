'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChatsCircle, ClipboardText, MapTrifold, UserCircle, Wallet } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { useDriverMe } from '@/lib/driverApp/query';
import { useI18n } from '@/lib/i18n/provider';
import { plainClick, tabHref, tabOf, useDriverTabs } from './driverTabsNav';

/**
 * Нижняя навигация приложения водителя.
 *
 * Пять пунктов: задания, заработок, карта, сообщения, профиль. Работа
 * на объекте — тоже задание и живёт в «Заданиях», а не отдельной вкладкой
 * (решение пользователя 28.10.2026). Пустых
 * вкладок нет — они учат водителя не нажимать на них. Цели — во
 * всю высоту полосы, под большой палец и перчатку.
 *
 * Значок над подписью: одни слова в полосе читались как текст, а не как
 * кнопки. Полоса тёмная, как у навигаторов и приложений водителя
 * Samsara и Webfleet (15.11.2026, вместо светлой с «таблеткой» за
 * значком — «выглядит как игрушечное и несерьёзное»): ночью в кабине не
 * слепит и отделяет управление от содержимого экрана. Активный пункт
 * отличается не только цветом — яркая линия сверху и белые значок с
 * подписью видны и на солнце, и тому, кто плохо различает цвета.
 */
export function DriverNav() {
  const { t, locale } = useI18n();
  const routePath = usePathname();
  const base = `/${locale}/driver`;
  const typing = useTyping();
  /* Непрочитанные — из данных в телефоне: push и «прочитано» меняют значок сразу. */
  const unread = useDriverMe()?.unread ?? 0;
  /* Вкладка, нажатая только что, подсвечивается сразу, не дожидаясь сервера (07.12.2026). */
  const tabs = useDriverTabs();
  const pathname = tabs?.shown && tabOf(routePath, base) !== tabs.shown ? tabHref(base, tabs.shown) : routePath;

  const items = [
    {
      href: base,
      label: t.driverApp.nav.tasks,
      icon: ClipboardText,
      active:
        pathname === base ||
        pathname.startsWith(`${base}/task`) ||
        pathname.startsWith(`${base}/site`) ||
        pathname.startsWith(`${base}/fuel`) ||
        pathname.startsWith(`${base}/expense`) ||
        pathname.startsWith(`${base}/incident`) ||
        pathname.startsWith(`${base}/documents`) ||
        pathname.startsWith(`${base}/assistant`) ||
        pathname.startsWith(`${base}/defect`) ||
        pathname.startsWith(`${base}/inspection`),
    },
    { href: `${base}/earnings`, label: t.driverApp.nav.earnings, icon: Wallet,active: pathname.startsWith(`${base}/earnings`) },
    { href: `${base}/map`, label: t.driverApp.nav.map, icon: MapTrifold,active: pathname.startsWith(`${base}/map`) },
    {
      href: `${base}/inbox`,
      label: t.driverApp.nav.inbox,
      icon: ChatsCircle,
      active: pathname.startsWith(`${base}/inbox`),
      badge: unread,
    },
    { href: `${base}/profile`, label: t.driverApp.nav.profile, icon: UserCircle,active: pathname.startsWith(`${base}/profile`) },
  ];

  return (
    /*
     * Полоса прячется, пока водитель печатает: с открытой клавиатурой
     * закреплённая снизу полоса на Android повисала посреди экрана, а на
     * iPhone прыгала при прокрутке («меню гуляет», 2.10.2026 — после
     * переписки на экране рейса печатать стали чаще). Полоса больше не
     * закреплена поверх страницы: она последняя строка экрана (см.
     * ScrollArea в раскладке).
     */
    <nav
      aria-hidden={typing || undefined}
      className={cn(
        'relative z-20 shrink-0 border-t border-night-line bg-night pb-[env(safe-area-inset-bottom)]',
        typing && 'hidden',
      )}
    >
      <ul className="mx-auto flex max-w-lg">
        {items.map(({ href, label, icon: Icon, active, badge }) => (
          <li key={href} className="min-w-0 flex-1">
            <Link
              href={href}
              /* Во вкладках экраны в телефоне — страницу с сервера заранее не грузим; в тренажёре (вкладок нет) — как обычная ссылка. */
              prefetch={tabs ? false : undefined}
              onClick={(event) => {
                if (!plainClick(event)) return;
                if (tabs?.open(href)) event.preventDefault();
              }}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-[64px] flex-col items-center justify-center gap-1 transition-colors duration-150',
                active ? 'text-night-ink' : 'text-night-muted active:text-night-ink',
              )}
            >
              {/* Метка активного пункта — линия по верхнему краю полосы. */}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-3 top-0 h-[3px] rounded-b-sm bg-accent-bright transition-opacity duration-150',
                  active ? 'opacity-100' : 'opacity-0',
                )}
              />
              <span className="relative flex h-7 items-center justify-center">
                {/*
                  * Значки Phosphor (07.12.2026): контур у остальных пунктов,
                  * заливка у выбранного — как вкладки iOS, Bolt и Revolut;
                  * выбранный пункт видно и без цвета. Лёгкий «пружинный»
                  * подскок при выборе — отклик на нажатие.
                  */}
                <Icon
                  aria-hidden
                  weight={active ? 'fill' : 'regular'}
                  className={cn(
                    'size-[26px] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.3,1.6,0.5,1)]',
                    active && 'scale-110',
                  )}
                />
                {badge ? (
                  <span className="absolute -top-1.5 left-[calc(50%+6px)] inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-sm bg-danger px-1 font-mono text-[11px] leading-none font-semibold text-white ring-2 ring-night">
                    {badge > 99 ? '99+' : badge}
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  'max-w-full truncate px-1 text-[11.5px] leading-tight',
                  active ? 'font-semibold' : 'font-medium',
                )}
              >
                {label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Печатает ли водитель: в фокусе поле ввода текста. */
function useTyping(): boolean {
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const editable = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      if (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
      if (el.tagName !== 'INPUT') return false;
      const type = (el as HTMLInputElement).type;
      return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color', 'hidden'].includes(type);
    };
    const onIn = (e: FocusEvent) => setTyping(editable(e.target));
    /* Фокус уходит на кнопку «Отправить» и т. п. — полоса возвращается. */
    const onOut = (e: FocusEvent) => setTyping(editable(e.relatedTarget));
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);

  return typing;
}
