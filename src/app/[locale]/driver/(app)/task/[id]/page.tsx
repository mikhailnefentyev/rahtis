import Link from 'next/link';
import { addressWithCity, stopDateTime, stopTime } from '@/lib/orders/stopTime';
import { notFound } from 'next/navigation';
import { cn } from '@/lib/cn';
import { getTripPhotos, type TripPhoto } from '@/lib/driverApp/photos';
import { getDriverTasks, type DriverStop, type DriverTask } from '@/lib/driverApp/tasks';
import { isLocale, type Locale } from '@/lib/i18n';
import { driverLocaleOf, getDriverI18n } from '@/lib/driverApp/i18n';
import { OrderChat } from '@/components/domain/OrderChat';
import { isTransfer } from '@/lib/orders/transfer';
import { stopTitle, unitLabel } from '@/lib/orders/haul';
import { Arrive } from './Arrive';
import { CmrMissing, CmrReminder } from './CmrMissing';
import { Confirmation } from './Confirmation';
import { Inspection } from './Inspection';
import { ProblemForm } from './ProblemForm';
import { StopDone } from './StopDone';
import { QueuedMark, StopDot, StopGate, TaskBanner, TaskProgress } from './TaskProgress';
import { ReportAddress, RouteChanges, RouteNotice, type DriverRouteChange } from './RouteChanges';
import { createClient } from '@/lib/supabase/server';
import { EtaReport } from '../../EtaReport';
import { SpaceReport } from '../../SpaceReport';
import { getSpaceContext } from '@/lib/driverApp/space';
import { askSpaceAfter, spaceStopsLeft } from '@/lib/driverApp/spaceStops';
import { PunctualityChip } from '../../PunctualityChip';
import { PlaceRate } from './PlaceRate';

/**
 * Задание водителя.
 *
 * Сверху — баннер следующего действия, как у DFDS: водитель не ищет, что
 * делать, экран говорит это одной строкой. Ниже — лента точек: пройденные
 * с отметкой, текущая раскрыта, будущие — адресом.
 *
 * Действия непройденных точек рисуются заранее, а показывает их
 * TaskProgress: без связи следующая точка должна открыться сразу после
 * «Tehty», не дожидаясь, пока отметка дойдёт до сервера.
 */
