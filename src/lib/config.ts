/**
 * Конфигурация платформы RAHTIS.
 *
 * Всё, что бизнес может захотеть поменять без правки логики, живёт здесь.
 * Денежные величины в системе — целые центы (integer), никогда не float.
 */

export const APP = {
  name: 'RAHTIS',
  /**
   * Оператор платформы — принципал-посредник (ТЗ §1).
   *
   * Юридическое лицо, а не марка. Наружу платформа зовётся RAHTIS, и в
   * интерфейсе стоит именно это имя; здесь лежит то, что требует закон:
   * договоры, счета, отчёты, подвалы писем.
   */
  operator: {
    /* При смене — поправить и подвал письма в lib/email/layout.ts. */
    legalName: 'Aivomaa Oy',
    businessId: '3592993-6',
    email: 'admin@rahtis.eu',
    /* Как в TERMS 1.1 — подвал витрины показывает то же, что условия. */
    address: 'Kankarepolku 5F B335, 00770 Helsinki',
    country: 'FI',
  },
  /** Операции ведутся в финском времени независимо от локали интерфейса. */
  timeZone: 'Europe/Helsinki',
  currency: 'EUR',
} as const;

/**
 * Адрес сайта для ссылок в письмах.
 *
 * Ссылка из письма живёт дольше письма: человек открывает её через час,
 * через день, с другого устройства. Она обязана вести на работающий
 * сайт, а не на машину, с которой письмо отправили.
 *
 * Порядок источников выстроен так, чтобы боевое письмо со ссылкой на
 * localhost стало невозможным. Именно это и случилось: письмо ушло с
 * ноутбука, где NEXT_PUBLIC_SITE_URL указывает на localhost, и кнопка в
 * ящике повела в никуда.
 *
 * VERCEL_PROJECT_PRODUCTION_URL подставляет сама площадка, и она права
 * по определению — это адрес, по которому приложение сейчас доступно.
 * Поэтому в бою он важнее переменной, которую человек мог не заполнить
 * или заполнить доменом, ещё не привязанным к проекту.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  const local = configured?.startsWith('http://localhost');

  /* На площадке localhost не годится ни при каких настройках. */
  const onVercel = Boolean(process.env.VERCEL);

  if (configured && !(local && onVercel)) return configured;

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return `https://${production}`;

  /* Превью-развёртывание: свой адрес у каждого. */
  const deployment = process.env.VERCEL_URL;
  if (deployment) return `https://${deployment}`;

  return 'http://localhost:3000';
}

/**
 * Комиссия оператора в базисных пунктах: 300 bps = 3%.
 *
 * Хранится в bps, а не в долях, чтобы не тащить float в расчёты денег.
 * В будущем комиссия станет гибкой по клиентам и типам заказов — тогда это
 * значение станет дефолтом, а действующая ставка будет приходить из БД.
 *
 * ВАЖНО: при закрытии рейса действующая ставка фиксируется в самой записи рейса.
 * Отчёты и счета считают по зафиксированной ставке, а не по текущей — иначе
 * изменение комиссии перепишет задним числом уже выставленные счета.
 */
/*
 * С 23.09.2026 ставка 3 % — но только для рейсов, где сторона договора с
 * клиентом мы (orders.contract_party = 'RAHTIS'). С 6.11.2026 подряда нет
 * и новых таких рейсов не бывает: ставка — только для старых рейсов без
 * замороженной комиссии (отчёты, выплаты). Решает база при закрытии рейса
 * (app.freeze_order_fees).
 */
export const COMMISSION_BPS = 300;

/**
 * Ставка налога в базисных пунктах.
 *
 * Все суммы в системе — БЕЗ налога. Ставка заказчика, комиссия, выплата
 * перевозчику, недельные итоги: везде нетто. Налог добавляется в счёте,
 * а не в расчётах платформы, потому что ставка меняется решением
 * государства, а закрытые рейсы пересчитывать задним числом нельзя — по
 * той же причине, по которой комиссия замораживается в записи рейса.
 *
 * Ставка зависит от страны контрагента, а не одна на всех.
 *
 * Финская компания — обычная внутренняя продажа со ставкой 25,5%.
 * Иностранная — обратное начисление (käännetty verovelvollisuus): продавец
 * выставляет ноль, а налог в своей стране считает покупатель.
 *
 * Раньше здесь стоял ноль для всех, и это было верно ровно до первого
 * финского клиента. Комментарий на этом месте обещал, что «когда
 * понадобится разная по клиентам, ей место в карточке компании» — вот
 * этот момент и настал. Страна берётся из companies.country, заведённой
 * с первого дня.
 *
 * Ноль по-прежнему не совпадает с «налога нет»: у обратного начисления
 * налог есть, его считает покупатель, и документ обязан сказать об этом
 * словами, а не пустой строкой.
 */
export const VAT_BPS_FI = 2550;

/** Ставка налога для контрагента из страны. */
export function vatBpsFor(country: string | null | undefined): number {
  return country === 'FI' ? VAT_BPS_FI : 0;
}

