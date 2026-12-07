'use client';

import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { DriverEarnings } from '@/lib/driverApp/earnings';
import { currentMonth, monthOf, shiftMonth } from '@/lib/driverApp/months';
import { driverFetch, driverKeys, useDriverMe } from '@/lib/driverApp/query';
import { upperFirst } from '@/lib/format';
import { useI18n } from '@/lib/i18n/provider';
import { DriverSkeleton } from '../../DriverSkeleton';

const earningsQuery = (month: string) => ({
  queryKey: driverKeys.earnings(month),
  queryFn: () => driverFetch<DriverEarnings>(`/api/driver/earnings?month=${month}`),
});

/**
 * Ansiot — сколько водитель заработал.
 *
 * Сверху крупно — сумма за месяц. Ниже дни, свежие сверху: у дня его
 * сумма и нарастающий итог месяца, под ним рейсы — с суммой, если деньги
 * считаются от рейса. Оговорка, что расчёт ориентировочный, — один раз,
 * под итогом: повторённая у каждой строки, она перестаёт читаться.
 *
 * Рисуется в телефоне (07.12.2026): месяц листается без сервера, прошлый
 * месяц подгружается заранее, пока водитель смотрит текущий.
 */
export function EarningsScreen() {
  const { t, m, f } = useI18n();
  const driver = useDriverMe();
  const client = useQueryClient();
  const asked = useSearchParams().get('month');

  /* «Сейчас» — по поясу компании водителя, как и сами дни заработка (22.11.2026; было по Хельсинки). */
  const current = currentMonth(driver?.company_country);
  /* Месяц из адреса (ссылка ?month=) — только при открытии; дальше листает сам экран. */
  const [chosen, setChosen] = useState<string | null>(() => asked);
  const month = monthOf(chosen, current);

  const { data: earnings } = useQuery({ ...earningsQuery(month), placeholderData: keepPreviousData });

  /* Прошлый месяц — заранее: «‹» открывает его сразу. */
  useEffect(() => {
    void client.prefetchQuery(earningsQuery(shiftMonth(month, -1)));
  }, [client, month]);

  if (!earnings) return <DriverSkeleton />;

  const monthLabel = (value: string) =>
    new Intl.DateTimeFormat(t.meta.intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(`${value}-01T12:00:00Z`),
    );
  const dayName = new Intl.DateTimeFormat(t.meta.intl, { weekday: 'short', timeZone: 'UTC' });
  const hours = (minutes: number) => m('driverApp.earnHours', { hours: f.decimal(minutes / 60, 1) });
  const step = 'flex h-11 w-11 items-center justify-center rounded-control border border-line text-xl';

  return (
    <main className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{t.driverApp.earnings}</h1>
        <nav className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setChosen(shiftMonth(month, -1))}
            className={step}
            aria-label={monthLabel(shiftMonth(month, -1))}
          >
            ‹
          </button>
          <span className="min-w-32 text-center text-[15px] font-semibold">{upperFirst(monthLabel(month))}</span>
          {month < current ? (
            <button
              type="button"
              onClick={() => setChosen(shiftMonth(month, 1))}
              className={step}
              aria-label={monthLabel(shiftMonth(month, 1))}
            >
              ›
            </button>
          ) : (
            <span className="h-11 w-11" />
          )}
        </nav>
      </header>

      <section className="rounded-card bg-ink px-5 py-5 text-surface">
        <p className="text-[15px] opacity-80">{t.driverApp.earningsMonth}</p>
        <p className="mt-1 font-mono text-4xl font-bold tracking-tight">{f.money(earnings.totalCents, earnings.currency)}</p>
        <p className="mt-2 text-[15px] opacity-80">
          {m('driverApp.earnTrips', { count: earnings.trips })} · {hours(earnings.workMinutes)}
        </p>
        {/* Договорённость «на руки»: оклад за месяц и пометка, что дни посчитаны по сменам. */}
        {earnings.agreed?.monthlyCents != null && (
          <p className="mt-2 text-[15px] opacity-80">
            {t.driverApp.earningsAgreedMonthly}: {f.money(earnings.agreed.monthlyCents, earnings.currency)}
          </p>
        )}
        {earnings.agreed?.byShifts && <p className="mt-1 text-[15px] opacity-80">{t.driverApp.earningsAgreedShifts}</p>}
        <p className="mt-3 text-xs leading-relaxed opacity-60">{t.pay.disclaimer}</p>
      </section>

      {!earnings.hasProfile && <p className="text-[15px] text-ink-muted">{t.driverApp.earningsNoPay}</p>}

      {earnings.days.length === 0 ? (
        <p className="py-10 text-center text-[17px] text-ink-muted">{t.driverApp.earningsEmpty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {earnings.days.map((day) => {
            const noon = new Date(`${day.date}T12:00:00Z`);
            return (
              <li key={day.date} className="overflow-hidden rounded-card border border-line bg-surface">
                <div className="flex items-baseline justify-between gap-3 px-4 pt-3.5">
                  <div>
                    <p className="text-[17px] font-semibold">
                      {upperFirst(dayName.format(noon))} {f.date(noon)}
                    </p>
                    <p className="text-[14px] text-ink-muted">{day.workMinutes > 0 && hours(day.workMinutes)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xl font-bold">
                      {day.amountCents == null ? '—' : `+${f.money(day.amountCents, day.currency)}`}
                    </p>
                    <p className="text-[13px] text-ink-muted">
                      {t.driverApp.earningsRunning} {f.money(day.runningCents, earnings.currency)}
                    </p>
                  </div>
                </div>

                {day.trips.length > 0 && (
                  <ul className="mt-3 divide-y divide-line border-t border-line">
                    {day.trips.map((trip) => (
                      <li key={trip.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                        <div className="min-w-0">
                          <p className="font-mono text-[15px] font-semibold">{trip.ref}</p>
                          <p className="truncate text-[14px] text-ink-muted">
                            {trip.routeFrom ?? '—'} → {trip.routeTo ?? '—'}
                            {trip.km != null && ` · ${f.number(trip.km)} km`}
                          </p>
                        </div>
                        {trip.amountCents != null && (
                          <span className="font-mono text-[16px] font-semibold">{f.money(trip.amountCents, day.currency)}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
