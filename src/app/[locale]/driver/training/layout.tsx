import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cn } from '@/lib/cn';
import { getDriverI18n } from '@/lib/driverApp/i18n';
import { getDriver } from '@/lib/driverApp/session';
import { isLocale } from '@/lib/i18n';
import { DriverQueryProvider } from '@/lib/driverApp/query';
import { DriverNav } from '../DriverNav';
import { ScrollArea } from '../ScrollArea';

/**
 * Тренажёр открыт и гостю — водителю, которого ещё не пригласили, или
 * тому, кто хочет повторить правила до работы (п. 5 задания). Водитель
 * видит его внутри приложения с нижней навигацией, гость — одну страницу
 * со ссылкой на вход, а прогресс у него живёт только в телефоне.
 *
 * Экран водителя — как в (app)/layout: высота телефона, прокручивается
 * середина, меню — нижняя строка. Раньше здесь прокручивалась вся
 * страница, и меню, больше не закреплённое поверх неё, появлялось только
 * в самом низу (владелец, 06.12.2026). Вверху — «← Назад» на главный, как у экрана рейса:
 * тренажёр открывают и с главного, и из профиля.
 */
export default async function TrainingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [driver, { t }] = await Promise.all([getDriver(), getDriverI18n(locale)]);

  const body = (
    <div
      className={cn(
        'mx-auto w-full max-w-lg px-4 pt-[max(env(safe-area-inset-top),16px)]',
        driver ? 'pb-6' : 'pb-[max(env(safe-area-inset-bottom),24px)]',
      )}
    >
      <Link
        href={`/${locale}/driver`}
        className="-ml-1 flex h-12 w-fit items-center px-1 text-[16px] font-semibold text-accent"
      >
        ← {t.driverApp.back}
      </Link>
      {children}
    </div>
  );

  if (!driver) return body;

  return (
    /* Меню берёт счётчик сообщений из данных в телефоне (query.tsx) — тот же источник, что у вкладок. */
    <DriverQueryProvider driverId={driver.id} me={driver}>
      <div className="flex h-dvh flex-col">
        <ScrollArea>{body}</ScrollArea>
        <DriverNav />
      </div>
    </DriverQueryProvider>
  );
}
