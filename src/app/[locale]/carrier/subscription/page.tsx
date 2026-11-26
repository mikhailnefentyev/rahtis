import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Card, CardBody, Stat, StatRow, Table, TableFrame, Td, Th, Tr } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import {
  ANNUAL_DISCOUNT_BPS,
  annualPlanStart,
  freeUntil,
  ladderStepLabel,
  ON_REQUEST_FROM,
  SUBSCRIPTION_LADDER,
  subscriptionLadderCents,
  subscriptionMonthCharged,
} from '@/lib/config';
import { isLocale } from '@/lib/i18n';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { AnnualForm } from './AnnualForm';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.subscription.title };
}

/* Первая версия условий с оплатой года вперёд — та же, что app.annual_terms_version(). */
const ANNUAL_TERMS_VERSION = 21;

/**
 * Абонемент перевозчика: цена (первая машина бесплатно), сколько машин работало в этом месяце
 * и примерная сумма, оплата года вперёд (−10 %) и начисления.
 */
export default async function SubscriptionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const viewer = await requireRole(locale, 'CARRIER');
  const company = viewer.company!;
  const [{ t, f }, supabase] = await Promise.all([getViewerI18n(locale), createClient()]);
  const s = t.subscription;
  const admin = createAdminClient();

  const now = new Date();
  const helsinki = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit' }).format(now);
  const monthStart = `${helsinki}-01`;
  const [y, m] = helsinki.split('-').map(Number);
  const nextMonth = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, '0')}-01`;
  /* Последний день месяца — граница, по которой база решает, покрыт ли месяц годом и бесплатным периодом. */
  const monthEnd = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  /*
   * Машины в использовании за месяц — из базы, тем же правилом, что и сбор
   * (24.11.2026): не только с закрытым рейсом, а любая, которой в этом
   * месяце пользовались в RAHTIS (public.carrier_vehicles_in_use →
   * app.vehicles_in_use). Служебным клиентом: функция открыта только ему.
   */
  const [{ data: inUse, error: inUseError }, { data: fees }, { data: plans }, { data: terms }, { data: credits }] = await Promise.all([
    admin.rpc('carrier_vehicles_in_use', { p_company_id: company.id, p_month: monthStart }),
    supabase
      .from('carrier_subscription_fees')
      .select('id, month, kind, active_vehicles, net_cents, gross_cents, vat_bps')
      .eq('carrier_company_id', company.id)
      .order('month', { ascending: false })
      .limit(24),
    supabase.from('carrier_annual_plans').select('id, vehicles, starts_on, ends_on, cancelled_at').eq('company_id', company.id).order('starts_on', { ascending: false }),
    admin.from('legal_documents').select('version').eq('kind', 'TERMS').eq('status', 'ACTIVE').maybeSingle(),
    /* Hyvityslaskut (26.11.2026): свои кредит-ноты по RLS; до миграции — пусто. */
    supabase
      .from('subscription_credit_notes')
      .select('id, number, issued_on, net_cents, gross_cents, reason, file_path, refunded_on')
      .eq('company_id', company.id)
      .order('issued_on', { ascending: false }),
  ]);

  /* База недоступна или миграция ещё не выложена — оценка 0, страница работает. */
  if (inUseError) console.error(inUseError);
  const active = inUse ?? 0;
  /* Переведённым с подряда сбор — с 1.1.2027 (companies.subscription_fees_from); год вперёд — не раньше. */
  const feesFrom = company.subscription_fees_from ?? null;
  const pendingStart = feesFrom && !subscriptionMonthCharged(monthStart, feesFrom) ? feesFrom : null;
  const plan = (plans ?? []).find((p) => !p.cancelled_at && p.ends_on >= monthStart) ?? null;

  /*
   * Экран повторяет базу (22.11.2026), а не считает по-своему.
   *
   * Сумма месяца — как в issue_monthly_subscriptions: машины, покрытые
   * оплаченным годом (он должен покрывать месяц целиком), в сбор не входят;
   * в бесплатный период и до начала начислений сбора нет. Прежде при годе
   * на 5 машин и 5 работавших экран показывал 59,60 €, а начислялось 0.
   *
   * Начало года вперёд — как в carrier_annual_plan_create: следующий месяц,
   * но после бесплатного периода и не раньше начала начислений. Прежде
   * форма обещала год с 1.12, когда база начинала его с 1.1.
   */
  const free = freeUntil(company.approved_at ?? null);
  const covering = (plans ?? []).find((p) => !p.cancelled_at && p.starts_on <= monthStart && p.ends_on >= monthEnd) ?? null;
  const covered = Math.min(active, covering?.vehicles ?? 0);
  const charged = subscriptionMonthCharged(monthStart, feesFrom) && !(free && free >= monthEnd);
  const estimate = charged ? subscriptionLadderCents(active) - subscriptionLadderCents(covered) : 0;
  const afterFree =
    free && free >= nextMonth
      ? new Date(Date.UTC(Number(free.slice(0, 4)), Number(free.slice(5, 7)), 1)).toISOString().slice(0, 10)
      : nextMonth;
  /* База переносит год на начало начислений, только когда оно позже; в середине месяца — на его первое число. */
  const annualStart = feesFrom && feesFrom > afterFree ? annualPlanStart(afterFree, feesFrom) : afterFree;
  const annualOpen = (terms?.version ?? 0) >= ANNUAL_TERMS_VERSION;
  const date = (iso: string) => f.date(`${iso}T12:00:00Z`);
  const examples = [2, 5, 10, 20];

  return (
    <main className="cab-page">
      <h1 className="page-title">{s.title}</h1>
      <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-ink-muted">{s.lede}</p>

      {pendingStart && (
        <Card className="mt-6 max-w-3xl">
          <CardBody>
            <p className="text-[13px]">{s.feesFrom.replace('{date}', date(pendingStart))}</p>
          </CardBody>
        </Card>
      )}

      <div className="mt-6">
        <StatRow>
          <Stat label={s.activeNow} value={String(active)} hint={s.activeHint} />
          <Stat label={s.estimateNow} value={f.eur(estimate)} hint={active >= ON_REQUEST_FROM ? s.estimateLarge : s.vatExcl} />
          <Stat label={s.planNow} value={plan ? String(plan.vehicles) : '—'} hint={plan ? `${date(plan.starts_on)}–${date(plan.ends_on)}` : s.noPlan} />
        </StatRow>
      </div>

      <div className="mt-6 grid max-w-5xl gap-4 lg:grid-cols-2">
        <TableFrame caption={s.ladderTitle}>
          <Table>
            <thead>
              <tr>
                <Th>{s.colVehicles}</Th>
                <Th numeric>{s.colPrice}</Th>
              </tr>
            </thead>
            <tbody>
              {SUBSCRIPTION_LADDER.map((step) => (
                <Tr key={step.from}>
                  <Td>{ladderStepLabel(step)}</Td>
                  <Td numeric>{step.cents === 0 ? s.free : f.eur(step.cents)}</Td>
                </Tr>
              ))}
              <Tr>
                <Td>{s.fromN.replace('{n}', String(ON_REQUEST_FROM))}</Td>
                <Td numeric>{s.onRequest}</Td>
              </Tr>
            </tbody>
          </Table>
        </TableFrame>
        <TableFrame caption={s.examplesTitle}>
          <Table>
            <thead>
              <tr>
                <Th>{s.colVehicles}</Th>
                <Th numeric>{s.colMonth}</Th>
                <Th numeric>{s.colAverage}</Th>
              </tr>
            </thead>
            <tbody>
              {examples.map((n) => (
                <Tr key={n}>
                  <Td>{n}</Td>
                  <Td numeric>{f.eur(subscriptionLadderCents(n))}</Td>
                  <Td numeric>{f.eur(Math.round(subscriptionLadderCents(n) / n))}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableFrame>
      </div>
      <p className="mt-2 max-w-3xl text-[12px] leading-relaxed text-ink-dim">{s.ladderNote.replace('{pct}', String(ANNUAL_DISCOUNT_BPS / 100))}</p>

      <div className="mt-6 max-w-3xl">
        {plan ? (
          <Card>
            <CardBody>
              <p className="text-[13px]">
                {s.planActive.replace('{n}', String(plan.vehicles)).replace('{from}', date(plan.starts_on)).replace('{to}', date(plan.ends_on))}
              </p>
            </CardBody>
          </Card>
        ) : annualOpen ? (
          <AnnualForm suggested={active} startsOn={date(annualStart)} />
        ) : (
          <Card>
            <CardBody>
              <p className="text-[13px] text-ink-muted">{s.annualSoon}</p>
            </CardBody>
          </Card>
        )}
      </div>

      {(fees ?? []).length > 0 && (
        <TableFrame caption={s.feesTitle} className="mt-6 max-w-5xl">
          <Table>
            <thead>
              <tr>
                <Th>{s.colPeriod}</Th>
                <Th>{s.colKind}</Th>
                <Th numeric>{s.colVehicles}</Th>
                <Th numeric>{s.colNet}</Th>
                <Th numeric>{s.colGross}</Th>
              </tr>
            </thead>
            <tbody>
              {(fees ?? []).map((fee) => (
                <Tr key={fee.id}>
                  <Td mono>{`${Number(fee.month.slice(5, 7))}/${fee.month.slice(0, 4)}`}</Td>
                  <Td>
                    <Badge tone={fee.kind === 'ANNUAL' ? 'ok' : 'neutral'}>{fee.kind === 'ANNUAL' ? s.kindAnnual : s.kindMonth}</Badge>
                  </Td>
                  <Td numeric>{fee.active_vehicles}</Td>
                  <Td numeric>{f.eur(fee.net_cents)}</Td>
                  <Td numeric>{f.eur(fee.gross_cents)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableFrame>
      )}

      {(credits ?? []).length > 0 && (
        <TableFrame caption={t.creditNotes.carrierTitle} className="mt-6 max-w-5xl">
          <p className="px-4 pt-3 text-[12px] leading-relaxed text-ink-dim">{t.creditNotes.carrierHint}</p>
          <Table>
            <thead>
              <tr>
                <Th>{t.creditNotes.colNumber}</Th>
                <Th>{t.creditNotes.colDate}</Th>
                <Th>{t.creditNotes.colReason}</Th>
                <Th numeric>{s.colNet}</Th>
                <Th numeric>{s.colGross}</Th>
                <Th>{t.creditNotes.colRefunded}</Th>
                <Th>{t.creditNotes.pdf}</Th>
              </tr>
            </thead>
            <tbody>
              {(credits ?? []).map((note) => (
                <Tr key={note.id}>
                  <Td mono>{note.number}</Td>
                  <Td mono>{date(note.issued_on)}</Td>
                  <Td>{note.reason}</Td>
                  <Td numeric>−{f.eur(note.net_cents)}</Td>
                  <Td numeric>−{f.eur(note.gross_cents)}</Td>
                  <Td>
                    <Badge tone={note.refunded_on ? 'ok' : 'warn'}>
                      {note.refunded_on ? t.creditNotes.refundedOn.replace('{date}', date(note.refunded_on)) : t.creditNotes.notRefunded}
                    </Badge>
                  </Td>
                  <Td>
                    {note.file_path ? (
                      <Link href={`/${locale}/reports/credit-note/${note.id}`} prefetch={false} className="text-accent hover:underline">
                        {t.creditNotes.pdf}
                      </Link>
                    ) : (
                      '—'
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
