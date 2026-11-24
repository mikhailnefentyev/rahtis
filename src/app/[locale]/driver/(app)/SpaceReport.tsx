'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { reportCap } from '@/lib/capacity/compute';
import { compressPhoto } from '@/lib/driverApp/photo';
import { blobFits } from '@/lib/driverApp/outboxPolicy';
import type { DriverSpaceContext } from '@/lib/driverApp/space';
import { useI18n } from '@/lib/i18n/provider';
import { useOutbox } from '../OutboxProvider';

/**
 * «Paljonko tilaa jäi?» — водитель говорит, сколько EUR-паллетомест
 * свободно в кузове (24.11.2026).
 *
 * Два входа: кнопка на карточке рейса — в любой момент, пока рейс идёт, и
 * необязательный вопрос сразу после отметки погрузки или выгрузки
 * (StopDone зовёт askSpace). Вопрос можно пропустить — рейс от него не
 * зависит.
 *
 * Лист — как у «Ilmoita saapumisaika»: нативный <dialog> снизу, кнопки
 * 56 px. Счётчик −/+ до вместимости машины и две крупные кнопки «Täynnä»
 * (0) и «Tyhjä» (вся вместимость). «Sinetöity» — ноль, счётчик не
 * нужен. Фото кузова — по желанию.
 *
 * Отправка — через очередь телефона, как отметки: без связи сообщение и
 * фото ждут на телефоне и уходят сами. Время — момент нажатия, поэтому
 * кабинет не примет за свежее то, что пришло позже следующей отметки.
 * Фото, которое не сжалось до предела очереди, не отправляется — уходит
 * само сообщение, и водитель видит почему.
 */

const PROMPT_EVENT = 'rahtis:space-prompt';

/** Спросить о месте после отметки точки — слушает лист этого рейса. */
export function askSpace(orderId: string, stopId: string) {
  window.dispatchEvent(new CustomEvent(PROMPT_EVENT, { detail: { orderId, stopId } }));
}

export type SpaceValues = { freePallets: number; sealed: boolean; stackable: boolean };
type Last = DriverSpaceContext['last'];

export function SpaceReport({ context }: { context: DriverSpaceContext }) {
  const { enqueue, online, pending } = useOutbox();
  /* Сообщение ещё в очереди — показать его, а не прежнее с сервера. */
  const queued = pending.filter((e) => e.kind === 'SPACE' && e.fields.order_id === context.orderId).at(-1);
  const queuedLast: Last = queued
    ? {
        freePallets: Number(queued.fields.free_pallets) || 0,
        sealed: queued.fields.sealed === '1',
        stackable: queued.fields.stackable === '1',
        reportedAt: queued.pressedAt,
        hasPhoto: Boolean(queued.blob),
      }
    : null;

  async function send(values: SpaceValues, photo: Blob | null, stopId: string | null): Promise<boolean> {
    const fields: Record<string, string> = {
      order_id: context.orderId,
      free_pallets: String(values.freePallets),
      sealed: values.sealed ? '1' : '0',
      stackable: values.stackable ? '1' : '0',
    };
    if (stopId) fields.stop_id = stopId;
    return enqueue('SPACE', fields, photo ?? undefined);
  }

  return (
    <SpaceReportView
      capacityPallets={context.capacityPallets}
      last={queuedLast ?? context.last}
      lastQueued={Boolean(queuedLast)}
      online={online}
      listenOrderId={context.orderId}
      send={send}
    />
  );
}

