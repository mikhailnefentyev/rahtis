import { redirect } from 'next/navigation';
import { noAccessPath, signInPath } from '@/lib/auth/paths';
import { getViewer } from '@/lib/auth/viewer';
import { defaultLocale, isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

/**
 * Открыть hyvityslasku PDF (26.11.2026).
 *
 * Как /reports/[id]: строку отбирает RLS (компания — свои кредит-ноты,
 * оператор — все), ссылка на файл в закрытом бакете — на час. Файл
 * лежит в папке компании, политика хранилища reports_read_own пускает
 * к нему ту же компанию.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;

  const viewer = await getViewer();
  if (viewer.status === 'guest') redirect(signInPath(locale, `/${locale}/reports/credit-note/${id}`));
  if (viewer.status !== 'ready') redirect(noAccessPath(locale));

  const supabase = await createClient();
  const { data: note } = await supabase.from('subscription_credit_notes').select('file_path').eq('id', id).maybeSingle();
  if (!note?.file_path) redirect(noAccessPath(locale));

  const { data: link } = await supabase.storage.from('reports').createSignedUrl(note.file_path, 3600);
  if (!link?.signedUrl) redirect(noAccessPath(locale));

  redirect(link.signedUrl);
}
