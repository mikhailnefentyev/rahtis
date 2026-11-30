'use client';

import Link from 'next/link';
import { useActionState, useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Field,
  Input,
  InputMono,
  Mono,
  Plate,
  Select,
  buttonClass,
} from '@/components/ui';
import {
  archiveDriverAction,
  assignDriverAction,
  createInviteAction,
  detachLoginAction,
  saveDriverAction,
  sendInviteEmailAction,
  type FormState,
  type InviteState,
} from '@/lib/drivers/actions';
import { useCompanyCountry, useI18n } from '@/lib/i18n/provider';
import { countryPack } from '@/lib/country';
import { DRIVER_LANGUAGES, type Driver, type PayModel } from '@/types/db';
import { useKeepOnError } from '@/lib/forms/keepOnError';

export type DriverRow = {
  driver: Driver;
  vehicleId: string | null;
  payModel: PayModel | null;
  /** Устройства, на которых водитель включил push-уведомления. */
  pushDevices: number;
};

type VehicleOption = { id: string; plate: string };

const initial: FormState = { error: null, done: false };

/**
 * Список водителей компании.
 *
 * Действующие — карточками с машиной и моделью оплаты; архивные —
 * свёрнутым списком ниже: они не занимают номер и не садятся на машины,
 * но их часы и рейсы остаются в отчётах.
 */
