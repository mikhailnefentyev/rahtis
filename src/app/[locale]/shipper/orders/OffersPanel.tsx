'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Badge, Button, Countdown, Kv, Plate, Stars } from '@/components/ui';
import { APP } from '@/lib/config';
import { offerLimit, sortByQuote } from '@/lib/orders/quote';
import { businessIdLabelByShape } from '@/lib/country';
import { EURO_LABEL } from '@/lib/fleet/labels';
import { cancelOrderAction, chooseOfferAction } from '@/lib/orders/matching';
import { useDocsBlocked } from '@/lib/forwarders/DocsGateProvider';
import { useI18n } from '@/lib/i18n/provider';
import { VerifiedBadge } from '@/components/domain/VerifiedBadge';
import { BankChangedNote } from '@/components/domain/BankChanged';
import type { ShipperOffer, ShipperOrder } from '@/types/db';

/**
 * Машина в отклике — без опознавательных признаков перевозчика.
 *
 * Aivomaa работает принципалом-посредником (ТЗ §1): заказчик платит
 * оператору, оператор платит перевозчику. Контрагент заказчика —
 * Aivomaa, и в его кабинете исполнителем значится Aivomaa. Кто именно
 * из подрядчиков поехал — дело оператора.
 *
 * Что заказчик всё же видит и почему: рейтинг — по нему он выбирает
 * (ТЗ §6); марка, оси, эко-класс и база — по ним он понимает, пройдёт ли
 * сцепка по его площадке и успеет ли машина к окну погрузки.
 */
function VehicleLine({ offer, badge }: { offer: ShipperOffer; badge?: React.ReactNode }) {
  const { t, m } = useI18n();

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-[13px] font-semibold tracking-tight text-ink">
          {m('matching.variant', { no: offer.variant_no })}
        </span>
        <Stars value={offer.rating} />
        {/* Только значок: на заказе стола стороны друг друга не видят. */}
        {offer.verified && <VerifiedBadge label={t.verification.badge} hint={t.verification.badgeHint} />}
        {badge}
      </div>

      {offer.trips ? (
        <p className="mt-1 text-xs text-ink-muted">
          {m('scorecard.offerTrips', { count: offer.trips })}
          {offer.on_time_pct != null && <>{' · '}{m('scorecard.offerOnTime', { pct: offer.on_time_pct })}</>}
        </p>
      ) : null}

      <p className="mt-1 text-xs text-ink-muted">
        {offer.make} · {m('vehicle.axlesCount', { count: offer.axles })} ·{' '}
        {EURO_LABEL[offer.euro_class]}
      </p>

      <p className="text-xs text-ink-dim">
        {m('matching.basedIn', { city: offer.base_city })}
        {offer.languages.length > 0 && <>{' · '}{offer.languages.join('/')}</>}
      </p>
    </div>
  );
}

/**
 * Отклики на заказ и выбор исполнителя.
 *
 * Отсортированы по рейтингу (ТЗ §6): заказчик решает быстро, и лучший
 * кандидат должен стоять первым, а не первым нажавшим. Пока оценок нет
 * (Этап 7), порядок остаётся тем, в каком отклики пришли.
 */
