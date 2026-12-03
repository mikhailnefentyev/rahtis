import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Badge, Card, CardBody, EmptyState, Input, Select } from '@/components/ui';
import { buttonClass } from '@/components/ui/buttonClass';
import type { StatusTone } from '@/components/ui/tone';
import { requireRole } from '@/lib/auth/guard';
import { getI18n, isLocale } from '@/lib/i18n';
import { enabledCountries } from '@/lib/country';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import {
  applyWaitlistFilters,
  countByCountry,
  waitlistFilters,
  WAITLIST_ROLES,
  WAITLIST_STATUSES,
  type WaitlistRole,
  type WaitlistStatus,
} from '@/lib/waitlist/form';
import { WaitlistRowActions } from './WaitlistRowActions';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t.waitlist.adminTitle };
}

const STATUS_TONE: Record<string, StatusTone> = { NEW: 'info', CONTACTED: 'warn', OPENED: 'ok' };

/** Строк в выборке достаточно с запасом: лист ожидания — не реестр компаний. */
const LIMIT = 5000;

/**
 * Лист ожидания стран (27.11.2026).
 *
 * Сверху — сколько записей по каждой стране (больше — выше), по нажатию
 * на страну список фильтруется. Ниже — фильтры, выгрузка CSV и строки с
 * кнопками статуса и «Poista» (стирание по GDPR). Читает оператор под
 * своей сессией: RLS пускает только app.is_admin().
 */
export default async function AdminWaitlistPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireRole(locale, 'ADMIN');

  const [{ t, f }, supabase, raw] = await Promise.all([getI18n(locale), createClient(), searchParams]);
  const w = t.waitlist;
  const filters = waitlistFilters(raw);
  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });
  const countryName = (code: string) => region.of(code) ?? code;

  const { data } = await supabase
    .from('country_waitlist')
    .select('id, country, company_name, contact_name, email, phone, role, vehicles, comment, partner_code, locale, consent_at, created_at, notified_at, status')
    .neq('status', 'REMOVED')
    .order('created_at', { ascending: false })
    .limit(LIMIT);
  const all = data ?? [];
  const counts = countByCountry(all);
  const rows = applyWaitlistFilters(all, filters);
  /* «Kutsu» — только для открытых стран; уже приглашённым — «Kutsu uudelleen» (03.12.2026). */
  const open = new Set<string>(enabledCountries());
  const emails = rows.filter((r) => open.has(r.country)).map((r) => r.email);
  const { data: sent } = emails.length
    ? await createAdminClient().from('shipper_invites').select('email').eq('origin', 'OPERATOR').in('email', emails)
    : { data: [] as { email: string }[] };
  const invitedEmails = new Set((sent ?? []).map((i) => i.email.toLowerCase()));
  const roleLabel: Record<WaitlistRole, string> = { CARRIER: w.roleCarrier, SHIPPER: w.roleShipper, BOTH: w.roleBoth };

  const query = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch };
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `?${s}` : '';
  };

  return (
    <main className="cab-page">
      <h1 className="page-title">{w.adminTitle}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{w.adminLede}</p>

      <h2 className="mb-3 text-[15px] font-semibold">
        {w.adminByCountry} · {w.adminTotal} {all.length}
      </h2>
      {counts.length === 0 ? (
        <EmptyState title={w.adminEmpty} />
      ) : (
        <ul className="mb-8 flex flex-wrap gap-2">
          {counts.map((c) => (
            <li key={c.country}>
              <a
                href={query({ country: filters.country === c.country ? '' : c.country })}
                aria-current={filters.country === c.country ? 'true' : undefined}
                className={
                  filters.country === c.country
                    ? 'inline-flex items-center gap-2 rounded-control border border-accent bg-accent/10 px-3 py-1.5 text-[13px]'
                    : 'inline-flex items-center gap-2 rounded-control border border-line px-3 py-1.5 text-[13px] hover:border-ink-dim'
                }
              >
                <span>{countryName(c.country)}</span>
                <span className="font-mono font-semibold tabular-nums">{c.count}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <form method="get" className="mb-4 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          {w.country}
          <Select name="country" defaultValue={filters.country}>
            <option value="">{w.adminAll}</option>
            {counts.map((c) => (
              <option key={c.country} value={c.country}>
                {countryName(c.country)}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          {w.adminSetStatus}
          <Select name="status" defaultValue={filters.status}>
            <option value="">{w.adminAll}</option>
            {WAITLIST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {w.statuses[s]}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          {w.role}
          <Select name="role" defaultValue={filters.role}>
            <option value="">{w.adminAll}</option>
            {WAITLIST_ROLES.map((r) => (
              <option key={r} value={r}>
                {roleLabel[r]}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex min-w-[14rem] flex-1 flex-col gap-1 text-xs text-ink-muted">
          {w.adminSearch}
          <Input name="q" defaultValue={filters.q} maxLength={100} />
        </label>
        <button type="submit" className={buttonClass({ variant: 'default', size: 'md' })}>
          {w.adminFilter}
        </button>
        <a href={`/${locale}/admin/waitlist/export${query({})}`} className={buttonClass({ variant: 'primary', size: 'md' })}>
          {w.adminExport}
        </a>
      </form>

      {rows.length === 0 ? (
        <EmptyState title={w.adminEmpty} />
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((r) => {
            const status = r.status as WaitlistStatus;
            return (
              <li key={r.id}>
                <Card>
                  <CardBody className="flex flex-col gap-2 text-[13px]">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-semibold">{r.company_name}</span>
                      <span className="text-ink-muted">
                        {countryName(r.country)} ({r.country})
                      </span>
                      <Badge tone={STATUS_TONE[status] ?? 'neutral'}>{w.statuses[status as keyof typeof w.statuses] ?? r.status}</Badge>
                      <span className="ml-auto text-xs text-ink-muted">
                        {w.adminCreated} {f.dateTime(r.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted">
                      {roleLabel[r.role as WaitlistRole] ?? r.role}
                      {r.vehicles !== null ? ` · ${w.vehicles}: ${r.vehicles}` : ''}
                      {r.contact_name ? ` · ${r.contact_name}` : ''} ·{' '}
                      <a href={`mailto:${r.email}`} className="text-accent hover:underline">
                        {r.email}
                      </a>
                      {r.phone ? ` · ${r.phone}` : ''}
                      {` · ${w.adminLocale}: ${r.locale}`}
                      {r.partner_code ? ` · ${w.adminPartner}: ${r.partner_code}` : ''}
                      {r.notified_at ? ` · ${w.adminNotified} ${f.dateTime(r.notified_at)}` : ''}
                    </p>
                    {r.comment && <p className="text-xs whitespace-pre-line">{r.comment}</p>}
                    <WaitlistRowActions id={r.id} status={status} canInvite={open.has(r.country)} invited={invitedEmails.has(r.email.toLowerCase())} />
                  </CardBody>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
