import { renderEmail, renderText } from '../layout';
import type { EmailMessage } from '../types';
import { countryOpenContent, countryWaitlistContent, countryWaitlistOperatorContent } from './countryWaitlistText';

/** Имена шаблонов в email_outbox. */
export const COUNTRY_WAITLIST_TEMPLATE = 'waitlist.confirmation';
export const COUNTRY_WAITLIST_OPERATOR_TEMPLATE = 'waitlist.new_entry';
export const COUNTRY_OPEN_TEMPLATE = 'waitlist.country_open';

/**
 * Человеку: подтверждение записи в лист ожидания (27.11.2026).
 *
 * Reply-To — ящик оператора: «ответьте на письмо, и мы удалим данные»
 * должно доходить до человека, а не до noreply.
 *
 * Адрес никто не проверял, поэтому в письме нет ничего из формы — ни
 * компании, ни имени (даже в заголовке «Кому»), ни комментария: иначе
 * форма становится способом отправить свой текст на чужой адрес от
 * имени RAHTIS. Только наш текст и страна из нашего списка.
 */
export function countryWaitlistEmail(input: {
  to: string;
  country: string;
  locale: string;
  operatorEmail: string;
}): EmailMessage {
  const c = countryWaitlistContent(input.locale, input);
  return {
    template: COUNTRY_WAITLIST_TEMPLATE,
    to: input.to,
    toName: null,
    replyTo: input.operatorEmail,
    subject: c.subject,
    text: renderText({ heading: c.heading, blocks: c.blocks, operatorEmail: input.operatorEmail, signature: c.signature, neverAsk: c.neverAsk }),
    html: renderEmail({
      heading: c.heading,
      preheader: c.preheader,
      blocks: c.blocks,
      operatorEmail: input.operatorEmail,
      tagline: c.tagline,
      neverAsk: c.neverAsk,
    }),
  };
}

/** Оператору: новая запись в листе ожидания. Reply-To — почта человека. */
export function countryWaitlistOperatorEmail(
  input: Parameters<typeof countryWaitlistOperatorContent>[0] & { operatorEmail: string },
): EmailMessage {
  const c = countryWaitlistOperatorContent(input);
  return {
    template: COUNTRY_WAITLIST_OPERATOR_TEMPLATE,
    to: input.operatorEmail,
    replyTo: input.email,
    subject: c.subject,
    text: renderText({ heading: c.heading, blocks: c.blocks, operatorEmail: input.operatorEmail, incoming: true }),
    html: renderEmail({ heading: c.heading, preheader: c.preheader, blocks: c.blocks, operatorEmail: input.operatorEmail, incoming: true }),
  };
}

/** Человеку из листа ожидания: страна открылась, ссылка — личное приглашение в заявку (03.12.2026). */
export function countryOpenEmail(input: { to: string; country: string; locale: string; link: string; operatorEmail: string }): EmailMessage {
  const c = countryOpenContent(input.locale, input);
  return {
    template: COUNTRY_OPEN_TEMPLATE,
    to: input.to,
    toName: null,
    replyTo: input.operatorEmail,
    subject: c.subject,
    text: renderText({ heading: c.heading, blocks: c.blocks, operatorEmail: input.operatorEmail, signature: c.signature, neverAsk: c.neverAsk }),
    html: renderEmail({
      heading: c.heading,
      preheader: c.preheader,
      blocks: c.blocks,
      operatorEmail: input.operatorEmail,
      tagline: c.tagline,
      neverAsk: c.neverAsk,
    }),
  };
}
