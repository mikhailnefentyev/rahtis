import { bearerMatches } from '@/lib/auth/bearer';
import { sendNewOrderDigests } from '@/lib/orders/newOrderMail';

/**
 * Письма-сводки о новых заказах стола (решение владельца 25.11.2026).
 *
 * Зовёт база раз в 5 минут (app.run_new_order_digest через pg_net) и
 * только когда есть кому писать. Кому и что — решает
 * new_order_digest_take: не чаще одного письма компании в час.
 */
export const maxDuration = 60;

export async function POST(request: Request) {
  const expected = process.env.REPORTS_CRON_SECRET?.trim();
  if (!expected) {
    return Response.json({ error: 'REPORTS_CRON_SECRET is not set' }, { status: 503 });
  }
  if (!bearerMatches(request.headers.get('authorization'), expected)) {
    return Response.json({ error: 'forbidden' }, { status: 401 });
  }

  const sent = await sendNewOrderDigests();
  return Response.json({ sent });
}
