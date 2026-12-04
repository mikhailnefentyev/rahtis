/**
 * Разрешённая масса машины и сцепки по стране (26.10.2026, Финляндия по закону — 24.11.2026).
 *
 * Самосвальная работа меряется сцепкой: «5-осный nuppi + 4-осный
 * кассетный прицеп» в Финляндии везёт до 76 т, «2-осный тягач + 3-осный
 * полуприцеп» в Германии — до 40 т. Отсюда грузоподъёмность (разрешённая
 * масса минус тара) и предупреждение о перегрузе на весах.
 *
 * Финляндия (сверено с законом 24.11.2026). Asetus 1257/1992 утратил силу
 * 1.6.2020; массы теперь в приложении 6 к Tieliikennelaki 729/2018
 * (https://www.finlex.fi/fi/lainsaadanto/2018/729, текст на 24.11.2026):
 *   116 § + liite 6.1 — ось: не ведущая 10 т, ведущая 11,5 т;
 *   116 § + liite 6.2 — тележка прицепа (k–t): 2 оси 11/16/18/20 т по
 *     расстоянию между осями (20 т — от 1,8 м), 3 оси 21 т (до 1,3 м) или
 *     24 т, 4+ оси 24/27/30 т, 5+ осей 36 т (крайние оси дальше 6,7 м).
 *     Надбавки за сдвоенные колёса у тележки ПРИЦЕПА нет — 27 т бывает
 *     только у трёхосной тележки самой машины (пункт j);
 *   117 § + liite 6.3 — машина, и тягач тоже (он «auto»): 2 оси 18 т;
 *     3 оси 25 т, 26 т (ведущая ось на сдвоенных и пневмоподвеске), 28 т
 *     (две оси на сдвоенных или подруливающая ось на шинах от 385 мм);
 *     4 оси 31 т, 35 т (ведущая на сдвоенных и пневмо); 5 осей 42 т; у 4- и
 *     5-осных ещё 20 т + 320/350 кг на каждые 0,10 м сверх 1,80 м;
 *   117 a § — прицеп на своих осях: 20 т + 350 кг на каждые 0,10 м сверх 1,80 м;
 *   122 § + liite 6.6 — сцепка: с прицепом с центральной осью 50 т;
 *     прочие по числу осей 4 — 36, 5 — 44, 6 — 53, 7 — 60, 8 — 64 (68),
 *     9 — 69 (76), 10 — 74 (76), 11+ — 76 т; в скобках — если ≥ 65 %
 *     массы прицепов на сдвоенных колёсах. Сцепка тяжелее 44 т — не больше
 *     20 т + 320 кг на каждые 0,10 м расстояния между крайними осями сверх
 *     1,80 м (52 т — от 11,8 м). Задняя тележка машины плюс передняя
 *     тележка прицепа — не больше 20 т + 350 кг на 0,10 м сверх 1,80 м
 *     (этого расстояния у нас нет, поэтому предел остаётся верхней границей).
 * Таблица по числу осей — потолок, а не обещание: масса сцепки — это
 * сумма нагрузок на её оси. Тягач несёт не больше своего предела по 6.3,
 * полуприцеп — не больше своей тележки по 6.2. Traficom так и пишет
 * (tiedote 24.2.2017: «massarajat muodostuvat vetoauton ja perävaunun
 * massojen summasta», пример «auto 26 t + ppv 24 t»). Поэтому 2+3 — 18 + 24
 * = 42 т, хотя пятиосной сцепке таблица разрешает 44 т, а 3+3 — не больше
 * 28 + 24 = 52 т, а не 53 т.
 * «С 48 до 52 т» — изменение 1.3.2017 (asetus 47/2017 и заменившее его
 * от 23.2.2017): тогда для сцепки тягача с полуприцепом был отдельный
 * предел, 48 т до пяти осей и 52 т от шести. С 21.1.2019 (asetus 31/2019)
 * отдельного предела для полуприцепов нет: 5 осей — 44 т (было 48),
 * дальше общая таблица; с 1.6.2020 то же в законе 729/2018. Для 3+3 итог
 * тот же — 52 т.
 *
 * Расстояние между крайними осями известно, если у машины и прицепа
 * заполнены половины до сцепного устройства. Где расстояние не известно,
 * предел зависит от шин, подвески или дороги, или закон считает его иначе
 * (Швеция, Норвегия, Дания), результат — верхняя граница (basis 'upper'),
 * и интерфейс говорит это словами.
 *
 * Грузоподъёмность сцепки с полуприцепом ограничивает сам полуприцеп:
 * его масса по техпаспорту уже включает нагрузку на седло, поэтому
 * техпредел сцепки — тара тягача плюс масса полуприцепа, а не сумма двух
 * техпаспортов (пользователь 28.10.2026: трёхосный тягач берёт
 * полуприцеп с грузом 30–31 т).
 *
 * Источники (проверено 26.10.2026, Финляндия и Дания — 24.11.2026):
 *   FI — Tieliikennelaki 729/2018, 116, 117, 117 a, 122 § и liite 6.1–6.3, 6.6
 *        (Finlex, см. выше); история — Traficom: tiedote 24.2.2017
 *        (traficom.fi/files/24326-Tiedote_kayttoasetuksen_muutokset_24-2-2017.pdf)
 *        и «LVM HCT Forum» (asetus 31/2019, в силе с 21.1.2019); таблица
 *        SKAL «Mitat ja massat» (skal.fi/kuljetusala/ajoneuvosaadokset/mitat-ja-massat)
 *        с законом совпадает.
 *   SE — BK1 64 т, BK4 74 т (Trafikverket, обзор VBG).
 *   NO — 60 т на сети модульных сцепок (≥ 19 м между крайними осями), иначе 50 т (lastebil.no, Lovdata 2014-01-15-28).
 *   DK — 7+ осей 56 т, с 1.1.2027 — 58 т; модульная сцепка 60 т (DTL, 9.1.2026).
 *        Одиночный грузовик с 1.1.2026: 2 оси 20 т, 3 оси 28 т
 *        (dimensionsbekendtgørelsen, BEK 2025/1447; обзор DI 4.12.2025).
 *   DE и прочие ЕС — директива 96/53/EC: 18/26/32 т одиночные, 36 т 4 оси, 40 т 5+ осей (ITF).
 *   BE — Arrêté royal 15.03.1968, art. 32bis (Wallex, версия 30.10.2023):
 *        п. 1.6 оси (ведущая 12 т), 3.2.1 одиночные 19/26/32 т, 3.2.2–3.2.4
 *        сцепки (общий потолок 44 т); 3.2.5 — Валлония 50 т (AGW 29.03.2018,
 *        с 1.5.2018); Фландрия 48 т (CNG/LNG 49, без выхлопа 50) с 6.12.2021
 *        (vlaanderen.be «tonnageverhoging voor vrachtverkeer»); LZV 60 т —
 *        пилот Фландрии до 30.6.2027 (решение Vlaamse Regering 24.04.2026).
 *   AT — KFG 1967 § 4 Abs. 7, 7a, 8 (RIS, BGBl. I Nr. 79/2026, прочитано
 *        26.11.2026): ось 10 т, ведущая 11,5 т; 2 оси 18 т; 3 оси 25 т,
 *        26 т при сдвоенных колёсах и пневмоподвеске ведущей оси; больше 3
 *        осей 32 т (при тех же условиях); сцепка — 40 т; 44 т только в
 *        Vor- und Nachlaufverkehr комбинированной перевозки и при вывозе
 *        леса и сборе молока до 100 км (класс AT_KOMBI44, всегда «до»).
 *        Процентного допуска в § 101 Abs. 1 lit. a нет.
 *   LU — Code de la route (arrêté grand-ducal 23.11.1955) art. 12 п. 2–3,
 *        консолидация Legilux 12.06.2026 (прочитано 26.11.2026): ось 10 т,
 *        ведущая 11,5 т (12 т на пневмо); машина 2 оси 19 т, 3 оси 26 т,
 *        4+ оси 32 т; ensemble de véhicules couplés — 44 т (нулевой выхлоп
 *        46 т, альтернативное топливо 45 т — вида топлива у нас нет).
 *   NL — Regeling voertuigen (BWBR0025798, текст на 1.7.2026) 5.18.17a–e:
 *        потолок 50 т и для машин, зарегистрированных не в NL; меньшее из
 *        50 т, техмассы и 5 × нагрузки на ведущие оси; оси 5.18.17d/e;
 *        LZV 60 т / 25,25 м — только с годовым разрешением RDW.
 *   BE и NL сверены по исследованию docs/countries/be.md и nl.md 25.11.2026.
 *   PL, LT, LV, EE — пока по директиве; национальные исключения не проверены.
 *   13 стран ЕС (04.12.2026, docs/countries/<код>.md, раздел 3) — источники
 *   у каждой страны ниже. Интермодальные 42/44 т (контейнер до 45 футов)
 *   и надбавки за альтернативное топливо (+1 т) и нулевой выхлоп (+2 т)
 *   не учтены: вида перевозки и топлива у нас нет.
 */

