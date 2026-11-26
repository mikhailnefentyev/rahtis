import { renderEmail, renderText, type EmailBlock } from '../layout';
import { emailText, type EmailLocale } from '../text';
import type { EmailMessage } from '../types';

/**
 * Вход в кабинет партнёра-реселлера (26.11.2026). Ссылка — та же
 * одноразовая ссылка установки пароля, что у приглашения компании.
 */
export function partnerInviteEmail(input: {
  to: string;
  partnerName: string;
  link: string;
  operatorEmail: string;
  locale: EmailLocale;
}): EmailMessage {
  const t = emailText(input.locale);
  const heading = t.partnerInvite.heading(input.partnerName);

  const blocks: EmailBlock[] = [
    { kind: 'text', value: t.greeting },
    { kind: 'text', value: t.partnerInvite.body },
    { kind: 'button', label: t.partnerInvite.button, href: input.link },
    { kind: 'note', value: t.partnerInvite.note(input.operatorEmail) },
  ];

  return {
    template: 'partner.invite',
    to: input.to,
    subject: t.partnerInvite.subject(input.partnerName),
    text: renderText({
      heading,
      blocks,
      operatorEmail: input.operatorEmail,
      signature: t.signature,
      neverAsk: t.neverAsk,
    }),
    html: renderEmail({
      heading,
      preheader: t.partnerInvite.preheader,
      blocks,
      operatorEmail: input.operatorEmail,
      tagline: t.brandTagline,
      neverAsk: t.neverAsk,
    }),
    companyId: null,
  };
}