export default async function DriverTaskPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();

  const [tasks, { t, m }, chatLang] = await Promise.all([getDriverTasks(), getDriverI18n(locale), driverLocaleOf(locale)]);
  const task = tasks.find((x) => x.id === id);
  if (!task) notFound();

  const running = task.status === 'IN_PROGRESS';
  /* Снимки нужны только на идущем рейсе: там осмотр и сравнение сторон. */
  /* Правки маршрута, которых водитель ещё не отметил (только его рейс — решает база). */
  const active = running || task.status === 'AWAIT_DRIVER';
  const checkStopId = task.stops.find((s) => s.role === 'PICKUP')?.id ?? null;
  /* Три запроса разом, а не друг за другом (22.11.2026): экран рейса открывался втрое дольше, чем нужно. */
  const supabase = await createClient();
  /*
   * Свободное место в кузове — только идущий экспресс, где кузов делят, и
   * пока у машины впереди погрузка или выгрузка: после последней выгрузки
   * пустой машины спрашивать не о чем (сквозной прогон 24.11.2026).
   */
  const sharesBody = spaceStopsLeft(task, tasks);
  const [photos, { data: changeRows }, { data: tripTrailers }, space, { data: placeRows }] = await Promise.all([
    running ? getTripPhotos(task.id) : Promise.resolve([]),
    active ? supabase.rpc('driver_route_changes', { p_order_id: task.id }) : Promise.resolve({ data: [] }),
    running && checkStopId ? supabase.rpc('driver_trip_trailers') : Promise.resolve({ data: [] }),
    sharesBody ? getSpaceContext(task.id) : Promise.resolve(null),
    /* Что известно о площадках точек (этап 8): оценки водителей, туалет, стоянка, обычное время. */
    supabase.rpc('driver_place_info', { p_stops: task.stops.map((s) => s.id) }),
  ]);
  const places = (placeRows ?? {}) as unknown as Record<string, PlaceInfo>;
  const routeChanges: DriverRouteChange[] = (changeRows ?? []).map((r) => ({
    id: r.id,
    kind: r.kind,
    stopLabel: r.stop_label,
    changes: (r.changes ?? {}) as DriverRouteChange['changes'],
    createdAt: r.created_at,
    reason: r.reason,
  }));

  /*
   * Та ли машина: на первой погрузке водитель подтверждает номера —
   * тягача (его машина в рейсе) и прицепа (единица заказа или прицеп сцепки).
   */
  const plates = {
    truck: task.plate,
    trailer: task.trailer_plate ?? (tripTrailers ?? []).find((r) => r.order_id === task.id)?.plate ?? null,
  };

  /* Перегон закрывается фото при сдаче — напоминать о накладной незачем. */
  const hasCmr = isTransfer(task.stops) || photos.some((p) => p.kind === 'CMR');
  const lastStop = task.stops[task.stops.length - 1];
  const allDone = task.stops.length > 0 && task.stops.every((s) => s.completed_at);

  const progress = task.stops.map((stop) => ({
    id: stop.id,
    sequence: stop.sequence,
    arrived: Boolean(stop.arrived_at),
    completed: Boolean(stop.completed_at),
    stopOf: m('driverApp.stopOf', { n: stop.sequence + 1, total: task.stops.length }),
    title: `${stopTitle(t, stop.role, task.haul_kind)} · ${stop.city}`,
  }));

  const content = (
    <main className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <Link href={`/${locale}/driver`} className="flex h-12 items-center text-[16px] font-semibold text-accent">
          ← {t.driverApp.back}
        </Link>
        <span className="font-mono text-[17px] font-bold tracking-tight">{task.ref}</span>
      </header>

      {running ? (
        <TaskBanner />
      ) : (
        <div className="rounded-card bg-accent px-4 py-4 text-center text-[17px] font-semibold text-accent-ink">
          {t.orderStatus[task.status]}
        </div>
      )}

      {active && <RouteChanges orderId={task.id} changes={routeChanges} />}
      {active && <RouteNotice />}

      {/* «Paljonko tilaa jäi?» — в любой момент рейса; после погрузки и выгрузки спрашивает сам. */}
      {space && (
        <section className="rounded-card border border-line bg-surface px-4 py-3">
          <SpaceReport context={space} />
        </section>
      )}

      {running && allDone && lastStop && <CmrMissing orderId={task.id} stopId={lastStop.id} hasCmr={hasCmr} />}

      {(task.trailer_plate || task.trailer || task.comment) && (
        <section className="rounded-card border border-line bg-surface px-4 py-3">
          {task.trailer_plate && (
            <p className="font-mono text-2xl font-bold tracking-tight">{task.trailer_plate}</p>
          )}
          {task.trailer && <p className="text-[15px] text-ink-muted">{task.trailer}</p>}
          {task.comment && <p className="mt-2 text-[15px]">{task.comment}</p>}
        </section>
      )}

      <ol className="flex flex-col">
        {task.stops.map((stop, index) => (
          <StopItem
            key={stop.id}
            task={task}
            photos={photos}
            stop={stop}
            locale={locale}
            running={running}
            last={index === task.stops.length - 1}
            hasCmr={hasCmr}
            plates={stop.id === checkStopId ? plates : null}
            askSpace={Boolean(space) && askSpaceAfter(task, tasks, stop)}
            place={places[stop.id] ?? null}
          />
        ))}
      </ol>

      {running && (
        <ReportAddress
          orderId={task.id}
          stops={task.stops
            .filter((s) => !s.completed_at)
            .map((s) => ({ id: s.id, label: `${stopTitle(t, s.role, task.haul_kind)} · ${s.place_name ?? s.company_name ?? s.city}` }))}
        />
      )}
      {running && <ProblemForm orderId={task.id} />}

      {/* Переписка с заказчиком и диспетчером: быстрые ответы — одной кнопкой. */}
      <OrderChat orderId={task.id} lang={chatLang} variant="driver" />
    </main>
  );

  return running ? <TaskProgress stops={progress}>{content}</TaskProgress> : content;
}

/*
 * Где снимается осмотр и где берутся подпись и накладная.
 *
 * Осмотр — там, где единица меняет состояние: зацеп, выгрузка, отцепка.
 *
 * Подпись и CMR — только на погрузке и выгрузке, где есть человек,
 * который отдаёт или принимает груз. Зацеп и отцепка полуприцепа или
 * контейнера проходят на площадке без людей, и подписывать там некому.
 * У экспресса точка забора — это погрузка груза у отправителя, и там
 * подпись берётся.
 */
