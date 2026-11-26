import Link from 'next/link';
import { Badge, Button, Card, CardBody, Mono, Table, TableFrame, Td, Th, Tr } from '@/components/ui';
import { buttonClass } from '@/components/ui/buttonClass';
import { issueCreditNoteAction, printCreditNoteAction, setCreditNoteRefundedAction } from '@/lib/billing/creditNoteActions';
import { refundableNet, unusedMonths, unusedMonthsNet } from '@/lib/billing/refunds';
import { setClosureRequestAction } from '@/lib/companies/closureActions';
import { todayInHelsinki } from '@/lib/dates';
import { getI18n, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import type { Company } from '@/types/db';

const input = 'rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink';

/**
 * Tilausmaksut ja hyvitykset на карточке компании (26.11.2026).
 *
 * Сборы подписки компании, кредит-ноты и пожелание закончить
 * пользование. По оплаченному сбору — форма кредит-ноты: сумма вручную
 * или «неиспользованные месяцы» годового плана; по кредит-ноте — отметка
 * «деньги возвращены» и PDF. Всё видимыми кнопками.
 */
export async function AdminSubscription({ locale, company, notice }: { locale: Locale; company: Company; notice?: string }) {
  if (company.client_of || company.kind === 'ADMIN') return null;

  const [{ t, f }, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const c = t.creditNotes;
  const k = t.closure;
  const [{ data: fees }, { data: notes }, { data: plans }, { data: closures }] = await Promise.all([
    supabase
      .from('carrier_subscription_fees')
      .select('id, month, kind, active_vehicles, net_cents, gross_cents, vat_bps, paid_at, invoices(number)')
      .eq('carrier_company_id', company.id)
      .order('month', { ascending: false })
      .limit(36),
    supabase
      .from('subscription_credit_notes')
      .select('id, number, fee_id, issued_on, net_cents, gross_cents, months, reason, file_path, refunded_on')
      .eq('company_id', company.id)
      .order('issued_on', { ascending: false }),
    supabase.from('carrier_annual_plans').select('fee_id, starts_on, ends_on, vehicles, cancelled_at').eq('company_id', company.id),
    supabase
      .from('company_closure_requests')
      .select('id, status, last_day, reason, requested_at, handled_at, operator_note')
      .eq('company_id', company.id)
      .order('requested_at', { ascending: false })
      .limit(3),
  ]);

  /* Таблицы ещё нет (миграция не выложена) — блока нет, карточка работает. */
  if (!fees) return null;

  const today = todayInHelsinki();
  const creditedBy = new Map<string, number[]>();
  for (const note of notes ?? []) creditedBy.set(note.fee_id, [...(creditedBy.get(note.fee_id) ?? []), note.net_cents]);
  const planBy = new Map((plans ?? []).filter((p) => p.fee_id).map((p) => [p.fee_id as string, p]));
  const monthLabel = (month: string) => `${Number(month.slice(5, 7))}/${month.slice(0, 4)}`;
  const day = (iso: string) => f.date(`${iso}T12:00:00Z`);
  const banner =
    notice === 'invalid' ? c.invalid : notice === 'failed' || notice === 'pdf' ? t.error.generic : null;

  return (
    <section id="subscription" className="mt-8 scroll-mt-24">
      <h2 className="label-micro mb-3">{c.adminTitle}</h2>
      {banner && (
        <Card stripe="danger" className="mb-3">
          <CardBody>
            <p className="text-[13px]">{banner}</p>
          </CardBody>
        </Card>
      )}
      <p className="mb-3 max-w-3xl text-[13px] leading-relaxed text-ink-muted">{c.adminLede}</p>

      {fees.length === 0 ? (
        <p className="text-[13px] text-ink-dim">{c.noFees}</p>
      ) : (
        <TableFrame>
          <Table>
            <thead>
              <tr>
                <Th>{c.colMonth}</Th>
                <Th>{c.colKind}</Th>
                <Th>{c.colInvoice}</Th>
                <Th numeric>{c.colNet}</Th>
                <Th numeric>{c.colGross}</Th>
                <Th>{c.colStatus}</Th>
                <Th numeric>{c.colRefundable}</Th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => {
                const left = refundableNet(fee.net_cents, creditedBy.get(fee.id) ?? []);
                const plan = fee.kind === 'ANNUAL' ? planBy.get(fee.id) : undefined;
                const unused = plan ? unusedMonths(plan, today) : 0;
                /* «Päätä vuosisopimus»: только у действующего плана, по умолчанию включено. */
                const planCheckbox =
                  plan && !plan.cancelled_at ? (
                    <label className="flex items-start gap-2 text-[13px]">
                      <input type="checkbox" name="cancel_plan" value="yes" defaultChecked className="mt-0.5" />
                      <span>
                        {c.cancelPlan}
                        <span className="block text-xs text-ink-faint">{c.cancelPlanHint}</span>
                      </span>
                    </label>
                  ) : null;
                const unusedNet = Math.min(unusedMonthsNet(fee.net_cents, unused), left);
                const invoice = fee.invoices as { number: string } | null;
                return (
                  <Tr key={fee.id}>
                    <Td mono>{monthLabel(fee.month)}</Td>
                    <Td>{fee.kind === 'ANNUAL' ? t.subscription.kindAnnual : t.subscription.kindMonth}</Td>
                    <Td mono>{invoice?.number ?? '—'}</Td>
                    <Td numeric>{f.eur(fee.net_cents)}</Td>
                    <Td numeric>{f.eur(fee.gross_cents)}</Td>
                    <Td>
                      <Badge tone={fee.paid_at ? 'ok' : 'warn'}>{fee.paid_at ? c.paid : c.unpaid}</Badge>
                    </Td>
                    <Td numeric>
                      {fee.paid_at && left > 0 ? (
                        <details className="text-left">
                          <summary className="cursor-pointer text-right font-semibold text-accent">
                            {f.eur(left)} · {c.issueTitle}
                          </summary>
                          <div className="mt-3 flex w-80 max-w-full flex-col gap-3">
                            <form action={issueCreditNoteAction} className="flex flex-col gap-2">
                              <input type="hidden" name="locale" value={locale} />
                              <input type="hidden" name="company_id" value={company.id} />
                              <input type="hidden" name="fee_id" value={fee.id} />
                              <input type="hidden" name="mode" value="amount" />
                              <label className="flex flex-col gap-1 text-[13px]">
                                <span className="label-micro">{c.amount}</span>
                                <input name="amount" required inputMode="decimal" className={input} placeholder={(left / 100).toFixed(2)} />
                                <span className="text-xs text-ink-faint">{c.amountHint.replace('{max}', f.eur(left))}</span>
                              </label>
                              <label className="flex flex-col gap-1 text-[13px]">
                                <span className="label-micro">{c.reason}</span>
                                <input name="reason" required minLength={3} maxLength={1000} className={input} />
                              </label>
                              {planCheckbox && (
                                <label className="flex flex-col gap-1 text-[13px]">
                                  <span className="label-micro">{c.lastDay}</span>
                                  <input type="date" name="last_day" defaultValue={today} className={input} />
                                </label>
                              )}
                              {planCheckbox}
                              <Button type="submit" size="sm" variant="primary">
                                {c.issue}
                              </Button>
                            </form>

                            {plan && unused > 0 && (
                              <form action={issueCreditNoteAction} className="flex flex-col gap-2 border-t border-line pt-3">
                                <input type="hidden" name="locale" value={locale} />
                                <input type="hidden" name="company_id" value={company.id} />
                                <input type="hidden" name="fee_id" value={fee.id} />
                                <input type="hidden" name="mode" value="unused" />
                                <p className="text-xs leading-relaxed text-ink-muted">
                                  {c.unusedHint
                                    .replace('{from}', day(plan.starts_on))
                                    .replace('{to}', day(plan.ends_on))
                                    .replace('{day}', day(today))
                                    .replace('{n}', String(unused))
                                    .replace('{amount}', f.eur(unusedNet))}
                                </p>
                                <label className="flex flex-col gap-1 text-[13px]">
                                  <span className="label-micro">{c.lastDay}</span>
                                  <input type="date" name="last_day" required defaultValue={today} className={input} />
                                </label>
                                <label className="flex flex-col gap-1 text-[13px]">
                                  <span className="label-micro">{c.reason}</span>
                                  <input name="reason" required minLength={3} maxLength={1000} className={input} />
                                </label>
                                {planCheckbox}
                                <Button type="submit" size="sm" variant="ghost">
                                  {c.useUnused}
                                </Button>
                              </form>
                            )}
                          </div>
                        </details>
                      ) : (
                        <span className="text-ink-dim">—</span>
                      )}
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </TableFrame>
      )}

      {(notes ?? []).length > 0 && (
        <TableFrame caption={c.notesTitle} className="mt-4">
          <Table>
            <thead>
              <tr>
                <Th>{c.colNumber}</Th>
                <Th>{c.colDate}</Th>
                <Th numeric>{c.colNet}</Th>
                <Th numeric>{c.colGross}</Th>
                <Th>{c.colReason}</Th>
                <Th>{c.colRefunded}</Th>
                <Th>{c.pdf}</Th>
              </tr>
            </thead>
            <tbody>
              {(notes ?? []).map((note) => (
                <Tr key={note.id}>
                  <Td mono>{note.number}</Td>
                  <Td mono>{day(note.issued_on)}</Td>
                  <Td numeric>−{f.eur(note.net_cents)}</Td>
                  <Td numeric>−{f.eur(note.gross_cents)}</Td>
                  <Td>
                    {note.reason}
                    {note.months ? <span className="text-ink-faint"> · {note.months}/12</span> : null}
                  </Td>
                  <Td>
                    {note.refunded_on ? (
                      <form action={setCreditNoteRefundedAction} className="flex items-center gap-2">
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="company_id" value={company.id} />
                        <input type="hidden" name="id" value={note.id} />
                        <input type="hidden" name="refunded" value="false" />
                        <span className="text-ok">{c.refundedOn.replace('{date}', day(note.refunded_on))}</span>
                        <button type="submit" className="text-[12px] text-ink-dim underline underline-offset-2">
                          {c.undoRefunded}
                        </button>
                      </form>
                    ) : (
                      <form action={setCreditNoteRefundedAction} className="flex flex-wrap items-center gap-2">
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="company_id" value={company.id} />
                        <input type="hidden" name="id" value={note.id} />
                        <input type="hidden" name="refunded" value="true" />
                        <input type="date" name="refunded_on" defaultValue={today} className={`${input} py-1`} />
                        <Button type="submit" size="sm" variant="ghost">
                          {c.markRefunded}
                        </Button>
                      </form>
                    )}
                  </Td>
                  <Td>
                    {note.file_path ? (
                      <Link href={`/${locale}/reports/credit-note/${note.id}`} className="text-accent hover:underline" prefetch={false}>
                        {c.pdf}
                      </Link>
                    ) : (
                      <form action={printCreditNoteAction}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="company_id" value={company.id} />
                        <input type="hidden" name="id" value={note.id} />
                        <Button type="submit" size="sm" variant="ghost">
                          {c.pdf}
                        </Button>
                      </form>
                    )}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableFrame>
      )}

      {(closures ?? []).length > 0 && (
        <Card className="mt-4">
          <CardBody className="flex flex-col gap-3">
            <h3 className="text-[13px] font-semibold">{k.adminTitle}</h3>
            {(closures ?? []).map((r) => (
              <div key={r.id} className="flex flex-col gap-2 border-t border-line pt-3 first:border-t-0 first:pt-0">
                <p className="text-[13px]">
                  <Mono className="text-ink-dim">{f.date(r.requested_at)}</Mono> ·{' '}
                  {k.colLastDay}: {r.last_day ? day(r.last_day) : k.asap}
                  {r.reason ? <span className="text-ink-muted"> · {r.reason}</span> : null}
                </p>
                {r.status === 'OPEN' ? (
                  <form action={setClosureRequestAction} className="flex flex-wrap items-end gap-2">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="company_id" value={company.id} />
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value="DONE" />
                    <label className="flex flex-col gap-1 text-[13px]">
                      <span className="label-micro">{k.adminNote}</span>
                      <input name="note" maxLength={2000} className={`${input} w-64 max-w-full`} />
                    </label>
                    <Button type="submit" size="sm" variant="primary">
                      {k.adminDone}
                    </Button>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
                    <Badge tone="neutral">
                      {r.status === 'DONE' && r.handled_at ? k.statusDone.replace('{date}', f.date(r.handled_at)) : k.cancel}
                    </Badge>
                    {r.operator_note && <span>{r.operator_note}</span>}
                    {r.status === 'DONE' && (
                      <form action={setClosureRequestAction}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="company_id" value={company.id} />
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="status" value="OPEN" />
                        <button type="submit" className={buttonClass({ size: 'sm', variant: 'ghost' })}>
                          {k.adminReopen}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </section>
  );
}
