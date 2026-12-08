/**
 * Пакеты стран: всё, что на платформе зависит от страны компании или
 * точки маршрута, — в одном месте.
 *
 * До пакетов Финляндия была зашита по коду: Y-tunnus в заявке, PRH как
 * единственный реестр, адреса только по FI/SE/NO/DK, часовой пояс точки —
 * только для пяти стран. Компания из Эстонии или Польши не могла даже
 * подать заявку. Теперь страна — это запись здесь; добавить страну —
 * дописать запись, а не искать по коду все места, где стоит 'FI'.
 *
 * Модуль без импортов из приложения: его читают и сервер, и клиент
 * (форма заявки), и тесты (country.test.mjs).
 *
 * Чего здесь нет и что остаётся решением, а не настройкой: на каких языках
 * открыт кабинет (src/lib/i18n/config.ts), по какому праву заключён договор
 * (оператор финский — финское право для всех стран), в какой валюте
 * считаются деньги (платформа считает в евро; местная валюта страны пока
 * только справочно).
 */

export type CountryCode =
  | 'FI' | 'SE' | 'NO' | 'DK' | 'EE' | 'LV' | 'LT' | 'PL' | 'DE' | 'RO' | 'BE' | 'NL' | 'AT' | 'LU' | 'CZ' | 'MK'
  /* 13 стран ЕС (04.12.2026): исследования docs/countries/{fr,es,it,pt,ie,gr,cy,mt,bg,hr,si,sk,hu}.md, раздел 12. */
  | 'FR' | 'ES' | 'IT' | 'PT' | 'IE' | 'GR' | 'CY' | 'MT' | 'BG' | 'HR' | 'SI' | 'SK' | 'HU';

export type RegistryKind =
  /** Финский PRH/YTJ: открытые данные, название, ALV, ennakkoperintä. */
  | 'PRH'
  /** VIES — общий реестр плательщиков НДС ЕС: действует ли номер, название и адрес (не во всех странах). */
  | 'VIES'
  /** Норвежский Enhetsregisteret (Brønnøysund): открытый API — название, MVA, банкротство, ликвидация. */
  | 'BRREG'
  /** Автоматической проверки нет — оператор смотрит реестр страны сам. */
  | 'MANUAL';

export type CountryPack = {
  code: CountryCode;
  /** Член ЕС: внутри ЕС услуги B2B без НДС по reverse charge, номер проверяется в VIES. */
  eu: boolean;
  /** Часовой пояс точек маршрута в этой стране (простой, опоздания, «сегодня» у точки). */
  timeZone: string;
  /** Местная валюта — справочно: деньги на платформе в евро. */
  currency: 'EUR' | 'SEK' | 'NOK' | 'DKK' | 'PLN' | 'RON' | 'CZK' | 'MKD' | 'HUF';
  /** Обычная ставка НДС страны, базисные пункты — справочно, для подсказок и отчётов. */
  vatStandardBps: number;
  /** Номер компании, по которому она уникальна на платформе. */
  businessId: {
    /** Как номер называется в стране — показывается рядом с полем. */
    label: string;
    example: string;
    /** Проверка формата и контрольной цифры по нормализованному виду. */
    isValid: (normalized: string) => boolean;
    /** Убрать пробелы, привести к виду, в котором номер хранится. */
    normalize: (raw: string) => string;
  };
  /** Номер плательщика НДС из номера компании, если он из него следует; иначе его спрашивают отдельно. */
  vatFromBusinessId: ((normalized: string) => string) | null;
  /**
   * Проверка формата и контрольной цифры введённого номера НДС (вид «XX…»
   * без пробелов), где номер спрашивается отдельно и алгоритм известен.
   * Нет — проверяется только общий вид, остальное скажет VIES.
   */
  vatIsValid?: (vat: string) => boolean;
  /**
   * Компания сама отвечает, плательщик ли она НДС (Румыния: не всякая
   * фирма зарегистрирована). Неплательщику номер не выводится и не требуется.
   */
  vatPayerChoice?: boolean;
  registry: RegistryKind;
  /** Ссылка на карточку компании в реестре страны для оператора. */
  registryUrl: ((normalized: string) => string) | null;
  /** Телефонный код по умолчанию для водителя и контакта. */
  phonePrefix: string;
  /** Индекс в адресе: по нему из строки адреса отделяется город. */
  postcode: RegExp;
  /** Компании из этой страны могут подать заявку (адреса ищутся шире — ADDRESS_COUNTRIES). */
  enabled: boolean;
  /** Страна названа на витрине как зона работы (лендинг, разметка). С 21.10.2026 — все страны пакетов: интерфейс есть на их языках. */
  marketed: boolean;
  /** Язык приложения водителя по умолчанию для перевозчика из этой страны (код из DRIVER_LOCALES, заглавными). */
  driverLanguage: string;
  /**
   * Примеры в подсказках форм: номер машины, город, адрес, место, имя.
   * Польский диспетчер видел «HKO-441», «Helsinki» и «Antti Nieminen» —
   * пример должен выглядеть как то, что он сам впишет (прогон 21.10.2026).
   */
  sample: { plate: string; city: string; address: string; place: string; person: string; email: string; company: string };
};

const digits = (s: string) => s.replace(/\D/g, '');

/** Сумма произведений цифр на веса. */
const weighted = (s: string, weights: number[]) => weights.reduce((sum, w, i) => sum + w * Number(s[i]), 0);

/* --- Проверки номеров. Каждая — по официальному алгоритму контрольной цифры. --- */

/** Y-tunnus: 7 цифр, дефис, контрольная (веса 7,9,10,5,8,4,2; остаток 1 недопустим). */
function validFiBusinessId(s: string): boolean {
  if (!/^\d{7}-\d$/.test(s)) return false;
  const r = weighted(s, [7, 9, 10, 5, 8, 4, 2]) % 11;
  if (r === 1) return false;
  return (r === 0 ? 0 : 11 - r) === Number(s[8]);
}

