import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, EmptyState, Mono, Table, TableFrame, Td, Th, Tr } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import { getI18n, isLocale } from '@/lib/i18n';
import { loadPartnerData } from '@/lib/partnerProgram/load';
import { createClient } from '@/lib/supabase/server';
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
  const totals = await Promise.all(rows.map((row) => loadPartnerData(supabase, row.id)));
  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });

  return (
    <div className="flex flex-col gap-6">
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
                    <Td numeric>{data?.clients.filter((c) => c.attributed_at).length ?? 0}</Td>
                    <Td numeric>{f.eur(data?.balance.accrued_cents ?? 0)}</Td>
                    <Td numeric className="font-semibold">
                      {f.eur(data?.balance.balance_cents ?? 0)}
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

      <section id="new" className="scroll-mt-24">
        <h2 className="label-micro mb-3">{p.adminNew}</h2>
        <PartnerForm i18n={i18n} />
      </section>
    </div>
  );
}