/*
 * Срока оплаты заказчиком здесь больше нет.
 *
 * Он стоял тут как коммерческое условие рядом с комиссией, и это было
 * верно, пока его знал только выпуск документов. Но тот же срок называет
 * агент, а он живёт в базе и до config.ts не достаёт — и, не достав,
 * отвечал заказчику датой выплаты перевозчику.
 *
 * Теперь правило одно и лежит там, где его видят обе стороны:
 * app.invoice_due — конец расчётного периода плюс пятнадцать дней, рядом
 * с app.payout_due, где конец периода плюс тридцать.
 */

/**
 * Сумма с налогом — для счёта, не для расчётов платформы.
 *
 * Ставка обязательна и значения по умолчанию у неё нет: раньше здесь
 * стоял общий ноль, и вызов без аргумента молча давал сумму без налога
 * там, где налог есть. Теперь ставку приходится назвать, а назвать её
 * можно только зная страну контрагента — см. vatBpsFor.
 */
export function withVat(cents: number, bps: number): number {
  return cents + Math.round((cents * bps) / 10_000);
}

/*
 * Тарифы с 22.09.2026. Действующие значения живут в базе
 * (app.subscription_unit_cents, app.current_shipper_fee_bps) — там они
 * фиксируются в рейсах и начислениях; здесь копия для текстов кабинета.
 */

/**
 * Месячный сбор перевозчика за каждую активную машину после первой, без
 * ALV: 14,90 € (с 3.11.2026; первая машина бесплатно). С 6.11.2026 это
 * единственная плата на платформе.
 */
export const SUBSCRIPTION_UNIT_CENTS = 1490;

/**
 * Абонемент с 3.11.2026 (решение пользователя — агрессивный вход в рынок):
 * первая активная машина бесплатно, каждая следующая 14,90 €. От 100 машин
 * цена по запросу (ON_REQUEST_FROM); пока не договорились — 14,90 €.
 * До 3.11 была лесенка 29,90 → 23,90 €. Копия app.subscription_ladder_cents:
 * менять оба места.
 */
export const SUBSCRIPTION_LADDER: readonly { from: number; to: number | null; cents: number }[] = [
  { from: 1, to: 1, cents: 0 },
  { from: 2, to: null, cents: SUBSCRIPTION_UNIT_CENTS },
];

/**
 * Какая машина «активная» за месяц (решение владельца 24.11.2026): любая,
 * которой в этом месяце пользовались в RAHTIS, а не только с закрытым
 * рейсом. Список — таблицы, по которым app.vehicles_in_use (миграция
 * 20261205110000_billing_vehicle_use) ищет использование; кабинет берёт
 * число из базы (public.carrier_vehicles_in_use), здесь — справка и
 * проверка в тесте, что список и SQL не разошлись.
 */
export const VEHICLE_USE_SOURCES = [
  'orders',
  'site_days',
  'driver_shifts',
  'fuel_entries',
  'vehicle_costs',
  'maintenance_records',
  'vehicle_inspections',
  'vehicle_defects',
  'gps_units',
] as const;

/** Сколько машин из n активных платные: все, кроме первой. */
export function billedVehicles(vehicles: number): number {
  return Math.max(vehicles - 1, 0);
}

/** Год вперёд: скидка 10 % (app.annual_discount_bps). */
export const ANNUAL_DISCOUNT_BPS = 1000;

/** С этой машины цена по запросу; год вперёд в кабинете — до ON_REQUEST_FROM − 1 машин. */
export const ON_REQUEST_FROM = 100;

/** Год вперёд — от 2 машин: одна и так бесплатна. */
export const ANNUAL_MIN_VEHICLES = 2;

/** Подпись ступени для таблиц: «1» или «2–99». */
export function ladderStepLabel(step: { from: number; to: number | null }): string {
  const to = step.to ?? ON_REQUEST_FROM - 1;
  return step.from === to ? String(step.from) : `${step.from}–${to}`;
}

/** Самая высокая цена за машину — для highPrice в разметке поисковиков. */
export const SUBSCRIPTION_MAX_CENTS = Math.max(...SUBSCRIPTION_LADDER.map((s) => s.cents));

/** Сумма месяца за n активных машин без ALV: первая бесплатно, остальные по 14,90 €. */
export function subscriptionLadderCents(vehicles: number): number {
  let sum = 0;
  for (const step of SUBSCRIPTION_LADDER) {
    if (vehicles < step.from) break;
    const top = step.to == null ? vehicles : Math.min(vehicles, step.to);
    sum += (top - step.from + 1) * step.cents;
  }
  return sum;
}

/** Год вперёд за n машин без ALV (первая из них бесплатна): 12 месяцев минус 10 %. */
export function annualPlanCents(vehicles: number): number {
  return Math.round((subscriptionLadderCents(vehicles) * 12 * (10_000 - ANNUAL_DISCOUNT_BPS)) / 10_000);
}

/**
 * История: плата заказчика за рейс подряда (Aivomaa — сторона договора),
 * 5 % сверху цены с 1.10.2026 по 6.11.2026. Новых таких рейсов нет —
 * каждый договор напрямую, 0 %; значения остаются для старых рейсов.
 */
