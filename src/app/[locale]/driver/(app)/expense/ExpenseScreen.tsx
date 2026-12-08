'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { COUNTRY_CODES } from '@/lib/country';
import { blobFits } from '@/lib/driverApp/outboxPolicy';
import { parseDriverNumber } from '@/lib/driverApp/number';
import { compressPhoto } from '@/lib/driverApp/photo';
import { useI18n } from '@/lib/i18n/provider';
import { CURRENCIES, type Currency } from '@/lib/money/currency';
import { useOutbox } from '../../OutboxProvider';

export const EXPENSE_CATEGORIES = ['PARKING', 'TOLLS', 'FERRY', 'WASH', 'FINE', 'OTHER'] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type ExpenseState = {
  company_id: string;
  currency: string;
  vehicle: { id: string; plate: string } | null;
  entries: {
    id: string;
    spent_at: string;
    category: ExpenseCategory;
    amount_cents: number;
    vat_cents: number | null;
    currency: string;
    country: string | null;
    vendor: string | null;
    paid_by: 'COMPANY' | 'DRIVER';
    reimbursed_at: string | null;
    has_receipt: boolean;
  }[];
};

const BUTTON = 'h-14 w-full rounded-control px-4 text-[16px] font-semibold disabled:opacity-50';
const INPUT = 'h-12 w-full rounded-control border border-line bg-surface px-3 text-[16px]';

/* «1.234,56», «5.000», «12,5» — общий разбор полей водителя (аудит 08.12.2026, D6). */
const number = (value: string) => parseDriverNumber(value);

/** Сегодня по часам телефона — в формате поля даты. */
function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Расход водителя: стоянка, платная дорога, паром, мойка, штраф.
 *
 * Вид — крупными кнопками, а не списком: у шлагбаума стоянки водитель
 * выбирает одним касанием. Сумма — с НДС, как на чеке; НДС — по желанию,
 * он нужен перевозчику для возврата НДС за границей. «Платил сам» —
 * перевозчик увидит расход к возмещению.
 *
 * Без связи расход ложится в очередь телефона, как заправка.
 */
