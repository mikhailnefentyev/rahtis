'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { loadDriverChatAction, postDriverChatAction, type DriverPostResult } from '@/lib/chat/driverActions';
import { CABINET_QUICK, displayText, type DriverChat } from '@/lib/chat/langs';
import { useI18n } from '@/lib/i18n/provider';

const POLL_MS = 15_000;

/**
 * Переписка перевозчика со своим водителем — вне рейсов, заказчик её не
 * видит (миграция 20261210100000).
 *
 * driverId пуст — это приложение водителя, его собственный канал; в
 * кабинете — канал выбранного водителя. Пока открыта — обновляется раз в
 * 15 секунд; открытие отмечает сообщения собеседника прочитанными.
 *
 * Перевод и быстрые ответы — как в переписке рейса: свободный текст
 * показывается на языке читателя, оригинал можно открыть.
 */
export function DriverChatBox({
  driverId,
  lang,
  variant,
  className,
  onRead,
  active = true,
}: {
  driverId: string | null;
  lang: string;
  variant: 'cabinet' | 'driver';
  className?: string;
  /** Кабинет: после чтения обновить счётчики в списке. */
  onRead?: () => void;
  /**
   * Видна ли переписка (07.12.2026): вкладка «Сообщения» приложения
   * водителя остаётся в памяти скрытой. Скрытая не опрашивает сервер — и
   * не отмечает прочитанным то, чего водитель не видел.
   */
  active?: boolean;
}) {
  const { t, f } = useI18n();
  const c = t.driverApp;
  const e = c.employerChat;
  const driver = variant === 'driver';

  const [chat, setChat] = useState<DriverChat | null>(null);
  const [text, setText] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<DriverPostResult['error']>(null);
  const [original, setOriginal] = useState<Set<number>>(new Set());
  const list = useRef<HTMLUListElement>(null);
  const lastId = useRef<number | null>(null);

  const load = useCallback(async () => {
    const next = await loadDriverChatAction(driverId, lang);
    if (!next) return;
    const unreadBefore = next.messages.some((m) => !m.mine && !m.read_at);
    setChat(next);
    if (unreadBefore) onRead?.();
  }, [driverId, lang, onRead]);

  useEffect(() => {
    if (!active) return;
    let alive = true;
    const tick = () => {
      if (alive) void load();
    };
    tick();
    const timer = setInterval(tick, POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [active, load]);

  /* Новое сообщение — список прокручивается вниз; чтение старых не дёргается. */
  useEffect(() => {
    const last = chat?.messages.at(-1)?.id ?? null;
    if (last !== null && last !== lastId.current && list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
    lastId.current = last;
  }, [chat]);

  const quickText = (code: string) => (c.chatQuick as Record<string, string>)[code];

  async function send(body: string, quick: string | null) {
    if (!body.trim() || pending) return;
    setPending(true);
    setError(null);
    const result = await postDriverChatAction(driverId, body, quick);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (!quick) setText('');
    await load();
  }

  const size = driver ? 'text-[16px]' : 'text-[14px]';

  return (
    <section className={cn('flex flex-col rounded-card border border-line bg-surface', className)}>
      <div className="px-4 pt-3 pb-2">
        <h2 className={cn('font-semibold', driver ? 'text-[17px]' : 'text-[15px]')}>
          {driver ? e.title : chat?.driver_name ?? '…'}
        </h2>
        <p className="mt-0.5 text-[12px] text-ink-dim">{e.note}</p>
      </div>

      <div className="border-t border-line px-4 pt-3 pb-4">
        {chat === null ? (
          <p className="text-[13px] text-ink-muted">…</p>
        ) : chat.messages.length === 0 ? (
          <p className={cn('text-ink-muted', driver ? 'text-[15px]' : 'text-[13px]')}>
            {driver ? e.empty : t.driverApp.chatEmpty}
          </p>
        ) : (
          <ul ref={list} className="flex max-h-[28rem] flex-col gap-2 overflow-y-auto">
            {chat.messages.map((message) => {
              const shown = displayText(message, lang, quickText);
              const showOriginal = original.has(message.id);
              const who = message.mine
                ? driver
                  ? c.chatYou
                  : (message.author_name ?? c.chatYou)
                : message.author_role === 'CARRIER'
                  ? [e.employer, message.author_name].filter(Boolean).join(' ')
                  : (message.author_name ?? chat.driver_name);
              return (
                <li
                  key={message.id}
                  className={cn(
                    'max-w-[85%] rounded-control px-3 py-2',
                    message.mine ? 'self-end bg-accent-wash' : 'self-start bg-sunken',
                  )}
                >
                  <p className="text-[12px] text-ink-dim">
                    {who} · {f.dateTime(message.created_at)}
                    {message.broadcast && <> · {e.toAll}</>}
                  </p>
                  <p
                    className={cn('whitespace-pre-wrap break-words', size)}
                    /* Машинный перевод — текст ИИ: машиночитаемая пометка (AI Act ст. 50(2)). */
                    data-ai-generated={shown.translated && !showOriginal ? 'true' : undefined}
                  >
                    {showOriginal ? message.body : shown.text}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 text-[12px]">
                    {shown.translated && (
                      <button
                        type="button"
                        className="text-accent underline"
                        onClick={() =>
                          setOriginal((set) => {
                            const next = new Set(set);
                            if (next.has(message.id)) next.delete(message.id);
                            else next.add(message.id);
                            return next;
                          })
                        }
                      >
                        {showOriginal ? c.chatShowTranslation : c.chatShowOriginal}
                      </button>
                    )}
                    {message.mine && message.read_at && <span className="text-ink-dim">✓ {e.seen}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {chat?.open ? (
          <div className="mt-3 flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              {CABINET_QUICK.map((code) => (
                <button
                  key={code}
                  type="button"
                  disabled={pending}
                  onClick={() => send(quickText(code) ?? code, code)}
                  className={cn(
                    'rounded-full border border-line px-3 font-medium hover:border-accent disabled:opacity-60',
                    driver ? 'min-h-12 text-[15px]' : 'min-h-9 text-[13px]',
                  )}
                >
                  {quickText(code)}
                </button>
              ))}
            </div>
            <form
              className="flex items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void send(text, null);
              }}
            >
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={1000}
                rows={2}
                placeholder={c.chatPlaceholder}
                aria-label={c.chatPlaceholder}
                className={cn('min-w-0 flex-1 resize-y rounded-control border border-line bg-surface px-3 py-2', size)}
              />
              <button
                type="submit"
                disabled={pending || !text.trim()}
                className={cn(
                  'shrink-0 rounded-control bg-accent px-4 font-semibold text-accent-ink disabled:opacity-60',
                  driver ? 'h-12 text-[16px]' : 'h-10 text-[14px]',
                )}
              >
                {c.chatSend}
              </button>
            </form>
            {error && <p className="text-[13px] text-danger">{c.chatError[error]}</p>}
          </div>
        ) : (
          chat && !driver && <p className="mt-3 text-[13px] text-ink-dim">{t.driverChat.archived}</p>
        )}
      </div>
    </section>
  );
}