export const SHIPPER_FEE_BPS = 500;

/** История: минимум оператора с рейса подряда (до 6.11.2026), заказчик и перевозчик вместе: 15 €. */
export const MIN_FEE_CENTS = 1500;

/**
 * Ставка заказчика с минимумом — копия app.shipper_fee_bps_for: 5 %, а
 * если вместе с удержанием перевозчика меньше 15 €, столько, чтобы
 * хватило. Вверх, чтобы округление не увело сумму ниже минимума.
 */
export function shipperFeeBps(rateCents: number, commissionBps: number = COMMISSION_BPS): number {
  if (!Number.isFinite(rateCents) || rateCents <= 0) return SHIPPER_FEE_BPS;
  const carrier = Math.round((rateCents * commissionBps) / 10_000);
  return Math.max(SHIPPER_FEE_BPS, Math.ceil(((MIN_FEE_CENTS - carrier) * 10_000) / rateCents));
}

/**
 * Начислять ли подписку за месяц: перевозчикам, переведённым с подряда
 * 6.11.2026, сбор начисляется с companies.subscription_fees_from
 * (1.1.2027). То же условие — в public.issue_monthly_subscriptions.
 * Даты — 'YYYY-MM-DD'.
 */
export function subscriptionMonthCharged(month: string, feesFrom: string | null | undefined): boolean {
  return !feesFrom || feesFrom.slice(0, 7) <= month.slice(0, 7);
}

/**
 * Первый месяц года вперёд: следующий месяц, но не раньше начала
 * начислений (public.carrier_annual_plan_create).
 */
export function annualPlanStart(nextMonth: string, feesFrom: string | null | undefined): string {
  if (!feesFrom) return nextMonth;
  const from = `${feesFrom.slice(0, 7)}-01`;
  return from > nextMonth ? from : nextMonth;
}

/**
 * Последний бесплатный день компании: конец первого полного календарного
 * месяца после одобрения (одобрена 10.10 — по 30.11, одобрена 1.10 — по
 * 31.10). То же правило, что app.free_until в базе.
 */
export function freeUntil(approvedAt: string | null): string | null {
  if (!approvedAt) return null;
  const local = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Helsinki' }).format(new Date(approvedAt));
  const [y, m, d] = local.split('-').map(Number);
  const end = new Date(Date.UTC(y, m - 1 + (d === 1 ? 1 : 2), 0));
  return end.toISOString().slice(0, 10);
}

/** Комиссия оператора с суммы в центах. */
export function commissionCents(rateCents: number, bps: number = COMMISSION_BPS): number {
  return Math.round((rateCents * bps) / 10_000);
}

/** Выплата перевозчику: ставка заказчика за вычетом комиссии. */
export function payoutCents(rateCents: number, bps: number = COMMISSION_BPS): number {
  return rateCents - commissionCents(rateCents, bps);
}

/**
 * Матчинг (ТЗ §6).
 * Таймауты обеспечивает серверный планировщик по полю deadline_at,
 * клиент лишь отображает обратный отсчёт.
 */
export const MATCHING = {
  /** Откликов на заказ — не больше трёх, «первые трое». */
  maxOffersPerOrder: 3,
  /** 15 минут на каждое решение: выбор заказчика и подтверждение водителя. */
  decisionTimeoutMinutes: 15,
} as const;

/*
 * Фиксированного списка регионов больше нет.
 *
 * Он ограничивал и заказчика при публикации, и перевозчика при указании
 * базы: шесть городов на страну, где их сотни. Города теперь берутся
 * оттуда, где они есть на самом деле — из ответа геокодера при вводе
 * адреса, а регионы стола считает desk_regions() по фактическим открытым
 * заказам.
 */

/**
 * Сколько недель выполненных рейсов держит кабинет.
 *
 * Восемь — это два расчётных месяца: спор о счёте почти всегда идёт по
 * последнему или предыдущему периоду, а всё, что глубже, ищут не глазами
 * в списке, а по номеру — отчётами периода или у агента.
 *
 * Окно нужно не ради красоты. Без него completed_orders отдаёт все
 * выполненные рейсы за всё время вместе с точками и документами одним
 * ответом, и при тридцати рейсах в день это семь тысяч записей в год.
 */
export const COMPLETED_WEEKS = 8;

/**
 * Средняя скорость для оценки прибытия — не выше этой, км/ч.
 *
 * Грузовой профиль TomTom даёт на трассе 78–80 км/ч в среднем: это
 * скорость по пустой дороге без въездов, заправок и обгонов. Реальная
 * сцепка столько не держит, и оценка по такой цифре обещала заказчику
 * машину на 40 минут раньше на каждые 500 км. Поэтому время плеча — не
 * меньше, чем расстояние на этой скорости. Та же цифра стоит в триггере
 * app.on_stop_completed_eta: поменять — в обоих местах.
 */
export const ETA_MAX_AVG_KMH = 70;
