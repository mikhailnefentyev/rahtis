import { notFound } from 'next/navigation';
import { FlashNotice } from '@/components/layout/FlashNotice';
import { DriverQueryProvider } from '@/lib/driverApp/query';
import { getDriver } from '@/lib/driverApp/session';
import { isLocale } from '@/lib/i18n';
import { DriverNav } from '../DriverNav';
import { NotLinked } from '../NotLinked';
import { DriverTabs } from '../DriverTabs';
import { LiveUpdates } from '../LiveUpdates';
import { OutboxBanner, OutboxProvider } from '../OutboxProvider';
import { NextStopSync } from '../NextStopSync';

/**
 * Рабочая часть приложения водителя: задания, заработок, карта, сообщения,
 * профиль.
 *
 * Вход — только по приглашению, и без привязанного водителя вместо
 * приложения экран «попросите ссылку».
 */
export default async function DriverAppLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const driver = await getDriver();
  if (!driver) return <NotLinked locale={locale} />;

  return (
    /* Данные вкладок — в телефоне, с фоновым обновлением (07.12.2026, query.tsx). */
    <DriverQueryProvider driverId={driver.id} me={driver}>
      <OutboxProvider driverId={driver.id}>
        <LiveUpdates />
        {/* Следующая точка рейса на экране блокировки телефона (этап 7; только в приложении из магазинов). */}
        <NextStopSync />
        {/*
          * Экран по высоте телефона: прокручивается середина, меню — нижняя
          * строка. См. ScrollArea: на iPhone закреплённое меню уезжало.
          * Вкладки рисуются в телефоне и переключаются сразу (DriverTabs).
          */}
        <div className="flex h-dvh flex-col">
          <DriverTabs
            banner={
              <>
                <OutboxBanner />
                <FlashNotice />
              </>
            }
            /* Меню — внутри вкладок: нажатие переключает их само, без перехода Next. */
            nav={<DriverNav />}
          >
            {children}
          </DriverTabs>
        </div>
      </OutboxProvider>
    </DriverQueryProvider>
  );
}
