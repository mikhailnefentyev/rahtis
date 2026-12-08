import { renderEmail, renderText, type EmailBlock } from '../layout';
import { emailText, type EmailLocale } from '../text';
import type { EmailAttachment, EmailMessage } from '../types';
import type { ClaimEventKind, ClaimKind, ClaimStatus } from '@/types/db';

/**
 * Письма о claims.
 *
 * Тексты здесь, а не в общем text.ts: у claim свои четыре события, два
 * словаря статусов и видов, и в общем файле они растворились бы между
 * приглашением и восстановлением пароля.
 *
 * Письмо самодостаточно: номер claim, номер рейса, вид, статус, и что
 * произошло. Текст комментария в письмо не кладётся — переписка по спору
 * живёт в кабинете, где у неё есть история и доступ по ролям, а письмо
 * пересылают куда угодно.
 */

const TEXT = {
  fi: {
    kind: {
      CARGO_DAMAGE: 'Lastin tai perävaunun vaurio',
      SHORTAGE: 'Vajaus',
      DOWNTIME: 'Odotusaika',
      DEVIATION: 'Poikkeama reitissä tai aikataulussa',
      OTHER: 'Muu',
    } satisfies Record<ClaimKind, string>,
    status: {
      OPEN: 'Avoin',
      IN_REVIEW: 'Käsittelyssä',
      RESOLVED: 'Ratkaistu',
      REJECTED: 'Hylätty',
    } satisfies Record<ClaimStatus, string>,
    subject: {
      CREATED: (ref: string) => `RAHTIS · uusi reklamaatio ${ref}`,
      COMMENT: (ref: string) => `RAHTIS · uusi viesti reklamaatiossa ${ref}`,
      ATTACHMENT: (ref: string) => `RAHTIS · uusi liite reklamaatiossa ${ref}`,
      STATUS: (ref: string) => `RAHTIS · reklamaation ${ref} tila muuttui`,
    } satisfies Record<ClaimEventKind, (ref: string) => string>,
    lead: {
      CREATED:
        'Kuljetuksesta on tehty reklamaatio. RAHTIS käsittelee sen ja hoitaa viestit osapuolten välillä.',
      COMMENT:
        'Reklamaatioon on tullut uusi viesti. Voitte lukea sen ja vastata siihen RAHTIKSESSA.',
      ATTACHMENT: 'Reklamaatioon on lisätty uusi tiedosto.',
      STATUS: 'Reklamaation tila on muuttunut.',
    } satisfies Record<ClaimEventKind, string>,
    claim: 'Reklamaatio',
    trip: 'Kuljetus',
    type: 'Tyyppi',
    state: 'Tila',
    resolution: 'Ratkaisu',
    button: 'Avaa reklamaatio',
    operatorLead: 'Uusi reklamaatio odottaa käsittelyä.',
    directLead:
      'Kuljetuksesta on tehty reklamaatio. Kuljetussopimus on suoraan teidän ja vastapuolen välinen, joten käsittelette asian keskenänne RAHTIKSESSA – RAHTIS ei osallistu käsittelyyn.',
    filedBy: 'Reklamaation tekijä',
    party: { SHIPPER: 'Tilaaja', CARRIER: 'Kuljetusliike', ADMIN: 'RAHTIS' },
  },
  en: {
    kind: {
      CARGO_DAMAGE: 'Cargo or trailer damage',
      SHORTAGE: 'Shortage',
      DOWNTIME: 'Waiting time',
      DEVIATION: 'Route or schedule deviation',
      OTHER: 'Other',
    } satisfies Record<ClaimKind, string>,
    status: {
      OPEN: 'Open',
      IN_REVIEW: 'In review',
      RESOLVED: 'Resolved',
      REJECTED: 'Rejected',
    } satisfies Record<ClaimStatus, string>,
    subject: {
      CREATED: (ref: string) => `RAHTIS · new claim ${ref}`,
      COMMENT: (ref: string) => `RAHTIS · new message in claim ${ref}`,
      ATTACHMENT: (ref: string) => `RAHTIS · new attachment in claim ${ref}`,
      STATUS: (ref: string) => `RAHTIS · claim ${ref} status changed`,
    } satisfies Record<ClaimEventKind, (ref: string) => string>,
    lead: {
      CREATED:
        'A claim has been filed for a trip. RAHTIS handles it and passes messages between the parties.',
      COMMENT: 'There’s a new message in the claim. You can read it and reply in RAHTIS.',
      ATTACHMENT: 'A new file has been attached to the claim.',
      STATUS: 'The status of the claim has changed.',
    } satisfies Record<ClaimEventKind, string>,
    claim: 'Claim',
    trip: 'Trip',
    type: 'Type',
    state: 'Status',
    resolution: 'Resolution',
    button: 'Open claim',
    operatorLead: 'A new claim is waiting for review.',
    directLead:
      'A claim has been filed for a trip. The contract of carriage is directly between you and the other party, so you handle it together in RAHTIS – RAHTIS does not take part in it.',
    filedBy: 'Filed by',
    party: { SHIPPER: 'Shipper', CARRIER: 'Carrier', ADMIN: 'RAHTIS' },
  },
} as const;

