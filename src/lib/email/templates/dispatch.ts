import { renderEmail, renderText, type EmailBlock } from '../layout';
import { emailText, type EmailLocale } from '../text';
import type { EmailMessage } from '../types';

/**
 * Рассылка о новом заказе.
 *
 * Единственное письмо платформы, которое уходит не адресату события, а
 * всем, кому работа открыта. Из этого следует всё остальное в нём.
 *
 * Оно короткое. Перевозчик читает его на телефоне между рейсами и решает
 * ровно одно — открывать стол или нет. Поэтому суть письма — заголовок
 * «откуда → куда» и таблица из пяти строк, а не абзац, который надо
 * дочитать до ставки.
 *
 * Контактов получателя груза здесь нет, как нет их и на столе: пока
 * заказ не закреплён за перевозчиком, это данные третьего лица. Круг
 * полей письма умышленно совпадает с тем, что показывает desk_orders.
 *
 * Внизу сказано, почему письмо пришло. Рассылка приходит тому, кто на
 * неё не подписывался явно, и человек вправе понимать основание, не
 * спрашивая нас.
 */
export function orderPublishedEmail(input: {
  to: string;
  companyName: string;
  companyId: string;
  ref: string;
  from: string;
  to_: string;
  pickup: string | null;
  unit: string | null;
  distance: string | null;
  rate: string | null;
  link: string;
  operatorEmail: string;
  locale: EmailLocale;
  /** Kuormavahti: письмо пришло по подписке на это направление — так и сказано внизу. */
  lane?: string | null;
}): EmailMessage {
  const t = emailText(input.locale);
  const heading = t.dispatch.heading(input.from, input.to_);

  const rows: Array<[string, string]> = [[t.dispatch.fieldOrder, input.ref]];
  if (input.pickup) rows.push([t.dispatch.fieldPickup, input.pickup]);
  rows.push([t.dispatch.fieldRoute, `${input.from} → ${input.to_}`]);
  if (input.unit) rows.push([t.dispatch.fieldUnit, input.unit]);
  if (input.distance) rows.push([t.dispatch.fieldDistance, input.distance]);
  if (input.rate) rows.push([t.dispatch.fieldRate, input.rate]);

  const blocks: EmailBlock[] = [
    { kind: 'text', value: t.dispatch.lead },
    { kind: 'facts', rows },
    { kind: 'button', label: t.dispatch.button, href: input.link },
    { kind: 'note', value: input.lane ? t.dispatch.laneNote(input.lane) : t.dispatch.note },
  ];

  return {
    template: input.lane ? 'lane.match' : 'order.published',
    to: input.to,
    toName: input.companyName,
    subject: t.dispatch.subject(input.ref, input.from, input.to_),
    text: renderText({
      heading,
      blocks,
      operatorEmail: input.operatorEmail,
      signature: t.signature,
      neverAsk: t.neverAsk,
    }),
    html: renderEmail({
      heading,
      preheader: t.dispatch.preheader(input.ref),
      blocks,
      operatorEmail: input.operatorEmail,
      tagline: t.brandTagline,
      neverAsk: t.neverAsk,
    }),
    companyId: input.companyId,
  };
}

/**
 * Прямой заказ знакомой машине.
 *
 * В отличие от рассылки, адресат здесь один, и письмо не «есть работа,
 * посмотри», а «тебя ждут». Срока нет, поэтому в письме его нет тоже:
 * вместо отсчёта сказано, что заказ ждёт и что будет при отказе.
 *
 * Заказчик назван по имени — перевозчик видит его и на столе, и именно
 * имя отличает постоянного клиента от случайного.
 */
export function directOrderEmail(input: {
  to: string;
  companyName: string;
  companyId: string;
  ref: string;
  plate: string;
  shipper: string;
  from: string;
  to_: string;
  pickup: string | null;
  unit: string | null;
  distance: string | null;
  rate: string | null;
  link: string;
  operatorEmail: string;
  locale: EmailLocale;
}): EmailMessage {
  const t = emailText(input.locale);
  const heading = t.direct.heading(input.plate);

  const rows: Array<[string, string]> = [[t.dispatch.fieldOrder, input.ref]];
  if (input.pickup) rows.push([t.dispatch.fieldPickup, input.pickup]);
  rows.push([t.dispatch.fieldRoute, `${input.from} → ${input.to_}`]);
  if (input.unit) rows.push([t.dispatch.fieldUnit, input.unit]);
  if (input.distance) rows.push([t.dispatch.fieldDistance, input.distance]);
  if (input.rate) rows.push([t.dispatch.fieldRate, input.rate]);

  const blocks: EmailBlock[] = [
    { kind: 'text', value: t.direct.lead(input.shipper) },
    { kind: 'facts', rows },
    { kind: 'button', label: t.direct.button, href: input.link },
    { kind: 'note', value: t.direct.note },
  ];

  return {
    template: 'order.direct',
    to: input.to,
    toName: input.companyName,
    subject: t.direct.subject(input.ref, input.plate),
    text: renderText({
      heading,
      blocks,
      operatorEmail: input.operatorEmail,
      signature: t.signature,
      neverAsk: t.neverAsk,
    }),
    html: renderEmail({
      heading,
      preheader: t.direct.preheader(input.shipper),
      blocks,
      operatorEmail: input.operatorEmail,
      tagline: t.brandTagline,
      neverAsk: t.neverAsk,
    }),
    companyId: input.companyId,
  };
}

/**
 * Сводка о новых заказах стола (решение владельца 25.11.2026).
 *
 * Не чаще одного письма компании в час: в нём все заказы, вышедшие на
 * стол с прошлого письма, — каждый своей таблицей (номер, маршрут со
 * странами, забор, единица, цена) и ссылкой прямо на карточку на столе.
 * Строки собирает вызывающий (src/lib/orders/newOrderMail.ts) — уже на
 * языке письма.
 */
export function newOrdersDigestEmail(input: {
  to: string;
  companyName: string;
  companyId: string;
  orders: Array<{ ref: string; rows: Array<[string, string]>; link: string }>;
  more: number;
  deskLink: string;
  operatorEmail: string;
  locale: EmailLocale;
}): EmailMessage {
  const t = emailText(input.locale);
  const count = input.orders.length + input.more;
  const heading = t.newOrders.heading(count);

  const blocks: EmailBlock[] = [{ kind: 'text', value: t.newOrders.lead }];
  for (const order of input.orders) {
    blocks.push({ kind: 'facts', rows: order.rows });
    blocks.push({ kind: 'text', value: `${t.newOrders.open}: ${order.link}` });
  }
  if (input.more > 0) blocks.push({ kind: 'text', value: t.newOrders.more(input.more) });
  blocks.push({ kind: 'button', label: t.newOrders.button, href: input.deskLink });
  blocks.push({ kind: 'note', value: t.newOrders.note });

  return {
    template: 'order.digest',
    to: input.to,
    toName: input.companyName,
    subject: t.newOrders.subject(count, input.orders[0]?.ref ?? ''),
    text: renderText({
      heading,
      blocks,
      operatorEmail: input.operatorEmail,
      signature: t.signature,
      neverAsk: t.neverAsk,
    }),
    html: renderEmail({
      heading,
      preheader: t.newOrders.preheader(count),
      blocks,
      operatorEmail: input.operatorEmail,
      tagline: t.brandTagline,
      neverAsk: t.neverAsk,
    }),
    companyId: input.companyId,
  };
}
