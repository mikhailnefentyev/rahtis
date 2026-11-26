import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, buttonClass, Card, CardBody, CardHeader, CardTitle, EmptyState, Stat, StatRow } from '@/components/ui';
import { loadAccountingInvoices } from '@/lib/accounting/load';
import { groupsForCountry, programName, type IntegrationStatus } from '@/lib/accounting/programs';
import { JOURNAL_COLUMNS } from '@/lib/accounting/salesJournal';
import { INTEGRATION_STATUS_TONE } from '@/lib/accounting/statusTone';
import { requireRole } from '@/lib/auth/guard';
import { upperFirst } from '@/lib/format';
import { monthsBack } from '@/lib/fuel/fuel';
import { currentFuelMonth, nextMonth, parseFuelMonth } from '@/lib/fuel/month';
import { isLocale } from '@/lib/i18n';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { createClient } from '@/lib/supabase/server';
import { IntegrationRequestForm } from './IntegrationRequestForm';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.accounting.title };
}

/**
 * Kirjanpito — бухгалтерия перевозчика (26.11.2026).
 *
 * Сверху — выгрузки за месяц: журнал продаж CSV, Finvoice 3.0 и Peppol UBL
 * в ZIP (маршрут ./export). Счета те же, что на странице «Laskut» и на
 * страницах объектов: их RAHTIS выставил от имени перевозчика. Итоги месяца
 * — по валютам, чтобы было видно, что попадёт в файл.
 *
 * Ниже — заявки на прямую интеграцию с бухгалтерской программой: форма и
 * список своих заявок со статусом и ответом оператора.
 */
