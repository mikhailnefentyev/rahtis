import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

/**
 * Фото чека расхода водителя — для кабинета перевозчика и самого водителя.
 *
 * Как у чека заправки: строка читается под сессией (RLS — своя компания
 * или свой водитель), ссылка на файл подписывается служебно только после
 * этого, на пять минут. Водитель не входит в компанию, и политика
 * хранилища fuel_docs_read_own ему файл не отдаст — поэтому подпись
 * служебным ключом, а право проверено строкой.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('not found', { status: 404 });

  const supabase = await createClient();
  const { data: entry } = await supabase.from('driver_expenses').select('receipt_path').eq('id', id).maybeSingle();
  if (!entry?.receipt_path) return new Response('not found', { status: 404 });

  const { data } = await createAdminClient().storage.from('fuel-docs').createSignedUrl(entry.receipt_path, 300);
  if (!data?.signedUrl) return new Response('not found', { status: 404 });

  return Response.redirect(data.signedUrl, 302);
}