/** Luhn — шведский organisationsnummer. */
function luhn(s: string): boolean {
  let sum = 0;
  for (let i = 0; i < s.length; i++) {
    let d = Number(s[s.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/** Норвежский organisasjonsnummer: 9 цифр, mod 11 с весами 3,2,7,6,5,4,3,2. */
function validNoOrgnr(s: string): boolean {
  if (!/^\d{9}$/.test(s)) return false;
  const r = 11 - (weighted(s, [3, 2, 7, 6, 5, 4, 3, 2]) % 11);
  const check = r === 11 ? 0 : r;
  return check !== 10 && check === Number(s[8]);
}

/** Датский CVR: 8 цифр, сумма с весами 2,7,6,5,4,3,2,1 делится на 11. */
function validDkCvr(s: string): boolean {
  return /^\d{8}$/.test(s) && weighted(s, [2, 7, 6, 5, 4, 3, 2, 1]) % 11 === 0;
}

/** Эстонский registrikood: 8 цифр, контрольная по двум рядам весов (1..7, затем 3..9). */
function validEeRegistrikood(s: string): boolean {
  if (!/^[1789]\d{7}$/.test(s)) return false;
  let r = weighted(s, [1, 2, 3, 4, 5, 6, 7]) % 11;
  if (r === 10) {
    r = weighted(s, [3, 4, 5, 6, 7, 8, 9]) % 11;
    if (r === 10) r = 0;
  }
  return r === Number(s[7]);
}

/** Польский NIP: 10 цифр, веса 6,5,7,2,3,4,5,6,7, остаток по 11 — последняя цифра. */
function validPlNip(s: string): boolean {
  if (!/^\d{10}$/.test(s)) return false;
  const r = weighted(s, [6, 5, 7, 2, 3, 4, 5, 6, 7]) % 11;
  return r !== 10 && r === Number(s[9]);
}

/** ISO 7064 MOD 11,10: последняя цифра — контрольная к остальным (немецкий USt-IdNr, хорватский OIB). */
function iso7064Mod1110(s: string): boolean {
  let p = 10;
  for (let i = 0; i < s.length - 1; i++) {
    let sum = (Number(s[i]) + p) % 10;
    if (sum === 0) sum = 10;
    p = (2 * sum) % 11;
  }
  return (11 - p) % 10 === Number(s[s.length - 1]);
}

/** Немецкий USt-IdNr (цифровая часть): 9 цифр, ISO 7064 MOD 11,10. */
function validDeUstId(s: string): boolean {
  return /^\d{9}$/.test(s) && s[0] !== '0' && iso7064Mod1110(s);
}

/**
 * Румынский CUI (cod de identificare fiscală): 2–10 цифр, последняя —
 * контрольная. Без неё номер дополняется нулями слева до 9 цифр, сумма
 * произведений на ключ 7,5,3,2,1,7,5,3,2 умножается на 10, остаток по 11
 * (10 → 0) и есть контрольная цифра. Сверено на действующих компаниях
 * (eMAG 14399840, Petrom 1590082, Dacia 160796).
 */
function validRoCui(s: string): boolean {
  if (!/^\d{2,10}$/.test(s)) return false;
  const body = s.slice(0, -1).padStart(9, '0');
  let r = (weighted(body, [7, 5, 3, 2, 1, 7, 5, 3, 2]) * 10) % 11;
  if (r === 10) r = 0;
  return r === Number(s[s.length - 1]);
}

/**
 * Бельгийский номер предприятия (ondernemingsnummer / numéro d'entreprise,
 * KBO/BCE): 10 цифр, первая 0 или 1; последние две — 97 минус остаток от
 * деления первых восьми на 97. Сверено на Proximus 0202.239.951 и
 * AB InBev 0417.497.106 (docs/countries/be.md). Номер с первой цифрой 2 —
 * единица учреждения (филиал), не компания: не проходит.
 */
function validBeEnterprise(s: string): boolean {
  if (!/^[01]\d{9}$/.test(s)) return false;
  return 97 - (Number(s.slice(0, 8)) % 97) === Number(s.slice(8));
}

/**
 * Нидерландский btw-id: NL + 9 цифр + B + 2 цифры. Верен, если 9 цифр
 * проходят elfproef (номера юрлиц на основе RSIN) или весь номер проходит
 * ISO 7064 MOD 97-10 (новые номера eenmanszaak с 2020 года). Алгоритм
 * Belastingdienst не публикует — взят из python-stdnum и сверен на живых
 * номерах (docs/countries/nl.md); последнее слово — за VIES.
 */
export function validNlVat(vat: string): boolean {
  const m = /^NL(\d{9})B(\d{2})$/.exec(vat);
  if (!m) return false;
  const d = m[1];
  const elf = (weighted(d, [9, 8, 7, 6, 5, 4, 3, 2]) - Number(d[8])) % 11 === 0 && d !== '000000000';
  if (elf) return true;
  const numeric = vat.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  /* Остаток по 97 по цифрам — число длиннее 2^53, BigInt недоступен при цели сборки ниже ES2020. */
  let r = 0;
  for (const ch of numeric) r = (r * 10 + Number(ch)) % 97;
  return r === 1;
}

/**
 * Австрийская UID-Nummer (цифровая часть с «U»): U + 7 цифр + контрольная.
 * Контрольная = (6 − сумма Луна семи цифр) mod 10 — алгоритм python-stdnum
 * at/uid.py. Сверено 26.11.2026: U43143200 (ASFINAG) проходит и действителен
 * в VIES (docs/market/at-lu-legislation-2026-11.md).
 */
export function validAtUid(s: string): boolean {
  const m = /^U(\d{8})$/.exec(s);
  if (!m) return false;
  const d = m[1];
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    let x = Number(d[6 - i]);
    if (i % 2 === 1) {
      x *= 2;
      if (x > 9) x -= 9;
    }
    sum += x;
  }
  return (((6 - (sum % 10)) % 10) + 10) % 10 === Number(d[7]);
}

/**
 * Люксембургский n° TVA: LU + 8 цифр; последние две — остаток первых шести
 * по 89 (python-stdnum lu/tva.py). Сверено 26.11.2026 на LU15027442 (VIES
 * valid) и LU15550623 (Cargolux, transports.public.lu).
 */
export function validLuVat(vat: string): boolean {
  const m = /^LU(\d{8})$/.exec(vat);
  if (!m) return false;
  return String(Number(m[1].slice(0, 6)) % 89).padStart(2, '0') === m[1].slice(6);
}

/**
 * Чешское IČO (identifikační číslo osoby): 8 цифр; контрольная — веса
 * 8…2 на первые семь, (11 − сумма mod 11) mod 10. Старые семизначные
 * номера дополняются нулём слева (ARES показывает их восьмизначными).
 * Сверено: ČEZ 45274649, Škoda Auto 00177041 (docs/countries/cz.md).
 */
export function validCzIco(s: string): boolean {
  if (!/^\d{8}$/.test(s)) return false;
  return (11 - (weighted(s, [8, 7, 6, 5, 4, 3, 2]) % 11)) % 10 === Number(s[7]);
}

/**
 * Македонский ЕМБС (Единствен матичен број на субјектот): 7 цифр;
 * контрольная — веса 7…2 на первые шесть, (11 − сумма mod 11) mod 11 mod 10.
 * Официального описания ЦРМ нет — формула сверена на номерах Макпетрол
 * 4057643, Алкалоид 4053575, 6795722, 7244991, 6524710 (docs/countries/mk.md).
 */
export function validMkEmbs(s: string): boolean {
  if (!/^\d{7}$/.test(s)) return false;
  return ((11 - (weighted(s, [7, 6, 5, 4, 3, 2]) % 11)) % 11) % 10 === Number(s[6]);
}

/**
 * Чешское DIČ: CZ + IČO у юрлиц (8 цифр, контрольная IČO); у
 * предпринимателя-физлица (OSVČ) — CZ + rodné číslo: 10 цифр, делящихся
 * на 11 (или остаток 10 и последняя 0 — номера до 1985 г.), либо 9 цифр
 * (родившиеся до 1954 г. и особые номера, начинающиеся с 6). Последнее
 * слово — за VIES.
 */
export function validCzVat(vat: string): boolean {
  const m = /^CZ(\d{8,10})$/.exec(vat);
  if (!m) return false;
  const d = m[1];
  if (d.length === 8) return validCzIco(d);
  if (d.length === 9) return true;
  /* Остаток по 11 по цифрам: десятизначное число укладывается в double без потерь. */
  const n = Number(d);
  return n % 11 === 0 || (Number(d.slice(0, 9)) % 11 === 10 && d[9] === '0');
}

/*
 * --- 13 стран ЕС (04.12.2026). Алгоритмы — из исследований
 * docs/countries/*.md, раздел 12. Где официального описания нет, формула
 * сверена на действующих номерах (VIES valid) — так и помечено. ---
 */

/**
 * Французский SIREN: 9 цифр, Луна. Сверено: EDF 552081317 (VIES valid
 * как FR03552081317). Из SIRET (14 цифр) берутся первые 9.
 */
export function validFrSiren(s: string): boolean {
  return /^\d{9}$/.test(s) && s !== '000000000' && luhn(s);
}

/** Ключ французского n° TVA: (12 + 3 × (SIREN mod 97)) mod 97, две цифры. */
function frVatKey(siren: string): string {
  return String((12 + 3 * (Number(siren) % 97)) % 97).padStart(2, '0');
}

/**
 * Французский n° TVA: FR + ключ (2 знака) + SIREN. Цифровой ключ
 * проверяется формулой; буквенные ключи бывают у части номеров — их
 * формат и алгоритм не подтверждены (04.12.2026), решает VIES.
 */
export function validFrVat(vat: string): boolean {
  const m = /^FR([0-9A-HJ-NP-Z]{2})(\d{9})$/.exec(vat);
  if (!m || !validFrSiren(m[2])) return false;
  return /^\d{2}$/.test(m[1]) ? m[1] === frVatKey(m[2]) : true;
}

const ES_DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';

/**
 * Испанский NIF. Юрлицо (бывш. CIF): буква формы + 7 цифр + контрольный
 * знак; цифры 1, 3, 5, 7 удваиваются (сумма цифр произведения), 2, 4, 6 —
 * как есть, c = (10 − сумма mod 10) mod 10; у N, P, Q, R, S, W контроль —
 * буква «JABCDEFGHI»[c], у A, B, E, H — цифра c, у прочих — любая из двух.
 * Официального текста формулы нет — сверено на Telefónica A28015865 и
 * Mercadona A46103834 (VIES valid). Автономы: DNI (8 цифр + буква mod 23)
 * и NIE (X/Y/Z = 0/1/2 + 7 цифр + буква) — не подтверждено (04.12.2026).
 */
export function validEsNif(s: string): boolean {
  if (/^\d{8}[A-Z]$/.test(s)) return ES_DNI_LETTERS[Number(s.slice(0, 8)) % 23] === s[8];
  if (/^[XYZ]\d{7}[A-Z]$/.test(s)) return ES_DNI_LETTERS[Number(`${'XYZ'.indexOf(s[0])}${s.slice(1, 8)}`) % 23] === s[8];
  const m = /^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/.exec(s);
  if (!m) return false;
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const n = Number(m[2][i]);
    sum += i % 2 === 0 ? Math.floor((2 * n) / 10) + ((2 * n) % 10) : n;
  }
  const c = (10 - (sum % 10)) % 10;
  const letter = 'JABCDEFGHI'[c];
  if ('NPQRSW'.includes(m[1])) return m[3] === letter;
  if ('ABEH'.includes(m[1])) return m[3] === String(c);
  return m[3] === String(c) || m[3] === letter;
}

/** Итальянская Partita IVA: 11 цифр, Луна. Сверено: 00905811006, 07516911000 (VIES valid). */
export function validItPiva(s: string): boolean {
  return /^\d{11}$/.test(s) && s !== '00000000000' && luhn(s);
}

/**
 * Португальский NIPC/NIF: 9 цифр, веса 9…2, остаток по 11 меньше 2 → 0,
 * иначе 11 − остаток. Сверено: EDP 500697256, Jerónimo Martins 500100144,
 * Galp 504499777 (VIES valid); допустимые первые цифры (не 0 и не 4) — не
 * подтверждено (04.12.2026).
 */
export function validPtNif(s: string): boolean {
  if (!/^[1-35-9]\d{8}$/.test(s)) return false;
  const r = weighted(s, [9, 8, 7, 6, 5, 4, 3, 2]) % 11;
  return (r < 2 ? 0 : 11 - r) === Number(s[8]);
}

/**
 * Ирландский VAT: IE + 7 цифр + контрольная буква (+ вторая буква у
 * номеров с 2013 г.). Веса 8…2 на цифры, плюс 9 × вторая буква (A=1…I=9,
 * W или нет — 0); остаток по 23: 0 → W, 1…22 → A…V. Сверено: IE6388047V,
 * IE3668997OH (VIES valid). Старый вид (буква, «+» или «*» на 2-й позиции)
 * проверяется только по виду — не подтверждено (04.12.2026).
 */
export function validIeVat(vat: string): boolean {
  const m = /^IE(\d{7})([A-W])([A-IW]?)$/.exec(vat);
  if (!m) return /^IE\d[A-Z+*]\d{5}[A-W]$/.test(vat);
  const second = m[3] && m[3] !== 'W' ? m[3].charCodeAt(0) - 64 : 0;
  const r = (weighted(m[1], [8, 7, 6, 5, 4, 3, 2]) + 9 * second) % 23;
  return (r === 0 ? 'W' : String.fromCharCode(64 + r)) === m[2];
}

/**
 * Греческий ΑΦΜ: 9 цифр; сумма d[i]·2^(8−i) по первым восьми, (mod 11)
 * mod 10 — девятая. Официального описания нет — сверено на ΟΤΕ 094019245,
 * 094014201, 090000045 (VIES valid). В VIES Греция — «EL».
 */
export function validGrAfm(s: string): boolean {
  if (!/^\d{9}$/.test(s) || s === '000000000') return false;
  return (weighted(s, [256, 128, 64, 32, 16, 8, 4, 2]) % 11) % 10 === Number(s[8]);
}

/* Кипр: замена цифр на 1-й, 3-й, 5-й и 7-й позициях. */
const CY_ODD = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21];

/**
 * Кипрский ΑΦΤ / TIC: 8 цифр + контрольная буква — цифры на 1-й, 3-й, 5-й,
 * 7-й позициях по таблице CY_ODD, прочие как есть, сумма mod 26 → буква.
 * Сверено на CY10000463Y (VIES valid). Первая цифра 0, 1, 3, 4, 5, 9 и
 * запрет начала «12» — не подтверждено (04.12.2026).
 */
export function validCyTic(s: string): boolean {
  if (!/^[013459]\d{7}[A-Z]$/.test(s) || s.startsWith('12')) return false;
  let sum = 0;
  for (let i = 0; i < 8; i++) sum += i % 2 === 0 ? CY_ODD[Number(s[i])] : Number(s[i]);
  return String.fromCharCode(65 + (sum % 26)) === s[8];
}

/**
 * Мальтийский VAT: MT + 8 цифр без нуля в начале; веса 3,4,6,7,8,9,10,1,
 * сумма делится на 37 (как в python-stdnum). Сверено на GO p.l.c
 * MT12826209 (VIES valid); официального описания нет (04.12.2026).
 */
export function validMtVat(vat: string): boolean {
  const m = /^MT([1-9]\d{7})$/.exec(vat);
  return !!m && weighted(m[1], [3, 4, 6, 7, 8, 9, 10, 1]) % 37 === 0;
}

/**
 * Болгарский ЕИК (BULSTAT): 9 цифр; остаток по 11 суммы с весами 1…8, при
 * остатке 10 — с весами 3…10 (снова 10 → 0). Сверено: Виваком 831642181,
 * Йеттел 130460283 (второй путь), VIES valid. У 13-значного ЕИК (филиал)
 * проверяется только первая часть — хвост не подтверждён (04.12.2026).
 */
export function validBgEik(s: string): boolean {
  if (!/^\d{9}(\d{4})?$/.test(s)) return false;
  let r = weighted(s, [1, 2, 3, 4, 5, 6, 7, 8]) % 11;
  if (r === 10) {
    r = weighted(s, [3, 4, 5, 6, 7, 8, 9, 10]) % 11;
    if (r === 10) r = 0;
  }
  return r === Number(s[8]);
}

/** Болгарский ДДС номер: BG + ЕИК (9 цифр); 10 цифр (ЕГН/ЛНЧ физлица) — только вид, не подтверждено (04.12.2026). */
export function validBgVat(vat: string): boolean {
  const m = /^BG(\d{9,10})$/.exec(vat);
  if (!m) return false;
  return m[1].length === 9 ? validBgEik(m[1]) : true;
}

/** Хорватский OIB: 11 цифр, ISO 7064 MOD 11,10. Сверено: Hrvatski Telekom 81793146560 (VIES valid). */
export function validHrOib(s: string): boolean {
  return /^\d{11}$/.test(s) && iso7064Mod1110(s);
}

/**
 * Словенская davčna številka: 8 цифр, первая не 0; веса 8…2 на семь,
 * контрольная 11 − остаток по 11 (10 → 0; остаток 0 — номер недопустим).
 * Сверено: 80267432, 82646716 (VIES valid).
 */
export function validSiTax(s: string): boolean {
  if (!/^[1-9]\d{7}$/.test(s)) return false;
  const c = 11 - (weighted(s, [8, 7, 6, 5, 4, 3, 2]) % 11);
  return c !== 11 && (c === 10 ? 0 : c) === Number(s[7]);
}

/** Словацкое IČO: тот же вид и та же контрольная, что у чешского. Сверено: Slovak Telekom 35763469. */
export function validSkIco(s: string): boolean {
  return validCzIco(s);
}

/**
 * Словацкий IČ DPH: SK + 10 цифр, всё число делится на 11. Официальной
 * формулы нет — сверено на SK2020273893 (Slovak Telekom) и SK2020372541
 * (Prima banka), VIES valid; не подтверждено (04.12.2026).
 */
export function validSkVat(vat: string): boolean {
  const m = /^SK([1-9]\d{9})$/.exec(vat);
  /* Десятизначное число укладывается в double без потерь. */
  return !!m && Number(m[1]) % 11 === 0;
}

/**
 * Венгерский törzsszám — первые 8 цифр adószám: веса 9,7,3,1,9,7,3,
 * контрольная (10 − сумма mod 10) mod 10. Сверено: Magyar Telekom
 * 10773381 (VIES valid), MOL 10625790.
 */
export function validHuTorzsszam(s: string): boolean {
  if (!/^\d{8}$/.test(s)) return false;
  return (10 - (weighted(s, [9, 7, 3, 1, 9, 7, 3]) % 10)) % 10 === Number(s[7]);
}

/**
 * Венгерский adószám: törzsszám-код НДС-округ, «10773381-2-44». Код НДС
 * 1–5 и округ из двух цифр — по памяти, не подтверждено (04.12.2026).
 */
export function validHuAdoszam(s: string): boolean {
  const m = /^(\d{8})-[1-5]-\d{2}$/.exec(s);
  return !!m && validHuTorzsszam(m[1]);
}

/** Венгерский közösségi adószám: HU + törzsszám. */
export function validHuVat(vat: string): boolean {
  const m = /^HU(\d{8})$/.exec(vat);
  return !!m && validHuTorzsszam(m[1]);
}

export const COUNTRY_PACKS: Record<CountryCode, CountryPack> = {
  FI: {
    code: 'FI',
    eu: true,
    timeZone: 'Europe/Helsinki',
    currency: 'EUR',
    vatStandardBps: 2550,
    businessId: {
      label: 'Y-tunnus',
      example: '1234567-8',
      isValid: validFiBusinessId,
      normalize: (raw) => {
        const d = digits(raw);
        return d.length === 8 ? `${d.slice(0, 7)}-${d[7]}` : raw.trim();
      },
    },
    vatFromBusinessId: (id) => `FI${digits(id)}`,
    registry: 'PRH',
    registryUrl: (id) => `https://tietopalvelu.ytj.fi/yritys/${encodeURIComponent(id)}`,
    phonePrefix: '+358',
    postcode: /\b\d{5}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'FI',
    sample: { plate: 'HKO-441', city: 'Helsinki', address: 'Satamakatu 1, 10900 Hanko', place: 'Hanko Port, Terminal 2', person: 'Antti Nieminen', email: 'antti@esimerkki.fi', company: 'Nieminen Kuljetus Oy' },
  },
  SE: {
    code: 'SE',
    eu: true,
    timeZone: 'Europe/Stockholm',
    currency: 'SEK',
    vatStandardBps: 2500,
    businessId: {
      label: 'Organisationsnummer',
      example: '556677-8899',
      isValid: (s) => /^\d{6}-\d{4}$/.test(s) && luhn(digits(s)),
      normalize: (raw) => {
        const d = digits(raw);
        return d.length === 10 ? `${d.slice(0, 6)}-${d.slice(6)}` : raw.trim();
      },
    },
    vatFromBusinessId: (id) => `SE${digits(id)}01`,
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+46',
    postcode: /\b\d{3}\s?\d{2}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'SV',
    sample: { plate: 'ABC 123', city: 'Göteborg', address: 'Skandiahamnen, 418 34 Göteborg', place: 'Göteborgs hamn, Skandiaterminalen', person: 'Erik Lindqvist', email: 'erik@exempel.se', company: 'Andersson Åkeri AB' },
  },
  NO: {
    code: 'NO',
    eu: false,
    timeZone: 'Europe/Oslo',
    currency: 'NOK',
    vatStandardBps: 2500,
    businessId: {
      label: 'Organisasjonsnummer',
      example: '923609016',
      isValid: validNoOrgnr,
      normalize: (raw) => digits(raw),
    },
    /* Норвегия не в ЕС: в VIES её нет — сверка по открытому Enhetsregisteret. */
    vatFromBusinessId: null,
    /* MVA-nummer: NO + organisasjonsnummer (9 цифр, контрольная) + MVA. Необязателен (вне ЕС, решение владельца 08.12.2026). */
    vatIsValid: (vat) => /^NO\d{9}MVA$/.test(vat) && validNoOrgnr(vat.slice(2, 11)),
    registry: 'BRREG',
    registryUrl: (id) => `https://virksomhet.brreg.no/oppslag/enheter/${encodeURIComponent(id)}`,
    phonePrefix: '+47',
    postcode: /\b\d{4}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'NO',
    sample: { plate: 'EL 12345', city: 'Oslo', address: 'Sydhavna, 0194 Oslo', place: 'Oslo havn, Sydhavna', person: 'Ola Nordmann', email: 'ola@eksempel.no', company: 'Hansen Transport AS' },
  },
  DK: {
    code: 'DK',
    eu: true,
    timeZone: 'Europe/Copenhagen',
    currency: 'DKK',
    vatStandardBps: 2500,
    businessId: {
      label: 'CVR-nummer',
      example: '25313763',
      isValid: validDkCvr,
      normalize: (raw) => digits(raw),
    },
    vatFromBusinessId: (id) => `DK${id}`,
    registry: 'VIES',
    registryUrl: (id) => `https://datacvr.virk.dk/enhed/virksomhed/${encodeURIComponent(id)}`,
    phonePrefix: '+45',
    postcode: /\b\d{4}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'DA',
    sample: { plate: 'AB 12 345', city: 'Aarhus', address: 'Hveensvej 1, 8000 Aarhus', place: 'Aarhus Havn, Containerterminal', person: 'Lars Jensen', email: 'lars@eksempel.dk', company: 'Jensen Vognmandsforretning ApS' },
  },
  EE: {
    code: 'EE',
    eu: true,
    timeZone: 'Europe/Tallinn',
    currency: 'EUR',
    vatStandardBps: 2400,
    businessId: {
      label: 'Registrikood',
      example: '10137319',
      isValid: validEeRegistrikood,
      normalize: (raw) => digits(raw),
    },
    /* Номер плательщика НДС (KMKR) в Эстонии свой, из registrikood не выводится. */
    vatFromBusinessId: null,
    registry: 'VIES',
    registryUrl: (id) => `https://ariregister.rik.ee/est/company/${encodeURIComponent(id)}`,
    phonePrefix: '+372',
    postcode: /\b\d{5}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'ET',
    sample: { plate: '123 ABC', city: 'Tallinn', address: 'Lootsi 13, 10151 Tallinn', place: 'Tallinna Vanasadam, D-terminal', person: 'Jaan Tamm', email: 'jaan@naide.ee', company: 'Tamm Transport OÜ' },
  },
  LV: {
    code: 'LV',
    eu: true,
    timeZone: 'Europe/Riga',
    currency: 'EUR',
    vatStandardBps: 2100,
    businessId: {
      label: 'Reģistrācijas numurs',
      example: '40003032949',
      /* Контрольная цифра у латвийского номера есть не у всех старых номеров — проверяется длина. */
      isValid: (s) => /^[45]\d{10}$/.test(s),
      normalize: (raw) => digits(raw),
    },
    vatFromBusinessId: (id) => `LV${id}`,
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+371',
    postcode: /\bLV-?\d{4}\b/i,
    enabled: true,
    marketed: true,
    driverLanguage: 'LV',
    sample: { plate: 'AB-1234', city: 'Rīga', address: 'Eksporta iela 3A, LV-1010 Rīga', place: 'Rīgas prāmju terminālis', person: 'Jānis Bērziņš', email: 'janis@piemers.lv', company: 'Bērziņš Transports SIA' },
  },
  LT: {
    code: 'LT',
    eu: true,
    timeZone: 'Europe/Vilnius',
    currency: 'EUR',
    vatStandardBps: 2100,
    businessId: {
      label: 'Įmonės kodas',
      example: '110053842',
      isValid: (s) => /^\d{9}$/.test(s),
      normalize: (raw) => digits(raw),
    },
    /* Литовский PVM kodas свой (9 или 12 цифр), из кода предприятия не выводится. */
    vatFromBusinessId: null,
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+370',
    postcode: /\bLT-?\d{5}\b/i,
    enabled: true,
    marketed: true,
    driverLanguage: 'LT',
    sample: { plate: 'ABC 123', city: 'Klaipėda', address: 'Perkėlos g. 10, 93264 Klaipėda', place: 'Klaipėda, Centrinis terminalas', person: 'Jonas Kazlauskas', email: 'jonas@pavyzdys.lt', company: 'UAB Kazlausko transportas' },
  },
  PL: {
    code: 'PL',
    eu: true,
    timeZone: 'Europe/Warsaw',
    currency: 'PLN',
    vatStandardBps: 2300,
    businessId: {
      label: 'NIP',
      example: '5260250995',
      isValid: validPlNip,
      normalize: (raw) => digits(raw),
    },
    vatFromBusinessId: (id) => `PL${id}`,
    registry: 'VIES',
    registryUrl: (id) => `https://wl-api.mf.gov.pl/api/search/nip/${encodeURIComponent(id)}`,
    phonePrefix: '+48',
    postcode: /\b\d{2}-\d{3}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'PL',
    sample: { plate: 'GD 12345', city: 'Gdynia', address: 'ul. Kwiatkowskiego 60, 81-127 Gdynia', place: 'Gdynia, Terminal Promowy', person: 'Jan Kowalski', email: 'jan@przyklad.pl', company: 'Kowalski Transport Sp. z o.o.' },
  },
  DE: {
    code: 'DE',
    eu: true,
    timeZone: 'Europe/Berlin',
    currency: 'EUR',
    vatStandardBps: 1900,
    businessId: {
      /*
       * Единого номера компании в Германии нет: номер торгового реестра
       * (HRB) уникален только внутри суда. Транспортная компания,
       * работающая с другими странами ЕС, всегда имеет USt-IdNr — по нему
       * и различаем.
       */
      label: 'USt-IdNr.',
      example: '136695976',
      isValid: validDeUstId,
      normalize: (raw) => digits(raw.replace(/^\s*DE/i, '')),
    },
    vatFromBusinessId: (id) => `DE${id}`,
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+49',
    postcode: /\b\d{5}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'DE',
    sample: { plate: 'HH-AB 1234', city: 'Hamburg', address: 'Waltershofer Damm, 21129 Hamburg', place: 'Hamburg, Burchardkai', person: 'Max Mustermann', email: 'max@beispiel.de', company: 'Müller Spedition GmbH' },
  },
  /*
   * Румыния (16.11.2026): первый клиент оттуда попросил регистрацию.
   * Заявки и адреса — да; на витрине как зона работы пока не названа
   * (marketed: false). Кабинет и приложение водителя — на румынском
   * (словарь ro: src/lib/i18n/config.ts, DRIVER_LOCALES в driverLocale.ts).
   */
  RO: {
    code: 'RO',
    eu: true,
    timeZone: 'Europe/Bucharest',
    currency: 'RON',
    vatStandardBps: 2100,
    businessId: {
      /* CUI — он же cod fiscal; у плательщика НДС в VIES тот же номер с приставкой RO. */
      label: 'CUI (cod fiscal)',
      example: '14399840',
      isValid: validRoCui,
      normalize: (raw) => digits(raw.replace(/^\s*RO/i, '')),
    },
    /*
     * Не всякая румынская фирма — плательщик НДС: заявка и реквизиты
     * спрашивают «плательщик НДС?» (vatPayerChoice, 08.12.2026). Неплательщику
     * номер RO+CUI не строится, и оператор проверяет его в ONRC сам.
     */
    vatFromBusinessId: (id) => `RO${id}`,
    vatPayerChoice: true,
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+40',
    postcode: /\b\d{6}\b/,
    enabled: true,
    marketed: false,
    driverLanguage: 'RO',
    sample: { plate: 'B 123 ABC', city: 'Constanța', address: 'Incinta Port, 900900 Constanța', place: 'Port Constanța, Terminal Sud', person: 'Andrei Popescu', email: 'andrei@exemplu.ro', company: 'Popescu Transport SRL' },
  },
  /*
   * Бельгия и Нидерланды (25.11.2026): решение владельца — включить и
   * назвать на витрине сразу, вместе с интерфейсом на нидерландском и
   * французском. Исследование — docs/countries/be.md и nl.md. Массы,
   * шаблоны оплаты, документы на грунт, Peppol — отдельной задачей.
   */
  BE: {
    code: 'BE',
    eu: true,
    timeZone: 'Europe/Brussels',
    currency: 'EUR',
    vatStandardBps: 2100,
    businessId: {
      label: 'Ondernemingsnummer / n° d’entreprise',
      example: '0417.497.106',
      isValid: validBeEnterprise,
      /* Приставка BE, точки и пробелы убираются; старые номера из 9 цифр писали без ведущего 0. */
      normalize: (raw) => {
        const d = digits(raw.replace(/^\s*BE/i, ''));
        return d.length === 9 ? `0${d}` : d;
      },
    },
    /* Номер НДС — тот же номер предприятия с приставкой BE; VIES отдаёт название и адрес. */
    vatFromBusinessId: (id) => `BE${id}`,
    registry: 'VIES',
    registryUrl: (id) => `https://kbopub.economie.fgov.be/kbopub/toonondernemingps.html?ondernemingsnummer=${encodeURIComponent(id)}`,
    phonePrefix: '+32',
    /* 1000–9999; за индексом — название города (номер дома из четырёх цифр не годится). */
    postcode: /\b[1-9]\d{3}(?=\s+[A-Za-zÀ-ÿ])/,
    enabled: true,
    marketed: true,
    /*
     * Одно значение на страну: нидерландский (Фландрия — большая часть
     * перевозчиков). Валлонский или брюссельский перевозчик выбирает
     * французский водителю в профиле, водитель — сам в приложении.
     */
    driverLanguage: 'NL',
    sample: { plate: '1-ABC-123', city: 'Antwerpen', address: 'Scheldelaan 450, 2040 Antwerpen', place: 'Port of Antwerp-Bruges, Deurganckdok', person: 'Jan Peeters', email: 'jan@voorbeeld.be', company: 'Peeters Transport BV' },
  },
  NL: {
    code: 'NL',
    eu: true,
    timeZone: 'Europe/Amsterdam',
    currency: 'EUR',
    vatStandardBps: 2100,
    businessId: {
      /* KVK-nummer: 8 цифр с ведущими нулями, контрольной цифры нет — проверяется длина. */
      label: 'KVK-nummer',
      example: '24395749',
      isValid: (s) => /^\d{8}$/.test(s),
      normalize: (raw) => digits(raw.replace(/^\s*KVK/i, '')),
    },
    /* btw-id из KVK не выводится — спрашивается в заявке (как у EE и LT). */
    vatFromBusinessId: null,
    vatIsValid: validNlVat,
    registry: 'VIES',
    registryUrl: (id) => `https://www.kvk.nl/zoeken/?source=all&q=${encodeURIComponent(id)}`,
    phonePrefix: '+31',
    postcode: /\b[1-9]\d{3}\s?[A-Z]{2}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'NL',
    sample: { plate: '12-BBB-3', city: 'Rotterdam', address: 'Europaweg 875, 3199 LD Maasvlakte Rotterdam', place: 'Rotterdam, Maasvlakte II', person: 'Jan de Vries', email: 'jan@voorbeeld.nl', company: 'De Vries Transport B.V.' },
  },
  /*
   * Австрия и Люксембург (26.11.2026): решение владельца — включить и назвать
   * на витрине сразу. Исследование — docs/market/at-lu-legislation-2026-11.md.
   */
  AT: {
    code: 'AT',
    eu: true,
    timeZone: 'Europe/Vienna',
    currency: 'EUR',
    vatStandardBps: 2000,
    businessId: {
      /*
       * Решение владельца 26.11.2026: как у Германии — по UID-Nummer.
       * Firmenbuchnummer есть не у каждого Einzelunternehmer и контрольной
       * цифры не имеет; UID есть у всякого перевозчика с рейсами в ЕС.
       */
      label: 'UID-Nummer',
      example: 'ATU43143200',
      isValid: validAtUid,
      normalize: (raw) => raw.replace(/[\s.-]/g, '').toUpperCase().replace(/^AT/, ''),
    },
    vatFromBusinessId: (id) => `AT${id}`,
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+43',
    /* 1010–9992; за индексом — название места (номер дома из четырёх цифр не годится). */
    postcode: /\b[1-9]\d{3}(?=\s+[A-Za-zÄÖÜäöüß])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'DE',
    sample: { plate: 'W-12345X', city: 'Wien', address: 'Seitenhafenstraße 15, 1020 Wien', place: 'Wien, Hafen Freudenau (WienCont)', person: 'Josef Huber', email: 'josef@beispiel.at', company: 'Huber Transporte GmbH' },
  },
  LU: {
    code: 'LU',
    eu: true,
    timeZone: 'Europe/Luxembourg',
    currency: 'EUR',
    vatStandardBps: 1700,
    businessId: {
      /*
       * Решение владельца 26.11.2026: номер RCS (Luxembourg Business
       * Registers) — B у обществ, A у коммерсантов-физлиц, прочие буквы у
       * иных форм; контрольной цифры нет. Номер TVA из него не выводится —
       * спрашивается в заявке, как у NL.
       */
      label: 'N° RCS',
      example: 'B12345',
      isValid: (s) => /^[A-Z]\d{1,7}$/.test(s),
      normalize: (raw) => raw.replace(/^\s*(R\.?\s*C\.?\s*S\.?)?\s*(Luxembourg)?\s*/i, '').replace(/[\s.-]/g, '').toUpperCase(),
    },
    vatFromBusinessId: null,
    vatIsValid: validLuVat,
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+352',
    /* «L-1499 Luxembourg» или «1499 Luxembourg»; за индексом — название места. */
    postcode: /\b(?:L-?)?[1-9]\d{3}(?=\s+[A-Za-zÀ-ÿ])/i,
    enabled: true,
    marketed: true,
    /* Французский: язык Code de la route, CCT и судов; водители — в основном фронтальеры из FR и BE. Немецкий — по выбору. */
    driverLanguage: 'FR',
    sample: { plate: 'AB 1234', city: 'Bettembourg', address: '4, place de l’Europe, L-1499 Luxembourg', place: 'Bettembourg, terminal multimodal CFL', person: 'Marc Weber', email: 'marc@exemple.lu', company: 'Weber Transports S.à r.l.' },
  },
  /*
   * Чехия (03.12.2026): страна и чешский язык платформы вместе.
   * Исследование — docs/countries/cz.md. Номер компании — IČO (ARES,
   * открытый реестр); DIČ спрашивается в заявке: у OSVČ это не IČO, а
   * rodné číslo, и из IČO он не выводится.
   */
  CZ: {
    code: 'CZ',
    eu: true,
    timeZone: 'Europe/Prague',
    currency: 'CZK',
    vatStandardBps: 2100,
    businessId: {
      label: 'IČO',
      example: '45274649',
      isValid: validCzIco,
      /* «IČO: 452 74 649», «IČ 45274649», семизначные старые — с нулём слева. */
      normalize: (raw) => {
        const d = digits(raw.replace(/^\s*I[ČC]O?\s*:?/i, ''));
        return d.length > 0 && d.length < 8 ? d.padStart(8, '0') : d;
      },
    },
    vatFromBusinessId: null,
    vatIsValid: validCzVat,
    registry: 'VIES',
    registryUrl: (id) => `https://ares.gov.cz/ekonomicke-subjekty?ico=${encodeURIComponent(id)}`,
    phonePrefix: '+420',
    /* «110 00 Praha 1», «69002 Břeclav»: индексы 1xx–7xx, за ними — название места. */
    postcode: /[1-7]\d{2}\s?\d{2}(?=\s+[A-Za-zÀ-ž])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'CS',
    sample: { plate: '1AB 2345', city: 'Praha', address: 'Kolbenova 882/5a, 190 00 Praha 9', place: 'Praha, terminál Uhříněves (Metrans)', person: 'Jan Novák', email: 'jan@priklad.cz', company: 'Novák Doprava s.r.o.' },
  },
  /*
   * Северная Македония (04.12.2026): не в ЕС — VIES нет, реестр ЦРМ
   * (crm.com.mk) без открытой ссылки по номеру: оператор проверяет вручную.
   * Номер компании — ЕМБС (7 цифр); налоговый ЕДБ (13 цифр, НДС «MK» + ЕДБ)
   * отдельно не спрашивается. Македонского языка в интерфейсе нет —
   * водителю по умолчанию английский. Исследование — docs/countries/mk.md.
   */
  MK: {
    code: 'MK',
    eu: false,
    timeZone: 'Europe/Skopje',
    currency: 'MKD',
    vatStandardBps: 1800,
    businessId: {
      label: 'EMBS',
      example: '4057643',
      isValid: validMkEmbs,
      /* «ЕМБС: 4057643», «EMBS 4057643»; восьмизначный с нулём слева («07244991») — без нуля. */
      normalize: (raw) => {
        const d = digits(raw.replace(/^\s*(ЕМБС|EMBS)\s*:?/i, ''));
        return d.length === 8 && d[0] === '0' ? d.slice(1) : d.length > 0 && d.length < 7 ? d.padStart(7, '0') : d;
      },
    },
    vatFromBusinessId: null,
    /* ДДВ-номер: MK + ЕДБ (13 цифр). Необязателен (вне ЕС, решение владельца 08.12.2026). */
    vatIsValid: (vat) => /^MK\d{13}$/.test(vat),
    registry: 'MANUAL',
    registryUrl: null,
    phonePrefix: '+389',
    /* «1000 Skopje», «7000 Bitola»: четыре цифры перед названием места (и кириллицей). */
    postcode: /\b[1-9]\d{3}(?=\s+[A-Za-zА-Яа-яЃЌЉЊЏЅЈѓќљњџѕјČŠŽčšž])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'EN',
    sample: { plate: 'SK 1234 AB', city: 'Skopje', address: 'ul. Partizanska 12, 1000 Skopje', place: 'Tabanovce, granichen premin (Srbija)', person: 'Goran Petrovski', email: 'goran@primer.mk', company: 'Vardar Trans DOOEL' },
  },
  /*
   * 13 стран ЕС (04.12.2026, решение владельца): включены и на витрине,
   * номер НДС проверяется в VIES. Исследования — docs/countries/{код}.md,
   * раздел 12. Примеры в подсказках вымышлены (кроме номеров компаний);
   * виды номерных знаков не подтверждены.
   */
  FR: {
    code: 'FR',
    eu: true,
    timeZone: 'Europe/Paris',
    currency: 'EUR',
    vatStandardBps: 2000,
    businessId: {
      label: 'SIREN',
      example: '552081317',
      isValid: validFrSiren,
      /* «552 081 317»; из SIRET (14 цифр) — первые 9; из n° TVA «FR03552081317» — SIREN. */
      normalize: (raw) => {
        const d = digits(raw);
        if (d.length === 14) return d.slice(0, 9);
        if (d.length === 11 && /^\s*FR/i.test(raw)) return d.slice(2);
        return d;
      },
    },
    /* n° TVA intracommunautaire = FR + ключ + SIREN (у entrepreneur individuel тоже). */
    vatFromBusinessId: (id) => `FR${frVatKey(id)}${id}`,
    vatIsValid: validFrVat,
    registry: 'VIES',
    registryUrl: (id) => `https://annuaire-entreprises.data.gouv.fr/entreprise/${encodeURIComponent(id)}`,
    phonePrefix: '+33',
    /* 5 цифр; диапазоны (Корсика, DOM) не подтверждены (04.12.2026). */
    postcode: /\b\d{5}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'FR',
    sample: { plate: 'AB-123-CD', city: 'Lyon', address: '12 rue de la République, 69002 Lyon', place: 'Port de Gennevilliers (HAROPA)', person: 'Julien Martin', email: 'julien.martin@exemple.fr', company: 'Transports Morel SARL' },
  },
  ES: {
    code: 'ES',
    eu: true,
    timeZone: 'Europe/Madrid',
    currency: 'EUR',
    vatStandardBps: 2100,
    businessId: {
      /* NIF юрлица (бывш. CIF); у автономо — DNI или NIE. */
      label: 'NIF',
      example: 'A28015865',
      isValid: validEsNif,
      normalize: (raw) => {
        const v = raw.replace(/[\s.-]/g, '').toUpperCase();
        return v.length === 11 && v.startsWith('ES') ? v.slice(2) : v;
      },
    },
    /* VIES для ES отвечает только valid/invalid, без названия и адреса. */
    vatFromBusinessId: (id) => `ES${id}`,
    vatIsValid: (vat) => vat.startsWith('ES') && validEsNif(vat.slice(2)),
    /* Registro Mercantil платный — бесплатной карточки по NIF нет. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+34',
    /* Первые две цифры — провинция 01–52 (не подтверждено, 04.12.2026). */
    postcode: /\b(?:0[1-9]|[1-4]\d|5[0-2])\d{3}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'ES',
    sample: { plate: '1234 BCD', city: 'Zaragoza', address: 'Calle de Alfonso I 12, 50003 Zaragoza', place: 'Puerto de Valencia, terminal de contenedores', person: 'Javier García López', email: 'javier@ejemplo.es', company: 'Transportes Hermanos Ruiz S.L.' },
  },
  IT: {
    code: 'IT',
    eu: true,
    timeZone: 'Europe/Rome',
    currency: 'EUR',
    vatStandardBps: 2200,
    businessId: {
      label: 'Partita IVA',
      example: '00905811006',
      isValid: validItPiva,
      normalize: (raw) => digits(raw),
    },
    vatFromBusinessId: (id) => `IT${id}`,
    vatIsValid: (vat) => vat.startsWith('IT') && validItPiva(vat.slice(2)),
    /* Открытой ссылки на карточку Registro Imprese по номеру нет. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+39',
    postcode: /\b\d{5}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'IT',
    sample: { plate: 'AB 123 CD', city: 'Milano', address: 'Via Roma 12, 20121 Milano', place: 'Interporto Quadrante Europa, Verona', person: 'Marco Rossi', email: 'marco@esempio.it', company: 'Trasporti Bianchi S.r.l.' },
  },
  PT: {
    code: 'PT',
    eu: true,
    timeZone: 'Europe/Lisbon',
    currency: 'EUR',
    /* Материк 23 % (Мадейра 22 %, Азоры 16 % — не различаются). */
    vatStandardBps: 2300,
    businessId: {
      label: 'NIPC / NIF',
      example: '500697256',
      isValid: validPtNif,
      normalize: (raw) => digits(raw),
    },
    /* VIES для PT отдаёт название и адрес. */
    vatFromBusinessId: (id) => `PT${id}`,
    vatIsValid: (vat) => vat.startsWith('PT') && validPtNif(vat.slice(2)),
    /* Certidão permanente — только по коду доступа от компании. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+351',
    postcode: /\b\d{4}-\d{3}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'PT',
    sample: { plate: 'AA-12-BC', city: 'Porto', address: 'Rua de Santa Catarina 120, 4000-442 Porto', place: 'Porto de Leixões, terminal de contentores', person: 'João Silva', email: 'joao@exemplo.pt', company: 'Transportes Ferreira & Filhos, Lda.' },
  },
  IE: {
    code: 'IE',
    eu: true,
    timeZone: 'Europe/Dublin',
    currency: 'EUR',
    vatStandardBps: 2300,
    businessId: {
      /*
       * Номер компании в CRO: до 6 цифр, контрольной нет. У sole trader
       * его нет — такой перевозчик пока подать заявку не может.
       */
      label: 'CRO number',
      example: '368047',
      isValid: (s) => /^\d{1,6}$/.test(s) && Number(s) > 0,
      normalize: (raw) => digits(raw),
    },
    /* VAT из номера CRO не выводится — спрашивается в заявке. */
    vatFromBusinessId: null,
    vatIsValid: validIeVat,
    /* CORE (core.cro.ie) — шаблона ссылки на карточку нет. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+353',
    /* Eircode «D04 E5W5» (вид не подтверждён, 04.12.2026). */
    postcode: /\b(?:[AC-FHKNPRTV-Y]\d{2}|D6W) ?[0-9AC-FHKNPRTV-Y]{4}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'EN',
    sample: { plate: '261-D-12345', city: 'Dublin', address: 'Gordon House, Barrow Street, Dublin 4, D04 E5W5', place: 'Dublin Port, Alexandra Road', person: 'Seán Murphy', email: 'sean.murphy@sampla.ie', company: 'Murphy Haulage Ltd' },
  },
  GR: {
    code: 'GR',
    eu: true,
    timeZone: 'Europe/Athens',
    currency: 'EUR',
    vatStandardBps: 2400,
    businessId: {
      label: 'ΑΦΜ (Αριθμός Φορολογικού Μητρώου)',
      example: '094019245',
      isValid: validGrAfm,
      normalize: (raw) => digits(raw),
    },
    /* В VIES Греция — «EL», не «GR». */
    vatFromBusinessId: (id) => `EL${id}`,
    vatIsValid: (vat) => vat.startsWith('EL') && validGrAfm(vat.slice(2)),
    /* ΓΕΜΗ (publicity.businessportal.gr) — поиск вручную, шаблон карточки не подтверждён. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+30',
    /* «151 24 Μαρούσι»: 3 + 2 цифры перед названием места (пробел — не подтверждено). */
    postcode: /\b\d{3}\s?\d{2}(?=\s+[A-Za-zΆ-ώἀ-῿])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'EL',
    /* Номер латиницей: буквы греческого знака совпадают по виду с латинскими, а номера сравниваются (normalizePlate, app.plate_key) только по латинице. */
    sample: { plate: 'IKB-1234', city: 'Θεσσαλονίκη', address: 'Λεωφόρος Κηφισίας 99, 151 24 Μαρούσι', place: 'Πειραιάς, σταθμός εμπορευματοκιβωτίων (PCT)', person: 'Γιώργος Παπαδόπουλος', email: 'giorgos@paradeigma.gr', company: 'Παπαδόπουλος Μεταφορές Μ.Ι.Κ.Ε.' },
  },
  CY: {
    code: 'CY',
    eu: true,
    timeZone: 'Asia/Nicosia',
    currency: 'EUR',
    vatStandardBps: 1900,
    businessId: {
      label: 'ΑΦΤ / TIC',
      example: '10000463Y',
      isValid: validCyTic,
      normalize: (raw) => raw.replace(/[\s.-]/g, '').toUpperCase().replace(/^CY(?=\d)/, ''),
    },
    /* Номер НДС = CY + ΑΦΤ — «обычно совпадает», не подтверждено (04.12.2026); последнее слово за VIES. */
    vatFromBusinessId: (id) => `CY${id}`,
    vatIsValid: (vat) => vat.startsWith('CY') && validCyTic(vat.slice(2)),
    /* DRCOR — поиск на форме, прямой ссылки на карточку нет. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+357',
    postcode: /\b[1-9]\d{3}(?=\s+[A-Za-zΆ-ώἀ-῿])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'EL',
    sample: { plate: 'KXA 123', city: 'Λεμεσός', address: 'Λεωφόρος Καντάρας 65, 1027 Λευκωσία', place: 'Λιμάνι Λεμεσού, τερματικός σταθμός εμπορευματοκιβωτίων', person: 'Ανδρέας Γεωργίου', email: 'andreas@paradeigma.com.cy', company: 'Georgiou Transport Ltd' },
  },
  MT: {
    code: 'MT',
    eu: true,
    timeZone: 'Europe/Malta',
    currency: 'EUR',
    vatStandardBps: 1800,
    businessId: {
      /* Номер MBR: C у компаний, P у партнёрств; контрольной нет. Пример (GO p.l.c) — из объявления биржи, в MBR не сверен (04.12.2026). */
      label: 'Company Registration Number (MBR)',
      example: 'C 22334',
      isValid: (s) => /^[CP]\d{1,6}$/.test(s),
      normalize: (raw) => raw.replace(/[\s.-]/g, '').toUpperCase(),
    },
    /* VAT из номера MBR не выводится — спрашивается в заявке. */
    vatFromBusinessId: null,
    vatIsValid: validMtVat,
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+356',
    /* «MRS 1000», «VLT 1117»: 2–3 буквы и 4 цифры (вид — по вторичным источникам). */
    postcode: /\b[A-Z]{2,3}\s?\d{4}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'EN',
    sample: { plate: 'ABC 123', city: 'Marsa', address: 'Triq il-Port 10, Marsa MRS 1000', place: 'Malta Freeport, Birżebbuġa', person: 'Joseph Borg', email: 'joseph@ezempju.com.mt', company: 'Borg Haulage Ltd' },
  },
  BG: {
    code: 'BG',
    eu: true,
    timeZone: 'Europe/Sofia',
    /* Евро с 1.1.2026 (1 € = 1,95583 лв.). */
    currency: 'EUR',
    vatStandardBps: 2000,
    businessId: {
      label: 'ЕИК',
      example: '831642181',
      isValid: validBgEik,
      normalize: (raw) => digits(raw),
    },
    /* ДДС номер = BG + ЕИК (у 13-значного — первые 9, не подтверждено). */
    vatFromBusinessId: (id) => `BG${id.slice(0, 9)}`,
    vatIsValid: validBgVat,
    /* Търговски регистър — шаблон карточки по ЕИК не подтверждён. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+359',
    postcode: /\b[1-9]\d{3}(?=\s+[A-Za-zА-Яа-яЁё])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'BG',
    /* Номер латиницей: буквы знака общие у кириллицы и латиницы, номера сравниваются по латинице. */
    sample: { plate: 'CA 1234 BH', city: 'Пловдив', address: 'бул. Цариградско шосе 115, 1784 София', place: 'Пристанище Варна-Запад', person: 'Георги Иванов', email: 'georgi@primer.bg', company: 'Иванов Транс ЕООД' },
  },
  HR: {
    code: 'HR',
    eu: true,
    timeZone: 'Europe/Zagreb',
    currency: 'EUR',
    vatStandardBps: 2500,
    businessId: {
      label: 'OIB',
      example: '81793146560',
      isValid: validHrOib,
      normalize: (raw) => digits(raw),
    },
    vatFromBusinessId: (id) => `HR${id}`,
    vatIsValid: (vat) => vat.startsWith('HR') && validHrOib(vat.slice(2)),
    /* sudreg.pravosudje.hr — поиск вручную, прямой ссылки нет. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+385',
    postcode: /\b\d{5}\b/,
    enabled: true,
    marketed: true,
    driverLanguage: 'HR',
    sample: { plate: 'ZG 1234-AB', city: 'Zagreb', address: 'Radnička cesta 21, 10000 Zagreb', place: 'Rijeka, kontejnerski terminal Brajdica', person: 'Ivan Horvat', email: 'ivan@primjer.hr', company: 'Prijevoz Kovačević d.o.o.' },
  },
  SI: {
    code: 'SI',
    eu: true,
    timeZone: 'Europe/Ljubljana',
    currency: 'EUR',
    vatStandardBps: 2200,
    businessId: {
      /* Davčna številka; matična številka (10 цифр) не спрашивается. */
      label: 'Davčna številka',
      example: '80267432',
      isValid: validSiTax,
      normalize: (raw) => digits(raw),
    },
    vatFromBusinessId: (id) => `SI${id}`,
    vatIsValid: (vat) => vat.startsWith('SI') && validSiTax(vat.slice(2)),
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+386',
    postcode: /\b[1-9]\d{3}(?=\s+[A-Za-zÀ-ž])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'SL',
    sample: { plate: 'LJ 12-ABC', city: 'Ljubljana', address: 'Tržaška cesta 12, 1000 Ljubljana', place: 'Luka Koper, kontejnerski terminal', person: 'Janez Novak', email: 'janez@primer.si', company: 'Prevozi Kovač d.o.o.' },
  },
  SK: {
    code: 'SK',
    eu: true,
    timeZone: 'Europe/Bratislava',
    currency: 'EUR',
    vatStandardBps: 2300,
    businessId: {
      label: 'IČO',
      example: '35763469',
      isValid: validSkIco,
      /* Номера короче 8 цифр — с нулями слева, как у CZ. */
      normalize: (raw) => {
        const d = digits(raw);
        return d.length > 0 && d.length < 8 ? d.padStart(8, '0') : d;
      },
    },
    /* IČ DPH = SK + DIČ (10 цифр) — из IČO не выводится, спрашивается в заявке. */
    vatFromBusinessId: null,
    vatIsValid: validSkVat,
    registry: 'VIES',
    registryUrl: (id) => `https://www.orsr.sk/hladaj_ico.asp?ICO=${encodeURIComponent(id)}&SID=0`,
    phonePrefix: '+421',
    /* «817 62 Bratislava»: 3 + 2 цифры перед названием места. */
    postcode: /\b\d{3}\s?\d{2}(?=\s+[A-Za-zÀ-ž])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'SK',
    sample: { plate: 'BA123AB', city: 'Bratislava', address: 'Bajkalská 28, 817 62 Bratislava', place: 'Dobrá, terminál intermodálnej prepravy', person: 'Peter Horváth', email: 'peter@priklad.sk', company: 'Doprava Kováč s.r.o.' },
  },
  /* Венгрия: рабочая валюта — форинт (курс публикует ЕЦБ). */
  HU: {
    code: 'HU',
    eu: true,
    timeZone: 'Europe/Budapest',
    currency: 'HUF',
    vatStandardBps: 2700,
    businessId: {
      label: 'Adószám',
      example: '10773381-2-44',
      isValid: validHuAdoszam,
      /* «10773381244», «HU 10773381-2-44» → «10773381-2-44». */
      normalize: (raw) => {
        const d = digits(raw);
        return d.length === 11 ? `${d.slice(0, 8)}-${d[8]}-${d.slice(9)}` : raw.trim();
      },
    },
    /* HU + törzsszám; у групп НДС свой номер (не подтверждено, 04.12.2026) — VIES ответит «не найден», оператор проверит сам. */
    vatFromBusinessId: (id) => `HU${id.slice(0, 8)}`,
    vatIsValid: validHuVat,
    /* e-cegjegyzek.hu — поиск вручную, ссылки на карточку нет. */
    registry: 'VIES',
    registryUrl: null,
    phonePrefix: '+36',
    /* «1097 Budapest»: индекс перед городом. */
    postcode: /\b[1-9]\d{3}(?=\s+[A-Za-zÀ-ž])/,
    enabled: true,
    marketed: true,
    driverLanguage: 'HU',
    sample: { plate: 'AA AB-123', city: 'Budapest', address: '1097 Budapest, Könyves Kálmán körút 36.', place: 'Budapest, BILK konténerterminál', person: 'Nagy László', email: 'laszlo@pelda.hu', company: 'Kovács Fuvar Kft.' },
  },
};

