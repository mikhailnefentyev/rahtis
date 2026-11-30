'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { DriverChatBox } from '@/components/domain/DriverChatBox';
import { broadcastDriversAction, type BroadcastResult } from '@/lib/chat/driverActions';
import { useI18n } from '@/lib/i18n/provider';

/** Переписка выбранного водителя; прочитанное обновляет счётчики слева и в меню. */
export function ThreadChat({ driverId, lang }: { driverId: string; lang: string }) {
  const router = useRouter();
  const onRead = useCallback(() => router.refresh(), [router]);
  return <DriverChatBox driverId={driverId} lang={lang} variant="cabinet" onRead={onRead} />;
}

/** «Сообщение всем водителям»: по сообщению в канал каждого действующего водителя. */
export function BroadcastForm({ locale }: { locale: string }) {
  const { t } = useI18n();
  const d = t.driverChat;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<BroadcastResult | null>(null);

  async function submit() {
    if (!text.trim() || pending) return;
    setPending(true);
    const next = await broadcastDriversAction(locale, text);
    setPending(false);
    setResult(next);
    if (!next.error) {
      setText('');
      setOpen(false);
      router.refresh();
    }
  }

  return (
    <section className="rounded-card border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center justify-between gap-3 px-4 text-left text-[14px] font-semibold"
      >
        <span>{d.broadcastTitle}</span>
        <span aria-hidden className="text-ink-faint">
          {open ? '−' : '+'}
        </span>
      </button>
      {open && (
        <form
          className="flex flex-col gap-2 border-t border-line px-4 pt-3 pb-4 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={1000}
            rows={2}
            placeholder={d.broadcastPlaceholder}
            aria-label={d.broadcastTitle}
            className="min-w-0 flex-1 resize-y rounded-control border border-line bg-surface px-3 py-2 text-[14px]"
          />
          <button
            type="submit"
            disabled={pending || !text.trim()}
            className="h-10 shrink-0 rounded-control bg-accent px-4 text-[14px] font-semibold text-accent-ink disabled:opacity-60"
          >
            {d.broadcastSend}
          </button>
        </form>
      )}
      {result && (
        <p className={`px-4 pb-3 text-[13px] ${result.error ? 'text-danger' : 'text-ink-muted'}`} role="status">
          {result.error ? d.broadcastError : d.broadcastDone.replace('{count}', String(result.count))}
        </p>
      )}
    </section>
  );
}
