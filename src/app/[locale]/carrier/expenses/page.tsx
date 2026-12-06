import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, EmptyState, Stat, StatRow, Table, TableFrame, Td, Th, Tr } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import { reimburseExpenseAction } from '@/lib/expenses/actions';
import { currentFuelMonth, nextMonth, parseFuelMonth } from '@/lib/fuel/month';
import { monthsBack } from '@/lib/fuel/fuel';
import { upperFirst } from '@/lib/format';
import { isLocale } from '@/lib/i18n';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { createClient } from '@/lib/supabase/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.driverApp.expense.carrierTitle };
}

type Row = {
  id: string;
  spent_at: string;
  category: 'PARKING' | 'TOLLS' | 'FERRY' | 'WASH' | 'FINE' | 'OTHER';
  amount_cents: number;
  vat_cents: number | null;
  currency: string;
  country: string | null;
  vendor: string | null;
  note: string | null;
  paid_by: 'COMPANY' | 'DRIVER';
  reimbursed_at: string | null;
  has_receipt: boolean;
  driver: string | null;
  plate: string | null;
};

/**
 * Расходы водителей за месяц (06.12.2026): что внесли в приложении, с
 * чеками. Сверху — сколько всего и сколько вернуть водителям, которые
 * платили сами; отметка «возмещено» — у строки.
 *
 * Суммы по валютам раздельно: стоянка в кронах и в евро не складываются
 * без курса, а перевозчику нужна сумма к выплате в той валюте, в
 * которой платил водитель.
 */
export default async function CarrierExpenses({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ month?: string }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();

  await requireRole(locale, 'CARRIER');
  const [{ t, f }, supabase] = await Promise.all([getViewerI18n(locale), createClient()]);
  const d = t.driverApp.expense;

  const current = currentFuelMonth();
  const month = parseFuelMonth(query.month);
  const from = `${month}-01`;
  const last = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).toISOString().slice(0, 10);
  const { data } = await supabase.rpc('carrier_driver_expenses', { p_from: from, p_to: last });
  const rows = (data ?? []) as unknown as Row[];

  const sum = (list: Row[]) => {
    const by = new Map<string, number>();
    for (const r of list) by.set(r.currency, (by.get(r.currency) ?? 0) + r.amount_cents);
    return [...by.entries()].map(([cur, cents]) => f.money(cents, cur)).join(' + ') || '—';
  };
  const owed = rows.filter((r) => r.paid_by === 'DRIVER' && !r.reimbursed_at);

  const monthLabel = new Intl.DateTimeFormat(t.meta.intl, { month: 'short', timeZone: 'UTC' });
  const monthLong = new Intl.DateTimeFormat(t.meta.intl, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const label = (m: string) => monthLabel.format(new Date(`${m}-15T00:00:00Z`));
  const prev = monthsBack(month, 2)[0];
  const base = `/${locale}/carrier/expenses`;

  return (
    <main className="cab-page">
      <h1 className="page-title">{d.carrierTitle}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{d.carrierLede}</p>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Link href={`${base}?month=${prev}`} className="text-[13px] text-accent">
          ‹ {label(prev)}
        </Link>
        <h2 className="text-[15px] font-semibold">{upperFirst(monthLong.format(new Date(`${month}-15T00:00:00Z`)))}</h2>
        {month < current && (
          <Link href={`${base}?month=${nextMonth(month)}`} className="text-[13px] text-accent">
            {label(nextMonth(month))} ›
          </Link>
        )}
      </div>

      <StatRow>
        <Stat label={d.title} value={sum(rows)} hint={String(rows.length)} />
        <Stat label={d.toReimburse} value={sum(owed)} hint={owed.length ? String(owed.length) : undefined} />
      </StatRow>

      {rows.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={d.carrierTitle} description={d.none} />
        </div>
      ) : (
        <TableFrame className="mt-6">
          <Table>
            <thead>
              <tr>
                <Th>{t.fuel.colDate}</Th>
                <Th>{t.fuel.colDriver}</Th>
                <Th>{t.fuel.colVehicle}</Th>
                <Th>{d.colCategory}</Th>
                <Th numeric>{d.amount}</Th>
                <Th numeric>{d.colVat}</Th>
                <Th>{d.colVendor}</Th>
                <Th>{d.paidBy}</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Tr key={r.id}>
                  <Td mono>{f.date(r.spent_at)}</Td>
                  <Td className="min-w-[96px] whitespace-normal">{r.driver ?? '—'}</Td>
                  <Td mono>{r.plate ?? '—'}</Td>
                  <Td>
                    {d.category[r.category] ?? r.category}
                    {r.note && <span className="block max-w-[180px] text-[11px] whitespace-normal text-ink-dim">{r.note}</span>}
                  </Td>
                  <Td numeric>{f.money(r.amount_cents, r.currency)}</Td>
                  <Td numeric>{r.vat_cents != null ? f.money(r.vat_cents, r.currency) : '—'}</Td>
                  <Td className="max-w-[170px] whitespace-normal">
                    {r.vendor ?? ''}
                    {r.country && <span className="block text-[11px] text-ink-dim">{r.country}</span>}
                  </Td>
                  <Td>
                    {r.paid_by === 'COMPANY' ? (
                      d.paidCompany
                    ) : r.reimbursed_at ? (
                      <Badge tone="ok">{d.reimbursed}</Badge>
                    ) : (
                      <Badge tone="warn">{d.toReimburse}</Badge>
                    )}
                  </Td>
                  <Td className="px-2">
                    {r.has_receipt && (
                      <a href={`/api/expenses/receipt/${r.id}`} target="_blank" rel="noreferrer" className="mb-1 block text-[12px] text-accent">
                        {t.fuel.receipt}
                      </a>
                    )}
                    {r.paid_by === 'DRIVER' && (
                      <form action={reimburseExpenseAction}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="done" value={r.reimbursed_at ? '0' : '1'} />
                        <button type="submit" className="text-[12px] text-accent hover:underline">
                          {r.reimbursed_at ? d.undoReimbursed : d.markReimbursed}
                        </button>
                      </form>
                    )}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableFrame>
      )}
    </main>
  );
}
