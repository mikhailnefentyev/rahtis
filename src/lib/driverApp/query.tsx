'use client';

import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryCache, QueryClient, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { del, get, keys, set } from 'idb-keyval';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import type { DriverMe } from './session';

/**
 * Данные вкладок приложения водителя — в телефоне (07.12.2026).
 *
 * Раньше каждая вкладка собиралась на сервере при каждом нажатии, и
 * водитель 1–2 секунды смотрел на серые плашки. Теперь вкладка рисуется в
 * телефоне из последних сохранённых данных сразу, а свежие подтягиваются в
 * фоне: при открытии, при возврате в приложение, по push и после отправки
 * отметок из очереди. Так устроены приложения водителя DFDS и Logiapp.
 *
 * Данные лежат в IndexedDB под ключом водителя: без сети вкладки
 * открываются с последними данными. При выходе и удалении аккаунта ключ
 * стирается (cleanupDevice), а ключи других водителей этого телефона —
 * при входе следующего.
 *
 * Права те же, что у страниц: маршруты /api/driver/* читают под входом
 * водителя, RLS и проверки RPC не меняются.
 */

const KEY_PREFIX = 'rahtis-driver-data-';
/* Неделя: дольше данные о рейсах в телефоне не нужны и только путают. */
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
/*
 * Новая выкладка сайта — новый формат данных может не совпасть со старым
 * сохранённым. Сохранённое от прежней выкладки не читается: один раз
 * вкладка подождёт сеть, зато никогда не упадёт на чужом формате.
 */
const BUSTER = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ?? 'dev';

/** Ключи запросов: всё под 'driver', чтобы обновлять одним вызовом. */
export const driverKeys = {
  all: ['driver'] as const,
  me: ['driver', 'me'] as const,
  home: ['driver', 'home'] as const,
  inbox: ['driver', 'inbox'] as const,
  profile: ['driver', 'profile'] as const,
  map: ['driver', 'map'] as const,
  earnings: (month: string) => ['driver', 'earnings', month] as const,
};

/** Вход потерян или водитель больше не привязан: решает сервер, страница перезагружается. */
export class DriverAuthError extends Error {
  constructor() {
    super('driver session lost');
  }
}

export async function driverFetch<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { accept: 'application/json' },
  });
  if (response.status === 401 || response.status === 403) throw new DriverAuthError();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
}

const RELOAD_MARK = 'rahtis-driver-auth-reload';

/* Не чаще раза в минуту: если сервер и после перезагрузки отказывает, страница скажет почему сама. */
function reloadOnAuthLoss() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_MARK) ?? 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem(RELOAD_MARK, String(Date.now()));
  } catch {
    /* sessionStorage недоступен — перезагрузка всё равно нужна */
  }
  window.location.reload();
}

function makeClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (error instanceof DriverAuthError) reloadOnAuthLoss();
      },
    }),
    defaultOptions: {
      queries: {
        /* 15 секунд данные считаются свежими: быстрые переходы туда-обратно не дёргают сервер. */
        staleTime: 15_000,
        gcTime: MAX_AGE,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        /* Без сети запрос не ждёт её, а сразу отдаёт сохранённое. */
        networkMode: 'offlineFirst',
        retry: (count, error) => !(error instanceof DriverAuthError) && count < 2,
      },
    },
  });
}

/** Ключи сохранённых данных всех водителей, кроме этого. */
async function foreignKeys(driverId: string | null): Promise<string[]> {
  const all = await keys();
  return all.filter(
    (key): key is string => typeof key === 'string' && key.startsWith(KEY_PREFIX) && key !== KEY_PREFIX + driverId,
  );
}

/** Стереть данные вкладок в телефоне (выход, удаление аккаунта). */
export async function clearDriverData() {
  try {
    for (const key of await foreignKeys(null)) await del(key);
  } catch {
    /* IndexedDB недоступна — стирать нечего */
  }
}

export function DriverQueryProvider({
  driverId,
  me,
  children,
}: {
  driverId: string;
  /** driver_me с сервера: свежее сохранённого, кладётся сразу (счётчик сообщений, смена). */
  me: DriverMe;
  children: React.ReactNode;
}) {
  const [client] = useState(() => {
    const created = makeClient();
    created.setQueryData(driverKeys.me, me);
    return created;
  });

  const [persister] = useState(() =>
    createAsyncStoragePersister({
      key: KEY_PREFIX + driverId,
      throttleTime: 1000,
      storage: {
        getItem: async (key) => (await get<string>(key)) ?? null,
        setItem: (key, value) => set(key, value),
        removeItem: (key) => del(key),
      },
    }),
  );

  /* Данные прежнего водителя этого телефона — прочь (если выход прошёл без сети). */
  useEffect(() => {
    foreignKeys(driverId)
      .then((stale) => Promise.all(stale.map((key) => del(key))))
      .catch(() => {});
  }, [driverId]);

  /* Сервер перерисовал раскладку (router.refresh) — его driver_me свежее. */
  useEffect(() => {
    client.setQueryData(driverKeys.me, me);
  }, [client, me]);

  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{
        persister,
        maxAge: MAX_AGE,
        buster: BUSTER,
        /*
         * Сохраняется всё, у чего есть данные, — и после неудачного
         * обновления. По умолчанию библиотека хранит только удачные: без связи
         * фоновые обновления падали, и сохранённое стиралось как раз тогда,
         * когда нужно (проверено 07.12.2026).
         */
        dehydrateOptions: { shouldDehydrateQuery: (query) => query.state.data !== undefined },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}

/**
 * Обновить всё: данные вкладок и серверную часть открытого экрана (рейс,
 * заправка…). Вместо голого router.refresh() — после отметок, push и т. п.
 */
export function useDriverRefresh(): () => void {
  const client = useQueryClient();
  const router = useRouter();
  return useCallback(() => {
    void client.invalidateQueries({ queryKey: driverKeys.all });
    router.refresh();
  }, [client, router]);
}

/** Данные водителя (имя, машина, смена, непрочитанные) — для меню и вкладок. */
export function useDriverMe(): DriverMe | undefined {
  return useQuery({
    queryKey: driverKeys.me,
    queryFn: () => driverFetch<DriverMe>('/api/driver/me'),
    /* Счётчик сообщений: push обновляет сразу, это — подстраховка, пока экран открыт. */
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  }).data;
}

/** Поменять сохранённое на месте, пока сервер не ответил (прочитано, принято…). */
export function useDriverPatch() {
  const client = useQueryClient();
  return useCallback(
    <T,>(key: QueryKey, update: (old: T) => T) => {
      client.setQueryData<T>(key, (old) => (old === undefined ? old : update(old)));
    },
    [client],
  );
}
