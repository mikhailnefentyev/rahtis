import type { StopRole } from '@/types/db';
import { carriesUnit, type HaulKind } from './haul.ts';

/**
 * Этап рейса выводится из пройденных точек, а не хранится отдельно.
 *
 * ТЗ §7 задаёт шесть этапов: принял, забрал прицеп, загрузился, в пути,
 * выгрузился, сдал. Список написан под модель «забор → выгрузка», в
 * которой каждый этап случается один раз. В нынешней модели рейс — это
 * последовательность точек, и выгрузок с загрузками может быть сколько
 * угодно: «Загрузился» перестал быть одиночным событием.
 *
 * Поэтому этап не хранится, а вычисляется. Все шесть состояний из ТЗ
 * сохраняются, но обретают место: не просто «Выгрузился», а
 * «Выгрузился · Turku» — иначе при двух выгрузках статус ничего не
 * сообщает.
 *
 * Один источник на все три роли: заказчик, перевозчик и оператор считают
 * этап по одним и тем же точкам (ТЗ §7, «единый статус»).
 */

/*
 * Откуда оценка прибытия. DRIVER — водитель сам назвал время в приложении
 * (24.11.2026); по весу это то же ручное слово, что CARRIER.
 */
export type EtaSource = 'ROUTE' | 'TRAFFIC' | 'CARRIER' | 'DRIVER';

/** Ручная оценка — перевозчика или водителя: пробки и GPS её не перетирают. */
export function isManualEta(source: EtaSource | null | undefined): boolean {
  return source === 'CARRIER' || source === 'DRIVER';
}

export type TripStop = {
  sequence: number;
  role: StopRole;
  city: string;
  place_name?: string | null;
  company_name?: string | null;
  completed_at?: string | null;
  damage_note?: string | null;
  /* Где стоял отмечающий. Пусто у пройденной точки — отметки не вышло. */
  completed_lat?: number | null;
  completed_lon?: number | null;
  arrived_at?: string | null;
  /* Оценка прибытия: ставится, когда пройдена предыдущая точка. */
  eta_at?: string | null;
  eta_source?: EtaSource | null;
  /* Страна точки — пояс её времени (src/lib/orders/stopTime). */
  country?: string | null;
};

export type TripProgress = {
  /** Сколько точек пройдено из скольких. */
  done: number;
  total: number;
  /** Последняя пройденная точка — по ней и называется этап. */
  last: TripStop | null;
  /** Следующая точка. NULL, когда пройдены все. */
  next: TripStop | null;
  /** Все точки пройдены: рейс сдан и ждёт закрытия документами. */
  finished: boolean;
  /** Где замечены повреждения. Пусто — рейс чистый. */
  damaged: TripStop[];
};

/** Точки приходят упорядоченными, но полагаться на это нельзя. */
function bySequence(a: TripStop, b: TripStop): number {
  return a.sequence - b.sequence;
}

export function tripProgress(stops: TripStop[]): TripProgress {
  const ordered = [...stops].sort(bySequence);
  const completed = ordered.filter((s) => s.completed_at);

  return {
    done: completed.length,
    total: ordered.length,
    last: completed.at(-1) ?? null,
    next: ordered.find((s) => !s.completed_at) ?? null,
    finished: ordered.length > 0 && completed.length === ordered.length,
    damaged: ordered.filter((s) => s.damage_note),
  };
}

/** Место точки одной строкой: название площадки, компания или город. */
export function stopPlace(stop: TripStop): string {
  return stop.place_name ?? stop.company_name ?? stop.city;
}

/**
 * Ключ подписи этапа для словаря.
 *
 * Возвращается ключ, а не готовый текст: сборка фразы — дело словаря,
 * иначе в финском и русском получились бы разные порядки слов, склеенные
 * в коде (см. правила i18n в README).
 */
export type TripStageKey =
  | 'accepted'
  | 'trailerPicked'
  | 'containerPicked'
  | 'loaded'
  | 'unloaded'
  | 'enRoute'
  | 'handedOver'
  | 'containerReturned'
  | 'finished';

/*
 * Конец рейса (24.11.2026): «Сдал прицеп» — только когда последняя точка
 * и есть сдача прицепа или контейнера (TRAILER_RETURN). Фургон, грузовик,
 * свой заказ без прицепа, ONE_WAY без возврата кончаются выгрузкой —
 * им нейтральное «Рейс завершён».
 */
/*
 * Начало рейса (24.11.2026): «Забрал прицеп» — только когда рейс и правда
 * возит единицу (carriesUnit: TRAILER, CONTAINER), а у контейнера и слова
 * свои — «Забрал контейнер» / «Сдал контейнер», как и названия его точек
 * (stopTitle). Фургон, грузовик, свой полный полуприцеп (SEMI) и самосвал
 * на точке забора грузятся — им «Загружен». Вид не передан — тоже
 * нейтрально: про прицеп лучше промолчать, чем сказать неправду.
 */
export function tripStageKey(progress: TripProgress, haulKind?: HaulKind | null): TripStageKey {
  const returned: TripStageKey = haulKind === 'CONTAINER' ? 'containerReturned' : 'handedOver';

  if (progress.finished) return progress.last?.role === 'TRAILER_RETURN' ? returned : 'finished';
  if (!progress.last) return 'accepted';

  switch (progress.last.role) {
    case 'PICKUP':
      if (!haulKind || !carriesUnit(haulKind)) return 'loaded';
      return haulKind === 'CONTAINER' ? 'containerPicked' : 'trailerPicked';
    case 'EXTRA_LOAD':
    case 'CONTINUATION':
      return 'loaded';
    case 'EXTRA_UNLOAD':
    case 'DELIVERY':
      return 'unloaded';
    case 'TRAILER_RETURN':
      return returned;
    default:
      return 'enRoute';
  }
}

/** Оценка показывается, пока на точку не приехали: дальше есть факт. */
export function showsEta(stop: {
  eta_at?: string | null;
  arrived_at?: string | null;
  completed_at?: string | null;
}): stop is { eta_at: string } {
  return Boolean(stop.eta_at) && !stop.arrived_at && !stop.completed_at;
}
