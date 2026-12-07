import { driverLocaleOf } from '@/lib/driverApp/i18n';
import { getDriver } from '@/lib/driverApp/session';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

export type DriverInboxRow = {
  id: number;
  code: string;
  params: unknown;
  order_id: string | null;
  read_at: string | null;
  created_at: string;
};

export type DriverInboxData = {
  /** Язык переписки с работодателем — язык приложения водителя. */
  lang: string;
  rows: DriverInboxRow[];
};

/**
 * Вкладка «Сообщения» для приложения (07.12.2026): уведомления водителя
 * и язык переписки. Текст по коду события собирает телефон, как раньше
 * страница, — в базе только код и подстановки.
 */
export async function GET(request: Request) {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });

  const asked = new URL(request.url).searchParams.get('locale');
  const locale = asked && isLocale(asked) ? asked : 'en';

  const supabase = await createClient();
  const [lang, { data: rows, error }] = await Promise.all([
    driverLocaleOf(locale),
    supabase
      .from('driver_notifications')
      .select('id, code, params, order_id, read_at, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
  ]);
  if (error) return Response.json({ error: 'failed' }, { status: 500 });

  const body: DriverInboxData = { lang, rows: rows ?? [] };
  return Response.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
}