export type ClaimEmailInput = {
  event: ClaimEventKind;
  to: string;
  companyId: string | null;
  locale: EmailLocale;
  claimRef: string;
  orderRef: string;
  kind: ClaimKind;
  status: ClaimStatus;
  filedBy: 'SHIPPER' | 'CARRIER';
  resolution: string | null;
  link: string;
  operatorEmail: string;
  /** Письмо оператору: другой вводный абзац и сторона-подавший в фактах. */
  forOperator?: boolean;
  /** Дополнительные строки фактов — оператору: куда ушло зеркало. */
  extraRows?: Array<[string, string]>;
  /** Текст сообщения — только в письме оператору, сторонам он не пересылается. */
  message?: string | null;
  /**
   * Прямой заказ (contract_party = CARRIER): спор между сторонами без
   * оператора (решение 08.12.2026) — свой вводный абзац, ответ на письмо
   * не уходит оператору.
   */
  direct?: boolean;
};

export function claimEmail(input: ClaimEmailInput): EmailMessage {
  const t = emailText(input.locale);
  const c = TEXT[input.locale];

  const subject = c.subject[input.event](input.claimRef);
  const lead =
    input.forOperator && input.event === 'CREATED'
      ? c.operatorLead
      : input.direct && input.event === 'CREATED'
        ? c.directLead
        : c.lead[input.event];

  const rows: Array<[string, string]> = [
    [c.claim, input.claimRef],
    [c.trip, input.orderRef],
    [c.type, c.kind[input.kind]],
    [c.state, c.status[input.status]],
  ];

  if (input.forOperator) rows.push([c.filedBy, c.party[input.filedBy]]);
  if (input.resolution && input.event === 'STATUS') rows.push([c.resolution, input.resolution]);
  if (input.extraRows) rows.push(...input.extraRows);

  const blocks: EmailBlock[] = [
    { kind: 'text', value: t.greeting },
    { kind: 'text', value: lead },
    { kind: 'facts', rows },
    ...(input.message ? [{ kind: 'text' as const, value: input.message }] : []),
    { kind: 'button', label: c.button, href: input.link },
  ];

  return {
    template: `claim.${input.event.toLowerCase()}`,
    to: input.to,
    /* Ответ на любое письмо о claim — оператору: он ведёт спор. У прямого заказа спор ведут стороны в кабинете. */
    replyTo: input.direct ? null : input.operatorEmail,
    subject,
    companyId: input.companyId,
    text: renderText({
      heading: subject,
      blocks,
      operatorEmail: input.operatorEmail,
      signature: t.signature,
      neverAsk: t.neverAsk,
    }),
    html: renderEmail({
      heading: subject,
      preheader: lead,
      blocks,
      operatorEmail: input.operatorEmail,
      tagline: t.brandTagline,
      neverAsk: t.neverAsk,
    }),
  };
}

/* ── Зеркало claim второй стороне ────────────────────────────────── */

