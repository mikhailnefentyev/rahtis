'use client';

import { companyHasRole } from '@/lib/companies/roles';
import { useActionState, useState, useTransition } from 'react';
import {
  Button,
  Card,
  CardBody,
  Field,
  Input,
  InputMono,
  Select,
  SectionTitle,
} from '@/components/ui';
import {
  deriveFinnishOvt,
  formatIban,
  isValidBic,
  isValidIban,
  isValidVatNumber,
} from '@/lib/banking';
import { registryCompanyAction, saveRequisitesAction, type RequisitesState } from '@/lib/companies/requisites';
import { useI18n } from '@/lib/i18n/provider';
import type { Company } from '@/types/db';
import { useKeepOnError } from '@/lib/forms/keepOnError';
import { vatNumberFor } from '@/lib/country';
import { StepUpPrompt } from '@/components/domain/TwoStep';

const initial: RequisitesState = { error: null, done: false };

export function RequisitesForm({
  company,
  prefill,
}: {
  company: Company;
  /*
   * Адрес из реестра PRH, когда своего ещё нет. Длинная пустая форма —
   * место, где одобренные перевозчики останавливались: из девяти ни один
   * не дошёл дальше неё (29.09.2026). Остаются IBAN и согласие.
   */
  prefill?: { name?: string; street: string; postalCode: string; city: string } | null;
}) {
  const { t, locale } = useI18n();
  const [state, formAction, pending] = useActionState(saveRequisitesAction, initial);
  const keepFormAction = useKeepOnError(state);

  /* Без полей счёта заказчика — только у чистого перевозчика; со второй ролью заказчика они нужны (25.11.2026). */
  const isCarrier = !companyHasRole(company, 'SHIPPER');
  /* IBAN обязателен при любой роли перевозчика, и второй тоже (companies_active_requires_requisites). */
  const ibanRequired = companyHasRole(company, 'CARRIER');

  /*
   * Компания уже работает: форма только правит реквизиты. Согласие с
   * условиями дано при активации — требовать галочку заново ради нового
   * IBAN значило бы писать в журнал согласий лишнюю запись на каждую
   * правку (прогон 12.10.2026).
   */
  const isActive = company.status === 'ACTIVE';

  /*
   * Начальные значения: уже сохранённое, иначе выведенное из Y-tunnus.
   * Форму заполняют один раз и надолго — подставить то, что вычисляется,
   * дешевле, чем заставлять человека переписывать это с бумаги.
   */
  /*
   * Номер плательщика НДС — по стране компании: финский FI+Y-tunnus
   * подставлялся всем, и датский CVR из 8 цифр превращался в «FI…».
   */
  const country = company.country ?? 'FI';
  const [vat, setVat] = useState(company.vat_number ?? vatNumberFor(country, company.business_id, null) ?? '');
  const [iban, setIban] = useState(company.iban ? formatIban(company.iban) : '');
  const [bic, setBic] = useState(company.bic ?? '');
  const [sameAddress, setSameAddress] = useState(!company.billing_street);
  const [ytj, setYtj] = useState<'idle' | 'found' | 'missing'>('idle');
  const [looking, startLookup] = useTransition();
  const canAskYtj = country === 'FI' && Boolean(company.business_id);

  /* Кнопка «из YTJ»: нажата явно, поэтому название и адрес перезаписываются. */
  function fillFromYtj() {
    const form = keepFormAction.ref.current;
    if (!form) return;
    startLookup(async () => {
      const result = await registryCompanyAction();
      if (!result) return setYtj('idle');
      if (!result.found) return setYtj('missing');
      const values: Record<string, string> = {
        legal_name: result.name,
        legal_street: result.street,
        legal_postal_code: result.postalCode,
        legal_city: result.city,
      };
      for (const [key, value] of Object.entries(values)) {
        const input = form.elements.namedItem(key) as HTMLInputElement | null;
        if (input && value) input.value = value;
      }
      const countryInput = form.elements.namedItem('legal_country') as HTMLInputElement | null;
      if (countryInput) countryInput.value = 'FI';
      setYtj('found');
    });
  }

  const vatError = vat.trim() && !isValidVatNumber(vat) ? t.requisites.vatInvalid : undefined;
  const ibanError = iban.trim() && !isValidIban(iban) ? t.requisites.ibanInvalid : undefined;
  const bicError = bic.trim() && !isValidBic(bic) ? t.requisites.bicInvalid : undefined;
  const blocked = Boolean(vatError || ibanError || bicError);

  if (state.done) {
    return (
      <Card stripe="ok">
        <CardBody className="p-6">
          {/*
            * Только подтверждение: статус «Käytössä» и пояснение к нему
            * страница над формой показывает сама, и повтор здесь давал два
            * одинаковых блока подряд (прогон 26.09.2026).
            */}
          <h2 className="text-[15px] font-semibold tracking-tight">{t.requisites.saved}</h2>
        </CardBody>
      </Card>
    );
  }

  return (
    <form {...keepFormAction} action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />

      {/* ── Юридические данные ── */}
      <Card>
        <CardBody>
          <SectionTitle>{t.requisites.legalSection}</SectionTitle>
          {canAskYtj && (
            <div className="-mt-1 mb-4 flex flex-wrap items-center gap-3">
              <Button type="button" size="sm" onClick={fillFromYtj} disabled={looking}>
                {t.requisites.ytjRefresh}
              </Button>
              <span className={ytj === 'missing' ? 'text-[12px] text-warn' : 'text-[12px] text-ink-dim'} aria-live="polite">
                {looking ? t.sites.ytjLoading : ytj === 'found' ? t.sites.ytjFound : ytj === 'missing' ? t.sites.ytjMissing : ''}
              </span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t.requisites.legalName}
              hint={t.requisites.legalNameHint}
              required
              className="sm:col-span-2"
            >
              {(p) => (
                <Input
                  {...p}
                  name="legal_name"
                  required
                  defaultValue={company.legal_name ?? prefill?.name ?? company.name}
                />
              )}
            </Field>

            <Field label={t.requisites.street} required className="sm:col-span-2">
              {(p) => (
                <Input
                  {...p}
                  name="legal_street"
                  required
                  defaultValue={company.legal_street ?? prefill?.street ?? ''}
                  placeholder="Satamakatu 1"
                />
              )}
            </Field>

            <Field label={t.requisites.postalCode} required>
              {(p) => (
                <InputMono
                  {...p}
                  name="legal_postal_code"
                  required
                  defaultValue={company.legal_postal_code ?? prefill?.postalCode ?? ''}
                  placeholder="10900"
                />
              )}
            </Field>

            <Field label={t.requisites.city} required>
              {(p) => (
                <Input
                  {...p}
                  name="legal_city"
                  required
                  defaultValue={company.legal_city ?? prefill?.city ?? ''}
                  placeholder="Hanko"
                />
              )}
            </Field>

            <Field label={t.requisites.country} required>
              {(p) => (
                <InputMono
                  {...p}
                  name="legal_country"
                  required
                  maxLength={2}
                  defaultValue={company.legal_country ?? country}
                  placeholder="FI"
                />
              )}
            </Field>

            <Field label={t.requisites.vat} hint={t.requisites.vatHint} required error={vatError}>
              {(p) => (
                <InputMono
                  {...p}
                  name="vat_number"
                  required
                  value={vat}
                  onChange={(e) => setVat(e.target.value)}
                  placeholder="FI12345678"
                />
              )}
            </Field>

            {/*
              * Язык переписки, а не интерфейса.
              *
              * Интерфейс каждый переключает себе сам, и переключатель
              * стоит в шапке. Здесь решается, на каком языке компании
              * будут приходить письма — приглашение, счёт, отчёт, — и это
              * решение общее: их читают разные люди, в том числе те, у
              * кого доступа в кабинет нет вовсе.
              *
              * Поле стоит в юридическом блоке рядом со страной: там же,
              * где остальное, что относится к компании как к стороне
              * договора, а не к человеку за экраном.
              */}
            <Field label={t.requisites.language} hint={t.requisites.languageHint} required>
              {(p) => (
                <Select {...p} name="language" required defaultValue={company.language ?? 'fi'}>
                  <option value="fi">Suomi</option>
                  <option value="en">English</option>
                </Select>
              )}
            </Field>
          </div>
        </CardBody>
      </Card>

      {/* ── Заказчик: счета и электронное счёт-фактурирование ── */}
      {!isCarrier && (
        <>
          <Card>
            <CardBody>
              <SectionTitle>{t.requisites.billingSection}</SectionTitle>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label={t.requisites.billingEmail}
                  hint={t.requisites.billingEmailHint}
                  required
                >
                  {(p) => (
                    <Input
                      {...p}
                      name="billing_email"
                      type="email"
                      required
                      defaultValue={company.billing_email ?? company.contact_email ?? ''}
                      placeholder="laskutus@company.fi"
                    />
                  )}
                </Field>

                <Field label={t.requisites.billingReference} hint={t.requisites.billingReferenceHint}>
                  {(p) => (
                    <Input
                      {...p}
                      name="billing_reference"
                      defaultValue={company.billing_reference ?? ''}
                    />
                  )}
                </Field>

                <label className="flex cursor-pointer items-center gap-2.5 sm:col-span-2">
                  <input
                    type="checkbox"
                    name="billing_same"
                    checked={sameAddress}
                    onChange={(e) => setSameAddress(e.target.checked)}
                    className="size-4 accent-accent"
                  />
                  <span className="text-[13px] text-ink">{t.requisites.billingSameAsLegal}</span>
                </label>

                {!sameAddress && (
                  <>
                    <Field label={t.requisites.street} className="sm:col-span-2">
                      {(p) => (
                        <Input
                          {...p}
                          name="billing_street"
                          defaultValue={company.billing_street ?? ''}
                        />
                      )}
                    </Field>
                    <Field label={t.requisites.postalCode}>
                      {(p) => (
                        <InputMono
                          {...p}
                          name="billing_postal_code"
                          defaultValue={company.billing_postal_code ?? ''}
                        />
                      )}
                    </Field>
                    <Field label={t.requisites.city}>
                      {(p) => (
                        <Input {...p} name="billing_city" defaultValue={company.billing_city ?? ''} />
                      )}
                    </Field>
                    <Field label={t.requisites.country}>
                      {(p) => (
                        <InputMono
                          {...p}
                          name="billing_country"
                          maxLength={2}
                          defaultValue={company.billing_country ?? country}
                        />
                      )}
                    </Field>
                  </>
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <SectionTitle>{t.requisites.einvoiceSection}</SectionTitle>
              <p className="-mt-1 mb-4 text-[13px] text-ink-muted">
                {t.requisites.einvoiceOptional}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t.requisites.ovt} hint={t.requisites.ovtHint}>
                  {(p) => (
                    <InputMono
                      {...p}
                      name="einvoice_ovt"
                      defaultValue={company.einvoice_ovt ?? (country === 'FI' ? deriveFinnishOvt(company.business_id) : '')}
                    />
                  )}
                </Field>

                <Field label={t.requisites.operator} hint={t.requisites.operatorHint}>
                  {(p) => (
                    <InputMono
                      {...p}
                      name="einvoice_operator"
                      defaultValue={company.einvoice_operator ?? ''}
                      placeholder="003721291126"
                    />
                  )}
                </Field>
              </div>
            </CardBody>
          </Card>
        </>
      )}

      {/*
        * Счёт нужен обеим сторонам, но за разным. Перевозчику на него
        * приходят выплаты за рейсы. Заказчику — возвраты и хвосты по
        * кредит-нотам: электронные счета настроены не у всех, и без
        * счёта такой возврат некуда отправить.
        */}
      <Card>
        <CardBody>
          <SectionTitle>
            {isCarrier ? t.requisites.payoutSection : t.requisites.bankSection}
          </SectionTitle>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label={t.requisites.iban}
              hint={isCarrier ? t.requisites.ibanHint : t.requisites.ibanHintShipper}
              required={ibanRequired}
              error={ibanError}
              className="sm:col-span-2"
            >
              {(p) => (
                <InputMono
                  {...p}
                  name="iban"
                  required={ibanRequired}
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  onBlur={() => setIban(formatIban(iban))}
                  placeholder="FI21 1234 5600 0007 85"
                />
              )}
            </Field>

            <Field label={t.requisites.bic} hint={t.requisites.bicHint} error={bicError}>
              {(p) => (
                <InputMono
                  {...p}
                  name="bic"
                  value={bic}
                  onChange={(e) => setBic(e.target.value)}
                  placeholder="NDEAFIHH"
                />
              )}
            </Field>
          </div>
        </CardBody>
      </Card>

      {/* Счёт или почта для счетов при двухэтапном входе: код, потом та же форма уходит сама. */}
      {state.stepUp ? (
        <StepUpPrompt onVerified={() => keepFormAction.ref.current?.requestSubmit()} />
      ) : (
        state.error && (
          <p
            role="alert"
            className="rounded-control border border-danger/35 bg-danger/10 px-3 py-2 text-[13px] text-danger"
          >
            {state.error}
          </p>
        )
      )}

      {/*
        * Галочка обязательна и не проставлена заранее: предзаполненное
        * согласие не считается согласием по GDPR. Ссылки открываются в
        * новой вкладке — заполненную форму нельзя терять ради того,
        * чтобы прочитать условия.
        */}
      {!isActive && (
        <label className="flex items-start gap-2.5 text-[13px] leading-relaxed">
          <input
            type="checkbox"
            name="accept_legal"
            required
            className="mt-0.5 size-4 shrink-0 accent-[var(--color-accent)]"
          />
          <span>
            {t.legal.accept}{' '}
            <a
              href={`/${locale}/${locale === 'fi' ? 'kayttoehdot' : 'terms'}`}
              target="_blank"
              rel="noopener"
              className="font-semibold text-accent hover:underline"
            >
              {t.legal.TERMS}
            </a>
            {/*
              * Договор стороны — свой у каждого вида компании: заказчику
              * условия заказчика, перевозчику договор перевозчика (с
              * 26.09.2026). Список документов в галочке обязан совпадать с
              * тем, что запишет accept_legal, — иначе человек соглашается с
              * одним, а в журнал ложится другое. Так и было, пока договор
              * перевозчика не завели: галочка его не называла, а
              * accept_legal уже принимал.
              */}
            {' · '}
            <a
              href={`/${locale}/${isCarrier ? 'carrier' : 'shipper'}/terms`}
              target="_blank"
              rel="noopener"
              className="font-semibold text-accent hover:underline"
            >
              {isCarrier ? t.legal.CARRIER_AGREEMENT : t.legal.SHIPPER_AGREEMENT}
            </a>
            {' · '}
            <a
              href={`/${locale}/${locale === 'fi' ? 'tietosuoja' : 'privacy'}`}
              target="_blank"
              rel="noopener"
              className="font-semibold text-accent hover:underline"
            >
              {t.legal.PRIVACY}
            </a>
          </span>
        </label>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={pending || blocked}
        className="w-full"
      >
        {pending ? t.requisites.saving : isActive ? t.action.save : t.requisites.save}
      </Button>
    </form>
  );
}
