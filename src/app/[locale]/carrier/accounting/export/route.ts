import { redirect } from 'next/navigation';
import { buildZip, type ZipEntry } from '@/lib/accounting/zip';
import { loadAccountingInvoices, type AccountingInvoice } from '@/lib/accounting/load';
import { salesJournalCsv } from '@/lib/accounting/salesJournal';
import { noAccessPath, signInPath } from '@/lib/auth/paths';
import { getViewer } from '@/lib/auth/viewer';
import { parseFuelMonth } from '@/lib/fuel/month';
import { defaultLocale, getDictionary, isLocale } from '@/lib/i18n';
import { carrierInvoiceFinvoice, encodeLatin9 } from '@/lib/invoices/finvoice/finvoice';
import { carrierInvoiceUbl } from '@/lib/invoices/peppol/carrierInvoice';
import { buildUbl } from '@/lib/invoices/peppol/ubl';
import { createClient } from '@/lib/supabase/server';

/**
 * Выгрузки Kirjanpito за месяц (26.11.2026): журнал продаж CSV (для импорта) и
 * для Excel, Finvoice 3.0
 * (ZIP) и Peppol UBL (ZIP) — счета, которые RAHTIS выставил от имени
 * перевозчика (lib/accounting/load).
 *
 * Права — как у выгрузок топлива и доходности: вошедший перевозчик своей
 * компании; счета читаются под его сессией (RLS). Подписка не нужна: сами
 * счета и их PDF/UBL доступны перевозчику и без неё. Строится по запросу и
 * не хранится; no-store — в файле деньги и клиенты компании.
 *
 * Счёт, который не годится для формата (нет IBAN для Finvoice, суммы
 * выгрузки не сошлись со счётом), в архив не идёт — список таких счетов с
 * причиной лежит в архиве файлом RAHTIS-README.txt.
 */
export const dynamic = 'force-dynamic';

const FORMATS = ['csv', 'excel', 'finvoice', 'ubl'] as const;
type Format = (typeof FORMATS)[number];

const safeName = (s: string) => s.replace(/[^\w.-]+/g, '_');

export async function GET(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;
  const url = new URL(request.url);

  const viewer = await getViewer();
  if (viewer.status === 'guest') redirect(signInPath(locale, `${url.pathname}${url.search}`));
  if (viewer.status !== 'ready' || viewer.role !== 'CARRIER' || !viewer.company) redirect(noAccessPath(locale));

  const format = (url.searchParams.get('format') ?? 'csv') as Format;
  if (!FORMATS.includes(format)) return new Response('Unknown format', { status: 400 });

  const month = parseFuelMonth(url.searchParams.get('month'));
  const supabase = await createClient();
  const invoices = await loadAccountingInvoices(supabase, viewer.company.id, month);
  const t = (await getDictionary(locale)).accounting;
  const base = `rahtis-${format === 'csv' ? 'myyntipaivakirja' : format === 'excel' ? 'myyntipaivakirja-excel' : format}-${month}`;
  const headers = (type: string, ext: string) => ({
    'Content-Type': type,
    'Content-Disposition': `attachment; filename="${base}.${ext}"`,
    'Cache-Control': 'private, no-store',
  });

  if (format === 'csv') {
    return new Response(salesJournalCsv(invoices), { headers: headers('text/csv; charset=utf-8', 'csv') });
  }
  /* Тот же журнал для Excel: числа как в остальных выгрузках кабинета (lib/csv, решение 22.11.2026). */
  if (format === 'excel') {
    return new Response(salesJournalCsv(invoices, locale), { headers: headers('text/csv; charset=utf-8', 'csv') });
  }

  const entries: ZipEntry[] = [];
  const notes: string[] = [];
  const skip = (inv: AccountingInvoice, reason: string) => notes.push(t.zipSkipped.replace('{number}', inv.number).replace('{reason}', reason));

  for (const inv of invoices) {
    /*
     * Счёт рассрочки — только в журналах: у первого счёта «к оплате» — взнос
     * и НДС, а не итог, и генераторы этого не передают. Счёт — на странице сделки.
     */
    if (inv.kind === 'INSTALLMENT') {
      notes.push(t.zipInstallment.replace('{number}', inv.number));
      continue;
    }
    /* Кредит-нота помнит номер исходного счёта в seller.meta.period (как в peppol/download). */
    const meta = (inv.seller as { meta?: { period?: string } } | null)?.meta;
    const preceding = inv.total_cents < 0 && meta?.period ? { number: meta.period } : null;
    const ctx = { sellerCountry: inv.sellerCountry, buyerCountry: inv.buyerCountry, preceding };

    if (format === 'finvoice') {
      const { xml, issues } = carrierInvoiceFinvoice(inv, { ...ctx, sellerBic: inv.sellerBic, transmission: inv.transmission });
      if (!xml) {
        skip(inv, issues.some((i) => i.rule === 'FINVOICE-IBAN') ? t.reasonIban : issues.some((i) => i.rule === 'FINVOICE-NUMBER') ? t.reasonNumber : t.reasonTotals);
        continue;
      }
      entries.push({ name: `${safeName(inv.number)}-finvoice.xml`, data: encodeLatin9(xml) });
      continue;
    }

    const { doc, issues } = carrierInvoiceUbl(inv, ctx);
    if (issues.some((i) => i.rule === 'RAHTIS-TOTALS')) {
      skip(inv, t.reasonTotals);
      continue;
    }
    let xml = buildUbl(doc);
    /* Замечания проверки — комментарием в начале файла, как у выгрузки одного счёта. */
    if (issues.length > 0) {
      const text = issues.map((i) => `${i.rule}: ${i.message}`).join('; ').replace(/--+/g, '-');
      xml = xml.replace('?>\n', `?>\n<!-- RAHTIS check: ${text} -->\n`);
    }
    entries.push({ name: `${safeName(inv.number)}-peppol.xml`, data: xml });
  }

  if (entries.length === 0 && notes.length === 0) notes.push(t.zipEmpty.replace('{month}', month));
  if (notes.length > 0) entries.push({ name: 'RAHTIS-README.txt', data: `﻿${notes.join('\r\n')}\r\n` });

  return new Response(new Uint8Array(buildZip(entries)), { headers: headers('application/zip', 'zip') });
}
