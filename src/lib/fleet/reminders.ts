import 'server-only';

import { siteUrl } from '@/lib/config';
import { operatorInbox } from '@/lib/email';
import { renderEmail, renderText, type EmailBlock } from '@/lib/email/layout';
import { emailLocaleOf, emailText } from '@/lib/email/text';
import { getI18n, isLocale } from '@/lib/i18n';
import { notify } from '@/lib/notify';
import { createAdminClient } from '@/lib/supabase/admin';

export type CarrierDocumentReminderResult = { checked: number; sent: number; errors: string[] };

/** Пороги: за 30 и за 7 дней до конца, и после конца (0) — в первые три дня. */
const AHEAD = 30;
const AFTER = 3;

/**
 * Напоминания о конце лицензии и страховки перевозчика (прогон 08.12.2026, C3).
 *
 * Кончился срок действующего документа компании — машины молча уходят со
 * стола (app.vehicle_is_dispatchable). Перевозчик узнавал об этом, когда
 * заказы переставали приходить. Теперь — уведомление в кабинете и письмо
 * на contact_email за 30 и за 7 дней и ещё раз, когда срок уже вышел.
 *
 * Зовёт ежедневный маршрут /api/reminders/certificates. Берётся
 * действующий (is_current) неотклонённый документ: загрузили новый —
 * прежний перестаёт быть действующим, напоминания по нему прекращаются.
 * Журнал carrier_document_reminders привязан к виду документа, дате
 * окончания и порогу: второй запуск в тот же день упрётся в ключ.
 */
export async function sendCarrierDocumentReminders(now: Date = new Date()): Promise<CarrierDocumentReminderResult> {
  const admin = createAdminClient();
  const today = now.toISOString().slice(0, 10);
  const from = new Date(now.getTime() - AFTER * 86_400_000).toISOString().slice(0, 10);
  const horizon = new Date(now.getTime() + AHEAD * 86_400_000).toISOString().slice(0, 10);

  const { data: rows, error } = await admin
    .from('company_documents')
    .select('company_id, kind, valid_until')
    .in('kind', ['CARRIER_LICENSE', 'INSURANCE'])
    .eq('is_current', true)
    .neq('review_status', 'REJECTED')
    .gte('valid_until', from)
    .lte('valid_until', horizon);
  if (error) return { checked: 0, sent: 0, errors: [error.message] };

  const result: CarrierDocumentReminderResult = { checked: rows?.length ?? 0, sent: 0, errors: [] };
  if (!rows || rows.length === 0) return result;

  const companyIds = [...new Set(rows.map((r) => r.company_id))];
  const [{ data: companies }, { data: sentRows }] = await Promise.all([
    admin
      .from('companies')
      .select('id, kind, also_carrier, status, frozen_at, is_test, language, contact_email')
      .in('id', companyIds),
    admin.from('carrier_document_reminders').select('company_id, kind, valid_until, stage').in('company_id', companyIds),
  ]);
  const byId = new Map((companies ?? []).map((c) => [c.id, c]));
  const sent = new Set((sentRows ?? []).map((r) => `${r.company_id}|${r.kind}|${r.valid_until}|${r.stage}`));

  const base = siteUrl();
  const operator = operatorInbox();

  for (const row of rows) {
    const company = byId.get(row.company_id);
    if (!company || !row.valid_until) continue;
    /* Только перевозчик (и заказчик со второй ролью перевозчика) в работе. */
    if (!(company.kind === 'CARRIER' || company.also_carrier)) continue;
    if (company.status !== 'ACTIVE' || company.frozen_at || company.is_test) continue;

    const daysLeft = Math.round((Date.parse(`${row.valid_until}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
    const stage = daysLeft < 0 ? 0 : daysLeft <= 7 ? 7 : 30;
    const key = `${row.company_id}|${row.kind}|${row.valid_until}|${stage}`;
    if (sent.has(key)) continue;

    /* Сначала журнал: второй параллельный запуск упрётся в первичный ключ. */
    const { error: logError } = await admin
      .from('carrier_document_reminders')
      .insert({ company_id: row.company_id, kind: row.kind, valid_until: row.valid_until, stage });
    if (logError) {
      if (logError.code !== '23505') result.errors.push(logError.message);
      continue;
    }
    sent.add(key);

    /* Текст — fi/en (письма на двух языках), ссылка — на язык компании. */
    const locale = emailLocaleOf(company.language);
    const linkLocale = isLocale(company.language ?? '') ? company.language : locale;
    const { t, m, f } = await getI18n(locale);
    const mail = emailText(locale);
    const document = row.kind === 'INSURANCE' ? t.documents.INSURANCE : t.documents.CARRIER_LICENSE;
    const date = f.date(`${row.valid_until}T12:00:00Z`);
    const title =
      stage === 0
        ? m('documents.expiredReminderTitle', { document, date })
        : m('documents.expiringReminderTitle', { document, date });
    const lead =
      stage === 0
        ? m('documents.expiredReminderLead', { document, date })
        : m('documents.expiringReminderLead', { document, date });
    const link = `${base}/${linkLocale}/carrier/fleet`;

    const blocks: EmailBlock[] = [
      { kind: 'text', value: mail.greeting },
      { kind: 'text', value: lead },
      { kind: 'button', label: t.documents.reminderButton, href: link },
    ];

    await notify({
      companyId: company.id,
      kind: 'MODERATION',
      code: stage === 0 ? 'carrier.document_expired' : 'carrier.document_expiring',
      params: { document: row.kind, date: row.valid_until },
      title,
      body: lead,
      link: '/carrier/fleet',
      email: company.contact_email
        ? {
            to: company.contact_email,
            template: stage === 0 ? 'carrier.document_expired' : 'carrier.document_expiring',
            subject: `RAHTIS · ${title}`,
            text: renderText({ heading: title, blocks, operatorEmail: operator, signature: mail.signature, neverAsk: mail.neverAsk }),
            html: renderEmail({
              heading: title,
              preheader: lead,
              blocks,
              operatorEmail: operator,
              tagline: mail.brandTagline,
              neverAsk: mail.neverAsk,
            }),
          }
        : undefined,
    });
    result.sent += 1;
  }

  return result;
}
