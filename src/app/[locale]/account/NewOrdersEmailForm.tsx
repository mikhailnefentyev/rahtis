'use client';

import { useActionState, useState } from 'react';
import { Button, Card, CardBody } from '@/components/ui';
import { saveNewOrdersEmailAction, type NewOrdersEmailState } from '@/lib/companies/newOrdersEmailActions';
import { useI18n } from '@/lib/i18n/provider';

const initial: NewOrdersEmailState = { error: null, saved: false };

/**
 * Новые заказы стола письмом (решение владельца 25.11.2026): сводка не
 * чаще раза в час, по умолчанию включена. Уведомление в кабинете
 * приходит всегда — выключается только почта. Менять может и диспетчер.
 */
export function NewOrdersEmailForm({ enabled }: { enabled: boolean }) {
  const { t, locale } = useI18n();
  const a = t.account;
  const [state, action, pending] = useActionState(saveNewOrdersEmailAction, initial);
  const [checked, setChecked] = useState(enabled);

  return (
    <Card>
      <CardBody>
        <h2 className="text-[15px] font-semibold tracking-tight">{a.newOrdersTitle}</h2>
        <p className="mt-1 mb-4 max-w-xl text-[13px] leading-relaxed text-ink-muted">{a.newOrdersHint}</p>
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="locale" value={locale} />
          <label className="flex cursor-pointer items-start gap-2 text-[13px]">
            <input
              type="checkbox"
              name="notify_new_orders_email"
              value="1"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              disabled={pending}
              className="mt-0.5 size-4 accent-[var(--color-accent)]"
            />
            <span>{a.newOrdersLabel}</span>
          </label>
          <Button type="submit" variant="primary" size="sm" disabled={pending} className="self-start">
            {t.forwarder.roleSave}
          </Button>
          {state.error && <p className="text-[13px] text-danger">{state.error}</p>}
          {state.saved && !pending && <p className="text-[13px] text-ok">{t.forwarder.roleSaved}</p>}
        </form>
      </CardBody>
    </Card>
  );
}