export const COUNTRY_CODES = Object.keys(COUNTRY_PACKS) as CountryCode[];

/*
 * Часовые пояса и «страны адресов» Европы (аудит 21.11.2026, 2.8).
 *
 * Таблица жила в eFTI (src/lib/efti/xml/common.ts); теперь её читают и
 * eFTI, и пояс точки маршрута (stopTimeZone) для стран вне пакетов, а SQL
 * app.stop_timezone повторяет её (country.test.mjs сверяет). Для стран с
 * несколькими поясами — основной (материковый).
 */
export const COUNTRY_TZ: Readonly<Record<string, string>> = {
  AL: 'Europe/Tirane', AT: 'Europe/Vienna', BA: 'Europe/Sarajevo', BE: 'Europe/Brussels',
  BG: 'Europe/Sofia', BY: 'Europe/Minsk', CH: 'Europe/Zurich', CY: 'Asia/Nicosia',
  CZ: 'Europe/Prague', DE: 'Europe/Berlin', DK: 'Europe/Copenhagen', EE: 'Europe/Tallinn',
  ES: 'Europe/Madrid', FI: 'Europe/Helsinki', FR: 'Europe/Paris', GB: 'Europe/London',
  GR: 'Europe/Athens', HR: 'Europe/Zagreb', HU: 'Europe/Budapest', IE: 'Europe/Dublin',
  IS: 'Atlantic/Reykjavik', IT: 'Europe/Rome', LI: 'Europe/Vaduz', LT: 'Europe/Vilnius',
  LU: 'Europe/Luxembourg', LV: 'Europe/Riga', MD: 'Europe/Chisinau', ME: 'Europe/Podgorica',
  MK: 'Europe/Skopje', MT: 'Europe/Malta', NL: 'Europe/Amsterdam', NO: 'Europe/Oslo',
  PL: 'Europe/Warsaw', PT: 'Europe/Lisbon', RO: 'Europe/Bucharest', RS: 'Europe/Belgrade',
  RU: 'Europe/Moscow', SE: 'Europe/Stockholm', SI: 'Europe/Ljubljana', SK: 'Europe/Bratislava',
  TR: 'Europe/Istanbul', UA: 'Europe/Kyiv',
  // Средний коридор Европа — Турция — Кавказ — Казахстан (25.11.2026, просьба клиента).
  AZ: 'Asia/Baku', GE: 'Asia/Tbilisi', KZ: 'Asia/Almaty',
};

