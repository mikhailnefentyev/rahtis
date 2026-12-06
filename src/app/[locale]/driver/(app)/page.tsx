import Link from 'next/link';
import { cn } from '@/lib/cn';
import { addressWithCity } from '@/lib/orders/stopTime';
import { notFound } from 'next/navigation';
import { acceptTaskAction } from '@/lib/driverApp/actions';
import { getDriver } from '@/lib/driverApp/session';
import { getDriverTasks, nextStop, type DriverTask } from '@/lib/driverApp/tasks';
import { isLocale, type Locale } from '@/lib/i18n';
import { getDriverI18n } from '@/lib/driverApp/i18n';
import { stopTitle, unitLabel } from '@/lib/orders/haul';
import { GaugeIcon } from '../training/icons';
import { DeclineTask } from './DeclineTask';
import { PushSetup } from './PushSetup';
import { ShiftBar } from './ShiftBar';
import { DriverInbox } from './DriverInbox';
import { EtaReport } from './EtaReport';
import { SpaceReport } from './SpaceReport';
import { getSpaceContext } from '@/lib/driverApp/space';
import { spaceStopsLeft } from '@/lib/driverApp/spaceStops';
import { TaskTabs } from './TaskTabs';
import { TruckPhoto } from '@/components/domain/TruckPhoto';
import { createClient } from '@/lib/supabase/server';
import type { SiteState } from './site/SiteScreen';
import { PunctualityChip } from './PunctualityChip';

/**
 * Главный экран водителя: смена и задания.
 *
 * Карточка задания отвечает на один вопрос — что делать дальше. Поэтому
 * в ней номер единицы крупно, первая непройденная точка и одна кнопка.
 */
