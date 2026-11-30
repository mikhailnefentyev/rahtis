import Link from 'next/link';
import { Badge, Button, Card, CardBody } from '@/components/ui';
import { cn } from '@/lib/cn';
import { COUNTRY_CODES } from '@/lib/country';
import type { I18n } from '@/lib/i18n';
import {
  ACTIVITY_CHANNELS,
  ACTIVITY_KINDS,
  ACTIVITY_OUTCOMES,
  KPI_KEYS,
  type Activity,
  type KpiKey,
  type PartnerWork as Work,
} from '@/lib/partnerProgram/work';
import { deletePartnerActivityAction, savePartnerActivityAction } from '@/lib/partnerProgram/workActions';

const input = 'w-full rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink';

const OUTCOME_TONE: Record<string, 'live' | 'warn' | 'neutral' | 'danger'> = {
  REGISTERED: 'live',
  INTERESTED: 'live',
  THINKING: 'warn',
  PLANNED: 'warn',
  NO_ANSWER: 'neutral',
  NOT_INTERESTED: 'danger',
};

/**
 * Работа партнёра (30.11.2026): выполнение плана этого месяца, прошлые
 * месяцы и журнал переговоров. Партнёру — с формой записи, правкой и
 * удалением; оператору — то же только для чтения (план он ставит
 * отдельной формой на карточке партнёра).
 */