/** Пояс страны по таблице; неизвестная — null (решает вызывающий). */
export function countryTimeZone(country: string | null | undefined): string | null {
  return COUNTRY_TZ[(country ?? '').toUpperCase()] ?? null;
}

/**
 * Страны, в которых ищутся адреса (TomTom countrySet) — шире, чем страны
 * заявок (CountryPack.enabled): рейс RO→HU→AT→DE строится через страны,
 * из которых компании на платформу не принимаются.
 * ЕС + ЕЭЗ (IS, LI, NO) + CH, GB, UA, MD, RS, TR, BA, MK, AL, ME
 * и Средний коридор в Азию: GE, AZ, KZ (25.11.2026 — клиенту нужны рейсы из Европы
 * в Турцию, Грузию и Казахстан; путь через Россию для машин ЕС закрыт санкциями,
 * поэтому Азербайджан с паромом Баку — Актау тоже нужен).
 */
export const ADDRESS_COUNTRIES: readonly string[] = [
  // ЕС
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  // ЕЭЗ вне ЕС
  'IS', 'LI', 'NO',
  // прочие страны рейсов
  'CH', 'GB', 'UA', 'MD', 'RS', 'TR', 'BA', 'MK', 'AL', 'ME',
  // Средний коридор: Грузия, Азербайджан, Казахстан
  'GE', 'AZ', 'KZ',
];


