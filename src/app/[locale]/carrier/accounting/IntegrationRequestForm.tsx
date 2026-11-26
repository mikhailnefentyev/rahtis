'use client';

import { useActionState, useState } from 'react';
import { Button, Field, Input, Select, Textarea } from '@/components/ui';
import { requestIntegrationAction, type IntegrationFormState } from '@/lib/accounting/integrationActions';
import { INTEGRATION_SCOPES, OTHER_PROGRAM, type AccountingProgram } from '@/lib/accounting/programs';
import { useI18n } from '@/lib/i18n/provider';

const INITIAL: IntegrationFormState = { error: null, done: false };

/**
 * Заявка на интеграцию с бухгалтерской программой (26.11.2026). Программа —
 * списком по странам (своя страна первой) или «Muu ohjelma» со своим
 * названием; контакт заполнен из профиля. После отправки форма очищается,
 * а заявка появляется в списке ниже со статусом.
 */
export function IntegrationRequestForm({
  groups,
  defaultName,
  defaultEmail,
}: {
  groups: { label: string; programs: AccountingProgram[] }[];
  defaultName: string;
  defaultEmail: string;
}) {
  const { t, locale } = useI18n();
  const a = t.accounting;
  const [state, action, pending] = useActionState(requestIntegrationAction, INITIAL);
  const [program, setProgram] = useState('');

  return (
    <form action={action} className="flex flex-col gap-4" key={state.done ? 'sent' : 'form'}>
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={a.program} required>
          {(p) => (
            <Select {...p} name="program" required value={program} onChange={(e) => setProgram(e.target.value)}>
            <option value="" disabled>
              {a.programPick}
            </option>
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.programs.map((prog) => (
                  <option key={prog.code} value={prog.code}>
                    {prog.name}
                  </option>
                ))}
              </optgroup>
            ))}
            <option value={OTHER_PROGRAM}>{a.programOther}</option>
          </Select>
          )}
        </Field>
        {program === OTHER_PROGRAM && (
          <Field label={a.otherName} required>
            {(p) => (
              <Input {...p} name="program_other" required minLength={2} maxLength={100} />
            )}
          </Field>
        )}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-[13px] font-medium">{a.scopesLabel}</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {INTEGRATION_SCOPES.map((s) => (
            <label key={s} className="flex items-center gap-2 text-[13px]">
              <input type="checkbox" name="scopes" value={s} defaultChecked={s === 'SALES_INVOICES'} className="h-4 w-4 accent-[var(--color-accent)]" />
              {a.scopes[s]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={a.contactName} required>
          {(p) => (
            <Input {...p} name="contact_name" required minLength={2} maxLength={120} defaultValue={defaultName} autoComplete="name" />
          )}
        </Field>
        <Field label={a.contactEmail} required>
          {(p) => (
            <Input {...p} name="contact_email" type="email" required maxLength={254} defaultValue={defaultEmail} autoComplete="email" />
          )}
        </Field>
      </div>

      <Field label={a.comment} hint={a.commentHint}>
        {(p) => (
          <Textarea {...p} name="comment" rows={3} maxLength={2000} />
        )}
      </Field>

      {state.error && (
        <p role="alert" className="text-[13px] text-danger">
          {state.error}
        </p>
      )}
      {state.done && (
        <p role="status" className="text-[13px] text-ok">
          {a.sent}
        </p>
      )}

      <div>
        <Button type="submit" variant="primary" disabled={pending}>
          {a.submit}
        </Button>
      </div>
    </form>
  );
}
