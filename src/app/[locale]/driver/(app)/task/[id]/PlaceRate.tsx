'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n/provider';
import { useOutbox } from '../../../OutboxProvider';

/**
 * Оценка площадки после точки (06.12.2026, этап 8), как у Uber Freight:
 * звёзды одним касанием, туалет и стоянка — «да / нет», отзыв по желанию
 * (его читает только своя компания). Без связи оценка ждёт в очереди.
 */
export function PlaceRate({ stopId, mine }: { stopId: string; mine: number | null }) {
  const { t } = useI18n();
  const p = t.driverApp.placeRating;
  const { enqueue } = useOutbox();

  const [score, setScore] = useState(0);
  const [toilet, setToilet] = useState<boolean | null>(null);
  const [parking, setParking] = useState<boolean | null>(null);
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState<number | null>(mine);
  const [open, setOpen] = useState(false);

  if (sent != null && !open) {
    return (
      <p className="mt-2 text-[14px] text-ink-muted">
        {p.mine}: <span className="font-semibold text-warn">{'★'.repeat(sent)}</span>
        {sent !== mine && <span className="ml-2 text-ok">{p.thanks}</span>}
      </p>
    );
  }

  function send() {
    if (!score) return;
    enqueue('PLACE_RATING', {
      stop_id: stopId,
      data: JSON.stringify({ score, toilet, parking, comment: comment.trim() || null }),
    });
    setSent(score);
    setOpen(false);
  }

  const yesNo = (value: boolean | null, set: (v: boolean | null) => void, label: string) => (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[15px]">{label}</span>
      <div className="flex gap-2">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            onClick={() => set(value === v ? null : v)}
            aria-pressed={value === v}
            className={cn(
              'h-10 min-w-16 rounded-control border px-3 text-[15px] font-semibold',
              value === v ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface',
            )}
          >
            {v ? p.yes : p.no}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="mt-3 flex flex-col gap-3 rounded-card border border-line bg-surface px-4 py-3 text-ink">
      <div>
        <p className="text-[16px] font-semibold">{p.title}</p>
        <p className="text-[14px] text-ink-muted">{p.hint}</p>
      </div>
      <div className="flex gap-1" role="radiogroup" aria-label={p.title}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={score === n}
            aria-label={p.stars.replace('{n}', String(n))}
            onClick={() => {
              setScore(n);
              setOpen(true);
            }}
            className={cn('size-12 text-[32px] leading-none', n <= score ? 'text-warn' : 'text-line-strong')}
          >
            ★
          </button>
        ))}
      </div>
      {score > 0 && (
        <>
          {yesNo(toilet, setToilet, p.toilet)}
          {yesNo(parking, setParking, p.parking)}
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={300}
            placeholder={p.comment}
            aria-label={p.comment}
            className="h-12 w-full rounded-control border border-line bg-surface px-3 text-[16px]"
          />
          <button type="button" onClick={send} className="h-12 w-full rounded-control bg-accent text-[16px] font-semibold text-accent-ink">
            {p.send}
          </button>
        </>
      )}
    </div>
  );
}
