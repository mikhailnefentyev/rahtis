'use server';

import { clientIp, throttleAllowed } from '@/lib/auth/throttle';
import { COUNTRY_CODES } from '@/lib/country';
import { operatorInbox, sendEmail } from '@/lib/email';
import { renderEmail, renderText, type EmailBlock } from '@/lib/email/layout';
import { siteUrl } from '@/lib/config';
import { defaultLocale, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';

export type PartnerApplyState = { error: string | null; done: boolean };

const EMAIL = /^\S+@\S+\.\S+$/;

function field(formData: FormData, name: string, max: number): string {
  return String(formData.get(name) ?? '')
    .trim()
    .slice(0, max);
}

/**
 * Заявка в партнёрскую программу с открытой страницы /partner-program
 * (30.11.2026). Форма открыта всем: три заявки в час с одного адреса и
 * скрытое поле-ловушка для ботов. Заявку пишет служебный ключ, решает
 * оператор в «Kumppanit»; ему уходит письмо с кнопкой на очередь.
 */
export async function submitPartnerApplicationAction(
  _previous: PartnerApplyState,
  formData: FormData,
): Promise<PartnerApplyState> {
  const raw = String(formData.get('locale') ?? '');
  const locale: Locale = isLocale(raw) ? raw : defaultLocale;
  const t = (await getDictionary(locale)).partnerProgram;

  /* Ловушка: настоящий человек это поле не видит и не заполняет. */
  if (field(formData, 'company_website', 200)) return { error: null, done: true };

  if (!(await throttleAllowed(`partner-apply:${await clientIp()}`, { limit: 3, seconds: 3600 }))) {
    return { error: t.tooMany, done: false };
  }

  const kind = formData.get('kind') === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'COMPANY';
  const legalName = field(formData, 'legal_name', 200);
  const businessId = kind === 'COMPANY' ? field(formData, 'business_id', 40) : '';
  const vat = kind === 'COMPANY' ? field(formData, 'vat_number', 20).toUpperCase().replace(/\s/g, '') : '';
  const invoicing = kind === 'INDIVIDUAL' ? field(formData, 'invoicing_service', 120) : '';
  const country = field(formData, 'country', 2).toUpperCase();
  const contact = kind === 'INDIVIDUAL' ? legalName : field(formData, 'contact_name', 200);
  const email = field(formData, 'email', 254).toLowerCase();
  const phone = field(formData, 'phone', 40);
  const rawWebsite = field(formData, 'website', 300);
  const website = rawWebsite && !/^https?:\/\//i.test(rawWebsite) ? `https://${rawWebsite}` : rawWebsite;
  const markets = field(formData, 'markets', 300);
  const about = field(formData, 'about', 3000);
  const offer = field(formData, 'offer', 3000);
  const parentCode = field(formData, 'parent_code', 20).toUpperCase().replace(/[^A-Z0-9]/g, '');

  const invalid =
    legalName.length < 2 ||
    (kind === 'COMPANY' && businessId.length < 2) ||
    (kind === 'INDIVIDUAL' && invoicing.length < 2) ||
    (vat !== '' && (vat.length < 4 || vat.length > 20)) ||
    !/^[A-Z]{2}$/.test(country) ||
    !(COUNTRY_CODES as readonly string[]).includes(country) ||
    contact.length < 2 ||
    !EMAIL.test(email) ||
    (phone !== '' && phone.length < 5) ||
    (website !== '' && !/^https?:\/\/\S+$/i.test(website)) ||
    markets.length < 2 ||
    about.length < 20 ||
    offer.length < 10 ||
    formData.get('consent') !== 'on';
  if (invalid) return { error: t.invalid, done: false };

  /* Код главного представителя: неизвестный или неактивный — понятный отказ, а не потерянная привязка. */
  if (parentCode) {
    const { data: parent } = /^[A-Z0-9]{3,20}$/.test(parentCode)
      ? await createAdminClient().from('partners').select('id').eq('code', parentCode).eq('active', true).maybeSingle()
      : { data: null };
    if (!parent) return { error: (await getDictionary(locale)).partnerSub.applyRefUnknown, done: false };
  }

  const { data: row, error } = await createAdminClient()
    .from('partner_applications')
    .insert({
      kind,
      legal_name: legalName,
      business_id: businessId || null,
      vat_number: vat || null,
      invoicing_service: invoicing || null,
      country,
      contact_name: contact,
      email,
      phone: phone || null,
      website: website || null,
      markets,
      about,
      offer,
      locale,
      parent_code: parentCode || null,
    })
    .select('id')
    .single();
  if (error || !row) {
    console.error('Заявка партнёра не записана:', error?.code);
    return { error: t.failed, done: false };
  }

  /* Письмо оператору — по-фински, как остальная очередь; не ушло — заявка всё равно в очереди. */
  try {
    const fi = (await getDictionary('fi')).partnerProgram;
    const operator = operatorInbox();
    const heading = fi.mailSubject.replace('{name}', legalName);
    const blocks: EmailBlock[] = [
      {
        kind: 'facts',
        rows: [
          [fi.kindLabel, kind === 'COMPANY' ? fi.appsKindCompany : fi.appsKindIndividual],
          [fi.fieldLegalName, `${legalName}${businessId ? ` (${businessId})` : ''}, ${country}`],
          ...(invoicing ? ([[fi.fieldInvoicing, invoicing]] as Array<[string, string]>) : []),
          [fi.fieldContact, `${contact} · ${email}${phone ? ` · ${phone}` : ''}`],
          [fi.fieldMarkets, markets],
          ...(parentCode ? ([[(await getDictionary('fi')).partnerSub.appsParent, parentCode]] as Array<[string, string]>) : []),
        ],
      },
      { kind: 'text', value: `${fi.fieldAbout}: ${about}` },
      { kind: 'text', value: `${fi.fieldOffer}: ${offer}` },
      { kind: 'button', label: fi.mailOpen, href: `${siteUrl()}/fi/admin/partners#applications` },
    ];
    await sendEmail({
      template: 'partner.application',
      to: operator,
      replyTo: email,
      subject: `RAHTIS · ${heading}`,
      text: renderText({ heading, blocks, operatorEmail: operator, incoming: true }),
      html: renderEmail({ heading, preheader: legalName, blocks, operatorEmail: operator, incoming: true }),
    });
  } catch (cause) {
    console.error('Письмо о заявке партнёра не ушло:', cause instanceof Error ? cause.message : cause);
  }

  return { error: null, done: true };
}
