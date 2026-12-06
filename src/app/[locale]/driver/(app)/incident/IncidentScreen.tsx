'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { blobFits } from '@/lib/driverApp/outboxPolicy';
import { compressPhoto } from '@/lib/driverApp/photo';
import { useI18n } from '@/lib/i18n/provider';
import { useOutbox } from '../../OutboxProvider';

export type IncidentKind = 'ACCIDENT' | 'NEAR_MISS';

export type IncidentEntry = {
  id: string;
  kind: IncidentKind;
  occurred_at: string;
  description: string;
  photos: number;
  handled_at: string | null;
};

const MAX_PHOTOS = 12;
const BUTTON = 'h-14 w-full rounded-control px-4 text-[16px] font-semibold disabled:opacity-50';
const INPUT = 'h-12 w-full rounded-control border border-line bg-surface px-3 text-[16px]';

/** Сейчас по часам телефона — в формате поля datetime-local. */
function nowLocal(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/**
 * Авария или «чуть не случилось» (06.12.2026, этап 4).
 *
 * Как у DFDS (два отчёта) и в мастерах ДТП Samsara и Motive: сначала
 * безопасность — у аварии сверху «звоните 112», потом вид одним касанием,
 * описание, вопросы «да/нет» крупными кнопками, вторая сторона и фото по
 * подсказке, что снимать. У «чуть не случилось» — только описание, место
 * и фото: такой отчёт должен занимать минуту, иначе его не напишут.
 *
 * Без связи отчёт и фото ждут в очереди телефона: отчёт первым, фото
 * следом, каждое своим действием (в очереди одно фото на действие).
 */
export function IncidentScreen({ entries, jobs }: { entries: IncidentEntry[]; jobs: { id: string; ref: string }[] }) {
  const { t, f } = useI18n();
  const d = t.driverApp.incident;
  const { pending, enqueue } = useOutbox();

  const [kind, setKind] = useState<IncidentKind | null>(null);
  const [when, setWhen] = useState(nowLocal);
  const [place, setPlace] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [description, setDescription] = useState('');
  const [injuries, setInjuries] = useState(false);
  const [police, setPolice] = useState(false);
  const [canDrive, setCanDrive] = useState<boolean | null>(null);
  const [other, setOther] = useState({ name: '', plate: '', insurer: '', phone: '' });
  const [witnesses, setWitnesses] = useState('');
  const [job, setJob] = useState(jobs[0]?.id ?? '');
  const [photos, setPhotos] = useState<Blob[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const camera = useRef<HTMLInputElement>(null);

  const previews = useMemo(() => photos.map((p) => URL.createObjectURL(p)), [photos]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const queued = pending.filter((event) => event.kind === 'INCIDENT');
  const accident = kind === 'ACCIDENT';

  async function onPhoto(files: FileList | null) {
    if (!files) return;
    const next: Blob[] = [];
    for (const file of Array.from(files).slice(0, MAX_PHOTOS - photos.length)) {
      const blob = await compressPhoto(file);
      if (blobFits(blob.size)) next.push(blob);
      else setError(t.driverApp.failed);
    }
    setPhotos((current) => [...current, ...next].slice(0, MAX_PHOTOS));
  }

  function locate() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lon: position.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }

  async function send() {
    setError(null);
    if (!kind || description.trim().length < 3) {
      setError(d.required);
      return;
    }
    setBusy(true);
    try {
      const incidentId = crypto.randomUUID();
      const occurred = new Date(when);
      const kept = await enqueue(
        'INCIDENT',
        {
          data: JSON.stringify({
            kind,
            occurred_at: Number.isFinite(occurred.getTime()) ? occurred.toISOString() : null,
            place: place.trim() || null,
            lat: coords?.lat ?? null,
            lon: coords?.lon ?? null,
            description: description.trim(),
            injuries,
            police: accident && police,
            can_drive: accident ? canDrive : null,
            other_party: accident ? other : null,
            witnesses: accident ? witnesses.trim() || null : null,
            order_id: job || null,
          }),
        },
        undefined,
        incidentId,
      );
      if (!kept) return;

      /*
       * Фото — следом, по одному. Пауза в пару миллисекунд: очередь идёт по
       * моменту нажатия, и у фото он должен быть позже, чем у отчёта.
       */
      for (const photo of photos) {
        await new Promise((resolve) => setTimeout(resolve, 2));
        await enqueue('INCIDENT_PHOTO', { incident_event: incidentId }, photo);
      }

      setKind(null);
      setDescription('');
      setPlace('');
      setCoords(null);
      setInjuries(false);
      setPolice(false);
      setCanDrive(null);
      setOther({ name: '', plate: '', insurer: '', phone: '' });
      setWitnesses('');
      setPhotos([]);
      setWhen(nowLocal());
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  const yesNo = (value: boolean | null, set: (v: boolean) => void, label: string) => (
    <fieldset className="flex flex-col gap-1 text-[13px]">
      <legend className="mb-1">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {([true, false] as const).map((option) => (
          <button
            key={String(option)}
            type="button"
            aria-pressed={value === option}
            onClick={() => set(option)}
            className={cn(
              'min-h-12 rounded-control border px-2 text-[15px] font-semibold',
              value === option ? 'border-accent bg-accent/10 text-accent' : 'border-line bg-surface',
            )}
          >
            {option ? d.yes : d.no}
          </button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <>
      <p className="text-[15px] text-ink-muted">{d.lede}</p>

      {/* Сначала люди, потом бумаги. */}
      <a
        href="tel:112"
        className="flex items-center justify-between gap-3 rounded-card border border-danger/40 bg-danger/10 px-4 py-3 text-danger"
      >
        <span className="text-[15px] font-semibold">{d.emergency}</span>
        <span className="shrink-0 rounded-control bg-danger px-3 py-2 text-[15px] font-bold text-surface">{d.call112}</span>
      </a>

      <section className="flex flex-col gap-4 rounded-card border border-line bg-surface px-4 py-4">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={d.title}>
          {(['ACCIDENT', 'NEAR_MISS'] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              onClick={() => {
                setKind(k);
                setSent(false);
              }}
              className={cn(
                'flex min-h-20 flex-col items-start justify-center gap-0.5 rounded-control border px-3 py-2 text-left',
                kind === k ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong bg-surface',
              )}
            >
              <span className="text-[16px] font-semibold">{k === 'ACCIDENT' ? d.kindAccident : d.kindNearMiss}</span>
              <span className={cn('text-[12px] leading-snug', kind === k ? 'opacity-90' : 'text-ink-muted')}>
                {k === 'ACCIDENT' ? d.kindAccidentHint : d.kindNearMissHint}
              </span>
            </button>
          ))}
        </div>

        {kind && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-[13px]">
                {d.when}
                <input className={INPUT} type="datetime-local" value={when} max={nowLocal()} onChange={(e) => setWhen(e.target.value)} />
              </label>
              {jobs.length > 0 && (
                <label className="flex flex-col gap-1 text-[13px]">
                  {d.job}
                  <select className={INPUT} value={job} onChange={(e) => setJob(e.target.value)}>
                    <option value="">{d.noJob}</option>
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.ref}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            <div className="flex flex-col gap-1 text-[13px]">
              <label htmlFor="incident-place">{d.place}</label>
              <div className="flex gap-1.5">
                <input id="incident-place" className={cn(INPUT, 'min-w-0')} value={place} onChange={(e) => setPlace(e.target.value)} maxLength={200} />
                <button
                  type="button"
                  onClick={locate}
                  disabled={locating}
                  className="h-12 shrink-0 rounded-control border-[1.5px] border-line-strong bg-surface px-3 text-[14px] font-semibold"
                >
                  {locating ? d.locating : coords ? `✓ ${d.locationSet}` : d.useLocation}
                </button>
              </div>
            </div>

            <label className="flex flex-col gap-1 text-[13px]">
              {d.description}
              <textarea
                className="min-h-28 w-full rounded-control border border-line bg-surface px-3 py-2 text-[16px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
              />
            </label>

            {yesNo(injuries, setInjuries, d.injuries)}

            {accident && (
              <>
                {yesNo(police, setPolice, d.police)}
                {yesNo(canDrive, setCanDrive, d.canDrive)}

                <fieldset className="flex flex-col gap-2 text-[13px]">
                  <legend className="mb-1 text-[15px] font-semibold">{d.otherParty}</legend>
                  {(
                    [
                      ['name', d.otherName, 'text'],
                      ['plate', d.otherPlate, 'text'],
                      ['insurer', d.otherInsurer, 'text'],
                      ['phone', d.otherPhone, 'tel'],
                    ] as const
                  ).map(([key, label, type]) => (
                    <label key={key} className="flex flex-col gap-1">
                      {label}
                      <input
                        className={cn(INPUT, key === 'plate' && 'font-mono uppercase')}
                        type={type}
                        value={other[key]}
                        maxLength={120}
                        onChange={(e) => setOther((o) => ({ ...o, [key]: e.target.value }))}
                      />
                    </label>
                  ))}
                </fieldset>

                <label className="flex flex-col gap-1 text-[13px]">
                  {d.witnesses}
                  <input className={INPUT} value={witnesses} onChange={(e) => setWitnesses(e.target.value)} maxLength={500} />
                </label>
              </>
            )}

            <div className="flex flex-col gap-2">
              <p className="text-[15px] font-semibold">
                {d.photos} <span className="font-normal text-ink-muted">{photos.length}/{MAX_PHOTOS}</span>
              </p>
              <p className="text-[13px] text-ink-muted">{d.photosHint}</p>
              {previews.length > 0 && (
                <ul className="grid grid-cols-4 gap-2">
                  {previews.map((url, i) => (
                    <li key={url} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element -- снимок с телефона, ещё не на сервере */}
                      <img src={url} alt="" className="aspect-square w-full rounded-control border border-line object-cover" />
                      <button
                        type="button"
                        aria-label="×"
                        onClick={() => setPhotos((current) => current.filter((_, j) => j !== i))}
                        className="absolute -right-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-ink text-[13px] text-surface"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <input
                ref={camera}
                type="file"
                accept="image/*"
                capture="environment"
                multiple
                className="hidden"
                onChange={(e) => {
                  void onPhoto(e.target.files);
                  e.target.value = '';
                }}
              />
              {photos.length < MAX_PHOTOS && (
                <button
                  type="button"
                  className="h-12 rounded-control border-[1.5px] border-line-strong bg-surface px-4 text-[15px] font-semibold"
                  onClick={() => camera.current?.click()}
                >
                  + {d.addPhoto}
                </button>
              )}
            </div>
          </>
        )}

        {error && <p className="text-[14px] text-danger">{error}</p>}
        {kind && (
          <button type="button" className={cn(BUTTON, 'bg-accent text-accent-ink')} disabled={busy} onClick={send}>
            {d.send}
          </button>
        )}
        {sent && <p className="text-[14px] text-ok">{d.sent}</p>}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-[17px] font-semibold">{d.mine}</h2>
        {queued.length === 0 && entries.length === 0 && <p className="text-[15px] text-ink-muted">{d.none}</p>}
        <ul className="flex flex-col gap-2">
          {queued.map((event) => {
            let data: { kind?: IncidentKind; description?: string } = {};
            try {
              data = JSON.parse(event.fields.data);
            } catch {}
            return (
              <li key={event.id} className="rounded-card border border-dashed border-line bg-surface px-4 py-3 text-[15px]">
                <p className="font-semibold">{data.kind === 'ACCIDENT' ? d.kindAccident : d.kindNearMiss}</p>
                <p className="line-clamp-2 text-[14px]">{data.description}</p>
                <p className="text-[13px] text-ink-muted">
                  {f.dateTime(event.pressedAt)} · {d.queued}
                </p>
              </li>
            );
          })}
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-card border border-line bg-surface px-4 py-3 text-[15px]">
              <p className="flex items-baseline justify-between gap-2 font-semibold">
                <span>{entry.kind === 'ACCIDENT' ? d.kindAccident : d.kindNearMiss}</span>
                {entry.handled_at && <span className="text-[13px] text-ok">{d.handled}</span>}
              </p>
              <p className="line-clamp-2 text-[14px]">{entry.description}</p>
              <p className="text-[13px] text-ink-muted">
                {f.dateTime(entry.occurred_at)}
                {entry.photos > 0 ? ` · ${d.photos}: ${entry.photos}` : ''}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