export const isCountryCode = (c: unknown): c is CountryCode => typeof c === 'string' && c in COUNTRY_PACKS;

/**
 * Пакет страны; неизвестная или пустая страна — финский (так было до пакетов).
 * Для пояса точки в стране вне пакетов — stopTimeZone, не countryPack(...).timeZone.
 */
export function countryPack(code: string | null | undefined): CountryPack {
  const c = (code ?? '').toUpperCase();
  return isCountryCode(c) ? COUNTRY_PACKS[c] : COUNTRY_PACKS.FI;
}

/** Страны, из которых принимаются заявки (адреса ищутся шире — ADDRESS_COUNTRIES). */
export const enabledCountries = (): CountryCode[] => COUNTRY_CODES.filter((c) => COUNTRY_PACKS[c].enabled);

/**
 * Страны листа ожидания (27.11.2026): страны рейсов (ADDRESS_COUNTRIES)
 * без стран, из которых уже принимаются заявки. Пункт «Maani ei ole
 * listalla» в форме заявки открывает выбор из них.
 */
export const waitlistCountries = (): string[] => {
  const enabled = new Set<string>(enabledCountries());
  return ADDRESS_COUNTRIES.filter((c) => !enabled.has(c));
};

/** Страны, названные на витрине. */
export const marketedCountries = (): CountryCode[] => COUNTRY_CODES.filter((c) => COUNTRY_PACKS[c].marketed);

