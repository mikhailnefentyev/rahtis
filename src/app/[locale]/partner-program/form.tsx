'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { Button, Card, CardBody, Field, Input, InputMono, Select, Textarea } from '@/components/ui';
import { useKeepOnError } from '@/lib/forms/keepOnError';
import { useI18n } from '@/lib/i18n/provider';
import { submitPartnerApplicationAction, type PartnerApplyState } from '@/lib/partnerProgram/applyActions';

const LOCALE_COUNTRY: Record<string, string> = {
  fi: 'FI', sv: 'SE', et: 'EE', lv: 'LV', lt: 'LT', pl: 'PL', ro: 'RO', cs: 'CZ', es: 'ES', it: 'IT', pt: 'PT', el: 'GR', bg: 'BG', hr: 'HR', sl: 'SI', sk: 'SK', hu: 'HU', nl: 'NL', fr: 'FR', de: 'DE', en: 'FI', ru: 'FI',
};

/**
 * Заявка в партнёрскую программу: компания или физлицо через сервис
 * laskutus, рассказ о себе и что может предложить. Все поля на виду,
 * подписи не прячутся в плейсхолдеры; введённое переживает отказ.
 */
export function PartnerApplyForm({
  countries,
  privacyHref,
  refCode,
}: {
  countries: Array<{ code: string; name: string }>;
  privacyHref: string;
  /** Код главного представителя из ссылки ?ref= (30.11.2026). */
  refCode: string;
}) {
  const { t, locale } = useI18n();
  const p = t.partnerProgram;
  const sub = t.partnerSub;
  const [state, action, pending] = useActionState<PartnerApplyState, FormData>(submitPartnerApplicationAction, {
    error: null,
    done: false,
  });
  const keep = useKeepOnError(state);
  const [kind, setKind] = useState<'COMPANY' | 'INDIVIDUAL'>('COMPANY');
  const defaultCountry = countries.some((c) => c.code === LOCALE_COUNTRY[locale]) ? LOCALE_COUNTRY[locale] : countries[0]?.code;
  const optional = (label: string) => `${label} ${p.optional}`;

  if (state.done) {
    return (
      <Card className="mt-8">
        <CardBody>
          <p className="text-[15px] leading-relaxed" role="status">
            {p.sent}
          </p>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className="mt-8">
      <CardBody>
        <h2 className="mb-4 text-lg font-semibold">{p.joinFormTitle}</h2>
        <form {...keep} action={action} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="kind" value={kind} />
          {/* Ловушка для ботов: человеку не видна и не доступна с клавиатуры. */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <input type="text" name="company_website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="label-micro mb-1">{p.kindLabel}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(['COMPANY', 'INDIVIDUAL'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={kind === value}
                  onClick={() => setKind(value)}
                  className={`min-h-11 rounded-control border px-3 py-2 text-left text-[14px] font-semibold ${
                    kind === value ? 'border-accent bg-accent-wash text-accent' : 'border-line bg-surface hover:border-line-strong'
                  }`}
                >
                  {value === 'COMPANY' ? p.kindCompany : p.kindIndividual}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={kind === 'COMPANY' ? p.fieldLegalName : p.fieldPersonName} required>
              {(f) => <Input {...f} name="legal_name" required minLength={2} maxLength={200} autoComplete={kind === 'COMPANY' ? 'organization' : 'name'} />}
            </Field>
            <Field label={p.fieldCountry} required>
              {(f) => (
                <Select {...f} name="country" defaultValue={defaultCountry} required>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            {kind === 'COMPANY' ? (
              <>
                <Field label={p.fieldBusinessId} required>
                  {(f) => <InputMono {...f} name="business_id" required minLength={2} maxLength={40} />}
                </Field>
                <Field label={optional(p.fieldVatNumber)}>
                  {(f) => <InputMono {...f} name="vat_number" maxLength={20} />}
                </Field>
                <Field label={p.fieldContact} required>
                  {(f) => <Input {...f} name="contact_name" required minLength={2} maxLength={200} autoComplete="name" />}
                </Field>
              </>
            ) : (
              <Field label={p.fieldInvoicing} required hint={p.fieldInvoicingHint} className="sm:col-span-2">
                {(f) => <Input {...f} name="invoicing_service" required minLength={2} maxLength={120} />}
              </Field>
            )}

            <Field label={p.fieldEmail} required>
              {(f) => <Input {...f} type="email" name="email" required maxLength={254} autoComplete="email" />}
            </Field>
            <Field label={optional(p.fieldPhone)}>
              {(f) => <Input {...f} type="tel" name="phone" maxLength={40} autoComplete="tel" />}
            </Field>
            <Field label={optional(p.fieldWebsite)}>
              {(f) => <Input {...f} name="website" maxLength={300} placeholder="https://" autoComplete="url" />}
            </Field>
            <Field label={p.fieldMarkets} required hint={p.fieldMarketsHint} className="sm:col-span-2">
              {(f) => <Input {...f} name="markets" required minLength={2} maxLength={300} />}
            </Field>
          </div>

          <Field label={optional(sub.applyRefLabel)} hint={sub.applyRefHint}>
            {(f) => <InputMono {...f} name="parent_code" maxLength={20} defaultValue={refCode} className="uppercase" />}
          </Field>

          <Field label={p.fieldAbout} required hint={p.fieldAboutHint}>
            {(f) => <Textarea {...f} name="about" required minLength={20} maxLength={3000} rows={5} />}
          </Field>
          <Field label={p.fieldOffer} required hint={p.fieldOfferHint}>
            {(f) => <Textarea {...f} name="offer" required minLength={10} maxLength={3000} rows={4} />}
          </Field>

          <label className="flex items-start gap-2 text-[13px] leading-relaxed">
            <input type="checkbox" name="consent" required className="mt-0.5 size-4 accent-[var(--color-accent)]" />
            <span>
              {p.consent}{' '}
              <Link href={privacyHref} className="text-accent underline" target="_blank">
                {p.privacyLink}
              </Link>
            </span>
          </label>

          {state.error && (
            <p className="text-[13px] text-danger" role="alert">
              {state.error}
            </p>
          )}

          <Button type="submit" variant="primary" disabled={pending} className="h-11 text-[15px]">
            {p.submit}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