export type MassCountry =
  | 'FI' | 'SE' | 'NO' | 'DK' | 'DE' | 'PL' | 'LT' | 'LV' | 'EE' | 'RO' | 'BE' | 'NL' | 'AT' | 'LU' | 'CZ' | 'MK'
  | 'FR' | 'ES' | 'IT' | 'PT' | 'IE' | 'GR' | 'CY' | 'MT' | 'BG' | 'HR' | 'SI' | 'SK' | 'HU';
export const MASS_COUNTRIES: readonly MassCountry[] = [
  'FI', 'SE', 'NO', 'DK', 'DE', 'PL', 'LT', 'LV', 'EE', 'RO', 'BE', 'NL', 'AT', 'LU', 'CZ', 'MK',
  'FR', 'ES', 'IT', 'PT', 'IE', 'GR', 'CY', 'MT', 'BG', 'HR', 'SI', 'SK', 'HU',
];

/**
 * Класс дороги там, где он меняет предел: SE BK1/BK4, NO сеть 50/60 т, DK обычная/модульная;
 * 25.11.2026: BE — Валлония 50 т, Фландрия 48 т, LZV 60 т; NL — LZV 60 т по разрешению RDW.
 */
export type RoadClass = 'BK1' | 'BK4' | 'NET50' | 'NET60' | 'STANDARD' | 'EMS' | 'BE_WAL50' | 'BE_VL48' | 'LZV' | 'AT_KOMBI44';
export const ROAD_CLASSES: Partial<Record<MassCountry, readonly RoadClass[]>> = {
  SE: ['BK1', 'BK4'],
  NO: ['NET50', 'NET60'],
  DK: ['STANDARD', 'EMS'],
  BE: ['STANDARD', 'BE_WAL50', 'BE_VL48', 'LZV'],
  NL: ['STANDARD', 'LZV'],
  /* 26.11.2026: AT — 40 т; 44 т только в Vor-/Nachlauf комбинированной перевозки, вывозе леса и сборе молока (KFG § 4 Abs. 7a). */
  AT: ['STANDARD', 'AT_KOMBI44'],
};

export type MotorUnit = {
  /** TRACTOR — тягач под полуприцеп, TRUCK — грузовик с кузовом (nuppi). */
  kind: 'TRACTOR' | 'TRUCK';
  axles: number;
  grossMaxKg?: number | null;
  tareKg?: number | null;
  /** От передней оси до седла или сцепного устройства, м. */
  couplingM?: number | null;
};

export type TrailerUnit = {
  kind: 'SEMI' | 'FULL' | 'CENTER_AXLE';
  axles: number;
  /** ≥ 65 % массы прицепа на сдвоенных колёсах (FI: 68/76 т вместо 64/69 т). */
  twinWheels: boolean;
  grossMaxKg?: number | null;
  tareKg?: number | null;
  /** От шкворня или петли дышла до последней оси, м. */
  couplingM?: number | null;
};

export type CombinationProblem = 'SEMI_NEEDS_TRACTOR' | 'TRAILER_NEEDS_TRUCK' | 'TOO_MANY_TRAILERS';

export type MassResult = {
  /** Предел по закону. */
  legalKg: number;
  /** Сумма масс по техпаспортам, если известна у всех частей. */
  technicalKg: number | null;
  /** Что реально можно: меньшее из закона и техпаспорта. */
  limitKg: number;
  /** Тара сцепки, если известна у всех частей. */
  tareKg: number | null;
  /** Грузоподъёмность: limitKg − tareKg. */
  payloadKg: number | null;
  /** exact — по осям и закону; upper — верхняя граница, зависит от расстояния между осями или дороги. */
  basis: 'exact' | 'upper';
  totalAxles: number;
  /** Расстояние между крайними осями сцепки, м; null — не заполнены размеры. */
  spreadM: number | null;
};

const EU_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
/* Дания с 1.1.2026: двухосный 20 т, трёхосный 28 т (BEK 2025/1447). */
const DK_RIGID_2026: Record<number, number> = { 2: 20_000, 3: 28_000, 4: 32_000 };
/* Liite 6.3: наибольшее значение для числа осей; 3 и 4 оси — только при сдвоенных колёсах и пневмоподвеске, иначе 25–26 и 31 т. */
const FI_RIGID: Record<number, number> = { 2: 18_000, 3: 28_000, 4: 35_000, 5: 42_000 };
/* Liite 6.6 b: сцепка по числу осей без условия о сдвоенных колёсах. */
const FI_COMBINATION: Record<number, number> = { 4: 36_000, 5: 44_000, 6: 53_000, 7: 60_000, 8: 64_000, 9: 69_000, 10: 74_000 };

/** kg — наибольшее, что разрешает закон; sure — что разрешено при любых шинах, подвеске и расстояниях (0 — зависит от расстояния между осями). */
type Limit = { kg: number; sure: number };