const INSPECT = new Set(['PICKUP', 'DELIVERY', 'TRAILER_RETURN']);

type PlaceInfo = {
  ratings: number;
  score: number | null;
  toilet: number | null;
  parking: number | null;
  minutes: number | null;
  mine: number | null;
};

/** Сводка площадки одной строкой: оценка, обычное время на месте, туалет, стоянка. */
function PlaceLine({ place, labels, decimal }: { place: PlaceInfo; decimal: (n: number) => string; labels: { onSite: string; wcYes: string; wcNo: string; parkingYes: string; parkingNo: string } }) {
  const parts = [
    place.score != null ? `★ ${decimal(place.score)} (${place.ratings})` : null,
    place.minutes != null ? labels.onSite.replace('{n}', String(place.minutes)) : null,
    place.toilet != null ? (place.toilet >= 0.5 ? labels.wcYes : labels.wcNo) : null,
    place.parking != null ? (place.parking >= 0.5 ? labels.parkingYes : labels.parkingNo) : null,
  ].filter(Boolean);
  if (parts.length === 0) return null;
  return <p className="mt-0.5 text-[14px] text-ink-muted">{parts.join(' · ')}</p>;
}


function confirmationAt(role: string, unit: boolean): 'load' | 'unload' | null {
  if (role === 'EXTRA_LOAD' || (role === 'PICKUP' && !unit)) return 'load';
  if (role === 'DELIVERY' || role === 'EXTRA_UNLOAD') return 'unload';
  return null;
}

