import { renderEmail, renderText } from '../layout';
import type { EmailMessage } from '../types';
import { driverInviteContent, type DriverInviteLocale } from './driverInviteText';

/** Имя шаблона в email_outbox. */
export const DRIVER_INVITE_TEMPLATE = 'driver.invite';

/**
 * Водителю: приглашение в приложение от его перевозчика (27.11.2026).
 *
 * Reply-To — почта перевозчика: водитель отвечает своему работодателю,
 * а не на noreply и не оператору платформы.
 */
export function driverInviteEmail(input: {
  to: string;
  toName: string | null;
  companyName: string;
  companyId: string;
  replyTo: string | null;
  link: string;
  code: string | null;
  /** У водителя уже есть вход: письмо предупреждает, что прежний телефон выйдет. */
  relinked: boolean;
  operatorEmail: string;
  locale: DriverInviteLocale;
}): EmailMessage {
  const c = driverInviteContent(input.locale, input);

  return {
    template: DRIVER_INVITE_TEMPLATE,
    to: input.to,
    toName: input.toName,
    replyTo: input.replyTo,
    subject: c.subject,
    text: renderText({
      heading: c.heading,
      blocks: c.blocks,
      operatorEmail: input.operatorEmail,
      signature: c.signature,
      neverAsk: c.neverAsk,
    }),
    html: renderEmail({
      heading: c.heading,
      preheader: c.preheader,
      blocks: c.blocks,
      operatorEmail: input.operatorEmail,
      tagline: c.tagline,
      neverAsk: c.neverAsk,
    }),
    companyId: input.companyId,
  };
}