/**
 * Машина или тягач по liite 6.3 (24.11.2026). Двухосная — 18 т при любых
 * условиях. Трёхосная — 28 т только при двух осях на сдвоенных колёсах
 * (или подруливающей оси на шинах от 385 мм и пневмоподвеске ведущей),
 * иначе 25–26 т. Четырёхосная — 35 т при сдвоенных и пневмо, иначе 31 т.
 * Пятиосная — 42 т, если крайние оси дальше 8,09 м (20 т + 350 кг на 0,10 м).
 */
function finnishMotor(axles: number): Limit {
  const kg = rigid(FI_RIGID, axles);
  const sure = axles <= 2 ? kg : axles === 3 ? 25_000 : axles === 4 ? 31_000 : 0;
  return { kg, sure };
}

/**
 * Тележка прицепа по liite 6.2 (24.11.2026). Одна ось — 10 т; две — 20 т
 * от 1,8 м между осями, при обычных 1,31–1,36 м — 18 т; три — 24 т при
 * расстоянии больше 1,3 м (до 1,3 м — 21 т); четыре — 24, 27 или 30 т
 * по расстояниям; пять и больше — до 36 т (крайние оси дальше 6,7 м).
 * «Обычное» здесь — оси прицепа дальше 1,3 м друг от друга.
 * Сдвоенные колёса тележке прицепа надбавки не дают — до 24.11.2026 здесь
 * было 27 т для трёх осей на сдвоенных, но это пункт j для тележки самой
 * машины, не прицепа.
 */
function finnishTrailerBogie(axles: number): Limit {
  if (axles <= 1) return { kg: 10_000, sure: 10_000 };
  if (axles === 2) return { kg: 20_000, sure: 18_000 };
  if (axles === 3) return { kg: 24_000, sure: 24_000 };
  if (axles === 4) return { kg: 30_000, sure: 24_000 };
  return { kg: 36_000, sure: 24_000 };
}

/**
 * Сколько может нести прицеп своими осями. Полуприцеп и прицеп с
 * центральной осью — одна тележка (6.2). Прицеп с поворотной осью — по
 * 10 т на не ведущую ось (6.1) и не больше 20 т + 350 кг на каждые 0,10 м
 * между крайними осями сверх 1,80 м (117 a §); этого расстояния у нас нет,
 * поэтому наверняка — только 20 т.
 */
function finnishTrailer(trailer: TrailerUnit): Limit {
  if (trailer.kind === 'FULL') return { kg: trailer.axles * 10_000, sure: Math.min(trailer.axles * 10_000, 20_000) };
  return finnishTrailerBogie(trailer.axles);
}

/** Предел по расстоянию между крайними осями: 20 т + 320 кг за каждые 0,10 м сверх 1,80 м (правило для сцепок тяжелее 44 т). */
export function finnishSpreadKg(spreadM: number): number {
  return Math.max(44_000, Math.floor((20_000 + 3_200 * (spreadM - 1.8)) / 10) * 10);
}

/** Расстояние между крайними осями сцепки из двух половин до сцепного устройства. */
export function combinationSpreadM(motor: MotorUnit, trailers: readonly TrailerUnit[]): number | null {
  if (trailers.length !== 1 || !motor.couplingM || !trailers[0].couplingM) return null;
  return Math.round((motor.couplingM + trailers[0].couplingM) * 100) / 100;
}

function rigid(table: Record<number, number>, axles: number): number {
  const keys = Object.keys(table).map(Number);
  const top = Math.max(...keys);
  return table[Math.min(Math.max(axles, Math.min(...keys)), top)];
}

/** EU 96/53: сцепка 4 оси — 36 т, 5 и больше — 40 т; меньше 4 осей — как одиночная трёхосная. */
function euCombination(totalAxles: number): number {
  if (totalAxles >= 5) return 40_000;
  if (totalAxles === 4) return 36_000;
  return 26_000;
}

/**
 * Потолок сцепки по liite 6.6 (24.11.2026). Меньше четырёх осей таблица
 * не задаёт — тогда предел даёт только сумма машины и прицепа (Infinity).
 */
function finnishCombination(totalAxles: number, twin: boolean, centerAxleOnly: boolean): number {
  /* Машина с прицепом с центральной осью — 50 т при любом числе осей (6.6 a). */
  if (centerAxleOnly) return 50_000;
  if (totalAxles >= 11) return 76_000;
  if (totalAxles >= 9 && twin) return 76_000;
  if (totalAxles === 8 && twin) return 68_000;
  if (totalAxles < 4) return Number.POSITIVE_INFINITY;
  return FI_COMBINATION[totalAxles];
}

/* ── Австрия и Люксембург (26.11.2026) ── */

/* KFG § 4 Abs. 7: 2 оси 18 т; 3 оси 26 т и 4+ оси 32 т — при сдвоенных колёсах и пневмоподвеске (иначе 25 т). */
const AT_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
/* Code de la route art. 12 п. 3: 19 / 26 / 32 т; сцепка — 44 т. */
const LU_RIGID: Record<number, number> = { 2: 19_000, 3: 26_000, 4: 32_000 };
const LU_CAP = 44_000;

/* ── Чехия (03.12.2026) ── */

/* Vyhláška 209/2018 Sb. § 5 odst. 2: 2 оси 18 т; 3 оси 25 т, 26 т при сдвоенных колёсах и пневмоподвеске; 4+ оси 32 т. */
const CZ_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
/* § 5 odst. 2 písm. k): jízdní souprava — 48 т, без деления по числу осей. */
const CZ_CAP = 48_000;

/*
 * Северная Македония (04.12.2026): Правилник за … димензиите и вкупните
 * маси (Сл. весник 21/2010), Прилог I т. 2–3. Машина 2 оси 18 т, 3 оси
 * 25 т (26 т при сдвоенных и пневмо), 4 оси 31 (32) т; сцепка 4 оси 36 т,
 * 5–6 осей 40 т. 44 т нет ни для чего, и для 40-футового контейнера тоже;
 * больше — только разрешение на «вонреден превоз». Действующая редакция
 * на 2026 год не сверена (docs/countries/mk.md, раздел 3).
 */
const MK_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
const MK_CAP = 40_000;

/* ── 13 стран ЕС (04.12.2026) ── */

/*
 * Франция: Code de la route R312-4 (в редакции с 1.1.2022, Légifrance
 * «en vigueur au 04/12/2026»). I — машина 2 оси 19 т, 3 оси 26 т, 4+ оси
 * 32 т без условий о подвеске. II — сцепка до 4 осей 38 т, больше 4 осей
 * 40 т; III — 44 т, если перевозка целиком по Франции.
 */
const FR_RIGID: Record<number, number> = { 2: 19_000, 3: 26_000, 4: 32_000 };
/*
 * Испания: Reglamento General de Vehículos, anexo IX, ред. Orden PJC/780/2025
 * (BOE-A-2025-15231, tabla 2, в силе с 23.10.2025). 3 оси 25 т (26 т —
 * сдвоенные и пневмо ведущей), 4 оси 31 т (32 т — две управляемые и пневмо).
 */
