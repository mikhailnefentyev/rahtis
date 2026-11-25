'use client';

import { startTransition, useActionState, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Field,
  Input,
  InputMono,
  Mono,
  Select,
  SectionTitle,
  Textarea,
} from '@/components/ui';
import type { ChosenAddress } from '@/components/domain/AddressInput';
import { isValidContainerNumber } from '@/lib/containerNumber';
import { ownOrderAction, publishOrderAction, type PublishState } from '@/lib/orders/actions';
import { priceGuideAction, type PriceGuide } from '@/lib/orders/priceGuide';
import {
  SEMI_LDM,
  SITE_PRICINGS,
  TIPPER_CONFIGS,
  isSemiFeature,
  stopTitle,
  type HaulKind,
  type SemiFeature,
  type SitePricingKind,
} from '@/lib/orders/haul';
import { MATERIALS } from '@/lib/sites/work';
import { computeRouteAction, type RouteState } from '@/lib/routing/actions';
import { useCompanyCountry, useI18n } from '@/lib/i18n/provider';
import { countryPack } from '@/lib/country';
import { StopFields, type StopDefaults } from './StopFields';
import type { CarrierClient, KnownVehicle, OrderStop, OwnVehicle, ShipperOrder, StopRole } from '@/types/db';
import { DispatchPicker } from './DirectPanel';
import { OwnPicker } from '../../carrier/own/OwnPicker';
import type { EmailDraftInfo } from '@/lib/inbound/load';
import { OrderImport } from './OrderImport';
import type { DraftStop, OrderDraft } from '@/lib/orders/importDraft';
import { cn } from '@/lib/cn';
import { useDocsBlocked } from '@/lib/forwarders/DocsGateProvider';
import { asCurrency, CURRENCIES, type Currency } from '@/lib/money/currency';
import { pricingModeOf, type PricingMode } from '@/lib/orders/quote';

const initial: PublishState = { error: null, ref: null };

type Extra = { key: number; role: 'EXTRA_LOAD' | 'EXTRA_UNLOAD' };

/**
 * Форма публикации заказа.
 *
 * По ТЗ §5 это одна форма, а не пошаговый мастер: заказчик видит весь
 * маршрут целиком и добавляет необязательные части кнопками.
 *
 * Поля самих точек живут в StopFields — одна разметка на все шесть ролей.
 * Здесь остаётся только то, что относится к заказу целиком, и порядок,
 * в котором точки идут по маршруту.
 */

/**
 * Заказ, который повторяют.
 *
 * Повтор нужен там, где рейсы однотипные: тот же порт, тот же маршрут,
 * другой прицеп. На тридцати единицах в день узкое место не поиск, а
 * ввод, и заполнять двадцать полей заново ради смены номера — самая
 * дорогая работа в кабинете.
 */
export type OrderTemplate = { order: ShipperOrder; stops: OrderStop[] };

/**
 * Что из точки переносится, а что нет.
 *
 * Даты не переносятся намеренно: повторяют рейс на другой день, и
 * подставленное прошлое число — это приглашение опубликовать заказ на
 * вчера. Пустое поле честнее: его видно и его нельзя не заметить.
 *
 * Всё остальное — адрес, площадка, получатель, контакт, вес, пломба,
 * инструкции — переносится: это и есть то, ради чего повторяют.
 */
function stopDefaults(stop: OrderStop | undefined): StopDefaults {
  if (!stop) return {};
  return {
    place_name: stop.place_name ?? '',
    company: stop.company_name ?? '',
    address: stop.address ?? '',
    contact: stop.contact_name ?? '',
    phone: stop.contact_phone ?? '',
    consignee: stop.consignee ?? '',
    weight: stop.cargo_weight_kg ? String(stop.cargo_weight_kg / 1000) : '',
    seal: stop.seal_required === null ? '' : stop.seal_required ? 'yes' : 'no',
    ref: stop.external_ref ?? '',
    note: stop.note ?? '',
    trailer_loaded: stop.trailer_loaded === null ? '' : stop.trailer_loaded ? 'yes' : 'no',
  };
}

/** Координата точки в том виде, в каком её отдаёт подсказка адреса. */
function stopChosen(stop: OrderStop | undefined): ChosenAddress | null {
  if (!stop || stop.lat === null || stop.lon === null) return null;
  return {
    address: stop.address ?? '',
    city: stop.city ?? null,
    country: stop.country ?? null,
    position: { lat: stop.lat, lon: stop.lon },
    score: stop.geocode_score ?? 100,
    precise: true,
  };
}

/** Точка черновика из письма — в тех же ключах, что повтор. */
function draftDefaults(stop: DraftStop | null | undefined): StopDefaults {
  if (!stop) return {};
  return {
    place_name: stop.address.placeName,
    company: stop.company,
    address: stop.chosen?.address ?? stop.address.text,
    date: stop.date,
    time: stop.time,
    contact: stop.contact,
    phone: stop.phone,
    weight: stop.weight,
    ref: stop.ref,
    note: stop.note,
  };
}

/*
 * Роль DELIVERY форма не создаёт: выгрузки добавляются кнопкой и
 * приезжают как EXTRA_UNLOAD. Повторяя старый заказ с DELIVERY, мы
 * переводим её в ту роль, которой форма умеет выражать то же самое.
 */
function repeatableRole(role: StopRole): 'EXTRA_LOAD' | 'EXTRA_UNLOAD' | null {
  if (role === 'EXTRA_LOAD') return 'EXTRA_LOAD';
  if (role === 'EXTRA_UNLOAD' || role === 'DELIVERY') return 'EXTRA_UNLOAD';
  /*
   * Продолжение рейса форма выразить не умеет: кнопок у неё две —
   * выгрузка и загрузка. Молча выбросить такую точку нельзя, поэтому
   * повтор о ней прямо предупреждает, а не делает вид, что перенёс.
   */
  return null;
}

type OrderFormProps = {
  onPublished: () => void;
  /* Следующий заказ сразу из плашки «julkaistu» — без её закрытия. */
  onNew?: () => void;
  template?: OrderTemplate;
  /** Знакомые машины — для прямого назначения вместо стола. */
  knownVehicles: KnownVehicle[];
  /**
   * Свой рейс перевозчика: та же форма, но вместо стола — клиент
   * перевозчика и его машина, а цена — только для его отчёта.
   */
  own?: { clients: CarrierClient[]; vehicles: OwnVehicle[]; trailers?: { id: string; plate: string; kind: string; body_type: string | null }[]; homeCountry?: string };
  /** Открыть сразу с панелью «из текста или PDF» (кнопка рядом с «новый рейс»). */
  importOpen?: boolean;
  /** Черновик из пересланного письма: форма заполнена, после публикации черновик закрывается. */
  emailDraft?: EmailDraftInfo | null;
  /** Под запрос свободного места (?space=): черновик мимо стола и запрос этому месту. */
  capacityOfferId?: string | null;
};