export function DriversView({
  rows,
  vehicles,
  phonePrefix = '+358',
}: {
  rows: DriverRow[];
  vehicles: VehicleOption[];
  /** Код страны перевозчика — первые цифры номера нового водителя. */
  phonePrefix?: string;
}) {
  const { t, m } = useI18n();
  const [editing, setEditing] = useState<Driver | null | 'new'>(null);
  const [showArchived, setShowArchived] = useState(false);

  const close = useCallback(() => setEditing(null), []);

  const active = rows.filter((r) => r.driver.status === 'ACTIVE');
  const archived = rows.filter((r) => r.driver.status === 'ARCHIVED');
  const plateOf = (id: string | null) => vehicles.find((v) => v.id === id)?.plate ?? null;

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2">
        <h2 className="text-[13px] font-semibold tracking-tight text-ink-faint">
          {m('drivers.count', { count: active.length })}
        </h2>
        {editing === null && (
          <Button variant="primary" size="sm" onClick={() => setEditing('new')}>
            {t.drivers.add}
          </Button>
        )}
      </div>

      {editing !== null && (
        <div className="mb-4">
          <DriverForm driver={editing === 'new' ? null : editing} onClose={close} phonePrefix={phonePrefix} />
        </div>
      )}

      {active.length === 0 && editing === null ? (
        <EmptyState title={t.drivers.none} description={t.drivers.noneHint} />
      ) : (
        <div className="flex flex-col gap-3">
          {active.map((row) => (
            <DriverCard
              key={row.driver.id}
              row={row}
              plate={plateOf(row.vehicleId)}
              vehicles={vehicles}
              onEdit={() => setEditing(row.driver)}
            />
          ))}
        </div>
      )}

      {archived.length > 0 && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className="text-[13px] font-semibold text-ink-faint hover:text-ink"
            aria-expanded={showArchived}
          >
            {t.drivers.archived} · {archived.length}
          </button>
          {showArchived && (
            <>
              <p className="mt-1 mb-3 text-xs text-ink-dim">{t.drivers.archivedHint}</p>
              <div className="flex flex-col gap-2">
                {archived.map((row) => (
                  <ArchivedRow key={row.driver.id} driver={row.driver} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

function DriverCard({
  row,
  plate,
  vehicles,
  onEdit,
}: {
  row: DriverRow;
  plate: string | null;
  vehicles: VehicleOption[];
  onEdit: () => void;
}) {
  const { t, locale } = useI18n();
  const { driver } = row;

  return (
    <Card stripe={driver.needs_review ? 'warn' : plate ? 'ok' : 'neutral'}>
      <CardBody className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-[15px] font-semibold tracking-tight">{driver.full_name}</h3>
            {plate ? <Plate>{plate}</Plate> : <Badge tone="neutral">{t.drivers.noVehicle}</Badge>}
            {row.payModel && <Badge tone="info">{t.payModel[row.payModel]}</Badge>}
            <Badge tone={driver.auth_user_id ? 'ok' : 'neutral'}>
              {driver.auth_user_id ? t.drivers.appLinked : t.drivers.appNotLinked}
            </Badge>
            {driver.auth_user_id && (
              <Badge tone={row.pushDevices > 0 ? 'ok' : 'warn'}>
                {row.pushDevices > 0 ? t.drivers.pushOn : t.drivers.pushOff}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-[13px] text-ink-muted">
            <Mono>{driver.phone}</Mono> · {driver.languages.join('/')}
          </p>
          {driver.needs_review && (
            <p className="mt-2 text-[13px] text-warn">{t.drivers.needsReview}</p>
          )}

          <AssignForm driverId={driver.id} currentVehicleId={row.vehicleId} vehicles={vehicles} />

          {driver.auth_user_id && row.pushDevices === 0 && <PushReminder driver={driver} />}

          <InvitePanel driver={driver} />
        </div>

        <div className="flex flex-col gap-2">
          <Link
            href={`/${locale}/carrier/drivers/${driver.id}`}
            className={buttonClass({ variant: 'primary', size: 'sm' })}
          >
            {t.drivers.open}
          </Link>
          {/* Переписка с водителем вне рейсов (30.11.2026). */}
          <Link
            href={`/${locale}/carrier/messages?driver=${driver.id}`}
            className={buttonClass({ variant: 'default', size: 'sm' })}
          >
            {t.driverChat.write}
          </Link>
          <Button size="sm" onClick={onEdit}>
            {t.drivers.edit}
          </Button>
          <form action={archiveDriverAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={driver.id} />
            <Button type="submit" variant="danger" size="sm" className="w-full">
              {t.drivers.archive}
            </Button>
          </form>
        </div>
      </CardBody>
    </Card>
  );
}

/**
 * Водитель вошёл в приложение, но уведомления не включил: прямой заказ он
 * увидит, только открыв приложение. Напоминание — SMS с телефона
 * перевозчика, как и приглашение: свой номер водитель знает и откроет.
 */
function PushReminder({ driver }: { driver: Driver }) {
  const { t, m } = useI18n();
  const [copied, setCopied] = useState(false);

  const text = () => m('drivers.pushReminderSms', { link: `${window.location.origin}/fi/driver/profile` });

  return (
    <div className="mt-3 rounded-control border border-warn/40 bg-warn/5 px-3 py-2.5">
      <p className="text-[13px] text-ink">{t.drivers.pushOffHint}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text());
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? t.drivers.pushCopied : t.drivers.pushCopy}
        </Button>
        {/* sms: открывает сообщения на телефоне перевозчика; на компьютере с мышью ему нечего открыть. */}
        <Button
          size="sm"
          className="pointer-fine:hidden"
          onClick={() => {
            window.location.href = `sms:${driver.phone}?&body=${encodeURIComponent(text())}`;
          }}
        >
          {t.drivers.pushRemindSms}
        </Button>
      </div>
      <p className="mt-2 text-xs text-ink-faint">{t.drivers.pushSelfHint}</p>
    </div>
  );
}

/**
 * Пересадка водителя. Выбор «без машины» снимает его с текущей: функция
 * базы получает машину, с которой снять, и пустого водителя.
 */
function AssignForm({
  driverId,
  currentVehicleId,
  vehicles,
}: {
  driverId: string;
  currentVehicleId: string | null;
  vehicles: VehicleOption[];
}) {
  const { t, locale } = useI18n();
  const [choice, setChoice] = useState(currentVehicleId ?? '');

  const unchanged = choice === (currentVehicleId ?? '');
  const vehicleId = choice || currentVehicleId || '';

  return (
    <form action={assignDriverAction} className="mt-3 flex flex-wrap items-center gap-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="vehicle_id" value={vehicleId} />
      <input type="hidden" name="driver_id" value={choice ? driverId : ''} />
      <label className="label-micro" htmlFor={`assign-${driverId}`}>
        {t.drivers.vehicle}
      </label>
      <Select
        id={`assign-${driverId}`}
        value={choice}
        onChange={(e) => setChoice(e.target.value)}
        className="w-auto min-w-40"
      >
        <option value="">{t.drivers.noVehicle}</option>
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {v.plate}
          </option>
        ))}
      </Select>
      <Button type="submit" size="sm" disabled={unchanged || !vehicleId}>
        {t.drivers.assign}
      </Button>
    </form>
  );
}

function ArchivedRow({ driver }: { driver: Driver }) {
  const { t, locale } = useI18n();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line px-3 py-2">
      <span className="text-[13px] text-ink-muted">
        {driver.full_name} · <Mono>{driver.phone}</Mono>
      </span>
      <form action={archiveDriverAction}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="id" value={driver.id} />
        <input type="hidden" name="restore" value="1" />
        <Button type="submit" size="sm">
          {t.drivers.restore}
        </Button>
      </form>
    </div>
  );
}

function DriverForm({ driver, onClose, phonePrefix }: { driver: Driver | null; onClose: () => void; phonePrefix: string }) {
  const { t, locale } = useI18n();
  /*
   * Язык нового водителя и примеры в полях — по стране перевозчика:
   * польскому перевозчику водитель по умолчанию польский, а не финский.
   */
  const pack = countryPack(useCompanyCountry());
  const [state, formAction, pending] = useActionState(saveDriverAction, initial);
  const keepFormAction = useKeepOnError(state);
  const [languages, setLanguages] = useState<string[]>(driver?.languages ?? [pack.driverLanguage]);

  useEffect(() => {
    if (state.done) onClose();
  }, [state.done, onClose]);

  const toggle = (code: string) =>
    setLanguages((current) =>
      current.includes(code) ? current.filter((c) => c !== code) : [...current, code],
    );

  return (
    <Card stripe="info">
      <CardBody>
        <h3 className="mb-4 text-[13px] font-semibold tracking-tight">
          {driver ? driver.full_name : t.drivers.new}
        </h3>

        <form {...keepFormAction} action={formAction} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="locale" value={locale} />
          {driver && <input type="hidden" name="id" value={driver.id} />}
          {languages.map((code) => (
            <input key={code} type="hidden" name="languages" value={code} />
          ))}

          <Field label={t.drivers.name} required>
            {(p) => (
              <Input
                {...p}
                name="full_name"
                required
                defaultValue={driver?.full_name ?? ''}
                placeholder={pack.sample.person}
              />
            )}
          </Field>

          <Field label={t.drivers.phone} hint={t.drivers.phoneHint} required>
            {(p) => (
              <InputMono
                {...p}
                name="phone"
                required
                inputMode="tel"
                defaultValue={driver?.phone ?? phonePrefix}
                placeholder={`${phonePrefix}401112233`}
              />
            )}
          </Field>

          <Field label={t.drivers.email} hint={t.drivers.emailHint}>
            {(p) => (
              <Input
                {...p}
                type="email"
                name="email"
                autoComplete="off"
                defaultValue={driver?.email ?? ''}
                placeholder={pack.sample.email}
              />
            )}
          </Field>

          <div className="sm:col-span-2">
            <span className="label-micro mb-2 block">{t.drivers.languages}</span>
            <div className="flex flex-wrap gap-1.5">
              {DRIVER_LANGUAGES.map((code) => {
                const on = languages.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(code)}
                    className={
                      on
                        ? 'cursor-pointer rounded-control border border-accent bg-accent px-2.5 py-1 font-mono text-xs font-bold text-accent-ink'
                        : 'cursor-pointer rounded-control border border-line bg-raised px-2.5 py-1 font-mono text-xs text-ink-faint transition-colors duration-150 hover:border-accent-line hover:text-ink'
                    }
                  >
                    {code}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-ink-faint">{t.drivers.languagesHint}</p>
          </div>

          {state.error && (
            <p role="alert" className="text-[13px] text-danger sm:col-span-2">
              {state.error}
            </p>
          )}

          <div className="flex gap-2 sm:col-span-2">
            <Button type="button" onClick={onClose} className="flex-1">
              {t.action.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={pending || languages.length === 0}
              className="flex-[2]"
            >
              {t.action.save}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

const noInvite: InviteState = { error: null, link: null, code: null };

/** Одна форма, два исхода: письмо с платформы или ссылка, которую перевозчик отправит сам. */
async function inviteAction(previous: InviteState, formData: FormData): Promise<InviteState> {
  return formData.get('channel') === 'email'
    ? sendInviteEmailAction(previous, formData)
    : createInviteAction(previous, formData);
}

/**
 * Приглашение водителя в приложение.
 *
 * Первым — письмо: его отправляет RAHTIS, и это работает с компьютера
 * (27.11.2026: SMS со своего телефона у владельца не сработало). SMS и
 * копия ссылки остаются запасными — их перевозчик отправляет сам, и
 * подпись под кнопками говорит об этом прямо. Кнопка SMS видна только на
 * сенсорных устройствах: на компьютере ссылке sms: открывать нечего.
 * Новая ссылка (письмом или вручную) выводит прежний телефон водителя.
 */
function InvitePanel({ driver }: { driver: Driver }) {
  const { t, m, locale } = useI18n();
  const [state, action, pending] = useActionState(inviteAction, noInvite);
  const keepAction = useKeepOnError(state);
  /* Какую ссылку скопировали: новая ссылка снова показывает «Kopioi linkki». */
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const copied = copiedLink !== null && copiedLink === state.link;

  const smsHref = state.link
    ? `sms:${driver.phone}?&body=${encodeURIComponent(state.sms ?? m('drivers.smsBody', { link: state.link, code: state.code ?? '' }))}`
    : null;

  return (
    <div className="mt-3 flex flex-col gap-2">
      <form {...keepAction} action={action} className="flex flex-col gap-2">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="driver_id" value={driver.id} />
        <Field label={t.drivers.inviteEmail} hint={t.drivers.inviteEmailHint} className="max-w-sm">
          {(props) => (
            <Input
              {...props}
              type="email"
              name="email"
              autoComplete="off"
              inputMode="email"
              defaultValue={driver.email ?? ''}
            />
          )}
        </Field>
        {driver.auth_user_id && <p className="text-xs text-warn">{t.drivers.relinkWarning}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" name="channel" value="email" size="sm" variant="primary" disabled={pending}>
            {t.drivers.sendEmail}
          </Button>
          <Button type="submit" name="channel" value="link" size="sm" disabled={pending}>
            {state.link ? t.drivers.inviteAgain : t.drivers.inviteLinkOnly}
          </Button>
        </div>
      </form>
      {driver.auth_user_id && (
        <form action={detachLoginAction}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="driver_id" value={driver.id} />
          <Button type="submit" size="sm" variant="ghost">
            {t.drivers.detach}
          </Button>
        </form>
      )}

      {state.error && <p className="text-xs text-danger">{state.error}</p>}

      {state.link && (
        <div className="flex flex-col gap-2 rounded-control border border-accent-line bg-accent-wash p-3">
          {state.sentTo && (
            <p className="text-[13px] font-medium text-ok" role="status">
              {m('drivers.emailSent', { email: state.sentTo })}
            </p>
          )}
          <p className="text-xs text-ink-muted">{t.drivers.inviteLink}</p>
          {state.code && (
            <p className="text-[13px]">
              {t.drivers.inviteCode}:{' '}
              <span className="font-mono text-lg font-bold tracking-[0.2em]">{state.code}</span>
            </p>
          )}
          <Input readOnly value={state.link} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(state.link!);
                  setCopiedLink(state.link);
                } catch {
                  setCopiedLink(null);
                }
              }}
            >
              {copied ? t.drivers.copied : t.drivers.copyLink}
            </Button>
            {smsHref && (
              <a href={smsHref} className={`${buttonClass({ size: 'sm' })} pointer-fine:hidden`}>
                {t.drivers.sms}
              </a>
            )}
          </div>
          <p className="text-xs text-ink-faint">{t.drivers.sendersHint}</p>
        </div>
      )}
    </div>
  );
}
