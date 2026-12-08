'use client';

import { useActionState, useEffect, useState } from 'react';
import { Button, Field, Input, InputMono, Textarea } from '@/components/ui';
import { ChangeRequests, PricingNote, type OrderChangesData } from '@/components/domain/OrderChanges';
import { editOrderDetailsAction, type EditDetailsState } from '@/lib/orders/editActions';
import { editableDetailFields, type EditStage } from '@/lib/orders/orderEdit';
import { useKeepOnError } from '@/lib/forms/keepOnError';
import { useI18n } from '@/lib/i18n/provider';
import type { OrderStop, ShipperOrder } from '@/types/db';
import { AmendPanel } from './AmendPanel';

/**
 * Раздел «Muokkaa kuljetusta» в раскрытой карточке (25.11.2026).
 *
 * Заказчик не нашёл, как исправить заказ: правка маршрута называлась
 * «Reitin muutos» и стояла без вступления под откликами и картой, а у
 * черновика её не было вовсе. Теперь у раздела понятное имя, якорь
 * (order-edit-{id}) — на него ведёт кнопка «Muokkaa» в строке списка и в
 * шапке карточки, — и две строки о том, что можно поменять сейчас и кто
 * это увидит. Стадия — lib/orders/orderEdit (orderEditStage).
 */
export function EditSection({
  order,
  stops,
  stage,
  changes,
  openSignal = 0,
  className,
}: {
  order: ShipperOrder;
  stops: OrderStop[];
  stage: EditStage;
  changes?: OrderChangesData;
  /** Растёт при каждом нажатии «Muokkaa»: раскрыть форму полей заказа. */
  openSignal?: number;
  className?: string;
}) {
  const { t } = useI18n();
  const e = t.orderEdit;
  const [open, setOpen] = useState(openSignal > 0 && stage === 'details');
  /*
   * Новое нажатие «Muokkaa» раскрывает форму и у уже открытой карточки.
   * Состояние подстраивается при рендере, а не в эффекте (правило React).
   */
  const [seen, setSeen] = useState(openSignal);
  if (seen !== openSignal) {
    setSeen(openSignal);
    if (openSignal > 0 && stage === 'details') setOpen(true);
  }

  const hint =
    stage === 'details'
      ? order.status === 'DRAFT'
        ? e.hintDraft
        : e.hintOpen
      : stage === 'offers'
        ? e.hintOffers
        : e.hintAssigned;

  return (
    <section
      id={`order-edit-${order.id}`}
      tabIndex={-1}
      aria-labelledby={`order-edit-title-${order.id}`}
      className={`scroll-mt-24 rounded-control border border-accent-line bg-accent-wash/40 p-3 outline-none focus-visible:ring-2 focus-visible:ring-accent ${className ?? ''}`}
    >
      <h4 id={`order-edit-title-${order.id}`} className="text-[14px] font-semibold tracking-tight">
        {e.title}
      </h4>
      <p className="mt-1 text-[13px] text-ink-muted">{hint}</p>
      {/* Под откликами маршрут не переносится (прогон 08.12.2026, O2): сказано до попытки. */}
      {stage === 'offers' && <p className="mt-1 text-[13px] text-ink-muted">{e.hintOffersRoute}</p>}

      {stage === 'details' && (
        <div className="mt-3">
          {open ? (
            <DetailsForm order={order} onDone={() => setOpen(false)} />
          ) : (
            <Button size="sm" variant="primary" onClick={() => setOpen(true)}>
              {e.detailsOpen}
            </Button>
          )}
        </div>
      )}

      <ChangeRequests requests={changes?.requests ?? []} className="mt-4" />
      {stops.some((s) => s.completed_at === null) && (
        <>
          {stage === 'details' && <p className="mt-4 text-xs text-ink-dim">{e.stopsNote}</p>}
          <AmendPanel
            orderId={order.id}
            stops={stops}
            haulKind={order.haul_kind}
            pricingMode={order.pricing_mode === 'PER_KM' ? 'PER_KM' : 'FIXED'}
            className={stage === 'details' ? 'mt-2' : 'mt-4'}
          />
        </>
      )}
      {/* Цена после назначения — предложением; до него — формой выше. */}
      <PricingNote
        orderId={order.id}
        pricing={changes?.pricing}
        canPropose={order.status === 'AWAIT_DRIVER' || order.status === 'IN_PROGRESS'}
        className="mt-3"
      />
    </section>
  );
}

const initial: EditDetailsState = { error: null, saved: false };

