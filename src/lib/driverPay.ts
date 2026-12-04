/**
 * Справочный калькулятор оплаты водителя.
 *
 * СПРАВКА, А НЕ РАСЧЁТ ЗАРПЛАТЫ. Окончательную сумму определяют
 * работодатель, трудовой договор и TES. Модуль считает ровно то, что
 * перевозчик в нём настроил, и ничего сверх. Правила TES разобраны по
 * Kuorma-autoalan TES 2025–2028: сверхурочные за день или за 2-недельный
 * период, вечер и ночь суммой или процентом, праздники как воскресенье,
 * минимальная оплата короткого дня. Суточный отдых, командировочные,
 * ожидание и надбавки за груз сюда не входят.
 *
 * Одна функция на экран, PDF и таблицу — чтобы три вида одного отчёта
 * не разошлись.
 *
 * Валюта. Ставка считается в валюте своей строки: профиль водителя
 * (driver_pay_profiles.currency), у TES — валюта набора правил. Сумма дня
 * — в этой валюте (WorkDay.currency). Выплата за рейсы приходит в валюте
 * компании (payoutCurrency) и для процента пересчитывается в валюту
 * ставки по курсу дня. Итог периода — в валюте компании: дни в другой
 * валюте пересчитываются по курсу своего дня, сырые центы разных валют не
 * складываются. Курсы подаёт вызывающий (fx), модуль их не грузит.
 *
 * Модуль без импортов намеренно: тесты гоняются голым `node --test`, а
 * он не знает алиасов сборки. Поэтому и часовой пояс здесь параметр со
 * значением по умолчанию, а не импорт из config.
 */

/**
 * DAY_NET, MONTHLY_NET, PER_TRIP — договорённость «на руки» (lib/pay/agreed):
 * здесь у их дней сумма 0 в валюте ставки, сумму по договорённости
 * подставляет вызывающий (отчёт, приложение водителя) — ей нужны страна
 * дня и ночи вне дома, которых у калькулятора нет.
 */
export type PayModelCode = 'PER_KM' | 'TRIP_PERCENT' | 'FLAT_HOURLY' | 'TES' | 'DAY_NET' | 'MONTHLY_NET' | 'PER_TRIP';

export type Interval = { start: string; end: string | null };

export type ShiftInput = Interval & {
  id: string;
  breaks: Interval[];
  /**
   * Время готовности (BE: temps de disponibilité — ожидание погрузки,
   * паром): оплачивается долей ставки (availabilityBps), в рабочее время
   * для сверхурочных не входит. 25.11.2026: в приложении водителя такой
   * отметки пока нет — поле для расчёта, когда она появится.
   */
  availability?: Interval[];
  odometerStart: number | null;
  odometerEnd: number | null;
};

export type TripInput = {
  closedAt: string;
  distanceKm: number | null;
  stopsDone: number;
  payoutCents: number;
};

/** Табличная ставка категории водителя с даты. */
export type TesRate = { grade: string; validFrom: string; hourlyCents: number };

export type TesRules = {
  /** Ставка, если у водителя не выбрана категория или таблицы нет. */
  baseHourlyCents: number;
  dailyRegularMinutes: number;
  overtime1Minutes: number;
  overtime1Bps: number;
  overtime2Bps: number;
  eveningStart: string | null;
  eveningEnd: string | null;
  eveningCents: number;
  nightStart: string | null;
  nightEnd: string | null;
  nightCents: number;
  saturdayBps: number;
  sundayBps: number;
  /**
   * DAY — сверх дневной нормы; PERIOD — сверх нормы 2-недельного периода
   * (TES § 14.2); WEEK — сверх недельной нормы календарной недели пн–вс
   * (NL CAO BGV ст. 27: сверх 40 ч пн–пт; BE: 40 ч в неделю и 9 ч в день).
   */
  overtimeBasis?: 'DAY' | 'PERIOD' | 'WEEK';
  /** WEEK: норма недели в минутах (по умолчанию 2400 = 40 ч). */
  weeklyRegularMinutes?: number;
  /**
   * WEEK: дневной предел — минуты дня сверх него тоже сверхурочные, а в
   * недельную сумму не идут (не считать дважды, SIRS BE 3.2.1.1). NULL —
   * только недельная норма (NL).
   */
  weekDailyLimitMinutes?: number | null;
  /** WEEK: в недельную норму идут только дни пн–пт (NL: суббота — своя надбавка +50 %). */
  weekWeekdaysOnly?: boolean;
  /** Оплата времени готовности, б.п. ставки (BE PC 140.03: 99 %). Нет — 100 %. */
  availabilityBps?: number;
  /**
   * Нижний предел ставки часа по датам — минимальная зарплата страны
   * (NL WML: 14,99 € с 1.7.2026, 15,29 € с 1.1.2027). Ставка дня —
   * не ниже последнего предела с validFrom ≤ дня.
   */
  minHourlyFloor?: Array<{ validFrom: string; hourlyCents: number }>;
  periodRegularMinutes?: number;
  /** Понедельник, от которого отсчитываются 2-недельные периоды. */
  periodAnchor?: string;
  /** Вечер и ночь процентом от ставки часа — в добавок к сумме в центах. */
  eveningBps?: number;
  nightBps?: number;
  /** Праздники и выходные кануны Финляндии оплачиваются как воскресенье. */
  holidaysAsSunday?: boolean;
  /** Короткий рабочий день оплачивается как этот минимум (TES § 11.3: 285). */
  minPaidMinutes?: number;
  rates?: TesRate[];
  /** Валюта сумм набора (EUR, SEK…); шаблоны оператора — финский TES в евро. */
  currency?: string;
  /** Страна правил (FI, PL, EE, LV, LT…): праздники и норма месяца. Нет — Финляндия. */
  country?: string;
  /** Надбавка за работу в праздник страны, б.п. (EE/LV/LT 100 %), отдельно от воскресенья. */
  holidayBps?: number;
  /**
   * Оклад в месяц: ставка часа на день = оклад ÷ норма месяца (рабочие
   * дни страны × дневная норма). Таблица ставок по категории — главнее.
   */
  baseMonthlyCents?: number | null;
};

/**
 * Пересчёт центов по курсу дня; курса нет — null. Подаётся снаружи
 * (lib/money: fxHistory().convert), чтобы модуль остался без импортов.
 */
export type FxConvert = (cents: number, from: string, to: string, day: string) => number | null;

export type PayProfileInput = {
  validFrom: string;
  model: PayModelCode;
  perKmCents: number | null;
  tripBps: number | null;
  hourlyCents: number | null;
  tes: TesRules | null;
  /**
   * Категория водителя в таблице ставок набора: TRUCK — ступень стажа
   * считается от tesExperienceSince; TRUCK_4 — ступень задана явно.
   */
  tesGrade?: string | null;
  /** Начало стажа водителя (YYYY-MM-DD). */
  tesExperienceSince?: string | null;
  /** Валюта ставки (driver_pay_profiles.currency). Нет — валюта компании. */
  currency?: string | null;
  /** Премия за км поверх базы (часы, оклад, TES) — в валюте ставки. */
  bonusPerKmCents?: number | null;
  /** Премия — процент выплаты за рейсы поверх базы, б.п. */
  bonusTripBps?: number | null;
};

