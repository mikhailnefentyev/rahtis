import Link from 'next/link';
import { Badge, Card, CardBody, EmptyState, Mono, Stat, StatRow, Table, TableFrame, Td, Th, Tr } from '@/components/ui';
import type { StatusTone } from '@/components/ui/tone';
import type { I18n } from '@/lib/i18n';
import type { PartnerData } from '@/lib/partnerProgram/load';

/**
 * Выписка партнёра-реселлера (26.11.2026): баланс, клиенты, итоги по
 * кварталам и месяцам, оплаченные платежи с комиссией, выплаты.
 *
 * Одна и та же у партнёра (/partner) и у оператора (/admin/partners/…):
 * цифры, о которых они договариваются, должны выглядеть одинаково.
 * companyHref — оператору название компании ведёт на её карточку.
 */

export const partnerStatusTone: Record<string, StatusTone> = {
  PENDING: 'warn',
  APPROVED: 'info',
  ACTIVE: 'live',
  REJECTED: 'danger',
  FROZEN: 'neutral',
};

export function PartnerStatement({
  i18n,
  data,
  companyHref,
}: {
  i18n: I18n;
  data: PartnerData;
  companyHref?: (companyId: string) => string;
}) {
  const { t, f } = i18n;
  const p = t.partnerProgram;
  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });
  /* Свои клиенты и клиенты подагентов (доля главного, 30.11.2026). */
  const names = data.names;
  const sub = t.partnerSub;
  const due = Math.max(data.balance.balance_cents, 0);
  const statusLabel = (status: string) => p.status[status as keyof typeof p.status] ?? status;

  const companyCell = (id: string, name: string) =>
    companyHref ? (
      <Link href={companyHref(id)} className="font-semibold text-accent hover:underline">
        {name}
      </Link>
    ) : (
      <span className="font-semibold">{name}</span>
    );

  return (
    <div className="flex flex-col gap-6">
      <StatRow>
        <Stat label={p.statDue} value={f.eur(due)} tone={due > 0 ? 'live' : 'neutral'} hint={p.statDueHint} />
        <Stat label={p.statAccrued} value={f.eur(data.balance.accrued_cents)} />
        <Stat label={p.statPaidOut} value={f.eur(data.balance.paid_out_cents)} />
        <Stat
          label={p.statBalance}
          value={f.eur(data.balance.balance_cents)}
          tone={data.balance.balance_cents < 0 ? 'danger' : 'neutral'}
          hint={data.balance.balance_cents < 0 ? p.negativeHint : undefined}
        />
      </StatRow>

      <section id="clients" className="scroll-mt-24">
        <TableFrame caption={`${p.clientsTitle} · ${data.clients.length}`}>
          {data.clients.length === 0 ? (
            <div className="p-4">
              <EmptyState title={p.noClients} />
            </div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>{p.colCompany}</Th>
                  <Th>{p.colCountry}</Th>
                  <Th>{p.colApproved}</Th>
                  <Th>{p.colStatus}</Th>
                  <Th>{p.colWindow}</Th>
                  <Th numeric>{p.colPaidNet}</Th>
                  <Th numeric>{p.colCommission}</Th>
                </tr>
              </thead>
              <tbody>
                {data.clients.map((c) => {
                  const total = data.byCompany.get(c.company_id);
                  return (
                    <Tr key={c.company_id}>
                      <Td>{c.attributed_at ? companyCell(c.company_id, c.name) : <span className="font-semibold">{c.name}</span>}</Td>
                      <Td>{region.of(c.country) ?? c.country}</Td>
                      <Td mono>{c.approved_on ? f.date(c.approved_on) : '—'}</Td>
                      <Td>
                        <Badge tone={partnerStatusTone[c.status] ?? 'neutral'}>{statusLabel(c.status)}</Badge>
                      </Td>
                      <Td mono>
                        {total?.window_start && total.window_end
                          ? `${f.date(total.window_start)} – ${f.date(previousDay(total.window_end))}`
                          : p.windowNotStarted}
                      </Td>
                      <Td numeric>{f.eur(total?.paid_net_cents ?? 0)}</Td>
                      <Td numeric className="font-semibold">
                        {f.eur(total?.commission_cents ?? 0)}
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </TableFrame>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section id="quarters" className="scroll-mt-24">
          <TableFrame caption={p.quartersTitle}>
            {data.quarters.length === 0 ? (
              <div className="p-4">
                <EmptyState title={p.noPayments} />
              </div>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>{p.colQuarter}</Th>
                    <Th numeric>{p.colPayments}</Th>
                    <Th numeric>{p.colPaidNet}</Th>
                    <Th numeric>{p.colCommission}</Th>
                  </tr>
                </thead>
                <tbody>
                  {data.quarters.map((q) => (
                    <Tr key={q.start}>
                      <Td mono>{q.label}</Td>
                      <Td numeric>{q.payments}</Td>
                      <Td numeric>{f.eur(q.paid_net_cents)}</Td>
                      <Td numeric className="font-semibold">
                        {f.eur(q.commission_cents)}
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </TableFrame>
        </section>

        <section id="months" className="scroll-mt-24">
          <TableFrame caption={p.monthsTitle}>
            {data.months.length === 0 ? (
              <div className="p-4">
                <EmptyState title={p.noPayments} />
              </div>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>{p.colPaidMonth}</Th>
                    <Th numeric>{p.colPayments}</Th>
                    <Th numeric>{p.colPaidNet}</Th>
                    <Th numeric>{p.colCommission}</Th>
                  </tr>
                </thead>
                <tbody>
                  {data.months.map((row) => (
                    <Tr key={row.start}>
                      <Td mono>{row.label}</Td>
                      <Td numeric>{row.payments}</Td>
                      <Td numeric>{f.eur(row.paid_net_cents)}</Td>
                      <Td numeric className="font-semibold">
                        {f.eur(row.commission_cents)}
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </TableFrame>
        </section>
      </div>

      <section id="payments" className="scroll-mt-24">
        <TableFrame caption={p.paymentsTitle}>
          {data.lines.length === 0 ? (
            <div className="p-4">
              <EmptyState title={p.noPayments} />
            </div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>{p.colPaidOn}</Th>
                  <Th>{p.colCompany}</Th>
                  <Th>{p.colFeeMonth}</Th>
                  <Th>{p.colKind}</Th>
                  <Th numeric>{p.colVehicles}</Th>
                  <Th numeric>{p.colNet}</Th>
                  <Th numeric>{p.colCommission}</Th>
                </tr>
              </thead>
              <tbody>
                {[...data.lines].reverse().map((line) => (
                  <Tr key={line.fee_id}>
                    <Td mono>{f.date(line.paid_on)}</Td>
                    <Td>
                      {names.get(line.company_id) ?? '—'}
                      {line.via && <span className="block text-[11px] text-ink-muted">{sub.via.replace('{name}', line.via)}</span>}
                    </Td>
                    <Td mono>{line.month.slice(0, 7)}</Td>
                    <Td>
                      {line.kind === 'ANNUAL' ? p.kindAnnual : p.kindMonth}
                      {/* Кредит-нота (26.11.2026): отрицательная строка в периоде записи. */}
                      {line.refund_of && <span className="text-danger"> · {p.kindRefund}</span>}
                    </Td>
                    <Td numeric>{line.active_vehicles}</Td>
                    <Td numeric className={line.net_cents < 0 ? 'text-danger' : undefined}>{f.eur(line.net_cents)}</Td>
                    <Td numeric className={line.in_window ? (line.commission_cents < 0 ? 'font-semibold text-danger' : 'font-semibold') : 'text-ink-faint'}>
                      {line.in_window ? f.eur(line.commission_cents) : p.outsideWindow}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </TableFrame>
      </section>

      <section id="payouts" className="scroll-mt-24">
        <TableFrame caption={p.payoutsTitle}>
          {data.payouts.length === 0 ? (
            <div className="p-4">
              <EmptyState title={p.noPayouts} />
            </div>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>{p.colPaidOn}</Th>
                  <Th>{p.colInvoice}</Th>
                  <Th numeric>{p.colAmount}</Th>
                </tr>
              </thead>
              <tbody>
                {data.payouts.map((o) => (
                  <Tr key={o.id}>
                    <Td mono>{f.date(o.paid_on)}</Td>
                    <Td>
                      <Mono>{o.partner_invoice_number}</Mono>
                    </Td>
                    <Td numeric className="font-semibold">
                      {f.eur(o.amount_cents)}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </TableFrame>
      </section>
    </div>
  );
}

/** «Как считается комиссия» — коротко, теми же условиями, что у партнёра. */
export function PartnerHowItWorks({ i18n, bps, months }: { i18n: I18n; bps: number; months: number }) {
  const { t, m, f } = i18n;
  const p = t.partnerProgram;
  return (
    <Card stripe="ok">
      <CardBody className="flex flex-col gap-2">
        <h2 className="text-[15px] font-semibold tracking-tight">{p.howTitle}</h2>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[13px] leading-relaxed text-ink-muted">
          <li>{m('partnerProgram.howRate', { rate: f.decimal(bps / 100, bps % 100 === 0 ? 0 : 2) })}</li>
          <li>{m('partnerProgram.howWindow', { months })}</li>
          <li>{p.howAnnual}</li>
          <li>{p.howStopped}</li>
          <li>{p.howRefund}</li>
          <li>{p.howPayout}</li>
        </ul>
      </CardBody>
    </Card>
  );
}

/** Окно хранится концом «не включая»; людям показываем последний день. */
function previousDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
