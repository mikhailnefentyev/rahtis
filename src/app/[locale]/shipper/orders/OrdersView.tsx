'use client';

import { useHashTarget } from '@/lib/useHashTarget';
import { useEffect, useMemo, useRef, useState } from 'react';
import { HaulBadge } from '@/components/domain/HaulBadge';
import { Badge, Button, EmptyState, Input, Mono, Plate } from '@/components/ui';
import { orderStatusTone } from '@/components/ui/tone';
import { daysFromToday, todayInHelsinki } from '@/lib/dates';
import { cityOfStop, routeEnds } from '@/lib/orders/route';
import { useI18n } from '@/lib/i18n/provider';
import type {
  KnownVehicle,
  OrderAmendment,
  OrderStop,
  ShipperOffer,
  ShipperOrder,
  TripDocument,
} from '@/types/db';
import type { OrderChangesData } from '@/components/domain/OrderChanges';
import type { EmailDraftInfo } from '@/lib/inbound/load';
import { OrderCard } from './OrderCard';
import { PencilIcon } from './EditSection';
import { orderEditStage } from '@/lib/orders/orderEdit';
import { onBoard, pickupPassed } from '@/lib/orders/quote';
import { publishDraftOrderAction } from '@/lib/orders/actions';
import type { DirectCarrier } from './OffersPanel';

/**
 * Список заказов заказчика.
 *
 * Раньше это был плоский список развёрнутых карточек, отсортированный по
 * дате заведения. На пяти заказах так было удобно; на тридцати — а
 * компания, отдающая по тридцать прицепов в день, к этому и идёт, —
 * рассыпается сразу по трём причинам.
 *
 * Первая: порядок не тот. Диспетчер думает «что грузится сегодня», а не
 * «что я завёл последним», и заказ, заведённый вчера на пятницу, стоял
 * выше заказа, заведённого утром на сегодня.
 *
 * Вторая: в одном списке лежали четыре состояния с несравнимой
 * срочностью. Ждущий откликов заказ, с которым делать нечего, занимал
 * столько же места, сколько заказ с пятнадцатиминутным отсчётом.
 *
 * Третья: каждая карточка рисовала маршрут и карту. Тридцать заказов —
 * тридцать карт на одной странице.
 *
 * Отсюда устройство: полосы по тому, кто кого ждёт, внутри — по дате
 * загрузки, и строка вместо карточки. Карточка раскрывается по одной.
 *
 * Полос пять, потому что состояний пять: решение за нами, в пути, ждём
 * откликов, черновик, отменён. Свести редкие в общую «прочее» значит
 * поселить отменённый заказ рядом с ждущим откликов — а это разные вещи
 * настолько, что человек им не поверит.
 *
 * Резать активные по возрасту нельзя, и это стоит сказать прямо: заказ на
 * загрузку через две недели заведён сегодня, а рейс, идущий третьи сутки,
 * заведён позавчера. Возраст — ось выполненных, а не работающих.
 */

/** Момент загрузки строкой для сортировки: дата плюс время, пустое — в конец. */
function pickupKey(stops: OrderStop[]): string {
  const pickup = stops.find((s) => s.role === 'PICKUP');
  if (!pickup?.scheduled_date) return '9999-99-99';
  return `${pickup.scheduled_date} ${pickup.scheduled_time ?? '99:99'}`;
}

/**
 * Ближайшая непройденная точка идущего рейса.
 *
 * У едущего заказа загрузка уже позади, и сортировать его по ней значит
 * прижать к низу самый живой рейс. Важно то, что случится следующим.
 */
function nextStopKey(stops: OrderStop[]): string {
  const next = [...stops]
    .sort((a, b) => a.sequence - b.sequence)
    .find((s) => !s.completed_at);
  if (!next?.scheduled_date) return pickupKey(stops);
  return `${next.scheduled_date} ${next.scheduled_time ?? '99:99'}`;
}

/**
 * Строка, по которой заказ ищут.
 *
 * Всё, что человек помнит о рейсе и может набрать: оба номера — наш и
 * свой, номер прицепа или контейнера, города и названия площадок,
 * получатель. Собирается один раз на заказ, а не на каждое нажатие
 * клавиши.
 */
function haystack(order: ShipperOrder, stops: OrderStop[]): string {
  const parts = [order.ref, order.shipper_ref, order.trailer, order.trailer_plate];
  for (const stop of stops) {
    parts.push(stop.city, stop.place_name, stop.company_name, stop.address);
  }
  return parts.filter(Boolean).join(' ').toLowerCase();
}

/** Окна дат загрузки. Границы включительные, как их и читает человек. */
type When = 'all' | 'today' | 'tomorrow' | 'week';