const ES_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
/*
 * Италия: Codice della strada art. 62 c. 3 (D.Lgs. 285/1992, по brocardi.it).
 * 2 оси 18 т; 3+ оси 25 т; при сдвоенных и пневмо ведущей 3 оси 26 т,
 * 4+ оси 32 т — без них четырёхосная тоже 25 т, отсюда «до».
 */
const IT_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
/* Португалия: DL 132/2017 art. 10 (ред. DL 59/2023): 19 / 26 / 32 т без условий. */
const PT_RIGID: Record<number, number> = { 2: 19_000, 3: 26_000, 4: 32_000 };
/*
 * Ирландия: S.I. 5/2003 Reg. 9–11: 2 оси 18 т (16 т при базе < 3 м),
 * 3 оси 25 т (26 т — сдвоенные и пневмо), 4 оси 30 т (32 т — то же).
 */
const IE_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
/*
 * Греция: национальный акт не найден, по выдержкам таблиц ITF/OECD 2019/2021
 * (не подтверждено, 04.12.2026): 2 оси 19 т, 3 оси 26 т, 4 оси 32 т (по 96/53).
 */
const GR_RIGID: Record<number, number> = { 2: 19_000, 3: 26_000, 4: 32_000 };
/*
 * Мальта: акт о массах не найден, по ITF/OECD и FreightLink (не подтверждено,
 * 04.12.2026): 2 оси 18 т, 3 оси 25 т; 4 оси 32 т — по 96/53.
 */
const MT_RIGID: Record<number, number> = { 2: 18_000, 3: 25_000, 4: 32_000 };
/*
 * Болгария: Наредба № 11 от 3.07.2001, чл. 6 ал. 1 т. 6, ал. 4: 2 оси 18 т;
 * 3 оси 25 т (26 т — сдвоенные и пневмо или ≤ 9,5 т на ось); 4 оси 32 т
 * (с двумя управляемыми осями); 5 осей 40 т.
 */
const BG_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000, 5: 40_000 };
/*
 * Хорватия: Pravilnik o tehničkim uvjetima vozila u prometu na cestama
 * (NN 85/2016 и изм.) čl. 13 st. 1: 2 оси 18 т; 3 оси 25/26 т, 4 оси 31/32 т
 * (большее — сдвоенные и пневмо или ≤ 9,5 т на ось).
 */
const HR_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
/*
 * Словения: Pravilnik o merah in masah vozil v cestnem prometu (UL 44/2017,
 * 16/2022 — по выдержкам приложений, действующая редакция не сверена,
 * 04.12.2026): 3 оси 25 т (26 т — сдвоенные и пневмо); 2 оси 18 т и 4 оси
 * 32 т — по 96/53, не подтверждено.
 */
const SI_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };
/*
 * Словакия: vyhláška 134/2018 Z. z. § 5 ods. 1 (редакция 1.1.2025–31.12.2026):
 * 2 оси 18 т (19,5 т — сдвоенные и пневмо ведущей), 3 оси 25/26 т, 4 оси
 * 32 т, 5+ осей 40 т. С 2027 возможна новая редакция — не проверено.
 */
const SK_RIGID: Record<number, number> = { 2: 19_500, 3: 26_000, 4: 32_000, 5: 40_000 };
/*
 * Венгрия: 6/1990. (IV. 12.) KöHÉM rendelet § 6 (njt.jog.gov.hu, текст на
 * 28.11.2026): 2 оси 18 т (20 т — только во внутренних перевозках); 3 оси
 * 25/26 т; 4+ оси 30/32 т (две управляемые оси и щадящая подвеска) и не
 * больше 5 т на метр между крайними осями, кроме внутренних перевозок.
 */
const HU_RIGID: Record<number, number> = { 2: 20_000, 3: 26_000, 4: 32_000 };

/* ── Бельгия ── */

/* AR 15.03.1968 art. 32bis 3.2.1: двухосный 19 т (не 18, как в 96/53), трёхосный 26 т, четырёхосный 32 т. */
const BE_RIGID: Record<number, number> = { 2: 19_000, 3: 26_000, 4: 32_000 };
const BE_CAP = 44_000;

/**
 * Общий предел сцепки в Бельгии по art. 32bis 3.2.3 (тягач + полуприцеп) и
 * 3.2.4 (грузовик + прицеп). 25.11.2026: где пункт даёт «43 т при
 * механической подвеске, 44 т при пневмо» (2+3, грузовик 3 + тандем/тридем
 * с центральной осью), подвески мы не знаем — граница «до».
 */
function belgianCombination(motor: MotorUnit, trailer: TrailerUnit): { kg: number; basis: 'exact' | 'upper' } {
  const m = motor.axles;
  const t = trailer.axles;
  /* Машины от четырёх осей таблица 32bis не называет — только общий потолок 44 т. */
  if (m >= 4) return { kg: BE_CAP, basis: 'upper' };
  if (trailer.kind === 'SEMI') {
    if (m <= 2) {
      if (t <= 1) return { kg: 29_000, basis: 'exact' };
      if (t === 2) return { kg: 39_000, basis: 'exact' };
      return { kg: BE_CAP, basis: 'upper' }; // 3.2.3 c: 43 т мех. / 44 т пневмо
    }
    return { kg: BE_CAP, basis: 'exact' }; // 3.2.3 d, e
  }
  if (trailer.kind === 'CENTER_AXLE') {
    if (m <= 2) return { kg: t <= 1 ? 29_000 : t === 2 ? 36_000 : 40_000, basis: 'exact' }; // 3.2.4 a–c
    return t <= 1 ? { kg: 36_000, basis: 'exact' } : { kg: BE_CAP, basis: 'upper' }; // 3.2.4 f, g
  }
  if (m <= 2) return { kg: t <= 1 ? 29_000 : t === 2 ? 39_000 : BE_CAP, basis: 'exact' }; // 3.2.4 a, d, e
  return { kg: t <= 1 ? 36_000 : BE_CAP, basis: 'exact' }; // 3.2.4 f, h, i
}

/* ── Нидерланды ── */

/*
 * Regeling voertuigen 5.18.17d: одиночная не ведущая ось 10 т, ведущая 11,5 т,
 * тележка из двух осей 18 т (19 т — ведущая на сдвоенных и пневмо), из трёх
 * 24 т (27 т с пневмо). Таблицы по числу осей у NL нет — масса машины
 * складывается из осей (25.11.2026, вывод из 5.18.17d; практику RDW не
 * проверяли). kg — с пневмоподвеской и сдвоенными, sure — без них.
 */
const NL_CAP = 50_000;
const NL_MOTOR: Record<number, Limit> = {
  2: { kg: 21_500, sure: 21_500 }, // 10 + 11,5
  3: { kg: 29_000, sure: 28_000 }, // 10 + 19 (иначе 18)
  4: { kg: 37_000, sure: 36_000 }, // две передние 18 + ведущая тележка 19 (иначе 18)
  5: { kg: 46_000, sure: 42_000 }, // 18 + тележка из трёх 27 (иначе 24); на практике режет техмасса
};

