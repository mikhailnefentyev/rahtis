'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui';
import { useI18n } from '@/lib/i18n/provider';
import { inviteWaitlistEntryAction, removeWaitlistEntryAction, setWaitlistStatusAction, type WaitlistAdminState } from '@/lib/waitlist/actions';
import { WAITLIST_STATUSES, type WaitlistStatus } from '@/lib/waitlist/form';

const INITIAL: WaitlistAdminState = { error: null, done: false };

/**
 * Кнопки строки листа ожидания: статус — кнопкой на каждый (текущий
 * нажат), «Poista» — стирание по GDPR в два шага, без возврата.
 * «Kutsu» — когда страна записи открыта: письмо и личная ссылка в заявку.
 */
export function WaitlistRowActions({ id, status, canInvite, invited }: { id: string; status: WaitlistStatus; canInvite: boolean; invited: boolean }) {
  const { t, locale } = useI18n();
  const w = t.waitlist;
  const [statusState, statusAction, statusPending] = useActionState(setWaitlistStatusAction, INITIAL);
  const [removeState, removeAction, removePending] = useActionState(removeWaitlistEntryAction, INITIAL);
  const [inviteState, inviteAction, invitePending] = useActionState(inviteWaitlistEntryAction, INITIAL);
  const [confirming, setConfirming] = useState(false);
  const error = inviteState.error ?? statusState.error ?? removeState.error;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <form action={statusAction} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={id} />
          <span className="text-xs text-ink-muted">{w.adminSetStatus}:</span>
          {WAITLIST_STATUSES.map((s) => (
            <Button
              key={s}
              type="submit"
              name="status"
              value={s}
              size="sm"
              variant={s === status ? 'primary' : 'default'}
              aria-pressed={s === status}
              disabled={statusPending || removePending}
            >
              {w.statuses[s]}
            </Button>
          ))}
        </form>

        {canInvite && (
          <form action={inviteAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={id} />
            <Button type="submit" size="sm" variant={invited ? 'default' : 'primary'} disabled={invitePending || statusPending || removePending}>
              {invited ? w.adminInviteAgain : w.adminInvite}
            </Button>
          </form>
        )}

        <form action={removeAction} className="ml-auto flex items-center gap-2">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={id} />
          {confirming ? (
            <>
              <Button type="submit" size="sm" variant="danger" disabled={removePending}>
                {w.adminRemoveConfirm}
              </Button>
              <Button type="button" size="sm" variant="default" onClick={() => setConfirming(false)} disabled={removePending}>
                {w.adminCancel}
              </Button>
            </>
          ) : (
            <Button type="button" size="sm" variant="danger" onClick={() => setConfirming(true)}>
              {w.adminRemove}
            </Button>
          )}
        </form>
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      {inviteState.done && !error && (
        <p role="status" className="text-xs text-ok">
          {w.adminInviteSent}
        </p>
      )}
      {statusState.done && !error && (
        <p role="status" className="text-xs text-ok">
          {w.adminSaved}
        </p>
      )}
    </div>
  );
}