/**
 * Часовой пояс точки маршрута по её стране — то же, что app.stop_timezone в базе.
 * Страна пакета — пояс пакета; другая европейская (HU, NL, CZ…) — по COUNTRY_TZ;
 * пустая или неизвестная — Хельсинки, как было.
 */
export const stopTimeZone = (country: string | null | undefined): string => {
  const c = (country ?? '').toUpperCase();
  if (isCountryCode(c)) return COUNTRY_PACKS[c].timeZone;
  return countryTimeZone(c) ?? COUNTRY_PACKS.FI.timeZone;
};

/**
 * Телефонный код по языку экрана (вход водителя по коду, аудит 21.11.2026,
 * 2.13): ro → +40, pl → +48… Язык без своей страны пакета (en, ru) — +358,
 * как было: основные водители — у финских перевозчиков.
 */
export function phonePrefixForLocale(locale: string | null | undefined): string {
  const two = (locale ?? '').slice(0, 2).toUpperCase();
  /* Норвежский водитель — nb/nn, в пакете язык записан как NO. */
  const lang = two === 'NB' || two === 'NN' ? 'NO' : two;
  /*
   * Нидерландский — язык и Нидерландов, и Бельгии: nl → +31. Французский —
   * Франции: fr → +33 (с 04.12.2026; до Франции был Бельгии, +32).
   * Греческий — Греции, не Кипра: el → +30.
   */
  if (lang === 'NL') return COUNTRY_PACKS.NL.phonePrefix;
  if (lang === 'FR') return COUNTRY_PACKS.FR.phonePrefix;
  if (lang === 'EL') return COUNTRY_PACKS.GR.phonePrefix;
  /* Английский — язык водителя по умолчанию у стран без своего языка (MK, IE, MT с 04.12.2026), не признак страны. */
  if (lang === 'EN') return COUNTRY_PACKS.FI.phonePrefix;
  const code = COUNTRY_CODES.find((c) => COUNTRY_PACKS[c].driverLanguage === lang);
  return code ? COUNTRY_PACKS[code].phonePrefix : COUNTRY_PACKS.FI.phonePrefix;
}

