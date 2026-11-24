import { sharesSpace, type HaulKind } from '../orders/haul.ts';

/**
 * Когда водителю спрашивать «Paljonko tilaa jäi?» (24.11.2026).
 *
 * Сквозной прогон 24.11.2026: после последней выгрузки пустой машины
 * лист открывался сам — место больше никому не нужно, рейс кончился.
 * Теперь вопрос и кнопка — только пока у машины впереди есть погрузка
 * или выгрузка хотя бы одного идущего рейса, где кузов делят.
 *
 * Машина — по госномеру задания: у водителя рейсы его машины; номера
 * нет — только сам рейс.
 */

/** Погрузка и выгрузка меняют место в кузове. */
export const SPACE_ROLES: ReadonlySet<string> = new Set(['PICKUP', 'EXTRA_LOAD', 'DELIVERY', 'EXTRA_UNLOAD']);

type SpaceStop = { id: string; sequence: number; role: string; completed_at: string | null };
type SpaceTrip = { id: string; status: string; haul_kind: HaulKind; plate: string | null; stops: readonly SpaceStop[] };

/** Идущий рейс экспресса, где кузов делят (то же, что spaceTask). */
export function sharesBody(task: Pick<SpaceTrip, 'status' | 'haul_kind'>): boolean {
  return task.status === 'IN_PROGRESS' && sharesSpace(task.haul_kind);
}

/** Идущие рейсы той же машины, где кузов делят, — сам рейс первым. */
function vehicleTrips(task: SpaceTrip, tasks: readonly SpaceTrip[]): SpaceTrip[] {
  const others = task.plate ? tasks.filter((x) => x.id !== task.id && x.plate === task.plate && sharesBody(x)) : [];
  return [task, ...others];
}

/** Осталась ли у машины непройденная погрузка или выгрузка — тогда кнопка «Ilmoita vapaa tila» нужна. */
export function spaceStopsLeft(task: SpaceTrip, tasks: readonly SpaceTrip[]): boolean {
  if (!sharesBody(task)) return false;
  return vehicleTrips(task, tasks).some((trip) => trip.stops.some((s) => SPACE_ROLES.has(s.role) && !s.completed_at));
}

/**
 * Спросить ли о месте сразу после отметки этой точки: точка — погрузка
 * или выгрузка, и после неё у машины ещё будет погрузка или выгрузка.
 * В своём рейсе считаются только точки дальше по порядку: без связи
 * водитель отмечает подряд, и прежние точки сервер ещё видит открытыми.
 */
export function askSpaceAfter(task: SpaceTrip, tasks: readonly SpaceTrip[], stop: Pick<SpaceStop, 'id' | 'sequence' | 'role'>): boolean {
  if (!sharesBody(task) || !SPACE_ROLES.has(stop.role)) return false;
  return vehicleTrips(task, tasks).some((trip) =>
    trip.stops.some(
      (s) =>
        s.id !== stop.id &&
        SPACE_ROLES.has(s.role) &&
        !s.completed_at &&
        (trip.id !== task.id || s.sequence > stop.sequence),
    ),
  );
}
