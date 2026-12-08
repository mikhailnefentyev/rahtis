'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { analytics } from '@heycatch/sdk';
import { Button, Card, CardBody, Field, Input, InputMono, Select } from '@/components/ui';
import { lookupApplicantAction, submitApplicationAction, type ApplyState } from '@/lib/companies/actions';
import { asksVatPayer, checkBusinessId, countryPack, enabledCountries, isCountryCode, vatExample, type CountryCode } from '@/lib/country';
import { useI18n } from '@/lib/i18n/provider';
import type { ApplyInvite } from '@/lib/partners/invites';
import type { CompanyRole } from '@/types/db';
import { useKeepOnError } from '@/lib/forms/keepOnError';
import { NOT_LISTED } from '@/lib/waitlist/form';
import { WaitlistForm } from './WaitlistForm';

const initial: ApplyState = { error: null, done: false };

export function ApplyForm({
  invite = null,
  defaultCountry = 'FI',
  defaultKind = 'CARRIER',
  partnerCode: initialPartnerCode = '',
}: {
  invite?: ApplyInvite | null;
  /* Страна посетителя или языка страницы (page.tsx); приглашение со своей страной важнее. */
  defaultCountry?: string;
  /* Ссылка «julkaise oma kuljetuksesi» со страницы отслеживания открывает ветку заказчика. */
  defaultKind?: CompanyRole;
  /* Код партнёра-реселлера из ссылки ?partner=КОД (26.11.2026). */
  partnerCode?: string;
}) {
  const { t, m } = useI18n();
  const { locale } = useI18n();
  const [state, formAction, pending] = useActionState(submitApplicationAction, initial);
  const keepFormAction = useKeepOnError(state);

  const [kind, setKind] = useState<CompanyRole>(invite?.kind ?? defaultKind);
  /*
   * Ветка перевозчика. По умолчанию подряд: он ничего не стоит, пока
   * нет работы, и человек, пришедший «посмотреть», не должен случайно
   * подписаться на ежемесячный счёт.
   */
  /*
   * Заказчик: экспедитор или грузовладелец (6.11.2026). От этого зависит,
   * нужен ли полис экспедитора для договора напрямую с перевозчиком.
   * По умолчанию экспедитор — заявка называется «Huolitsijan hakemus».
   */
  const [shipperRole, setShipperRole] = useState<'FORWARDER' | 'CARGO_OWNER'>('FORWARDER');
  const [name, setName] = useState(invite?.name ?? '');
  /*
   * Страна компании — от неё номер (Y-tunnus, NIP, USt-IdNr.…), его
   * проверка и реестр, с которым сверяет оператор. По умолчанию — страна
   * приглашения, иначе страна посетителя или языка страницы (page.tsx),
   * а не всегда Финляндия (прогон 08.12.2026).
   */
  const [country, setCountry] = useState<CountryCode>(
    isCountryCode(invite?.country) ? invite.country : isCountryCode(defaultCountry) ? defaultCountry : 'FI',
  );
  const [businessId, setBusinessId] = useState(invite?.businessId ?? '');
  const [vatNumber, setVatNumber] = useState('');
  /* Румыния: «плательщик НДС?» — неплательщику номер не нужен (08.12.2026). */
  const [vatPayer, setVatPayer] = useState(true);
  const [email, setEmail] = useState(invite?.email ?? '');
  const [partnerCode, setPartnerCode] = useState(initialPartnerCode);
  /*
   * «Maani ei ole listalla» (27.11.2026): компания из страны без пакета
   * вместо заявки встаёт в лист ожидания. Код партнёра переходит с ней.
   */
  const [waitlist, setWaitlist] = useState(false);

  /*
   * Название по Y-tunnus из YTJ. Подставляется, если поле пустое или в нём
   * то, что раньше подставили сами: набранное руками не затираем.
   */
  const [ytj, setYtj] = useState<'idle' | 'found' | 'missing'>('idle');
  const [looking, startLookup] = useTransition();
  const asked = useRef(invite?.businessId ?? '');
  const filledName = useRef('');
  function lookupName(raw: string) {
    const value = raw.trim();
    if (value === asked.current) return;
    asked.current = value;
    if (country !== 'FI' || !/^\d{7}-?\d$/.test(value)) return setYtj('idle');
    startLookup(async () => {
      const result = await lookupApplicantAction(value);
      if (!result) return setYtj('idle');
      if (!result.found) return setYtj('missing');
      setName((current) => (current.trim() === '' || current === filledName.current ? result.name : current));
      filledName.current = result.name;
      setBusinessId(result.businessId);
      asked.current = result.businessId;
      setYtj('found');
    });
  }
  const ytjHint = looking ? t.sites.ytjLoading : ytj === 'found' ? t.apply.ytjFound : ytj === 'missing' ? t.sites.ytjMissing : t.apply.ytjHint;

  /* Итог для аналитики: только тип и страна, без названия и почты. Без согласия — ничего не уходит. */
  useEffect(() => {
    if (state.done) analytics.trackEvent('application_submitted', { kind, mode: kind === 'CARRIER' ? 'SUBSCRIBER' : null, country });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- одно событие на отправку
  }, [state.done]);

  if (waitlist && !state.done) {
    return <WaitlistForm partnerCode={partnerCode} onBack={() => setWaitlist(false)} />;
  }

  if (state.done) {
    /*
     * Итог сверки с реестром — сразу, пока человек ещё на странице.
     * Нашёлся с тем же названием — «ок, ждите проверки». Нашёлся с другим —
     * показываем, что в реестре: опечатку в Y-tunnus лучше заметить сейчас.
     * Не нашёлся (toiminimi нет в открытых данных) или реестр молчит —
     * нейтральное «проверим вручную», не ошибка.
     */
    const registry = state.registry;
    const registryText =
      registry?.officialName && registry.nameMatch !== 'DIFFERENT'
        ? m('apply.registryOk', { name: registry.officialName })
        : registry?.officialName
          ? m('apply.registryOther', { name: registry.officialName })
          : t.apply.registryManual;

    return (
      <Card stripe="ok">
        <CardBody className="p-6">
          <h1 className="text-[15px] font-semibold tracking-tight">{t.apply.sentTitle}</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
            {m('signup.submitted', { company: name, businessId, email })}
          </p>
          <p
            className={
              registry?.nameMatch === 'DIFFERENT'
                ? 'mt-3 rounded-control border border-warn/35 bg-warn/10 px-3 py-2 text-[13px] leading-relaxed text-warn'
                : 'mt-3 text-[13px] leading-relaxed text-ink'
            }
          >
            {registryText}
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
            {kind === 'CARRIER' ? t.apply.carrierNote : t.apply.shipperNote}
          </p>
        </CardBody>
      </Card>
    );
  }

  /* Номер компании проверяем до отправки — сервер проверит ещё раз. */
  const pack = countryPack(country);
  const businessIdError =
    businessId.length > 0 && !checkBusinessId(country, businessId).valid
      ? m('validation.businessIdFor', { label: pack.businessId.label, example: pack.businessId.example })
      : undefined;
  /* Номер плательщика НДС спрашиваем только там, где он не выводится из номера компании (EE, LT). */
  const askPayer = asksVatPayer(country);
  const askVat = pack.registry === 'VIES' && !pack.vatFromBusinessId && (!askPayer || vatPayer);
  const regionName = new Intl.DisplayNames([locale], { type: 'region' });

  return (
    <Card>
      <CardBody className="p-6">
        <h1 className="text-[15px] font-semibold tracking-tight">{t.apply.title}</h1>
        <p className="mt-1.5 mb-5 text-[13px] leading-relaxed text-ink-muted">
          {t.apply.subtitle}
        </p>

        <form {...keepFormAction} action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="shipper_role" value={shipperRole} />
          {invite && <input type="hidden" name="invite" value={invite.token} />}
          {invite && (
            <p className="rounded-control border border-accent-line bg-accent-wash px-3 py-2 text-[13px] leading-relaxed text-ink">
              {invite.carrierName
                ? (invite.kind === 'CARRIER' ? t.apply.invitedByCarrier : t.apply.invitedBy).replace('{carrier}', invite.carrierName)
                : t.apply.invitedByRahtis}
            </p>
          )}

          <div
            role="radiogroup"
            aria-label={t.apply.title}
            className="grid grid-cols-2 gap-1 rounded-control border border-line bg-sunken p-1"
          >
            {(
              [
                ['CARRIER', t.apply.iAmCarrier],
                ['SHIPPER', t.apply.iAmShipper],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={kind === value}
                onClick={() => setKind(value)}
                className={
                  kind === value
                    ? 'cursor-pointer rounded-[4px] bg-accent px-2 py-2 text-[13px] leading-tight font-semibold break-words hyphens-auto text-accent-ink sm:px-3'
                    : 'cursor-pointer rounded-[4px] px-2 py-2 text-[13px] leading-tight font-semibold break-words hyphens-auto text-ink-faint transition-colors duration-150 hover:text-ink sm:px-3'
                }
              >
                {label}
              </button>
            ))}
          </div>

          {/* Тариф перевозчика один — подписка; выбора нет (с 6.11.2026). */}
          {kind === 'CARRIER' && (
            <div className="flex flex-col gap-1 rounded-control border border-line p-3">
              <span className="label-micro">{t.apply.howTitle}</span>
              <span className="text-[13px] font-semibold tracking-tight">{t.apply.howSub}</span>
              <span className="text-[12px] leading-relaxed text-ink-muted">{t.apply.howSubText}</span>
            </div>
          )}

          {kind === 'SHIPPER' && (
            <div className="flex flex-col gap-2">
              <span className="label-micro">{t.forwarder.applyRoleTitle}</span>
              {(
                [
                  ['FORWARDER', t.forwarder.FORWARDER, t.forwarder.forwarderHint],
                  ['CARGO_OWNER', t.forwarder.CARGO_OWNER, t.forwarder.cargoOwnerHint],
                ] as const
              ).map(([value, label, text]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={shipperRole === value}
                  onClick={() => setShipperRole(value)}
                  className={
                    shipperRole === value
                      ? 'cursor-pointer rounded-control border border-accent bg-accent/5 p-3 text-left'
                      : 'cursor-pointer rounded-control border border-line p-3 text-left transition-colors duration-150 hover:border-ink-dim'
                  }
                >
                  <span className="block text-[13px] font-semibold tracking-tight">{label}</span>
                  <span className="mt-1 block text-[12px] leading-relaxed text-ink-muted">{text}</span>
                </button>
              ))}
            </div>
          )}

          <Field label={t.company.country} required>
            {(p) => (
              <Select
                {...p}
                name="country"
                value={country}
                onChange={(e) => (e.target.value === NOT_LISTED ? setWaitlist(true) : setCountry(e.target.value as CountryCode))}
              >
                {enabledCountries().map((code) => (
                  <option key={code} value={code}>
                    {regionName.of(code) ?? code}
                  </option>
                ))}
                {/* Последним пунктом — для компаний из других стран: открывает лист ожидания. */}
                <option value={NOT_LISTED}>{t.waitlist.notListed}</option>
              </Select>
            )}
          </Field>

          <Field label={pack.businessId.label} required error={businessIdError} hint={country === 'FI' ? ytjHint : undefined}>
            {(p) => (
              <InputMono
                {...p}
                name="business_id"
                value={businessId}
                onChange={(e) => {
                  setBusinessId(e.target.value);
                  if (/^\d{7}-\d$/.test(e.target.value.trim())) lookupName(e.target.value);
                }}
                onBlur={(e) => lookupName(e.currentTarget.value)}
                placeholder={pack.businessId.example}
                required
              />
            )}
          </Field>

          {/*
            * Название после номера: у финской компании оно подставляется
            * из YTJ по Y-tunnus, и вводить его первым значило бы печатать
            * то, что форма знает сама.
            */}
          <Field label={t.company.name} required>
            {(p) => (
              <Input
                {...p}
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={pack.sample.company}
                required
              />
            )}
          </Field>

          {askPayer && (
            <div className="flex flex-col gap-2">
              <span className="label-micro">{t.company.vatPayerQuestion}</span>
              <input type="hidden" name="vat_payer" value={vatPayer ? 'yes' : 'no'} />
              <div role="radiogroup" aria-label={t.company.vatPayerQuestion} className="grid grid-cols-2 gap-1 rounded-control border border-line bg-sunken p-1">
                {(
                  [
                    [true, t.company.vatPayerYes],
                    [false, t.company.vatPayerNo],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={String(value)}
                    type="button"
                    role="radio"
                    aria-checked={vatPayer === value}
                    onClick={() => setVatPayer(value)}
                    className={
                      vatPayer === value
                        ? 'cursor-pointer rounded-[4px] bg-accent px-2 py-2 text-[13px] leading-tight font-semibold text-accent-ink sm:px-3'
                        : 'cursor-pointer rounded-[4px] px-2 py-2 text-[13px] leading-tight font-semibold text-ink-faint transition-colors duration-150 hover:text-ink sm:px-3'
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
              {!vatPayer && <span className="text-[12px] leading-relaxed text-ink-muted">{t.company.vatPayerNoHint}</span>}
            </div>
          )}

          {askVat && (
            <Field label={t.company.vatNumber} required hint={t.company.vatNumberHint}>
              {(p) => (
                <InputMono
                  {...p}
                  name="vat_number"
                  value={vatNumber}
                  onChange={(e) => setVatNumber(e.target.value)}
                  placeholder={vatExample(country)}
                  required
                />
              )}
            </Field>
          )}

          <Field label={t.company.email} required hint={t.company.emailHint}>
            {(p) => (
              <Input
                {...p}
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={`ops@${pack.sample.email.split('@')[1]}`}
                required
              />
            )}
          </Field>

          {/* Код партнёра — видимое необязательное поле; ссылка партнёра заполняет его заранее. */}
          <Field label={t.partnerProgram.applyLabel} hint={t.partnerProgram.applyHint}>
            {(p) => (
              <InputMono
                {...p}
                name="partner_code"
                value={partnerCode}
                onChange={(e) => setPartnerCode(e.target.value.toUpperCase())}
                maxLength={20}
                autoComplete="off"
                spellCheck={false}
              />
            )}
          </Field>

          <p className="rounded-control border border-line bg-sunken px-3 py-2.5 text-xs leading-relaxed text-ink-muted">
            {kind === 'CARRIER' ? t.apply.carrierNote : t.apply.shipperNote}
          </p>

          {state.error && (
            <p
              role="alert"
              className="rounded-control border border-danger/35 bg-danger/10 px-3 py-2 text-[13px] text-danger"
            >
              {state.error}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={pending || Boolean(businessIdError)}
          >
            {pending ? t.apply.submitting : t.apply.submit}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
