import { NextResponse } from 'next/server';
import { getViewer } from '@/lib/auth/viewer';
import { ublDownload } from '@/lib/invoices/peppol/download';

/**
 * Счёт, выставленный заказчику, в формате Peppol BIS 3.0 (UBL) — для
 * загрузки в свою бухгалтерию (25.11.2026). RLS отдаёт только счета, где
 * получатель — своя компания (или выставитель), как у PDF.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (viewer.status !== 'ready') return new NextResponse('Unauthorized', { status: 401 });
  return ublDownload(id, null);
}
