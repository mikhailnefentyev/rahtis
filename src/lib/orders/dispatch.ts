import 'server-only';

import { createHash } from 'node:crypto';
import { siteUrl } from '@/lib/config';
import { operatorInbox, sendEmail } from '@/lib/email';
import { directOrderEmail, orderPublishedEmail } from '@/lib/email/templates/dispatch';
import { emailLocaleOf } from '@/lib/email/text';
import { createFormat } from '@/lib/format';
import { getDictionary, type Locale } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendNewOrderDigests } from './newOrderMail';

/**
 * Рассылка о новом заказе.
 *
 * Письмо здесь — дубль. Уведомление в кабинет пишет триггер базы в той же
 * транзакции, что и публикацию, и оно доходит всегда; почта уходит наружу
 * и там не наша. Поэтому ни одна ошибка в этом файле не должна отменять
 * публикацию: заказ опубликован, даже если ни одно письмо не ушло.
 *
 * Круг получателей и содержимое письма считает база — теми же правилами,
 * которыми живёт стол. Собирать «кто видит заказ» вторым определением в
 * коде значит однажды разослать письмо тому, кому заказ не открыт.
 *
 * Служебным ключом: адреса чужих компаний заказчику не видны, и это
 * правильно. Наружу они и не уходят — попадают прямо в письмо.
 */

type Recipient = {
  company_id: string;
  company_name: string;
  contact_email: string;
  language: string;
};

type Card = {
  ref: string;
  haul_kind: string | null;
  container_feet: number | null;
  ldm: number | string | null;
  cargo_weight_kg: number | null;
  trailer: string | null;
  distance_km: number | null;
  rate_cents: number | null;
  pickup_city: string | null;
  pickup_place: string | null;
  pickup_date: string | null;
  pickup_time: string | null;
  delivery_city: string | null;
};

/**
 * Единица рейса словами: «Kontti 40 ft», номер полуприцепа или
 * «Pakettiauto 1,2 ldm · 800 kg».
 *
 * Различаются они здесь, а не в шаблоне письма: шаблон переводится на
 * два языка, и логика выбора, размноженная по локалям, разойдётся на
 * первой же правке.
 *
 * У экспресса в строке и метры, и вес. Это единственное, по чему
 * перевозчик решает, его это заказ или нет: марки прицепа, которую можно
 * узнать, здесь нет — есть груз, и вопрос только в том, влезет ли он.
 */
function unitLabel(card: Card, t: Awaited<ReturnType<typeof getDictionary>>): string | null {
  if (card.haul_kind === 'CONTAINER') {
    const kind = t.haulKind.CONTAINER;
    return card.container_feet ? `${kind} ${card.container_feet} ft` : kind;
  }

  if (card.haul_kind === 'VAN' || card.haul_kind === 'TRUCK') {
    const parts = [t.haulKind[card.haul_kind]];
    if (card.ldm) parts.push(`${String(card.ldm).replace('.', ',')} ldm`);
    if (card.cargo_weight_kg) parts.push(`${card.cargo_weight_kg} kg`);
    return parts.join(' · ');
  }

  return card.trailer ?? t.haulKind.TRAILER;
}

export async function dispatchPublishedOrder(orderId: string): Promise<void> {
  try {
    const admin = createAdminClient();

    /*
     * Kuormavahti: совпавшие подписки с флажком письма получают своё
     * письмо об этом заказе сразу, как раньше. Отметку «письмо ушло»
     * ставит сама функция, повторный вызов ничего не вернёт. В сводку
     * (ниже) такой заказ этой компании не попадёт — new_order_digest_take
     * его пропускает: одно письмо об одном заказе (25.11.2026).
     */
    const { data: watchers } = await admin.rpc('lane_watch_take_recipients', { p_order_id: orderId });
    const laneOf = new Map<string, Recipient & { lane: string }>();
    for (const w of (watchers ?? []) as (Recipient & { lane: string })[]) {
      if (!laneOf.has(w.company_id)) laneOf.set(w.company_id, w);
    }

    if (laneOf.size > 0) {
      const [{ data: card }, { data: money }] = await Promise.all([
        admin.rpc('order_dispatch_card', { p_order_id: orderId }),
        /* Валюта цены: стол RAHTIS — евро, «напрямую с перевозчиком» — выбранная заказчиком. */
        admin.from('orders').select('currency, pricing_mode').eq('id', orderId).maybeSingle(),
      ]);
      const currency = money?.currency ?? 'EUR';
      const order = card as Card | null;

      if (order) {
        const from = order.pickup_city ?? '—';
        const to = order.delivery_city ?? from;
        const operator = operatorInbox();
        const site = siteUrl();

        /* Последовательно: провайдер почты считает запросы в секунду. */
        for (const carrier of laneOf.values()) {
          const locale = emailLocaleOf(carrier.language) as Locale;
          const t = await getDictionary(locale);
          const f = createFormat(t.meta.intl);

          const pickupAt = order.pickup_date
            ? [f.date(order.pickup_date), order.pickup_time?.slice(0, 5)].filter(Boolean).join(' · ')
            : null;

          await sendEmail(
            orderPublishedEmail({
              to: carrier.contact_email,
              companyName: carrier.company_name,
              companyId: carrier.company_id,
              ref: order.ref,
              from,
              to_: to,
              pickup: [order.pickup_place, pickupAt].filter(Boolean).join(' · ') || null,
              unit: unitLabel(order, t),
              distance: order.distance_km ? `${f.number(order.distance_km)} km` : null,
              /* Запрос цены (25.11.2026): вместо суммы — «Hintapyyntö». */
              rate: order.rate_cents
                ? f.money(order.rate_cents, currency)
                : money?.pricing_mode === 'QUOTE'
                  ? t.boardQuotes.badge
                  : null,
              link: `${site}/${locale}/carrier/desk#desk-${orderId}`,
              operatorEmail: operator,
              locale: emailLocaleOf(carrier.language),
              lane: carrier.lane,
            }),
          );
        }
      }
    }
  } catch (cause) {
    /*
     * Публикация уже состоялась и откату не подлежит. Молчать при этом
     * нельзя: неотправленная рассылка — это заказ, о котором никто не
     * узнал, и разбирать такое постфактум придётся по логу.
     */
    console.error('рассылка о заказе не ушла:', cause instanceof Error ? cause.message : cause);
  }

  /*
   * Остальным, кто видит заказ на столе, — письмо-сводка (25.11.2026):
   * не чаще раза в час на компанию. Кому час уже прошёл, получает её
   * сейчас; остальным её соберёт задание раз в 5 минут.
   */
  await sendNewOrderDigests(orderId);
}