function inWindow(when: When, stops: OrderStop[]): boolean {
  if (when === 'all') return true;

  const pickup = stops.find((s) => s.role === 'PICKUP');
  /*
   * Заказ без даты загрузки не выпадает из выборки по времени: его дата
   * неизвестна, а не «не сегодня». Спрятав его, мы потеряли бы именно
   * то, чем стоит заняться в первую очередь.
   */
  if (!pickup?.scheduled_date) return true;

  const day = pickup.scheduled_date;
  if (when === 'today') return day === todayInHelsinki();
  if (when === 'tomorrow') return day === daysFromToday(1);
  return day >= todayInHelsinki() && day <= daysFromToday(6);
}

export function OrdersView({
  orders,
  stopsByOrder,
  offersByOrder,
  tripTrailerByOrder = {},
  amendmentsByOrder,
  changesByOrder = {},
  knownVehicles,
  carrierByOrder = {},
  documentsByOrder,
  startNew = false,
  emailDraft = null,
  capacityOfferId = null,
}: {
  /** Пришли с «Описать груз» у свободного места (?space=): форма — черновиком под это место. */
  capacityOfferId?: string | null;
  /** Черновик из пересланного письма (?email=): форма открывается заполненной. */
  emailDraft?: EmailDraftInfo | null;
  /** Цена и пробег, сообщения водителя (правки после назначения). */
  changesByOrder?: Record<string, OrderChangesData>;
  /** Пришли с обзора по «+ Uusi tilaus» — форма открыта сразу. */
  startNew?: boolean;
  orders: ShipperOrder[];
  knownVehicles: KnownVehicle[];
  /** Сторона договора по назначенным заказам (shipper_order_carriers). */
  carrierByOrder?: Record<string, DirectCarrier>;
  documentsByOrder: Record<string, TripDocument[]>;
  stopsByOrder: Record<string, OrderStop[]>;
  offersByOrder: Record<string, ShipperOffer[]>;
  /** Номер прицепа назначенного рейса (конструктор сцепок). */
  tripTrailerByOrder?: Record<string, string>;
  amendmentsByOrder: Record<string, OrderAmendment[]>;
}) {
  const { t, m } = useI18n();
  const [composing, setComposing] = useState(false);
  const [OrderForm, setOrderForm] = useState<React.ComponentType<{
    onPublished: () => void;
    onNew?: () => void;
    template?: { order: ShipperOrder; stops: OrderStop[] };
    knownVehicles: KnownVehicle[];
    emailDraft?: EmailDraftInfo | null;
    capacityOfferId?: string | null;
  }> | null>(null);
  /* Черновик из письма — только для первой формы; «следующий заказ» и повтор открывают чистую. */
  const [fromEmail, setFromEmail] = useState(emailDraft);
  /* Место — тоже только для первой формы. */
  const [forSpace, setForSpace] = useState(capacityOfferId);
  /* Какой заказ повторяем. Пусто — форма открыта пустой. */
  const [template, setTemplate] = useState<{ order: ShipperOrder; stops: OrderStop[] } | null>(null);
  /* Раскрыт один заказ за раз: иначе список снова превращается в ленту карточек. */
  const [opened, setOpened] = useState<string | null>(null);
  useHashTarget('order', setOpened);
  /*
   * «Muokkaa» в строке (25.11.2026): раскрыть карточку и привести к
   * разделу правки. Счётчик, а не флаг: второе нажатие тоже прокручивает.
   */
  const [editRequests, setEditRequests] = useState<Record<string, number>>({});
  function startEditing(orderId: string) {
    setOpened(orderId);
    setEditRequests((prev) => ({ ...prev, [orderId]: (prev[orderId] ?? 0) + 1 }));
  }
  /*
   * «Peruuta kuljetus» в строке (26.11.2026): каждое доступное действие —
   * своей кнопкой на виду (правило владельца 25.11.2026), а не только
   * внизу раскрытой карточки. Кнопка раскрывает карточку и форму снятия.
   */
  const [withdrawRequests, setWithdrawRequests] = useState<Record<string, number>>({});
  function startWithdrawing(orderId: string) {
    setOpened(orderId);
    setWithdrawRequests((prev) => ({ ...prev, [orderId]: (prev[orderId] ?? 0) + 1 }));
  }
  const [query, setQuery] = useState('');
  const [when, setWhen] = useState<When>('all');

  /*
   * Отбор идёт на клиенте, и пока это честно: в списке лежит только
   * незакрытая работа, а её объём ограничен оборотом компании, не её
   * возрастом. Когда счёт пойдёт на сотни, отбор переедет в запрос — там
   * же, где уже лежат фильтры стола.
   */
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      const stops = stopsByOrder[order.id] ?? [];
      if (!inWindow(when, stops)) return false;
      return needle === '' || haystack(order, stops).includes(needle);
    });
  }, [orders, stopsByOrder, query, when]);

  /*
   * Форма публикации большая и нужна не при каждом заходе, поэтому её код
   * подгружается при первом нажатии, а не вместе со списком заказов.
   */
  /* Ключ формы: смена даёт чистую форму для следующего заказа. */
  const [formKey, setFormKey] = useState(0);

  async function startComposing(from?: { order: ShipperOrder; stops: OrderStop[] }) {
    if (!OrderForm) {
      const mod = await import('./OrderForm');
      setOrderForm(() => mod.OrderForm);
    }
    setTemplate(from ?? null);
    setFromEmail(null);
    setForSpace(null);
    setComposing(true);
    /* Повтор открывает форму наверху — иначе она уедет под раскрытую карточку. */
    if (from) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  /* «+ Uusi tilaus» с обзора: форма открывается сама, один раз. */
  const autoOpened = useRef(false);
  useEffect(() => {
    if (!startNew || autoOpened.current) return;
    autoOpened.current = true;
    void import('./OrderForm').then((mod) => {
      setOrderForm(() => mod.OrderForm);
      setComposing(true);
    });
  }, [startNew]);


  const bands = useMemo(() => {
    const decide: ShipperOrder[] = [];
    const running: ShipperOrder[] = [];
    const waiting: ShipperOrder[] = [];
    const draft: ShipperOrder[] = [];
    const cancelled: ShipperOrder[] = [];

    /*
     * Полоса выбирается статусом, и у каждого статуса свой дом.
     *
     * Сначала здесь стояло «есть отсчёт — значит решать, иначе если едет —
     * в путь, иначе ждём откликов». Отменённый заказ попадал в «ждёт
     * откликов», хотя он не ждёт ничего, и туда же провалился бы черновик.
     * Ветка «иначе» в разборе состояний — это обещание, что новых
     * состояний не будет.
     *
     * Отсчёт при этом не условие полосы, а лишь повод раскрыть карточку:
     * заказ с откликами ждёт решения и тогда, когда срок уже вышел, а
     * планировщик ещё не прошёлся.
     */
    for (const order of visible) {
      switch (order.status) {
        case 'REQUESTED':
        case 'AWAIT_DRIVER':
          decide.push(order);
          break;
        case 'IN_PROGRESS':
          running.push(order);
          break;
        case 'OPEN':
          waiting.push(order);
          break;
        case 'DRAFT':
          draft.push(order);
          break;
        case 'CANCELLED':
          cancelled.push(order);
          break;
        default:
          /* DONE сюда не приходит: у него своя вкладка. */
          break;
      }
    }

    const by = (key: (stops: OrderStop[]) => string) => (a: ShipperOrder, b: ShipperOrder) =>
      key(stopsByOrder[a.id] ?? []).localeCompare(key(stopsByOrder[b.id] ?? []));

    decide.sort(by(pickupKey));
    running.sort(by(nextStopKey));
    waiting.sort(by(pickupKey));
    draft.sort(by(pickupKey));
    /* Отменённые — по свежести: их смотрят, чтобы вспомнить, что было. */
    cancelled.sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));

    return { decide, running, waiting, draft, cancelled };
  }, [visible, stopsByOrder]);

  function card(order: ShipperOrder) {
    return (
      <OrderCard
        order={order}
        stops={stopsByOrder[order.id] ?? []}
        offers={offersByOrder[order.id] ?? []}
        tripTrailer={tripTrailerByOrder[order.id] ?? null}
        amendments={amendmentsByOrder[order.id] ?? []}
        changes={changesByOrder[order.id]}
        knownVehicles={knownVehicles}
        carrier={carrierByOrder[order.id] ?? null}
        documents={documentsByOrder[order.id] ?? []}
        onRepeat={() => startComposing({ order, stops: stopsByOrder[order.id] ?? [] })}
        editRequest={editRequests[order.id] ?? 0}
        withdrawRequest={withdrawRequests[order.id] ?? 0}
      />
    );
  }

  function band(title: string, list: ShipperOrder[], expanded: boolean) {
    if (list.length === 0) return null;

    return (
      <section className="mt-6 first:mt-0">
        <h3 className="label-micro mb-2.5 flex items-center gap-2">
          {title}
          <span className="text-ink-dim">{list.length}</span>
        </h3>

        {expanded ? (
          <div className="flex flex-col gap-3">{list.map((order) => <div key={order.id}>{card(order)}</div>)}</div>
        ) : (
          <div className="overflow-hidden rounded-card border border-line">
            {list.map((order) => (
              <Row
                key={order.id}
                order={order}
                stops={stopsByOrder[order.id] ?? []}
                open={opened === order.id}
                onToggle={() => setOpened(opened === order.id ? null : order.id)}
                editable={
                  orderEditStage({
                    status: order.status,
                    assigned: (offersByOrder[order.id] ?? []).some((o) => o.is_assigned),
                    pendingStops: (stopsByOrder[order.id] ?? []).filter((s) => s.completed_at === null).length,
                  }) !== null
                }
                onEdit={() => startEditing(order.id)}
                /* Снять можно до первой пройденной точки — как в OrderTrouble и в базе. */
                withdrawable={
                  order.status !== 'DONE' &&
                  order.status !== 'CANCELLED' &&
                  !(stopsByOrder[order.id] ?? []).some((s) => s.completed_at)
                }
                onWithdraw={() => startWithdrawing(order.id)}
                onRepeat={() => startComposing({ order, stops: stopsByOrder[order.id] ?? [] })}
              >
                {card(order)}
              </Row>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2">
        <h2 className="text-[13px] font-semibold tracking-tight text-ink-faint">
          {m('desk.ordersCount', { count: orders.length })}
        </h2>
        {!composing && (
          <Button variant="primary" size="sm" onClick={() => startComposing()}>
            {t.orders.newOrder}
          </Button>
        )}
      </div>

      {composing && OrderForm && (
        <div className="mb-6">
          <OrderForm
            key={formKey}
            template={template ?? undefined}
            emailDraft={fromEmail}
            capacityOfferId={forSpace}
            onNew={() => {
              setTemplate(null);
              setFromEmail(null);
              setForSpace(null);
              setFormKey((k) => k + 1);
            }}
            knownVehicles={knownVehicles}
            onPublished={() => {
              setComposing(false);
              setTemplate(null);
              setFromEmail(null);
              setForSpace(null);
            }}
          />
        </div>
      )}

      {/*
        * Поиск и окно дат.
        *
        * Оси взяты у бирж, а не придуманы: у trans.eu список фильтруется
        * диапазоном дат загрузки и сортируется по ней же. Человек ищет
        * либо «что грузится сегодня», либо конкретную единицу по номеру.
        *
        * Панель показывается, когда заказов больше горстки: на трёх
        * строках она занимает больше места, чем экономит.
        */}
      {orders.length > 5 && !composing && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.orders.searchPlaceholder}
            className="w-full sm:w-72"
            aria-label={t.orders.searchPlaceholder}
          />

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'today', 'tomorrow', 'week'] as When[]).map((key) => (
              <Button
                key={key}
                size="sm"
                variant={when === key ? 'primary' : 'default'}
                onClick={() => setWhen(key)}
                aria-pressed={when === key}
              >
                {t.orders.when[key]}
              </Button>
            ))}
          </div>

          {visible.length !== orders.length && (
            <span className="text-xs text-ink-dim">
              {m('orders.shownOf', { shown: visible.length, total: orders.length })}
            </span>
          )}
        </div>
      )}

      {orders.length === 0 ? (
        /* Первый заказ пишется в открытой форме — «нет совпадений» под ней было бы неправдой. */
        composing ? null : <EmptyState title={t.orders.none} description={t.orders.noneHint} />
      ) : visible.length === 0 ? (
        /* Пусто из-за отбора, а не потому, что заказов нет: так и сказано. */
        <EmptyState title={t.orders.nothingFound} description={t.orders.nothingFoundHint} />
      ) : (
        <>
          {/* Отсчёт идёт — карточка раскрыта всегда: решать надо сейчас. */}
          {band(t.orders.bandDecide, bands.decide, true)}
          {band(t.orders.bandRunning, bands.running, false)}
          {band(t.orders.bandWaiting, bands.waiting, false)}
          {band(t.orders.bandDraft, bands.draft, false)}
          {band(t.orders.bandCancelled, bands.cancelled, false)}
        </>
      )}
    </>
  );
}

