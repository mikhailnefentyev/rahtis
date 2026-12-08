'use client';

import { useHashTarget } from '@/lib/useHashTarget';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { OrderRouteMap } from '@/components/domain/RouteMap';
import { HaulBadge } from '@/components/domain/HaulBadge';
import { RouteStops } from '@/components/domain/RouteStops';
import { routeLabel } from '@/lib/orders/route';
import { RateTrip } from '@/components/domain/RateTrip';
import { DocumentList } from '@/components/domain/TripDocuments';
import { FileClaim } from '@/components/domain/claims/ClaimActions';
import { PaymentReportControl, type PaymentReportValue } from '@/components/domain/ShipperTrust';
import { FreightInvoiceBadge, FreightInvoiceControl, type FreightInvoiceTarget } from '@/components/domain/FreightInvoice';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Kv,
  Mono,
  Plate,
  Stars,
} from '@/components/ui';
import { useI18n } from '@/lib/i18n/provider';
import type { CompletedOrder, OrderStop, TripDocument, WeeklyTotal } from '@/types/db';

/**
 * Выполненные рейсы, собранные по неделям (ТЗ §11).
 *
 * Компонент намеренно ничего не знает о ролях. База уже решила, что
 * каждой из них видно: перевозчику — имя заказчика заполненным,
 * оператору — обе стороны. Плата платформе и выплаты прежней модели
 * (до 6.11.2026) здесь больше не показываются. Здесь показывается
 * то, что пришло, и добавить условие «если перевозчик» тут значило бы
 * завести второе место, где решается тот же вопрос.
 *
 * Неделя — единица, в которой живут деньги: по ней выставляют счёт и по
 * ней платят. Поэтому итог стоит в заголовке секции, а не в конце
 * списка: сумма — это то, ради чего страницу открыли, а рейсы под ней —
 * её расшифровка.
 */
