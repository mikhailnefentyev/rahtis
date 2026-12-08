'use client';

import { useCallback, useState } from 'react';
import { Badge, Button, buttonClass, Card, CardBody, EmptyState, Mono, Plate } from '@/components/ui';
import { vehicleAccessTone } from '@/components/ui/tone';
import { deleteDraftVehicleAction, submitVehicleAction } from '@/lib/fleet/actions';
import { EURO_LABEL } from '@/lib/fleet/labels';
import { useI18n } from '@/lib/i18n/provider';
import { TruckPhoto } from '@/components/domain/TruckPhoto';
import { installmentUiCopy } from '@/lib/installments/copy';
import { installmentsAvailable } from '@/lib/installments/access';
import type { Driver, Vehicle } from '@/types/db';
import { VehicleForm } from './VehicleForm';

export function FleetView({
  vehicles,
  drivers,
  driverByVehicle,
  documentsOk,
  returned = [],
  today,
  service = {},
  country,
}: {
  vehicles: Vehicle[];
  drivers: Pick<Driver, 'id' | 'full_name' | 'phone'>[];
  /** Текущий водитель каждой машины: vehicle_id → driver_id. */
  driverByVehicle: Record<string, string>;
  documentsOk: boolean;
  /** Машины, возвращённые продавцу после прекращения рассрочки (копии покупателя). */
  returned?: string[];
  /** Считается на сервере: рендер обязан быть чистым, а часы клиента могут врать. */
  today: string;
  /** Обслуживание машины: худший срок плана и открытые дефекты (src/lib/maintenance/load.ts). */
  service?: Record<string, { state: string; items: number; openDefects: number; unsafe: boolean; out: string | null }>;
  /** Страна перевозчика — код на номерном знаке фото. */
  country?: string | null;
}) {
  const { t, m, locale } = useI18n();
  const [editing, setEditing] = useState<Vehicle | null | 'new'>(null);

  const close = useCallback(() => setEditing(null), []);
  const isOpen = (vehicle: Vehicle) => editing !== null && editing !== 'new' && editing.id === vehicle.id;
  const toggle = (vehicle: Vehicle) => setEditing(isOpen(vehicle) ? null : vehicle);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2">
        <h2 className="text-[13px] font-semibold tracking-tight text-ink-faint">
          {m('fleet.vehiclesCount', { count: vehicles.length })}
        </h2>
        {editing === null && (
          <Button variant="primary" size="sm" onClick={() => setEditing('new')}>
            {t.fleet.addVehicle}
          </Button>
        )}
      </div>

      {/*
        * Сверху — только форма новой машины. Карточка существующей
        * раскрывается на своём месте в списке (22.11.2026): раньше форма
        * открывалась над списком, и при большом парке к ней приходилось
        * проматывать страницу вверх.
        */}
      {editing === 'new' && (
        <div className="mb-4">
          <VehicleForm vehicle={null} drivers={drivers} currentDriverId={null} onClose={close} />
        </div>
      )}

      {vehicles.length === 0 && editing === null ? (
        <EmptyState title={t.fleet.noVehicles} description={t.fleet.noVehiclesHint} />
      ) : (
        <div className="flex flex-col gap-3">
          {vehicles.map((vehicle) => (
            <Card key={vehicle.id} stripe={vehicleAccessTone[vehicle.access]}>
              <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {/* Фото машины с её номером: парк узнаётся с первого взгляда. */}
                {/* Нажатие на фото раскрывает карточку машины тут же, как и кнопка «Подробнее». */}
                <button
                  type="button"
                  onClick={() => toggle(vehicle)}
                  aria-expanded={isOpen(vehicle)}
                  aria-label={`${t.action.details}: ${vehicle.plate}`}
                  className="block cursor-pointer text-left sm:w-[220px] sm:shrink-0"
                >
                  <TruckPhoto make={vehicle.make} vehicleClass={vehicle.vehicle_class} plate={vehicle.plate} country={country} color={vehicle.cab_color} />
                </button>
                <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Plate className="text-[15px]">{vehicle.plate}</Plate>
                    {vehicle.adr && (
                      /* Допуск к опасным грузам виден сразу: без него машину
                         нет смысла ставить на такой заказ. */
                      <Badge tone="warn">{t.vehicle.adr}</Badge>
                    )}
                    {vehicle.installment_role === 'SOLD' ? (
                      /*
                       * Продана в рассрочку: работает у покупателя, здесь — только история.
                       * У покупателя после прекращения сделки (22.11.2026) та же отметка
                       * стоит на его копии — там подпись «сделка прекращена», а не «продана».
                       */
                      <Badge tone="neutral">
                        {returned.includes(vehicle.id) ? installmentUiCopy(locale).status.TERMINATED : installmentUiCopy(locale).stage3.soldBadge}
                      </Badge>
                    ) : (
                      <Badge tone={vehicleAccessTone[vehicle.access]}>
                        {t.vehicleAccess[vehicle.access]}
                      </Badge>
                    )}
                    {vehicle.installment_role === 'HELD' && <Badge tone="info">{installmentUiCopy(locale).stage3.heldBadge}</Badge>}
                    {vehicle.installment_deal_id && (
                      <a href={`/${locale}/carrier/installments/${vehicle.installment_deal_id}`} className="text-[12px] text-accent hover:underline">
                        {installmentUiCopy(locale).deal.title} ›
                      </a>
                    )}
                    <span className="font-mono text-xs text-ink-dim">
                      {EURO_LABEL[vehicle.euro_class]}
                    </span>
                    {/* Деньги машины — на странице доходности: покупка, платежи, страховки, расходы и итог. */}
                    <a href={`/${locale}/carrier/economics/${vehicle.id}`} className="text-[12px] text-accent hover:underline">
                      {t.economics.vehicleLink} ›
                    </a>
                    {/* Обслуживание: просрочено, скоро, дефекты — видно в списке парка, не открывая машину. */}
                    <ServiceLink href={`/${locale}/carrier/maintenance/${vehicle.id}`} summary={service[vehicle.id]} />
                  </div>

                  {/*
                    * Строка вместимости — ответ на один вопрос: какие
                    * заказы эта машина возьмёт. У тягача его дают оси и
                    * контейнерное шасси, у фургона и грузовика —
                    * килограммы и погрузочные метры. Проверяет и то и
                    * другое одна функция в take_order, поэтому и показано
                    * это одной строкой, а не двумя блоками.
                    *
                    * Чего у машины нет, о том не пишется ничего:
                    * отсутствие строки и есть ответ, а «не возит
                    * контейнеры» у большинства парка было бы шумом в
                    * каждой карточке.
                    */}
                  <p className="mt-2 text-[13px] text-ink">
                    {vehicle.make} ·{' '}
                    {vehicle.vehicle_class === 'TRACTOR'
                      ? m('vehicle.axlesCount', { count: vehicle.axles })
                      : vehicle.vehicle_class === 'TIPPER'
                        ? `${vehicle.body_type ? t.mass.bodies[vehicle.body_type] : ''} · ${m('vehicle.axlesCount', { count: vehicle.axles })}${vehicle.body_volume_m3 ? ` · ${Number(vehicle.body_volume_m3).toLocaleString(t.meta.intl)} m³` : ''}`
                        : `${Number(vehicle.payload_kg).toLocaleString(t.meta.intl)} kg · ${Number(vehicle.ldm).toLocaleString(t.meta.intl)} ldm`}
                    {vehicle.container_feet.length > 0 &&
                      ` · ${t.vehicle.containerFeet}: ${vehicle.container_feet
                        .slice()
                        .sort((a, b) => a - b)
                        .map((n) => m('order.containerSize', { feet: n }))
                        .join(', ')}`}
                  </p>

                  {/*
                    * Оснащение экспресса. Холодильник с просроченным
                    * техосмотром показывается предупреждением, а не
                    * прячется: заказы он не закрывает — сухой груз такая
                    * машина везёт как прежде, — но обещать холод с
                    * недействительной бумагой нельзя.
                    */}
                  {(vehicle.vehicle_class === 'VAN' || vehicle.vehicle_class === 'TRUCK') &&
                    (vehicle.tail_lift || vehicle.side_loading || vehicle.reefer) && (
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        {vehicle.tail_lift && <Badge tone="neutral">{t.vehicle.tailLift}</Badge>}
                        {vehicle.side_loading && (
                          <Badge tone="neutral">{t.vehicle.sideLoading}</Badge>
                        )}
                        {vehicle.reefer && (
                          <Badge
                            tone={
                              vehicle.reefer_inspection_until &&
                              vehicle.reefer_inspection_until < today
                                ? 'warn'
                                : 'info'
                            }
                          >
                            {t.vehicle.reefer} · {vehicle.reefer_inspection_until}
                          </Badge>
                        )}
                      </p>
                    )}
                  {/*
                    * Водитель — из текущей привязки. Машина без водителя
                    * на рейсы не выходит, и сказано это здесь, а не
                    * обнаруживается на столе пустым списком машин.
                    */}
                  {vehicle.driver_name ? (
                    <p className="mt-1 text-[13px] text-ink-muted">
                      {vehicle.driver_name} · {vehicle.languages.join('/')} ·{' '}
                      <Mono>{vehicle.whatsapp}</Mono>
                    </p>
                  ) : (
                    <p className="mt-1 text-[13px] text-warn">{t.drivers.vehicleNoDriver}</p>
                  )}
                  <p className="mt-1 text-xs text-ink-dim">{vehicle.base_city}</p>

                  {vehicle.access === 'PENDING' && (
                    <p className="mt-2 text-[13px] text-warn">{t.fleet.onReview}</p>
                  )}
                  {vehicle.access === 'REJECTED' && (
                    <p className="mt-2 text-[13px] text-danger">
                      {t.fleet.rejectedHint}
                      {vehicle.rejection_reason ? ` ${vehicle.rejection_reason}` : ''}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  {/*
                    * Кнопка открывает форму правки машины (данные, водитель,
                    * документы) — и называется «Muokkaa», а не «Lisätiedot»
                    * (26.11.2026): под чужим именем правку не находили.
                    */}
                  <Button size="sm" onClick={() => toggle(vehicle)} aria-expanded={isOpen(vehicle)}>
                    {isOpen(vehicle) ? t.action.collapse : t.orderEdit.button}
                  </Button>

                  {/*
                    * Продать в рассрочку — кнопкой, а не мелкой ссылкой среди подписей
                    * (22.11.2026: «в разделе машин нигде не выбрать Продать»). Только
                    * одобренная машина и только финской компании — как решает база.
                    */}
                  {installmentsAvailable(country) && vehicle.access === 'APPROVED' && (!vehicle.installment_role || vehicle.installment_role === 'OWNED') && (
                    <a href={`/${locale}/carrier/installments/new?vehicle=${vehicle.id}`} className={buttonClass({ size: 'sm', className: 'w-full' })}>
                      {installmentUiCopy(locale).sell}
                    </a>
                  )}

                  {(vehicle.access === 'DRAFT' || vehicle.access === 'REJECTED') && vehicle.installment_role !== 'SOLD' && (
                    <form action={submitVehicleAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={vehicle.id} />
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        className="w-full"
                        disabled={!documentsOk}
                        title={documentsOk ? undefined : t.fleet.whyClosedNoDocs}
                      >
                        {t.fleet.submitForApproval}
                      </Button>
                    </form>
                  )}

                  {vehicle.access === 'DRAFT' && !vehicle.installment_role && (
                    <form action={deleteDraftVehicleAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={vehicle.id} />
                      <Button type="submit" variant="danger" size="sm" className="w-full">
                        {t.fleet.deleteDraft}
                      </Button>
                    </form>
                  )}
                </div>
                </div>
              </CardBody>
              {isOpen(vehicle) && (
                <div className="border-t border-line p-4">
                  <VehicleForm vehicle={vehicle} drivers={drivers} currentDriverId={driverByVehicle[vehicle.id] ?? null} onClose={close} />
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

function ServiceLink({
  href,
  summary,
}: {
  href: string;
  summary?: { state: string; items: number; openDefects: number; unsafe: boolean; out: string | null };
}) {
  const { t, m } = useI18n();
  const s = t.maintenance;
  const state = summary?.state as keyof typeof s.state | undefined;
  return (
    <>
      <a href={href} className="text-[12px] text-accent hover:underline">
        {s.fleetLink} ›
      </a>
      {/* Вне работы — главный значок: машина сейчас не выходит на рейсы. */}
      {summary?.out && <Badge tone="danger">{`${s.downtime.outNow} · ${s.downtime.reasons[summary.out as keyof typeof s.downtime.reasons] ?? ''}`}</Badge>}
      {summary?.out ? null : summary?.unsafe ? (
        <Badge tone="danger">{s.defects.severities.UNSAFE}</Badge>
      ) : summary && summary.openDefects > 0 ? (
        <Badge tone="warn">{m('maintenance.defectCount', { count: summary.openDefects })}</Badge>
      ) : null}
      {(state === 'OVERDUE' || state === 'SOON') && <Badge tone={state === 'OVERDUE' ? 'danger' : 'warn'}>{s.state[state]}</Badge>}
    </>
  );
}
