'use client';

import { useId, useState, useTransition } from 'react';
import { cn } from '@/lib/cn';
import { useDriverRefresh } from '@/lib/driverApp/query';
import { useI18n } from '@/lib/i18n/provider';
import { compressPhoto } from '@/lib/driverApp/photo';
import { suggestPlaceAction, type SuggestResult } from '@/lib/driverApp/placesActions';
import {
  ADR_STATES,
  FACILITIES,
  PRICE_STATES,
  SUGGEST_TYPES,
  type SuggestType,
} from '@/lib/driverPlaces/suggestion';
import type { Place } from '@/lib/driverPlaces/wire';

export type PickedPoint = { lat: number; lon: number };

export type MySuggestion = {
  id: string;
  kind: 'NEW' | 'CORRECTION';
  status: 'NEW' | 'PUBLISHED' | 'REJECTED' | 'DUPLICATE';
  createdAt: string;
  title: string;
  note: string | null;
};

type Price = (typeof PRICE_STATES)[number];
type AdrState = (typeof ADR_STATES)[number];
type Facility = (typeof FACILITIES)[number];

const field = 'h-12 w-full rounded-control border border-line bg-surface px-3 text-[16px]';

function useErrorText() {
  const { t } = useI18n();
  const s = t.places.suggest;
  return (r: SuggestResult) =>
    r.ok ? null : r.error === 'limit' ? s.errorLimit : r.error === 'photo' ? s.errorPhoto : r.error === 'invalid' ? s.errorInvalid : s.errorFailed;
}

/** Группа «одно из»: крупные кнопки вместо мелких радио — пальцем в кабине. */
function Choice<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1 text-[14px] font-semibold text-ink-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              'h-11 rounded-pill border px-3.5 text-[14px] font-semibold',
              value === o.value ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-ink-muted',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function PriceFields({ price, setPrice, priceText, setPriceText }: {
  price: Price;
  setPrice: (p: Price) => void;
  priceText: string;
  setPriceText: (s: string) => void;
}) {
  const { t } = useI18n();
  const s = t.places.suggest;
  const id = useId();
  return (
    <>
      <Choice
        legend={s.price}
        value={price}
        onChange={setPrice}
        options={[
          { value: 'PAID', label: t.places.paid },
          { value: 'FREE', label: t.places.free },
          { value: 'UNKNOWN', label: s.unknown },
        ]}
      />
      {price === 'PAID' && (
        <label htmlFor={id} className="flex flex-col gap-1 text-[14px] font-semibold text-ink-muted">
          {s.priceText}
          <input id={id} className={field} maxLength={200} value={priceText} onChange={(e) => setPriceText(e.target.value)} />
        </label>
      )}
    </>
  );
}

function AdrField({ adr, setAdr }: { adr: AdrState; setAdr: (a: AdrState) => void }) {
  const { t } = useI18n();
  const s = t.places.suggest;
  return (
    <Choice
      legend={s.adr}
      value={adr}
      onChange={setAdr}
      options={[
        { value: 'ALLOWED', label: t.places.adrOk },
        { value: 'NOT_ALLOWED', label: t.places.adrNo },
        { value: 'UNKNOWN', label: s.unknown },
      ]}
    />
  );
}

/**
 * «Ehdota paikkaa»: новая точка от водителя. Место — по телефону или
 * нажатием на карту; остальное — по желанию. Оператор просматривает
 * предложения раз в неделю.
 */
