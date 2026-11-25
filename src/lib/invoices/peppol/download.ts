import 'server-only';

import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { buildUbl } from './ubl';
import { carrierInvoiceUbl, type StoredParty } from './carrierInvoice';

/**
 * Выгрузка счёта в Peppol BIS 3.0 (UBL) — общая часть маршрутов перевозчика
 * и заказчика (25.11.2026).
 *
 * Счёт читается под сессией: RLS отдаёт строку только выставителю и
 * получателю; перевозчику сверх того сверяется company_id. Страны сторон —
 * из снимка счёта (с 25.11.2026), у старых счетов — из companies, у счёта
 * объекта без компании-заказчика — из объекта (site_jobs.customer_country).
 *
 * Счёт рассрочки сам по себе здесь не выгружается: маршрут сделки сначала
 * проверяет, что это первый счёт или кредит-нота сделки бельгийского
 * продавца (Peppol), и только тогда передаёт allowInstallment (25.11.2026).
 * Ежемесячные бельгийские документы — запросы платежа без НДС, не счета.
 */
export async function ublDownload(
  invoiceId: string,
  carrierCompanyId: string | null,
  opts: { allowInstallment?: boolean } = {},
): Promise<NextResponse> {
  const supabase = await createClient();
  let query = supabase
    .from('carrier_invoices')
    .select('id, kind, company_id, customer_company_id, job_id, number, reference, issued_on, due_on, period_from, period_to, seller, customer, lines, net_cents, vat_bps, vat_cents, total_cents, currency')
    .eq('id', invoiceId);
  if (carrierCompanyId) query = query.eq('company_id', carrierCompanyId);
  const { data: inv } = await query.maybeSingle();
  const kindOk = inv && (inv.kind === 'FREIGHT' || inv.kind === 'SITE' || (opts.allowInstallment === true && inv.kind === 'INSTALLMENT'));
  if (!inv || inv.number.startsWith('DRAFT-') || !kindOk) {
    return new NextResponse('Not found', { status: 404 });
  }

  const seller = (inv.seller ?? {}) as StoredParty;
  const customer = (inv.customer ?? {}) as StoredParty;
  let sellerCountry = seller.country ?? null;
  let buyerCountry = customer.country ?? null;
  if (!sellerCountry || !buyerCountry) {
    /* Страна компании не секрет, но чужую компанию RLS не отдаёт — читаем служебным клиентом по id из уже допущенной строки. */
    const admin = createAdminClient();
    const ids = [inv.company_id, inv.customer_company_id].filter((id): id is string => Boolean(id));
    const [{ data: companies }, { data: job }] = await Promise.all([
      admin.from('companies').select('id, country').in('id', ids),
      inv.job_id ? admin.from('site_jobs').select('customer_country').eq('id', inv.job_id).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    const countryOf = new Map((companies ?? []).map((c) => [c.id, c.country]));
    sellerCountry ??= countryOf.get(inv.company_id) ?? null;
    buyerCountry ??= (inv.customer_company_id ? countryOf.get(inv.customer_company_id) : null) ?? job?.customer_country ?? sellerCountry;
  }
  if (!sellerCountry) return new NextResponse('Not found', { status: 404 });

  /* Кредит-нота рассрочки помнит номер исходного счёта в meta.period (creditDocument) — он идёт в BillingReference. */
  const meta = (inv.seller as { meta?: { period?: string } } | null)?.meta;
  const preceding = inv.total_cents < 0 && meta?.period ? { number: meta.period } : null;
  const { doc, issues } = carrierInvoiceUbl(inv, { sellerCountry, buyerCountry, preceding });
  /* Суммы выгрузки не сошлись со счётом — такой XML не отдаём: он разошёлся бы с PDF. */
  if (issues.some((i) => i.rule === 'RAHTIS-TOTALS')) {
    return new NextResponse('UBL totals do not match the invoice', { status: 409 });
  }

  let xml = buildUbl(doc);
  /*
   * Остальные замечания (нет адреса, номера компании…) не мешают скачать
   * файл: программа перевозчика покажет их при отправке. Чтобы было видно,
   * что поправить в кабинете, они идут комментарием в начале файла.
   */
  if (issues.length > 0) {
    const text = issues.map((i) => `${i.rule}: ${i.message}`).join('; ').replace(/--+/g, '-');
    xml = xml.replace('?>\n', `?>\n<!-- RAHTIS check: ${text} -->\n`);
  }
  const filename = `${inv.number.replace(/[^\w.-]+/g, '_')}-peppol.xml`;
  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