export function ExpenseScreen({ state }: { state: ExpenseState }) {
  const { t, f } = useI18n();
  const d = t.driverApp.expense;
  const { pending, enqueue } = useOutbox();

  const [category, setCategory] = useState<ExpenseCategory | null>(null);
  const [amount, setAmount] = useState('');
  const [vat, setVat] = useState('');
  const [currency, setCurrency] = useState<Currency>(f.currency);
  const [date, setDate] = useState(today);
  const [country, setCountry] = useState('');
  const [vendor, setVendor] = useState('');
  const [note, setNote] = useState('');
  const [paidBy, setPaidBy] = useState<'COMPANY' | 'DRIVER'>('COMPANY');
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const camera = useRef<HTMLInputElement>(null);

  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  /* Названия стран — на языке приложения, по алфавиту этого языка. */
  const countries = useMemo(() => {
    const names = new Intl.DisplayNames([t.meta.intl, 'en'], { type: 'region' });
    return [...COUNTRY_CODES]
      .map((code) => ({ code, name: names.of(code) ?? code }))
      .sort((a, b) => a.name.localeCompare(b.name, t.meta.intl));
  }, [t.meta.intl]);

  const queued = pending.filter((event) => event.kind === 'EXPENSE');

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    const blob = await compressPhoto(file);
    if (!blobFits(blob.size)) {
      setPhoto(null);
      setError(t.driverApp.failed);
      return;
    }
    setError(null);
    setPhoto(blob);
  }

  async function save() {
    setError(null);
    const sum = number(amount);
    const tax = vat.trim() ? number(vat) : null;
    if (!category || sum == null || sum <= 0 || (tax != null && (tax < 0 || tax > sum))) {
      setError(d.required);
      return;
    }

    setBusy(true);
    try {
      const kept = await enqueue(
        'EXPENSE',
        {
          data: JSON.stringify({
            category,
            amount: Math.round(sum * 100) / 100,
            vat: tax != null ? Math.round(tax * 100) / 100 : null,
            currency,
            date,
            country: country || null,
            vendor: vendor.trim() || null,
            note: note.trim() || null,
            paid_by: paidBy,
          }),
        },
        photo ?? undefined,
      );
      if (!kept) return;
      setCategory(null);
      setAmount('');
      setVat('');
      setVendor('');
      setNote('');
      setPhoto(null);
      setDate(today());
      setSaved(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="text-[15px] text-ink-muted">{d.lede}</p>

      <section className="flex flex-col gap-4 rounded-card border border-line bg-surface px-4 py-4">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={d.colCategory}>
          {EXPENSE_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={category === c}
              onClick={() => {
                setCategory(c);
                setSaved(false);
              }}
              className={cn(
                'min-h-14 rounded-control border px-2 text-[15px] font-semibold',
                category === c ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong bg-surface',
              )}
            >
              {d.category[c]}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1 text-[13px]">
          <label htmlFor="expense-amount">{d.amount}</label>
          <div className="flex gap-1.5">
            <input
              id="expense-amount"
              className={cn(INPUT, 'min-w-0 font-mono')}
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setSaved(false);
              }}
            />
            <select
              className={cn(INPUT, 'w-[5.5rem] shrink-0 px-2 font-mono')}
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              aria-label={d.amount}
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-[13px]">
            {d.vat}
            <input className={cn(INPUT, 'font-mono')} inputMode="decimal" value={vat} onChange={(e) => setVat(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-[13px]">
            {d.date}
            <input className={INPUT} type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-[13px]">
          {d.country}
          <select className={INPUT} value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">—</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-[13px]">
          {d.vendor}
          <input className={INPUT} value={vendor} onChange={(e) => setVendor(e.target.value)} maxLength={120} />
        </label>

        <label className="flex flex-col gap-1 text-[13px]">
          {d.note}
          <input className={INPUT} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
        </label>

        <fieldset className="flex flex-col gap-1 text-[13px]">
          <legend className="mb-1">{d.paidBy}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['COMPANY', 'DRIVER'] as const).map((who) => (
              <button
                key={who}
                type="button"
                aria-pressed={paidBy === who}
                onClick={() => setPaidBy(who)}
                className={cn(
                  'min-h-12 rounded-control border px-2 text-[15px] font-semibold',
                  paidBy === who ? 'border-accent bg-accent/10 text-accent' : 'border-line bg-surface',
                )}
              >
                {who === 'COMPANY' ? d.paidCompany : d.paidDriver}
              </button>
            ))}
          </div>
        </fieldset>

        <input
          ref={camera}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            void onPhoto(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <div className="flex items-center gap-3">
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element -- снимок с телефона, ещё не на сервере
            <img src={preview} alt="" className="size-14 shrink-0 rounded-control border border-line object-cover" />
          )}
          <button
            type="button"
            className="h-12 flex-1 rounded-control border-[1.5px] border-line-strong bg-surface px-4 text-[15px] font-semibold"
            onClick={() => camera.current?.click()}
          >
            {photo ? d.receiptRetake : d.receipt}
          </button>
        </div>

        {error && <p className="text-[14px] text-danger">{error}</p>}
        <button type="button" className={cn(BUTTON, 'bg-accent text-accent-ink')} disabled={busy} onClick={save}>
          {d.save}
        </button>
        {saved && <p className="text-[14px] text-ok">{d.saved}</p>}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-[17px] font-semibold">{d.recent}</h2>
        {queued.length === 0 && state.entries.length === 0 && <p className="text-[15px] text-ink-muted">{d.none}</p>}
        <ul className="flex flex-col gap-2">
          {queued.map((event) => {
            let data: { category?: ExpenseCategory; amount?: number; currency?: string } = {};
            try {
              data = JSON.parse(event.fields.data);
            } catch {}
            return (
              <li key={event.id} className="rounded-card border border-dashed border-line bg-surface px-4 py-3 text-[15px]">
                <p className="font-semibold">
                  {data.category ? d.category[data.category] : ''}
                  {data.amount != null && (
                    <span className="font-normal text-ink-muted"> · {f.money(Math.round(data.amount * 100), data.currency ?? null)}</span>
                  )}
                </p>
                <p className="text-[13px] text-ink-muted">
                  {f.dateTime(event.pressedAt)} · {d.queued}
                </p>
              </li>
            );
          })}
          {state.entries.map((entry) => (
            <li key={entry.id} className="rounded-card border border-line bg-surface px-4 py-3 text-[15px]">
              <p className="flex items-baseline justify-between gap-2 font-semibold">
                <span>{d.category[entry.category] ?? entry.category}</span>
                <span className="font-mono">{f.money(entry.amount_cents, entry.currency)}</span>
              </p>
              <p className="text-[13px] text-ink-muted">
                {f.date(entry.spent_at)}
                {entry.vendor ? ` · ${entry.vendor}` : ''}
                {entry.country ? ` · ${entry.country}` : ''}
                {entry.has_receipt && (
                  <>
                    {' · '}
                    <a
                      href={`/api/expenses/receipt/${entry.id}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={d.receipt}
                      className="inline-flex align-middle text-accent"
                    >
                      <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3v-17ZM9 8h6M9 11.5h6M9 15h3" />
                      </svg>
                    </a>
                  </>
                )}
              </p>
              {entry.paid_by === 'DRIVER' && (
                <p className={cn('mt-1 text-[13px] font-semibold', entry.reimbursed_at ? 'text-ok' : 'text-warn')}>
                  {entry.reimbursed_at ? `${d.reimbursed} ${f.date(entry.reimbursed_at)}` : d.toReimburse}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
