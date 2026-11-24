/**
 * Время прибытия, которое называет водитель (24.11.2026).
 *
 * Счёт и проверка — здесь, без React и без импортов: модуль проверяют
 * тесты (`etaReport.test.mjs`), а пользуются им и лист в приложении, и
 * серверное действие. Окно повторяет set_stop_eta в базе: полчаса назад —
 * неделя вперёд. Проверка на телефоне — чтобы водитель увидел отказ до
 * отправки, последнее слово всё равно за базой.
 *
 * Время вводится по местному времени точки — как у перевозчика в кабинете
 * (setStopEtaAction) и как оценку показывают (stopEta): водитель, едущий
 * в Гданьск, думает о часах в Гданьске.
 *
 * «Сейчас» — последним параметром: тесты передают свои часы, экран и
 * сервер не передают, и берётся Date.now().
 */

/** Окно базы: раньше «сейчас» — законно (отмечает с опозданием), дальше недели — опечатка. */
export const ETA_PAST_MS = 30 * 60_000;
export const ETA_FUTURE_MS = 7 * 24 * 60 * 60_000;

/** Быстрые кнопки листа, в минутах. */
export const ETA_STEPS_MIN = [15, 30, 60, 120] as const;

export type EtaCheck = 'ok' | 'invalid' | 'past' | 'far';

const MINUTE = 60_000;

/**
 * От чего считать «+15 мин»: от текущей оценки, а если её нет или она уже
 * в прошлом — от «сейчас». Опоздавшая оценка «+15» от 10:00 при часах
 * 10:40 дала бы время, которое база отвергнет и которое неправда.
 */
export function etaBase(currentIso: string | null | undefined, now: number = Date.now()): number {
  const current = currentIso ? Date.parse(currentIso) : Number.NaN;
  /*
   * Оценка по маршруту приходит с секундами (15:45:40), а на экране она
   * 15:45 — время показывается без секунд, они отбрасываются. «+15» от
   * неё должно дать 16:00, а не 16:01: округляется вниз, как видит водитель.
   * «Сейчас» — вверх, чтобы оценка не оказалась в прошедшей минуте.
   */
  if (Number.isFinite(current) && current > now) return Math.floor(current / MINUTE) * MINUTE;
  return Math.ceil(now / MINUTE) * MINUTE;
}

/** Быстрая кнопка: база плюс минуты, момент в ISO. */
export function etaPlus(currentIso: string | null | undefined, minutes: number, now: number = Date.now()): string {
  return new Date(etaBase(currentIso, now) + minutes * MINUTE).toISOString();
}

/** Подходит ли время окну базы. */
export function checkEta(iso: string | null | undefined, now: number = Date.now()): EtaCheck {
  const at = iso ? Date.parse(iso) : Number.NaN;
  if (!Number.isFinite(at)) return 'invalid';
  if (at < now - ETA_PAST_MS) return 'past';
  if (at > now + ETA_FUTURE_MS) return 'far';
  return 'ok';
}

/** Смещение пояса от UTC в момент времени, в минутах (как offsetMinutesAt в src/lib/dates.ts). */
function offsetMinutes(ms: number, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(new Date(ms))
      .map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
  );
  return Math.round((asUtc - Math.floor(ms / MINUTE) * MINUTE) / MINUTE);
}

/** Момент → «ЧЧ:ММ» по поясу точки (значение поля времени). */
export function wallTime(iso: string, timeZone: string): string {
  const ms = Date.parse(iso);
  return new Date(ms + offsetMinutes(ms, timeZone) * MINUTE).toISOString().slice(11, 16);
}

/** Местная дата и время точки → момент. */
function wallToMs(y: number, mo: number, d: number, h: number, mi: number, timeZone: string): number {
  const wall = Date.UTC(y, mo, d, h, mi);
  let guess = wall - offsetMinutes(wall, timeZone) * MINUTE;
  guess = wall - offsetMinutes(guess, timeZone) * MINUTE;
  return guess;
}

/**
 * Поле «ЧЧ:ММ» → ближайший такой момент по часам точки.
 *
 * Дата не спрашивается: водитель в 23:10 пишет «01:30» и имеет в виду
 * ночь, а не прошлую. Берётся сегодняшнее число точки; если это время
 * раньше, чем допускает окно (полчаса назад), — завтрашнее. Дату, которая
 * получилась, лист показывает до сохранения. Дальше суток вперёд — только
 * кнопками от текущей оценки: у следующей точки такое бывает редко
 * (паром), а поле даты на телефоне — лишний шаг для всех.
 */
export function etaFromTime(time: string, timeZone: string, now: number = Date.now()): string | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const mi = Number(match[2]);
  if (h > 23 || mi > 59) return null;

  /* Сегодняшнее число по поясу точки. */
  const local = new Date(now + offsetMinutes(now, timeZone) * MINUTE);
  const y = local.getUTCFullYear();
  const mo = local.getUTCMonth();
  const d = local.getUTCDate();

  let at = wallToMs(y, mo, d, h, mi, timeZone);
  if (at < now - ETA_PAST_MS) at = wallToMs(y, mo, d + 1, h, mi, timeZone);
  return new Date(at).toISOString();
}