/** Итог одного дня. День — местная дата начала смены (см. splitShift). */
export type WorkDay = {
  date: string;
  workMinutes: number;
  /** Оплачиваемые минуты: рабочие, поднятые до минимума короткого дня. */
  paidMinutes: number;
  breakMinutes: number;
  /** Время готовности (BE disponibilité): оплачивается долей ставки, не рабочее время. */
  availabilityMinutes?: number;
  eveningMinutes: number;
  nightMinutes: number;
  saturdayMinutes: number;
  /** Воскресенье, а при holidaysAsSunday — и праздники. */
  sundayMinutes: number;
  /** Праздники страны набора — для надбавки holidayBps (не вместе с воскресеньем). */
  holidayMinutes: number;
  overtime1Minutes: number;
  overtime2Minutes: number;
  odometerKm: number;
  tripKm: number;
  stops: number;
  trips: number;
  payoutCents: number;
  /** Модель, по которой посчитан день. NULL — на эту дату ставки не было. */
  model: PayModelCode | null;
  amountCents: number | null;
  /** Валюта amountCents и parts: валюта ставки дня. NULL — ставки не было. */
  currency: string | null;
  parts: PayParts;
};

export type PayParts = {
  baseCents: number;
  overtimeCents: number;
  eveningCents: number;
  nightCents: number;
  /** Суббота, воскресенье и праздник. */
  weekendCents: number;
  /** Премии поверх базы: за км и процент рейса. */
  bonusCents: number;
};

export type DriverSummary = {
  days: WorkDay[];
  totals: Omit<WorkDay, 'date' | 'model' | 'amountCents' | 'parts' | 'currency'> & {
    amountCents: number;
    /** Валюта итога: валюта компании, а без неё — валюта первого дня со ставкой. */
    currency: string | null;
    /**
     * Есть дни с работой, но без ставки, — сумма тогда неполная. Сюда же
     * дни, которые не пересчитать в валюту итога (нет курса ЕЦБ).
     */
    missingRate: boolean;
    parts: PayParts;
  };
};

const MINUTE = 60_000;
/** Предел одной смены — как ограничение driver_shifts_length в базе. */
const MAX_SHIFT_MS = 24 * 60 * MINUTE;
const DEFAULT_TZ = 'Europe/Helsinki';

/* ── Местное время ──────────────────────────────────────────────── */

type Local = { date: string; minuteOfDay: number; weekday: number };

/**
 * Местная дата, минута суток и день недели для момента времени.
 *
 * Смещение пояса запрашивается раз в час по UTC и кэшируется: у
 * Хельсинки смещение всегда в целых часах, а форматтер Intl — самая
 * дорогая часть расчёта. Месяц смен одного водителя — это десятки тысяч
 * минут, и без кэша отчёт по парку заметно подтормаживал бы.
 */
function localClock(timeZone: string) {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const offsets = new Map<number, number>();

  function offsetMinutes(ms: number): number {
    const hour = Math.floor(ms / 3_600_000);
    const cached = offsets.get(hour);
    if (cached !== undefined) return cached;

    const parts = Object.fromEntries(
      format.formatToParts(new Date(hour * 3_600_000)).map((p) => [p.type, p.value]),
    );
    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
    );
    const offset = Math.round((asUtc - hour * 3_600_000) / MINUTE);
    offsets.set(hour, offset);
    return offset;
  }

  return (ms: number): Local => {
    const local = new Date(ms + offsetMinutes(ms) * MINUTE);
    return {
      date: local.toISOString().slice(0, 10),
      minuteOfDay: local.getUTCHours() * 60 + local.getUTCMinutes(),
      weekday: local.getUTCDay(),
    };
  };
}

function toMinuteOfDay(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + (m || 0);
}

/** Попадает ли минута суток в окно; окно через полночь (22–06) поддерживается. */
function inWindow(minute: number, start: string | null, end: string | null): boolean {
  if (!start || !end) return false;
  const a = toMinuteOfDay(start);
  const b = toMinuteOfDay(end);
  return a <= b ? minute >= a && minute < b : minute >= a || minute < b;
}

/* ── Праздники Финляндии ────────────────────────────────────────── */

const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** Пасхальное воскресенье: григорианский алгоритм (Meeus/Jones/Butcher). */
function easter(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Православная Пасха (Румыния): юлианская пасхалия (алгоритм Меёса) и
 * перевод в григорианский календарь (+13 дней в 1900–2099).
 * 2026 — 12 апреля, 2027 — 2 мая.
 */
function orthodoxEaster(year: number): string {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  const julian = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return addDays(julian, 13);
}

/** Первая суббота начиная с даты (Иванов день, День всех святых). */
function saturdayFrom(year: number, month: number, from: number): string {
  const d = new Date(Date.UTC(year, month - 1, from));
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7));
  return d.toISOString().slice(0, 10);
}

const holidayCache = new Map<number, Set<string>>();

/**
 * Дни, которые TES оплачивает как воскресенье.
 *
 * § 14.5: церковные праздники, День независимости и 1 мая. § 11.4:
 * канун Пасхи, Иванов вечер и Сочельник — выходные, и работа в них
 * оплачивается по § 10.2 тоже +100 %. Воскресенья сюда не входят: они
 * узнаются по дню недели.
 */
export function finnishHolidays(year: number): Set<string> {
  const cached = holidayCache.get(year);
  if (cached) return cached;

  const e = easter(year);
  const midsummer = saturdayFrom(year, 6, 20);
  const y = String(year);
  const set = new Set([
    `${y}-01-01`, // uudenvuodenpäivä
    `${y}-01-06`, // loppiainen
    addDays(e, -2), // pitkäperjantai
    addDays(e, -1), // pääsiäislauantai (§ 11.4)
    addDays(e, 1), // 2. pääsiäispäivä
    `${y}-05-01`, // vappu
    addDays(e, 39), // helatorstai
    addDays(midsummer, -1), // juhannusaatto (§ 11.4)
    midsummer, // juhannuspäivä
    saturdayFrom(year, 10, 31), // pyhäinpäivä
    `${y}-12-06`, // itsenäisyyspäivä
    `${y}-12-24`, // jouluaatto (§ 11.4)
    `${y}-12-25`, // joulupäivä
    `${y}-12-26`, // tapaninpäivä
  ]);
  holidayCache.set(year, set);
  return set;
}

