'use client';

import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { AddressInput } from '@/components/domain/AddressInput';
import { CabColorPicker } from '@/components/domain/CabColorPicker';
import { isCabColor, PEARL, type CabColor } from '@/lib/fleet/cabColors';
import { hasCabPaint } from '@/lib/fleet/truckPhoto';
import { Button, Card, CardBody, Field, Input, InputMono, Select } from '@/components/ui';
import { saveVehicleAction, type VehicleState } from '@/lib/fleet/actions';
import { useCompanyCountry, useI18n } from '@/lib/i18n/provider';
import type { BodyType, Driver, Vehicle, VehicleClass } from '@/types/db';
import { useKeepOnError } from '@/lib/forms/keepOnError';
import { countryPack } from '@/lib/country';

const initial: VehicleState = { error: null, done: false };

/* Кузова разные (пользователь 28.10.2026): у грузовика — тент, фургон, реф, изотерм, борт, трал…; нуппи — всегда самосвал. */
const CARGO_BODIES: BodyType[] = ['CURTAIN', 'BOX', 'REEFER', 'ISOTHERM', 'FLATBED', 'LOWBED', 'CONTAINER', 'TANK', 'OTHER'];

/**
 * Карточка авто: создание и правка.
 *
 * Правка существенных полей у допущенной машины возвращает её на проверку —
 * это делает триггер в базе, а форма предупреждает об этом заранее, чтобы
 * пропавший допуск не выглядел поломкой.
 */
/**
 * Подписи для выбора осей.
 *
 * Числа те же, что в app.axle_capacity_kg: двухосный берёт 25 тонн,
 * трёхосный 32. Для четырёх и пяти отдельного правила нет, поэтому там
 * остаётся голое число.
 */
const AXLE_LABEL: Record<number, string> = {
  2: '2 · 25 t',
  3: '3 · 32 t',
};

