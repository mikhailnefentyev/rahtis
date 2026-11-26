'use client';

import { useActionState } from 'react';
import { Button, Textarea } from '@/components/ui';
import { setIntegrationStatusAction, type IntegrationFormState } from '@/lib/accounting/integrationActions';
import { INTEGRATION_STATUSES, type IntegrationStatus } from '@/lib/accounting/programs';
import { useI18n } from '@/lib/i18n/provider';

const INITIAL: IntegrationFormState = { error: null, done: false };

/**
 * Ответ оператора на заявку: заметка для компании и кнопка на каждый
 * статус. Текущий статус — нажатой кнопкой: повторное нажатие только
 * сохраняет ответ, без нового уведомления компании.
 */
export function IntegrationStatusForm({ id, status, note }: { id: string; status: IntegrationStatus; note: string | null }) {
  const { t, locale } = useI18n();
  const a = t.accounting;
  const [state, action, pending] = useActionState(setIntegrationStatusAction, INITIAL);

  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={id} />
      <label className="text-xs font-medium text-ink-muted" htmlFor={`note-${id}`}>
        {a.adminNote}
      </label>
      <Textarea id={`note-${id}`} name="note" rows={2} maxLength={2000} defaultValue={note ?? ''} />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-muted">{a.adminSetStatus}:</span>
        {INTEGRATION_STATUSES.map((s) => (
          <Button
            key={s}
            type="submit"
            name="status"
            value={s}
            size="sm"
            variant={s === status ? 'primary' : s === 'DECLINED' ? 'danger' : 'default'}
            disabled={pending}
          >
            {s === status ? `${a.adminSave} · ${a.statuses[s]}` : a.statuses[s]}
          </Button>
        ))}
      </div>
      {state.error && (
        <p role="alert" className="text-xs text-danger">
          {state.error}
        </p>
      )}
      {state.done && !state.error && (
        <p role="status" className="text-xs text-ok">
          {a.adminSaved}
        </p>
      )}
    </form>
  );
}