/**
 * Строка списка.
 *
 * Всё, по чему заказ узнают с одного взгляда: состояние, номер, свой
 * номер заказчика, единица, направление и час загрузки. Ставка справа —
 * по ней сверяют, а не ищут.
 */
function Row({
  order,
  stops,
  open,
  onToggle,
  editable = false,
  onEdit,
  withdrawable = false,
  onWithdraw,
  onRepeat,
  children,
}: {
  order: ShipperOrder;
  stops: OrderStop[];
  open: boolean;
  onToggle: () => void;
  /** Заказ ещё можно править — в строке кнопка «Muokkaa» (25.11.2026). */
  editable?: boolean;
  onEdit?: () => void;
  /** Заказ ещё можно снять — кнопка «Peruuta kuljetus» в строке (26.11.2026). */
  withdrawable?: boolean;
  onWithdraw?: () => void;
  /** «Toista tämä kuljetus» — в строке, не только внизу раскрытой карточки. */
  onRepeat?: () => void;
  children: React.ReactNode;
}) {
  const { t, f, locale } = useI18n();
  /*
   * Черновик экспресса (запрос места отклонён или истёк) публикуется одной
   * кнопкой — раньше она была только на «Vapaa tila» и в «Vaatii toimia»,
   * а в списке заказов черновик стоял без действия (26.11.2026). Другие
   * единицы база так не публикует (publish_draft_order).
   */
  const publishable = order.status === 'DRAFT' && ['VAN', 'TRUCK', 'SEMI'].includes(order.haul_kind);

  const { from, to } = routeEnds(stops);
  const pickup = stops.find((s) => s.role === 'PICKUP');

  return (
    <div className="border-b border-line last:border-b-0">
      {/*
        * Строка — кнопка раскрытия, а «Muokkaa» — соседняя кнопка, не
        * вложенная: кнопка в кнопке — неверная разметка и ломает клавиатуру.
        */}
      <div className="flex flex-wrap items-center hover:bg-sunken">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-w-0 flex-1 basis-[18rem] flex-wrap items-center gap-x-3 gap-y-1.5 py-3 pl-4 pr-2 text-left"
      >
        <Badge tone={orderStatusTone[order.status]}>{t.orderStatus[order.status]}</Badge>
        <Mono className="text-xs text-ink-dim">{order.ref}</Mono>
        {order.shipper_ref && (
          <Mono className="text-xs text-ink-dim">{order.shipper_ref}</Mono>
        )}
        <HaulBadge haulKind={order.haul_kind} containerFeet={order.container_feet} ldm={order.ldm} />
        {order.trailer_plate && <Plate>{order.trailer_plate}</Plate>}

        {from && (
          <span className="font-mono text-[13px] tracking-tight text-accent">
            {cityOfStop(from)}
            {to ? ` → ${cityOfStop(to)}` : ''}
          </span>
        )}

        {pickup?.scheduled_date && (
          <Mono className="text-xs text-ink-muted">
            {f.date(pickup.scheduled_date)}
            {pickup.scheduled_time ? ` ${pickup.scheduled_time.slice(0, 5)}` : ''}
          </Mono>
        )}
        {/* Дата забора прошла, а заказ всё ещё на столе — напоминание (25.11.2026). */}
        {onBoard(order.status) && pickupPassed(pickup?.scheduled_date, todayInHelsinki()) && (
          <Badge tone="warn">{t.boardQuotes.pickupPastBadge}</Badge>
        )}

        <span className="ml-auto text-[13px] font-semibold text-ink">
          {/* Запрос цены до выбора — цены ещё нет (25.11.2026). */}
          {order.pricing_mode === 'QUOTE' && order.rate_cents === null
            ? t.boardQuotes.badge
            : f.money(order.rate_cents ?? 0, order.currency)}
        </span>
        <span aria-hidden className="text-ink-dim">
          {open ? '−' : '+'}
        </span>
      </button>
      {/* Действия строки — каждое своей кнопкой на виду; на телефоне — под строкой. */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pb-3 sm:pb-0 sm:pl-0 sm:pr-3">
        {publishable && (
          <form action={publishDraftOrderAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="order_id" value={order.id} />
            <Button type="submit" size="sm" variant="primary" aria-label={`${t.inbox.publishDesk} ${order.ref}`}>
              {t.inbox.publishDesk}
            </Button>
          </form>
        )}
        {editable && onEdit && (
          <Button size="sm" onClick={onEdit} aria-label={`${t.orderEdit.button} ${order.ref}`}>
            <PencilIcon />
            {t.orderEdit.button}
          </Button>
        )}
        {onRepeat && (
          <Button size="sm" onClick={onRepeat} aria-label={`${t.orderForm.repeat} ${order.ref}`}>
            {t.orderForm.repeat}
          </Button>
        )}
        {withdrawable && onWithdraw && (
          <Button size="sm" variant="danger" onClick={onWithdraw} aria-label={`${t.lifecycle.withdraw} ${order.ref}`}>
            {t.lifecycle.withdraw}
          </Button>
        )}
      </div>
      </div>

      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}
