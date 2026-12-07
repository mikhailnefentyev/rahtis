'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { TruckPhoto } from '@/components/domain/TruckPhoto';
import { IconTile, type IconTileTone } from '@/components/ui/IconTile';
import { FolderOpen, GasPump, GraduationCap, ListChecks, Microphone, Receipt, Siren, Sparkle, Wrench, type Icon } from '@/components/ui/icons';
import type { DriverSpaceContext } from '@/lib/driverApp/space';
import { acceptTaskAction } from '@/lib/driverApp/actions';
import { useDriverMe, useDriverRefresh } from '@/lib/driverApp/query';
import { nextStop } from '@/lib/driverApp/stops';
import type { DriverTask } from '@/lib/driverApp/tasks';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n/provider';
import { stopTitle, unitLabel } from '@/lib/orders/haul';
import { addressWithCity } from '@/lib/orders/stopTime';
import { DriverSkeleton } from '../DriverSkeleton';
import { DeclineTask } from './DeclineTask';
import { DriverInbox } from './DriverInbox';
import { EtaReport } from './EtaReport';
import { useHomeData } from './homeData';
import { PunctualityChip } from './PunctualityChip';
import { PushSetup } from './PushSetup';
import { ShiftBar } from './ShiftBar';
import type { SiteState } from './site/SiteScreen';
import { SpaceReport } from './SpaceReport';
import { TaskTabs } from './TaskTabs';

/**
 * Главный экран водителя: смена и задания.
 *
 * Карточка задания отвечает на один вопрос — что делать дальше. Поэтому
 * в ней номер единицы крупно, первая непройденная точка и одна кнопка.
 *
 * Рисуется в телефоне (07.12.2026): задания — из сохранённого сразу,
 * свежие — в фоне (/api/driver/home); «Активные / Выполненные» — без сервера.
 */