/**
 * Номер в международном виде без национального «0» после кода страны:
 * «+40 0722 123 456» → «+40722123456», «0035804012345» → «+3584012345».
 * Только для кодов стран пакетов: у них «0» — префикс внутренней связи,
 * в международном номере его нет. Пробелы, скобки, дефисы убираются.
 * Кроме Италии: там «0» стационарного номера — часть номера (+39 06 …).
 * У Венгрии внутренний префикс — «06»: «+36 06 30 …» → «+3630…» (04.12.2026).
 */
export function normalizeIntlPhone(raw: string): string {
  let phone = raw.replace(/[\s().-]/g, '');
  if (phone.startsWith('00')) phone = `+${phone.slice(2)}`;
  if (phone.startsWith('+3606')) return `+36${phone.slice(5)}`;
  for (const c of COUNTRY_CODES) {
    if (c === 'IT') continue;
    const prefix = COUNTRY_PACKS[c].phonePrefix;
    if (phone.startsWith(`${prefix}0`)) return prefix + phone.slice(prefix.length).replace(/^0+/, '');
  }
  return phone;
}

/** Номер компании в виде для хранения и признак, что он верен для страны. */
export function checkBusinessId(country: string, raw: string): { normalized: string; valid: boolean } {
  const pack = countryPack(country);
  const normalized = pack.businessId.normalize(raw);
  return { normalized, valid: pack.businessId.isValid(normalized) };
}