export default async function DriverHome({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ locale }, { tab }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();

  const supabase = await createClient();
  const [driver, tasks, { t, f }, { data: siteData }, { data: outData }, { data: inspectionData }, { data: tripTrailerRows }] = await Promise.all([
    getDriver(),
    getDriverTasks(),
    getDriverI18n(locale),
    supabase.rpc('driver_site_state'),
    /* Машина вне работы (сервис, дефект «ехать нельзя», просроченный katsastus). */
    supabase.rpc('driver_vehicle_downtime'),
    /* Осмотрена ли машина сегодня — плитка осмотра показывает это без захода на экран. */
    supabase.rpc('driver_inspection_state'),
    /* Прицеп рейса перевозчика (конструктор сцепок) — тем же заходом, а не отдельным после (22.11.2026). */
    supabase.rpc('driver_trip_trailers'),
  ]);
  const inspection = inspectionData as unknown as { vehicle: { id: string } | null; today: { inspected_at: string }[] } | null;
  const inspectedAt = inspection?.today[0]?.inspected_at ?? null;
  const outOfService = outData as unknown as { reason: 'SERVICE' | 'DEFECT' | 'INSPECTION' } | null;
  /* Прицеп рейса перевозчика (конструктор сцепок) — водитель видит, что цеплять. */
  const ownTrailer = new Map((tripTrailerRows ?? []).map((r) => [r.order_id, r.plate]));
  if (!driver) return null;

  const showDone = tab === 'done';
  const visible = tasks.filter((task) => (showDone ? task.status === 'DONE' : task.status !== 'DONE'));
  /* Работа на объекте — такое же задание, как рейс: открытые объекты компании в общем списке. */
  /* Объект под самосвальный заказ показывается карточкой заказа, а не второй раз объектом. */
  const siteJobs = showDone ? [] : ((siteData as unknown as SiteState | null)?.jobs ?? []).filter((job) => !job.order_id);

  return (
    <main className="flex flex-col gap-4">
      <header className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{t.driverApp.tasks}</h1>
        {/* Не приветствие, а машина: водитель, пересевший на другую, видит это сразу. */}
        <span className="font-mono text-[17px] font-bold tracking-tight">{driver.plate ?? t.driverApp.noVehicle}</span>
      </header>

      {/* Своя машина с её номером на бампере — узнаётся раньше, чем прочитан номер. */}
      {driver.plate && (
        <TruckPhoto
          make={driver.vehicle_make}
          vehicleClass={driver.vehicle_class}
          plate={driver.plate}
          color={driver.vehicle_color}
          country={driver.company_country}
          sizes="(min-width: 640px) 560px, 100vw"
          priority
        />
      )}

      {/* Без уведомлений прямой заказ водитель увидит, только открыв приложение. */}
      <PushSetup compact />

      {/* Что ждёт водителя помимо карточек: правки маршрута, незакрытая смена. Пусто — блока нет. */}
      <DriverInbox locale={locale} />

      {outOfService && (
        <Link
          href={`/${locale}/driver/defect`}
          className="rounded-card border border-danger/40 bg-danger/10 px-4 py-3 text-[15px] font-semibold text-danger"
        >
          {t.defectDriver.outOfService[outOfService.reason]}
        </Link>
      )}

      {/* Порядок — как идёт день: смена, быстрые действия, работа. */}
      <div id="shift" className="scroll-mt-4">
        <ShiftBar shift={driver.shift} />
      </div>

      {/*
        Быстрые действия — плитками в один ряд, не выше карточки смены:
        заправка — у колонки одной кнопкой, тренажёр — в свободную минуту.
        Задания и смена остаются главным на экране.
      */}
      {/* Ассистент (06.12.2026): строка «спросить» над плитками, как поиск, — текстом или голосом. */}
      <Link
        href={`/${locale}/driver/assistant`}
        className="flex min-h-14 items-center gap-3 rounded-card border border-line bg-surface px-4 py-3 text-[16px] text-ink-muted shadow-sm active:bg-line/40"
      >
        <SparkIcon />
        <span className="min-w-0 flex-1 truncate">{t.driverApp.assistant.entry}</span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
          <MicSmallIcon />
        </span>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        {/* Осмотр перед выездом — первым: с него начинается день. Смена идёт, а осмотра нет — плитка подсвечена. */}
        {inspection?.vehicle && (
          <QuickTile
            href={`/${locale}/driver/inspection`}
            icon={<CheckIcon />}
            label={t.defectDriver.inspection.entry}
            note={inspectedAt ? `${t.defectDriver.inspection.doneAt} ${f.time(inspectedAt)}` : t.defectDriver.inspection.notToday}
            attention={!inspectedAt && !!driver.shift}
          />
        )}
        <QuickTile href={`/${locale}/driver/fuel`} icon={<FuelIcon />} label={t.fuelDriver.entry} />
        {/* Расходы (06.12.2026): стоянка, дорога, паром — с чеком, рядом с заправкой. */}
        <QuickTile href={`/${locale}/driver/expense`} icon={<ReceiptIcon />} label={t.driverApp.expense.title} />
        {/* Дефект машины — у машины, одной кнопкой: перевозчик узнаёт сразу, а не на следующей смене. */}
        <QuickTile href={`/${locale}/driver/defect`} icon={<WrenchIcon />} label={t.defectDriver.entry} />
        {/* Авария или «чуть не случилось» (06.12.2026): отчёт с фото — перевозчику и для страховой. */}
        <QuickTile href={`/${locale}/driver/incident`} icon={<AlertIcon />} label={t.driverApp.incident.title} />
        {/* Документы для проверки на дороге (06.12.2026): удостоверения, лицензия, страховка, машина, CMR. */}
        <QuickTile href={`/${locale}/driver/documents`} icon={<FolderIcon />} label={t.driverApp.roadDocs.tile} />
        {/* Плиток чётное число — без осмотра; с ним тренажёр на всю ширину. */}
        <QuickTile href={`/${locale}/driver/training`} icon={<GaugeIcon />} label={t.training.title} className={inspection?.vehicle ? 'col-span-2' : undefined} />
      </div>

      <TaskTabs showDone={showDone} />

      {visible.length === 0 && siteJobs.length === 0 ? (
        <p className="py-12 text-center text-[17px] text-ink-muted">{t.driverApp.noTasks}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {siteJobs.map((job) => (
            <li key={job.id}>
              <SiteJobCard job={job} locale={locale} />
            </li>
          ))}
          {visible.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                locale={locale}
                ownTrailer={ownTrailer.get(task.id) ?? null}
                spaceOpen={spaceStopsLeft(task, tasks)}
              />
            </li>
          ))}
        </ul>
      )}

    </main>
  );
}