export default async function AccountingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ month?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const viewer = await requireRole(locale, 'CARRIER');
  const company = viewer.company!;

  const [{ t, f }, supabase, query] = await Promise.all([getViewerI18n(locale), createClient(), searchParams]);
  const a = t.accounting;
  const month = parseFuelMonth(query.month);
  const current = currentFuelMonth();

  const [invoices, { data: requests }] = await Promise.all([
    loadAccountingInvoices(supabase, company.id, month),
    supabase
      .from('accounting_integration_requests')
      .select('id, program, program_other, scopes, contact_name, contact_email, comment, status, operator_note, created_at, status_changed_at')
      .eq('company_id', company.id)
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  /* Итоги по валютам: счета в разных валютах не складываются. */
  const totals = new Map<string, { net: number; vat: number; gross: number }>();
  for (const inv of invoices) {
    const s = totals.get(inv.currency) ?? { net: 0, vat: 0, gross: 0 };
    s.net += Number(inv.net_cents);
    s.vat += Number(inv.vat_cents);
    s.gross += Number(inv.total_cents);
    totals.set(inv.currency, s);
  }
  const credits = invoices.filter((i) => Number(i.total_cents) < 0).length;
  const money = (pick: 'net' | 'vat' | 'gross') =>
    totals.size === 0 ? '—' : [...totals].map(([cur, s]) => f.money(s[pick], cur)).join(' · ');

  const base = `/${locale}/carrier/accounting`;
  const monthLong = new Intl.DateTimeFormat(t.meta.intl, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const monthShort = new Intl.DateTimeFormat(t.meta.intl, { month: 'short', timeZone: 'UTC' });
  const label = (m: string) => monthShort.format(new Date(`${m}-15T00:00:00Z`));
  const prev = monthsBack(month, 2)[0];
  const exportHref = (format: string) => `${base}/export?format=${format}&month=${month}`;

  const regions = new Intl.DisplayNames([t.meta.intl], { type: 'region' });
  const groups = groupsForCountry(company.country).map((g) => ({
    label: g.countries.map((c) => regions.of(c) ?? c).join(' · '),
    programs: g.programs,
  }));

  const downloads = [
    { format: 'csv', title: a.csv, hint: a.csvHint },
    /* Тот же журнал для Excel — числа как в остальных выгрузках кабинета (26.11.2026). */
    { format: 'excel', title: a.excel, hint: a.excelHint },
    { format: 'finvoice', title: a.finvoice, hint: a.finvoiceHint },
    { format: 'ubl', title: a.ubl, hint: a.ublHint },
  ];

  return (
    <main className="cab-page">
      <h1 className="page-title">{a.title}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{a.lede}</p>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{a.exportsTitle}</CardTitle>
        </CardHeader>
        <CardBody className="flex flex-col gap-4">
          {/* Месяц: стрелки, как на странице топлива, и поле выбора — оба видны. */}
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`${base}?month=${prev}`} className="text-[13px] text-accent" aria-label={a.prevMonth}>
              ‹ {label(prev)}
            </Link>
            <h2 className="text-[15px] font-semibold">{upperFirst(monthLong.format(new Date(`${month}-15T00:00:00Z`)))}</h2>
            {month < current && (
              <Link href={`${base}?month=${nextMonth(month)}`} className="text-[13px] text-accent" aria-label={a.nextMonth}>
                {label(nextMonth(month))} ›
              </Link>
            )}
            <form method="get" action={base} className="ml-auto flex items-center gap-2">
              <input
                type="month"
                name="month"
                defaultValue={month}
                max={current}
                required
                aria-label={a.exportsTitle}
                className="h-7 rounded-control border border-line bg-surface px-2 text-xs text-ink"
              />
              <button type="submit" className={buttonClass({ variant: 'default', size: 'sm' })}>
                {t.action.choose}
              </button>
            </form>
          </div>

          <StatRow>
            <Stat label={a.statInvoices} value={f.number(invoices.length - credits)} hint={credits > 0 ? `${a.statCredits}: ${f.number(credits)}` : undefined} />
            <Stat label={a.statNet} value={money('net')} />
            <Stat label={a.statVat} value={money('vat')} />
            <Stat label={a.statGross} value={money('gross')} />
          </StatRow>

          {invoices.length === 0 && <p className="text-[13px] text-ink-muted">{a.empty}</p>}

          {/* Три выгрузки — обычные ссылки на файл: его отдаёт маршрут, не страница. */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {downloads.map((d) => (
              <a
                key={d.format}
                href={exportHref(d.format)}
                download
                className="group flex flex-col gap-1 rounded-control border border-line bg-surface px-3.5 py-3 shadow-card transition hover:-translate-y-px hover:border-accent-line hover:shadow-lift"
              >
                <span className="text-[13px] font-semibold text-ink">
                  ↓ {d.title}
                </span>
                <span className="text-xs text-ink-muted">{d.hint}</span>
                <span className={buttonClass({ variant: d.format === 'csv' ? 'primary' : 'default', size: 'sm', className: 'mt-1 self-start' })}>
                  {a.download}
                </span>
              </a>
            ))}
          </div>
          <p className="max-w-3xl text-xs leading-relaxed text-ink-dim">{a.included}</p>
        </CardBody>
      </Card>

      <Card stripe="info" className="mb-6">
        <CardBody className="flex flex-col gap-3 text-[13px] leading-relaxed">
          <h2 className="text-[15px] font-semibold">{a.helpTitle}</h2>
          <p>
            <strong>Finvoice 3.0.</strong> {a.helpFinvoice}
          </p>
          <p>
            <strong>Peppol UBL.</strong> {a.helpUbl}
          </p>
          <p>
            <strong>CSV.</strong> {a.helpCsv}
          </p>
          <p>
            <strong>Excel.</strong> {a.helpExcel}
          </p>
          <p className="text-ink-muted">{a.helpNoPromise}</p>
          <p className="text-ink-muted">{a.helpSkipped}</p>
          <details className="rounded-control border border-line bg-raised px-3 py-2">
            <summary className="cursor-pointer font-medium">{a.columnsTitle}</summary>
            <p className="mt-2 text-xs text-ink-muted">{a.formatNote}</p>
            <dl className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-[max-content_1fr]">
              {JOURNAL_COLUMNS.map((c) => (
                <div key={c} className="contents">
                  <dt className="font-mono text-ink">{c}</dt>
                  <dd className="text-ink-muted">{a.columns[c]}</dd>
                </div>
              ))}
            </dl>
          </details>
        </CardBody>
      </Card>

      <section aria-labelledby="integrations" className="flex flex-col gap-4">
        <h2 id="integrations" className="text-[17px] font-semibold tracking-tight">
          {a.integrationsTitle}
        </h2>
        <Card stripe="warn">
          <CardBody>
            <p className="max-w-3xl text-[13px] leading-relaxed">{a.integrationsNotice}</p>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <IntegrationRequestForm
              groups={groups}
              defaultName={viewer.profile.full_name ?? ''}
              defaultEmail={viewer.email ?? company.billing_email ?? ''}
            />
          </CardBody>
        </Card>

        <h3 className="mt-2 text-[15px] font-semibold">{a.requestsTitle}</h3>
        {(requests ?? []).length === 0 ? (
          <EmptyState title={a.noRequests} />
        ) : (
          <ul className="flex flex-col gap-2.5">
            {(requests ?? []).map((r) => {
              const status = r.status as IntegrationStatus;
              return (
                <li key={r.id} className="rounded-control border border-line bg-surface px-3 py-2.5 text-[13px]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold">{programName(r.program, r.program_other)}</span>
                    <Badge tone={INTEGRATION_STATUS_TONE[status] ?? 'neutral'}>{a.statuses[status] ?? r.status}</Badge>
                    <span className="ml-auto text-xs text-ink-muted">{a.sentOn.replace('{date}', f.date(r.created_at))}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    {r.scopes.map((s) => a.scopes[s as keyof typeof a.scopes] ?? s).join(', ')} · {r.contact_name} · {r.contact_email}
                  </p>
                  {r.comment && <p className="mt-1 text-xs whitespace-pre-line">{r.comment}</p>}
                  {r.operator_note && (
                    <p className="mt-2 rounded-control bg-raised px-2.5 py-1.5 text-xs whitespace-pre-line">
                      <span className="font-semibold">{a.operatorNote}: </span>
                      {r.operator_note}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