export function SuggestPlace({
  me,
  picked,
  canPick,
  picking,
  onPick,
  onClearPicked,
  mine,
}: {
  me: PickedPoint | null;
  picked: PickedPoint | null;
  canPick: boolean;
  picking: boolean;
  onPick: () => void;
  onClearPicked: () => void;
  mine: MySuggestion[];
}) {
  const { t, f } = useI18n();
  const s = t.places.suggest;
  const errorText = useErrorText();
  const ids = useId();
  const [open, setOpen] = useState(false);
  const [gps, setGps] = useState<PickedPoint | null>(null);
  const [locating, setLocating] = useState(false);
  const [type, setType] = useState<SuggestType>('PARKING');
  const [name, setName] = useState('');
  const [price, setPrice] = useState<Price>('UNKNOWN');
  const [priceText, setPriceText] = useState('');
  const [adr, setAdr] = useState<AdrState>('UNKNOWN');
  const [secured, setSecured] = useState(false);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [capacity, setCapacity] = useState('');
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const refresh = useDriverRefresh();

  /* Точка с карты важнее GPS: водитель выбрал её сам. */
  const point = picked ?? gps ?? null;

  const useMyLocation = () => {
    if (me) {
      setGps(me);
      onClearPicked();
      return;
    }
    if (!('geolocation' in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        onClearPicked();
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  };

  const reset = () => {
    setType('PARKING');
    setName('');
    setPrice('UNKNOWN');
    setPriceText('');
    setAdr('UNKNOWN');
    setSecured(false);
    setFacilities([]);
    setCapacity('');
    setComment('');
    setPhoto(null);
    setGps(null);
    onClearPicked();
  };

  const submit = () => {
    if (!point) {
      setError(s.needPoint);
      return;
    }
    setError(null);
    start(async () => {
      const form = new FormData();
      form.set('kind', 'NEW');
      form.set('lat', String(point.lat));
      form.set('lon', String(point.lon));
      form.set(
        'payload',
        JSON.stringify({
          type,
          name,
          price,
          price_text: price === 'PAID' ? priceText : '',
          adr,
          secured,
          facilities,
          capacity: capacity ? Number(capacity) : null,
          comment,
        }),
      );
      if (photo) {
        const blob = await compressPhoto(photo);
        form.set('photo', new File([blob], 'photo.jpg', { type: blob.type || 'image/jpeg' }));
      }
      const result = await suggestPlaceAction(form);
      if (result.ok) {
        setDone(true);
        setOpen(false);
        reset();
        /* Своё предложение — сразу в списке «Мои предложения» (07.12.2026). */
        refresh();
      } else setError(errorText(result));
    });
  };

  const statusLabel = (st: MySuggestion['status']) => s.status[st];

  return (
    <section className="flex flex-col gap-3">
      {!open && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setDone(false);
          }}
          className="flex h-12 items-center justify-center gap-2 rounded-control border border-accent bg-surface text-[16px] font-semibold text-accent"
        >
          <span aria-hidden className="text-xl leading-none">+</span>
          {s.button}
        </button>
      )}

      {done && <p className="rounded-card border border-ok/40 bg-ok/10 px-4 py-3 text-[15px] font-semibold text-ok">{s.thanks}</p>}

      {open && (
        <div className="flex flex-col gap-4 rounded-card border border-line bg-surface px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-[18px] font-semibold">{s.title}</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.places.close}
              className="-mr-2 -mt-2 flex size-11 items-center justify-center text-2xl text-ink-muted"
            >
              ×
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-[14px] font-semibold text-ink-muted">{s.point}</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className="h-12 rounded-control border border-line text-[15px] font-semibold"
              >
                {locating ? t.places.locating : s.useLocation}
              </button>
              <button
                type="button"
                onClick={onPick}
                disabled={!canPick}
                aria-pressed={picking}
                className={cn(
                  'h-12 rounded-control border text-[15px] font-semibold',
                  picking ? 'border-accent bg-accent text-accent-ink' : 'border-line',
                )}
              >
                {s.pickOnMap}
              </button>
            </div>
            <p className={cn('text-[14px]', point ? 'text-ok' : 'text-ink-muted')}>
              {point ? `${s.pointSet}: ${point.lat.toFixed(5)}, ${point.lon.toFixed(5)}` : s.pointMissing}
            </p>
          </div>

          <Choice
            legend={s.type}
            value={type}
            onChange={setType}
            options={SUGGEST_TYPES.map((k) => ({ value: k, label: t.places.kind[k] }))}
          />

          <label htmlFor={`${ids}-name`} className="flex flex-col gap-1 text-[14px] font-semibold text-ink-muted">
            {s.name}
            <input id={`${ids}-name`} className={field} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <PriceFields price={price} setPrice={setPrice} priceText={priceText} setPriceText={setPriceText} />
          <AdrField adr={adr} setAdr={setAdr} />

          <label className="flex min-h-11 items-center gap-3 text-[16px]">
            <input type="checkbox" className="size-5" checked={secured} onChange={(e) => setSecured(e.target.checked)} />
            {t.places.secured}
          </label>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1 text-[14px] font-semibold text-ink-muted">{s.facilities}</legend>
            <div className="grid grid-cols-2 gap-1">
              {FACILITIES.map((x) => (
                <label key={x} className="flex min-h-11 items-center gap-3 text-[16px]">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={facilities.includes(x)}
                    onChange={(e) =>
                      setFacilities((cur) => (e.target.checked ? [...cur, x] : cur.filter((y) => y !== x)))
                    }
                  />
                  {s.facility[x]}
                </label>
              ))}
            </div>
          </fieldset>

          <label htmlFor={`${ids}-cap`} className="flex flex-col gap-1 text-[14px] font-semibold text-ink-muted">
            {s.capacity}
            <input
              id={`${ids}-cap`}
              className={field}
              type="number"
              inputMode="numeric"
              min={1}
              max={9999}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </label>

          <label htmlFor={`${ids}-comment`} className="flex flex-col gap-1 text-[14px] font-semibold text-ink-muted">
            {s.comment}
            <textarea
              id={`${ids}-comment`}
              className="min-h-24 w-full rounded-control border border-line bg-surface px-3 py-2 text-[16px]"
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </label>

          <label className="flex flex-col gap-1 text-[14px] font-semibold text-ink-muted">
            {s.photo}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="text-[15px]"
            />
          </label>

          {error && <p role="alert" className="text-[15px] font-semibold text-danger">{error}</p>}

          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="h-12 rounded-control bg-accent text-[16px] font-semibold text-accent-ink disabled:opacity-60"
          >
            {pending ? s.sending : s.send}
          </button>
          <p className="text-[13px] text-ink-muted">{s.privacy}</p>
        </div>
      )}

      {mine.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-[17px] font-semibold">{s.mine}</h2>
          <ul className="divide-y divide-line rounded-card border border-line bg-surface">
            {mine.map((x) => (
              <li key={x.id} className="flex items-start justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold">
                    {x.kind === 'CORRECTION' ? `${s.correctionShort}: ` : ''}
                    {x.title}
                  </span>
                  <span className="block text-[13px] text-ink-muted">{f.date(x.createdAt)}</span>
                  {x.note && <span className="block text-[13px] text-ink-muted">{x.note}</span>}
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-pill border px-2.5 py-0.5 text-[13px] font-semibold',
                    x.status === 'PUBLISHED' && 'border-ok/40 bg-ok/10 text-ok',
                    x.status === 'NEW' && 'border-line text-ink-muted',
                    (x.status === 'REJECTED' || x.status === 'DUPLICATE') && 'border-warn/40 bg-warn/10 text-warn',
                  )}
                >
                  {statusLabel(x.status)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** «Ilmoita korjaus» в карточке точки. */
export function CorrectionButton({ place }: { place: Place }) {
  const { t } = useI18n();
  const s = t.places.suggest;
  const errorText = useErrorText();
  const ids = useId();
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState<Price>('UNKNOWN');
  const [priceText, setPriceText] = useState('');
  const [adr, setAdr] = useState<AdrState>('UNKNOWN');
  const [closed, setClosed] = useState(false);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const refresh = useDriverRefresh();

  if (done) {
    return <p className="col-span-2 rounded-control border border-ok/40 bg-ok/10 px-3 py-2.5 text-[15px] font-semibold text-ok">{s.thanks}</p>;
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="col-span-2 flex h-12 items-center justify-center rounded-control border border-line text-[16px] font-semibold text-ink-muted"
      >
        {s.correct}
      </button>
    );
  }

  const submit = () => {
    setError(null);
    start(async () => {
      const form = new FormData();
      form.set('kind', 'CORRECTION');
      form.set('place_id', place.id);
      form.set(
        'payload',
        JSON.stringify({ price, price_text: price === 'PAID' ? priceText : '', adr, closed, comment }),
      );
      const result = await suggestPlaceAction(form);
      if (result.ok) {
        setDone(true);
        refresh();
      }
      else setError(result.error === 'invalid' ? s.correctEmpty : errorText(result));
    });
  };

  return (
    <div className="col-span-2 flex flex-col gap-4 rounded-control border border-line px-3 py-3">
      <h3 className="text-[16px] font-semibold">{s.correct}</h3>
      <AdrField adr={adr} setAdr={setAdr} />
      <PriceFields price={price} setPrice={setPrice} priceText={priceText} setPriceText={setPriceText} />
      <label className="flex min-h-11 items-center gap-3 text-[16px]">
        <input type="checkbox" className="size-5" checked={closed} onChange={(e) => setClosed(e.target.checked)} />
        {s.closed}
      </label>
      <label htmlFor={`${ids}-c`} className="flex flex-col gap-1 text-[14px] font-semibold text-ink-muted">
        {s.comment}
        <textarea
          id={`${ids}-c`}
          className="min-h-20 w-full rounded-control border border-line bg-surface px-3 py-2 text-[16px]"
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </label>
      {error && <p role="alert" className="text-[15px] font-semibold text-danger">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setOpen(false)} className="h-12 rounded-control border border-line text-[16px] font-semibold">
          {s.cancel}
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="h-12 rounded-control bg-accent text-[16px] font-semibold text-accent-ink disabled:opacity-60"
        >
          {pending ? s.sending : s.send}
        </button>
      </div>
    </div>
  );
}