async function TaskCard({
  task,
  locale,
  ownTrailer = null,
  spaceOpen = false,
}: {
  task: DriverTask;
  locale: Locale;
  ownTrailer?: string | null;
  /** Идущий экспресс, где кузов делят, и у машины впереди погрузка или выгрузка (spaceStopsLeft). */
  spaceOpen?: boolean;
}) {
  const [{ t, f }, space] = await Promise.all([
    getDriverI18n(locale),
    /* Свободное место в кузове — идущий экспресс, где кузов делят (24.11.2026). */
    spaceOpen ? getSpaceContext(task.id) : Promise.resolve(null),
  ]);
  const stop = nextStop(task) ?? task.stops[0];
  /* Единица заказчика (перецеп, контейнер) или свой прицеп рейса. */
  const unit = task.trailer_plate ?? ownTrailer ?? (task.container_feet ? `${task.container_feet} ft` : null);

  return (
    <article className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3 text-surface">
        <span className="font-mono text-[17px] font-bold tracking-tight">{task.ref}</span>
        <span className="text-sm">{t.orderStatus[task.status]}</span>
      </div>

      <div className="flex flex-col gap-3 px-4 py-4">
        <dl className="grid grid-cols-2 gap-3">
          <div>
            {/* Подпись по виду перевозки: у фургона нет «прицепа / контейнера» (прогон 24.11.2026). */}
            <dt className="label-micro">{unitLabel(t, task.haul_kind)}</dt>
            <dd className="font-mono text-xl font-bold tracking-tight">{unit ?? t.haulKind[task.haul_kind]}</dd>
          </div>
          <div>
            <dt className="label-micro">{t.driverApp.vehicle}</dt>
            <dd className="font-mono text-xl font-bold tracking-tight">{task.plate ?? '—'}</dd>
          </div>
        </dl>

        {stop && (
          <div>
            <p className="label-micro">
              {t.driverApp.next} · {stopTitle(t, stop.role, task.haul_kind)}
            </p>
            <p className="text-[17px] font-semibold">{stop.place_name ?? stop.company_name ?? stop.city}</p>
            <p className="text-[15px] text-ink-muted">
              {addressWithCity(stop.address, stop.city)}
            </p>
            {stop.scheduled_date && (
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-ink-muted">
                <span>
                  {f.date(`${stop.scheduled_date}T12:00:00Z`)}
                  {stop.scheduled_time ? ` · ${stop.scheduled_time.slice(0, 5)}` : ''}
                </span>
                {/* Успевает ли — только на идущем рейсе: у принятого заранее «опоздание» ещё ничего не значит. */}
                {task.status === 'IN_PROGRESS' && !stop.completed_at && <PunctualityChip stop={stop} labels={t.driverApp} />}
              </p>
            )}
          </div>
        )}

        {/* Время прибытия на следующую точку — водитель сообщает сам, пока не приехал (24.11.2026). */}
        {task.status === 'IN_PROGRESS' && stop && !stop.arrived_at && !stop.completed_at && (
          <EtaReport
            locale={locale}
            stopId={stop.id}
            country={stop.country}
            place={stop.place_name ?? stop.company_name ?? stop.city}
            current={stop.eta_at ? { etaAt: stop.eta_at, updatedAt: stop.eta_updated_at ?? null } : null}
          />
        )}

        {/* «Ilmoita vapaa tila» — в любой момент, пока рейс идёт. */}
        {space && <SpaceReport context={space} />}

        {task.status === 'AWAIT_DRIVER' ? (
          <>
            <p className="text-[15px] text-ink-muted">
              {task.direct ? t.driverApp.directHint : t.driverApp.awaitHint}
            </p>
            <form action={acceptTaskAction}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="order_id" value={task.id} />
              <button className="h-14 w-full rounded-control bg-accent text-[17px] font-semibold text-accent-ink">
                ✓ {t.driverApp.accept}
              </button>
            </form>
            <DeclineTask
              locale={locale}
              orderId={task.id}
              labels={{
                decline: t.driverApp.decline,
                confirm: t.driverApp.declineConfirm,
                yes: t.driverApp.declineYes,
              }}
            />
          </>
        ) : (
          <Link
            /* Стройка идёт экраном объекта: прибытие, рейсы с весами, конец дня. */
            href={task.haul_kind === 'TIPPER' ? `/${locale}/driver/site?order=${task.id}` : `/${locale}/driver/task/${task.id}`}
            className="flex h-14 items-center justify-center rounded-control bg-accent text-[17px] font-semibold text-accent-ink"
          >
            {t.driverApp.open}
          </Link>
        )}
      </div>
    </article>
  );
}

