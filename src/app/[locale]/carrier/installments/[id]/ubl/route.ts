import { NextResponse } from 'next/server';
import { getViewer } from '@/lib/auth/viewer';
import { loadDeal } from '@/lib/installments/contract';
import { installmentPeppolInvoices } from '@/lib/installments/countries';
import { firstDocOf } from '@/lib/installments/firstInvoice';
import { ublDownload } from '@/lib/invoices/peppol/download';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Первый счёт или кредит-нота сделки в формате Peppol BIS 3.0 (UBL)
 * (25.11.2026). Только там, где законный счёт — Peppol (Бельгия,
 * installmentPeppolInvoices): PDF там лишь копия, законный счёт продавец
 * отправляет этой выгрузкой через свою программу или портал Hermes.
 * Ежемесячные документы бельгийской сделки — запросы платежа без НДС,
 * их не выгружаем. Сделку видят только стороны (RLS в loadDeal).
 */
export async function GET(request: Request, { params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (viewer.status !== 'ready') return new NextResponse('Unauthorized', { status: 401 });

  const loaded = await loadDeal(id);
  if (!loaded || !installmentPeppolInvoices(loaded.seller.country)) return new NextResponse('Not found', { status: 404 });
  const wanted = new URL(request.url).searchParams.get('inv') ?? loaded.deal.first_invoice_id;
  if (!wanted || (wanted !== loaded.deal.first_invoice_id && wanted !== loaded.deal.credit_note_id)) {
    return new NextResponse('Not found', { status: 404 });
  }
  /* Первый документ без НДС (уведомление, предварительный счёт) — не счёт, выгружать нечего. */
  if (wanted === loaded.deal.first_invoice_id) {
    const { data: row } = await createAdminClient().from('carrier_invoices').select('seller').eq('id', wanted).maybeSingle();
    if (!row || firstDocOf(row.seller) !== null) return new NextResponse('Not found', { status: 404 });
  }
  return ublDownload(wanted, null, { allowInstallment: true });
}