export function VehicleForm({
  vehicle,
  drivers,
  currentDriverId,
  onClose,
}: {
  vehicle: Vehicle | null;
  /** Действующие водители компании — из них выбирается водитель машины. */
  drivers: Pick<Driver, 'id' | 'full_name' | 'phone'>[];
  currentDriverId: string | null;
  onClose: () => void;
}) {
  const { t, m, locale } = useI18n();
  /* Примеры в полях — страны перевозчика: «GD 12345» и «Gdynia» польскому, а не «HKO-441» и «Helsinki». */
  const companyCountry = useCompanyCountry();
  const sample = countryPack(companyCountry).sample;
  const [state, formAction, pending] = useActionState(saveVehicleAction, initial);
  const keepFormAction = useKeepOnError(state);

  /*
   * Класс решает, какая половина карточки видна.
   *
   * У тягача спрашивают оси и контейнерное шасси — то, чем он берёт
   * чужую единицу. У фургона и грузовика единицы нет: груз едет в
   * кузове, и вместо осей нужны килограммы и погрузочные метры, по
   * которым платформа подбирает машину под заказ.
   */
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>(
    vehicle?.vehicle_class ?? 'TRACTOR',
  );
  /* Экспресс — фургон и грузовик для грузоперевозок: у них погрузочные метры. У тягача и самосвала груз считается по осям. */
  const express = vehicleClass === 'VAN' || vehicleClass === 'TRUCK';

  /*
   * Цвет кабины (24.11.2026) — только у классов, у снимков которых есть
   * маска краски (hasCabPaint). Марка и номер нужны живому превью: фото
   * той же марки с этим номером и выбранным цветом.
   */
  const [cabColor, setCabColor] = useState<CabColor>(isCabColor(vehicle?.cab_color) ? vehicle.cab_color : PEARL);
  const [make, setMake] = useState(vehicle?.make ?? '');
  const [plate, setPlate] = useState(vehicle?.plate ?? '');

  /* Дату техосмотра спрашиваем только там, где заявлен холодильник. */
  const [reefer, setReefer] = useState(vehicle?.reefer ?? false);

  /* Закрываем форму после успешного сохранения — в эффекте, а не в рендере. */
  useEffect(() => {
    if (state.done) onClose();
  }, [state.done, onClose]);

  return (
    <Card stripe="info">
      <CardBody>
        <h3 className="mb-4 text-[13px] font-semibold tracking-tight">
          {vehicle ? t.fleet.editVehicle : t.fleet.newVehicle}
        </h3>

        <form {...keepFormAction} action={formAction} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="locale" value={locale} />
          {vehicle && <input type="hidden" name="id" value={vehicle.id} />}
          <input type="hidden" name="current_driver_id" value={currentDriverId ?? ''} />

          <Field label={t.vehicle.class} hint={t.vehicle.classHint} className="sm:col-span-2">
            {(p) => (
              <Select
                {...p}
                name="vehicle_class"
                value={vehicleClass}
                onChange={(e) => setVehicleClass(e.target.value as VehicleClass)}
              >
                <option value="TRACTOR">{t.vehicleClass.TRACTOR}</option>
                <option value="VAN">{t.vehicleClass.VAN}</option>
                <option value="TRUCK">{t.vehicleClass.TRUCK}</option>
                <option value="TIPPER">{t.vehicleClass.TIPPER}</option>
              </Select>
            )}
          </Field>

          <Field label={t.vehicle.plate} required>
            {(p) => (
              <InputMono
                {...p}
                name="plate"
                required
                defaultValue={vehicle?.plate ?? ''}
                onChange={(e) => setPlate(e.target.value)}
                placeholder={sample.plate}
                className="uppercase"
              />
            )}
          </Field>

          <Field label={t.vehicle.make} required>
            {(p) => (
              <Input {...p} name="make" required defaultValue={vehicle?.make ?? ''} onChange={(e) => setMake(e.target.value)} placeholder="Volvo FH" />
            )}
          </Field>

          {hasCabPaint(vehicleClass) && (
            <CabColorPicker
              value={cabColor}
              onChange={setCabColor}
              label={t.vehicle.cabColor}
              hint={t.vehicle.cabColorHint}
              names={t.vehicle.cabColors}
              make={make}
              vehicleClass={vehicleClass}
              plate={plate.trim().toUpperCase()}
              country={companyCountry}
              className="sm:col-span-2"
            />
          )}

          {/*
            * Водитель выбирается из водителей компании, а не вписывается:
            * у него есть телефон-идентификатор, смены и история машин, и
            * живёт он на своей странице. Смена водителя допуска машины не
            * снимает.
            */}
          <Field label={t.vehicle.driver} hint={t.drivers.driverHint} className="sm:col-span-2">
            {(p) =>
              drivers.length === 0 ? (
                <p className="text-[13px] text-warn">
                  {t.drivers.addDriverFirst}{' '}
                  <Link href={`/${locale}/carrier/drivers`} className="underline">
                    {t.drivers.manage}
                  </Link>
                </p>
              ) : (
                <Select {...p} name="driver_id" defaultValue={currentDriverId ?? ''}>
                  <option value="">—</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.full_name} · {d.phone}
                    </option>
                  ))}
                </Select>
              )
            }
          </Field>

          {/*
            * Оси названы вместе с грузоподъёмностью: перевозчик выбирает
            * не число, а то, какие заказы машина сможет брать. Пределы те
            * же, что проверяет база в take_order.
            *
            * У фургона и грузовика вопроса нет: правило «две оси — 25
            * тонн» написано про седельный тягач и к кузову неприменимо.
            */}
          {vehicleClass === 'TRACTOR' && (
            <Field label={t.vehicle.axles} hint={t.vehicle.capacityHint} required>
              {(p) => (
                <Select {...p} name="axles" required defaultValue={String(vehicle?.axles ?? 3)}>
                  {[2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {AXLE_LABEL[n] ?? String(n)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          )}

          {/*
            * Самосвал, кассета, борт: тип кузова и оси грузовика. От осей
            * считается разрешённая масса сцепки (src/lib/fleet/mass.ts).
            */}
          {vehicleClass === 'TRUCK' && (
            <>
              <Field label={t.mass.body}>
                {(p) => (
                  <Select
                    {...p}
                    name="body_type"
                    defaultValue={vehicle?.body_type && CARGO_BODIES.includes(vehicle.body_type) ? vehicle.body_type : ''}
                  >
                    <option value="">{t.mass.bodyNone}</option>
                    {CARGO_BODIES.map((b) => (
                      <option key={b} value={b}>
                        {t.mass.bodies[b]}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label={t.vehicle.axles} hint={t.mass.truckAxlesHint}>
                {(p) => (
                  <Select {...p} name="axles" defaultValue={String(vehicle?.axles ?? 2)}>
                    {[2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </>
          )}

          {/*
            * Самосвал: кузов самосвальный или кассетный (кассетник ходит с
            * прицепом 3–5 осей — прицепы ниже, в «Перевозку и массы»), оси
            * 3–5. Груз — от массы сцепки по осям, без погрузочных метров.
            */}
          {vehicleClass === 'TIPPER' && (
            <>
              {/* Нуппи — грузовик-самосвал: кузов один; кассета — это сцепка «нуппи + прицеп» в конструкторе. */}
              <input type="hidden" name="body_type" value="TIPPER" />
              <Field label={t.mass.volumeM3} hint={t.mass.volumeHint}>
                {(p) => (
                  <InputMono {...p} name="body_volume_m3" inputMode="decimal" defaultValue={vehicle?.body_volume_m3 ?? ''} placeholder="18" />
                )}
              </Field>
              <Field label={t.vehicle.axles} hint={t.vehicle.tipperAxlesHint} required>
                {(p) => (
                  <Select {...p} name="axles" required defaultValue={String(vehicle && vehicle.axles >= 3 ? vehicle.axles : 4)}>
                    {[3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </>
          )}

          {vehicleClass !== 'VAN' && (
            <>
              <Field label={t.mass.grossMax} hint={t.mass.grossMaxHint}>
                {(p) => (
                  <InputMono {...p} name="gross_max_kg" inputMode="numeric" defaultValue={vehicle?.gross_max_kg ?? ''} placeholder="42000" />
                )}
              </Field>
              <Field label={t.mass.tareKg} hint={t.mass.tareHint}>
                {(p) => (
                  <InputMono {...p} name="tare_kg" inputMode="numeric" defaultValue={vehicle?.tare_kg ?? ''} placeholder="15000" />
                )}
              </Field>
              <Field label={t.mass.couplingVehicle} hint={t.mass.couplingVehicleHint}>
                {(p) => (
                  <InputMono
                    {...p}
                    name="coupling_distance_m"
                    inputMode="decimal"
                    defaultValue={vehicle?.coupling_distance_m ?? ''}
                    placeholder={vehicleClass === 'TRACTOR' ? '3,6' : '7,5'}
                  />
                )}
              </Field>
            </>
          )}

          {/*
            * Кузов: килограммы и метры. Оба обязательны и оба участвуют в
            * подборе — take_order сверяет вес заказа с грузоподъёмностью,
            * а погрузочные метры кузова с метрами груза. Незаполненная
            * карточка означала бы машину, которой не достаётся ни один
            * заказ, и понять почему было бы неоткуда.
            */}
          {express && (
            <>
              <Field label={t.mass.innerLength}>
                {(p) => <InputMono {...p} name="inner_length_m" inputMode="decimal" defaultValue={vehicle?.inner_length_m ?? ''} placeholder="7,2" />}
              </Field>
              <Field label={t.mass.innerWidth}>
                {(p) => <InputMono {...p} name="inner_width_m" inputMode="decimal" defaultValue={vehicle?.inner_width_m ?? ''} placeholder="2,48" />}
              </Field>
              <Field label={t.mass.innerHeight}>
                {(p) => <InputMono {...p} name="inner_height_m" inputMode="decimal" defaultValue={vehicle?.inner_height_m ?? ''} placeholder="2,6" />}
              </Field>
              <Field label={t.mass.loadingLabel}>
                {() => (
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {(['TOP', 'SIDE', 'REAR'] as const).map((side) => (
                      <label key={side} className="flex items-center gap-2 text-[13px]">
                        <input type="checkbox" name="loading" value={side} defaultChecked={(vehicle?.loading ?? []).includes(side)} />
                        {t.mass.loading[side]}
                      </label>
                    ))}
                  </div>
                )}
              </Field>
            </>
          )}

          {express && (
            <>
              <Field label={t.vehicle.payload} hint={t.vehicle.payloadHint} required>
                {(p) => (
                  <InputMono
                    {...p}
                    name="payload_kg"
                    required
                    inputMode="numeric"
                    defaultValue={vehicle?.payload_kg ?? ''}
                    placeholder={vehicleClass === 'VAN' ? '1200' : '9500'}
                  />
                )}
              </Field>

              <Field label={t.vehicle.ldm} hint={t.vehicle.ldmHint} required>
                {(p) => (
                  <InputMono
                    {...p}
                    name="ldm"
                    required
                    inputMode="decimal"
                    defaultValue={vehicle?.ldm ?? ''}
                    placeholder={vehicleClass === 'VAN' ? '3,4' : '7,2'}
                  />
                )}
              </Field>

              {/*
                * Оснащение — то, на что смотрит заказчик, выбирая отклик.
                * Требованием заказа оно пока не сделано намеренно: пока
                * таких машин в парке единицы, обязательное требование
                * дало бы заказ, который некому взять.
                */}
              <Field label={t.vehicle.equipment} className="sm:col-span-2">
                {() => (
                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2 text-[13px]">
                      <input
                        type="checkbox"
                        name="tail_lift"
                        value="1"
                        defaultChecked={vehicle?.tail_lift ?? false}
                        className="size-4 accent-[var(--color-accent)]"
                      />
                      {t.vehicle.tailLift}
                    </label>
                    <label className="flex items-center gap-2 text-[13px]">
                      <input
                        type="checkbox"
                        name="side_loading"
                        value="1"
                        defaultChecked={vehicle?.side_loading ?? false}
                        className="size-4 accent-[var(--color-accent)]"
                      />
                      {t.vehicle.sideLoading}
                    </label>
                    <label className="flex items-center gap-2 text-[13px]">
                      <input
                        type="checkbox"
                        name="reefer"
                        value="1"
                        checked={reefer}
                        onChange={(e) => setReefer(e.target.checked)}
                        className="size-4 accent-[var(--color-accent)]"
                      />
                      {t.vehicle.reefer}
                    </label>
                  </div>
                )}
              </Field>

              {/*
                * Заявленный холодильник без даты техосмотра — обещание,
                * которое нечем проверить. Того же требует ограничение в
                * базе; здесь оно лишь показано человеку вовремя.
                */}
              {reefer && (
                <Field
                  label={t.vehicle.reeferUntil}
                  hint={t.vehicle.reeferUntilHint}
                  required
                  className="sm:col-span-2"
                >
                  {(p) => (
                    <Input
                      {...p}
                      type="date"
                      name="reefer_inspection_until"
                      required
                      defaultValue={vehicle?.reefer_inspection_until ?? ''}
                    />
                  )}
                </Field>
              )}
            </>
          )}

          {/*
            * Шасси под контейнеры — рядом с осями, а не среди примет
            * машины: и то и другое отвечает на вопрос «какие заказы эта
            * машина сможет взять», и проверяет их одна и та же функция в
            * take_order.
            *
            * Флажки, а не выпадающий список: длины не исключают друг
            * друга, и «двадцатка и сороковка» — обычный случай, а не
            * редкость. Пусто означает, что машина контейнеры не возит, и
            * это умолчание для всего существующего парка.
            */}
          {vehicleClass === 'TRACTOR' && (
          <Field label={t.vehicle.containerFeet} hint={t.vehicle.containerFeetHint}>
            {() => (
              <div className="flex flex-wrap gap-3">
                {[20, 30, 40, 45].map((size) => (
                  <label key={size} className="flex items-center gap-2 text-[13px]">
                    <input
                      type="checkbox"
                      name="container_feet"
                      value={size}
                      defaultChecked={vehicle?.container_feet?.includes(size) ?? false}
                      className="size-4 accent-[var(--color-accent)]"
                    />
                    {m('order.containerSize', { feet: size })}
                  </label>
                ))}
              </div>
            )}
          </Field>
          )}

          <Field label={t.vehicle.adr} hint={t.vehicle.adrHint}>
            {(p) => (
              <label className="flex items-center gap-2.5 text-[13px]">
                <input
                  id={p.id}
                  type="checkbox"
                  name="adr"
                  value="1"
                  defaultChecked={vehicle?.adr ?? false}
                  className="size-4 accent-[var(--color-accent)]"
                />
                {t.vehicle.adrHas}
              </label>
            )}
          </Field>

          <Field label={t.vehicle.euro} required>
            {(p) => (
              <Select {...p} name="euro_class" required defaultValue={vehicle?.euro_class ?? 'EURO_6'}>
                <option value="EURO_6">Euro 6</option>
                <option value="EURO_5">Euro 5</option>
                <option value="EURO_4">Euro 4</option>
              </Select>
            )}
          </Field>

          {/*
            * База — подсказка адреса, а не свободный текст.
            *
            * Списка из шести городов здесь когда-то не стало по верной
            * причине: он не давал перевозчику из Раумы или Оулу указать
            * свою базу вовсе. Но свободный текст набирают руками, и в
            * боевой базе лежит «Heslinki» — по такому полю нельзя ни
            * сверить, ни нарисовать.
            *
            * Подсказка решает обе задачи разом: перевозчик указывает
            * любой город Европы, а платформа получает координату и
            * одинаковое написание. По ним заказчик видит в своём
            * кабинете, есть ли рядом транспорт.
            */}
          <Field label={t.vehicle.base} hint={t.vehicle.baseHint} required className="sm:col-span-2">
            {(p) => (
              <AddressInput
                {...p}
                name="base_city"
                required
                cityLevel
                defaultValue={vehicle?.base_city ?? ''}
                defaultChosen={
                  vehicle?.base_lat != null && vehicle?.base_lon != null
                    ? {
                        address: vehicle.base_city,
                        city: vehicle.base_city,
                        country: vehicle.base_country,
                        position: { lat: vehicle.base_lat, lon: vehicle.base_lon },
                        score: 100,
                        precise: true,
                      }
                    : null
                }
                placeholder={sample.city}
              />
            )}
          </Field>

          {vehicle?.access === 'APPROVED' && (
            <p className="rounded-control border border-warn/35 bg-warn/10 px-3 py-2 text-[13px] text-warn sm:col-span-2">
              {t.fleet.onReview}
            </p>
          )}

          {state.error && (
            <p role="alert" className="text-[13px] text-danger sm:col-span-2">
              {state.error}
            </p>
          )}

          <div className="flex gap-2 sm:col-span-2">
            <Button type="button" onClick={onClose} className="flex-1">
              {t.action.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={pending}
              className="flex-[2]"
            >
              {t.action.save}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