export function OffersPanel({ order, offers: rawOffers }: { order: ShipperOrder; offers: ShipperOffer[] }) {
  const { t, m, f, locale } = useI18n();
  /*
   * Запрос цены (25.11.2026): предложения по цене, дешёвые первыми; номер
   * варианта прежний (по времени отклика), поэтому «Вариант 2» остаётся
   * той же машиной при любой сортировке.
   */
  const quote = order.pricing_mode === 'QUOTE';
  const offers = quote
    ? sortByQuote(rawOffers, rawOffers.map((o) => ({ offer_id: o.offer_id, price_cents: o.price_cents ?? null })))
    : rawOffers;
  const [chooseState, chooseAction, choosing] = useActionState(chooseOfferAction, { error: null });
  /* Выбор отклика — назначение: у экспедитора без принятых документов закрыт (11.11.2026). */
  const docsBlocked = useDocsBlocked();

  const awaiting = order.status === 'AWAIT_DRIVER';

  return (
    <div className="mt-4 border-t border-line pt-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="label-micro">
          {awaiting
            ? t.matching.awaitDriver
            : quote
              ? t.boardQuotes.offersCount
                  .replace('{count}', String(offers.length))
                  .replace('{max}', String(offerLimit('QUOTE')))
              : m('matching.offersCount', {
                  count: offers.length,
                  max: offerLimit(order.pricing_mode),
                })}
        </p>

        <div className="flex items-center gap-3">
          {order.deadline_at && <Countdown deadline={order.deadline_at} />}
          <form action={cancelOrderAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="order_id" value={order.id} />
            <Button type="submit" variant="danger" size="sm">
              {t.matching.cancel}
            </Button>
          </form>
        </div>
      </div>

      {!awaiting && offers.length > 0 && (
        <p className="mb-2.5 text-[13px] text-ink-muted">{t.matching.chooseCarrier}</p>
      )}
      {/* Запрос цены: срока на выбор нет, цены могут меняться до выбора. */}
      {quote && !awaiting && (
        <p className="mb-2.5 text-[13px] text-ink-muted">
          {t.boardQuotes.noDeadline} {t.boardQuotes.sorted}
        </p>
      )}
      {docsBlocked && !awaiting && <p className="mb-2.5 text-[13px] text-warn">{t.docsGate.blockedShort}</p>}
      {chooseState.error && (
        <p role="alert" className="mb-2.5 text-[13px] text-danger">
          {chooseState.error}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {offers.map((offer) => (
          <div
            key={offer.offer_id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line bg-sunken px-3 py-2.5"
          >
            <VehicleLine
              offer={offer}
              badge={offer.is_chosen && <Badge tone="live">{t.matching.awaitDriver}</Badge>}
            />

            {/* Цена перевозчика — по ней и выбирают; заметка и время последней правки цены. */}
            {quote && offer.price_cents != null && (
              <div className="ml-auto flex min-w-0 flex-col items-end text-right">
                <span className="font-mono text-[15px] font-semibold text-ink">
                  {f.money(offer.price_cents, order.currency)}{' '}
                  <span className="text-xs font-normal text-ink-dim">{t.money.addVat}</span>
                </span>
                {offer.quote_note && <span className="max-w-64 text-xs text-ink-muted">{offer.quote_note}</span>}
                {offer.price_updated_at && offer.price_updated_at !== offer.created_at && (
                  <span className="text-[11px] text-ink-dim">
                    {t.boardQuotes.updatedAt.replace('{time}', f.dateTime(offer.price_updated_at))}
                  </span>
                )}
              </div>
            )}

            {!awaiting && (
              <form action={chooseAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="offer_id" value={offer.offer_id} />
                {/* Запрос цены: база сверит цену с этой и не выберет, если перевозчик её уже поменял. */}
                {quote && offer.price_cents != null && (
                  <input type="hidden" name="price_cents" value={offer.price_cents} />
                )}
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={choosing || docsBlocked}
                  title={docsBlocked ? t.docsGate.blockedShort : undefined}
                >
                  {t.matching.choose}
                </Button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Кто везёт груз после подтверждения водителем.
 *
 * Исполнитель здесь — Aivomaa, и это не формальность: именно она отвечает
 * перед заказчиком по договору и выставляет ему счёт.
 *
 * Госномер и водитель показываются, потому что без них не выписать
 * пропуск в порт и не предупредить терминал, кого ждать. Опознавательный
 * признак это слабый: по номеру перевозчика можно найти в реестре, но
 * работать без этих данных заказчик не сможет.
 */
/*
 * Прямой рейс перевозчика на подписке — исключение из правила выше:
 * договор между ним и заказчиком, счёт выставляет он, платить ему. Тогда
 * исполнителем значится сам перевозчик, с реквизитами для оплаты (TERMS
 * 6.7). Прежде здесь и в прямом рейсе стояла Aivomaa, и заказчик видел
 * одно имя в карточке рейса и другое в «Omat autot».
 */
export type DirectCarrier = {
  name: string;
  businessId: string;
  iban: string | null;
  /** Для ссылки на пакет tilaajavastuu: перевозчик заказчику известен. */
  id?: string | null;
  /** Смена IBAN перевозчика за 30 дней — отметка без значений. */
  bankChangedAt?: string | null;
};

export function AssignedCarrier({
  offer,
  direct = null,
  legacy = false,
}: {
  offer: ShipperOffer;
  direct?: DirectCarrier | null;
  /** Заказ старой схемы (до 6.11.2026), где стороной была Aivomaa. */
  legacy?: boolean;
}) {
  const { t, m, locale } = useI18n();

  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="label-micro mb-3">{t.matching.assignedCarrier}</p>

      <div className="rounded-control border border-line bg-sunken px-3 py-2.5">
        <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
          {offer.plate && <Plate>{offer.plate}</Plate>}
          {/* Aivomaa в перевозках не участвует: её имя — только у заказов старой схемы. */}
          {direct ? <Badge tone="ok">{direct.name}</Badge> : legacy && <Badge tone="ok">{APP.operator.legalName}</Badge>}
          {offer.verified && <VerifiedBadge label={t.verification.badge} hint={t.verification.badgeHint} />}
        </div>

        {direct && (
          <div className="mb-2.5 flex flex-col gap-1">
            <Kv k={businessIdLabelByShape(direct.businessId, t.known.carrierBusinessId)} v={direct.businessId} />
            {direct.iban && <Kv k={t.known.carrierAccount} v={direct.iban} />}
            <BankChangedNote at={direct.bankChangedAt} hint className="text-xs" />
            <p className="text-xs text-ink-muted">{t.known.directBillingHint}</p>
            {direct.id && (
              <Link href={`/${locale}/shipper/carriers/${direct.id}`} className="text-xs text-accent hover:underline">
                {t.verification.viewPackage}
              </Link>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1">
          {offer.driver_name && <Kv k={t.vehicle.driver} v={offer.driver_name} />}
          <Kv k={t.vehicle.make} v={offer.make} />
          {/*
            * Число осей заказчику нужно по делу: от него зависит
            * допустимая нагрузка и пройдёт ли сцепка по его площадке.
            */}
          <Kv k={t.vehicle.axles} v={m('vehicle.axlesCount', { count: offer.axles })} />
          <Kv k={t.vehicle.euro} v={EURO_LABEL[offer.euro_class]} />
          <Kv k={t.vehicle.base} v={offer.base_city} />
        </div>
      </div>
    </div>
  );
}