/** Сам лист без очереди — его же показывает витрина UI. */
export function SpaceReportView({
  capacityPallets,
  last,
  lastQueued = false,
  online,
  listenOrderId = null,
  send,
  defaultOpen = false,
  defaultStopId = null,
}: {
  capacityPallets: number | null;
  last: Last;
  lastQueued?: boolean;
  online: boolean;
  /** Рейс, о котором спрашивать после отметки точки (askSpace); null — только кнопка. */
  listenOrderId?: string | null;
  send: (values: SpaceValues, photo: Blob | null, stopId: string | null) => Promise<boolean>;
  /** Только витрина: показать лист сразу (с точкой — как вопрос после отметки). */
  defaultOpen?: boolean;
  defaultStopId?: string | null;
}) {
  const { t, f } = useI18n();
  const s = t.driverApp.space;
  const cap = reportCap(capacityPallets);
  const known = capacityPallets !== null && capacityPallets > 0;
  const ref = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(defaultOpen);
  /* Точка, после отметки которой спросили; null — лист открыт кнопкой (без «Ohita»). */
  const [stopId, setStopId] = useState<string | null>(defaultStopId);
  const [count, setCount] = useState<number | null>(last && !last.sealed ? Math.min(last.freePallets, cap) : null);
  const [sealed, setSealed] = useState(false);
  const [stackable, setStackable] = useState(false);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  /* Вопрос после отметки точки: лист открывается сам, с «Ohita». */
  const onPrompt = useEffectEvent((forStop: string) => openSheet(forStop));
  useEffect(() => {
    if (!listenOrderId) return;
    const listen = (event: Event) => {
      const detail = (event as CustomEvent<{ orderId: string; stopId: string }>).detail;
      if (detail?.orderId === listenOrderId) onPrompt(detail.stopId);
    };
    window.addEventListener(PROMPT_EVENT, listen);
    return () => window.removeEventListener(PROMPT_EVENT, listen);
  }, [listenOrderId]);

  function openSheet(forStop: string | null) {
    setStopId(forStop);
    setCount(last && !last.sealed ? Math.min(last.freePallets, cap) : null);
    /* Пломба держится до снятия — предлагаем как было. */
    setSealed(Boolean(last?.sealed));
    setStackable(Boolean(last?.stackable));
    clearPhoto();
    setNote(null);
    setOpen(true);
  }

  function clearPhoto() {
    setPhoto(null);
    setPhotoUrl(null);
    if (fileInput.current) fileInput.current.value = '';
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setNote(null);
    const blob = await compressPhoto(file);
    if (!blobFits(blob.size)) {
      clearPhoto();
      setNote(s.photoTooBig);
      return;
    }
    setPhoto(blob);
    setPhotoUrl(URL.createObjectURL(blob));
  }

  const step = (delta: number) => {
    setSaved(false);
    setCount((c) => Math.min(Math.max((c ?? (delta > 0 ? 0 : cap)) + delta, 0), cap));
  };

  async function submit() {
    if (!sealed && count === null) return;
    setBusy(true);
    try {
      const ok = await send({ freePallets: sealed ? 0 : (count ?? 0), sealed, stackable: stackable && !sealed }, photo, stopId);
      if (ok) {
        setSaved(true);
        setOpen(false);
      }
    } finally {
      setBusy(false);
    }
  }

  const canSend = sealed || count !== null;
  const shownCount = sealed ? 0 : count;

  return (
    <div className="flex flex-col gap-2">
      {last && (
        <p className="text-[15px]">
          {saved ? <span className="font-semibold text-ok">✓ {s.saved}: </span> : <span className="text-ink-muted">{s.last} {f.time(last.reportedAt)}: </span>}
          {last.sealed ? (
            <span className="font-semibold">{s.lastSealed}</span>
          ) : (
            <span className="font-mono font-semibold">
              {last.freePallets}
              {known ? ` / ${capacityPallets}` : ''}
            </span>
          )}
          {lastQueued && <span className="text-warn"> · {s.queued}</span>}
        </p>
      )}

      <button
        type="button"
        onClick={() => openSheet(null)}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-control border border-line bg-surface px-3 text-[15px] font-semibold"
      >
        <PalletIcon />
        <span className="truncate">{s.button}</span>
      </button>

      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === ref.current) setOpen(false);
        }}
        aria-labelledby="space-sheet-title"
        className={cn(
          'mx-auto mt-auto mb-0 max-h-[100dvh] w-full max-w-[560px] overflow-y-auto rounded-t-card border border-b-0 border-line bg-surface p-0 text-ink',
          'backdrop:bg-ink/35',
        )}
      >
        <div className="flex flex-col gap-3 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="space-sheet-title" className="text-[17px] font-semibold tracking-tight">
                {s.title}
              </h2>
              <p className="text-[15px] text-ink-muted">{s.lead}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={s.close}
              className="-mr-2 flex size-12 shrink-0 items-center justify-center rounded-control text-ink-muted"
            >
              <svg viewBox="0 0 16 16" className="size-5" fill="none" aria-hidden>
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Счётчик: число крупно, по краям −/+ на 56 px. */}
          <div className={cn('rounded-control border border-line bg-sunken px-2 py-2', sealed && 'opacity-50')}>
            <p className="label-micro px-1">{s.unit}</p>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                disabled={sealed || count === 0}
                aria-label={s.less}
                className="flex size-14 shrink-0 items-center justify-center rounded-control border border-line bg-surface font-mono text-3xl font-bold disabled:opacity-40"
              >
                −
              </button>
              <p className="min-w-0 text-center font-mono" aria-live="polite">
                <span className="text-5xl font-bold tracking-tight">{shownCount ?? '–'}</span>
                <span className="text-[17px] text-ink-muted"> / {cap}</span>
              </p>
              <button
                type="button"
                onClick={() => step(1)}
                disabled={sealed || count === cap}
                aria-label={s.more}
                className="flex size-14 shrink-0 items-center justify-center rounded-control border border-line bg-surface font-mono text-3xl font-bold disabled:opacity-40"
              >
                +
              </button>
            </div>
            {known && <p className="px-1 text-[14px] text-ink-muted">{s.capacity.replace('{count}', String(capacityPallets))}</p>}
          </div>

          <div className={cn('grid gap-2', known ? 'grid-cols-2' : 'grid-cols-1')}>
            <button
              type="button"
              aria-pressed={!sealed && count === 0}
              disabled={sealed}
              onClick={() => {
                setSaved(false);
                setCount(0);
              }}
              className={cn(
                'h-14 rounded-control border text-[17px] font-bold disabled:opacity-40',
                !sealed && count === 0 ? 'border-accent bg-accent-wash text-accent' : 'border-line bg-surface',
              )}
            >
              {s.full}
            </button>
            {known && (
              <button
                type="button"
                aria-pressed={!sealed && count === cap}
                disabled={sealed}
                onClick={() => {
                  setSaved(false);
                  setCount(cap);
                }}
                className={cn(
                  'h-14 rounded-control border text-[17px] font-bold disabled:opacity-40',
                  !sealed && count === cap ? 'border-accent bg-accent-wash text-accent' : 'border-line bg-surface',
                )}
              >
                {s.empty}
              </button>
            )}
          </div>

          <Toggle label={s.sealed} hint={s.sealedHint} on={sealed} onChange={setSealed} />
          <Toggle label={s.stackable} hint={s.stackableHint} on={stackable && !sealed} disabled={sealed} onChange={setStackable} />

          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
          {photoUrl ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- снимок с телефона, локальная ссылка blob: */}
              <img src={photoUrl} alt={s.photo} className="size-14 shrink-0 rounded-control border border-line object-cover" />
              <button type="button" onClick={() => fileInput.current?.click()} className="h-14 flex-1 rounded-control border border-line bg-surface px-2 text-[15px] font-semibold">
                {s.retake}
              </button>
              <button type="button" onClick={clearPhoto} aria-label={s.removePhoto} className="flex size-14 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-ink-muted">
                <svg viewBox="0 0 16 16" className="size-5" fill="none" aria-hidden>
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-control border border-line bg-surface px-3 text-[15px] font-semibold"
            >
              <CameraIcon />
              <span className="truncate">{s.photo}</span>
            </button>
          )}

          {/* Строка занята всегда: появление подсказки не двигает кнопку. */}
          <p role="status" aria-live="polite" className={cn('min-h-[1.5rem] text-[15px] leading-snug', note ? 'text-warn' : 'text-ink-muted')}>
            {note ?? (!online ? s.queued : null)}
          </p>

          <div className={cn('grid gap-2', stopId ? 'grid-cols-[2fr_3fr]' : 'grid-cols-1')}>
            {stopId && (
              <button type="button" onClick={() => setOpen(false)} className="h-14 rounded-control border border-line bg-surface text-[17px] font-semibold">
                {s.skip}
              </button>
            )}
            <button
              type="button"
              onClick={submit}
              disabled={!canSend || busy}
              className="h-14 w-full rounded-control bg-accent text-[17px] font-semibold text-accent-ink disabled:opacity-50"
            >
              {busy ? '…' : s.send}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

/** Переключатель строкой на всю ширину: подпись, пояснение и «флажок» справа. */
function Toggle({
  label,
  hint,
  on,
  disabled = false,
  onChange,
}: {
  label: string;
  hint: string;
  on: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={cn(
        'flex min-h-14 w-full items-center justify-between gap-3 rounded-control border px-3 py-2 text-left disabled:opacity-40',
        on ? 'border-accent bg-accent-wash' : 'border-line bg-surface',
      )}
    >
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold">{label}</span>
        <span className="block text-[14px] leading-snug text-ink-muted">{hint}</span>
      </span>
      <span
        aria-hidden
        className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', on ? 'bg-accent' : 'bg-line-strong')}
      >
        <span className={cn('absolute top-1 size-5 rounded-full bg-surface transition-[left]', on ? 'left-6' : 'left-1')} />
      </span>
    </button>
  );
}

/** Паллета сбоку — «место в кузове». */
function PalletIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5 shrink-0">
      <rect x="4" y="5" width="16" height="9" rx="1" />
      <path d="M3 17h18M5 17v2M12 17v2M19 17v2" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </svg>
  );
}