/* 5.18.17e: тележка прицепа при расстоянии между осями 1,30–1,80 м; от трёх осей 9 т на ось только с пневмоподвеской, иначе 8 т. */
function dutchBogie(axles: number): Limit {
  if (axles <= 1) return { kg: 10_000, sure: 10_000 };
  if (axles === 2) return { kg: 18_000, sure: 18_000 };
  return { kg: axles * 9_000, sure: axles * 8_000 };
}

/* Полуприцеп и прицеп с центральной осью — одна тележка; прицеп с поворотной осью — передняя ось 10 т плюс задняя тележка. */
function dutchTrailer(trailer: TrailerUnit): Limit {
  if (trailer.kind !== 'FULL' || trailer.axles <= 1) return dutchBogie(trailer.axles);
  const rear = dutchBogie(trailer.axles - 1);
  return { kg: 10_000 + rear.kg, sure: 10_000 + rear.sure };
}

export function combinationProblem(motor: MotorUnit, trailers: readonly TrailerUnit[]): CombinationProblem | null {
  if (trailers.length > 2) return 'TOO_MANY_TRAILERS';
  const first = trailers[0];
  if (first?.kind === 'SEMI' && motor.kind !== 'TRACTOR') return 'SEMI_NEEDS_TRACTOR';
  if (first && first.kind !== 'SEMI' && motor.kind !== 'TRUCK') return 'TRAILER_NEEDS_TRUCK';
  /* Второй прицеп (A-/B-double) встаёт за первым; полуприцеп вторым — только за полуприцепом (B-линк). */
  return null;
}