/**
 * Где оператор смотрит компанию сам: карточка в реестре страны, а где
 * прямой ссылки нет — страница проверки VIES (номер вводится вручную).
 */
export function registryLink(country: string, businessId: string): string {
  const pack = countryPack(country);
  return pack.registryUrl?.(businessId) ?? 'https://ec.europa.eu/taxation_customs/vies/#/vat-validation';
}

/**
 * Подпись к номеру компании. Финской — переведённая подпись из словаря
 * («Y-tunnus», «Business ID (Y-tunnus)»…), остальным — как номер
 * называется в их стране (NIP, CVR-nummer…): «Y-tunnus» у польской
 * компании был бы неправдой. Пустая или неизвестная страна — финская,
 * как в countryPack.
 */
export function businessIdLabel(country: string | null | undefined, finnishLabel: string): string {
  const pack = countryPack(country);
  return pack.code === 'FI' ? finnishLabel : pack.businessId.label;
}

/**
 * Подпись к номеру чужой компании, когда страны под рукой нет (выдача
 * known_vehicles_for_shipper отдаёт только номер). Финский номер хранится
 * ровно как 1234567-8 (app.business_id_ok), номера других стран в таком
 * виде не хранятся — по виду и решаем: «Y-tunnus» или общая подпись.
 */
export function businessIdLabelByShape(businessId: string, genericLabel: string): string {
  return /^\d{7}-\d$/.test(businessId) ? COUNTRY_PACKS.FI.businessId.label : genericLabel;
}

/** Название реестра, с которым сверялась заявка, — в письме и карточке оператора. */
export function registryName(country: string): string {
  const pack = countryPack(country);
  return pack.registry === 'PRH' ? 'PRH' : pack.registry === 'VIES' ? 'VIES' : pack.registry === 'BRREG' ? 'Brønnøysund' : 'Rekisteri';
}

/** Верен ли номер НДС по алгоритму страны; страна без алгоритма в пакете — да (проверит VIES). */
export function vatNumberValid(country: string, vat: string): boolean {
  return countryPack(country).vatIsValid?.(vat) ?? true;
}

/** Номер плательщика НДС: из номера компании, если выводится, иначе введённый; в виде «XX…» без пробелов. */
export function vatNumberFor(country: string, businessId: string, entered: string | null | undefined): string | null {
  const pack = countryPack(country);
  if (pack.vatFromBusinessId) return pack.vatFromBusinessId(businessId);
  const v = (entered ?? '').replace(/[\s.-]/g, '').toUpperCase();
  if (!v) return null;
  /* Греция в VIES — EL (её номер выводится из ΑΦΜ, но и введённый — с EL); прочие — по коду страны. */
  const prefix = pack.code === 'GR' ? 'EL' : pack.code;
  return v.startsWith(prefix) ? v : `${prefix}${v}`;
}

/**
 * Введённый в реквизитах номер НДС в виде для хранения: без пробелов, точек
 * и дефисов, заглавными; одни цифры — с кодом страны (GR — EL). Норвежский
 * «923609016» или «NO923609016» — с хвостом MVA, как его пишут в Норвегии.
 */
export function normalizeVatNumber(country: string, raw: string | null | undefined): string | null {
  const pack = countryPack(country);
  let v = (raw ?? '').replace(/[\s.-]/g, '').toUpperCase();
  if (!v) return null;
  const prefix = pack.code === 'GR' ? 'EL' : pack.code;
  if (/^\d/.test(v)) v = `${prefix}${v}`;
  if (pack.code === 'NO' && /^NO\d{9}$/.test(v)) v = `${v}MVA`;
  return v;
}

/** Пример номера НДС страны — для подсказки в поле и в тексте ошибки. */
export function vatExample(country: string): string {
  const pack = countryPack(country);
  const fixed: Partial<Record<CountryCode, string>> = {
    NO: 'NO923609016MVA',
    MK: 'MK4030995123456',
    NL: 'NL123456789B01',
    LU: 'LU15550623',
    CZ: 'CZ45274649',
    IE: 'IE6388047V',
    MT: 'MT12826209',
    SK: 'SK2020273893',
  };
  const own = fixed[pack.code];
  if (own) return own;
  if (pack.vatFromBusinessId) return pack.vatFromBusinessId(pack.businessId.normalize(pack.businessId.example));
  return `${pack.code === 'GR' ? 'EL' : pack.code}123456789`;
}

/** Спрашивать ли «плательщик НДС?» (Румыния). */
export function asksVatPayer(country: string): boolean {
  return countryPack(country).vatPayerChoice === true;
}

/**
 * Обязателен ли номер НДС для активации. Вне ЕС (NO, MK) — нет (решение
 * владельца 08.12.2026); в ЕС — да, кроме неплательщика НДС там, где это
 * спрашивается. То же правило в базе: app.vat_number_required
 * (20261217100000_audit_onboarding) — список стран вне ЕС там записан
 * явно, тест country.test.mjs сверяет его с пакетами.
 */
export function vatRequired(country: string, vatPayer: boolean | null | undefined): boolean {
  return countryPack(country).eu && vatPayer !== false;
}