/** Объект на главном экране: где, для кого и сколько рейсов сегодня. Работа — на экране объекта. */
async function SiteJobCard({ job, locale }: { job: SiteState['jobs'][number]; locale: Locale }) {
  const { t, f } = await getDriverI18n(locale);
  const day = job.day;

  return (
    <article className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3 text-surface">
        <span className="min-w-0 truncate text-[17px] font-bold tracking-tight">{job.name}</span>
        <span className="shrink-0 text-sm">{t.siteWork.title}</span>
      </div>
      <div className="flex flex-col gap-3 px-4 py-4">
        <div>
          <p className="text-[17px] font-semibold">{job.customer_name}</p>
          {job.address && <p className="text-[15px] text-ink-muted">{job.address}</p>}
          {day && (
            <p className="mt-1 text-[15px]">
              {t.siteWork.arrivedAt} <span className="font-mono font-semibold">{f.time(day.arrived_at)}</span> ·{' '}
              {t.siteWork.loadsToday}: <span className="font-semibold">{day.loads.length}</span>
            </p>
          )}
        </div>
        <Link
          href={`/${locale}/driver/site?job=${job.id}`}
          className="flex h-14 items-center justify-center rounded-control bg-accent text-[17px] font-semibold text-accent-ink"
        >
          {day ? t.driverApp.open : t.siteWork.arrive}
        </Link>
      </div>
    </article>
  );
}

/** Плитка быстрого действия: значок и подпись, во всю высоту под палец; note — строка состояния под подписью. */
function QuickTile({
  href,
  icon,
  label,
  note,
  attention,
  className,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  note?: string;
  attention?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex min-h-20 flex-col items-start justify-between gap-2 rounded-card border bg-surface px-4 py-3',
        attention ? 'border-warn/60 bg-warn/5' : 'border-line',
        className,
      )}
    >
      <span className={cn('flex size-10 items-center justify-center rounded-control', attention ? 'bg-warn/15 text-warn' : 'bg-accent-wash text-accent')}>{icon}</span>
      <span className="flex flex-col gap-0.5">
        <span className="text-[16px] leading-tight font-semibold">{label}</span>
        {note && <span className={cn('text-[13px] leading-tight', attention ? 'font-semibold text-warn' : 'text-ink-muted')}>{note}</span>}
      </span>
    </Link>
  );
}

/** Осмотр перед выездом: планшет с галочкой. */
function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.5V3h6v1.5" />
      <path d="m9 13 2 2 4-4" />
    </svg>
  );
}

/** Дефект и обслуживание: гаечный ключ. */
function WrenchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8a2.8 2.8 0 0 1-4-4l8-8-1.3-1.3a4 4 0 0 0-5-5L13 5z" />
    </svg>
  );
}

/** Авария или опасный случай: треугольник с восклицательным знаком. */
function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

/** Ассистент: искра. */
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6 shrink-0 text-accent">
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16Z" />
    </svg>
  );
}

function MicSmallIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

/** Документы для проверки: папка. */
function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
      <path d="M8 14h8" />
    </svg>
  );
}

/** Расходы: чек с зубчатым краем. */
function ReceiptIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21V3Z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </svg>
  );
}

/** Заправка: колонка с пистолетом. */
function FuelIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" />
      <path d="M3 21h12" />
      <path d="M7 8h4" />
      <path d="M14 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3" />
    </svg>
  );
}
