'use client';

import { useActionState, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { analytics } from '@heycatch/sdk';
import { Button, Card, CardBody, Field, Input, InputMono, Select, Textarea } from '@/components/ui';
import { waitlistCountries } from '@/lib/country';
import { useI18n } from '@/lib/i18n/provider';
import { useKeepOnError } from '@/lib/forms/keepOnError';
import { joinWaitlistAction, type WaitlistState } from '@/lib/waitlist/actions';
import { WAITLIST_ROLES, type WaitlistRole } from '@/lib/waitlist/form';

const initial: WaitlistState = { error: null, done: false };

/**
 * Лист ожидания стран (27.11.2026): открывается из формы заявки пунктом
 * «Maani ei ole listalla». Аккаунт не создаётся — только просьба
 * написать, когда RAHTIS откроется в стране. Код партнёра из ссылки
 * ?partner= переносится скрытым полем.
 */
export function WaitlistForm({ partnerCode, onBack }: { partnerCode: string; onBack: () => void }) {
  const { t, locale } = useI18n();
  const w = t.waitlist;
  const [state, formAction, pending] = useActionState(joinWaitlistAction, initial);
  const keepFormAction = useKeepOnError(state);

  const [country, setCountry] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<WaitlistRole>('CARRIER');

  /* Страны — по алфавиту на языке страницы. */
  const countries = useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: 'region' });
    return waitlistCountries()
      .map((code) => ({ code, name: names.of(code) ?? code }))
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [locale]);

  /* Для аналитики — только страна, без названия и почты. Без согласия — ничего не уходит. */
  useEffect(() => {
    if (state.done) analytics.trackEvent('waitlist_joined', { country });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- одно событие на отправку
  }, [state.done]);

  if (state.done) {
    return (
      <Card stripe="ok">
        <CardBody className="p-6">
          <h1 className="text-[15px] font-semibold tracking-tight">{w.sentTitle}</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-ink">{w.sentNotYet}</p>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">{w.sentPromise.replace('{email}', email)}</p>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">{w.sentRoutes}</p>
        </CardBody>
      </Card>
    );
  }

  const roleLabel: Record<WaitlistRole, string> = { CARRIER: w.roleCarrier, SHIPPER: w.roleShipper, BOTH: w.roleBoth };

  return (
    <Card>
      <CardBody className="p-6">
        <h1 className="text-[15px] font-semibold tracking-tight">{w.title}</h1>
        <p className="mt-1.5 mb-5 text-[13px] leading-relaxed text-ink-muted">{w.lede}</p>

        <form {...keepFormAction} action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="role" value={role} />
          {partnerCode && <input type="hidden" name="partner_code" value={partnerCode} />}

          <Field label={w.country} required>
            {(p) => (
              <Select {...p} name="country" value={country} onChange={(e) => setCountry(e.target.value)} required>
                <option value="" disabled>
                  {w.choose}
                </option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <div className="flex flex-col gap-1.5">
            <span className="label-micro">
              {w.role}
              <span aria-hidden className="ml-1 text-danger">
                *
              </span>
            </span>
            <div role="radiogroup" aria-label={w.role} className="grid grid-cols-3 gap-1 rounded-control border border-line bg-sunken p-1">
              {WAITLIST_ROLES.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={role === value}
                  onClick={() => setRole(value)}
                  className={
                    role === value
                      ? 'cursor-pointer rounded-[4px] bg-accent px-2 py-2 text-[12px] leading-tight font-semibold break-words hyphens-auto text-accent-ink'
                      : 'cursor-pointer rounded-[4px] px-2 py-2 text-[12px] leading-tight font-semibold break-words hyphens-auto text-ink-faint transition-colors duration-150 hover:text-ink'
                  }
                >
                  {roleLabel[value]}
                </button>
              ))}
            </div>
          </div>

          <Field label={w.companyName} required>
            {(p) => <Input {...p} name="company_name" minLength={2} maxLength={160} autoComplete="organization" required />}
          </Field>

          <Field label={w.contactName}>
            {(p) => <Input {...p} name="contact_name" maxLength={120} autoComplete="name" />}
          </Field>

          <Field label={w.email} required>
            {(p) => (
              <Input
                {...p}
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                autoComplete="email"
                required
              />
            )}
          </Field>

          <Field label={w.phone}>
            {(p) => <InputMono {...p} name="phone" type="tel" maxLength={30} autoComplete="tel" placeholder="+359 …" />}
          </Field>

          <Field label={w.vehicles}>
            {(p) => <InputMono {...p} name="vehicles" type="number" inputMode="numeric" min={0} max={100000} step={1} />}
          </Field>

          <Field label={w.comment}>
            {(p) => <Textarea {...p} name="comment" rows={3} maxLength={2000} />}
          </Field>

          <label className="flex items-start gap-2 text-[13px] leading-relaxed text-ink">
            <input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0 accent-[var(--color-accent)]" />
            <span>
              {w.consent}{' '}
              <Link href={`/${locale}/privacy`} target="_blank" className="text-accent hover:underline">
                {w.privacy}
              </Link>
            </span>
          </label>

          {state.error && (
            <p role="alert" className="rounded-control border border-danger/35 bg-danger/10 px-3 py-2 text-[13px] text-danger">
              {state.error}
            </p>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={pending}>
            {pending ? w.submitting : w.submit}
          </Button>

          <button type="button" onClick={onBack} className="cursor-pointer text-center text-[13px] text-accent hover:underline">
            {w.back}
          </button>
        </form>
      </CardBody>
    </Card>
  );
}
