import 'server-only';

import { renderToBuffer } from '@react-pdf/renderer';
import { businessIdLabel } from '@/lib/country';
import { operatorInbox } from '@/lib/email';
import { emailLocaleOf, emailText } from '@/lib/email/text';
import { createFormat } from '@/lib/format';
import { getDictionary, type Locale } from '@/lib/i18n';
import { notify } from '@/lib/notify';
import { getOperatorProfile, operatorLines } from '@/lib/operator/profile';
import { REPORTS_BUCKET } from '@/lib/reports/generate';
import { WeeklyReport, type ReportTexts } from '@/lib/reports/WeeklyReport';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Hyvityslasku PDF ja ilmoitus yritykselle (26.11.2026).
 *
 * Та же вёрстка, что у счёта за подписку (reports/generate.ts,
 * issueSubscriptionInvoices): продавец Aivomaa Oy, покупатель — компания,
 * строка кредита со знаком минус, НДС по ставке исходного сбора
 * (25,5 % или обратное начисление). Файл — в закрытом бакете отчётов в
 * папке компании: компания читает его по своей политике хранилища,
 * ссылка — /[locale]/reports/credit-note/[id] (на час).
 *
 * Служебным ключом: печать и запись file_path — не действие оператора
 * над правами, а выпуск документа. Ошибка печати не отменяет кредит-
 * ноту: на карточке компании остаётся видимая кнопка «PDF», которая
 * печатает заново.
 */
