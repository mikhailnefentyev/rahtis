'use client';

import { useQuery } from '@tanstack/react-query';
import type { DriverProfileData } from '@/app/api/driver/profile/route';
import { DriverCertificates } from '@/components/domain/DriverCertificates';
import { todayInHelsinki } from '@/lib/dates';
import { driverFetch, driverKeys, useDriverMe, useDriverRefresh } from '@/lib/driverApp/query';
import { useI18n } from '@/lib/i18n/provider';
import { DriverSkeleton } from '../../DriverSkeleton';
import { WebOnly } from '../../WebOnly';
import { PushSetup } from '../PushSetup';
import { DeleteAccount } from './DeleteAccount';
import { HelpRows } from './HelpRows';
import { LanguagePicker } from './LanguagePicker';
import { Icons, ProfileGroup, ProfileRow } from './ProfileRow';
import { SignOut } from './SignOut';

/**
 * Профиль водителя: кто он, чей, на какой машине, язык, установка и выход.
 *
 * Имя, телефон и машину ведёт перевозчик: водитель видит, что о нём
 * записано, — и знает, к кому идти, если это неверно. Сам водитель
 * правит только сроки своих удостоверений и карт.
 *
 * Вид — по образцу Bolt (скрины владельца, 06.12.2026): крупный заголовок,
 * сверху то, что ещё не настроено, ниже меню строками со значком и «›»,
 * в конце помощь и версия приложения.
 *
 * Рисуется в телефоне (07.12.2026): водитель — из /api/driver/me, сроки
 * удостоверений — из /api/driver/profile, оба из сохранённого сразу.
 */
export function ProfileScreen() {
  const { t, locale } = useI18n();
  const driver = useDriverMe();
  const refresh = useDriverRefresh();
  const { data } = useQuery({
    queryKey: driverKeys.profile,
    queryFn: () => driverFetch<DriverProfileData>('/api/driver/profile'),
  });

  if (!driver || !data) return <DriverSkeleton />;

  const d = t.driverApp;
  const certificates = data.certificates;
  const noCertificates = certificates.length === 0;

  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 pt-2">
        <h1 className="text-[32px] leading-tight font-bold tracking-tight">{d.nav.profile}</h1>
        <div className="rounded-card border border-line bg-surface px-4 py-4">
          <p className="text-[20px] font-semibold tracking-tight">{driver.full_name}</p>
          <p className="text-[15px] text-ink-muted">{driver.company_name}</p>
          <dl className="mt-3 flex flex-wrap gap-2 text-[14px]">
            <div className="rounded-control bg-ink/5 px-2.5 py-1">
              <dt className="sr-only">{d.vehicle}</dt>
              <dd className="font-mono font-semibold">{driver.plate ?? d.noVehicle}</dd>
            </div>
            <div className="rounded-control bg-ink/5 px-2.5 py-1">
              <dt className="sr-only">{d.phone}</dt>
              <dd className="font-mono">{driver.phone}</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* Что ещё не настроено — сверху, как «Завершите настройку» у Bolt. */}
      <PushSetup compact />
      {noCertificates && (
        <a
          href="#certificates"
          onClick={(event) => {
            /* Якорь в прокручиваемой вкладке: адрес не трогаем, прокручиваем сами. */
            event.preventDefault();
            document.getElementById('certificates')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="flex items-center gap-3 rounded-card border border-accent/30 bg-accent/10 px-4 py-3.5 active:bg-accent/15"
        >
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
            {Icons.card}
          </span>
          <span className="flex flex-col">
            <span className="text-[16px] font-semibold">{d.setupCerts}</span>
            <span className="text-[14px] text-ink-muted">{d.setupCertsHint}</span>
          </span>
        </a>
      )}

      <ProfileGroup title={d.settings}>
        <ProfileRow icon={Icons.language} title={d.language} trailing={<LanguagePicker current={driver.app_language} />} />
        <ProfileRow icon={Icons.training} title={t.training.title} hint={d.trainingHint} href={`/${locale}/driver/training`} />
        <ProfileRow icon={Icons.privacy} title={d.privacy} href={`/${locale}/driver/profile/privacy`} />
      </ProfileGroup>

      <PushSetup onlyWhenOn />

      <section id="certificates" className="scroll-mt-4 rounded-card border border-line bg-surface px-4 py-3.5">
        <h2 className="text-[16px] font-semibold">{t.certificates.title}</h2>
        <p className="mt-1 mb-2 text-[14px] text-ink-muted">{t.certificates.hint}</p>
        <DriverCertificates
          driverId={driver.id}
          rows={certificates}
          today={todayInHelsinki()}
          variant="app"
          onChange={refresh}
        />
      </section>

      {/*
        * Установка на экран «Домой» — часть первого входа, а не совет в
        * подвале: на iPhone без неё не будет push-уведомлений.
        */}
      <WebOnly>
        <section className="rounded-card border border-line bg-surface px-4 py-3.5">
          <p className="text-[16px] font-semibold">{d.install}</p>
          <p className="mt-1 text-[15px] text-ink-muted">{d.installIos}</p>
          <p className="text-[15px] text-ink-muted">{d.installAndroid}</p>
        </section>
      </WebOnly>

      <HelpRows driverId={driver.id} />

      <SignOut />

      <DeleteAccount />
    </main>
  );
}