const MIRROR = {
  fi: {
    subject: (ref: string, order: string) => `RAHTIS · reklamaatio ${ref} · kuljetus ${order}`,
    heading: (order: string) => `Reklamaatio kuljetuksesta ${order}`,
    lead: {
      SHIPPER: (order: string) =>
        `Välitämme teille reklamaation, joka koskee kuljetusta ${order}. Tilaaja on tehnyt sen meille, Aivomaa Oy:lle, ja käsittelemme asian kanssanne.`,
      CARRIER: (order: string) =>
        `Välitämme teille reklamaation, joka koskee kuljetusta ${order}. Kuljetuksen ajanut kuljetusliike on tehnyt sen meille, Aivomaa Oy:lle, ja käsittelemme asian kanssanne.`,
    },
    description: 'Kuvaus',
    route: 'Reitti',
    closed: 'Päättyi',
    vehicle: 'Ajoneuvo',
    place: 'Missä tapahtui',
    amount: 'Vaadittu summa (veroton)',
    files: 'Liitteet',
    filesAttached: (n: number) => `${n} kpl liitteenä`,
    reply: (operator: string, ref: string) =>
      `Vastatkaa suoraan tähän viestiin – vastaus menee RAHTIKSEN asiakaspalveluun (${operator}). Hoidamme asian sähköpostitse, joten pitäkää reklamaation numero ${ref} viestin otsikossa. Reklamaation tilan ja ratkaisun näette myös RAHTIKSESSA.`,
    button: 'Avaa reklamaatio',
  },
  en: {
    subject: (ref: string, order: string) => `RAHTIS · claim ${ref} · trip ${order}`,
    heading: (order: string) => `Claim on trip ${order}`,
    lead: {
      SHIPPER: (order: string) =>
        `We are forwarding you a claim about trip ${order}. The shipper filed it with us, Aivomaa Oy, and we will handle it with you.`,
      CARRIER: (order: string) =>
        `We are forwarding you a claim about trip ${order}. The carrier who ran the trip filed it with us, Aivomaa Oy, and we will handle it with you.`,
    },
    description: 'Description',
    route: 'Route',
    closed: 'Completed',
    vehicle: 'Vehicle',
    place: 'Where it happened',
    amount: 'Amount claimed (excl. VAT)',
    files: 'Attachments',
    filesAttached: (n: number) => `${n} attached`,
    reply: (operator: string, ref: string) =>
      `Just reply to this email – your reply goes to RAHTIS support (${operator}). We’ll handle this by email, so please keep claim number ${ref} in the subject line. You can also follow the claim’s status and resolution in RAHTIS.`,
    button: 'Open claim',
  },
} as const;

export type ClaimMirrorInput = {
  to: string;
  companyId: string;
  locale: EmailLocale;
  claimRef: string;
  orderRef: string;
  filedBy: 'SHIPPER' | 'CARRIER';
  kind: ClaimKind;
  description: string;
  route: string | null;
  closedAt: string | null;
  vehicle: string | null;
  place: string | null;
  amount: string | null;
  attachments: EmailAttachment[];
  link: string;
  operatorEmail: string;
};

/**
 * Claim, пересланный второй стороне от имени Aivomaa Oy.
 *
 * Самодостаточное письмо, а не «откройте кабинет»: с него начинается
 * переписка по почте, и всё, о чём спорят, должно быть в нём — текст,
 * сумма, место, вложения. Ответ приходит оператору (Reply-To), номер
 * claim стоит в теме, чтобы ветка писем не рассыпалась.
 *
 * Имя подавшего не называется: заказчику — потому что перевозчик ему
 * не раскрывается, перевозчику — потому что контрагент в этом споре
 * Aivomaa Oy, а не заказчик.
 */
export function claimMirrorEmail(input: ClaimMirrorInput): EmailMessage {
  const t = emailText(input.locale);
  const c = TEXT[input.locale];
  const m = MIRROR[input.locale];

  const subject = m.subject(input.claimRef, input.orderRef);
  const heading = m.heading(input.orderRef);
  const lead = m.lead[input.filedBy](input.orderRef);

  const rows: Array<[string, string]> = [
    [c.claim, input.claimRef],
    [c.trip, input.orderRef],
    [c.type, c.kind[input.kind]],
  ];
  if (input.route) rows.push([m.route, input.route]);
  if (input.closedAt) rows.push([m.closed, input.closedAt]);
  if (input.vehicle) rows.push([m.vehicle, input.vehicle]);
  if (input.place) rows.push([m.place, input.place]);
  if (input.amount) rows.push([m.amount, input.amount]);
  if (input.attachments.length) rows.push([m.files, m.filesAttached(input.attachments.length)]);

  const blocks: EmailBlock[] = [
    { kind: 'text', value: t.greeting },
    { kind: 'text', value: lead },
    { kind: 'facts', rows },
    { kind: 'text', value: `${m.description}: ${input.description}` },
    { kind: 'note', value: m.reply(input.operatorEmail, input.claimRef) },
    { kind: 'button', label: m.button, href: input.link },
  ];

  return {
    template: 'claim.mirror',
    to: input.to,
    replyTo: input.operatorEmail,
    subject,
    companyId: input.companyId,
    attachments: input.attachments,
    text: renderText({
      heading,
      blocks,
      operatorEmail: input.operatorEmail,
      signature: t.signature,
      neverAsk: t.neverAsk,
    }),
    html: renderEmail({
      heading,
      preheader: lead,
      blocks,
      operatorEmail: input.operatorEmail,
      tagline: t.brandTagline,
      neverAsk: t.neverAsk,
    }),
  };
}
