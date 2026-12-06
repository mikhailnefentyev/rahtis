import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

/**
 * Фото к отчёту об аварии — для кабинета перевозчика и самого водителя.
 * Как у чека расхода: строка читается под сессией (RLS — своя компания
 * или свой водитель), ссылка подписывается служебно после этого, на пять минут.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const { id, n } = await params;
  const index = Number(n);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !Number.isInteger(index) || index < 0 || index > 11) {
    return new Response('not found', { status: 404 });
  }

  const supabase = await createClient();
  const { data: row } = await supabase.from('driver_incidents').select('photos').eq('id', id).maybeSingle();
  const path = row?.photos?.[index];
  if (!path) return new Response('not found', { status: 404 });

  const { data } = await createAdminClient().storage.from('incident-docs').createSignedUrl(path, 300);
  if (!data?.signedUrl) return new Response('not found', { status: 404 });

  return Response.redirect(data.signedUrl, 302);
}
