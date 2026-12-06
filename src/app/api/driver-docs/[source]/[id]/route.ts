import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

/**
 * Файл из «Документов для проверки» водителя (этап 5).
 *
 * Сначала список под сессией водителя: driver_documents (своя компания и
 * своя машина) или driver_trip_photos (свой рейс). Путь подписывается
 * служебно только если он есть в этом списке, и всего на пять минут.
 */
const UUID = /^[0-9a-f-]{36}$/i;

export async function GET(request: Request, { params }: { params: Promise<{ source: string; id: string }> }) {
  const { source, id } = await params;
  if (!UUID.test(id)) return notFound();

  const supabase = await createClient();
  let bucket: string;
  let path: string | undefined;

  if (source === 'cmr') {
    const order = new URL(request.url).searchParams.get('order') ?? '';
    if (!UUID.test(order)) return notFound();
    const { data } = await supabase.rpc('driver_trip_photos', { p_order_id: order });
    path = (data ?? []).find((r) => r.id === id && r.kind === 'CMR')?.storage_path;
    bucket = 'trip-docs';
  } else if (source === 'company' || source === 'vehicle') {
    const { data } = await supabase.rpc('driver_documents');
    const docs = (data ?? {}) as { company_docs?: { id: string; path: string }[]; vehicle_docs?: { id: string; path: string }[] };
    const list = source === 'company' ? docs.company_docs : docs.vehicle_docs;
    path = list?.find((d) => d.id === id)?.path;
    bucket = source === 'company' ? 'company-docs' : 'fleet-docs';
  } else {
    return notFound();
  }

  if (!path) return notFound();
  const { data: signed } = await createAdminClient().storage.from(bucket).createSignedUrl(path, 300);
  if (!signed?.signedUrl) return notFound();
  return Response.redirect(signed.signedUrl, 302);
}

function notFound() {
  return new Response('not found', { status: 404 });
}
