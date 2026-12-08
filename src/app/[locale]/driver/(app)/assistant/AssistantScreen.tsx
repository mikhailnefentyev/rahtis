'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n/provider';

export type AssistantMessage = { id: string; sender: 'USER' | 'AGENT' | 'OPERATOR'; body: string; created_at: string };
export type AssistantState = { conversation_id: string | null; pending: boolean; left: number; messages: AssistantMessage[] };

/* Распознавание речи браузера: в Chrome и Android — webkitSpeechRecognition, в Safari тоже с префиксом. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
function recognitionCtor(): (new () => Recognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Ассистент водителя (06.12.2026, этап 6).
 *
 * Как у Samsara и Motive: спросить текстом или голосом, ответ коротко.
 * Спросил голосом — ответ читается вслух сам: водитель может быть за
 * рулём. Подсказки вопросов — пока переписка пуста. 30 вопросов в день.
 */
export function AssistantScreen({ initial }: { initial: AssistantState }) {
  const { t } = useI18n();
  const a = t.driverApp.assistant;
  const lang = t.meta.intl;

  const [state, setState] = useState<AssistantState>(initial);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const canListen = useSyncExternalStore(subscribeNothing, () => !!recognitionCtor(), () => false);
  const canSpeak = useSyncExternalStore(subscribeNothing, () => 'speechSynthesis' in window, () => false);
  const recognition = useRef<Recognition | null>(null);
  const seq = useRef(0);
  const bottom = useRef<HTMLDivElement | null>(null);
  /* Спросил голосом, а ответ пришёл позже опросом — прочитать его вслух. */
  const voiceWaiting = useRef(false);
  const speakRef = useRef<(message: AssistantMessage) => void>(() => {});

  /*
   * Ответ ещё в пути (pending): опрашиваем тред, пока он не придёт. Новый
   * вопрос до ответа не отправляется (аудит 08.12.2026, D4). База держит
   * «ждёт ответа» две минуты — дольше опрос не идёт.
   */
  useEffect(() => {
    if (!state.pending || busy) return;
    let stopped = false;
    const started = Date.now();
    const id = setInterval(async () => {
      if (stopped) return;
      if (Date.now() - started > 130_000) {
        clearInterval(id);
        setState((s) => ({ ...s, pending: false }));
        return;
      }
      try {
        const response = await fetch('/api/driver-assistant', { cache: 'no-store' });
        if (!response.ok || stopped) return;
        const data = (await response.json().catch(() => null)) as AssistantState | null;
        if (!data?.messages || stopped) return;
        setState(data);
        if (!data.pending) {
          const last = data.messages[data.messages.length - 1];
          if (voiceWaiting.current && last?.sender === 'AGENT') speakRef.current(last);
          voiceWaiting.current = false;
        }
      } catch {
        /* Нет связи — следующая попытка через несколько секунд. */
      }
    }, 4000);
    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, [state.pending, busy]);

  /* Ушёл с экрана — чтение вслух замолкает. */
  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' });
  }, [state.messages.length, busy]);

  function speak(message: AssistantMessage) {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speaking === message.id) {
      setSpeaking(null);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(message.body);
    utterance.lang = lang;
    utterance.onend = () => setSpeaking(null);
    utterance.onerror = () => setSpeaking(null);
    setSpeaking(message.id);
    synth.speak(utterance);
  }
  useEffect(() => {
    speakRef.current = speak;
  });

  async function ask(question: string, byVoice: boolean) {
    const q = question.trim();
    if (!q || busy || state.pending) return;
    setError(null);
    setBusy(true);
    setText('');
    seq.current += 1;
    const optimistic: AssistantMessage = { id: `local-${seq.current}`, sender: 'USER', body: q, created_at: '' };
    setState((s) => ({ ...s, messages: [...s.messages, optimistic] }));
    try {
      const response = await fetch('/api/driver-assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: q }),
      });
      const data = (await response.json().catch(() => null)) as (AssistantState & { error?: string }) | null;
      if (response.status === 429 && data?.error === 'limit') {
        setState((s) => ({ ...s, left: 0, messages: s.messages.filter((m) => m.id !== optimistic.id) }));
        setError(a.limit);
        return;
      }
      /*
       * Прежний вопрос ещё ждёт ответа (аудит 08.12.2026, D4): второй вопрос
       * перебил бы пропуск первого, и ответ на первый потерялся бы. База
       * вопрос не записала — возвращаем текст в поле, ждём ответа опросом.
       */
      if (response.status === 409 && data?.error === 'pending') {
        setState((s) => ({ ...s, pending: true, messages: s.messages.filter((m) => m.id !== optimistic.id) }));
        setText(q);
        return;
      }
      if (!response.ok || !data?.messages) throw new Error('failed');
      setState(data);
      const last = data.messages[data.messages.length - 1];
      if (byVoice && last?.sender === 'AGENT') speak(last);
      else if (byVoice && data.pending) voiceWaiting.current = true;
      /* Ответ ещё в пути — «думает» остаётся, опрос ниже его дождётся. */
      if (last?.sender !== 'AGENT' && !data.pending) setError(a.failed);
    } catch {
      setState((s) => ({ ...s, messages: s.messages.filter((m) => m.id !== optimistic.id) }));
      setText(q);
      setError(a.failed);
    } finally {
      setBusy(false);
    }
  }

  function listen() {
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    if (listening) {
      recognition.current?.stop();
      return;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const r = new Ctor();
    r.lang = lang;
    r.interimResults = false;
    r.continuous = false;
    let heard = '';
    r.onresult = (event) => {
      heard = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? '')
        .join(' ')
        .trim();
    };
    r.onerror = () => setError(a.micFailed);
    r.onend = () => {
      setListening(false);
      recognition.current = null;
      if (heard) void ask(heard, true);
    };
    recognition.current = r;
    setError(null);
    setListening(true);
    try {
      r.start();
    } catch {
      setListening(false);
      setError(a.micFailed);
    }
  }

  /* Пока ждём ответа на прежний вопрос, новый не уходит (D4). */
  const disabled = busy || state.pending || !online || state.left <= 0;
  const empty = state.messages.length === 0;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[15px] leading-relaxed text-ink-muted">{a.lede}</p>

      {empty && (
        <div className="flex flex-col gap-2">
          {[a.s1, a.s2, a.s3, a.s4].map((s) => (
            <button
              key={s}
              type="button"
              disabled={disabled}
              onClick={() => void ask(s, false)}
              className="min-h-12 rounded-card border border-line bg-surface px-4 py-3 text-left text-[15px] font-medium active:bg-line/40 disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <ul className="flex flex-col gap-2" aria-live="polite">
        {state.messages.map((m) => (
          <li key={m.id} className={cn('flex', m.sender === 'USER' ? 'justify-end' : 'justify-start')}>
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-4 py-2.5 text-[16px] leading-snug whitespace-pre-line',
                m.sender === 'USER' ? 'rounded-br-md bg-accent text-accent-ink' : 'rounded-bl-md border border-line bg-surface',
              )}
            >
              {m.body}
              {m.sender !== 'USER' && canSpeak && (
                <button type="button" onClick={() => speak(m)} className="mt-1.5 block text-[13px] font-semibold text-accent">
                  {speaking === m.id ? a.stopReading : a.readAloud}
                </button>
              )}
            </div>
          </li>
        ))}
        {(busy || state.pending) && (
          <li className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-2.5 text-[15px] text-ink-muted">
              <span className="inline-block animate-pulse">{a.thinking}</span>
            </div>
          </li>
        )}
      </ul>
      <div ref={bottom} />

      {error && <p className="rounded-control bg-danger/10 px-3 py-2 text-[14px] text-danger">{error}</p>}
      {!online && <p className="rounded-control bg-warn/10 px-3 py-2 text-[14px] text-warn">{a.offline}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(text, false);
        }}
        className="sticky bottom-[calc(env(safe-area-inset-bottom)+5rem)] flex items-end gap-2 rounded-card border border-line bg-surface p-2 shadow-sm"
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void ask(text, false);
            }
          }}
          rows={1}
          maxLength={1000}
          placeholder={listening ? a.listening : a.placeholder}
          aria-label={a.placeholder}
          disabled={disabled}
          className="max-h-32 min-h-12 flex-1 resize-none bg-transparent px-2 py-3 text-[16px] outline-none disabled:opacity-60"
        />
        {canListen && (
          <button
            type="button"
            onClick={listen}
            disabled={disabled}
            aria-label={listening ? a.listening : a.mic}
            className={cn(
              'flex size-12 shrink-0 items-center justify-center rounded-full border border-line disabled:opacity-50',
              listening ? 'animate-pulse bg-danger text-white' : 'bg-surface text-accent',
            )}
          >
            <MicIcon />
          </button>
        )}
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          aria-label={a.send}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink disabled:opacity-40"
        >
          <SendIcon />
        </button>
      </form>

      <p className="px-1 text-[13px] leading-relaxed text-ink-muted">
        {a.left.replace('{n}', String(state.left))} · {a.disclaimer}
      </p>
    </div>
  );
}

function subscribeOnline(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

/* Возможности браузера не меняются, пока экран открыт. */
function subscribeNothing() {
  return () => {};
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
