'use client';

import { useEffect, useState } from 'react';
import { HaulBadge } from '@/components/domain/HaulBadge';
import { OrderAmendments } from '@/components/domain/OrderAmendments';
import { OrderRouteMap } from '@/components/domain/RouteMap';
import { TripStage } from '@/components/domain/TripProgress';
import { RouteStops } from '@/components/domain/RouteStops';
import { Badge, Button, Card, CardBody, CardDivider, Mono, Plate } from '@/components/ui';
import { orderStatusTone } from '@/components/ui/tone';
import { useI18n } from '@/lib/i18n/provider';
import { isTransfer } from '@/lib/orders/transfer';
import { routeEnds } from '@/lib/orders/route';
import { DocumentList } from '@/components/domain/TripDocuments';
import { WasteLink } from '@/components/domain/WasteLink';
import { TipperSummary } from '@/components/domain/TipperSummary';
import type {
  KnownVehicle,
  OrderAmendment,
  OrderStop,
  ShipperOffer,
  ShipperOrder,
  TripDocument,
} from '@/types/db';
import { VehicleCheckMark, type OrderChangesData } from '@/components/domain/OrderChanges';
import { orderEditStage } from '@/lib/orders/orderEdit';
import { onBoard, pickupPassed } from '@/lib/orders/quote';
import { todayInHelsinki } from '@/lib/dates';
import { EditSection, PencilIcon } from './EditSection';
import { OrderChat } from '@/components/domain/OrderChat';
import { DirectWaiting, SendDirect } from './DirectPanel';
import { AssignedCarrier, OffersPanel, type DirectCarrier } from './OffersPanel';
import { OrderTrouble } from './OrderTrouble';

/**
 * Раскрытая карточка заказа.
 *
 * Здесь всё, что нужно, когда заказ уже нашли: отклики, этап, маршрут,
 * карта, правки, снятие. Раньше это рисовалось сразу для каждого заказа
 * в списке — при тридцати активных единицах на странице оказывалось
 * тридцать карт, и найти среди них нужную было нельзя.
 *
 * Теперь карточку раскрывают по одной. Список остаётся списком.
 */
