import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, EmptyState, Mono, Table, TableFrame, Td, Th, Tr } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import { getI18n, isLocale } from '@/lib/i18n';
import { loadPartnerData } from '@/lib/partnerProgram/load';
import { KPI_KEYS, loadPartnerWork } from '@/lib/partnerProgram/work';
import { createClient } from '@/lib/supabase/server';
import { PartnerCalculator } from '@/components/domain/PartnerCalculator';
import { PartnerApplications } from './Applications';
import { PartnerForm } from './PartnerForm';

/**
 * Партнёры-реселлеры глазами оператора (26.11.2026): список с балансом,
 * переход в карточку, форма нового партнёра — видимая, внизу страницы.
 */
export default async function AdminPartnersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  await requireRole(locale, 'ADMIN');
  const [i18n, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const { t, f } = i18n;
  const p = t.partnerProgram;

  const [{ data: partners }, { data: applications }] = await Promise.all([
    supabase.from('partners').select('*').order('legal_name'),
    /* Заявки в программу (30.11.2026): новые и последние решённые. */
    supabase.from('partner_applications').select('*').order('created_at', { ascending: false }).limit(100),
  ]);
  const rows = partners ?? [];
  /* Партнёров единицы — баланс каждого тем же расчётом, что у него в кабинете. */
  const [totals, works] = await Promise.all([
    Promise.all(rows.map((row) => loadPartnerData(supabase, row.id))),
    /* Выполнение плана этого месяца (30.11.2026). */
    Promise.all(rows.map((row) => loadPartnerWork(supabase, row.id, 1))),
  ]);
  const w = t.partnerWork;
  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });

  return (
    /* cab-page — отступы от краёв, как у остальных разделов (проверка вёрстки 30.11.2026). */
    <main className="cab-page cab-page--wide flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{p.adminTitle}</h1>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{p.adminIntro}</p>
        </div>
        <a href="#new" className="text-[13px] font-semibold text-accent hover:underline">
          + {p.adminNew}
        </a>
      </header>

      <PartnerApplications i18n={i18n} applications={applications ?? []} />

      <TableFrame caption={p.adminTitle}>
        {rows.length === 0 ? (
          <div className="p-4">
            <EmptyState title={p.adminEmpty} />
          </div>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>{p.colPartner}</Th>
                <Th>{p.fieldCode}</Th>
                <Th>{p.colCountry}</Th>
                <Th numeric>{p.fieldRate}</Th>
                <Th numeric>{p.colClients}</Th>
                <Th numeric>{p.statAccrued}</Th>
                <Th numeric>{p.statBalance}</Th>
                <Th>{w.colThisMonth}</Th>
                <Th>{p.colStatus}</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const data = totals[index];
                return (
                  <Tr key={row.id}>
                    <Td>
                      <Link href={`/${locale}/admin/partners/${row.id}`} className="font-semibold text-accent hover:underline">
                        {row.legal_name}
                      </Link>
                    </Td>
                    <Td>
                      <Mono>{row.code}</Mono>
                    </Td>
                    <Td>{region.of(row.country) ?? row.country}</Td>
                    <Td numeric>{f.decimal(row.commission_bps / 100, row.commission_bps % 100 === 0 ? 0 : 2)} %</Td>
                    {/* Данные не прочитались целиком — прочерк, а не ноль (F5, 08.12.2026). */}
                    <Td numeric>{data ? data.clients.filter((c) => c.attributed_at).length : '—'}</Td>
                    <Td numeric>{data ? f.eur(data.balance.accrued_cents) : '—'}</Td>
                    <Td numeric className="font-semibold">
                      {data ? f.eur(data.balance.balance_cents) : '—'}
                    </Td>
                    <Td>
                      {/* Предложения · встречи · компании · машины: факт / план; не дотянул — красным. */}
                      <span className="flex flex-wrap gap-x-2 text-[12px] tabular-nums">
                        {KPI_KEYS.map((key) => {
                          const work = works[index];
                          const done = work?.months[0]?.[key] ?? 0;
                          const goal = work?.targets[key] ?? null;
                          return (
                            <span key={key} title={{ offers: w.kpiOffers, meetings: w.kpiMeetings, companies: w.kpiCompanies, vehicles: w.kpiVehicles }[key]} className={goal !== null && done < goal ? 'text-danger' : undefined}>
                              {done}
                              {goal !== null ? `/${goal}` : ''}
                            </span>
                          );
                        })}
                      </span>
                    </Td>
                    <Td>
                      <Badge tone={row.active ? 'live' : 'neutral'}>{row.active ? p.active : p.inactiveBadge}</Badge>
                    </Td>
                    <Td>
                      <Link href={`/${locale}/admin/partners/${row.id}`} className="text-[13px] font-semibold text-accent hover:underline">
                        {p.adminOpen}
                      </Link>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </TableFrame>

      {/* Калькулятор для переговоров с представителями (30.11.2026). */}
      <PartnerCalculator mode="admin" />

      <section id="new" className="scroll-mt-24">
        <h2 className="label-micro mb-3">{p.adminNew}</h2>
        <PartnerForm i18n={i18n} />
      </section>
    </main>
  );
}
