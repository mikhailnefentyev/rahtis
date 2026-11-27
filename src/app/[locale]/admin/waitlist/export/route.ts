import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth/viewer';
import { noAccessPath, signInPath } from '@/lib/auth/paths';
import { csvFile, csvNumber, csvText } from '@/lib/csv';
import { defaultLocale, getI18n, isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { applyWaitlistFilters, waitlistFilters } from '@/lib/waitlist/form';

/**
 * Лист ожидания стран в CSV (27.11.2026) — с теми же фильтрами, что на
 * странице. Строится по запросу под сессией оператора (RLS), не хранится.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;

  const viewer = await getViewer();
  if (viewer.status === 'guest') redirect(signInPath(locale, `/${locale}/admin/waitlist`));
  if (viewer.status !== 'ready' || viewer.role !== 'ADMIN') redirect(noAccessPath(locale));

  const url = new URL(request.url);
  const filters = waitlistFilters(Object.fromEntries(url.searchParams));

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('country_waitlist')
    .select('country, company_name, contact_name, email, phone, role, vehicles, comment, partner_code, locale, consent_at, created_at, notified_at, status')
    .neq('status', 'REMOVED')
    .order('created_at', { ascending: false })
    .limit(5000);
  if (error) return new Response('Failed', { status: 500 });

  const { t } = await getI18n(locale);
  const w = t.waitlist;
  const roles: Record<string, string> = { CARRIER: w.roleCarrier, SHIPPER: w.roleShipper, BOTH: w.roleBoth };
  const statuses: Record<string, string> = w.statuses;

  const lines: string[][] = [
    [w.adminCreated, w.country, w.companyName, w.contactName, w.email, w.phone, w.role, w.vehicles, w.comment, w.adminPartner, w.adminLocale, w.adminSetStatus, w.adminNotified, 'consent_at'].map(csvText),
    ...applyWaitlistFilters(data ?? [], filters).map((r) => [
      csvText(r.created_at.slice(0, 10)),
      csvText(r.country),
      csvText(r.company_name),
      csvText(r.contact_name),
      csvText(r.email),
      csvText(r.phone),
      csvText(roles[r.role] ?? r.role),
      csvNumber(r.vehicles),
      csvText(r.comment),
      csvText(r.partner_code),
      csvText(r.locale),
      csvText(statuses[r.status] ?? r.status),
      csvText(r.notified_at ? r.notified_at.slice(0, 10) : ''),
      csvText(r.consent_at),
    ]),
  ];

  const file = `${w.csvFile}-${new Date().toISOString().slice(0, 10)}`;
  return new Response(csvFile(lines), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${file}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
