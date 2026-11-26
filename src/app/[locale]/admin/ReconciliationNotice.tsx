import Link from 'next/link';
import { Card, CardBody } from '@/components/ui';
import { buttonClass } from '@/components/ui/buttonClass';
import { todayInHelsinki } from '@/lib/dates';
import { getI18n, type Locale } from '@/lib/i18n';
import { previousMonth, reminderDue } from '@/lib/reconciliation/summary';
import { createClient } from '@/lib/supabase/server';

/**
 * Полоса на обзоре оператора (26.11.2026): с 5-го числа, пока прошлый
 * месяц не отмечен сверенным, — «Kuukauden täsmäytys odottaa» и кнопка
 * на /admin/reconciliation. После отметки полосы нет. Таблицы ещё нет
 * (миграция не выложена) — полосы нет.
 */
export async function ReconciliationNotice({ locale }: { locale: Locale }) {
  const today = todayInHelsinki();
  if (!reminderDue(today, null)) return null;

  const month = previousMonth(today);
  const supabase = await createClient();
  const { data, error } = await supabase.from('reconciliation_months').select('reconciled_at').eq('month', month).maybeSingle();
  if (error || !reminderDue(today, data?.reconciled_at ?? null)) return null;

  const { t } = await getI18n(locale);
  const r = t.reconciliation;
  const label = `${Number(month.slice(5, 7))}/${month.slice(0, 4)}`;

  return (
    <Card stripe="warn" className="mb-4">
      <CardBody className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[13px] font-semibold">{r.noticeTitle}</p>
          <p className="text-[13px] text-ink-muted">{r.noticeBody.replace('{month}', label)}</p>
        </div>
        <Link href={`/${locale}/admin/reconciliation?month=${month.slice(0, 7)}`} className={buttonClass({ size: 'sm', variant: 'primary' })}>
          {r.noticeOpen}
        </Link>
      </CardBody>
    </Card>
  );
}
