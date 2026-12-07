'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { stopTimeZone } from '@/lib/country';
import { useDriverRefresh } from '@/lib/driverApp/query';
import { reportStopEtaAction, type DriverEtaState } from '@/lib/driverApp/actions';
import { checkEta, etaFromTime, etaPlus, wallTime, ETA_STEPS_MIN } from '@/lib/driverApp/etaReport';
import { useI18n } from '@/lib/i18n/provider';
import { stopEta } from '@/lib/orders/stopTime';
import { useOutbox } from '../OutboxProvider';

/**
 * «Ilmoita saapumisaika» — водитель сам называет время прибытия на
 * следующую точку (24.11.2026).
 *
 * Кнопка стоит у следующей точки, пока на неё не приехали. Лист снизу:
 * текущая оценка, четыре быстрые кнопки от неё (или от «сейчас», если
 * оценки нет) и поле времени для своего. Сохраняется только по
 * «Tallenna»: случайное касание в кабине не должно менять время, которое
 * видят перевозчик и заказчик.
 *
 * Лист — нативный <dialog> поверх экрана: страница под ним не сдвигается,
 * а строка подсказки и ошибки в листе занимает место заранее.
 */

export type EtaValue = { etaAt: string; updatedAt: string | null } | null;

export function EtaReport({
  locale,
  stopId,
  country,
  place,
  current,
}: {
  locale: string;
  stopId: string;
  country: string | null;
  place: string;
  current: EtaValue;
}) {
  const { online, pending } = useOutbox();
  const refresh = useDriverRefresh();
  /* Отметка прибытия или точки ещё в очереди — база пока считает следующей другую точку. */
  const marksQueued = pending.some((event) => event.kind === 'ARRIVE' || event.kind === 'COMPLETE');

  async function save(etaAt: string): Promise<DriverEtaState> {
    const form = new FormData();
    form.set('locale', locale);
    form.set('stop_id', stopId);
    form.set('eta', etaAt);
    const result = await reportStopEtaAction(form);
    /* Время прибытия — сразу на карточке рейса во вкладке (07.12.2026). */
    if (result.ok) refresh();
    return result;
  }

  return (
    <EtaReportView
      country={country}
      place={place}
      current={current}
      online={online}
      marksQueued={marksQueued}
      save={save}
    />
  );
}