export function legalMassKg(
  country: MassCountry,
  motor: MotorUnit,
  trailers: readonly TrailerUnit[],
  options: { roadClass?: RoadClass; on?: string } = {},
): { kg: number; basis: 'exact' | 'upper' } {
  const totalAxles = motor.axles + trailers.reduce((sum, t) => sum + t.axles, 0);
  const solo = trailers.length === 0;
  const on = options.on ?? new Date().toISOString().slice(0, 10);

  switch (country) {
    case 'FI': {
      const own = finnishMotor(motor.axles);
      if (solo) return { kg: own.kg, basis: own.sure >= own.kg ? 'exact' : 'upper' };
      const twin = trailers.every((t) => t.twinWheels);
      const centerOnly = trailers.length === 1 && trailers[0].kind === 'CENTER_AXLE';
      const table = finnishCombination(totalAxles, twin, centerOnly);
      /*
       * 24.11.2026: масса сцепки — сумма нагрузок на её оси. Машина или
       * тягач несёт не больше своего предела (6.3), каждый прицеп — не больше
       * своих осей и тележек (6.1, 6.2). Раньше так считался только
       * полуприцеп, и с надбавкой 27 т за сдвоенные колёса, которой у
       * прицепа нет (3+3 выходило 53 т вместо 52).
       */
      const parts = [own, ...trailers.map(finnishTrailer)];
      let kg = Math.min(table, parts.reduce((s, p) => s + p.kg, 0));
      let sure = Math.min(table, parts.reduce((s, p) => s + p.sure, 0));
      /* Тяжелее 44 т — ещё и расстояние между крайними осями сцепки (122 §, liite 6.6). */
      if (kg > 44_000) {
        const spread = combinationSpreadM(motor, trailers);
        if (spread === null) return { kg, basis: 'upper' };
        const bySpread = finnishSpreadKg(spread);
        kg = Math.min(kg, bySpread);
        sure = Math.min(sure, bySpread);
      }
      /*
       * Точно — только если предел не зависит от шин, подвески и расстояний,
       * которых мы не знаем. У машины от трёх осей сзади тележка, и сумма её
       * и передней тележки прицепа не больше 20 т + 350 кг на каждые 0,10 м
       * между их крайними осями сверх 1,80 м (liite 6.6). Этого расстояния
       * нет, а на тягаче 3+3 при 52 т правило бывает решающим, — значит, «до».
       */
      const pairRule = motor.axles >= 3;
      return { kg, basis: sure >= kg && !pairRule ? 'exact' : 'upper' };
    }
    case 'SE': {
      if (solo) return { kg: rigid(EU_RIGID, motor.axles), basis: 'upper' };
      const cap = options.roadClass === 'BK4' ? 74_000 : 64_000;
      return { kg: Math.min(cap, totalAxles >= 5 ? cap : euCombination(totalAxles)), basis: 'upper' };
    }
    case 'NO': {
      if (solo) return { kg: rigid(EU_RIGID, motor.axles), basis: 'upper' };
      const cap = options.roadClass === 'NET60' ? 60_000 : 50_000;
      return { kg: Math.min(cap, totalAxles >= 5 ? cap : euCombination(totalAxles)), basis: 'upper' };
    }
    case 'DK': {
      /* 24.11.2026: с 1.1.2026 двухосный грузовик 20 т, трёхосный 28 т (BEK 2025/1447). */
      if (solo) return { kg: rigid(on >= '2026-01-01' ? DK_RIGID_2026 : EU_RIGID, motor.axles), basis: 'upper' };
      if (options.roadClass === 'EMS') return { kg: 60_000, basis: 'upper' };
      if (totalAxles >= 7) return { kg: on >= '2027-01-01' ? 58_000 : 56_000, basis: 'upper' };
      return { kg: euCombination(totalAxles), basis: 'upper' };
    }
    case 'BE': {
      if (solo) return { kg: rigid(BE_RIGID, motor.axles), basis: motor.axles <= 4 ? 'exact' : 'upper' };
      const first = trailers[0];
      const threePlusThree = motor.axles >= 3 && first.axles >= 3;
      /*
       * 25.11.2026: 50 т и 60 т — только по выбранному классу дороги и всегда
       * «до»: условия (пневмо, датчики массы, Euro VI, возраст тягача) мы не знаем.
       * Валлония 50 т — тягач 3 + полуприцеп 3 или грузовик от 3 осей + прицеп от 3 осей (32bis 3.2.5).
       * Фландрия 48 т — только тягач 3 + полуприцеп 3 (CNG/LNG 49 т, без выхлопа 50 т — вида топлива у нас нет).
       * LZV 60 т — пилот Фландрии до 30.6.2027; после — обычный предел.
       */
      if (options.roadClass === 'LZV' && on <= '2027-06-30') return { kg: 60_000, basis: 'upper' };
      if (options.roadClass === 'BE_WAL50' && threePlusThree && trailers.length === 1) return { kg: 50_000, basis: 'upper' };
      if (options.roadClass === 'BE_VL48' && threePlusThree && motor.kind === 'TRACTOR' && first.kind === 'SEMI') return { kg: 48_000, basis: 'upper' };
      if (trailers.length > 1) return { kg: BE_CAP, basis: 'upper' };
      return belgianCombination(motor, first);
    }
    case 'NL': {
      /*
       * 25.11.2026: 5.18.17a–b — для машин, зарегистрированных не в NL, то же,
       * что для нидерландских без вписанной массы: меньшее из 50 т, техмассы
       * (её режет combinationMass), 5 × нагрузки на ведущие оси (5 × 11,5 т =
       * 57,5 т — больше 50 т, поэтому не решает) и мощности двигателя (её не знаем).
       * LZV 60 т / 25,25 м — только с годовым разрешением RDW (jaarontheffing LZV).
       */
      const own = NL_MOTOR[Math.min(Math.max(motor.axles, 2), 5)];
      if (solo) return { kg: own.kg, basis: own.sure >= own.kg ? 'exact' : 'upper' };
      if (options.roadClass === 'LZV') return { kg: 60_000, basis: 'upper' };
      const parts = [own, ...trailers.map(dutchTrailer)];
      const kg = Math.min(NL_CAP, parts.reduce((s, p) => s + p.kg, 0));
      const sure = Math.min(NL_CAP, parts.reduce((s, p) => s + p.sure, 0));
      return { kg, basis: sure >= kg ? 'exact' : 'upper' };
    }
    case 'AT': {
      /*
       * 26.11.2026: KFG § 4 Abs. 7. Трёхосный 26 т и четырёхосный 32 т —
       * только при сдвоенных колёсах и пневмоподвеске ведущей оси, поэтому «до».
       */
      if (solo) return { kg: rigid(AT_RIGID, motor.axles), basis: motor.axles <= 2 ? 'exact' : 'upper' };
      if (options.roadClass === 'AT_KOMBI44') return { kg: 44_000, basis: 'upper' };
      /* Abs. 7a: сумма масс сцепки не больше 40 т; четырёхосной — 36 т по 96/53, «до». */
      return { kg: euCombination(totalAxles), basis: totalAxles >= 5 ? 'exact' : 'upper' };
    }
    case 'LU': {
      /* 26.11.2026: art. 12 п. 3 — 19/26/32 т без условий подвески. */
      if (solo) return { kg: rigid(LU_RIGID, motor.axles), basis: 'exact' };
      /*
       * Сцепка — 44 т, но масса — сумма нагрузок на оси (п. 2): у 2+3 выходит
       * меньше (по ITF/OECD — 42 т), поэтому «до». Четырёхосной сцепке
       * отдельного предела в art. 12 нет — берётся 36 т по 96/53, «до».
       */
      return { kg: totalAxles >= 5 ? LU_CAP : euCombination(totalAxles), basis: 'upper' };
    }
    case 'MK': {
      if (solo) return { kg: rigid(MK_RIGID, motor.axles), basis: motor.axles === 2 ? 'exact' : 'upper' };
      if (totalAxles >= 5) return { kg: MK_CAP, basis: totalAxles <= 6 ? 'exact' : 'upper' };
      return { kg: 36_000, basis: 'exact' };
    }
    case 'CZ': {
      /*
       * 03.12.2026 (docs/countries/cz.md, раздел 3): сцепка — до 48 т, но масса
       * не больше суммы допустимых нагрузок на оси (§ 5 odst. 1): тягач 2 оси
       * с трёхосным полуприцепом — 10 + 11,5 + 27 т ≥ 48 т при базе тридема от
       * 1,4 м; грузовик 3 оси с двухосным прицепом — 26 + 18 = 44 т. Поэтому «до».
       * Четырёхосной сцепке своего предела нет — 36 т по 96/53.
       */
      if (solo) return { kg: rigid(CZ_RIGID, motor.axles), basis: motor.axles === 3 ? 'upper' : 'exact' };
      return { kg: totalAxles >= 5 ? CZ_CAP : euCombination(totalAxles), basis: 'upper' };
    }
    case 'FR': {
      /* 04.12.2026: R312-4 I — 19 / 26 / 32 т без условий. */
      if (solo) return { kg: rigid(FR_RIGID, motor.axles), basis: 'exact' };
      /* II — до 4 осей 38 т; у трёхосной сцепки решает сумма осей, поэтому «до». */
      if (totalAxles <= 4) return { kg: 38_000, basis: totalAxles === 4 ? 'exact' : 'upper' };
      /*
       * III — 44 т только для перевозки целиком по Франции; международная —
       * 40 т (II). Места рейса мы не знаем, работа самосвалов — внутренняя,
       * поэтому 44 т и «до».
       */
      return { kg: 44_000, basis: 'upper' };
    }
    case 'ES': {
      /* 04.12.2026: anexo IX tabla 2 — трёх- и четырёхосной большее только при условиях подвески. */
      if (solo) return { kg: rigid(ES_RIGID, motor.axles), basis: motor.axles <= 2 ? 'exact' : 'upper' };
      const first = trailers[0];
      if (totalAxles <= 3) return { kg: euCombination(totalAxles), basis: 'upper' };
      if (totalAxles === 4) {
        /* Седельный 4 оси 36 т (38 т при сдвоенных и пневмо тягача и тандеме ≥ 1,8 м), автопоезд 2+2 — 36 т. */
        return first.kind === 'SEMI' ? { kg: 38_000, basis: 'upper' } : { kg: 36_000, basis: 'exact' };
      }
      /* Седельный 5+ осей 44 т; автопоезд 2+3 — 42 т, 3+2 и 3+3 — 44 т. */
      if (first.kind === 'SEMI' || trailers.length > 1) return { kg: 44_000, basis: trailers.length > 1 ? 'upper' : 'exact' };
      return { kg: motor.axles <= 2 ? 42_000 : 44_000, basis: 'exact' };
    }
    case 'IT': {
      /* 04.12.2026: CdS art. 62 c. 3 — 26 и 32 т только при сдвоенных и пневмо ведущей оси. */
      if (solo) return { kg: rigid(IT_RIGID, motor.axles), basis: motor.axles <= 2 ? 'exact' : 'upper' };
      /* c. 4: 5+ осей 44 т (без условия об интермодале), 4 оси 40 т, 3 оси — autoarticolato 30 т, autotreno 24 т. */
      if (totalAxles >= 5) return { kg: 44_000, basis: 'exact' };
      if (totalAxles === 4) return { kg: 40_000, basis: 'exact' };
      return { kg: trailers[0].kind === 'SEMI' ? 30_000 : 24_000, basis: 'exact' };
    }
    case 'PT': {
      /* 04.12.2026: DL 132/2017 art. 10 — седельный 3 / 4 / 5+ осей 29 / 38 / 44 т, автопоезд 29 / 37 / 44 т. */
      if (solo) return { kg: rigid(PT_RIGID, motor.axles), basis: 'exact' };
      const semi = trailers.length === 1 && trailers[0].kind === 'SEMI';
      if (totalAxles <= 3) return { kg: 29_000, basis: 'exact' };
      if (totalAxles === 4) return { kg: semi ? 38_000 : 37_000, basis: 'exact' };
      /*
       * Автопоезд 2+3: машина 19 т + прицеп 3+ оси 24 т = 43 т — меньше 44 т,
       * поэтому у автопоезда «до». 60 т для леса и грузов порта (art. 11) — по
       * отметке в свидетельстве, у нас не учтено.
       */
      return { kg: 44_000, basis: semi ? 'exact' : 'upper' };
    }
    case 'IE': {
      /* 04.12.2026: S.I. 5/2003 Reg. 9–19 + S.I. 43/2013; поздние поправки (S.I. 47/2025) не прочитаны. */
      if (solo) return { kg: rigid(IE_RIGID, motor.axles), basis: 'upper' };
      const articulated = trailers[0].kind === 'SEMI';
      /*
       * 6+ осей: сочленённая 3+3 — 46 т при EBS у обоих (новые с 1.4.2013 —
       * ESC и RSC), иначе 44 т; автопоезд — 44 т с трёхосным прицепом.
       */
      if (totalAxles >= 6) return { kg: articulated ? 46_000 : 44_000, basis: 'upper' };
      /* 5 осей: 40 т; 42 т — трёхосный тягач или машина с двухосным (полу)прицепом; 44 т для контейнера — не учтено. */
      if (totalAxles === 5) return { kg: motor.axles >= 3 ? 42_000 : 40_000, basis: 'upper' };
      /* 4 оси: сочленённая 35/38 т, автопоезд 36 т. */
      return { kg: articulated ? 38_000 : 36_000, basis: 'upper' };
    }
    case 'GR':
      /* 04.12.2026, не подтверждено: сцепка 5+ осей 40 т; 44 т — только 3-осный тягач с 40-футовым контейнером. */
      return { kg: solo ? rigid(GR_RIGID, motor.axles) : euCombination(totalAxles), basis: 'upper' };
    case 'MT':
      /* 04.12.2026, не подтверждено: 4-осная сцепка 36 т, 5–6 осей 40 т (ITF/OECD); Мальта против повышения масс в ЕС. */
      return { kg: solo ? rigid(MT_RIGID, motor.axles) : euCombination(totalAxles), basis: 'upper' };
    case 'BG': {
      /* 04.12.2026: чл. 6 ал. 1 т. 6 — 3 оси 26 т и 4 оси 32 т только при условиях, поэтому «до». */
      if (solo) return { kg: rigid(BG_RIGID, motor.axles), basis: motor.axles === 2 || motor.axles >= 5 ? 'exact' : 'upper' };
      /* т. 2, 3: 5+ осей 40 т; 4 оси 36 т, седельный 2+2 — 38 т при условиях ал. 3. */
      if (totalAxles >= 5) return { kg: 40_000, basis: 'exact' };
      if (totalAxles === 4) return trailers[0].kind === 'SEMI' ? { kg: 38_000, basis: 'upper' } : { kg: 36_000, basis: 'exact' };
      return { kg: euCombination(totalAxles), basis: 'upper' };
    }
    case 'HR': {
      /* 04.12.2026: čl. 13 st. 1 — большее у трёх и четырёх осей только при условиях подвески. */
      if (solo) return { kg: rigid(HR_RIGID, motor.axles), basis: motor.axles <= 2 ? 'exact' : 'upper' };
      /* 1.2.1 и 1.11: от 5 осей 40 т; 4 оси 36 т, тягач 2 + полуприцеп 2 — 38 т при условиях. */
      if (totalAxles >= 5) return { kg: 40_000, basis: 'exact' };
      if (totalAxles === 4) return trailers[0].kind === 'SEMI' ? { kg: 38_000, basis: 'upper' } : { kg: 36_000, basis: 'exact' };
      return { kg: euCombination(totalAxles), basis: 'upper' };
    }
    case 'SI':
      /*
       * 04.12.2026: 5–6 осей 40 т, 4-осный седельный 36 т; 44 т — только A3
       * Terminal Sežana — Terminal Fernetiči и интермодал с 3-осным тягачем.
       * Редакция после 2022 года не сверена — всё «до», кроме двухосной.
       */
      if (solo) return { kg: rigid(SI_RIGID, motor.axles), basis: motor.axles === 2 ? 'exact' : 'upper' };
      return { kg: euCombination(totalAxles), basis: 'upper' };
    case 'SK': {
      /* 04.12.2026: § 5 ods. 1 — 19,5 т у двухосной и 26 т у трёхосной только при сдвоенных и пневмо. */
      if (solo) return { kg: rigid(SK_RIGID, motor.axles), basis: motor.axles >= 4 ? 'exact' : 'upper' };
      /* písm. l: jazdná súprava 40 т; 44 т — только интермодал (písm. m). Четырёхосной — 36 т по 96/53. */
      return { kg: euCombination(totalAxles), basis: totalAxles >= 5 ? 'exact' : 'upper' };
    }
    case 'HU': {
      /* 04.12.2026: § 6 — двухосная 20 т только внутри страны, 26 и 32 т — при условиях; поэтому «до». */
      if (solo) return { kg: rigid(HU_RIGID, motor.axles), basis: 'upper' };
      /* Сцепка 3 оси 28 т, 4 оси 36 т (38 т при условиях), 5+ осей 40 т. */
      if (totalAxles >= 5) return { kg: 40_000, basis: 'exact' };
      if (totalAxles === 4) return { kg: 38_000, basis: 'upper' };
      return { kg: 28_000, basis: 'upper' };
    }
    case 'DE':
      /* 24.11.2026: трёхосный по 96/53 — 25 т, 26 т только при сдвоенных колёсах и пневмоподвеске ведущей оси, поэтому «до». */
      return { kg: solo ? rigid(EU_RIGID, motor.axles) : euCombination(totalAxles), basis: solo && motor.axles === 3 ? 'upper' : 'exact' };
    default:
      /*
       * PL, LT, LV, EE, RO: директива ЕС 96/53 (5+ осей — 40 т); национальные исключения не проверены.
       * CY (04.12.2026): национальный регламент (КДП 66/84) не открыт — значения 96/53,
       * обязательные для международной перевозки; не подтверждено.
       */
      return { kg: solo ? rigid(EU_RIGID, motor.axles) : euCombination(totalAxles), basis: 'upper' };
  }
}

