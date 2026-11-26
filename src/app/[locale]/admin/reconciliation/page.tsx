import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Button, Card, CardBody, Mono, Stat, StatRow, Table, TableFrame, Td, Th, Tr } from '@/components/ui';
import { buttonClass } from '@/components/ui/buttonClass';
import { AdminError } from '@/components/layout/AdminError';
import { requireRole } from '@/lib/auth/guard';
import { todayInHelsinki } from '@/lib/dates';
import { getI18n, isLocale } from '@/lib/i18n';
import { setReconciledAction } from '@/lib/reconciliation/actions';
import { loadReconciliation } from '@/lib/reconciliation/load';
import { previousMonth } from '@/lib/reconciliation/summary';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t.reconciliation.title };
}

const input = 'rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink';

/**
 * Kuukauden täsmäytys (26.11.2026): живые цифры прошлого месяца — сборы
 * подписки, просрочка, кредит-ноты без возврата, балансы партнёров и
 * квартальные выписки, новые заявки на интеграцию, пожелания закончить
 * пользование — с кнопками перехода к каждому списку и кнопкой
 * «Merkitse täsmäytetyksi» (кто и когда). Те же цифры уходят письмом
 * 5-го числа (lib/reconciliation/remind.ts).
 */
export default async function ReconciliationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ month?: string; error?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireRole(locale, 'ADMIN');
  const { month: requested, error: failure } = await searchParams;

  const { t, f } = await getI18n(locale);
  const r = t.reconciliation;
  const today = todayInHelsinki();
  const fallback = previousMonth(today);
  const month = requested && /^\d{4}-\d{2}$/.test(requested) && `${requested}-01` <= `${today.slice(0, 7)}-01` ? `${requested}-01` : fallback;

  const data = await loadReconciliation(month, today);
  const s = data.summary;
  const label = `${Number(month.slice(5, 7))}/${month.slice(0, 4)}`;
  const amount = (c: { count: number; cents: number }) => `${f.number(c.count)} · ${f.eur(c.cents)}`;
  const jump = (href: string, text: string) => (
    <Link href={href} className={buttonClass({ size: 'sm', variant: 'default' })}>
      {text}
    </Link>
  );

  return (
    <main className="cab-page cab-page--wide">
      <AdminError locale={locale} code={failure} />
      <h1 className="page-title">{r.title}</h1>
      <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-ink-muted">{r.lede}</p>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <form className="flex items-end gap-2">
          <label className="flex flex-col gap-1 text-[13px]">
            <span className="label-micro">{t.creditNotes.colMonth}</span>
            <input type="month" name="month" defaultValue={month.slice(0, 7)} max={today.slice(0, 7)} className={input} />
          </label>
          <Button type="submit" size="sm" variant="default">
            {r.show}
          </Button>
        </form>
        <Badge tone={data.reconciled ? 'ok' : s.attention > 0 ? 'warn' : 'neutral'}>
          {data.reconciled ? r.markedBy.replace('{date}', f.dateTime(data.reconciled.at)).replace('{who}', data.reconciled.by ?? '—') : s.attention > 0 ? r.attention.replace('{count}', String(s.attention)) : r.allClear}
        </Badge>
      </div>

      <section className="mt-6">
        <h2 className="mb-3 text-[13px] font-semibold tracking-tight">{r.feesTitle.replace('{month}', label)}</h2>
        <StatRow>
          <Stat label={r.feesAll} value={amount(s.fees.all)} />
          <Stat label={r.feesInvoiced} value={amount(s.fees.invoiced)} />
          <Stat label={r.feesNotInvoiced} value={amount(s.fees.notInvoiced)} tone={s.fees.notInvoiced.count > 0 ? 'warn' : undefined} />
          <Stat label={r.feesPaid} value={amount(s.fees.paid)} tone="ok" hint={`${r.feesCovered}: ${f.number(s.fees.covered)}`} />
        </StatRow>
        <div className="mt-4">
          <StatRow>
            <Stat label={r.overdue} value={amount(s.overdue)} tone={s.overdue.count > 0 ? 'danger' : undefined} />
            <Stat label={r.creditNotes} value={amount(s.creditNotes)} tone={s.creditNotes.count > 0 ? 'warn' : undefined} />
            <Stat
              label={r.integrations}
              value={s.integrationsNew === null ? r.unavailable : f.number(s.integrationsNew)}
              tone={(s.integrationsNew ?? 0) > 0 ? 'warn' : undefined}
            />
            <Stat label={r.closures} value={f.number(s.closuresOpen)} tone={s.closuresOpen > 0 ? 'warn' : undefined} />
          </StatRow>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {jump(`/${locale}/admin/billing`, r.openBilling)}
          {jump(`/${locale}/admin/partners`, r.openPartners)}
          {s.integrationsNew !== null && jump(`/${locale}/admin/integrations`, r.openIntegrations)}
        </div>
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-2">
        <TableFrame caption={r.partnersTitle}>
          <p className="px-4 pt-3 text-[12px] text-ink-dim">
            {s.quarterClosed ? r.partnersDue.replace('{count}', String(s.partnersDue.length)) : r.partnersNotQuarter}
          </p>
          {s.partners.length === 0 ? (
            <p className="p-4 text-[13px] text-ink-dim">{r.partnersNone}</p>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>{t.partnerProgram.colPartner}</Th>
                  <Th numeric>{t.partnerProgram.statBalance}</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {s.partners.map((p) => (
                  <Tr key={p.id}>
                    <Td>
                      <span className="font-semibold">{p.name}</span> <Mono className="text-ink-dim">{p.code}</Mono>
                      {s.partnersDue.some((d) => d.id === p.id) && (
                        <span className="ml-2">
                          <Badge tone="warn">{t.partnerProgram.statDue}</Badge>
                        </span>
                      )}
                    </Td>
                    <Td numeric className={p.balance_cents < 0 ? 'text-danger' : 'font-semibold'}>
                      {f.eur(p.balance_cents)}
                    </Td>
                    <Td>
                      <Link href={`/${locale}/admin/partners/${p.id}`} className="text-accent hover:underline">
                        {t.partnerProgram.adminOpen}
                      </Link>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </TableFrame>

        <TableFrame caption={t.closure.adminTitle}>
          {data.closures.length === 0 ? (
            <p className="p-4 text-[13px] text-ink-dim">{t.closure.adminNone}</p>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>{t.closure.colCompany}</Th>
                  <Th>{t.closure.colRequested}</Th>
                  <Th>{t.closure.colLastDay}</Th>
                </tr>
              </thead>
              <tbody>
                {data.closures.map((c) => (
                  <Tr key={c.id}>
                    <Td>
                      <Link href={`/${locale}/admin/company/${c.company_id}#subscription`} className="font-semibold text-accent hover:underline">
                        {c.company_name}
                      </Link>
                    </Td>
                    <Td mono>{f.date(c.requested_at)}</Td>
                    <Td mono>{c.last_day ? f.date(`${c.last_day}T12:00:00Z`) : t.closure.asap}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </TableFrame>
      </section>

      <Card className="mt-8 max-w-3xl" stripe={data.reconciled ? 'ok' : 'warn'}>
        <CardBody className="flex flex-col gap-3">
          {data.reconciled ? (
            <>
              <p className="text-[13px] font-semibold">
                {r.markedBy.replace('{date}', f.dateTime(data.reconciled.at)).replace('{who}', data.reconciled.by ?? '—')}
              </p>
              {data.reconciled.note && <p className="text-[13px] text-ink-muted">{data.reconciled.note}</p>}
              <form action={setReconciledAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="month" value={month} />
                <input type="hidden" name="done" value="false" />
                <Button type="submit" size="sm" variant="ghost">
                  {r.unmark}
                </Button>
              </form>
            </>
          ) : (
            <form action={setReconciledAction} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="month" value={month} />
              <input type="hidden" name="done" value="true" />
              <p className="w-full text-[13px] text-ink-muted">{r.notReconciled}</p>
              <label className="flex flex-col gap-1 text-[13px]">
                <span className="label-micro">{r.note}</span>
                <input name="note" maxLength={1000} className={`${input} w-80 max-w-full`} />
              </label>
              <Button type="submit" size="sm" variant="primary">
                {r.mark} · {label}
              </Button>
            </form>
          )}
        </CardBody>
      </Card>
    </main>
  );
}
