import 'server-only';

import { siteUrl } from '@/lib/config';
import { operatorInbox, sendEmail } from '@/lib/email';
import { newOrdersDigestEmail } from '@/lib/email/templates/dispatch';
import { emailLocaleOf, emailText } from '@/lib/email/text';
import { createFormat } from '@/lib/format';
import { getDictionary, type Locale } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';
import { digestPlan, routeText, unitText, type DigestCard } from './newOrderDigest';

/**
 * Письма-сводки о новых заказах стола (решение владельца 25.11.2026).
 *
 * Кому и что — решает база (new_order_digest_take): компании с очередью,
 * у которых прошлое письмо было час назад и раньше, отказа от писем нет и
 * адрес есть. Отметка «отправлено» ставится там же, поэтому повторный или
 * одновременный вызов писем не удвоит.
 *
 * orderId — вызов сразу после публикации: только компании, которым
 * сказано об этом заказе. Без него — все, кому пора (задание раз в 5
 * минут, /api/dispatch/new-orders).
 *
 * Ошибки наружу не выходят: публикация заказа от письма не зависит.
 */
type Batch = {
  company_id: string;
  company_name: string;
  contact_email: string;
  language: string | null;
  orders: DigestCard[] | null;
};

export async function sendNewOrderDigests(orderId?: string): Promise<number> {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc('new_order_digest_take', orderId ? { p_order_id: orderId } : {});
    if (error) {
      console.error('сводка о новых заказах: очередь не прочитана:', error.message);
      return 0;
    }

    const site = siteUrl();
    const operator = operatorInbox();
    let sent = 0;

    /* Последовательно: провайдер почты считает запросы в секунду. */
    for (const batch of (data ?? []) as Batch[]) {
      const plan = digestPlan(batch.orders ?? []);
      if (!plan.shown.length || !batch.contact_email) continue;

      const emailLocale = emailLocaleOf(batch.language);
      const locale = emailLocale as Locale;
      const t = await getDictionary(locale);
      const f = createFormat(t.meta.intl);
      /* Подписи полей — те же, что в письме об одном заказе. */
      const d = emailText(emailLocale).dispatch;

      const orders = plan.shown.map((card) => {
        const rows: Array<[string, string]> = [
          [d.fieldOrder, card.ref],
          [d.fieldRoute, routeText(card)],
        ];
        if (card.pickup_date) {
          rows.push([d.fieldPickup, [f.date(card.pickup_date), card.pickup_time?.slice(0, 5)].filter(Boolean).join(' · ')]);
        }
        const unit = unitText(card, { haulKind: t.haulKind, bodies: t.mass.bodies });
        if (unit) rows.push([d.fieldUnit, unit]);
        if (card.distance_km) rows.push([d.fieldDistance, `${f.number(card.distance_km)} km`]);
        if (card.rate_cents) rows.push([d.fieldRate, f.money(card.rate_cents, card.currency ?? 'EUR')]);
        else if (card.pricing_mode === 'QUOTE') rows.push([d.fieldRate, t.boardQuotes.badge]);
        return { ref: card.ref, rows, link: `${site}/${locale}/carrier/desk#desk-${card.id}` };
      });

      const result = await sendEmail(
        newOrdersDigestEmail({
          to: batch.contact_email,
          companyName: batch.company_name,
          companyId: batch.company_id,
          orders,
          more: plan.more,
          deskLink: `${site}/${locale}/carrier/desk`,
          operatorEmail: operator,
          locale: emailLocale,
        }),
      );
      if (result.sent) sent += 1;
    }

    return sent;
  } catch (cause) {
    console.error('сводка о новых заказах не ушла:', cause instanceof Error ? cause.message : cause);
    return 0;
  }
}
