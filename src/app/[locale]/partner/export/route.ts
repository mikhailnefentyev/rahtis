import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth/viewer';
import { noAccessPath, partnerPath, signInPath } from '@/lib/auth/paths';
import { csvDecimal, csvFile, csvNumber, csvText } from '@/lib/csv';
import { defaultLocale, getI18n, isLocale } from '@/lib/i18n';
import { loadPartnerData } from '@/lib/partnerProgram/load';
import { createClient } from '@/lib/supabase/server';

/**
 * Выписка партнёра в CSV (26.11.2026): строка на оплаченный платёж и на
 * кредит-ноту (отрицательные суммы, вид «… · Hyvitys») —
 * дата оплаты, квартал, компания, месяц, вид, машины, сумма без НДС,
 * комиссия. Строится по запросу под сессией партнёра, не хранится.
 * Оператор выгружает выписку любого партнёра параметром ?partner=id.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;
  const url = new URL(request.url);

  const viewer = await getViewer();
  if (viewer.status === 'guest') redirect(signInPath(locale, partnerPath(locale)));
  const asAdmin = viewer.status === 'ready' && viewer.role === 'ADMIN';
  if (!asAdmin && !(viewer.status === 'orphan' && viewer.partnerId)) redirect(noAccessPath(locale));

  const requested = url.searchParams.get('partner');
  const partnerId = asAdmin && requested && /^[0-9a-f-]{36}$/.test(requested) ? requested : null;
  if (asAdmin && !partnerId) return new Response('Partner required', { status: 400 });

  const supabase = await createClient();
  const data = await loadPartnerData(supabase, partnerId);
  if (!data) return new Response('Not found', { status: 404 });

  const { t } = await getI18n(locale);
  const p = t.partnerProgram;
  const names = data.names;
  const quarter = (date: string) => `${date.slice(0, 4)} Q${Math.floor((Number(date.slice(5, 7)) - 1) / 3) + 1}`;

  const lines: string[][] = [
    [p.colPaidOn, p.colQuarter, p.colCompany, p.colFeeMonth, p.colKind, p.colVehicles, p.colNet, p.colCommission, p.colInWindow].map(csvText),
    ...data.lines.map((line) => [
      csvText(line.paid_on),
      csvText(quarter(line.paid_on)),
      csvText(`${names.get(line.company_id) ?? ''}${line.via ? ` (${t.partnerSub.via.replace('{name}', line.via)})` : ''}`),
      csvText(line.month.slice(0, 7)),
      csvText(`${line.kind === 'ANNUAL' ? p.kindAnnual : p.kindMonth}${line.refund_of ? ` · ${p.kindRefund}` : ''}`),
      csvNumber(line.active_vehicles),
      csvDecimal(line.net_cents / 100, locale, 2),
      csvDecimal(line.commission_cents / 100, locale, 2),
      csvText(line.in_window ? '1' : '0'),
    ]),
    [],
    [csvText(p.statAccrued), csvDecimal(data.balance.accrued_cents / 100, locale, 2)],
    [csvText(p.statPaidOut), csvDecimal(data.balance.paid_out_cents / 100, locale, 2)],
    [csvText(p.statBalance), csvDecimal(data.balance.balance_cents / 100, locale, 2)],
  ];

  const file = `${p.csvFile}-${data.partner.code}-${new Date().toISOString().slice(0, 10)}`;
  return new Response(csvFile(lines), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${file}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