async function StopItem({
  task,
  photos,
  stop,
  locale,
  running,
  last,
  hasCmr,
  plates,
  askSpace,
  place,
}: {
  task: DriverTask;
  photos: TripPhoto[];
  stop: DriverStop;
  locale: Locale;
  running: boolean;
  last: boolean;
  hasCmr: boolean;
  /** Первая погрузка: номера для подтверждения. */
  plates: { truck: string | null; trailer: string | null } | null;
  /**
   * После отметки спросить «Paljonko tilaa jäi?»: лист на рейсе есть,
   * точка — погрузка или выгрузка и у машины впереди ещё есть такие.
   */
  askSpace: boolean;
  /** Сводка площадки по оценкам водителей и времени визитов (этап 8). */
  place: PlaceInfo | null;
}) {
  const { t, m, f } = await getDriverI18n(locale);
  const done = Boolean(stop.completed_at);
  const unit = task.haul_kind === 'TRAILER' || task.haul_kind === 'CONTAINER';
  const confirmation = confirmationAt(stop.role, unit);

  const destination =
    stop.lat != null && stop.lon != null
      ? `${stop.lat},${stop.lon}`
      : encodeURIComponent(addressWithCity(stop.address, stop.city));

  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        {running ? (
          <StopDot stopId={stop.id} />
        ) : (
          <span
            className={cn(
              'mt-1.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
              done ? 'bg-ok text-white' : 'border-2 border-line-strong',
            )}
          >
            {done ? '✓' : ''}
          </span>
        )}
        {!last && <span className="w-0.5 flex-1 bg-line" />}
      </div>

      <div className={cn('flex-1 pb-6', done && 'text-ink-faint')}>
        <p className="label-micro">{stopTitle(t, stop.role, task.haul_kind)}</p>
        <p className="text-[17px] font-semibold">{stop.place_name ?? stop.company_name ?? stop.city}</p>
        <p className="text-[15px]">
          {addressWithCity(stop.address, stop.city)}
        </p>

        {stop.scheduled_date && (
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
            <span>
              {t.driverApp.window}: {f.date(`${stop.scheduled_date}T12:00:00Z`)}
              {stop.scheduled_time ? ` · ${stop.scheduled_time.slice(0, 5)}` : ''}
            </span>
            {!done && <PunctualityChip stop={stop} labels={t.driverApp} />}
          </p>
        )}
        {/* Груз точки одной строкой, как у DFDS: вес и погрузочные метры — до ворот, а не на воротах. */}
        {!done && task.ldm != null && stop.role !== 'DELIVERY' && stop.role !== 'EXTRA_UNLOAD' && (
          <p className="mt-0.5 text-[14px] text-ink-muted">{f.decimal(task.ldm)} LDM</p>
        )}

        {!done && place && <PlaceLine place={place} labels={t.driverApp.placeRating} decimal={f.decimal} />}

        {done && stop.completed_at && (
          <p className="mt-1 text-[15px] font-semibold text-ok">
            {t.driverApp.stopDone} {stopDateTime(f, stop.completed_at, stop.country)}
          </p>
        )}
        {/* Оценить площадку — после выполненной точки, пока рейс не закрыт (этап 8). */}
        {done && !task.closed_at && <PlaceRate stopId={stop.id} mine={place?.mine ?? null} />}

        {running && !done && (
          <>
            <StopGate stopId={stop.id} when="completedQueued">
              <p className="mt-1 text-[15px] font-semibold text-ok">
                {t.driverApp.stopDone}
                <QueuedMark />
              </p>
            </StopGate>

            <StopGate stopId={stop.id} when="current">
              <div className="mt-3 flex flex-col gap-2">
                <dl className="flex flex-col gap-1 text-[15px]">
                  {stop.external_ref && (
                    <div>
                      <dt className="inline text-ink-muted">{t.driverApp.ref}: </dt>
                      <dd className="inline font-mono font-semibold">{stop.external_ref}</dd>
                    </div>
                  )}
                  {stop.trailer_loaded != null && (
                    <div>
                      {unitLabel(t, task.haul_kind)}: {stop.trailer_loaded ? t.driverApp.loaded : t.driverApp.emptyUnit}
                    </div>
                  )}
                  {stop.cargo_weight_kg != null && (
                    <div>
                      {t.driverApp.weight}: {f.number(stop.cargo_weight_kg)} kg
                    </div>
                  )}
                  {stop.seal_required && <div className="font-semibold text-warn">{t.driverApp.seal}</div>}
                  {stop.note && (
                    <div>
                      {t.driverApp.note}: {stop.note}
                    </div>
                  )}
                  {stop.contact_name && (
                    <div>
                      {t.driverApp.contact}: {stop.contact_name}
                    </div>
                  )}
                </dl>

                <div className="flex gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-12 flex-1 items-center justify-center rounded-control border border-line bg-surface text-[15px] font-semibold"
                  >
                    {t.driverApp.navigate}
                  </a>
                  {stop.contact_phone && (
                    <a
                      href={`tel:${stop.contact_phone}`}
                      className="flex h-12 flex-1 items-center justify-center rounded-control border border-line bg-surface text-[15px] font-semibold"
                    >
                      {t.driverApp.call}
                    </a>
                  )}
                </div>

                <StopGate stopId={stop.id} when="beforeArrive">
                  <Arrive stopId={stop.id} />
                  {/* Пока едет — может сказать, когда будет (24.11.2026). */}
                  <EtaReport
                    locale={locale}
                    stopId={stop.id}
                    country={stop.country}
                    place={stop.place_name ?? stop.company_name ?? stop.city}
                    current={stop.eta_at ? { etaAt: stop.eta_at, updatedAt: stop.eta_updated_at ?? null } : null}
                  />
                </StopGate>

                <StopGate stopId={stop.id} when="afterArrive">
                  <p className="text-[15px] font-semibold text-ok">
                    ✓{' '}
                    {stop.arrived_at
                      ? m('driverApp.arrivedAt', { time: stopTime(f, stop.arrived_at, stop.country) })
                      : t.driverApp.arrive}
                    <StopGate stopId={stop.id} when="arrivedQueued">
                      <QueuedMark />
                    </StopGate>
                  </p>

                  {INSPECT.has(stop.role) && (
                    <Inspection
                      orderId={task.id}
                      stopId={stop.id}
                      unit={unit}
                      sealRequired={Boolean(stop.seal_required)}
                      delivery={stop.role !== 'PICKUP'}
                      photos={photos}
                    />
                  )}

                  {confirmation && (
                    <Confirmation
                      orderId={task.id}
                      stopId={stop.id}
                      photos={photos}
                      pickup={confirmation === 'load'}
                    />
                  )}

                  {last && (
                    <CmrReminder orderId={task.id} stopId={stop.id} hasCmr={hasCmr} withScan={!confirmation} />
                  )}

                  <StopDone
                    stopId={stop.id}
                    plates={plates}
                    photosExpected={INSPECT.has(stop.role)}
                    photosTaken={photos.filter((photo) => photo.stopId === stop.id).length}
                    spaceOrderId={askSpace ? task.id : null}
                  />
                </StopGate>
              </div>
            </StopGate>
          </>
        )}
      </div>
    </li>
  );
}