export function combinationMass(
  country: MassCountry,
  motor: MotorUnit,
  trailers: readonly TrailerUnit[],
  options: { roadClass?: RoadClass; on?: string } = {},
): MassResult {
  const legal = legalMassKg(country, motor, trailers, options);
  const parts = [motor, ...trailers];

  /*
   * Техпредел. Полуприцеп опирается на седло, и его масса по техпаспорту
   * уже включает эту нагрузку: сцепка = тара тягача + масса полуприцепа.
   * Прицеп на своих осях — сумма техпаспортов.
   */
  const semi = trailers.length === 1 && trailers[0].kind === 'SEMI' ? trailers[0] : null;
  const technicalKg = semi
    ? semi.grossMaxKg && motor.tareKg
      ? motor.tareKg + semi.grossMaxKg
      : null
    : parts.every((p) => p.grossMaxKg)
      ? parts.reduce((s, p) => s + (p.grossMaxKg ?? 0), 0)
      : null;
  const tareKg = parts.every((p) => p.tareKg) ? parts.reduce((s, p) => s + (p.tareKg ?? 0), 0) : null;
  const limitKg = technicalKg ? Math.min(legal.kg, technicalKg) : legal.kg;

  return {
    legalKg: legal.kg,
    technicalKg,
    limitKg,
    tareKg,
    payloadKg: tareKg !== null ? Math.max(0, limitKg - tareKg) : null,
    basis: legal.basis,
    totalAxles: parts.reduce((s, p) => s + p.axles, 0),
    spreadM: combinationSpreadM(motor, trailers),
  };
}

