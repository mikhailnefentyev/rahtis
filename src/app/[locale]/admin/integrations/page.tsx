import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Card, CardBody, EmptyState } from '@/components/ui';
import { programName, type IntegrationStatus } from '@/lib/accounting/programs';
import { INTEGRATION_STATUS_TONE } from '@/lib/accounting/statusTone';
import { requireRole } from '@/lib/auth/guard';
import { getI18n, isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { IntegrationStatusForm } from './IntegrationStatusForm';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t.accounting.adminTitle };
}

/**
 * Заявки компаний на интеграцию с бухгалтерской программой (26.11.2026).
 *
 * Сверху открытые (NEW, IN_PROGRESS), ниже — последние закрытые. У каждой
 * заявки — ответ компании и кнопка на каждый статус; смена статуса шлёт
 * компании уведомление в кабинет (lib/accounting/integrationActions).
 */
export default async function AdminIntegrationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireRole(locale, 'ADMIN');

  const [{ t, f }, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const a = t.accounting;

  const columns = 'id, company_id, program, program_other, scopes, contact_name, contact_email, comment, status, operator_note, created_at, status_changed_at';
  const [{ data: open }, { data: closed }] = await Promise.all([
    supabase.from('accounting_integration_requests').select(columns).in('status', ['NEW', 'IN_PROGRESS']).order('created_at', { ascending: true }).limit(200),
    supabase.from('accounting_integration_requests').select(columns).in('status', ['DONE', 'DECLINED']).order('status_changed_at', { ascending: false }).limit(50),
  ]);
  const rows = [...(open ?? []), ...(closed ?? [])];
  const companyIds = [...new Set(rows.map((r) => r.company_id))];
  const { data: companies } = companyIds.length
    ? await supabase.from('companies').select('id, name, business_id, country').in('id', companyIds)
    : { data: [] };
  const companyOf = new Map((companies ?? []).map((c) => [c.id, c]));

  const list = (items: typeof rows) => (
    <ul className="flex flex-col gap-3">
      {items.map((r) => {
        const status = r.status as IntegrationStatus;
        const c = companyOf.get(r.company_id);
        return (
          <li key={r.id}>
            <Card>
              <CardBody className="flex flex-col gap-2 text-[13px]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold">{programName(r.program, r.program_other)}</span>
                  <Badge tone={INTEGRATION_STATUS_TONE[status] ?? 'neutral'}>{a.statuses[status] ?? r.status}</Badge>
                  <span className="ml-auto text-xs text-ink-muted">{f.dateTime(r.created_at)}</span>
                </div>
                <p className="text-xs">
                  <span className="text-ink-muted">{a.adminCompany}: </span>
                  <Link href={`/${locale}/admin/company/${r.company_id}`} className="text-accent hover:underline">
                    {c?.name ?? r.company_id}
                  </Link>
                  {c ? ` · ${c.business_id} · ${c.country}` : ''}
                </p>
                <p className="text-xs text-ink-muted">
                  {r.scopes.map((s) => a.scopes[s as keyof typeof a.scopes] ?? s).join(', ')} · {r.contact_name} ·{' '}
                  <a href={`mailto:${r.contact_email}`} className="text-accent hover:underline">
                    {r.contact_email}
                  </a>
                </p>
                {r.comment && <p className="text-xs whitespace-pre-line">{r.comment}</p>}
                <IntegrationStatusForm id={r.id} status={status} note={r.operator_note} />
              </CardBody>
            </Card>
          </li>
        );
      })}
    </ul>
  );

  return (
    <main className="cab-page">
      <h1 className="page-title">{a.adminTitle}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{a.adminLede}</p>

      <h2 className="mb-3 text-[15px] font-semibold">{a.adminOpen}</h2>
      {(open ?? []).length === 0 ? <EmptyState title={a.adminEmpty} /> : list(open ?? [])}

      {(closed ?? []).length > 0 && (
        <>
          <h2 className="mt-8 mb-3 text-[15px] font-semibold">{a.adminClosed}</h2>
          {list(closed ?? [])}
        </>
      )}
    </main>
  );
}
