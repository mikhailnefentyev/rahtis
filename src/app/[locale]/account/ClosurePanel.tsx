import { Button, Card, CardBody } from '@/components/ui';
import { cancelClosureAction, requestClosureAction } from '@/lib/companies/closureActions';
import { todayInHelsinki } from '@/lib/dates';
import { getI18n, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

const input = 'rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink';

/**
 * «Lopeta palvelun käyttö» в настройках компании (26.11.2026): видимая
 * кнопка пожелания закончить пользование, условия коротко рядом
 * (месячный сбор — по последний месяц, год вперёд не возвращается).
 * Отправленное пожелание видно с датой и кнопкой «Peru pyyntö». Нет
 * таблицы (миграция не выложена) — блока нет.
 */
export async function ClosurePanel({ locale, canManage, notice }: { locale: Locale; canManage: boolean; notice?: string }) {
  const [{ t, f }, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const k = t.closure;
  const { data, error } = await supabase
    .from('company_closure_requests')
    .select('id, last_day, requested_at')
    .eq('status', 'OPEN')
    .order('requested_at', { ascending: false })
    .limit(1);
  if (error) return null;
  const open = data?.[0] ?? null;

  return (
    <Card id="closure" className="scroll-mt-24">
      <CardBody className="flex flex-col gap-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight">{k.title}</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">{k.hint}</p>
        </div>

        {notice === 'failed' && <p className="text-[13px] text-danger">{k.failed}</p>}

        {open ? (
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-semibold">
              {k.sent.replace('{date}', f.date(open.requested_at))}
              {open.last_day ? ` ${k.sentLastDay.replace('{date}', f.date(`${open.last_day}T12:00:00Z`))}` : ''}
            </p>
            {canManage && (
              <form action={cancelClosureAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={open.id} />
                <Button type="submit" size="sm" variant="ghost">
                  {k.cancel}
                </Button>
              </form>
            )}
          </div>
        ) : canManage ? (
          <form action={requestClosureAction} className="flex flex-col gap-3">
            <input type="hidden" name="locale" value={locale} />
            <label className="flex flex-col gap-1 text-[13px]">
              <span className="label-micro">{k.lastDay}</span>
              <input type="date" name="last_day" min={todayInHelsinki()} className={`${input} w-56 max-w-full`} />
            </label>
            <label className="flex flex-col gap-1 text-[13px]">
              <span className="label-micro">{k.reason}</span>
              <textarea name="reason" maxLength={2000} rows={2} className={input} />
            </label>
            <label className="flex items-start gap-2 text-[13px]">
              <input type="checkbox" name="confirm" value="yes" required className="mt-0.5" />
              <span>{k.confirm}</span>
            </label>
            <div>
              <Button type="submit" size="sm" variant="danger">
                {k.button}
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-[13px] text-ink-muted">{k.ownerOnly}</p>
        )}
      </CardBody>
    </Card>
  );
}