/** Перегруз на весах: сколько килограммов сверх предела (0 — в норме). */
export function overloadKg(grossKg: number, limitKg: number): number {
  return Math.max(0, Math.round(grossKg - limitKg));
}

export function isMassCountry(value: unknown): value is MassCountry {
  return typeof value === 'string' && (MASS_COUNTRIES as readonly string[]).includes(value);
}

/* ── Конструктор сцепок ─────────────────────────────────────────── */

/** Вид сохранённой сцепки (как в базе, vehicle_combos_kind). */
export type ComboKind = 'TRACTOR_SOLO' | 'SEMI' | 'PUOLIKAS' | 'NUPPI' | 'KASETTI' | 'TRUCK' | 'TRUCK_TRAILER' | 'VAN';

export type ComboVehicle = {
  vehicleClass: 'TRACTOR' | 'VAN' | 'TRUCK' | 'TIPPER';
  axles: number;
  bodyType?: string | null;
  grossMaxKg?: number | null;
  tareKg?: number | null;
  couplingM?: number | null;
  payloadKg?: number | null;
  ldm?: number | null;
  volumeM3?: number | null;
  loading?: readonly string[];
};

export type ComboTrailer = {
  kind: TrailerUnit['kind'];
  axles: number;
  twinWheels: boolean;
  bodyType?: string | null;
  grossMaxKg?: number | null;
  tareKg?: number | null;
  couplingM?: number | null;
  payloadKg?: number | null;
  ldm?: number | null;
  volumeM3?: number | null;
  loading?: readonly string[];
  semiFeatures?: readonly string[];
};

export type ComboSummary = {
  kind: ComboKind;
  axles: number;
  legalKg: number;
  basis: 'exact' | 'upper';
  /** Сколько груза: меньшее из закона (минус тара) и заявленной грузоподъёмности кузовов. */
  payloadKg: number | null;
  ldm: number | null;
  volumeM3: number | null;
  bodies: string[];
  loading: string[];
  semiFeatures: string[];
};

/**
 * Какая это сцепка (пользователь 28.10.2026): тягач один — под перецепку;
 * тягач + самосвальный полуприцеп — puolikas; нуппи один — нуппи, с
 * самосвальным прицепом — кассета; нуппи или грузовик с другим прицепом —
 * TPV (täysperävaunuyhdistelmä); фургон.
 * null — так не собрать: полуприцеп только к тягачу, прицеп — к грузовику
 * или нуппи, к фургону — ничего.
 */
export function comboKind(vehicleClass: ComboVehicle['vehicleClass'], trailer: { kind: string; bodyType?: string | null } | null): ComboKind | null {
  if (vehicleClass === 'VAN') return trailer ? null : 'VAN';
  if (vehicleClass === 'TRACTOR') {
    if (!trailer) return 'TRACTOR_SOLO';
    if (trailer.kind !== 'SEMI') return null;
    return trailer.bodyType === 'TIPPER' ? 'PUOLIKAS' : 'SEMI';
  }
  if (trailer?.kind === 'SEMI') return null;
  /*
   * Кассета — только самосвальная (пользователь 28.10.2026): нуппи стягивает
   * на себя кузов с прицепа, выгружает и возвращает. Нуппи с любым другим
   * прицепом (трал, тент…) — TPV, täysperävaunuyhdistelmä, как у грузовика.
   */
  if (vehicleClass === 'TIPPER') {
    if (!trailer) return 'NUPPI';
    return trailer.bodyType === 'TIPPER' || trailer.bodyType === 'CASSETTE' ? 'KASETTI' : 'TRUCK_TRAILER';
  }
  return trailer ? 'TRUCK_TRAILER' : 'TRUCK';
}

const sumOrNull = (values: (number | null | undefined)[]): number | null => {
  const known = values.filter((v): v is number => typeof v === 'number' && v > 0);
  return known.length ? Math.round(known.reduce((a, b) => a + b, 0) * 10) / 10 : null;
};

/** Что везёт сцепка: закон по стране (SKAL для FI), груз, метры, объём, кузова, загрузка. */
export function comboSummary(country: MassCountry, vehicle: ComboVehicle, trailer: ComboTrailer | null): ComboSummary | null {
  const kind = comboKind(vehicle.vehicleClass, trailer);
  if (!kind) return null;

  const motor: MotorUnit = {
    kind: vehicle.vehicleClass === 'TRACTOR' ? 'TRACTOR' : 'TRUCK',
    axles: vehicle.axles,
    grossMaxKg: vehicle.grossMaxKg,
    tareKg: vehicle.tareKg,
    couplingM: vehicle.couplingM,
  };
  const units: TrailerUnit[] = trailer
    ? [{ kind: trailer.kind, axles: trailer.axles, twinWheels: trailer.twinWheels, grossMaxKg: trailer.grossMaxKg, tareKg: trailer.tareKg, couplingM: trailer.couplingM }]
    : [];
  const mass = combinationMass(country, motor, units);

  /* Заявленный груз кузовов: у тягача своего кузова нет — считается только полуприцеп. */
  const declared =
    kind === 'TRACTOR_SOLO'
      ? null
      : vehicle.vehicleClass === 'TRACTOR'
        ? (trailer?.payloadKg ?? null)
        : trailer
          ? vehicle.payloadKg && trailer.payloadKg
            ? vehicle.payloadKg + trailer.payloadKg
            : null
          : (vehicle.payloadKg ?? null);
  const candidates = [kind === 'TRACTOR_SOLO' ? null : mass.payloadKg, declared].filter((v): v is number => v !== null && v > 0);

  const bodies = [vehicle.vehicleClass === 'TRACTOR' ? null : vehicle.bodyType, trailer?.bodyType].filter((b): b is string => Boolean(b));
  const loading = [...new Set([...(vehicle.loading ?? []), ...(trailer?.loading ?? [])])];

  return {
    kind,
    axles: mass.totalAxles,
    legalKg: mass.legalKg,
    basis: mass.basis,
    payloadKg: candidates.length ? Math.min(...candidates) : null,
    ldm: kind === 'TRACTOR_SOLO' ? null : sumOrNull([vehicle.vehicleClass === 'TRACTOR' ? null : vehicle.ldm, trailer?.ldm]),
    volumeM3: kind === 'TRACTOR_SOLO' ? null : sumOrNull([vehicle.vehicleClass === 'TRACTOR' ? null : vehicle.volumeM3, trailer?.volumeM3]),
    bodies: [...new Set(bodies)],
    loading,
    semiFeatures: [...(trailer?.semiFeatures ?? [])],
  };
}