export function PartnerWork({
  i18n,
  work,
  editable,
  editId,
}: {
  i18n: I18n;
  work: Work;
  editable: boolean;
  /** Партнёр правит запись: ?edit=<id>. */
  editId?: string | null;
}) {
  const { t, f, locale } = i18n;
  const w = t.partnerWork;
  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });
  const label: Record<KpiKey, string> = {
    offers: w.kpiOffers,
    meetings: w.kpiMeetings,
    companies: w.kpiCompanies,
    vehicles: w.kpiVehicles,
  };
  const current = work.months[0];
  const previous = work.months.slice(1);
  const editing = editId ? (work.activities.find((a) => a.id === editId) ?? null) : null;
  const monthFormat = new Intl.DateTimeFormat(t.meta.intl, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const monthName = (ym: string) => monthFormat.format(new Date(`${ym}-15T12:00:00Z`));

  return (
    <section id="work" className="flex scroll-mt-24 flex-col gap-4">
      <div>
        <h2 className="text-[15px] font-semibold tracking-tight">{w.title}</h2>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{editable ? w.intro : w.adminIntro}</p>
      </div>

      {current && (
        <div>
          <p className="label-micro mb-2">
            {w.monthTitle} · {monthName(current.month)}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {KPI_KEYS.map((key) => {
              const done = current[key];
              const goal = work.targets[key];
              const share = goal ? Math.min(done / goal, 1) : 0;
              const met = goal !== null && done >= goal;
              return (
                <Card key={key}>
                  <CardBody className="flex flex-col gap-2">
                    <span className="text-[12px] text-ink-muted">{label[key]}</span>
                    <span className="text-2xl font-semibold tabular-nums">
                      {done}
                      <span className="text-[14px] font-normal text-ink-muted"> / {goal ?? w.noTarget}</span>
                    </span>
                    {goal !== null && (
                      <span className="h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
                        <span
                          className={cn('block h-full rounded-full', met ? 'bg-ok' : 'bg-accent')}
                          style={{ width: `${Math.round(share * 100)}%` }}
                        />
                      </span>
                    )}
                  </CardBody>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {previous.length > 0 && (
        <details className="rounded-card border border-line bg-surface px-4 py-3">
          <summary className="cursor-pointer text-[13px] font-semibold">{w.historyTitle}</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-ink-muted">
                  <th className="py-1 pr-4 font-medium">{w.colMonth}</th>
                  {KPI_KEYS.map((key) => (
                    <th key={key} className="py-1 pr-4 text-right font-medium">
                      {label[key]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previous.map((row) => (
                  <tr key={row.month} className="border-t border-line">
                    <td className="py-1.5 pr-4">{monthName(row.month)}</td>
                    {KPI_KEYS.map((key) => {
                      const goal = work.targets[key];
                      return (
                        <td
                          key={key}
                          className={cn('py-1.5 pr-4 text-right tabular-nums', goal !== null && row[key] < goal && 'text-danger')}
                        >
                          {row[key]}
                          {goal !== null && <span className="text-ink-dim"> / {goal}</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}

      {editable && <ActivityForm i18n={i18n} editing={editing} region={region} key={editing?.id ?? 'new'} />}

      <div>
        <p className="label-micro mb-2">
          {w.logTitle} · {work.activities.length}
        </p>
        {work.activities.length === 0 ? (
          <p className="rounded-card border border-dashed border-line px-4 py-4 text-[13px] text-ink-muted">
            {editable ? w.empty : w.adminEmpty}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {work.activities.map((a) => (
              <li key={a.id} className="rounded-card border border-line bg-surface px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold">
                      {a.prospect_name}
                      {a.prospect_country && (
                        <span className="font-normal text-ink-muted"> · {region.of(a.prospect_country) ?? a.prospect_country}</span>
                      )}
                      {a.fleet_size !== null && (
                        <span className="font-normal text-ink-muted">
                          {' '}
                          · {a.fleet_size} {w.fieldFleet.replace(/\s*\(.*\)$/, '').toLowerCase()}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      {f.date(`${a.happened_on}T12:00:00Z`)} · {w.kind[a.kind as keyof typeof w.kind] ?? a.kind} ·{' '}
                      {w.channel[a.channel as keyof typeof w.channel] ?? a.channel}
                      {a.contact_person && <> · {a.contact_person}</>}
                    </p>
                  </div>
                  <Badge tone={OUTCOME_TONE[a.outcome] ?? 'neutral'}>{w.outcome[a.outcome as keyof typeof w.outcome] ?? a.outcome}</Badge>
                </div>
                {a.notes && <p className="mt-2 text-[13px] leading-relaxed whitespace-pre-wrap">{a.notes}</p>}
                {(a.next_step || a.next_step_on) && (
                  <p className="mt-1.5 text-[13px]">
                    <span className="font-semibold">{w.fieldNext}:</span> {a.next_step ?? ''}
                    {a.next_step_on && <span className="text-ink-muted"> · {f.date(`${a.next_step_on}T12:00:00Z`)}</span>}
                  </p>
                )}
                {editable && (
                  <div className="mt-2 flex gap-3">
                    <Link href={`/${locale}/partner?edit=${a.id}#work`} className="text-[13px] font-semibold text-accent hover:underline">
                      {w.edit}
                    </Link>
                    <form action={deletePartnerActivityAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="activity_id" value={a.id} />
                      <button type="submit" className="text-[13px] font-semibold text-danger hover:underline">
                        {w.delete}
                      </button>
                    </form>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Новая запись журнала или правка своей (?edit=<id>). */
function ActivityForm({
  i18n: { t: tt, locale },
  editing: row,
  region,
}: {
  i18n: I18n;
  editing: Activity | null;
  region: Intl.DisplayNames;
}) {
  const ww = tt.partnerWork;
  const today = new Date().toISOString().slice(0, 10);
  const countries = [...COUNTRY_CODES].sort((a, b) => (region.of(a) ?? a).localeCompare(region.of(b) ?? b, tt.meta.intl));
  const field = (text: string, control: React.ReactNode, hint?: string, wide?: boolean) => (
    <label className={cn('flex flex-col gap-1 text-[13px]', wide && 'sm:col-span-2 lg:col-span-3')}>
      <span className="label-micro">{text}</span>
      {control}
      {hint && <span className="text-xs text-ink-faint">{hint}</span>}
    </label>
  );
  return (
    <Card>
      <CardBody>
        <h3 className="mb-3 text-[14px] font-semibold">{row ? ww.editTitle : ww.addTitle}</h3>
        <form action={savePartnerActivityAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input type="hidden" name="locale" value={locale} />
          {row && <input type="hidden" name="activity_id" value={row.id} />}
          {field(
            ww.fieldKind,
            <select name="kind" defaultValue={row?.kind ?? 'OFFER'} className={input}>
              {ACTIVITY_KINDS.map((k) => (
                <option key={k} value={k}>
                  {ww.kind[k]}
                </option>
              ))}
            </select>,
          )}
          {field(ww.fieldDate, <input type="date" name="happened_on" required defaultValue={row?.happened_on ?? today} className={input} />)}
          {field(
            ww.fieldOutcome,
            <select name="outcome" defaultValue={row?.outcome ?? 'INTERESTED'} className={input}>
              {ACTIVITY_OUTCOMES.map((k) => (
                <option key={k} value={k}>
                  {ww.outcome[k]}
                </option>
              ))}
            </select>,
          )}
          {field(ww.fieldProspect, <input name="prospect_name" required minLength={2} maxLength={200} defaultValue={row?.prospect_name ?? ''} className={input} />)}
          {field(
            ww.fieldCountry,
            <select name="prospect_country" defaultValue={row?.prospect_country ?? ''} className={input}>
              <option value="">—</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {region.of(c) ?? c}
                </option>
              ))}
            </select>,
          )}
          {field(ww.fieldFleet, <input name="fleet_size" inputMode="numeric" pattern="[0-9]*" maxLength={6} defaultValue={row?.fleet_size ?? ''} className={input} />)}
          {field(
            ww.fieldChannel,
            <select name="channel" defaultValue={row?.channel ?? 'IN_PERSON'} className={input}>
              {ACTIVITY_CHANNELS.map((k) => (
                <option key={k} value={k}>
                  {ww.channel[k]}
                </option>
              ))}
            </select>,
          )}
          {field(ww.fieldContact, <input name="contact_person" maxLength={200} defaultValue={row?.contact_person ?? ''} className={input} />, ww.fieldContactHint, false)}
          {field(ww.fieldNextOn, <input type="date" name="next_step_on" defaultValue={row?.next_step_on ?? ''} className={input} />)}
          {field(ww.fieldNext, <input name="next_step" maxLength={500} defaultValue={row?.next_step ?? ''} className={input} />, undefined, true)}
          {field(ww.fieldNotes, <textarea name="notes" maxLength={3000} rows={3} defaultValue={row?.notes ?? ''} className={input} />, undefined, true)}
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
            <Button type="submit" variant="primary" size="sm">
              {ww.save}
            </Button>
            {row && (
              <Link href={`/${locale}/partner#work`} className="text-[13px] font-semibold text-ink-muted hover:underline">
                {ww.cancel}
              </Link>
            )}
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
