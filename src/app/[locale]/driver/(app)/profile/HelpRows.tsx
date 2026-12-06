'use client';

import { registerPlugin } from '@capacitor/core';
import { useEffect, useState } from 'react';
import { nativePlatform } from '@/lib/driverApp/native';
import { useI18n } from '@/lib/i18n/provider';
import { Icons, ProfileGroup, ProfileRow } from './ProfileRow';

/* Плагин @capacitor/app есть в оболочке (mobile/package.json); в браузере его нет. */
const App = registerPlugin<{ getInfo(): Promise<{ version: string; build: string }> }>('App');

const SUPPORT = 'admin@rahtis.eu';

/**
 * Версия приложения: у оболочки из магазина — номер сборки, у сайта —
 * короткий хеш выкладки. Её просит любая поддержка первым делом, и
 * водитель не должен её искать (DFDS, Webfleet держат её в профиле).
 */
function useAppVersion(): string {
  const web = (process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 7);
  /* Сайт: версия известна сразу. Оболочка: номер сборки спрашиваем у телефона. */
  const [version, setVersion] = useState(web ? `web · ${web}` : 'web');
  useEffect(() => {
    const platform = nativePlatform();
    if (!platform) return;
    App.getInfo()
      .then(({ version: v, build }) => setVersion(`${v} (${build}) · ${platform}${web ? ` · ${web}` : ''}`))
      .catch(() => setVersion(platform));
  }, [web]);
  return version;
}

/**
 * «Сообщить о проблеме» и «Предложить улучшение» — письмо в поддержку
 * RAHTIS с версией и номером водителя в конце: по ним мы найдём его
 * записи, не спрашивая телефон. Письмо, а не форма: оно уходит из
 * почты телефона, и ответ придёт туда же.
 */
export function HelpRows({ driverId }: { driverId: string }) {
  const { t } = useI18n();
  const d = t.driverApp;
  const version = useAppVersion();

  const mail = (subject: string) => {
    const footer = `\n\n—\nRAHTIS Driver ${version}\nID ${driverId.slice(0, 8)}`;
    return `mailto:${SUPPORT}?subject=${encodeURIComponent(`RAHTIS Driver: ${subject}`)}&body=${encodeURIComponent(footer)}`;
  };

  return (
    <>
      <ProfileGroup title={d.help}>
        <ProfileRow icon={Icons.bug} title={d.reportBug} hint={d.reportBugHint} href={mail(d.reportBug)} external />
        <ProfileRow icon={Icons.idea} title={d.suggest} hint={d.suggestHint} href={mail(d.suggest)} external />
      </ProfileGroup>
      <p className="text-center font-mono text-[13px] text-ink-faint">
        {d.version} {version || '…'}
      </p>
    </>
  );
}