export async function issueCreditNoteDocument(creditNoteId: string, options: { announce: boolean }): Promise<{ ok: boolean; error?: string }> {
  const admin = createAdminClient();

  const { data: note, error } = await admin
    .from('subscription_credit_notes')
    .select('id, number, fee_id, company_id, invoice_id, issued_on, net_cents, vat_bps, gross_cents, months, reason, file_path')
    .eq('id', creditNoteId)
    .maybeSingle();
  if (error || !note) return { ok: false, error: error?.message ?? 'not found' };

  const [{ data: fee }, { data: invoice }, { data: company }] = await Promise.all([
    admin.from('carrier_subscription_fees').select('month, kind, active_vehicles').eq('id', note.fee_id).maybeSingle(),
    note.invoice_id
      ? admin.from('invoices').select('number, issued_on').eq('id', note.invoice_id).maybeSingle()
      : Promise.resolve({ data: null }),
    admin
      .from('companies')
      .select(
        'name, country, language, contact_email, billing_email, frozen_at, business_id, vat_number, legal_name, legal_street, legal_postal_code, legal_city, legal_country, billing_street, billing_postal_code, billing_city, billing_country',
      )
      .eq('id', note.company_id)
      .maybeSingle(),
  ]);
  if (!fee || !company) return { ok: false, error: 'fee or company missing' };

  const locale = emailLocaleOf(company.language) as Locale;
  const t = await getDictionary(locale);
  const c = t.creditNotes;
  const mail = emailText(emailLocaleOf(company.language));
  const f = createFormat(t.meta.intl);
  const operator = await getOperatorProfile();
  const ids = { businessId: 'Y-tunnus', vatNumber: t.report_.vatNumber };

  const monthLabel = `${Number(fee.month.slice(5, 7))}/${fee.month.slice(0, 4)}`;
  const kind = fee.kind === 'ANNUAL' ? t.subscription.kindAnnual : t.subscription.kindMonth;
  const minus = (cents: number) => `−${f.eur(cents)}`;
  const description = [
    c.pdfLine.replace('{kind}', kind).replace('{month}', monthLabel),
    note.months ? c.pdfMonths.replace('{n}', String(note.months)) : null,
    note.reason,
  ]
    .filter(Boolean)
    .join(' · ');
  const original = invoice?.number ? c.pdfOriginal.replace('{number}', invoice.number) : null;
  const invoiceDate = t.report_.invoiceDate.replace('{date}', f.date(note.issued_on));

  const street = company.billing_street ?? company.legal_street;
  const city = [company.billing_postal_code ?? company.legal_postal_code, company.billing_city ?? company.legal_city]
    .filter(Boolean)
    .join(' ');

  const texts: ReportTexts = {
    parties: [
      { label: t.report_.seller, lines: operatorLines(operator, ids) },
      {
        label: t.report_.customer,
        lines: [
          company.legal_name ?? company.name,
          [street, city, company.billing_country ?? company.legal_country].filter(Boolean).join(', '),
          [
            company.business_id ? `${businessIdLabel(company.country, 'Y-tunnus')} ${company.business_id}` : null,
            company.vat_number ? `${t.report_.vatNumber} ${company.vat_number}` : null,
          ]
            .filter(Boolean)
            .join(' · '),
        ].filter((line): line is string => Boolean(line && line.trim())),
      },
    ],
    title: `${c.pdfTitle} ${note.number}`,
    period: [monthLabel, company.name, invoiceDate, original].filter(Boolean).join(' · '),
    due: null,
    vatNote: note.vat_bps > 0 ? t.report_.subVatNote : t.report_.subVatNoteReverse,
    colRef: t.report_.subColRef,
    colDate: t.report_.subColMonth,
    colRoute: t.report_.subColDescription,
    colVehicle: t.report_.subColVehicles,
    colDistance: '',
    colGross: t.report_.subColUnit,
    colCommission: t.report_.colCommission,
    colNet: t.report_.colNetShipper,
    colDocuments: t.report_.colDocuments,
    total: t.report_.total,
    empty: t.report_.empty,
    closingNote: '',
    operator: `${operator.legal_name} · Y-tunnus ${operator.business_id}`,
    page: t.report_.page,
  };

  try {
    const buffer = await renderToBuffer(
      WeeklyReport({
        texts,
        rows: [
          {
            ref: note.number,
            closedAt: monthLabel,
            route: description,
            vehicle: String(fee.active_vehicles),
            distance: '',
            gross: '',
            commission: null,
            net: minus(note.net_cents),
            documents: 0,
          },
        ],
        totals: {
          gross: minus(note.net_cents),
          commission: null,
          net: minus(note.net_cents),
          distance: '',
          vat:
            note.vat_bps > 0
              ? {
                  label: t.report_.vatLine.replace('{rate}', f.percent(note.vat_bps / 10_000, 1)),
                  amount: minus(note.gross_cents - note.net_cents),
                  grossLabel: t.report_.totalWithVat,
                  gross: minus(note.gross_cents),
                }
              : null,
        },
        withCommission: false,
      }),
    );

    const path = `${note.company_id}/credit-${note.number}.pdf`;
    const { error: upload } = await admin.storage
      .from(REPORTS_BUCKET)
      .upload(path, buffer, { contentType: 'application/pdf', upsert: true });
    if (upload) return { ok: false, error: `upload: ${upload.message}` };

    const { error: save } = await admin.from('subscription_credit_notes').update({ file_path: path }).eq('id', note.id);
    if (save) return { ok: false, error: `file_path: ${save.message}` };
  } catch (cause) {
    return { ok: false, error: cause instanceof Error ? cause.message : String(cause) };
  }

  if (!options.announce) return { ok: true };

  /* Уведомление в кабинете и письмо — на языке компании; замороженной письма нет. */
  const title = `${c.pdfTitle} ${note.number}`;
  const amounts = [
    `${t.creditNotes.colNet}: ${minus(note.net_cents)}`,
    note.vat_bps > 0 ? `${t.creditNotes.colGross}: ${minus(note.gross_cents)}` : null,
  ].filter(Boolean) as string[];
  const to = company.frozen_at ? null : (company.billing_email ?? company.contact_email);

  await notify({
    companyId: note.company_id,
    kind: 'BILLING',
    title,
    body: [description, ...amounts].join('\n'),
    link: '/carrier/subscription',
    email: to
      ? {
          to,
          template: 'subscription_credit_note',
          subject: c.emailSubject.replace('{number}', note.number),
          text: [
            mail.greeting,
            '',
            `${title}. ${invoiceDate}.`,
            ...(original ? [original] : []),
            '',
            c.emailLine,
            description,
            ...amounts,
            '',
            texts.vatNote,
            '',
            t.report_.emailWhere,
            '',
            mail.billing.questions(operatorInbox()),
            '',
            texts.operator,
          ].join('\n'),
        }
      : undefined,
  });

  return { ok: true };
}