/** Сам лист без очереди и сервера — его же показывает витрина UI. */
export function EtaReportView({
  country,
  place,
  current,
  online,
  marksQueued,
  save,
}: {
  country: string | null;
  place: string;
  current: EtaValue;
  online: boolean;
  marksQueued: boolean;
  save: (etaAt: string) => Promise<DriverEtaState>;
}) {
  const { t, f } = useI18n();
  const e = t.driverApp.eta;
  const timeZone = stopTimeZone(country);
  const ref = useRef<HTMLDialogElement>(null);

  const [open, setOpen] = useState(false);
  /* Сохранённое здесь: показывается сразу, не дожидаясь перерисовки страницы. */
  const [saved, setSaved] = useState<EtaValue>(null);
  const shown = saved ?? current;
  const [chosen, setChosen] = useState<string | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const [time, setTime] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function openSheet() {
    setChosen(null);
    setStep(null);
    setError(null);
    setTime(wallTime(etaPlus(shown?.etaAt, 0), timeZone));
    setOpen(true);
  }

  function pickStep(minutes: number) {
    setStep(minutes);
    setError(null);
    const at = etaPlus(shown?.etaAt, minutes);
    setChosen(at);
    setTime(wallTime(at, timeZone));
  }

  function pickTime(value: string) {
    setTime(value);
    setStep(null);
    setError(null);
    setChosen(etaFromTime(value, timeZone));
  }

  async function submit() {
    if (!chosen) return;
    if (!online) return setError(e.errOffline);
    if (checkEta(chosen) !== 'ok') return setError(e.errWindow);

    setBusy(true);
    try {
      const result = await save(chosen);
      if (result.ok) {
        setSaved({ etaAt: result.etaAt, updatedAt: result.updatedAt });
        setOpen(false);
      } else {
        setError(result.error);
      }
    } catch {
      /* Запрос не дошёл: связь пропала между проверкой и отправкой. */
      setError(navigator.onLine ? e.errFailed : e.errOffline);
    } finally {
      setBusy(false);
    }
  }

  const stepLabel = (minutes: number) => (minutes < 60 ? `+${minutes} ${e.min}` : `+${minutes / 60} ${e.hour}`);
  /* Почему сохранить нельзя — пишется в ту же строку, что и ошибка. */
  const blocker = !online ? e.errOffline : marksQueued ? e.errQueue : null;
  const note = error ?? blocker;

  return (
    <div className="flex flex-col gap-2">
      {shown && (
        <p className="text-[15px]">
          {saved ? <span className="font-semibold text-ok">✓ {e.saved}: </span> : <span className="text-ink-muted">{e.title}: </span>}
          <span className="font-mono font-semibold">{stopEta(f, shown.etaAt, country)}</span>
          {shown.updatedAt && (
            <span className="text-ink-muted">
              {' '}
              · {e.updated} {f.time(shown.updatedAt)}
            </span>
          )}
        </p>
      )}

      <button
        type="button"
        onClick={openSheet}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-control border border-line bg-surface px-3 text-[15px] font-semibold"
      >
        <ClockIcon />
        <span className="truncate">{e.button}</span>
      </button>

      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === ref.current) setOpen(false);
        }}
        aria-labelledby="eta-sheet-title"
        className={cn(
          'mx-auto mt-auto mb-0 w-full max-w-[560px] rounded-t-card border border-b-0 border-line bg-surface p-0 text-ink',
          'backdrop:bg-ink/35',
        )}
      >
        <div className="flex flex-col gap-4 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="eta-sheet-title" className="text-[17px] font-semibold tracking-tight">
                {e.title}
              </h2>
              <p className="truncate text-[15px] text-ink-muted">{place}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={e.cancel}
              className="-mr-2 flex size-12 shrink-0 items-center justify-center rounded-control text-ink-muted"
            >
              <svg viewBox="0 0 16 16" className="size-5" fill="none" aria-hidden>
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="rounded-control border border-line bg-sunken px-3 py-2">
            <p className="label-micro">{e.current}</p>
            {shown ? (
              <p className="text-[15px]">
                <span className="font-mono text-xl font-bold tracking-tight">{stopEta(f, shown.etaAt, country)}</span>
                {shown.updatedAt && (
                  <span className="text-ink-muted">
                    {' '}
                    · {e.updated} {f.time(shown.updatedAt)}
                  </span>
                )}
              </p>
            ) : (
              <p className="text-[15px] text-ink-muted">{e.none}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 min-[400px]:grid-cols-4">
            {ETA_STEPS_MIN.map((minutes) => (
              <button
                key={minutes}
                type="button"
                aria-pressed={step === minutes}
                onClick={() => pickStep(minutes)}
                className={cn(
                  'h-14 rounded-control border font-mono text-[17px] font-bold',
                  step === minutes ? 'border-accent bg-accent-wash text-accent' : 'border-line bg-surface',
                )}
              >
                {stepLabel(minutes)}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1">
            <span className="label-micro">{e.custom}</span>
            <input
              type="time"
              value={time}
              onChange={(event) => pickTime(event.target.value)}
              className={cn(
                'h-14 w-full rounded-control border bg-sunken px-3 font-mono text-[17px] font-semibold',
                step === null && chosen ? 'border-accent' : 'border-line',
              )}
            />
          </label>

          {/* Строка занята всегда: появление ошибки или новой оценки не двигает кнопку. */}
          <p role="status" aria-live="polite" className={cn('min-h-[2.75rem] text-[15px] leading-snug', note ? 'text-danger' : '')}>
            {note ??
              (chosen ? (
                <>
                  <span className="text-ink-muted">{e.next}: </span>
                  <span className="font-mono font-semibold">{stopEta(f, chosen, country)}</span>
                </>
              ) : null)}
          </p>

          <button
            type="button"
            onClick={submit}
            disabled={!chosen || busy || Boolean(blocker)}
            className="h-14 w-full rounded-control bg-accent text-[17px] font-semibold text-accent-ink disabled:opacity-50"
          >
            {busy ? '…' : e.save}
          </button>
        </div>
      </dialog>
    </div>
  );
}

/** Часы со стрелкой вперёд — «когда буду». */
function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5 shrink-0">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