/**
 * Поля самого заказа: свой номер, единица или метры, цена, примечание.
 *
 * Не вся форма публикации: маршрут у опубликованного заказа меняется по
 * точкам (журнал, пересчёт линии), а способ отправки и валюта — решения
 * публикации. Поля и подписи — те же, что в OrderForm.
 */
function DetailsForm({ order, onDone }: { order: ShipperOrder; onDone: () => void }) {
  const { t, f, locale } = useI18n();
  const e = t.orderEdit;
  const fields = editableDetailFields(order);
  const container = order.haul_kind === 'CONTAINER';
  const [state, formAction, pending] = useActionState(editOrderDetailsAction, initial);
  const keepFormAction = useKeepOnError(state);

  /* Записано — форма закрывается, карточку перерисует сервер. */
  useEffect(() => {
    if (state.saved) onDone();
  }, [state.saved, onDone]);

  const money = (cents: number | null | undefined) => (cents ? String(cents / 100).replace('.', ',') : '');

  return (
    <form {...keepFormAction} action={formAction} className="rounded-control border border-line bg-surface p-3">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="order_id" value={order.id} />
      <input type="hidden" name="unit_kind" value={order.haul_kind} />

      <p className="label-micro mb-3">{e.detailsTitle}</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t.orderForm.shipperRef} hint={t.orderForm.shipperRefHint}>
          {(p) => <InputMono {...p} name="shipper_ref" defaultValue={order.shipper_ref ?? ''} maxLength={64} />}
        </Field>

        {fields.unit && (
          <Field
            label={container ? t.orderForm.containerNumber : t.orderForm.trailerPlate}
            hint={container ? t.orderForm.containerNumberHint : t.orderForm.trailerPlateHint}
            required={order.status !== 'DRAFT'}
          >
            {(p) => (
              <InputMono
                {...p}
                name="trailer_plate"
                defaultValue={order.trailer_plate ?? ''}
                required={order.status !== 'DRAFT'}
                style={{ textTransform: 'uppercase' }}
              />
            )}
          </Field>
        )}
        {fields.unit && (
          <Field label={container ? t.orderForm.containerType : t.orderForm.trailer}>
            {(p) => (
              <Input
                {...p}
                name="trailer"
                defaultValue={order.trailer ?? ''}
                placeholder={container ? t.orderForm.containerTypePlaceholder : t.orderForm.trailerPlaceholder}
              />
            )}
          </Field>
        )}

        {fields.ldm && (
          <Field label={t.orderForm.ldm} hint={t.orderForm.ldmHint} required>
            {(p) => (
              <InputMono {...p} name="ldm" required inputMode="decimal" defaultValue={order.ldm ? String(order.ldm).replace('.', ',') : ''} />
            )}
          </Field>
        )}

        {fields.price === 'FIXED' && (
          <Field label={f.label(t.orderForm.rate, order.currency)} hint={t.money.addVat} required>
            {(p) => <InputMono {...p} name="rate" required inputMode="decimal" defaultValue={money(order.rate_cents)} />}
          </Field>
        )}
        {fields.price === 'PER_KM' && (
          <Field label={f.label(t.trustWins.ratePerKm, order.currency)} hint={t.trustWins.pricingPerKmNote} required>
            {(p) => (
              <InputMono {...p} name="rate_per_km" required inputMode="decimal" defaultValue={money(order.rate_per_km_cents)} />
            )}
          </Field>
        )}

        <Field label={t.order.comment} className="sm:col-span-2">
          {(p) => (
            <Textarea
              {...p}
              name="comment"
              rows={3}
              defaultValue={order.comment ?? ''}
              placeholder={fields.ldm ? t.orderForm.expressCommentPlaceholder : undefined}
            />
          )}
        </Field>
      </div>

      {state.error && (
        <p role="alert" className="mt-3 text-xs text-danger">
          {state.error}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={onDone}>
          {t.action.cancel}
        </Button>
        <Button type="submit" size="sm" variant="primary" disabled={pending}>
          {pending ? e.saving : e.save}
        </Button>
      </div>
    </form>
  );
}

/** Карандаш у кнопки «Muokkaa» — значок узнают раньше, чем читают слово. */
export function PencilIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11.2 2.3a1.5 1.5 0 0 1 2.1 2.1L5.6 12.1 2.5 13l.9-3.1 7.8-7.6Z" />
      <path d="M9.8 3.7l2.5 2.5" />
    </svg>
  );
}