/**
 * Письмо перевозчику о прямом заказе его машине.
 *
 * Уведомление в кабинет и во входящие водителя пишет триггер базы; это
 * письмо — дубль для того, кто кабинет сейчас не открыт. Как и рассылка,
 * оно не отменяет назначение: заказ ждёт машину, даже если письмо не
 * ушло.
 */
export async function notifyDirectOrder(orderId: string): Promise<void> {
  try {
    const admin = createAdminClient();

    const [{ data: card }, { data: order }] = await Promise.all([
      admin.rpc('order_dispatch_card', { p_order_id: orderId }),
      admin
        .from('orders')
        .select(
          'status, deadline_at, assigned_company_id, currency, carrier:companies!orders_assigned_company_id_fkey(name, contact_email, language), vehicle:vehicles!orders_assigned_vehicle_id_fkey(plate), shipper_company_id',
        )
        .eq('id', orderId)
        .maybeSingle(),
    ]);

    const c = card as Card | null;
    /* Уже подтверждён, отменён или это выбор со стола — писать не о чем. */
    if (!c || !order || order.status !== 'AWAIT_DRIVER' || order.deadline_at) return;

    const carrier = order.carrier as { name: string; contact_email: string | null; language: string | null } | null;
    const plate = (order.vehicle as { plate: string } | null)?.plate ?? '';
    /*
     * Заказчик — кодом, как в разделе Asiakkaat (carrier_partners), а не
     * названием: зная заказчика, перевозчик договорился бы с ним мимо
     * платформы.
     */
    const shipper = `Asiakas ${createHash('md5').update(order.shipper_company_id).digest('hex').slice(0, 4).toUpperCase()}`;

    if (!carrier?.contact_email || !order.assigned_company_id) return;

    const locale = emailLocaleOf(carrier.language) as Locale;
    const t = await getDictionary(locale);
    const f = createFormat(t.meta.intl);

    const from = c.pickup_city ?? '—';
    const pickupAt = c.pickup_date
      ? [f.date(c.pickup_date), c.pickup_time?.slice(0, 5)].filter(Boolean).join(' · ')
      : null;

    await sendEmail(
      directOrderEmail({
        to: carrier.contact_email,
        companyName: carrier.name,
        companyId: order.assigned_company_id,
        ref: c.ref,
        plate,
        shipper,
        from,
        to_: c.delivery_city ?? from,
        pickup: [c.pickup_place, pickupAt].filter(Boolean).join(' · ') || null,
        unit: unitLabel(c, t),
        distance: c.distance_km ? `${f.number(c.distance_km)} km` : null,
        rate: c.rate_cents ? f.money(c.rate_cents, order.currency) : null,
        link: `${siteUrl()}/${locale}/carrier/desk`,
        operatorEmail: operatorInbox(),
        locale: emailLocaleOf(carrier.language),
      }),
    );
  } catch (cause) {
    console.error('письмо о прямом заказе не ушло:', cause instanceof Error ? cause.message : cause);
  }
}

/**
 * Был ли заказ хоть раз на общем столе.
 *
 * Спрашивается до отмены прямого назначения: после неё заказ впервые
 * выходит на стол, и рассылать его нужно так же, как новую публикацию.
 * Отличить это по одной строке после отмены нельзя — дату публикации к
 * тому моменту уже поставил триггер.
 */
export async function wasPublished(orderId: string): Promise<boolean> {
  const { data } = await createAdminClient()
    .from('orders')
    .select('published_at')
    .eq('id', orderId)
    .maybeSingle();

  return Boolean(data?.published_at);
}
