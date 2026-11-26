import 'server-only';

import { siteUrl } from '@/lib/config';
import { todayInHelsinki } from '@/lib/dates';
import { operatorInbox, sendEmail } from '@/lib/email';
import { renderEmail, renderText, type EmailBlock } from '@/lib/email/layout';
import { createFormat } from '@/lib/format';
import { getDictionary } from '@/lib/i18n';
import { loadReconciliation, recordReminder } from './load';
import { previousMonth } from './summary';

export type ReminderResult = { month: string; sent: boolean; skipped?: 'reconciled'; error?: string };

/**
 * Письмо оператору о ежемесячной сверке (26.11.2026): 5-го и далее раз в
 * неделю (pg_cron rahtis-reconciliation → /api/reconciliation/remind),
 * пока прошлый месяц не отмечен сверенным. Чек-лист с цифрами и кнопка
 * на /admin/reconciliation. По-фински: ящик оператора один.
 */
export async function sendReconciliationReminder(now: Date = new Date(), requested?: string | null): Promise<ReminderResult> {
  const today = todayInHelsinki(now);
  const month = requested && /^\d{4}-\d{2}-01$/.test(requested) ? requested : previousMonth(today);

  const data = await loadReconciliation(month, today);
  if (data.reconciled) return { month, sent: false, skipped: 'reconciled' };

  const t = await getDictionary('fi');
  const r = t.reconciliation;
  const f = createFormat(t.meta.intl);
  const s = data.summary;
  const label = `${Number(month.slice(5, 7))}/${month.slice(0, 4)}`;
  const count = (c: { count: number; cents: number }) => `${c.count} · ${f.eur(c.cents)}`;

  const facts: Array<[string, string]> = [
    [r.feesTitle.replace('{month}', label), count(s.fees.all)],
    [r.feesInvoiced, count(s.fees.invoiced)],
    [r.feesNotInvoiced, count(s.fees.notInvoiced)],
    [r.feesPaid, count(s.fees.paid)],
    [r.overdue, count(s.overdue)],
    [r.creditNotes, count(s.creditNotes)],
    [
      r.partnersTitle,
      s.partners.length === 0 ? r.partnersNone : s.partners.map((p) => `${p.code} ${f.eur(p.balance_cents)}`).join(', '),
    ],
    [
      r.partnersDue.replace('{count}', String(s.partnersDue.length)),
      s.quarterClosed ? s.partnersDue.map((p) => p.code).join(', ') || '—' : r.partnersNotQuarter,
    ],
    [r.integrations, s.integrationsNew === null ? r.unavailable : String(s.integrationsNew)],
    [r.closures, String(s.closuresOpen)],
  ];

  const operator = operatorInbox();
  const subject = r.emailSubject.replace('{month}', label);
  const link = `${siteUrl()}/fi/admin/reconciliation?month=${month.slice(0, 7)}`;
  const blocks: EmailBlock[] = [
    { kind: 'text', value: r.emailIntro },
    { kind: 'facts', rows: facts },
    { kind: 'text', value: s.attention > 0 ? r.attention.replace('{count}', String(s.attention)) : r.allClear },
    { kind: 'text', value: r.emailOutro },
    { kind: 'button', label: r.noticeOpen, href: link },
  ];

  const result = await sendEmail({
    template: 'operator.reconciliation',
    to: operator,
    subject: `RAHTIS · ${subject}`,
    text: renderText({ heading: subject, blocks, operatorEmail: operator, incoming: true }),
    html: renderEmail({ heading: subject, preheader: r.emailIntro, blocks, operatorEmail: operator, incoming: true }),
  });

  await recordReminder(month);
  return { month, sent: result.sent, ...(result.error ? { error: result.error } : {}) };
}