/** Первое воскресенье месяца (LT: День матери, День отца). */
function firstSunday(year: number, month: number): string {
  const d = new Date(Date.UTC(year, month - 1, 1));
  d.setUTCDate(1 + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
}

/** n-й понедельник месяца (n = −1 — последний; IE: bank holidays). */
function mondayOf(year: number, month: number, n: number): string {
  if (n < 0) {
    const d = new Date(Date.UTC(year, month, 0));
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  }
  const d = new Date(Date.UTC(year, month - 1, 1));
  d.setUTCDate(1 + ((8 - d.getUTCDay()) % 7) + 7 * (n - 1));
  return d.toISOString().slice(0, 10);
}

const weekday = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();

const countryHolidayCache = new Map<string, Set<string>>();

/**
 * Государственные праздники страны (нерабочие дни) — для надбавки за
 * праздник и нормы месяца. Переносы выходных (LV) не учитываются.
 *   PL: ustawa o dniach wolnych od pracy (с 2025 и Wigilia).
 *   EE: Pühade ja tähtpäevade seadus § 2.
 *   LV: likums «Par svētku, atceres un atzīmējamām dienām» 1. p.
 *   LT: Darbo kodeksas 123 str.
 *   SE: lag (1989:253) om allmänna helgdagar 1 § (сверено с lagen.nu 21.11.2026).
 *   NO: lov om helligdager og helligdagsfred (1995) § 2 + lov om 1. og 17. mai
 *       som høgtidsdager (1947) § 1 (lovdata.no, 21.11.2026).
 *   DK: folkekirkens helligdage; store bededag отменён с 2024 (lov nr. 214
 *       af 06.03.2023, bek. nr. 270 af 07.03.2023). Grundlovsdag и juleaften
 *       по закону не праздники — только по договорам.
 *   DE: только дни, праздничные во всех землях (3.10 — Einigungsvertrag
 *       Art. 2 Abs. 2; прочие — законы земель). Земельные (Fronleichnam,
 *       Allerheiligen, Reformationstag…) не учтены.
 *   RO: Codul muncii (Legea 53/2003) art. 139 alin. (1), с Legea 52/2023
 *       (6 и 7 января); Пасха и Троица (Rusalii) — православные. Дни
 *       нехристианских культов (последний пункт) — личные, не учтены.
 *   BE: 10 jours fériés légaux (loi 4.01.1974, AR 18.04.1974) — 25.11.2026
 *       по исследованию docs/countries/be.md, первоисточник не открылся.
 *       Замена праздника, выпавшего на воскресенье, не учтена.
 *   NL: CAO Beroepsgoederenvervoer 2026 ст. 32 (docs/countries/nl.md):
 *       Koningsdag 27.4 (26.4, если 27-е — воскресенье), 5 мая — раз в
 *       5 лет (2025, 2030). Первые дни Пасхи и Троицы — воскресенья.
 *   AT: Arbeitsruhegesetz § 7 Abs. 2 = KV Güterbeförderungsgewerbe Art. VIII
 *       (WKO, 26.11.2026): 13 дней; Karfreitag с 2019 года не праздник.
 *   LU: Code du travail art. L.232-2 (с 9 мая — loi du 25.04.2019): 11 дней.
 *       Компенсационный день за праздник в выходной не учтён.
 *   CZ: zákon 245/2000 Sb. § 1–2 (zakonyprolidi.cz, 03.12.2026): 13 дней —
 *       státní svátky и ostatní svátky, Velký pátek и Velikonoční pondělí.
 *       Перенос праздника с выходного законом не предусмотрен.
 *   MK: Закон за празниците (Сл. весник 21/98, 18/07; по Википедии —
 *       текст закона не открыт, docs/countries/mk.md): 11 неработных дней
 *       для всех — с православным пасхальным понедельником и Рамазан
 *       Байрамом (дата по году объявляется, таблица ниже). Праздник в
 *       воскресенье переносится на понедельник.
 * 13 стран ЕС (04.12.2026, docs/countries/<код>.md, раздел 4 и 12):
 *   FR: Code du travail L3133-1 (подтверждено): 11 дней, с Духовым
 *       понедельником (часто journée de solidarité — рабочий, но по закону
 *       праздник). Эльзас-Мозель (Страстная пятница, 26.12) не учтён.
 *   ES: Resolución DGT 17.10.2025 (BOE-A-2025-21667): 10 общих дней.
 *       Jueves Santo (везде, кроме Каталонии), Lunes de Pascua, местные
 *       и перенос с воскресенья решают регионы — не учтены.
 *   IT: L. 260/1949 (по памяти исследования, не подтверждено текстом) +
 *       L. 151/2025: 4 октября (San Francesco) — с 2026 года (подтверждено).
 *       Праздник покровителя города не учтён.
 *   PT: Código do Trabalho art. 234 (ред. Lei 8/2016, подтверждено вторично):
 *       13 дней с Пасхой и Corpo de Deus; Carnaval и муниципальный — нет.
 *   IE: workplacerelations.ie (подтверждено): 10 public holidays; St
 *       Brigid's Day (с 2023) — первый понедельник февраля, а если 1.2 —
 *       пятница, то 1.2. Good Friday — не праздник. Замена праздника,
 *       выпавшего на выходной, — право работника, не дата (не учтена).
 *   GR: православная Пасха; 9 обязательных дней (по памяти и kepea.gr,
 *       не подтверждено). Καθαρά Δευτέρα, Μεγάλη Παρασκευή, Αγίου Πνεύματος
 *       — по обычаю или договору, не учтены.
 *   CY: православная Пасха; 14 дней по государственным спискам — закона
 *       с перечнем для частного сектора не найдено (не подтверждено).
 *       Перенос с выходного не учтён — источники расходятся.
 *   MT: Cap. 252 (подтверждено): 5 национальных + 9 публичных. Пасхального
 *       понедельника и 26.12 нет; праздник на выходном не переносится
 *       (даёт день отпуска, art. 6(c)).
 *   BG: Кодекс на труда чл. 154 (по исследованию, текстом не подтверждено):
 *       14 дней с православными Велики петък, събота, Великден и
 *       понеделник. Праздник (кроме пасхальных), выпавший на субботу или
 *       воскресенье, — следующий рабочий день выходной (чл. 154 ал. 2,
 *       не подтверждено). 2.1.2026 — разовый нерабочий день (переход на евро).
 *       Перенос рабочих дней постановлением правительства не учтён.
 *   HR: Zakon o blagdanima čl. 1 (NN 110/19, 72/25, подтверждено): 14 дней,
 *       с Пасхой и Tijelovo; с воскресенья не переносится (čl. 4).
 *   SI: ZPDPD (с ZPDPD-I, UL 1567/2026, подтверждено): 15 нерабочих дней
 *       с Пасхой и Троицей; 7.8 — рабочий праздник; переноса нет.
 *   SK: zákon 241/1993 § 2, § 4b (ред. 29.10.2026, подтверждено): в 2026
 *       8.5 и 15.9 — не дни отдыха, с 2027 — снова. 1.9, 28.10, 17.11 —
 *       государственные, но рабочие. Годы до 2026 не сверялись.
 *   HU: Mt. § 102 (1), (4) (подтверждено): 12 дней плюс Пасха и Троица
 *       (воскресенья, правила праздника действуют). Перенос рабочих дней
 *       (áthelyezett munkanap) — ежегодный указ министра, не учтён.
 * Воскресные праздники (Пасха, Троица) в списке — для надбавки за праздник.
 * Прочие страны — пусто.
 */
export function countryHolidays(country: string | null | undefined, year: number): Set<string> {
  const code = (country ?? 'FI').toUpperCase();
  if (code === 'FI') return finnishHolidays(year);
  const key = `${code}:${year}`;
  const cached = countryHolidayCache.get(key);
  if (cached) return cached;

  const e = easter(year);
  const y = String(year);
  let days: string[] = [];
  switch (code) {
    case 'PL':
      days = [`${y}-01-01`, `${y}-01-06`, e, addDays(e, 1), `${y}-05-01`, `${y}-05-03`, addDays(e, 49), addDays(e, 60),
        `${y}-08-15`, `${y}-11-01`, `${y}-11-11`, ...(year >= 2025 ? [`${y}-12-24`] : []), `${y}-12-25`, `${y}-12-26`];
      break;
    case 'EE':
      days = [`${y}-01-01`, `${y}-02-24`, addDays(e, -2), e, `${y}-05-01`, addDays(e, 49), `${y}-06-23`, `${y}-06-24`,
        `${y}-08-20`, `${y}-12-24`, `${y}-12-25`, `${y}-12-26`];
      break;
    case 'LV':
      days = [`${y}-01-01`, addDays(e, -2), e, addDays(e, 1), `${y}-05-01`, `${y}-05-04`, `${y}-06-23`, `${y}-06-24`,
        `${y}-11-18`, `${y}-12-24`, `${y}-12-25`, `${y}-12-26`, `${y}-12-31`];
      break;
    case 'LT':
      days = [`${y}-01-01`, `${y}-02-16`, `${y}-03-11`, e, addDays(e, 1), `${y}-05-01`, firstSunday(year, 5),
        firstSunday(year, 6), `${y}-06-24`, `${y}-07-06`, `${y}-08-15`, `${y}-11-01`, `${y}-11-02`, `${y}-12-24`,
        `${y}-12-25`, `${y}-12-26`];
      break;
    case 'SE':
      days = [`${y}-01-01`, `${y}-01-06`, addDays(e, -2), e, addDays(e, 1), `${y}-05-01`, addDays(e, 39), addDays(e, 49),
        `${y}-06-06`, saturdayFrom(year, 6, 20), saturdayFrom(year, 10, 31), `${y}-12-25`, `${y}-12-26`];
      break;
    case 'NO':
      days = [`${y}-01-01`, addDays(e, -3), addDays(e, -2), e, addDays(e, 1), `${y}-05-01`, `${y}-05-17`, addDays(e, 39),
        addDays(e, 49), addDays(e, 50), `${y}-12-25`, `${y}-12-26`];
      break;
    case 'DK':
      days = [`${y}-01-01`, addDays(e, -3), addDays(e, -2), e, addDays(e, 1), ...(year < 2024 ? [addDays(e, 26)] : []),
        addDays(e, 39), addDays(e, 49), addDays(e, 50), `${y}-12-25`, `${y}-12-26`];
      break;
    case 'DE':
      days = [`${y}-01-01`, addDays(e, -2), addDays(e, 1), `${y}-05-01`, addDays(e, 39), addDays(e, 50), `${y}-10-03`,
        `${y}-12-25`, `${y}-12-26`];
      break;
    case 'RO': {
      const o = orthodoxEaster(year);
      days = [`${y}-01-01`, `${y}-01-02`, ...(year >= 2024 ? [`${y}-01-06`, `${y}-01-07`] : []), `${y}-01-24`,
        addDays(o, -2), o, addDays(o, 1), `${y}-05-01`, `${y}-06-01`, addDays(o, 49), addDays(o, 50), `${y}-08-15`,
        `${y}-11-30`, `${y}-12-01`, `${y}-12-25`, `${y}-12-26`];
      break;
    }
    case 'BE':
      days = [`${y}-01-01`, addDays(e, 1), `${y}-05-01`, addDays(e, 39), addDays(e, 50), `${y}-07-21`, `${y}-08-15`,
        `${y}-11-01`, `${y}-11-11`, `${y}-12-25`];
      break;
    case 'NL': {
      const kingsDay = new Date(Date.UTC(year, 3, 27)).getUTCDay() === 0 ? `${y}-04-26` : `${y}-04-27`;
      days = [`${y}-01-01`, addDays(e, 1), kingsDay, ...(year % 5 === 0 ? [`${y}-05-05`] : []), addDays(e, 39),
        addDays(e, 50), `${y}-12-25`, `${y}-12-26`];
      break;
    }
    case 'AT':
      days = [`${y}-01-01`, `${y}-01-06`, e, addDays(e, 1), `${y}-05-01`, addDays(e, 39), addDays(e, 49), addDays(e, 50),
        addDays(e, 60), `${y}-08-15`, `${y}-10-26`, `${y}-11-01`, `${y}-12-08`, `${y}-12-25`, `${y}-12-26`];
      break;
    case 'LU':
      days = [`${y}-01-01`, e, addDays(e, 1), `${y}-05-01`, `${y}-05-09`, addDays(e, 39), addDays(e, 49), addDays(e, 50),
        `${y}-06-23`, `${y}-08-15`, `${y}-11-01`, `${y}-12-25`, `${y}-12-26`];
      break;
    case 'MK': {
      const o = orthodoxEaster(year);
      /* Рамазан Байрам (1 Шаввал) объявляется заранее; годы без даты — без него. */
      const fitr: Record<number, string> = { 2026: '2026-03-20', 2027: '2027-03-10' };
      const base = [`${y}-01-01`, `${y}-01-07`, addDays(o, 1), ...(fitr[year] ? [fitr[year]] : []), `${y}-05-01`,
        `${y}-05-24`, `${y}-08-02`, `${y}-09-08`, `${y}-10-11`, `${y}-10-23`, `${y}-12-08`];
      const shifted = base.map((d) => (new Date(`${d}T12:00:00Z`).getUTCDay() === 0 ? addDays(d, 1) : null)).filter((d): d is string => !!d);
      days = [...base, ...shifted];
      break;
    }
    case 'CZ':
      days = [`${y}-01-01`, addDays(e, -2), addDays(e, 1), `${y}-05-01`, `${y}-05-08`, `${y}-07-05`, `${y}-07-06`,
        `${y}-09-28`, `${y}-10-28`, `${y}-11-17`, `${y}-12-24`, `${y}-12-25`, `${y}-12-26`];
      break;
    case 'FR':
      days = [`${y}-01-01`, addDays(e, 1), `${y}-05-01`, `${y}-05-08`, addDays(e, 39), addDays(e, 50), `${y}-07-14`,
        `${y}-08-15`, `${y}-11-01`, `${y}-11-11`, `${y}-12-25`];
      break;
    case 'ES':
      days = [`${y}-01-01`, `${y}-01-06`, addDays(e, -2), `${y}-05-01`, `${y}-08-15`, `${y}-10-12`, `${y}-11-01`,
        `${y}-12-06`, `${y}-12-08`, `${y}-12-25`];
      break;
    case 'IT':
      days = [`${y}-01-01`, `${y}-01-06`, addDays(e, 1), `${y}-04-25`, `${y}-05-01`, `${y}-06-02`, `${y}-08-15`,
        ...(year >= 2026 ? [`${y}-10-04`] : []), `${y}-11-01`, `${y}-12-08`, `${y}-12-25`, `${y}-12-26`];
      break;
    case 'PT':
      days = [`${y}-01-01`, addDays(e, -2), e, `${y}-04-25`, `${y}-05-01`, addDays(e, 60), `${y}-06-10`, `${y}-08-15`,
        `${y}-10-05`, `${y}-11-01`, `${y}-12-01`, `${y}-12-08`, `${y}-12-25`];
      break;
    case 'IE': {
      const brigid = weekday(`${y}-02-01`) === 5 ? `${y}-02-01` : mondayOf(year, 2, 1);
      days = [`${y}-01-01`, ...(year >= 2023 ? [brigid] : []), `${y}-03-17`, addDays(e, 1), mondayOf(year, 5, 1),
        mondayOf(year, 6, 1), mondayOf(year, 8, 1), mondayOf(year, 10, -1), `${y}-12-25`, `${y}-12-26`];
      break;
    }
    case 'GR': {
      const o = orthodoxEaster(year);
      days = [`${y}-01-01`, `${y}-01-06`, `${y}-03-25`, addDays(o, 1), `${y}-05-01`, `${y}-08-15`, `${y}-10-28`,
        `${y}-12-25`, `${y}-12-26`];
      break;
    }
    case 'CY': {
      const o = orthodoxEaster(year);
      days = [`${y}-01-01`, `${y}-01-06`, addDays(o, -48), `${y}-03-25`, `${y}-04-01`, addDays(o, -2), addDays(o, 1),
        `${y}-05-01`, addDays(o, 50), `${y}-08-15`, `${y}-10-01`, `${y}-10-28`, `${y}-12-25`, `${y}-12-26`];
      break;
    }
    case 'MT':
      days = [`${y}-01-01`, `${y}-02-10`, `${y}-03-19`, `${y}-03-31`, addDays(e, -2), `${y}-05-01`, `${y}-06-07`,
        `${y}-06-29`, `${y}-08-15`, `${y}-09-08`, `${y}-09-21`, `${y}-12-08`, `${y}-12-13`, `${y}-12-25`];
      break;
    case 'BG': {
      const o = orthodoxEaster(year);
      const fixed = [`${y}-01-01`, `${y}-03-03`, `${y}-05-01`, `${y}-05-06`, `${y}-05-24`, `${y}-09-06`, `${y}-09-22`,
        `${y}-12-24`, `${y}-12-25`, `${y}-12-26`];
      const easterDays = [addDays(o, -2), addDays(o, -1), o, addDays(o, 1)];
      const taken = new Set([...fixed, ...easterDays]);
      /* Чл. 154 ал. 2: за каждым праздником на выходном — первый следующий рабочий день (24–26.12 подряд — по очереди). */
      const shifted: string[] = [];
      for (const d of fixed) {
        if (weekday(d) !== 0 && weekday(d) !== 6) continue;
        let next = addDays(d, 1);
        while (weekday(next) === 0 || weekday(next) === 6 || taken.has(next)) next = addDays(next, 1);
        taken.add(next);
        shifted.push(next);
      }
      days = [...fixed, ...easterDays, ...shifted, ...(year === 2026 ? ['2026-01-02'] : [])];
      break;
    }
    case 'HR':
      days = [`${y}-01-01`, `${y}-01-06`, e, addDays(e, 1), addDays(e, 60), `${y}-05-01`, `${y}-05-30`, `${y}-06-22`,
        `${y}-08-05`, `${y}-08-15`, `${y}-11-01`, `${y}-11-18`, `${y}-12-25`, `${y}-12-26`];
      break;
    case 'SI':
      days = [`${y}-01-01`, `${y}-01-02`, `${y}-02-08`, e, addDays(e, 1), `${y}-04-27`, `${y}-05-01`, `${y}-05-02`,
        addDays(e, 49), `${y}-06-25`, `${y}-08-15`, `${y}-10-31`, `${y}-11-01`, `${y}-12-25`, `${y}-12-26`];
      break;
    case 'SK':
      days = [`${y}-01-01`, `${y}-01-06`, addDays(e, -2), addDays(e, 1), `${y}-05-01`, ...(year === 2026 ? [] : [`${y}-05-08`]),
        `${y}-07-05`, `${y}-08-29`, ...(year === 2026 ? [] : [`${y}-09-15`]), `${y}-11-01`, `${y}-12-24`, `${y}-12-25`,
        `${y}-12-26`];
      break;
    case 'HU':
      days = [`${y}-01-01`, `${y}-03-15`, addDays(e, -2), e, addDays(e, 1), `${y}-05-01`, addDays(e, 49), addDays(e, 50),
        `${y}-08-20`, `${y}-10-23`, `${y}-11-01`, `${y}-12-24`, `${y}-12-25`, `${y}-12-26`];
      break;
    default:
      days = [];
  }
  const set = new Set(days);
  countryHolidayCache.set(key, set);
  return set;
}

const isHolidayIn = (country: string | null | undefined, date: string) =>
  countryHolidays(country, Number(date.slice(0, 4))).has(date);

/**
 * Норма месяца в минутах: рабочие дни (пн–пт без праздников страны) ×
 * дневная норма. Для ставки часа из оклада.
 */
export function monthNormMinutes(country: string | null | undefined, month: string, dailyMinutes: number): number {
  const [year, m] = month.split('-').map(Number);
  const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  let workdays = 0;
  for (let d = 1; d <= days; d += 1) {
    const date = `${month.slice(0, 7)}-${String(d).padStart(2, '0')}`;
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (weekday !== 0 && weekday !== 6 && !isHolidayIn(country, date)) workdays += 1;
  }
  return workdays * dailyMinutes;
}

/* ── Смена → минуты ─────────────────────────────────────────────── */

type ShiftSlice = {
  date: string;
  workMinutes: number;
  breakMinutes: number;
  availabilityMinutes: number;
  eveningMinutes: number;
  nightMinutes: number;
  saturdayMinutes: number;
  sundayMinutes: number;
  holidayMinutes: number;
};

/**
 * Раскладывает смену по минутам.
 *
 * Вся смена относится к местной дате своего начала: ночная смена с 22:00
 * до 06:00 — это одна рабочая смена одного дня, и сверхурочные по TES
 * считаются от её начала, а не от полуночи. Вечер, ночь и выходной при
 * этом определяются по каждой минуте — суббота, начавшаяся посреди
 * пятничной смены, остаётся субботой.
 *
 * Незакрытая смена считается до `now`: водитель ещё работает, и справка
 * должна показывать отработанное к этой минуте, а не ноль. Но не дольше
 * суток: смена, открытая третий день, — забытое «завершить», и считать её
 * до текущей минуты значило бы показать сотни часов работы.
 */
export function splitShift(
  shift: ShiftInput,
  rules: Pick<
    TesRules,
    'eveningStart' | 'eveningEnd' | 'nightStart' | 'nightEnd' | 'holidaysAsSunday' | 'country' | 'holidayBps'
  > | null,
  now: number,
  timeZone: string = DEFAULT_TZ,
): ShiftSlice {
  const clock = localClock(timeZone);
  const start = Date.parse(shift.start);
  const end = shift.end ? Date.parse(shift.end) : Math.min(now, start + MAX_SHIFT_MS);

  const breaks = shift.breaks.map((b) => [
    Date.parse(b.start),
    b.end ? Date.parse(b.end) : now,
  ]);
  const onBreak = (ms: number) => breaks.some(([a, b]) => ms >= a && ms < b);
  const ready = (shift.availability ?? []).map((b) => [Date.parse(b.start), b.end ? Date.parse(b.end) : now]);
  const onReady = (ms: number) => ready.some(([a, b]) => ms >= a && ms < b);

  const slice: ShiftSlice = {
    date: clock(start).date,
    workMinutes: 0,
    breakMinutes: 0,
    availabilityMinutes: 0,
    eveningMinutes: 0,
    nightMinutes: 0,
    saturdayMinutes: 0,
    sundayMinutes: 0,
    holidayMinutes: 0,
  };

  for (let ms = start; ms + MINUTE <= end; ms += MINUTE) {
    if (onBreak(ms)) {
      slice.breakMinutes += 1;
      continue;
    }
    /* Готовность — не рабочее время: свой счётчик, без вечера, ночи и выходных. */
    if (onReady(ms)) {
      slice.availabilityMinutes += 1;
      continue;
    }

    const local = clock(ms);
    slice.workMinutes += 1;

    if (rules) {
      /* Ночь важнее вечера: окна могут пересекаться, а доплата за час одна. */
      if (inWindow(local.minuteOfDay, rules.nightStart, rules.nightEnd)) slice.nightMinutes += 1;
      else if (inWindow(local.minuteOfDay, rules.eveningStart, rules.eveningEnd)) {
        slice.eveningMinutes += 1;
      }
    }

    /* Праздник, выпавший на субботу (Иванов день), — праздник, а не суббота. */
    const holiday = rules ? isHolidayIn(rules.country, local.date) : false;
    if (local.weekday === 0 || (rules?.holidaysAsSunday && holiday)) slice.sundayMinutes += 1;
    else if (local.weekday === 6) slice.saturdayMinutes += 1;
    /* Отдельная надбавка за праздник (Прибалтика): не вместе с воскресной. */
    if (holiday && !rules?.holidaysAsSunday && (rules?.holidayBps ?? 0) > 0) slice.holidayMinutes += 1;
  }

  return slice;
}

/* ── Ставка на дату ─────────────────────────────────────────────── */

export function profileOn(profiles: PayProfileInput[], date: string): PayProfileInput | null {
  let best: PayProfileInput | null = null;
  for (const p of profiles) {
    if (p.validFrom <= date && (!best || p.validFrom > best.validFrom)) best = p;
  }
  return best;
}

/* ── Деньги дня ─────────────────────────────────────────────────── */

const emptyParts = (): PayParts => ({
  baseCents: 0,
  overtimeCents: 0,
  eveningCents: 0,
  nightCents: 0,
  weekendCents: 0,
  bonusCents: 0,
});

/** Минуты × ставка за час, в центах. */
const perHour = (minutes: number, cents: number) => Math.round((minutes * cents) / 60);
/** Минуты × ставка за час × надбавка в б.п. */
const bonus = (minutes: number, cents: number, bps: number) =>
  Math.round((minutes * cents * bps) / 60 / 10_000);

/**
 * Километры дня для оплаты за км.
 *
 * Одометр — то, что машина действительно проехала, включая работу вне
 * платформы и холостой пробег. Если водитель его вёл, он и берётся.
 * Иначе — пробег закрытых рейсов: меньше правды, но это то, что есть.
 * Складывать одно с другим нельзя — рейсы платформы внутри одометра уже
 * посчитаны.
 */
export function payableKm(day: Pick<WorkDay, 'odometerKm' | 'tripKm'>): number {
  return day.odometerKm > 0 ? day.odometerKm : day.tripKm;
}

/** Полных лет между датами YYYY-MM-DD. */
function fullYears(since: string, date: string): number {
  const years = Number(date.slice(0, 4)) - Number(since.slice(0, 4));
  return date.slice(5) < since.slice(5) ? years - 1 : years;
}

/**
 * Строка таблицы ставок на дату.
 *
 * Если у категории есть ступени стажа (TRUCK_0, TRUCK_4…), а у водителя
 * указано начало стажа, ступень считается на каждый день: самая старшая
 * ступень GRADE_N, у которой N ≤ полных лет стажа. Финский TES § 8 —
 * 0/4/8/12 лет; 25.11.2026 ступени стали любыми: NL CAO ст. 19–21 —
 * ступень на каждый год (C_0…C_5), BE PC 140.03 — надбавка за стаж
 * 1/3/5/8/10/15/20 лет. Ставка поднимается сама в день перехода. Явно
 * заданная ступень (TRUCK_4) берётся как есть.
 */
export function tesGradeOn(profile: PayProfileInput, date: string): string | null {
  const grade = profile.tesGrade ?? null;
  const since = profile.tesExperienceSince;
  if (!grade || !since) return grade;
  const rates = profile.tes?.rates ?? [];
  if (rates.some((r) => r.grade === grade)) return grade;

  const prefix = `${grade}_`;
  const steps = [
    ...new Set(
      rates
        .filter((r) => r.grade.startsWith(prefix) && /^\d+$/.test(r.grade.slice(prefix.length)))
        .map((r) => Number(r.grade.slice(prefix.length))),
    ),
  ].sort((a, b) => a - b);
  if (!steps.includes(0)) return grade;

  const years = Math.max(0, fullYears(since, date));
  let step = 0;
  for (const s of steps) if (s <= years) step = s;
  return `${grade}_${step}`;
}

/** Нижний предел ставки часа на дату (минимальная зарплата страны); нет — 0. */
export function hourlyFloorOn(rules: Pick<TesRules, 'minHourlyFloor'> | null | undefined, date: string): number {
  let best: { validFrom: string; hourlyCents: number } | null = null;
  for (const f of rules?.minHourlyFloor ?? []) {
    if (f.validFrom <= date && (!best || f.validFrom > best.validFrom)) best = f;
  }
  return best?.hourlyCents ?? 0;
}

/** Ставка часа на дату: по категории и стажу из таблицы набора, иначе базовая. */
export function tesBaseOn(profile: PayProfileInput, date: string): number {
  const rules = profile.tes;
  if (!rules) return 0;
  /* Не ниже минимальной зарплаты на дату (NL CAO ст. 25: ниже WML — платить WML). */
  return Math.max(tesTableBaseOn(profile, rules, date), hourlyFloorOn(rules, date));
}

function tesTableBaseOn(profile: PayProfileInput, rules: TesRules, date: string): number {
  const grade = tesGradeOn(profile, date);
  let best: TesRate | null = null;
  for (const rate of rules.rates ?? []) {
    if (rate.grade !== grade || rate.validFrom > date) continue;
    if (!best || rate.validFrom > best.validFrom) best = rate;
  }
  if (best) return best.hourlyCents;
  /* Оклад: ставка часа — оклад ÷ норма месяца страны. */
  if (rules.baseMonthlyCents && rules.baseMonthlyCents > 0) {
    const norm = monthNormMinutes(rules.country, date.slice(0, 7), rules.dailyRegularMinutes || 480);
    if (norm > 0) return Math.round((rules.baseMonthlyCents * 60) / norm);
  }
  return rules.baseHourlyCents;
}

/**
 * Валюта ставки: у TES — валюта набора (суммы в нём), иначе профиля.
 * Нет ни той ни другой — запасная (валюта компании).
 */
export function payCurrency(profile: PayProfileInput, fallback: string | null = null): string | null {
  if (profile.model === 'TES' && profile.tes?.currency) return profile.tes.currency;
  return profile.currency ?? fallback;
}

type Money = {
  /** Валюта выплат за рейсы (day.payoutCents); нет — та же, что у ставки. */
  payoutCurrency?: string | null;
  fx?: FxConvert;
};

function payDay(day: WorkDay, profile: PayProfileInput | null, money: Money = {}): WorkDay {
  const parts = emptyParts();

  if (!profile) return { ...day, model: null, amountCents: null, currency: null, parts };

  const currency = payCurrency(profile, money.payoutCurrency ?? null);

  switch (profile.model) {
    case 'FLAT_HOURLY':
      parts.baseCents = perHour(day.workMinutes, profile.hourlyCents ?? 0);
      break;

    case 'PER_KM':
      parts.baseCents = payableKm(day) * (profile.perKmCents ?? 0);
      break;

    case 'TRIP_PERCENT': {
      /* Выплата — в валюте компании, процент — в валюте ставки: пересчёт по курсу дня. */
      let payout: number | null = day.payoutCents;
      const from = money.payoutCurrency;
      if (from && currency && from !== currency && payout !== 0) {
        payout = money.fx ? money.fx(payout, from, currency, day.date) : null;
      }
      if (payout == null) return { ...day, model: profile.model, amountCents: null, currency, parts };
      parts.baseCents = Math.round((payout * (profile.tripBps ?? 0)) / 10_000);
      break;
    }

    case 'TES': {
      const r = profile.tes;
      if (!r) return { ...day, model: profile.model, amountCents: null, currency, parts };

      const base = tesBaseOn(profile, day.date);
      /* Готовность (BE disponibilité 99 %) — в базовой части, долей ставки. */
      parts.baseCents =
        perHour(day.paidMinutes, base) + bonus(day.availabilityMinutes ?? 0, base, r.availabilityBps ?? 10_000);
      parts.overtimeCents =
        bonus(day.overtime1Minutes, base, r.overtime1Bps) + bonus(day.overtime2Minutes, base, r.overtime2Bps);
      parts.eveningCents =
        perHour(day.eveningMinutes, r.eveningCents) + bonus(day.eveningMinutes, base, r.eveningBps ?? 0);
      parts.nightCents = perHour(day.nightMinutes, r.nightCents) + bonus(day.nightMinutes, base, r.nightBps ?? 0);
      parts.weekendCents =
        bonus(day.saturdayMinutes, base, r.saturdayBps) +
        bonus(day.sundayMinutes, base, r.sundayBps) +
        bonus(day.holidayMinutes, base, r.holidayBps ?? 0);
      break;
    }
  }

  /*
   * Премии поверх базы. Оплата преимущественно за км или груз в ЕС
   * запрещена (Reg. 561/2006 ст. 10), премия к часам или окладу — нет.
   * У моделей «за км» и «процент» премий нет: там это и есть база.
   */
  if (profile.model === 'TES' || profile.model === 'FLAT_HOURLY') {
    if (profile.bonusPerKmCents) parts.bonusCents += payableKm(day) * profile.bonusPerKmCents;
    if (profile.bonusTripBps && day.payoutCents !== 0) {
      let payout: number | null = day.payoutCents;
      const from = money.payoutCurrency;
      if (from && currency && from !== currency) payout = money.fx ? money.fx(payout, from, currency, day.date) : null;
      if (payout != null) parts.bonusCents += Math.round((payout * profile.bonusTripBps) / 10_000);
    }
  }

  const amountCents =
    parts.baseCents +
    parts.overtimeCents +
    parts.eveningCents +
    parts.nightCents +
    parts.weekendCents +
    parts.bonusCents;

  return { ...day, model: profile.model, amountCents, currency, parts };
}

/* ── Сводка по водителю ─────────────────────────────────────────── */

/**
 * Дни водителя за период с деньгами по действовавшей в каждый день
 * ставке.
 *
 * Сверхурочные делятся здесь, по сумме минут дня, а не в splitShift:
 * две смены одного дня (утро и вечер) вместе могут перейти дневную
 * норму, хотя каждая по отдельности в неё укладывается.
 */
export function summarizeDriver(input: {
  shifts: ShiftInput[];
  trips: TripInput[];
  profiles: PayProfileInput[];
  now: number;
  timeZone?: string;
  /** Валюта компании: в ней выплаты за рейсы (если не задана payoutCurrency) и итог. */
  currency?: string | null;
  /**
   * Валюта trips[].payoutCents. По умолчанию — валюта компании; null —
   * выплаты уже в валюте ставки (доля водителя из driver_earnings).
   */
  payoutCurrency?: string | null;
  fx?: FxConvert;
  /** Дни без смен и рейсов, которые всё равно нужны в списке (день в рейсе за границей, выходной в кабине). */
  extraDates?: string[];
}): DriverSummary {
  const tz = input.timeZone ?? DEFAULT_TZ;
  const clock = localClock(tz);
  const days = new Map<string, WorkDay>();

  const dayOf = (date: string): WorkDay => {
    let day = days.get(date);
    if (!day) {
      day = {
        date,
        workMinutes: 0,
        paidMinutes: 0,
        breakMinutes: 0,
        availabilityMinutes: 0,
        eveningMinutes: 0,
        nightMinutes: 0,
        saturdayMinutes: 0,
        sundayMinutes: 0,
        holidayMinutes: 0,
        overtime1Minutes: 0,
        overtime2Minutes: 0,
        odometerKm: 0,
        tripKm: 0,
        stops: 0,
        trips: 0,
        payoutCents: 0,
        model: null,
        amountCents: null,
        currency: null,
        parts: emptyParts(),
      };
      days.set(date, day);
    }
    return day;
  };

  for (const shift of input.shifts) {
    const date = clock(Date.parse(shift.start)).date;
    const rules = profileOn(input.profiles, date)?.tes ?? null;
    const slice = splitShift(shift, rules, input.now, tz);
    const day = dayOf(slice.date);

    day.workMinutes += slice.workMinutes;
    day.breakMinutes += slice.breakMinutes;
    day.availabilityMinutes = (day.availabilityMinutes ?? 0) + slice.availabilityMinutes;
    day.eveningMinutes += slice.eveningMinutes;
    day.nightMinutes += slice.nightMinutes;
    day.saturdayMinutes += slice.saturdayMinutes;
    day.sundayMinutes += slice.sundayMinutes;
    day.holidayMinutes += slice.holidayMinutes;

    if (shift.odometerStart != null && shift.odometerEnd != null) {
      day.odometerKm += shift.odometerEnd - shift.odometerStart;
    }
  }

  for (const date of input.extraDates ?? []) dayOf(date);

  for (const trip of input.trips) {
    const day = dayOf(clock(Date.parse(trip.closedAt)).date);
    day.tripKm += trip.distanceKm ?? 0;
    day.stops += trip.stopsDone;
    day.trips += 1;
    day.payoutCents += trip.payoutCents;
  }

  const result: WorkDay[] = [];

  /*
   * Нарастающие итоги 2-недельных периодов: сколько минут в периоде уже
   * отработано и сколько из них ушло в первую ступень сверхурочных.
   * Сверхурочные достаются тому дню, в который норма периода перейдена, —
   * сумма дня у водителя растёт вместе с периодом, а не всплывает задним
   * числом в его последний день.
   */
  const periods = new Map<string, { worked: number; step1: number }>();
  /* Нарастающие итоги календарных недель (WEEK) — так же, как у периодов. */
  const weeks = new Map<string, { worked: number; step1: number }>();
  const payoutCurrency = input.payoutCurrency === undefined ? (input.currency ?? null) : input.payoutCurrency;

  for (const day of [...days.values()].sort((a, b) => a.date.localeCompare(b.date))) {
    const profile = profileOn(input.profiles, day.date);
    const tes = profile?.model === 'TES' ? profile.tes : null;

    day.paidMinutes = day.workMinutes;

    if (tes) {
      /* § 11.3: короткий день оплачивается и считается рабочим временем как минимум. */
      const min = tes.minPaidMinutes ?? 0;
      if (day.workMinutes > 0 && day.workMinutes < min) day.paidMinutes = min;

      if (tes.overtimeBasis === 'PERIOD') {
        const anchor = tes.periodAnchor ?? '2026-01-05';
        const index = Math.floor((Date.parse(day.date) - Date.parse(anchor)) / (14 * 86_400_000));
        const key = `${anchor}:${index}`;
        const period = periods.get(key) ?? { worked: 0, step1: 0 };
        const limit = tes.periodRegularMinutes ?? 4800;

        const before = period.worked;
        period.worked += day.paidMinutes;
        const over = Math.max(0, period.worked - Math.max(before, limit));

        day.overtime1Minutes = Math.min(over, Math.max(0, tes.overtime1Minutes - period.step1));
        day.overtime2Minutes = over - day.overtime1Minutes;
        period.step1 += day.overtime1Minutes;
        periods.set(key, period);
      } else if (tes.overtimeBasis === 'WEEK') {
        const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay();
        const key = addDays(day.date, -((weekday + 6) % 7));
        const week = weeks.get(key) ?? { worked: 0, step1: 0 };
        const limit = tes.weeklyRegularMinutes ?? 2400;

        /* Сверх дневного предела — сверхурочные сразу и в недельную сумму не идут. */
        const dailyLimit = tes.weekDailyLimitMinutes ?? null;
        const dailyOver = dailyLimit != null ? Math.max(0, day.paidMinutes - dailyLimit) : 0;
        const weekend = weekday === 0 || weekday === 6;
        const countable = tes.weekWeekdaysOnly && weekend ? 0 : day.paidMinutes - dailyOver;

        const before = week.worked;
        week.worked += countable;
        const over = dailyOver + Math.max(0, week.worked - Math.max(before, limit));

        day.overtime1Minutes = Math.min(over, Math.max(0, tes.overtime1Minutes - week.step1));
        day.overtime2Minutes = over - day.overtime1Minutes;
        week.step1 += day.overtime1Minutes;
        weeks.set(key, week);
      } else {
        const over = Math.max(0, day.paidMinutes - tes.dailyRegularMinutes);
        day.overtime1Minutes = Math.min(over, tes.overtime1Minutes);
        day.overtime2Minutes = over - day.overtime1Minutes;
      }
    }

    result.push(payDay(day, profile, { payoutCurrency, fx: input.fx }));
  }

  return { days: result, totals: totalsOf(result, { currency: input.currency, fx: input.fx }) };
}

/**
 * Итоги по дням. Отдельно, потому что отчёт за период считает их заново
 * по обрезанному списку дней: смена, выбранная из базы с запасом, не
 * должна попасть в сумму чужого периода.
 */
export function totalsOf(
  days: WorkDay[],
  options: { currency?: string | null; fx?: FxConvert } = {},
): DriverSummary['totals'] {
  /* Валюта итога: компании, а без неё — первого дня со ставкой (одна валюта, старые вызовы). */
  const target = options.currency ?? days.find((d) => d.amountCents != null && d.currency)?.currency ?? null;

  const totals: DriverSummary['totals'] = {
    workMinutes: 0,
    paidMinutes: 0,
    breakMinutes: 0,
    availabilityMinutes: 0,
    eveningMinutes: 0,
    nightMinutes: 0,
    saturdayMinutes: 0,
    sundayMinutes: 0,
    holidayMinutes: 0,
    overtime1Minutes: 0,
    overtime2Minutes: 0,
    odometerKm: 0,
    tripKm: 0,
    stops: 0,
    trips: 0,
    payoutCents: 0,
    amountCents: 0,
    currency: target,
    missingRate: false,
    parts: emptyParts(),
  };

  for (const day of days) {
    totals.workMinutes += day.workMinutes;
    totals.paidMinutes += day.paidMinutes;
    totals.breakMinutes += day.breakMinutes;
    totals.availabilityMinutes = (totals.availabilityMinutes ?? 0) + (day.availabilityMinutes ?? 0);
    totals.eveningMinutes += day.eveningMinutes;
    totals.nightMinutes += day.nightMinutes;
    totals.saturdayMinutes += day.saturdayMinutes;
    totals.sundayMinutes += day.sundayMinutes;
    totals.holidayMinutes += day.holidayMinutes;
    totals.overtime1Minutes += day.overtime1Minutes;
    totals.overtime2Minutes += day.overtime2Minutes;
    totals.odometerKm += day.odometerKm;
    totals.tripKm += day.tripKm;
    totals.stops += day.stops;
    totals.trips += day.trips;
    totals.payoutCents += day.payoutCents;

    if (day.amountCents == null) {
      if (day.workMinutes > 0 || day.trips > 0) totals.missingRate = true;
      continue;
    }

    /* День в другой валюте — по курсу своего дня; курса нет — день не в сумме, итог неполный. */
    let parts: PayParts = day.parts;
    if (target && day.currency && day.currency !== target) {
      const converted = convertParts(day.parts, day.currency, target, day.date, options.fx);
      if (!converted) {
        totals.missingRate = true;
        continue;
      }
      parts = converted;
    }

    /* Сумма — из частей: после пересчёта части и итог сходятся до цента. */
    totals.amountCents +=
      parts.baseCents +
      parts.overtimeCents +
      parts.eveningCents +
      parts.nightCents +
      parts.weekendCents +
      (parts.bonusCents ?? 0);
    totals.parts.baseCents += parts.baseCents;
    totals.parts.overtimeCents += parts.overtimeCents;
    totals.parts.eveningCents += parts.eveningCents;
    totals.parts.nightCents += parts.nightCents;
    totals.parts.weekendCents += parts.weekendCents;
    totals.parts.bonusCents += parts.bonusCents ?? 0;
  }

  return totals;
}

/** Части суммы дня в другую валюту; хоть одной не пересчитать — null. */
function convertParts(parts: PayParts, from: string, to: string, day: string, fx?: FxConvert): PayParts | null {
  if (!fx) return null;
  const out = emptyParts();
  for (const key of Object.keys(out) as (keyof PayParts)[]) {
    const cents = parts[key] ?? 0;
    const value = cents === 0 ? 0 : fx(cents, from, to, day);
    if (value == null) return null;
    out[key] = value;
  }
  return out;
}
