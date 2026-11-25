import { NextResponse } from 'next/server';
import { getViewer } from '@/lib/auth/viewer';
import { ublDownload } from '@/lib/invoices/peppol/download';

/**
 * Счёт перевозчика в формате Peppol BIS 3.0 (UBL) — для отправки через свою
 * бухгалтерскую программу или портал Hermes (25.11.2026). Только свой счёт:
 * сверяется company_id, как у PDF.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (viewer.status !== 'ready' || !viewer.company) return new NextResponse('Unauthorized', { status: 401 });
  return ublDownload(id, viewer.company.id);
}