export function OrderCard({
  order,
  tripTrailer = null,
  stops,
  offers,
  amendments,
  changes,
  knownVehicles,
  carrier = null,
  documents,
  onRepeat,
  editRequest = 0,
  withdrawRequest = 0,
}: {
  /** Растёт при нажатии «Peruuta kuljetus» в строке списка: прокрутка к форме снятия (26.11.2026). */
  withdrawRequest?: number;
  /**
   * Растёт при нажатии «Muokkaa» в строке списка: карточка прокручивается
   * к разделу правки и раскрывает его (25.11.2026).
   */
  editRequest?: number;
  /** Перевозчик — сторона договора по этому заказу (прямой договор, 17.11.2026). */
  carrier?: DirectCarrier | null;
  /** Режим цены, пробег по маршруту, сообщения водителя. */
  changes?: OrderChangesData;
  /** Номер прицепа назначенного рейса. */
  tripTrailer?: string | null;
  /** Снимки и документы идущего рейса. */
  documents: TripDocument[];
  order: ShipperOrder;
  stops: OrderStop[];
  offers: ShipperOffer[];
  amendments: OrderAmendment[];
  /** Знакомые машины заказчика — для отправки заказа со стола напрямую. */
  knownVehicles: KnownVehicle[];
  /** Повторить этот рейс: открыть форму, заполненную по нему. */
  onRepeat?: () => void;
}) {
  const { t, m, f, locale } = useI18n();

  const { from: pickup, to: delivery } = routeEnds(stops);
  const assigned = offers.find((o) => o.is_assigned);
  /* Прямой рейс подписчика: реквизиты перевозчика — из «знакомых машин». */
  const directVehicle =
    order.contract_party === 'CARRIER' && assigned?.plate
      ? knownVehicles.find((v) => v.plate === assigned.plate && v.direct_billing)
      : undefined;
  /* Реквизиты по самому заказу — и у нового перевозчика, которого нет среди знакомых. */
  const directCarrier = directVehicle
    ? {
        name: directVehicle.carrier_name,
        businessId: directVehicle.carrier_business_id,
        iban: directVehicle.carrier_iban || null,
        id: directVehicle.carrier_id ?? null,
        bankChangedAt: directVehicle.carrier_bank_changed_at ?? null,
      }
    : order.contract_party === 'CARRIER'
      ? carrier
      : null;
  /*
   * Прямое назначение ждёт без срока: AWAIT_DRIVER с пустым deadline_at.
   * Выбор отклика со стола срок ставит всегда.
   */
  const directWaiting = order.status === 'AWAIT_DRIVER' && !order.deadline_at;
  const amendmentsByOrder = { [order.id]: amendments };

  /*
   * «Muokkaa» (25.11.2026): что можно править сейчас — одно правило со
   * строкой списка (lib/orders/orderEdit). Кнопка в шапке и кнопка в
   * строке ведут к одному якорю — разделу «Muokkaa kuljetusta».
   */
  const editStage = orderEditStage({
    status: order.status,
    assigned: Boolean(assigned),
    pendingStops: stops.filter((s) => s.completed_at === null).length,
  });
  const [ownRequest, setOwnRequest] = useState(0);
  const request = editRequest + ownRequest;
  useEffect(() => {
    if (request === 0) return;
    const section = document.getElementById(`order-edit-${order.id}`);
    if (!section) return;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    section.focus({ preventScroll: true });
  }, [request, order.id]);
  useEffect(() => {
    if (withdrawRequest === 0) return;
    const section = document.getElementById(`order-withdraw-${order.id}`);
    if (!section) return;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    section.focus({ preventScroll: true });
  }, [withdrawRequest, order.id]);

  return (
          <Card
            key={order.id}
            /* Якорь для «Требует действия» на обзоре. */
            id={`order-${order.id}`}
            className="scroll-mt-24"
            stripe={orderStatusTone[order.status]}
            /* Дышит только то, где идёт отсчёт и решение за заказчиком. */
            attention={Boolean(order.deadline_at)}
          >
            <CardBody>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-[15px] font-semibold tracking-tight">
                      {isTransfer(stops) ? t.transfer.title : t.orderType[order.order_type]}
                    </h3>
                    <Badge tone={orderStatusTone[order.status]}>
                      {t.orderStatus[order.status]}
                    </Badge>
                    <HaulBadge
                      haulKind={order.haul_kind}
                      containerFeet={order.container_feet}
                      ldm={order.ldm}
                    />
                    <Mono className="text-xs text-ink-dim">{order.ref}</Mono>
                    {/* Номер прицепа — по нему водитель находит железо на площадке. */}
                    {order.trailer_plate && <Plate>{order.trailer_plate}</Plate>}
                    {order.shipper_ref && (
                      <Mono className="text-xs text-ink-dim">
                        {t.orders.shipperRefShort}: {order.shipper_ref}
                      </Mono>
                    )}
                  </div>

                  {pickup && delivery && (
                    <p className="mt-2 font-mono text-sm tracking-tight text-accent">
                      {pickup.city} → {delivery.city}
                    </p>
                  )}

                  <p className="mt-1.5 text-[13px] text-ink-muted">
                    {order.trailer ? `${order.trailer} · ` : ''}
                    {m('order.distance', { km: order.distance_km ?? 0 })} ·{' '}
                    {/* Запрос цены до выбора: цены ещё нет — её предложат перевозчики (25.11.2026). */}
                    {order.pricing_mode === 'QUOTE' && order.rate_cents === null ? (
                      <Badge tone="info">{t.boardQuotes.badge}</Badge>
                    ) : (
                      <>
                        <span className="font-semibold text-ink">{f.money(order.rate_cents ?? 0, order.currency)}</span>{' '}
                        <span className="text-ink-dim">{t.money.addVat}</span>
                      </>
                    )}{' '}
                    {order.distance_km && order.rate_cents ? (
                      <span className="text-ink-dim">
                        · {m('order.ratePerKm', {
                          rate: f.moneyPerKm(order.rate_cents, order.distance_km, order.currency) ?? '',
                        })}
                      </span>
                    ) : null}
                  </p>

                  {/*
                    * Правка маршрута меняет линию, но не цену.
                    *
                    * Так и задумано: ставка согласована с перевозчиком,
                    * и менять её задним числом нельзя. Но пока
                    * пересчитанный пробег лежал только в базе, заказчик
                    * видел прежние километры и прежние €/км и считал,
                    * что правка обошлась даром. Расхождение — это
                    * предмет отдельного разговора с перевозчиком, и
                    * начинается он с того, что его видно.
                    */}
                  {order.distance_auto_km !== null &&
                    order.distance_km !== null &&
                    order.distance_auto_km !== order.distance_km && (
                      <p className="mt-1 text-xs text-warn">
                        {m('order.routeRecomputed', { km: order.distance_auto_km })}
                      </p>
                    )}

                  {order.published_at && (
                    <p className="mt-1 text-xs text-ink-dim">
                      {m('order.publishedAt', { date: f.dateTime(order.published_at) })}
                    </p>
                  )}
                </div>

                {editStage && (
                  <Button size="sm" onClick={() => setOwnRequest((n) => n + 1)} aria-controls={`order-edit-${order.id}`}>
                    <PencilIcon />
                    {t.orderEdit.button}
                  </Button>
                )}
              </div>

              {/*
                * Дата забора прошла, а заказ всё ещё на столе: он не снимается
                * сам (решение владельца 25.11.2026) — заказчику напоминание
                * поправить дату или удалить заказ.
                */}
              {onBoard(order.status) && pickupPassed(pickup?.scheduled_date, todayInHelsinki()) && (
                <p className="mt-3 rounded-control border border-warn/40 bg-warn/10 px-3 py-2.5 text-[13px] text-ink" role="status">
                  {t.boardQuotes.pickupPastShipper.replace('{date}', f.date(pickup!.scheduled_date!))}
                </p>
              )}
              {/* Запрос цены на столе без откликов: ждём цены перевозчиков. */}
              {order.status === 'OPEN' && order.pricing_mode === 'QUOTE' && (
                <p className="mt-3 text-xs text-ink-muted">{t.boardQuotes.waiting}</p>
              )}

              {/* Отклики требуют решения по таймеру — они выше маршрута. */}
              {directWaiting ? (
                <DirectWaiting orderId={order.id} plate={assigned?.plate ?? null} />
              ) : (
                (order.status === 'REQUESTED' || order.status === 'AWAIT_DRIVER') && (
                  <OffersPanel order={order} offers={offers} />
                )
              )}

              {/*
                * Заказ на столе, на который никто не откликнулся, можно
                * отдать знакомой машине. С откликами — нет: люди уже ждут
                * решения, и увести заказ у них из-под руки нечестно.
                */}
              {/* Предложен группе своих машин — видят только они, до времени окна. */}
              {/* Переписка с перевозчиком и водителем — с назначения машины. */}
              {(order.status === 'AWAIT_DRIVER' || order.status === 'IN_PROGRESS') && (
                <OrderChat orderId={order.id} lang={locale} className="mt-3" />
              )}

              {order.status === 'OPEN' && order.desk_contract === 'CARRIER' && (
                <p className="mt-3 text-xs text-ink-muted">{t.direct.deskDirectShipper}</p>
              )}

              {order.status === 'OPEN' && order.group_until && !order.group_released_at && (
                <p className="mt-3 rounded-control border border-accent-line bg-accent-wash px-3 py-2.5 text-[13px]">
                  {m('direct.groupWaiting', {
                    count: order.group_vehicle_ids?.length ?? 0,
                    time: f.time(order.group_until),
                  })}
                </p>
              )}

              {/* Запрос цены прямо машине не уходит: прямому заказу нужна цена (25.11.2026). */}
              {order.status === 'OPEN' && order.pricing_mode !== 'QUOTE' && (
                <SendDirect orderId={order.id} vehicles={knownVehicles} haulKind={order.haul_kind} />
              )}

              {/*
                * Пока рейс идёт, заказчик читает тот же этап по тем же
                * точкам, что и перевозчик (ТЗ §7, единый статус).
                */}
              {order.status === 'IN_PROGRESS' && stops.length > 0 && (
                <TripStage stops={stops} haulKind={order.haul_kind} className="mt-3" />
              )}
              {/* Та ли машина приехала: сверка на первой погрузке. */}
              <VehicleCheckMark check={changes?.vehicleCheck} side="SHIPPER" className="mt-3" />

              {order.status === 'IN_PROGRESS' && documents.length > 0 && (
                <div className="mt-3 rounded-control border border-line bg-sunken p-3">
                  <p className="label-micro mb-2">{t.trip.photos}</p>
                  <DocumentList documents={documents} withPlace />
                </div>
              )}

              {/* Рейс идёт — выбирать не из чего, важно кто везёт. */}
              {order.status === 'IN_PROGRESS' && assigned && (
                <AssignedCarrier offer={assigned} direct={directCarrier} legacy={order.contract_party === 'RAHTIS'} />
              )}
              {/* Прицеп рейса перевозчика — рядом с машиной, как номер на воротах. */}
              {tripTrailer && (order.status === 'IN_PROGRESS' || order.status === 'AWAIT_DRIVER') && (
                <p className="mt-2 text-[13px]">
                  {t.combos.tripTrailer}: <Plate>{tripTrailer}</Plate>
                </p>
              )}

              {/* Отходы и Приложение VII — у любого заказа, кроме черновика. */}
              {/* Стройка: что наработано и сколько это по ставке — из этого итоговая цена. */}
              {order.haul_kind === 'TIPPER' && (order.status === 'IN_PROGRESS' || order.status === 'DONE') && (
                <TipperSummary orderId={order.id} className="mt-3 rounded-control border border-line bg-sunken p-3" />
              )}
              {order.status !== 'DRAFT' && <WasteLink orderId={order.id} className="mt-3 inline-block" />}

              {stops.length > 0 && (
                <>
                  <CardDivider className="my-4" />
                  <p className="label-micro mb-3">
                    {m('order.stopsCount', { count: stops.length })}
                  </p>
                  <RouteStops stops={stops} haulKind={order.haul_kind} arrivalPlace />

                  {/* Карта под списком: список — источник, карта — проверка. */}
                  <OrderRouteMap
                    geometry={order.route_geometry}
                    bounds={order.route_bounds}
                    stops={stops}
                    haulKind={order.haul_kind}
                    className="mt-4"
                  />
                </>
              )}

              {/*
                * Правка — под маршрутом, а не над ним: сначала человек
                * смотрит, что едет сейчас, и только потом решает, что
                * менять. Найти её помогает кнопка «Muokkaa» с якорем.
                * С 6.11.2026 точки — на любой стадии до закрытия, каждая
                * правка в журнале; с 25.11.2026 — и поля заказа до выбора
                * перевозчика, и черновик.
                */}
              {editStage && (
                <EditSection
                  order={order}
                  stops={stops}
                  stage={editStage}
                  changes={changes}
                  openSignal={request}
                  className="mt-4"
                />
              )}

              {/* Журнал — после правки: каждая правка, и поля заказа (ORDER_EDITED), видна здесь. */}
              <OrderAmendments
                amendments={amendmentsByOrder[order.id] ?? []}
                orderId={order.id}
                haulKind={order.haul_kind}
                currency={order.currency}
                side="SHIPPER"
                canAcknowledge={order.status === 'AWAIT_DRIVER' || order.status === 'IN_PROGRESS'}
                className="mt-4"
              />

              {/*
                * Снятие и пересчёт — в самом низу карточки и за
                * раскрытием.
                *
                * Это выходы из положения, а не рабочий ход: заказчик
                * попадает сюда, когда что-то разошлось. Держать их
                * рядом с откликами значило бы предлагать снять заказ
                * каждому, кто зашёл посмотреть, кто откликнулся.
                *
                * Выполненного и снятого здесь нет: по первому уже
                * посчитаны деньги, второго не существует.
                */}
              {order.status !== 'DONE' && order.status !== 'CANCELLED' && (
                <OrderTrouble
                  orderId={order.id}
                  distanceKm={order.distance_km}
                  rateCents={order.rate_cents}
                  currency={order.currency}
                  autoKm={order.distance_auto_km}
                  started={stops.some((stop) => stop.completed_at)}
                  withdrawSignal={withdrawRequest}
                  className="mt-4 border-t border-line pt-4"
                />
              )}

              {order.comment && (
                <p className="mt-4 rounded-control border border-line bg-sunken px-3 py-2 text-xs text-ink-muted">
                  {order.comment}
                </p>
              )}
              {/*
                * Повтор — рабочий ход, а не выход из положения, поэтому
                * он стоит отдельно от снятия и пересчёта. Доступен у
                * любого заказа: чаще всего повторяют как раз выполненный
                * или отменённый рейс, а не тот, что идёт сейчас.
                */}
              {onRepeat && (
                <div className="mt-4 border-t border-line pt-4">
                  <Button size="sm" onClick={onRepeat}>
                    {t.orderForm.repeat}
                  </Button>
                </div>
              )}
            </CardBody>
          </Card>
  );
}