export function HomeScreen() {
  const { t, f, locale } = useI18n();
  const driver = useDriverMe();
  const data = useHomeData();
  /* ?tab=done — только с какой половины начать; дальше переключение в телефоне, адрес не меняется (смену адреса Next грузит с сервера). */
  const asked = useSearchParams().get('tab') === 'done';
  const [showDone, setShowDone] = useState(asked);

  if (!driver || !data) return <DriverSkeleton />;

  const { tasks, inspection, outOfService } = data;
  const inspectedAt = inspection.inspectedAt;
  const visible = tasks.filter((task) => (showDone ? task.status === 'DONE' : task.status !== 'DONE'));
  /* Работа на объекте — такое же задание, как рейс: открытые объекты компании в общем списке. */
  /* Объект под самосвальный заказ показывается карточкой заказа, а не второй раз объектом. */
  const siteJobs = showDone ? [] : (data.site?.jobs ?? []).filter((job) => !job.order_id);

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
      <DriverInbox items={data.needs} />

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
        <Sparkle aria-hidden size={24} weight="duotone" className="shrink-0 text-attention" />
        <span className="min-w-0 flex-1 truncate">{t.driverApp.assistant.entry}</span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
          <Microphone aria-hidden size={20} weight="duotone" />
        </span>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        {/* Осмотр перед выездом — первым: с него начинается день. Смена идёт, а осмотра нет — плитка подсвечена. */}
        {inspection.hasVehicle && (
          <QuickTile
            href={`/${locale}/driver/inspection`}
            icon={ListChecks}
            tone="ok"
            label={t.defectDriver.inspection.entry}
            note={inspectedAt ? `${t.defectDriver.inspection.doneAt} ${f.time(inspectedAt)}` : t.defectDriver.inspection.notToday}
            attention={!inspectedAt && !!driver.shift}
          />
        )}
        <QuickTile href={`/${locale}/driver/fuel`} icon={GasPump} tone="hazard" label={t.fuelDriver.entry} />
        {/* Расходы (06.12.2026): стоянка, дорога, паром — с чеком, рядом с заправкой. */}
        <QuickTile href={`/${locale}/driver/expense`} icon={Receipt} tone="accent" label={t.driverApp.expense.title} />
        {/* Дефект машины — у машины, одной кнопкой: перевозчик узнаёт сразу, а не на следующей смене. */}
        <QuickTile href={`/${locale}/driver/defect`} icon={Wrench} tone="live" label={t.defectDriver.entry} />
        {/* Авария или «чуть не случилось» (06.12.2026): отчёт с фото — перевозчику и для страховой. */}
        <QuickTile href={`/${locale}/driver/incident`} icon={Siren} tone="danger" label={t.driverApp.incident.title} />
        {/* Документы для проверки на дороге (06.12.2026): удостоверения, лицензия, страховка, машина, CMR. */}
        <QuickTile href={`/${locale}/driver/documents`} icon={FolderOpen} tone="accent" label={t.driverApp.roadDocs.tile} />
        {/* Плиток чётное число — без осмотра; с ним тренажёр на всю ширину. */}
        <QuickTile href={`/${locale}/driver/training`} icon={GraduationCap} tone="attention" label={t.training.title} className={inspection.hasVehicle ? 'col-span-2' : undefined} />
      </div>

      <TaskTabs showDone={showDone} onChange={setShowDone} />

      {visible.length === 0 && siteJobs.length === 0 ? (
        <p className="py-12 text-center text-[17px] text-ink-muted">{t.driverApp.noTasks}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {siteJobs.map((job) => (
            <li key={job.id}>
              <SiteJobCard job={job} />
            </li>
          ))}
          {visible.map((task) => (
            <li key={task.id}>
              <TaskCard task={task} ownTrailer={data.trailers[task.id] ?? null} space={data.space[task.id] ?? null} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function TaskCard({
  task,
  ownTrailer,
  space,
}: {
  task: DriverTask;
  ownTrailer: string | null;
  /** Свободное место в кузове — идущий экспресс, где кузов делят (24.11.2026). */
  space: DriverSpaceContext | null;
}) {
  const { t, f, locale } = useI18n();
  const refresh = useDriverRefresh();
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
            <p className="text-[15px] text-ink-muted">{addressWithCity(stop.address, stop.city)}</p>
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
            <p className="text-[15px] text-ink-muted">{task.direct ? t.driverApp.directHint : t.driverApp.awaitHint}</p>
            <form
              action={async (formData) => {
                await acceptTaskAction(formData);
                /* Принятый рейс — сразу «в работе» во вкладке и на экране блокировки (07.12.2026). */
                refresh();
              }}
            >
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="order_id" value={task.id} />
              <AcceptButton label={t.driverApp.accept} />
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

/** «Принять»: пока сервер отвечает, кнопка занята — второе нажатие не уходит. */
function AcceptButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      aria-busy={pending || undefined}
      className="h-14 w-full rounded-control bg-accent text-[17px] font-semibold text-accent-ink disabled:opacity-60"
    >
      ✓ {label}
    </button>
  );
}

/** Объект на главном экране: где, для кого и сколько рейсов сегодня. Работа — на экране объекта. */
function SiteJobCard({ job }: { job: SiteState['jobs'][number] }) {
  const { t, f, locale } = useI18n();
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
  tone = 'accent',
  label,
  note,
  attention,
  className,
}: {
  href: string;
  icon: Icon;
  /** Цвет плитки по смыслу действия (см. IconTile). */
  tone?: IconTileTone;
  label: string;
  note?: string;
  attention?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex min-h-20 flex-col items-start justify-between gap-2.5 rounded-card border bg-surface px-4 py-3 shadow-sm transition-colors active:bg-line/30',
        attention ? 'border-warn/60 bg-warn/5' : 'border-line',
        className,
      )}
    >
      {/* Цветная плитка (07.12.2026): действие находится глазами по цвету, не читая подпись. Ждёт внимания — жёлтая. */}
      <IconTile icon={icon} tone={attention ? 'warn' : tone} size="sm" />
      <span className="flex flex-col gap-0.5">
        <span className="text-[16px] leading-tight font-semibold">{label}</span>
        {note && <span className={cn('text-[13px] leading-tight', attention ? 'font-semibold text-warn' : 'text-ink-muted')}>{note}</span>}
      </span>
    </Link>
  );
}