export function CompletedList({
  orders,
  canClaim = false,
  paymentReports = {},
  freightInvoices = {},
}: {
  /** Счета перевозчика по прямым рейсам: id → счёт и подстановки (напоминания об оплате). */
  freightInvoices?: Record<string, FreightInvoiceTarget>;
  /** Прямые рейсы, где перевозчик отмечает оплату заказчиком: id → отметка (решает база). */
  paymentReports?: Record<string, PaymentReportValue>;
  orders: CompletedOrder[];
  /**
   * Не используется: итоги недели считаются по строкам (недели в окне
   * полные). weekly_totals пересчитывает всё в валюту зрителя, а здесь
   * рейсы RAHTIS (евро) и свои (своя валюта) показываются раздельно.
   */
  totals?: WeeklyTotal[];
  /** Сторона рейса может подать claim; оператор — нет, он посредник. */
  canClaim?: boolean;
}) {
  const { t, m, f } = useI18n();
  const [opened, setOpened] = useState<string | null>(null);
  useHashTarget('done', setOpened);
  /*
   * Кнопки в свёрнутой карточке (26.11.2026, правило владельца: каждое
   * доступное действие — своей кнопкой на виду): документы, счёт,
   * претензия, оценка. Нажатие раскрывает рейс и ведёт к разделу.
   */
  type DoneSection = 'docs' | 'invoice' | 'claim' | 'rate';
  const [jump, setJump] = useState<{ id: string; section: DoneSection; n: number } | null>(null);
  const openAt = (id: string, section: DoneSection) => {
    setOpened(id);
    setJump((prev) => ({ id, section, n: (prev?.n ?? 0) + 1 }));
  };
  useEffect(() => {
    if (!jump) return;
    document.getElementById(`done-${jump.id}-${jump.section}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [jump]);

  const weeks = useMemo(() => {
    const byWeek = new Map<string, CompletedOrder[]>();
    for (const order of orders) {
      const key = order.week ?? '';
      const list = byWeek.get(key);
      if (list) list.push(order);
      else byWeek.set(key, [order]);
    }
    return [...byWeek.entries()];
  }, [orders]);

  if (orders.length === 0) {
    return <EmptyState title={t.done.none} description={t.done.noneHint} />;
  }

  /* Сумма по валютам: «12 000 kr + 480 €» — без сложения крон с евро. */
  const byCurrency = (list: CompletedOrder[]) => {
    const sums = new Map<string, number>();
    for (const o of list) sums.set(o.currency ?? 'EUR', (sums.get(o.currency ?? 'EUR') ?? 0) + (o.rate_cents ?? 0));
    return [...sums.entries()].map(([cur, cents]) => f.money(cents, cur)).join(' + ');
  };

  return (
    <div className="flex flex-col gap-8">
      {weeks.map(([week, list]) => {
        return (
          <section key={week}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
              <h2 className="text-[13px] font-semibold tracking-tight text-ink">
                {m('done.weekOf', { date: f.date(`${week}T12:00:00Z`) })}
              </h2>

              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[13px]">
                <span className="text-ink-muted">
                  {m('order.tripsCount', { count: list.length })}
                </span>

                {/*
                 * С 6.11.2026 договор перевозки — напрямую между заказчиком и
                 * перевозчиком, без платы платформе: итог недели — просто сумма
                 * цен, по валютам («12 000 kr + 480 €»).
                 */}
                <span className="text-ink-muted">
                  {t.done.rate}{' '}
                  <span className="font-semibold text-ink">{byCurrency(list)}</span>
                </span>

                {/* Все числа выше нетто — налог добавляется в счёте. */}
                <span className="text-ink-dim">{t.money.addVat}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {list.map((order) => {
                const open = opened === order.id;
                const stops = (order.stops ?? []) as unknown as OrderStop[];
                const documents = (order.documents ?? []) as unknown as TripDocument[];
                const first = stops[0];
                const last = stops[stops.length - 1];

                return (
                  <Fragment key={order.id}>
                    <Card id={`done-${order.id}`} className="scroll-mt-24" stripe={open ? 'ok' : 'neutral'}>
                      <CardBody>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <Badge tone="ok">{t.orderStatus.DONE}</Badge>
                              {/* Что везли — и в закрытом рейсе: по нему разбирают спор. */}
                              <HaulBadge
                                haulKind={order.haul_kind}
                                containerFeet={order.container_feet}
                              />
                              <Mono className="text-xs text-ink-dim">{order.ref}</Mono>
                              <FreightInvoiceBadge target={freightInvoices[order.id]} />
                              {order.shipper_ref && (
                                <Mono className="text-xs text-ink-dim">{order.shipper_ref}</Mono>
                              )}
                              {order.trailer_plate && <Plate>{order.trailer_plate}</Plate>}
                              {order.vehicle_plate && <Plate>{order.vehicle_plate}</Plate>}
                            </div>
  
                            {first && last && (
                              <p className="mt-2 font-mono text-sm tracking-tight text-accent">
                                {routeLabel(stops)}
                              </p>
                            )}
  
                            <p className="mt-1.5 text-[13px] text-ink-muted">
                              {m('order.distance', { km: order.distance_km ?? 0 })}
                              {order.shipper_name ? ` · ${order.shipper_name}` : ''}
                              {order.carrier_name ? ` · ${order.carrier_name}` : ''}
                            </p>
  
                            {order.closed_at && (
                              <p className="mt-1 text-xs text-ink-dim">
                                {m('done.closedAt', { date: f.dateTime(order.closed_at) })}
                              </p>
                            )}
                          </div>
  
                          <div className="flex flex-col items-end gap-1.5">
                            <span className="text-[15px] font-semibold text-ink">
                              {f.money(order.rate_cents ?? 0, order.currency)}
                            </span>
  
                            {/*
                             * Оценка видна и в свёрнутой строке: заказчик
                             * ищет глазами неоценённые рейсы, а перевозчик —
                             * те, где ему что-то поставили.
                             */}
                            {order.rating_score != null && <Stars value={order.rating_score} />}
  
                            <div className="flex flex-wrap justify-end gap-1.5">
                              {documents.length > 0 && (
                                <Button size="sm" onClick={() => openAt(order.id, 'docs')} aria-label={`${t.trip.documents} ${order.ref}`}>
                                  {t.trip.documents}
                                </Button>
                              )}
                              {canClaim && order.contract_party === 'CARRIER' && freightInvoices[order.id] && (
                                <Button size="sm" onClick={() => openAt(order.id, 'invoice')} aria-label={`${t.trustWins.invoiceTitle} ${order.ref}`}>
                                  {t.trustWins.invoiceTitle}
                                </Button>
                              )}
                              {canClaim && (
                                <Button size="sm" onClick={() => openAt(order.id, 'claim')} aria-label={`${t.claims.file} ${order.ref}`}>
                                  {t.claims.file}
                                </Button>
                              )}
                              {order.can_rate && (
                                <Button size="sm" onClick={() => openAt(order.id, 'rate')} aria-label={`${t.rating.rate} ${order.ref}`}>
                                  {t.rating.rate}
                                </Button>
                              )}
                              <Button size="sm" onClick={() => setOpened(open ? null : order.id)}>
                                {open ? t.done.collapse : t.done.open}
                              </Button>
                            </div>
                          </div>
                        </div>
  
                        {/*
                         * Развёрнутое содержимое рисуется по нажатию, но
                         * данные для него приехали вместе со списком: рейс
                         * закрыт, меняться ему больше нечем, и второй поход
                         * в базу дал бы задержку без единого нового факта.
                         */}
                        {open && (
                          <div className="mt-4 border-t border-line pt-4">
                            <div className="mb-4 grid gap-1.5 sm:grid-cols-2">
                              {/* У экспресса прицепа нет — строка «Perävaunu —» была бы шумом. */}
                              {(order.haul_kind === 'TRAILER' || order.haul_kind === 'CONTAINER') && (
                                <Kv k={t.order.trailer} v={order.trailer ?? '—'} />
                              )}
                              <Kv
                                k={t.order.ratePerKm}
                                v={
                                  <Mono>
                                    {order.distance_km && order.rate_cents
                                      ? (f.moneyPerKm(order.rate_cents, order.distance_km, order.currency) ?? '—')
                                      : '—'}
                                  </Mono>
                                }
                              />
                            </div>
  
                            {stops.length > 0 && (
                              <>
                                <p className="label-micro mb-2.5">
                                  {m('order.stopsCount', { count: stops.length })}
                                </p>
                                <RouteStops stops={stops} haulKind={order.haul_kind} />
                                <OrderRouteMap
                                  geometry={order.route_geometry}
                                  bounds={order.route_bounds as number[] | null}
                                  stops={stops}
                                  haulKind={order.haul_kind}
                                  className="mt-4"
                                />
                              </>
                            )}
  
                            <div id={`done-${order.id}-docs`} className="mt-4 scroll-mt-24">
                              <p className="label-micro mb-2.5">{t.trip.documents}</p>
                              <DocumentList documents={documents} />
                            </div>
  
                            {/*
                             * Прямой рейс: Aivomaa не сторона договора. Решение владельца
                             * 08.12.2026 — претензия подаётся здесь же и уходит второй
                             * стороне напрямую, без оператора (было: «решайте сами», 29.09.2026).
                             */}
                            {canClaim && order.contract_party === 'CARRIER' && (
                              <div id={`done-${order.id}-invoice`} className="scroll-mt-24">
                                {/* Оплата прямого рейса: отметка перевозчика для сводки о заказчике. */}
                                {freightInvoices[order.id] && (
                                  <FreightInvoiceControl orderId={order.id} target={freightInvoices[order.id]} className="mt-3" />
                                )}
                                {paymentReports[order.id] && (
                                  <PaymentReportControl orderId={order.id} value={paymentReports[order.id]} className="mt-3" />
                                )}
                              </div>
                            )}
                            {canClaim && (
                              <div id={`done-${order.id}-claim`} className="mt-4 scroll-mt-24 border-t border-line pt-4">
                                {order.contract_party === 'CARRIER' && (
                                  <p className="mb-3 text-xs text-ink-muted">{t.claims.directClaimNote}</p>
                                )}
                                <FileClaim orderId={order.id} stops={stops} />
                              </div>
                            )}
  
                            {/*
                             * Право оценить решает база: у заказчика рейса с
                             * назначенным перевозчиком can_rate истинно, у
                             * остальных нет. Условие «если заказчик» здесь
                             * завело бы второе место, где это решается.
                             */}
                            {order.can_rate ? (
                              <div id={`done-${order.id}-rate`} className="scroll-mt-24">
                              <RateTrip
                                orderId={order.id}
                                score={order.rating_score}
                                comment={order.rating_comment}
                                className="mt-4 border-t border-line pt-4"
                              />
                              </div>
                            ) : (
                              order.rating_score != null && (
                                <div className="mt-4 border-t border-line pt-4">
                                  <p className="label-micro mb-2">{t.rating.received}</p>
                                  <Stars value={order.rating_score} />
                                  {order.rating_comment && (
                                    <p className="mt-2 rounded-control border border-line bg-sunken px-3 py-2 text-xs text-ink-muted">
                                      {order.rating_comment}
                                    </p>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  </Fragment>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
