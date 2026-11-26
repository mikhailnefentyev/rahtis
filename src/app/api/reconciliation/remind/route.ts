import { bearerMatches } from '@/lib/auth/bearer';
import { sendReconciliationReminder } from '@/lib/reconciliation/remind';

/**
 * Kuukausittainen täsmäytys — напоминание оператору (26.11.2026).
 *
 * Будит база 5., 12., 19. и 26. числа (app.run_reconciliation_reminder
 * через pg_net), пока прошлый месяц не отмечен сверенным; маршрут
 * проверяет отметку ещё раз. Защита — общий секрет планировщика
 * REPORTS_CRON_SECRET, как у остальных заданий.
 */
export const maxDuration = 60;

export async function POST(request: Request) {
  const expected = process.env.REPORTS_CRON_SECRET?.trim();
  if (!expected) return Response.json({ error: 'REPORTS_CRON_SECRET is not set' }, { status: 503 });
  if (!bearerMatches(request.headers.get('authorization'), expected)) {
    return Response.json({ error: 'forbidden' }, { status: 401 });
  }

  let month: string | null = null;
  try {
    const body = (await request.json()) as { month?: unknown };
    month = typeof body.month === 'string' ? body.month : null;
  } catch {
    month = null;
  }

  try {
    const result = await sendReconciliationReminder(new Date(), month);
    return Response.json(result, { status: result.error ? 207 : 200 });
  } catch (cause) {
    return Response.json({ error: cause instanceof Error ? cause.message : 'failed' }, { status: 502 });
  }
}