/**
 * Форма и «Luo tekstistä tai PDF:stä» над ней.
 *
 * Черновик из письма открывает ту же форму заново (новый key): все поля
 * формы берут значения при монтировании, как у повтора заказа, и
 * пересоздать форму честнее, чем дотягиваться до каждого поля. Черновик
 * заменяет повтор — это разные источники одного и того же.
 */
export function OrderForm(props: OrderFormProps) {
  const [draft, setDraft] = useState<OrderDraft | null>(props.emailDraft?.draft ?? null);
  const [version, setVersion] = useState(0);
  return (
    <OrderFormInner
      key={version}
      {...props}
      template={draft ? undefined : props.template}
      draft={draft}
      onDraft={(next) => {
        setDraft(next);
        setVersion((v) => v + 1);
      }}
    />
  );
}

function OrderFormInner({
  onPublished,
  onNew,
  template,
  knownVehicles,
  own,
  importOpen = false,
  emailDraft = null,
  capacityOfferId = null,
  draft,
  onDraft,
}: OrderFormProps & { draft: OrderDraft | null; onDraft: (draft: OrderDraft) => void }) {
  const { t, m, f, locale } = useI18n();
  /*
   * Экспедитор без принятых документов (11.11.2026): форма сохраняет
   * черновик вместо публикации. Свой рейс перевозчика и запрос места —
   * своими путями.
   */
  const docsBlocked = useDocsBlocked() && !own && !capacityOfferId;
  /* Что заполнил разбор письма — подсвечивается. */
  const aiFilled = useMemo(() => new Set(draft?.filled ?? []), [draft]);
  const ai = (key: string) => (aiFilled.has(key) ? 'ai-filled' : undefined);
  const aiStop = (slot: string) => (field: string) => aiFilled.has(`${slot}.${field}`);
  /* Примеры адресов — страны компании: польскому перевозчику не «Satamakatu 1, Hanko». */
  const sample = countryPack(useCompanyCountry()).sample;
  const [state, formAction, pending] = useActionState(own ? ownOrderAction : publishOrderAction, initial);

  /*
   * Что тянут — вторая ось рядом с типом рейса.
   *
   * Форма рейса у контейнера та же, что у перецепа: забрали единицу,
   * отработали точки, оставили. Меняются только подписи и то, чем
   * единица описывается: у полуприцепа тип и регистрационный номер, у
   * контейнера длина в футах и номер по ISO 6346.
   */
  const origin = template?.order;
  const originStops = useMemo(
    () => [...(template?.stops ?? [])].sort((a, b) => a.sequence - b.sequence),
    [template],
  );
  const originPickup = originStops.find((s) => s.role === 'PICKUP');
  const originReturn = originStops.find((s) => s.role === 'TRAILER_RETURN');
  const originDelivery = originStops.find((s) => s.role === 'DELIVERY');
  const originWork = originStops.filter((s) => repeatableRole(s.role) !== null);

  /* Свободное место — только груз в кузове: по умолчанию грузовик, а не перецеп. */
  const [haulKind, setHaulKind] = useState<HaulKind>(draft?.haulKind ?? origin?.haul_kind ?? (capacityOfferId ? 'TRUCK' : 'TRAILER'));
  const container = haulKind === 'CONTAINER';
  /*
   * Номер контейнера проверяется по контрольной цифре ISO 6346 прямо при
   * вводе: опечатка — это чужой контейнер в терминале. Номер прицепа
   * контрольной цифры не имеет, его поле остаётся свободным.
   */
  const [unitPlate, setUnitPlate] = useState(draft?.unitPlate ?? '');
  /*
   * Прямой заказ уходит одной машине, а не всем перевозчикам региона, —
   * подпись кнопки «näkyy alueen kuljetusliikkeille» там была неправдой.
   */
  const [direct, setDirect] = useState(false);
  const containerNumberError =
    container && unitPlate.trim().length >= 11 && !isValidContainerNumber(unitPlate)
      ? t.orderForm.containerNumberInvalid
      : undefined;

  /*
   * Экспресс — ветка, а не разновидность перецепа.
   *
   * У фургона и грузовика нет единицы, которую забирают и возвращают:
   * груз едет внутри машины. Поэтому от этого одного признака зависит
   * половина формы — какие секции показаны, какие поля обязательны и
   * какая форма рейса уезжает в базу. Сама проверка живёт в базе
   * (app.haul_carries_unit); здесь её зеркало, и оно должно называться
   * так же ясно, иначе на следующей единице придётся искать по файлу
   * семь разных условий.
   */
  const express = haulKind === 'VAN' || haulKind === 'TRUCK' || haulKind === 'SEMI' || haulKind === 'TIPPER';
  /* Фура: полный полуприцеп 13,6 м — метры по умолчанию полные, пометки к полуприцепу. */
  const semi = haulKind === 'SEMI';
  /* Стройка: груз едет в машине (точки как у экспресса), но меряется тоннами и кубами, а платят по часам, рейсам или тоннам. */
  const tipper = haulKind === 'TIPPER';
  const [tipperConfig, setTipperConfig] = useState<string>(origin?.tipper_config ?? 'TRUCK');
  const [sitePricing, setSitePricing] = useState<string>(origin?.site_pricing ?? 'HOUR');
  const [siteRate, setSiteRate] = useState(origin?.site_rate_cents ? String(origin.site_rate_cents / 100).replace('.', ',') : '');
  const [plannedQty, setPlannedQty] = useState(origin?.planned_qty ? String(origin.planned_qty).replace('.', ',') : '');
  const [semiFeatures, setSemiFeatures] = useState<SemiFeature[]>(
    (origin?.semi_features ?? []).filter(isSemiFeature),
  );

  const [feet, setFeet] = useState(draft?.containerFeet || (origin?.container_feet ? String(origin.container_feet) : '40'));
  const [ldm, setLdm] = useState(
    draft
      ? draft.ldm || (draft.haulKind === 'SEMI' ? String(SEMI_LDM).replace('.', ',') : '')
      : origin?.ldm
        ? String(origin.ldm).replace('.', ',')
        : '',
  );

  /*
   * Пока делаем только перецеп (irtoperä).
   *
   * Его форма: забрали прицеп где-то → сколько угодно загрузок и выгрузок
   * в любом порядке → отцепили. Кругорейс по форме тот же самый — забрать
   * прицеп на терминале, загрузиться, выгрузиться, отцепить, — поэтому
   * отдельного типа для него не нужно: разница выражается набором
   * действий, а не пунктом в списке. Контейнер идёт по той же форме, и
   * это ещё одна причина не заводить под него тип рейса.
   */
  const [extras, setExtras] = useState<Extra[]>(() =>
    draft
      ? draft.extras.map((extra, i) => ({ key: i + 1, role: extra.role }))
      : originWork.map((stop, i) => ({ key: i + 1, role: repeatableRole(stop.role)! })),
  );
  /*
   * Точки, которые повтор перенести не смог. Сейчас это только
   * продолжение рейса: у формы для него нет поля. Считаем их, чтобы
   * сказать об этом человеку, а не потерять молча.
   */
  const skipped = originStops.filter(
    (stop) =>
      stop.role !== 'PICKUP' && stop.role !== 'TRAILER_RETURN' && repeatableRole(stop.role) === null,
  ).length;

  const [distance, setDistance] = useState(origin?.distance_km ? String(origin.distance_km) : '');
  const [rate, setRate] = useState(
    draft ? draft.rate : origin?.rate_cents ? String(origin.rate_cents / 100).replace('.', ',') : '',
  );
  /* Цена: фиксированная или за км (итог = ставка × пробег, при правке маршрута пересчитывается). */
  /* Запрос цены (25.11.2026): цену предлагают перевозчики — только общий стол, не свой рейс и не свободное место. */
  const [pricing, setPricing] = useState<PricingMode>(
    origin?.pricing_mode === 'PER_KM' || (origin?.pricing_mode === 'QUOTE' && !own && !capacityOfferId)
      ? pricingModeOf(origin.pricing_mode)
      : 'FIXED',
  );
  const quote = pricing === 'QUOTE';
  const [perKmRate, setPerKmRate] = useState(
    origin?.rate_per_km_cents ? String(origin.rate_per_km_cents / 100).replace('.', ',') : '',
  );

  /*
   * Валюта цены. С 6.11.2026 каждый заказ — договор напрямую с
   * перевозчиком, стороны договариваются сами: по умолчанию валюта
   * компании (у своего рейса — она же или выбранная).
   */
  /* Повтор старого заказа RAHTIS (евро) не навязывает евро — там валюта компании. */
  const originCurrency = own || origin?.currency !== 'EUR' ? origin?.currency : undefined;
  const [currency, setCurrency] = useState<Currency>(
    asCurrency(draft?.currency ?? originCurrency ?? f.currency, f.currency),
  );
  const orderCurrency: Currency = currency;

  /*
   * Координаты выбранных адресов, по слотам маршрута. Ключ слота живёт
   * столько же, сколько блок формы: у доп.точек это их собственный key,
   * поэтому удаление второй точки не сдвигает координаты третьей.
   */
  /*
   * Координаты слотов маршрута.
   *
   * При повторе они заполняются сразу, а не ждут выбора из подсказки.
   * Подставить их только в скрытые поля было недостаточно: форма считает
   * километраж и решает, можно ли публиковать, по этому состоянию, а не
   * по разметке. С заполненными полями и пустым состоянием повторённый
   * заказ выглядел готовым и не публиковался — худший вид поломки.
   */
  const [coords, setCoords] = useState<Record<string, ChosenAddress | null>>(() => {
    if (draft) {
      const seed: Record<string, ChosenAddress | null> = {
        pickup: draft.pickup?.chosen ?? null,
        delivery: draft.delivery?.chosen ?? null,
        ret: draft.ret?.chosen ?? null,
      };
      draft.extras.forEach((extra, i) => {
        seed[`extra-${i + 1}`] = extra.stop.chosen ?? null;
      });
      return seed;
    }
    if (!template) return {};
    const seed: Record<string, ChosenAddress | null> = {
      pickup: stopChosen(originPickup),
      delivery: stopChosen(originDelivery),
      ret: stopChosen(originReturn),
    };
    originWork.forEach((stop, i) => {
      seed[`extra-${i + 1}`] = stopChosen(stop);
    });
    return seed;
  });
  const [route, setRoute] = useState<Extract<RouteState, { ok: true }> | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routing, setRouting] = useState(false);

  /*
   * Расчёт предлагает километраж, но не владеет им. Как только заказчик
   * правит поле руками, источником становится он: ставка считается от
   * distance_km, и молча вернуть туда своё число значило бы изменить цену
   * уже принятого решения.
   */
  const [source, setSource] = useState<'MANUAL' | 'AUTO'>('MANUAL');

  const onChosen = useCallback(
    (slot: string) => (chosen: ChosenAddress | null) => {
      setCoords((prev) => ({ ...prev, [slot]: chosen }));
      /* Маршрут посчитан по прежним точкам — он устарел. */
      setRoute(null);
    },
    [],
  );

  /*
   * Слоты маршрута в порядке рейса.
   *
   * У перецепа это забор, действия, отцепка. У экспресса — два адреса и
   * всё: груз забрали здесь, привезли туда. Промежуточные точки ему не
   * запрещены в принципе, но заводить их до первого такого заказа
   * значило бы усложнить форму ради воображаемого случая.
   */
  const slots = useMemo(
    () => (express ? ['pickup', 'delivery'] : ['pickup', ...extras.map((e) => `extra-${e.key}`), 'ret']),
    [express, extras],
  );

  /*
   * Точки в порядке маршрута — том же, в каком их читают в кабине и в
   * каком они уходят в create_order.
   */
  const routePoints = useMemo(
    () =>
      slots
        .map((slot) => coords[slot]?.position)
        .filter((p): p is { lat: number; lon: number } => Boolean(p)),
    [coords, slots],
  );

  /*
   * Считать можно только когда координаты есть у ВСЕХ точек.
   *
   * Раньше здесь стояло «хотя бы у двух», и точка без координат просто
   * выпадала из расчёта. Маршрут получался короче настоящего, а бейдж
   * говорил «рассчитано для грузовика» — то есть заказ уезжал с
   * километражом, посчитанным в обход одной из выгрузок, и ставка за
   * километр считалась не от того рейса, который поедет.
   *
   * Набранный руками адрес координат не имеет, и это не повод посчитать
   * без него: маршрут по неполному набору точек не короче настоящего, а
   * просто другой. Форма в таком случае говорит, что пробег нужно указать
   * самому.
   */
  const canRoute = slots.length >= 2 && routePoints.length === slots.length;

  /*
   * Какие точки мешают посчитать — по именам, а не «где-то не хватает».
   *
   * При четырёх-шести адресах подсказка «выберите адреса из списка» не
   * говорит, какие именно: заказчик видит заполненную форму и не знает,
   * куда смотреть. Список ролей отвечает на этот вопрос сразу, а порядок
   * в нём тот же, что на экране.
   */
  const unresolved = useMemo(
    () =>
      slots
        .filter((slot) => !coords[slot]?.position)
        .map((slot) => {
          if (slot === 'pickup') return stopTitle(t, 'PICKUP', haulKind);
          if (slot === 'delivery') return t.stopKind.DELIVERY;
          if (slot === 'ret') return stopTitle(t, 'TRAILER_RETURN', haulKind);
          const extra = extras.find((e) => `extra-${e.key}` === slot);
          return extra ? t.stopKind[extra.role] : slot;
        }),
    [slots, coords, extras, t, haulKind],
  );

  /*
   * Отпечаток набора точек. По нему решается, нужен ли пересчёт: массив
   * пересобирается при каждом изменении координат, а маршрут зависит
   * только от самих значений и их порядка.
   */
  const pointsKey = routePoints.map((p) => `${p.lat},${p.lon}`).join(';');

  /*
   * Профиль грузовика — по стране забора.
   *
   * Раньше здесь стояла жёсткая 'FI', и пока платформа работала по
   * Финляндии, это было верно. Норвежский рейс так посчитался бы по
   * финской сцепке: из всех параметров поставщик учитывает высоту, и
   * машину провело бы под мостами по чужим нормам.
   */
  const pickupCountry = coords.pickup?.country ?? null;

  /*
   * Пробег считается сам, как только известны две точки. Кнопки нет
   * намеренно: заказчик заполняет адреса и вводит ставку, а километраж —
   * это следствие маршрута, а не отдельное решение. Лишнее нажатие здесь
   * означало бы, что можно опубликовать заказ с непосчитанным пробегом.
   *
   * Задержка нужна на случай, когда адреса правят подряд: маршрут стоит
   * денег за вызов, и считать промежуточные состояния незачем.
   */
  useEffect(() => {
    if (!canRoute) return;

    const timer = setTimeout(async () => {
      setRouting(true);
      setRouteError(null);

      const result = await computeRouteAction(routePoints, pickupCountry ?? 'FI', locale);

      setRouting(false);
      if (!result.ok) {
        setRouteError(result.error);
        setRoute(null);
        return;
      }

      setRoute(result);
      setDistance(String(result.km));
      setSource('AUTO');
    }, 500);

    return () => clearTimeout(timer);
    /* routePoints выводится из pointsKey — сравнивать нужно значения. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointsKey, canRoute, locale, pickupCountry]);

  /*
   * Маршрут действителен, только пока набор точек полон.
   *
   * Стоит добавить блок с ещё не выбранным адресом, и посчитанное раньше
   * перестаёт быть про этот рейс. Стирать его из состояния не нужно —
   * достаточно перестать им пользоваться: вернётся полный набор, вернётся
   * и линия. Число в поле пробега при этом остаётся, но перестаёт
   * называться расчётом: с этой минуты за него отвечает человек.
   */
  const liveRoute = canRoute ? route : null;
  const liveSource = canRoute ? source : 'MANUAL';

  /* Ставка за километр — подсказка при вводе, в базе не хранится. */
  const km = Number.parseInt(distance.replace(/\D/g, ''), 10);
  const euros = Number.parseFloat(rate.replace(/\s/g, '').replace(',', '.'));
  const perKmEuros = Number.parseFloat(perKmRate.replace(/\s/g, '').replace(',', '.'));
  const perKmTotal =
    pricing === 'PER_KM' && Number.isFinite(km) && km > 0 && Number.isFinite(perKmEuros) && perKmEuros > 0
      ? Math.max(1, Math.round(perKmEuros * 100 * km))
      : null;
  const perKm =
    Number.isFinite(km) && km > 0 && Number.isFinite(euros) && euros > 0
      ? `${f.moneyPerKm(Math.round(euros * 100), km, orderCurrency)}/${t.unit.km}`
      : '';

  /*
   * Подсказка цены: похожие выполненные рейсы той же единицы. Спрашивается
   * с задержкой, когда пробег перестал меняться; нет данных — молчим.
   */
  const [guide, setGuide] = useState<PriceGuide | null>(null);
  useEffect(() => {
    const timer = setTimeout(async () => {
      setGuide(!own && Number.isFinite(km) && km > 0 ? await priceGuideAction(haulKind, km) : null);
    }, 600);
    return () => clearTimeout(timer);
  }, [haulKind, km, own]);
  /* Справочник цен — по рейсам в евро; к цене в кронах или злотых он не применим. */
  const shownGuide = orderCurrency === 'EUR' ? guide : null;
  const lowRate = shownGuide !== null && Number.isFinite(euros) && euros > 0 && euros * 100 < shownGuide.median * 0.8;

  if (state.ref && state.held) {
    const held = state.held;
    return (
      <Card stripe={held.requestError ? 'warn' : 'ok'}>
        <CardBody className="flex flex-wrap items-center gap-3">
          <Badge tone={held.requestError ? 'warn' : 'ok'}>{t.capacity.heldSaved}</Badge>
          <Mono className="text-[13px]">{state.ref}</Mono>
          <span className="text-[13px] text-ink-muted">
            {held.requestError ? t.capacity.requestNotSent.replace('{reason}', held.requestError) : t.capacity.requestSent}
          </span>
          <a href={`/${locale}/shipper/capacity?order=${held.orderId}`} className="text-[13px] text-accent hover:underline">
            {t.capacity.shipperTitle}
          </a>
          <Button size="sm" onClick={onPublished} className="ml-auto">
            {t.action.close}
          </Button>
        </CardBody>
      </Card>
    );
  }

  if (state.ref) {
    return (
      <Card stripe="ok">
        <CardBody className="flex flex-wrap items-center gap-3">
          <Badge tone="ok">{own ? t.own.sent : state.draft ? t.docsGate.draftSaved : t.orderForm.published}</Badge>
          <Mono className="text-[13px]">{state.ref}</Mono>
          {onNew && (
            <Button size="sm" variant="primary" onClick={onNew} className="ml-auto">
              {t.orders.newOrder}
            </Button>
          )}
          <Button size="sm" onClick={onPublished} className={onNew ? undefined : 'ml-auto'}>
            {t.action.close}
          </Button>
        </CardBody>
      </Card>
    );
  }

  return (
    <>
    {/*
      * Письмо или PDF заказа → эта же форма, заполненная. Снаружи формы:
      * у панели своя форма, а вложенные формы HTML не допускает. У повтора
      * свой источник — там панели нет.
      */}
    {!template && (
      <div className="mb-4">
        <OrderImport onDraft={onDraft} defaultOpen={importOpen && !draft} />
      </div>
    )}
    <form
      action={formAction}
      /*
       * Отправка — руками, а не через action формы: после действия React
       * сбрасывает форму, и при отказе сервера пропадало всё, что не держит
       * состояние, — компания на выгрузке, контакты, время, заметки, выбор
       * в списках (прогон 12.10.2026). Вызов из перехода форму не трогает;
       * action остаётся для отправки до загрузки скрипта.
       */
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="flex flex-col gap-4"
    >
      {/*
        * Повтор говорит, что он повтор, и что в нём осталось пустым.
        *
        * Без этой строки человек, открывший заполненную форму, не поймёт,
        * почему даты пусты, а номер прицепа стёрт, — и решит, что форма
        * потеряла данные. Пустые они намеренно: даты у нового рейса свои,
        * а номер прицепа — это конкретное железо, и переносить его значит
        * почти наверняка отправить водителя не за тем.
        */}
      {template && (
        <p className="rounded-control border border-accent-line bg-accent-wash px-3 py-2 text-[13px] text-ink-muted">
          {m('orderForm.repeatedFrom', { ref: template.order.ref })}
          {skipped > 0 ? ` ${m('orderForm.repeatSkipped', { count: skipped })}` : ''}
        </p>
      )}
      {emailDraft && (
        <p className="rounded-control border border-line bg-surface px-3 py-2 text-[13px] text-ink-muted">
          {t.emailInbox.formSource
            .replace('{subject}', emailDraft.subject || '—')
            .replace('{from}', emailDraft.from)
            .replace('{date}', f.dateTime(emailDraft.receivedAt))}
          {!emailDraft.draft && ` ${t.emailInbox.formUnread}`}
        </p>
      )}
      {draft && (
        <div className="flex flex-col gap-1.5 rounded-control border border-accent-line bg-accent-wash px-3 py-2.5 text-[13px] text-ink">
          <p>
            {t.orderImport.filledBanner}{' '}
            <span className="text-ink-muted">
              {t.orderImport.confidence}: {t.orderImport.confidenceLevels[draft.confidence]}
            </span>
          </p>
          {(draft.missing.length > 0 || draft.foreignPrice) && (
            <div>
              <p className="font-semibold">{t.orderImport.missingTitle}</p>
              <ul className="mt-1 list-disc pl-5 text-ink-muted">
                {draft.missing.map((key) => (
                  <li key={key}>{t.orderImport.missing[key]}</li>
                ))}
                {draft.foreignPrice && <li>{t.orderImport.foreignPrice.replace('{price}', draft.foreignPrice)}</li>}
              </ul>
            </div>
          )}
        </div>
      )}
      <input type="hidden" name="locale" value={locale} />
      {emailDraft && <input type="hidden" name="email_draft_id" value={emailDraft.id} />}
      {capacityOfferId && <input type="hidden" name="capacity_offer_id" value={capacityOfferId} />}
      {docsBlocked && <input type="hidden" name="save_draft" value="1" />}

      {/*
       * Кэш маршрута уезжает вместе с заказом: пересчитывать его при
       * каждом показе карточки значило бы платить за один и тот же
       * маршрут снова и снова.
       */}
      <input type="hidden" name="distance_source" value={liveSource} />
      <input type="hidden" name="distance_auto_km" value={liveRoute?.km ?? ''} />
      <input type="hidden" name="route_geometry" value={liveRoute?.geometry ?? ''} />
      <input
        type="hidden"
        name="route_bounds"
        value={liveRoute ? JSON.stringify(liveRoute.bounds) : ''}
      />
      <input type="hidden" name="route_fingerprint" value={liveRoute?.fingerprint ?? ''} />
      <input
        type="hidden"
        name="route_legs"
        value={liveRoute ? JSON.stringify(liveRoute.legs) : ''}
      />

      <Card>
        <CardBody className="grid gap-4 sm:grid-cols-3">
          {/*
            * Тип рейса не выбирают — он следует из единицы.
            *
            * У перецепа и контейнера форма одна: забрать железо,
            * отработать точки, оставить. Кругорейс по форме тот же самый,
            * и разница выражается набором действий, а не пунктом списка.
            * У экспресса выбора нет тем более: забрать в одном месте и
            * привезти в другое — это рейс в один конец по определению.
            * Ту же подстановку делает и база: клиенту решать здесь нечего.
            */}
          <input type="hidden" name="order_type" value={express ? 'ONE_WAY' : 'TRAILER_SWAP'} />
          <div>
            <p className="label-micro">{t.orderForm.type}</p>
            <p className="mt-1.5 text-[13px] font-semibold text-ink">
              {express ? t.orderType.ONE_WAY : t.orderType.TRAILER_SWAP}
            </p>
          </div>

          {/*
            * Единица выбирается здесь, рядом с типом рейса, а не в блоке
            * груза: от неё зависит, как называются поля ниже и какие
            * секции вообще есть, и человек должен решить это до того, как
            * начнёт их заполнять.
            */}
          <Field label={t.orderForm.haulKind} className={ai('haulKind')}>
            {(p) => (
              <Select
                {...p}
                name="haul_kind"
                value={haulKind}
                onChange={(e) => {
                  const next = e.target.value as HaulKind;
                  setHaulKind(next);
                  if (next === 'SEMI' && !ldm) setLdm(String(SEMI_LDM).replace('.', ','));
                }}
              >
                <option value="TRAILER">{t.haulKind.TRAILER}</option>
                <option value="CONTAINER">{t.haulKind.CONTAINER}</option>
                <option value="VAN">{t.vehicleClass.VAN}</option>
                <option value="TRUCK">{t.vehicleClass.TRUCK}</option>
                <option value="SEMI">{t.haulKind.SEMI}</option>
                <option value="TIPPER">{t.haulKind.TIPPER}</option>
              </Select>
            )}
          </Field>

          <Field label={t.orderForm.shipperRef} hint={t.orderForm.shipperRefHint} className={ai('shipperRef')}>
            {(p) => <InputMono {...p} name="shipper_ref" defaultValue={draft?.shipperRef ?? ''} placeholder="BF-2026-0912" />}
          </Field>
        </CardBody>
      </Card>

      {/* ── Забор: прицеп с площадки или груз со склада ── */}
      <Card stripe="info">
        <CardBody>
          <SectionTitle>
            {t.haul[haulKind].pickupSection}
          </SectionTitle>
          {/*
            * Поля забора у экспресса другие, и это не косметика.
            *
            * За прицепом едут в ворота: там нужны название площадки и
            * ответ «гружёный или пустой», а человека на месте нет —
            * железо выдают по номеру. За грузом едут к отправителю: там
            * есть компания, есть кому позвонить, и есть вес, по которому
            * подбирается машина. Поэтому вес здесь обязателен: без него
            * отклик сравнивает ноль с кузовом фургона и пропускает
            * любой груз.
            */}
          <StopFields
            role="PICKUP"
            prefix="pickup"
            showPlaceName
            showTrailerState={!express}
            requireCompany={express}
            showContact={express}
            requireWeight={express && !tipper}
            haulKind={haulKind}
            defaults={draft ? draftDefaults(draft.pickup) : stopDefaults(originPickup)}
            defaultChosen={draft ? (draft.pickup?.chosen ?? null) : stopChosen(originPickup)}
            filled={aiStop('pickup')}
            requireDate
            addressPlaceholder={sample.address}
            placeNamePlaceholder={sample.place}
            onChosen={onChosen('pickup')}
          />
        </CardBody>
      </Card>

      {/* ── Доставка: вторая и последняя точка экспресса ── */}
      {express && (
        <Card stripe="info">
          <CardBody>
            <SectionTitle>{t.haul[haulKind].dropSection}</SectionTitle>

            <input type="hidden" name="has_delivery" value="on" />

            <StopFields
              role="DELIVERY"
              prefix="delivery"
              requireCompany
              showContact
              requireDate
              defaults={draft ? draftDefaults(draft.delivery) : stopDefaults(originDelivery)}
              defaultChosen={draft ? (draft.delivery?.chosen ?? null) : stopChosen(originDelivery)}
              filled={aiStop('delivery')}
              addressPlaceholder={sample.address}
              onChosen={onChosen('delivery')}
            />
          </CardBody>
        </Card>
      )}

      {/*
        * Действия и отцепка — про единицу, которую забрали и оставят.
        * У экспресса её нет: маршрут закончился на доставке.
        */}
      {!express && (
      <>
      {/* ── Действия рейса: выгрузки и загрузки, сколько нужно ── */}
      <Card stripe="live">
        <CardBody>
          <SectionTitle>{t.orderForm.actionsSection}</SectionTitle>
          <p className="-mt-1 mb-3 text-xs text-ink-faint">{t.orderForm.actionsHint}</p>

          {extras.length === 0 && (
            <p className="mb-3 rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink-muted">
              {t.orderForm.noActions}
            </p>
          )}

          <div className="flex flex-col gap-4">
            {extras.map((extra, index) => (
              <div key={extra.key} className="rounded-control border border-line bg-sunken p-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="label-micro">
                    {index + 1} ·{' '}
                    {extra.role === 'EXTRA_LOAD' ? t.stopKind.EXTRA_LOAD : t.stopKind.EXTRA_UNLOAD}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => setExtras((list) => list.filter((e) => e.key !== extra.key))}
                  >
                    {t.orderForm.remove}
                  </Button>
                </div>

                {/*
                  * Роль каждого действия уезжает своим скрытым полем: точки
                  * приходят на сервер массивами, и порядок в них — это и есть
                  * порядок рейса.
                  */}
                <input type="hidden" name="extra_role" value={extra.role} />

                <StopFields
                  role={extra.role}
                  prefix="extra"
                  repeated
                  requireCompany
                  showContact
                  defaults={draft ? draftDefaults(draft.extras[index]?.stop) : stopDefaults(originWork[index])}
                  defaultChosen={draft ? (draft.extras[index]?.stop.chosen ?? null) : stopChosen(originWork[index])}
                  filled={aiStop(`extra-${extra.key}`)}
                  onChosen={onChosen(`extra-${extra.key}`)}
                />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() =>
                setExtras((list) => [...list, { key: Date.now(), role: 'EXTRA_UNLOAD' }])
              }
            >
              {t.orderForm.addUnload}
            </Button>
            <Button
              size="sm"
              onClick={() =>
                setExtras((list) => [...list, { key: Date.now(), role: 'EXTRA_LOAD' }])
              }
            >
              {t.orderForm.addLoad}
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* ── Отцепка прицепа: окончание перецепа, убрать нельзя ── */}
      <Card stripe="info">
        <CardBody>
          <SectionTitle>{t.haul[haulKind].dropSection}</SectionTitle>

          <input type="hidden" name="has_return" value="on" />

          <StopFields
            role="TRAILER_RETURN"
            prefix="ret"
            showPlaceName
            showTrailerState
            haulKind={haulKind}
            defaults={draft ? draftDefaults(draft.ret) : stopDefaults(originReturn)}
            defaultChosen={draft ? (draft.ret?.chosen ?? null) : stopChosen(originReturn)}
            filled={aiStop('ret')}
            addressPlaceholder={sample.address}
            placeNamePlaceholder={sample.place}
            onChosen={onChosen('ret')}
          />
        </CardBody>
      </Card>
      </>
      )}



      {/* ── Груз и оплата ── */}
      <Card>
        <CardBody>
          <SectionTitle>{express ? t.orderForm.expressCargoSection : t.orderForm.cargoSection}</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-4">
            {/*
              * У экспресса вместо номера единицы — погрузочные метры.
              *
              * Номера у груза нет: его выдают по адресу, и требовать его
              * значило бы просить выдумать. А метры — это то же, чем для
              * контейнера была длина: условие подбора машины, а не
              * описание. Габариты остаются в лишних сведениях ниже:
              * коробка 120×80×160 не сводится к одному числу, а три
              * колонки под неё требовали бы точности, которой у
              * заказчика в момент публикации нет.
              */}
            {express && !tipper ? (
              <Field
                label={t.orderForm.ldm}
                hint={t.orderForm.ldmHint}
                required
                className={cn('sm:col-span-2', ai('ldm'))}
              >
                {(p) => (
                  <InputMono
                    {...p}
                    name="ldm"
                    required
                    inputMode="decimal"
                    value={ldm}
                    onChange={(e) => setLdm(e.target.value)}
                    placeholder={semi ? '13,6' : '1,2'}
                  />
                )}
              </Field>
            ) : null}
            {tipper && (
              <div className="grid gap-4 sm:col-span-4 sm:grid-cols-3">
                <p className="text-xs text-ink-faint sm:col-span-3">{t.tipper.hint}</p>
                <Field label={t.tipper.config} required>
                  {(p) => (
                    <Select {...p} name="tipper_config" value={tipperConfig} onChange={(e) => setTipperConfig(e.target.value)}>
                      {TIPPER_CONFIGS.map((c) => (
                        <option key={c} value={c}>
                          {t.tipper.configs[c]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label={t.siteWork.material} required>
                  {(p) => (
                    <Select {...p} name="material_code" defaultValue={origin?.material_code ?? '170504'}>
                      {MATERIALS.map((mat) => (
                        <option key={mat.code} value={mat.code}>
                          {t.siteWork.materials[mat.code]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label={t.tipper.volume}>
                  {(p) => (
                    <InputMono {...p} name="planned_volume_m3" inputMode="decimal" defaultValue={origin?.planned_volume_m3 ?? ''} placeholder="120" />
                  )}
                </Field>
                <Field label={t.tipper.pricing} required>
                  {(p) => (
                    <Select {...p} name="site_pricing" value={sitePricing} onChange={(e) => setSitePricing(e.target.value)}>
                      {SITE_PRICINGS.map((c) => (
                        <option key={c} value={c}>
                          {t.sites.pricingOptions[c]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label={f.label(t.tipper.unitRate[sitePricing as SitePricingKind], orderCurrency)} required>
                  {(p) => (
                    <InputMono
                      {...p}
                      name="site_rate"
                      required
                      inputMode="decimal"
                      value={siteRate}
                      onChange={(e) => {
                        setSiteRate(e.target.value);
                        setRate(tipperEstimate(e.target.value, plannedQty));
                      }}
                      placeholder={sitePricing === 'HOUR' ? '95' : sitePricing === 'LOAD' ? '160' : '9'}
                    />
                  )}
                </Field>
                <Field label={t.tipper.planned[sitePricing as SitePricingKind]} hint={t.tipper.plannedHint}>
                  {(p) => (
                    <InputMono
                      {...p}
                      name="planned_qty"
                      inputMode="decimal"
                      value={plannedQty}
                      onChange={(e) => {
                        setPlannedQty(e.target.value);
                        setRate(tipperEstimate(siteRate, e.target.value));
                      }}
                      placeholder={sitePricing === 'HOUR' ? '8' : sitePricing === 'LOAD' ? '10' : '250'}
                    />
                  )}
                </Field>
              </div>
            )}
            {express && !tipper && (
              <div className="flex flex-col gap-3 sm:col-span-4 sm:flex-row sm:items-end sm:gap-6">
                <Field label={t.orderForm.requiredBody}>
                  {(p) => (
                    <Select {...p} name="required_body" defaultValue={origin?.required_body ?? ''}>
                      <option value="">{t.orderForm.anyBody}</option>
                      {(['CURTAIN', 'BOX', 'REEFER', 'ISOTHERM', 'FLATBED', 'LOWBED', 'TANK', 'CONTAINER'] as const).map((b) => (
                        <option key={b} value={b}>
                          {t.mass.bodies[b]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label={t.mass.loadingLabel}>
                  {() => (
                    <div className="flex flex-wrap gap-x-5 gap-y-2 pb-2">
                      {(['TOP', 'SIDE', 'REAR'] as const).map((side) => (
                        <label key={side} className="flex items-center gap-2 text-[13px]">
                          <input
                            type="checkbox"
                            name="required_loading"
                            value={side}
                            defaultChecked={(origin?.required_loading ?? []).includes(side)}
                            className="size-4 accent-[var(--color-accent)]"
                          />
                          {t.mass.loading[side]}
                        </label>
                      ))}
                    </div>
                  )}
                </Field>
              </div>
            )}
            {semi && (
              <div className="flex flex-col gap-2 sm:col-span-4">
                <p className="label-micro">{t.semi.title}</p>
                <p className="text-xs text-ink-faint">{t.semi.hint}</p>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {(['STANDARD', 'MEGA'] as const).map((kind) => (
                    <label key={kind} className="flex items-center gap-2 text-[13px]">
                      <input
                        type="radio"
                        name="semi_type"
                        checked={kind === 'MEGA' ? semiFeatures.includes('MEGA') : !semiFeatures.includes('MEGA')}
                        onChange={() =>
                          setSemiFeatures((current) =>
                            kind === 'MEGA' ? [...current.filter((x) => x !== 'MEGA'), 'MEGA'] : current.filter((x) => x !== 'MEGA'),
                          )
                        }
                        className="size-4 accent-[var(--color-accent)]"
                      />
                      {kind === 'MEGA' ? t.semi.features.MEGA : t.semi.standard}
                    </label>
                  ))}
                  {(['SIDE_LOADING', 'TOP_LOADING', 'LIFTING_ROOF'] as const).map((feature) => (
                    <label key={feature} className="flex items-center gap-2 text-[13px]">
                      <input
                        type="checkbox"
                        checked={semiFeatures.includes(feature)}
                        onChange={(e) =>
                          setSemiFeatures((current) =>
                            e.target.checked ? [...current, feature] : current.filter((x) => x !== feature),
                          )
                        }
                        className="size-4 accent-[var(--color-accent)]"
                      />
                      {t.semi.features[feature]}
                    </label>
                  ))}
                </div>
                {semiFeatures.map((feature) => (
                  <input key={feature} type="hidden" name="semi_features" value={feature} />
                ))}
              </div>
            )}
            {!express && (
            <>
            {/*
              * Номер прицепа стоит первым в блоке и обязателен: прицепы
              * ищут по номерам, и заказ без него означает водителя,
              * который приехал на площадку и не знает, что цеплять.
              */}
            <Field
              label={container ? t.orderForm.containerNumber : t.orderForm.trailerPlate}
              hint={container ? t.orderForm.containerNumberHint : t.orderForm.trailerPlateHint}
              error={containerNumberError}
              required
              className={cn('sm:col-span-2', ai('unit'))}
            >
              {(p) => (
                <InputMono
                  {...p}
                  name="trailer_plate"
                  required
                  value={unitPlate}
                  onChange={(e) => setUnitPlate(e.target.value)}
                  placeholder={container ? 'MSCU1234566' : 'ABC-123'}
                  style={{ textTransform: 'uppercase' }}
                />
              )}
            </Field>

            {/*
              * Длина — не украшение карточки, а условие подбора машины:
              * сороковка не встанет на двадцатифутовое шасси. Поэтому
              * поле обязательное и стоит рядом с номером, а не среди
              * необязательных описаний.
              *
              * Ходовые размеры списком, редкие — числом: 10-футовые и
              * североамериканские 48 и 53 существуют, и запирать их в
              * перечисление значило бы звать миграцию ради одного заказа.
              */}
            {container && (
              <Field label={t.orderForm.containerFeet} hint={t.orderForm.containerFeetHint} required className={ai('containerFeet')}>
                {(p) => (
                  <Select
                    {...p}
                    name="container_feet"
                    required
                    value={feet}
                    onChange={(e) => setFeet(e.target.value)}
                  >
                    {[20, 30, 40, 45].map((size) => (
                      <option key={size} value={size}>
                        {m('order.containerSize', { feet: size })}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            )}

            <Field
              label={container ? t.orderForm.containerType : t.orderForm.trailer}
              className={container ? '' : 'sm:col-span-2'}
            >
              {(p) => (
                <Input
                  {...p}
                  name="trailer"
                  defaultValue={origin?.trailer ?? ''}
                  placeholder={
                    container
                      ? t.orderForm.containerTypePlaceholder
                      : t.orderForm.trailerPlaceholder
                  }
                />
              )}
            </Field>
            </>
            )}
            <Field label={t.orderForm.distance} required>
              {(p) => (
                <InputMono
                  {...p}
                  name="distance_km"
                  required
                  inputMode="numeric"
                  value={distance}
                  onChange={(e) => {
                    setDistance(e.target.value);
                    setSource('MANUAL');
                  }}
                  placeholder="130"
                />
              )}
            </Field>
            {/* Состояние расчёта — рядом с полем пробега, которое он заполняет. */}
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              {routing ? (
                <span className="text-xs text-ink-muted">{t.routing.calculating}</span>
              ) : !canRoute ? (
                /*
                 * Тоном предупреждения, а не подписью под полем.
                 *
                 * Пока это была самая тусклая строка на экране, её
                 * прочитывали как пояснение и шли дальше — вписывали
                 * километраж руками и публиковали заказ с числом из
                 * головы. Теперь публикация в этом состоянии запрещена,
                 * и строка обязана выглядеть тем, чем стала: условием, а
                 * не советом.
                 */
                <span className="text-xs text-warn" role="status">
                  {m('routing.pickFromList', { stops: unresolved.join(' · ') })}
                </span>
              ) : (
                liveRoute && (
                  <span className="text-xs text-ink-muted">
                    {m('routing.result', {
                      km: liveRoute.km,
                      hours: Math.floor(liveRoute.durationS / 3600),
                      minutes: Math.round((liveRoute.durationS % 3600) / 60),
                    })}
                  </span>
                )
              )}

              <Badge tone={liveSource === 'AUTO' ? 'ok' : 'neutral'}>
                {liveSource === 'AUTO' ? t.routing.auto : t.routing.manual}
              </Badge>
            </div>

            {routeError && (
              <p className="sm:col-span-4 text-xs text-warn" role="status">
                {routeError}
              </p>
            )}

            {!tipper && (
              <Field label={t.trustWins.pricingMode}>
                {(p) => (
                  <Select {...p} name="pricing_mode" value={pricing} onChange={(e) => setPricing(pricingModeOf(e.target.value))}>
                    <option value="FIXED">{t.trustWins.pricingFIXED}</option>
                    <option value="PER_KM">{t.trustWins.pricingPER_KM}</option>
                    {!own && !capacityOfferId && <option value="QUOTE">{t.boardQuotes.pricingQUOTE}</option>}
                  </Select>
                )}
              </Field>
            )}
            {!tipper && quote ? (
              /* Запрос цены: поля цены нет — её предложат перевозчики (итог, без НДС). */
              <p className={cn('sm:col-span-2 self-end pb-2 text-xs leading-relaxed text-ink-muted', ai('rate'))} role="note">
                <Badge tone="info">{t.boardQuotes.badge}</Badge> {t.boardQuotes.formHint}
                <input type="hidden" name="rate" value="" />
              </p>
            ) : !tipper && pricing === 'PER_KM' ? (
              <Field
                label={f.label(t.trustWins.ratePerKm, orderCurrency)}
                hint={
                  perKmTotal !== null
                    ? t.trustWins.perKmTotal.replace('{amount}', f.money(perKmTotal, orderCurrency)).replace('{km}', String(km))
                    : t.trustWins.pricingPerKmNote
                }
                required
                className={ai('rate')}
              >
                {(p) => (
                  <>
                    <InputMono
                      {...p}
                      name="rate_per_km"
                      required
                      inputMode="decimal"
                      value={perKmRate}
                      onChange={(e) => setPerKmRate(e.target.value)}
                      placeholder="1,80"
                    />
                    {/* Итог для проверок формы; сервер считает его заново. */}
                    <input type="hidden" name="rate" value={perKmTotal !== null ? String(perKmTotal / 100) : ''} />
                  </>
                )}
              </Field>
            ) : (
            <Field
              label={`${own ? t.own.rateLabel : f.label(t.orderForm.rate, orderCurrency)} ${perKm}`}
              hint={own ? t.own.rateHint : `${t.money.addVat} ${t.orderForm.feeHint}`}
              required
              className={ai('rate')}
            >
              {(p) => (
                <InputMono
                  {...p}
                  name="rate"
                  required
                  inputMode="decimal"
                  value={rate}
                  /* У стройки цена — ориентир: ставка × ориентир; итог считается по факту. */
                  readOnly={tipper}
                  onChange={(e) => setRate(e.target.value)}
                  placeholder="480"
                />
              )}
            </Field>
            )}
            <input type="hidden" name="currency" value={orderCurrency} />
            <Field label={t.orderForm.currency}>
              {(p) => (
                <Select {...p} value={currency} onChange={(e) => setCurrency(asCurrency(e.target.value, f.currency))}>
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c} ({f.symbol(c)})
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            {shownGuide && !quote && (
              <p
                className={`sm:col-span-2 self-end pb-2 text-xs ${lowRate ? 'text-warn' : 'text-ink-muted'}`}
                role="status"
              >
                {m('priceGuide.range', {
                  low: f.eur(shownGuide.low),
                  high: f.eur(shownGuide.high),
                  median: f.eur(shownGuide.median),
                  count: shownGuide.samples,
                })}
                {lowRate && <> {t.priceGuide.low}</>}
              </p>
            )}
            <Field label={t.order.comment} className={cn('sm:col-span-4', ai('comment'))}>
              {(p) => (
                <Textarea
                  {...p}
                  name="comment"
                  rows={draft?.comment ? 4 : 2}
                  defaultValue={draft ? draft.comment : (origin?.comment ?? '')}
                  placeholder={
                    express ? t.orderForm.expressCommentPlaceholder : t.order.commentPlaceholder
                  }
                />
              )}
            </Field>
          </div>
        </CardBody>
      </Card>

      {/*
        * Куда уходит заказ — последним вопросом перед публикацией: маршрут
        * и деньги одинаковы для обоих потоков, различается только то, кто
        * его увидит.
        */}
      <Card>
        <CardBody>
          {own ? (
            <OwnPicker
              clients={own.clients}
              vehicles={own.vehicles}
              trailers={own.trailers}
              haulKind={haulKind}
              homeCountry={own.homeCountry}
              draftClient={draft?.client ?? null}
              draftVehiclePlate={draft?.vehiclePlate ?? ''}
            />
          ) : capacityOfferId ? (
            /* Под свободное место: не на стол и не другой машине — только запрос этому месту. */
            <p className="text-[13px] leading-relaxed text-ink-muted">{t.capacity.holdNotice}</p>
          ) : docsBlocked ? (
            /* Публикация закрыта до документов: куда отправить, выбирать пока нечего. */
            <p className="text-[13px] leading-relaxed text-ink-muted">{t.docsGate.draftNotice}</p>
          ) : quote && !tipper ? (
            /* Запрос цены — только общий стол: прямому заказу и группе нужна цена. */
            <p className="text-[13px] leading-relaxed text-ink-muted">{t.boardQuotes.onlyDesk}</p>
          ) : (
            <DispatchPicker
              vehicles={knownVehicles}
              haulKind={haulKind}
              onDirectChange={setDirect}
            />
          )}
        </CardBody>
      </Card>

      {state.error && (
        <p
          role="alert"
          className="rounded-control border border-danger/35 bg-danger/10 px-3 py-2 text-[13px] text-danger"
        >
          {state.error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="button" onClick={onPublished} className="flex-1">
          {t.action.cancel}
        </Button>
        {/*
          * Кнопка гаснет, пока хоть один адрес без координат.
          *
          * Это не дублирование серверной проверки, а её единственный
          * человеческий вид: отказ после нажатия заставил бы разбираться,
          * что не так, с уже заполненной формой. Запрет при этом живёт на
          * сервере — здесь только то, что видно глазами.
          */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={pending || !canRoute || Boolean(containerNumberError)}
          className="flex-[3]"
        >
          {own
            ? pending
              ? t.own.sending
              : t.own.send
            : pending
              ? t.orderForm.publishing
              : capacityOfferId
                ? t.capacity.holdSubmit
                : docsBlocked
                ? t.docsGate.saveDraft
                : direct && !(quote && !tipper)
                ? t.orderForm.publishDirect
                : t.orderForm.publish}
        </Button>
      </div>
    </form>
    </>
  );
}

/** Ориентир цены стройки в евро для поля «ставка»: ставка × ориентир (пусто — одна единица). */
function tipperEstimate(rate: string, qty: string): string {
  const r = Number.parseFloat(rate.replace(/\s/g, '').replace(',', '.'));
  const q = Number.parseFloat(qty.replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(r) || r <= 0) return '';
  const total = Math.round(r * (Number.isFinite(q) && q > 0 ? q : 1) * 100) / 100;
  return String(total).replace('.', ',');
}
