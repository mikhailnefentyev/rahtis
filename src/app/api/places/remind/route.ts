import { bearerMatches } from '@/lib/auth/bearer';
import { runPlaceSuggestionsWeekly } from '@/lib/places/remind';

/**
 * Предложения водителей для карты — еженедельно (27.11.2026).
 *
 * Будит база по понедельникам (app.run_place_suggestions_reminder через
 * pg_net), если есть новые предложения или что удалить по сроку. Маршрут
 * шлёт оператору письмо с числом новых и ссылкой на /admin/places и
 * удаляет отклонённые и дубли старше 90 дней вместе с фото. Защита —
 * общий секрет планировщика REPORTS_CRON_SECRET.
 */
export const maxDuration = 60;

export async function POST(request: Request) {
  const expected = process.env.REPORTS_CRON_SECRET?.trim();
  if (!expected) return Response.json({ error: 'REPORTS_CRON_SECRET is not set' }, { status: 503 });
  if (!bearerMatches(request.headers.get('authorization'), expected)) {
    return Response.json({ error: 'forbidden' }, { status: 401 });
  }

  try {
    const result = await runPlaceSuggestionsWeekly();
    return Response.json(result, { status: result.error ? 207 : 200 });
  } catch (cause) {
    return Response.json({ error: cause instanceof Error ? cause.message : 'failed' }, { status: 502 });
  }
}
