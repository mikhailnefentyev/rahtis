# Чехия (CZ) — исследование для пакета страны RAHTIS

Дата: 03.12.2026. Код не менялся (кроме этого файла). Метки: **подтверждено** — прочитано в первоисточнике (текст закона на zakonyprolidi.cz, сайт министерства) или проверено живым запросом в этой сессии; **не подтверждено** — по вторичным источникам или по памяти, перед выкладкой сверить.

Как устроена страна в коде (прочитано): `src/lib/country/index.ts` (CountryPack; на момент чтения в рабочем дереве уже есть черновая запись `CZ`, `validCzIco`, `validCzVat` — значения ниже с ней сверены), `src/lib/fleet/mass.ts`, `src/lib/driverPay.ts` (`countryHolidays`), `src/lib/pay/allowances.ts`, `supabase/migrations/20261208200100_at_lu_pay.sql` (образец шаблонов оплаты и суточных), `src/lib/drivers/allowanceDays.ts` (`NEIGHBOURS`), `src/lib/economics/tolls.ts`, `src/lib/sites/wasteDocs.ts`, `src/lib/waste/registrations.ts`, `src/lib/shipper-docs/model.ts`, `src/lib/verification/chainChecks.ts`, `src/lib/accounting/programs.ts`, `src/lib/i18n/driverLocale.ts`, `supabase/migrations/20261116100000_romania.sql` (домен `currency_code`).

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| IČO, 8 цифр, mod 11 (веса 8…2) | алгоритм сходится на 5 реальных номерах из ARES; официальной страницы с формулой не нашёл — **не подтверждено** как текст, **подтверждено** на данных |
| VIES для CZ отдаёт название и адрес | **подтверждено** живым запросом (ČEZ, 03.12.2026) |
| ARES — открытый REST без ключа, JSON (название, адрес, DIČ, статус в реестрах) | **подтверждено** живым запросом |
| Часовой пояс `Europe/Prague` | уже в `COUNTRY_TZ` |
| НДС 21 % (снижена 12 %) | **подтверждено** § 47 zákon 235/2004 Sb. |
| Телефон +420, PSČ «110 00» | +420 — общеизвестно; формат PSČ — по ARES (`"psc":14000`, адрес «14000 Praha 4») |
| Места водителя | **383 точки CZ** в «Грузовые стоянки Европы — обогащённая база.csv» (High 83, Medium 300), широта 48,65–50,97 — в пределах CHECK |
| Язык водителя `cs` | уже есть в `DRIVER_LOCALES` и `locales` (рабочее дерево) |

### Нужны изменения продукта (по важности)

1. **Валюта CZK.** Домен `public.currency_code` в базе (миграция 20261116100000_romania.sql) — `EUR, SEK, NOK, DKK, PLN, RON`; CZK нет. В TS (`src/lib/money/currency.ts`, CountryPack) уже добавлен. Нужна миграция домена и `app.country_currency('CZ') → 'CZK'`. Шаблоны оплаты и внутренние суточные — в кронах (haléře = «центы»).
2. **Массы: 48 т для любой сцепки** (vyhláška 209/2018 Sb. § 5 odst. 2 písm. k) — нужен `case 'CZ'` (раздел 3).
3. **Суточные за границей — доля дня по времени за пределами ČR** (> 18 ч — 1, 12–18 ч — 2/3, 1–12 ч — 1/3, < 1 ч — 0), ставка по стране, где провёл больше всего времени в этот календарный день. `GENERIC` считает только полный день → нужно правило `CZ_ABROAD` (раздел 4).
4. **Праздники CZ** (13 дней, § 1–2 zákon 245/2000 Sb.) — в `countryHolidays` (раздел 4).
5. **Mýtné** — таблица Kč/км по осям × Euro/CO₂ × дорога (раздел 10); в `tolls.ts` ставки в евро — нужна валюта или пересчёт по курсу ČNB.
6. **Проверка контрагента CZ** в `chainChecks.ts`: ARES, ISIR, «nespolehlivý plátce» и опубликованный счёт в реестре DPH (ручательство за НДС § 109 ZDPH), RPSD (лицензия) — раздел 6.
7. **Грунт/отходы**: для неопасного грунта отдельной госсистемы нет — печатаем «doklad» по § 46 odst. 2 písm. b) zákon 541/2020 Sb.; опасные — ohlašovací list в SEPNO (ISPOP) до начала перевозки — раздел 7.

### Риски

- 48 т в § 5 odst. 2 písm. k) — без условий по типу сцепки; на практике предел — сумма нагрузок осей (раздел 3). Применяется ли 48 т к иностранным машинам в международной перевозке — по тексту вyhlášky различий нет, **не подтверждено** практикой.
- Надбавки zákoník práce (§ 114, 116, 118) считаются от **průměrný výdělek** (средний заработок), а не от ставки — движок считает от базы, это приближение.
- Mýtné: проект повышения с 1.7.2027 (CO₂ +70,7 %, загрязнение воздуха +34,8 %, содержание +5,8 %) в межведомственном согласовании, правительством не принят — **подтверждено** как статус по статье 23.10.2026 (ekonomickydenik.cz, вторичный).
- Зарубежное стравное 2027 — только проект MF (прием замечаний до 3.11.2026); номер вyhlášky на 3.12.2026 не найден.

---

## 2. countryPackage

```json
{
  "countryPackage": {
    "code": "CZ",
    "eu": true,
    "timeZone": "Europe/Prague",
    "currency": "CZK",
    "vatStandardBps": 2100,
    "vatReducedBps": 1200,
    "businessId": {
      "label": "IČO",
      "labels": { "cs": "IČO (identifikační číslo osoby)", "en": "Company ID (IČO)" },
      "example": "45274649",
      "display": "452 74 649",
      "normalize": "убрать «IČO:», «IČ», пробелы; < 8 цифр → дополнить нулями слева (ARES хранит 00177041)",
      "regex": "^\\d{8}$",
      "checksum": {
        "algorithm": "s = Σ d[i]·(8−i), i=0..6; r = s mod 11; check = (11 − r) mod 10  (r=0 → 1, r=1 → 0, r=10 → 1)",
        "workedExamples": [
          { "company": "ČEZ, a. s.", "ico": "45274649", "sum": 156, "r": 2, "check": 9, "ok": true },
          { "company": "Škoda Auto a.s.", "ico": "00177041", "sum": 77, "r": 0, "check": 1, "ok": true },
          { "company": "ČD Cargo, a.s.", "ico": "28196678", "sum": 179, "r": 3, "check": 8, "ok": true },
          { "company": "AGROFERT, a.s.", "ico": "26185610", "sum": 144, "r": 1, "check": 0, "ok": true },
          { "company": "(испорченный ČEZ)", "ico": "45274648", "ok": false }
        ],
        "status": "ČEZ, Škoda, ČD Cargo — карточки ARES открыты 03.12.2026; формула — по сторонним реализациям, официальной страницы ČSÚ с формулой не найдено"
      }
    },
    "vatFromBusinessId": null,
    "vatRule": {
      "basis": "zákon 280/2009 Sb. (daňový řád) § 130: DIČ = «CZ» + kmenová část; obecný identifikátor — у физлица rodné číslo, у юрлица IČO; иначе vlastní identifikátor správce daně",
      "legalEntity": "^CZ\\d{8}$ + контрольная IČO",
      "individual": "^CZ\\d{9,10}$ — rodné číslo: 10 цифр, делящихся на 11 (zákon 133/2000 Sb. § 13 odst. 3); 9 цифр — родившиеся до 1.1.1954 (§ 13 odst. 4), без проверки",
      "individualException": "10-значное с остатком 10 и последней цифрой 0 (выдавались до 1985) — в законе этого нет, практика — не подтверждено; в коде уже допускается",
      "vatGroup": "группы DPH — CZ699xxxxxx (9 цифр) — не подтверждено",
      "whyNull": "у OSVČ DIČ ≠ CZ+IČO, поэтому DIČ спрашивать в заявке; для юрлиц подсказка CZ+IČO"
    },
    "vies": { "registry": "VIES", "returnsNameAddress": true, "example": "CZ45274649 → isValid=true, «ČEZ, a. s.», «Duhová 1444/2 / PRAHA 4 - MICHLE / 140 00  PRAHA 4»" },
    "ares": {
      "api": "https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/{ico}",
      "apiVr": "https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty-vr/{ico}  (обchodní rejstřík: статутары, акции)",
      "key": "не нужен — GET без регистрации вернул JSON 03.12.2026",
      "fields": "obchodniJmeno, sidlo.textovaAdresa, sidlo.psc, dic, pravniForma, datumVzniku, seznamRegistraci.stavZdrojeDph (AKTIVNI…), czNace2008",
      "limits": "лимиты запросов — не подтверждено (страница vyvojar-info не прочиталась)"
    },
    "registryUrl": "https://ares.gov.cz/ekonomicke-subjekty?ico={id}",
    "registryHints": [
      "ARES — название, адрес, DIČ, статус DPH",
      "Obchodní rejstřík: https://or.justice.cz/ias/ui/rejstrik-$firma?ico={id} (не открывал — не подтверждено)",
      "RPSD (лицензия перевозчика): https://rpsd.mdcr.cz/",
      "ISIR (insolvence): https://isir.justice.cz/isir/common/index.do",
      "Nespolehlivý plátce / zveřejněné účty: https://adisspr.mfcr.cz/dpr/DphReg"
    ],
    "phonePrefix": "+420",
    "phoneNote": "9 цифр без национального префикса (+420 602 123 456) — не подтверждено официальным источником",
    "postcode": "[1-7]\\d{2}\\s?\\d{2}(?=\\s+[A-Za-zÀ-ž])",
    "postcodeNote": "«110 00 Praha 1», «14000 Praha 4» (ARES пишет без пробела). Первая цифра 1–7 — по наблюдению, не подтверждено",
    "enabled": true,
    "marketed": true,
    "driverLanguage": "CS",
    "foreignDriverLanguages": ["uk", "sk", "pl", "ro", "ru"],
    "sample": {
      "plate": "1AB 2345",
      "city": "Praha",
      "address": "Duhová 1444/2, 140 00 Praha 4",
      "place": "Praha, terminál Uhříněves (Metrans)",
      "person": "Jan Novák",
      "email": "jan@priklad.cz"
    }
  }
}
```

Примечания: формат номерного знака «1AB 2345» (цифра, буква края, …) — **не подтверждено**. Адрес «číslo popisné/orientační» (1444/2) — так ARES (**подтверждено**). Черновик в коде (`address: 'Kolbenova 882/5a, 190 00 Praha 9'`) по формату верен, сам адрес не проверял. `foreignDriverLanguages` — оценка рынка, **не подтверждено**.

---

## 3. Массы (форма mass.ts)

Источник: vyhláška č. 209/2018 Sb., o hmotnostech, rozměrech a spojitelnosti vozidel, **§ 5**, актуальное znění 01.01.2023 (последняя редакция на zakonyprolidi.cz) — **подтверждено**.

Оси (§ 5 odst. 1): одиночная 10,00 т; ведущая 11,50 т; тандем машины 11,5 / 16 / 18 т по расстоянию (< 1,0 / 1,0–1,3 / 1,3–1,8 м), **19 т** при сдвоенных колёсах и пневмо (или ≤ 9,5 т на ось); тридем машины 27 т; тандем прицепа 11 / 16 / 18 т; тридем прицепа 21 / 24 / 27 т (≤ 1,3 / 1,3–1,4 / 1,4–1,8 м); ось в тандеме/тридеме прицепа — не больше 10 т (odst. 4). Дальше 1,8 м — оси раздельные (odst. 3).

Машины и сцепки (§ 5 odst. 2): 2 оси **18 т**; 3 оси **25 т**, **26 т** при сдвоенных и пневмо ведущей оси; 4+ оси **32 т**; прицеп 2 оси 18 т, 3 оси 24 т, 4+ — 32 т; **jízdní soupravy — 48,00 т** (без деления по типу и числу осей). Альтернативное топливо +1 т, zero-emission +2 т — только к одиночным машинам (odst. 7, písm. a–e). Допуск 3 % при грязи/снеге (§ 6 odst. 2). Отдельного 44 т для интермодальной перевозки нет — 48 т и так выше.

```ts
/* CZ — vyhláška 209/2018 Sb. § 5 (znění 01.01.2023). */
const CZ_RIGID: Record<number, number> = { 2: 18_000, 3: 26_000, 4: 32_000 };   // 3 оси: 25 т без сдвоенных+пневмо
const CZ_CAP = 48_000;                                                           // odst. 2 písm. k)
```

| Сцепка | Предел CZ | Как получается | basis |
|---|---|---|---|
| Одиночный 2 оси | 18 000 | odst. 2 a | exact |
| Одиночный 3 оси | 26 000 (25 000) | odst. 2 c, d | upper |
| Одиночный 4+ оси | 32 000 | odst. 2 e | exact |
| 4 оси (2+2) | 36 000 | 18 + 18 (тандем 1,3–1,8 м) | upper |
| Тягач 2 + п/п 3 | 45 000 | 18 + 27 (тридем 1,4–1,8 м) | upper |
| Тягач 3 + п/п 2 | 44 000 | 26 + 18 | upper |
| Тягач 3 + п/п 3 | **48 000** | 26 + 27 = 53 → потолок 48 | upper (26 т — условия) |
| Грузовик 3 + прицеп 2 | 44 000 | 26 + 18 | upper |
| Грузовик 3 + прицеп 3 / 4 + 2 / 4 + 3 | **48 000** | 26+24 / 32+18 / 32+24 → потолок | upper |

Предложение для кода: `MassCountry` + `'CZ'`, без классов дорог.

```ts
case 'CZ': {
  /* 03.12.2026: vyhláška 209/2018 Sb. § 5 — сцепка 48 т (písm. k), но масса — сумма осей. */
  if (solo) return { kg: rigid(CZ_RIGID, motor.axles), basis: motor.axles === 3 ? 'upper' : 'exact' };
  if (totalAxles >= 6) return { kg: CZ_CAP, basis: 'upper' };
  if (totalAxles === 5) return { kg: 45_000, basis: 'upper' };  // 2+3 — 45, 3+2 — 44
  return { kg: euCombination(totalAxles), basis: 'upper' };
}
```

---

## 4. Оплата водителя и суточные

### Правовая рамка (zákoník práce 262/2006 Sb., znění 01.11.2026 — **подтверждено**)

- Неделя **40 ч** (§ 79 odst. 1); 37,5 ч — при многосменном/непрерывном режиме (§ 79 odst. 2 b).
- Ночь — **22:00–06:00** (§ 78 odst. 1 písm. j).
- **Сверхурочные** — не меньше **25 % průměrného výdělku** или náhradní volno по соглашению (§ 114 odst. 1); мзду можно договорить «с учётом сверхурочных» до 150 ч/год (§ 114 odst. 3).
- **Праздник** — náhradní volno в течение 3 месяцев; вместо него по соглашению příplatek **не меньше 100 % průměrného výdělku** (§ 115 odst. 1–2).
- **Ночь** — не меньше **10 %** (§ 116); **суббота и воскресенье** — не меньше **10 %** (§ 118 odst. 1); за границей — за дни местного отдыха (§ 118 odst. 2).
- Своё рабочее время водителей — nařízení vlády 589/2006 Sb. (odchylná úprava pracovní doby v dopravě) — **не прочитано**.

### Минимальная заработная плата

| Период | Месяц | Час (40 ч/нед.) | Источник |
|---|---|---|---|
| 2026 | **22 400 Kč** | **134,40 Kč** | sdělení MPSV č. 356/2025 Sb. — **подтверждено** (ppropo.mpsv.cz XVIII.1) |
| 2027 | **24 900 Kč** | **148,30 Kč** | sdělení MPSV č. 171/2026 Sb. (23.09.2026) — **подтверждено** там же |

**Zaručená mzda** для работников «odměňovaných mzdou» отменена с 1.1.2025 — остаётся только минимальная зарплата (**подтверждено**, ppropo.mpsv.cz XVIII.1). Отраслевого обязательного коллективного договора для автоперевозок не искал — **не подтверждено**.

### Шаблон оплаты (tes_rule_sets)

```sql
-- CZ · zákoník práce 262/2006 Sb., minimum 2026 — приближение (надбавки от průměrný výdělek считаются от ставки)
insert into public.tes_rule_sets (
  company_id, name, valid_from, base_hourly_cents, daily_regular_minutes, overtime_basis,
  weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only,
  overtime1_minutes, overtime1_bps, overtime2_bps, night_start, night_end, night_cents, night_bps,
  saturday_bps, sunday_bps, holidays_as_sunday, holiday_bps, availability_bps, min_paid_minutes, note, currency,
  country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents, min_hourly_floor
) values (
  null, 'CZ · Zákoník práce — minimum 2026 (přibližně)', date '2026-01-01', 13440, 480, 'WEEK',
  2400, null, false,
  1440, 2500, 2500, '22:00', '06:00', 0, 1000,
  1000, 1000, false, 10000, 10000, 0,
  'Přibližně: příplatky § 114 (přesčas 25 %), § 116 (noc 10 %), § 118 (sobota a neděle 10 %) se počítají z průměrného výdělku, zde ze sazby. Svátek: náhradní volno, nebo po dohodě příplatek alespoň 100 % (§ 115).',
  'CZK', 'CZ', 'CZ_ZP_MIN', 'LEGAL',
  'Zákon č. 262/2006 Sb., zákoník práce, § 78 odst. 1 písm. j), § 79, § 114–116, § 118; minimální mzda 22 400 Kč / 134,40 Kč (sdělení MPSV č. 356/2025 Sb.), od 1.1.2027 24 900 Kč / 148,30 Kč (sdělení č. 171/2026 Sb.).',
  2240000, 2240000,
  '[{"from": "2026-01-01", "cents": 13440}, {"from": "2027-01-01", "cents": 14830}]'::jsonb
);
```

`overtime1_minutes = 1440` повторяет AT-шаблон (недельный режим). Субботняя надбавка 10 % — особенность CZ (в AT/LU её нет).

### Праздники (zákon 245/2000 Sb. § 1–3 — **подтверждено**)

Státní svátky: 1.1, 8.5, 5.7, 6.7, 28.9, 28.10, 17.11. Ostatní svátky: 1.1 (Nový rok), **Velký pátek**, **Velikonoční pondělí**, 1.5, 24.12, 25.12, 26.12. Все — dny pracovního klidu (§ 3). Významné dny — рабочие (§ 4 odst. 2). Перенос праздника с выходного законом не предусмотрен.

```ts
case 'CZ':
  days = [`${y}-01-01`, addDays(e, -2), addDays(e, 1), `${y}-05-01`, `${y}-05-08`, `${y}-07-05`, `${y}-07-06`,
    `${y}-09-28`, `${y}-10-28`, `${y}-11-17`, `${y}-12-24`, `${y}-12-25`, `${y}-12-26`];
  break;
```

Комментарий в шапку: `CZ: zákon 245/2000 Sb. § 1–2 (13 дней; Velký pátek с 2016), zakonyprolidi.cz 03.12.2026.` (Год введения Velký pátek — по памяти, **не подтверждено**.)

### Туземное стравное 2026 (vyhláška MPSV 573/2025 Sb. § 2, ve znění 78/2026 и 175/2026 — **подтверждено**)

| Длительность поездки в календарный день | Минимум (§ 163 ZP, частный работодатель) | Госсектор (§ 176) |
|---|---|---|
| 5–12 ч | **155 Kč** | 155–185 Kč |
| > 12 до 18 ч | **236 Kč** | 236–284 Kč |
| > 18 ч | **370 Kč** | 370–442 Kč |

Бесплатная еда снижает стравное на 70 / 35 / 25 % за каждое питание по тем же полосам (§ 163 odst. 2); работодатель может договорить меньшее снижение (odst. 3). Поездка через полночь — можно считать вместе, если выгоднее работнику (odst. 4). Новеллы 78/2026 (с 1.6.2026) и 175/2026 (с 1.10.2026) меняли только цены топлива — дизель 44,50 Kč/л, бензин 95 — 41,80 Kč/л; ставка за км легкового авто 5,90 Kč. Туземное стравное на 2027 — вyhláška не найдена.

### Зарубежное стравное 2026 (vyhláška MF č. 489/2025 Sb., účinnost 1.1.2026 — **подтверждено**)

Правило § 170 ZP (**подтверждено**):
- ставка — по стране, где работник **провёл больше всего времени в календарный день** (odst. 2); работодатель может снизить базовую ставку не ниже **75 %** (odst. 2);
- время за пределами ČR в календарный день: **> 18 ч — 100 %**, **> 12 до 18 ч — 2/3**, **1–12 ч — 1/3** (или > 5 ч, если за чешскую часть поездки положено туземное стравное), **< 1 ч — 0** (odst. 3); несколько выездов в день суммируются (odst. 4);
- бесплатное питание: −70 % (при 1/3), −35 % (при 2/3), −25 % (при полной) за каждое (odst. 5);
- **kapesné** — по желанию работодателя до 40 % зарубежного стравного (§ 180).

```sql
-- allowance_rule_sets: CZ · zahraniční stravné 2026 (правило CZ_ABROAD; до него — GENERIC, только полные дни)
insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
values (null, 'CZ · Stravné a zahraniční stravné 2026', 'CZ', 'CZ_ZP_STRAVNE', date '2026-01-01', 'CZK', 'CZ_ABROAD',
  '{"abroadBands": [{"overMin": 1080, "bps": 10000}, {"overMin": 720, "bps": 6667}, {"atLeastMin": 60, "bps": 3333}],
    "abroadMealCutBps": {"3333": 7000, "6667": 3500, "10000": 2500},
    "domesticBands": [{"fromMin": 300, "toMin": 720, "cents": 15500}, {"overMin": 720, "toMin": 1080, "cents": 23600}, {"overMin": 1080, "cents": 37000}],
    "domesticMealCutBps": [7000, 3500, 2500], "minEmployerBps": 7500, "kapesneMaxBps": 4000}'::jsonb,
  'LEGAL', 'Zákoník práce § 163, § 170, § 180; vyhláška MPSV č. 573/2025 Sb. (tuzemské stravné), vyhláška MF č. 489/2025 Sb. (základní sazby zahraničního stravného 2026).');

insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents) values
  -- день в ČR > 18 ч
  (v_set, 'CZ', 'CZK', 37000, null),
  (v_set, 'DE', 'EUR', 5000, null), (v_set, 'AT', 'EUR', 4500, null), (v_set, 'PL', 'EUR', 5000, null),
  (v_set, 'SK', 'EUR', 4000, null), (v_set, 'HU', 'EUR', 5000, null), (v_set, 'NL', 'EUR', 5000, null),
  (v_set, 'BE', 'EUR', 5000, null), (v_set, 'FR', 'EUR', 5000, null), (v_set, 'IT', 'EUR', 5500, null),
  (v_set, 'DK', 'EUR', 6500, null), (v_set, 'SE', 'EUR', 6500, null), (v_set, 'FI', 'EUR', 6500, null),
  (v_set, 'LT', 'EUR', 4500, null), (v_set, 'LV', 'EUR', 4500, null), (v_set, 'EE', 'EUR', 4500, null),
  (v_set, 'RO', 'EUR', 4500, null), (v_set, 'LU', 'EUR', 5500, null), (v_set, 'ES', 'EUR', 5000, null),
  (v_set, 'CH', 'CHF', 7500, null), (v_set, 'SI', 'EUR', 4000, null), (v_set, 'HR', 'EUR', 5000, null),
  (v_set, 'BG', 'EUR', 4500, null), (v_set, 'NO', 'EUR', 6500, null), (v_set, 'GB', 'GBP', 4500, null),
  (v_set, 'UA', 'EUR', 4500, null), (v_set, 'TR', 'EUR', 5000, null), (v_set, 'RS', 'EUR', 4000, null);
```

Все суммы в EUR, кроме **CH — 75 CHF** и **GB — 45 GBP** (в вyhlášce своя валюта). Отели в чешском праве — возмещение по документам (§ 171), лимита в таблице нет → `hotel_limit_cents = null`.

**2027 — проект MF** (finance.cz 16.10.2026, вторичный; вyhláška на 3.12.2026 не найдена — **не подтверждено**): DK 65 → **70 EUR**, SK 40 → **45 EUR**, SI 40 → **45 EUR**, RS 40 → 45 EUR, GB 45 → 50 GBP, прочие территории 35 → 40 EUR; DE, AT, PL, HU, NL, BE, FR, IT, SE, FI, LT, LV, EE, RO, LU, ES, CH, HR — без изменений. Добавить строки с `valid_from 2027-01-01` только после публикации в Sbírce.

Налоги: стравное частного работодателя без налога в пределах § 6 odst. 7 písm. a) ZDP — **не проверено**.

**Командирование** (2020/1057): международные перевозки между двумя странами, транзит и до двух доп. операций при двусторонней — не командирование; каботаж и cross-trade — командирование, декларация в IMI (postingdeclaration.eu). Чешская национальная минимальная ставка для иностранного водителя на каботаже — минимальная мзда 134,40 Kč/ч (**не подтверждено**, что других чешских минимумов нет).

### Соседи (allowanceDays.ts)

```ts
/* Чехия (03.12.2026): границы с DE, PL, SK, AT; HU — частый транзит через SK. */
CZ: ['DE', 'SK', 'PL', 'AT', 'HU'],
```

---

## 5. Электронные счета

| Пункт | Состояние | Статус |
|---|---|---|
| B2B внутри CZ | обязательной e-фактуры нет; срок законом не установлен; MF ведёт экспертные обсуждения, e-фактура может заменить kontrolní hlášení | **подтверждено** вторично (pravniprostor.cz, 23.11.2026, автор BDO) |
| B2G | госорганы принимают e-счёт по EN 16931 (директива 2014/55); правовая база и дата — **не подтверждено** | — |
| ISDOC | национальный XML-формат счёта, версия **6.0.2** (23.03.2022), поддержку ведёт **Ministerstvo vnitra ČR** | **подтверждено** isdoc.cz |
| Peppol | доступен через провайдеров, национального Peppol-органа нет — **не подтверждено** | — |
| ViDA | cross-border B2B e-счёт с 1.7.2030 | **подтверждено** вторично (та же статья) |
| Соседи | Словакия: структурированные счета B2B/B2G с 1.1.2027 через Peppol | **подтверждено** вторично (та же статья) |

Для RAHTIS: PDF-счёт законен; полезно — выгрузка **ISDOC** (её читает Money S3 Inbox; POHODA — **не подтверждено**) — раздел 8.

---

## 6. Проверка контрагента и ответственность заказчика

| Механизм | Суть | Статус |
|---|---|---|
| **Ручательство за НДС**, § 109 zákon 235/2004 Sb. (znění 01.01.2026) | плательщик-получатель ручается за неуплаченный НДС поставщика, если знал или должен был знать; презумпция — поставщик опубликован как **nespolehlivý plátce**, или оплата **на счёт, не опубликованный** финуправлением, или цена явно отклонена от обычной, или наличными сверх лимита | **подтверждено** |
| Проверка | Registr plátců DPH (ADIS): https://adisspr.mfcr.cz/dpr/DphReg — по DIČ, фильтр «nespolehlivý plátce», опубликованные счета | **подтверждено** (форма открыта) |
| Zvláštní způsob zajištění daně (§ 109a) | получатель может перечислить НДС прямо в finanční úřad — **не прочитано** | **не подтверждено** |
| Нелегальный труд иностранцев, zákon 435/2004 Sb. § 141a, 141b | заказчик по цепочке субподряда (и посредник) ручается за штраф и за долг по зарплате нелегально работавшему иностранцу, если знал или при должной тщательности должен был знать | **подтверждено** |
| Общая цепная ответственность за зарплату водителя (как NL BW 7:616a) | не найдено | **не подтверждено** (отсутствие) |
| Лицензия перевозчика | koncese silniční motorové dopravy; публичная часть **RPSD** (Rejstřík podnikatelů v silniční dopravě, Ministerstvo dopravy): https://rpsd.mdcr.cz/ — перевозчики «velká doprava» и odpovědní zástupci | **подтверждено** (portal.gov.cz) |
| Insolvence | ISIR: https://isir.justice.cz/isir/common/index.do | ссылка рабочая |

Для `chainChecks.ts`:

```ts
if (c === 'CZ') {
  return [
    { id: 'CZ_ARES', url: id ? `https://ares.gov.cz/ekonomicke-subjekty?ico=${id.padStart(8, '0')}` : 'https://ares.gov.cz/', earthworks: false },
    { id: 'CZ_VAT_RELIABILITY', url: 'https://adisspr.mfcr.cz/dpr/DphReg', earthworks: false },   // nespolehlivý plátce + zveřejněný účet (§ 109 ZDPH)
    { id: 'CZ_INSOLVENCY', url: 'https://isir.justice.cz/isir/common/index.do', earthworks: false },
    { id: 'CZ_LICENCE', url: 'https://rpsd.mdcr.cz/', earthworks: false },
    { id: 'CZ_POSTING', url: 'https://www.postingdeclaration.eu', earthworks: false },
  ];
}
```

Для `shipper-docs/model.ts` `DOC_NAMES.CZ` (названия — **не подтверждено** по первоисточнику):

```ts
CZ: {
  REGISTER_EXTRACT: 'Výpis z obchodního rejstříku (justice.cz) nebo z živnostenského rejstříku',
  TAX_DEBT_CERTIFICATE: 'Potvrzení o bezdlužnosti (finanční úřad)',
  VAT_CERTIFICATE: 'Výpis z registru plátců DPH (ADIS) / osvědčení o registraci k DPH',
},
```

---

## 7. Грунт и отходы (wasteDocs.ts, registrations.ts)

Закон: **zákon č. 541/2020 Sb., o odpadech** (znění 01.07.2025) — **подтверждено**.

| Вопрос | Правило | Статус |
|---|---|---|
| Когда грунт — не отход | незагрязнённая zemina, использованная в естественном состоянии **на той же стройке**, где вынута, — вне закона (§ 2 odst. 1 písm. e) | **подтверждено** |
| Любая перевозка отхода (и 17 05 04) | перевозчик: сообщить водителю, что везёт отход; дать **doklad** с видом и категорией отхода, владельцем отхода и zařízení/provozovnou назначения, doklad едет с грузом всю дорогу (§ 46 odst. 2 písm. a, b); хранить документы **5 лет** (§ 46 odst. 1 c); перевозка по ČR не дольше 48 ч (odst. 3) | **подтверждено** |
| Маркировка | две белые светоотражающие таблички 40 × 30 см с чёрной буквой **«A»** высотой 20 см (спереди и сзади; у сцепки — на прицепе); не для M1/N1 | **подтверждено** vyhláška 273/2021 Sb. § 17 |
| Опасный (17 05 03*) | odesilatel **до начала** перевозки подаёт **ohlašovací list** в ISPOP (модуль **SEPNO**) на каждую перевозку в одно место выгрузки; к грузу — бумажный doklad с номером ohlašovacího listu; příjemce подтверждает в течение 3 рабочих дней; перевозка ≤ 48 ч (§ 78, § 79) | **подтверждено** |
| Регистрация перевозчика | **dopravce odpadu** (§ 3: перевозчик для чужих нужд, который не původce и не везёт в своё zařízení) обязан **ohlásit zahájení činnosti** до начала (§ 95 odst. 1); проверяет **krajský úřad** по месту сидла, у иностранного — **Magistrát hl. m. Prahy** (§ 96 odst. 1). Разрешения (povolení) не нужно — только ohlášení | **подтверждено** |
| Канал подачи | ISPOP — https://www.ispop.cz ; публичный список dopravců в ISOH — **не подтверждено** | частично |

Для `wasteDocs.ts`: `CZ` → неопасный — `PRINT` («Doklad o přepravě odpadu», law «Zákon č. 541/2020 Sb., § 46 odst. 2»); опасный — `STATE` (`{ name: 'ISPOP / SEPNO', url: 'https://www.ispop.cz' }`, «Ohlašovací list pro přepravu nebezpečných odpadů», law «Zákon č. 541/2020 Sb., § 78 a 79»). В заметке — про таблички «A». Для `registrations.ts`: `CZ: 'Ohlášení činnosti dopravce odpadů (krajský úřad, § 95 zákona č. 541/2020 Sb.)'`; формат номера (IČZ/IČP?) — **не подтверждено**, без проверки формата.

---

## 8. Бухгалтерские программы (programs.ts)

| Программа | Что задокументировано | Статус |
|---|---|---|
| **POHODA** (Stormware) | XML API (импорт/экспорт; также CSV, PDF), XSD — напр. https://www.stormware.cz/xml/schema/version_2/invoice.xsd ; сервер — POHODA mServer | **подтверждено** stormware.cz/xml |
| **Money S3** (Seyfor) | XML-переносы в нативном формате без модуля; свои шаблоны — модуль **XMLDE**; XSD в Data/XMLDE/Schemas и на сайте; Inbox читает **ISDOC**, ZUGFeRD/Factur-X | **подтверждено** money.cz/navod/s3xmlde (ISDOC — вторично) |
| Money S4/S5 | не исследовано | — |
| **ABRA Flexi** | REST API (документация podpora.flexibee.eu) | страница открыта (200), содержание **не прочитано** |
| **Helios** (Asseco) | открытой документации формата не нашёл | **не подтверждено** |

```ts
{
  countries: ['CZ'],
  programs: [
    { code: 'POHODA', name: 'POHODA' },
    { code: 'MONEY_S3', name: 'Money S3' },
    { code: 'ABRA_FLEXI', name: 'ABRA Flexi' },
    { code: 'HELIOS', name: 'Helios' },
  ],
},
```

---

## 9. Места водителя, экстренные номера, терминалы

- **383 точки CZ** в `data/driver-places/source/Грузовые стоянки Европы — обогащённая база.csv` (Fueling 187, Parking 109, Fueling/Truck Stop 35, Rest Area 34, Parking/Rest Area 12, Truck Stop/Rest Area 6). Отбор — по коридорам D1, D5, D8, D11, D2, D35, D46/D1 Ostrava (правило — решение продукта). Миграция: `driver_places_country_check` + `'CZ'`.
- **Экстренные номера** (portal.gov.cz, **подтверждено**): **112** единый; **150** hasiči; **155** záchranná služba; **158** Policie ČR; **156** městská policie. Бесплатно, круглосуточно.
- **Интермодальные терминалы** (адреса — **не подтверждено**, страница metrans.eu/terminals отдала 404): METRANS Praha-Uhříněves (офис Podleská 926/5, 104 00 Praha 10 — по вторичным), Přerov, Česká Třebová, Ostrava, Zlín (Lípa nad Dřevnicí); порт Mělník; ČD-DUSS Lovosice. Перед выкладкой сверить по сайтам операторов.

---

## 10. Дорожный сбор (mýtné)

Источник: nařízení vlády č. 240/2014 Sb., přílohy 1 и 2 в редакции **NV č. 327/2025 Sb.**, účinnost **1.1.2026** — **подтверждено** (текст NV на zakonyprolidi.cz). Электронное mýtné для машин > 3,5 т на платных участках dálnic и silnic I. třídy; ставка по **массе** (3,5–7,5 / 7,5–12 / ≥ 12 т), **числу осей** (2, 3, 4, 5+), классу **Euro** и **CO₂**. Kč/км без НДС (НДС к mýtné — **не подтверждено**).

≥ 12 т, Kč/км:

| Класс | Дорога | 2 оси | 3 оси | 4 оси | 5+ осей |
|---|---|---|---|---|---|
| Euro 0–IV | dálnice | 3,5346 | 4,6346 | 5,8656 | 6,8939 |
| Euro V/EEV | dálnice | 3,0697 | 4,0906 | 5,3935 | 6,4536 |
| Euro VI, CO₂ 1 | dálnice | 2,8340 | 3,7433 | 4,9285 | **5,9644** |
| Euro VI, CO₂ 2 | dálnice | 2,8171 | 3,7221 | 4,8914 | 5,9201 |
| Euro VI, CO₂ 3 | dálnice | 2,8001 | 3,7009 | 4,8544 | 5,8759 |
| Euro VI, CO₂ 4 | dálnice | 2,6644 | 3,5313 | 4,5576 | 5,5217 |
| ZE (CO₂ 5) | dálnice | 2,2871 | 3,0725 | 3,8990 | 4,7262 |
| Euro 0–IV | I. třída | 2,4169 | 3,1333 | 3,9604 | 4,5804 |
| Euro V/EEV | I. třída | 1,9520 | 2,5893 | 3,4883 | 4,1401 |
| Euro VI, CO₂ 1 | I. třída | 1,7163 | 2,2420 | 3,0233 | **3,6509** |
| Euro VI, CO₂ 2 | I. třída | 1,6994 | 2,2208 | 2,9862 | 3,6066 |
| Euro VI, CO₂ 3 | I. třída | 1,6824 | 2,1996 | 2,9492 | 3,5624 |
| Euro VI, CO₂ 4 | I. třída | 1,5467 | 2,0300 | 2,6524 | 3,2082 |
| ZE (CO₂ 5) | I. třída | 1,1694 | 1,5712 | 1,9938 | 2,4127 |

3,5–7,5 т, Euro VI CO₂ 1: dálnice 0,8220 / 1,0145 / 1,5465 / 1,7983; I. třída 0,5784 / 0,7404 / 1,1405 / 1,3720. 7,5–12 т, Euro VI CO₂ 1: dálnice 1,3153 / 1,7363 / 2,3885 / 2,8853; I. třída 0,8892 / 1,1631 / 1,6628 / 2,0017. Полные строки — в тексте NV 327/2025.

Форма для `tolls.ts` (ставки в десятитысячных кроны, чтобы не терять знаки; валюта CZK):

```ts
/* CZ: NV 240/2014 Sb. přílohy 1, 2 ve znění NV 327/2025 Sb., od 1.1.2026; ≥ 12 т, Kč/км × 10 000; оси [2, 3, 4, 5+]. */
const CZ_PERIOD: Period = { from: '2026-01-01', to: '2027-06-30' };   // повышение с 1.7.2027 — проект
type CzRoad = 'D' | 'I';
const CZ_2026_HEAVY: Record<CzRoad, Record<'E4' | 'E5' | 'E6' | 'CO2_2' | 'CO2_3' | 'CO2_4' | 'ZE', [number, number, number, number]>> = {
  D: { E4: [35346, 46346, 58656, 68939], E5: [30697, 40906, 53935, 64536], E6: [28340, 37433, 49285, 59644],
       CO2_2: [28171, 37221, 48914, 59201], CO2_3: [28001, 37009, 48544, 58759], CO2_4: [26644, 35313, 45576, 55217], ZE: [22871, 30725, 38990, 47262] },
  I: { E4: [24169, 31333, 39604, 45804], E5: [19520, 25893, 34883, 41401], E6: [17163, 22420, 30233, 36509],
       CO2_2: [16994, 22208, 29862, 36066], CO2_3: [16824, 21996, 29492, 35624], CO2_4: [15467, 20300, 26524, 32082], ZE: [11694, 15712, 19938, 24127] },
};
```

**В евро** (курс ČNB 02.12.2026: **24,335 CZK/EUR** — **подтверждено**, denni_kurz.txt): ≥ 12 т Euro VI CO₂ 1 — dálnice 0,117 / 0,154 / 0,203 / **0,245 €/км**, I. třída 0,071 / 0,092 / 0,124 / **0,150 €/км**. В справочнике хранить кроны и пересчитывать по курсу дня (`FxConvert`), а не евро константой.

**2027**: проект повышения с **1.7.2027** (компоненты: CO₂ +70,7 %, воздух +34,8 %, содержание +5,8 %, шум без изменений; дальше — с 1.1.2028) в межведомственном согласовании, правительство не утвердило (ekonomickydenik.cz 23.10.2026 — **подтверждено** как статус, текст проекта не читал). До утверждения `to: '2027-06-30'`, потом null.

---

## 11. Открытые вопросы (по важности)

1. **Миграция `currency_code` + CZK** — и решить, как отчёт смешивает CZK-оплату и EUR-суточные (суточные за границей законно в валюте вyhlášky).
2. **Правило `CZ_ABROAD`**: доли 1/3–2/3–1 по времени за пределами ČR и страна «большей части дня» — нужно время пересечения границы, а не только последняя страна дня.
3. **Надбавки от průměrný výdělek** — показывать предупреждение «приблизительно», как у AT.
4. **NV 589/2006 Sb.** (рабочее время в транспорте) и отраслевой KS для перевозок — прочитать.
5. **Zahraniční stravné 2027** — дождаться публикации вyhlášky (проект: DK 70, SK 45, SI 45, GB 50 GBP), туземное 2027 — новая вyhláška MPSV.
6. **Mýtné 2027** — следить за NV (повышение с 1.7.2027); НДС на mýtné; нужен ли перевод в евро в `tolls.ts` или своя валюта.
7. **IČO** — найти официальное описание контрольной цифры (ČSÚ/ARES); правило rodného čísla «остаток 10 → 0».
8. **B2G e-счета** — правовая база и обязательность ISDOC/EN 16931; выгрузка ISDOC 6.0.2 из счёта RAHTIS.
9. **Регистрация dopravce odpadu** — номер в ohlášení (что печатать в документе), публичный список.
10. **Терминалы и стоянки** — адреса с сайтов операторов; отбор 383 точек по коридорам.
11. Номерной знак, телефонный формат, PSČ 1–7 — сверить по официальным источникам; тексты на cs — вычитать носителем (правило памяти).

## Источники (открыты в этой сессии)

- ARES REST: https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/45274649 (и 00177041, 28196678; `ekonomicke-subjekty-vr/28196678`)
- VIES REST: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/CZ/vat/45274649
- Zákon 235/2004 Sb. (DPH) § 47, § 109: https://www.zakonyprolidi.cz/cs/2004-235
- Zákon 280/2009 Sb. (daňový řád) § 130: https://www.zakonyprolidi.cz/cs/2009-280
- Zákon 133/2000 Sb. § 13 (rodné číslo): https://www.zakonyprolidi.cz/cs/2000-133
- Vyhláška 209/2018 Sb. § 5, § 6: https://www.zakonyprolidi.cz/cs/2018-209
- Zákoník práce 262/2006 Sb. § 78, 79, 114–118, 163, 170, 180: https://www.zakonyprolidi.cz/cs/2006-262
- Zákon 245/2000 Sb. (svátky): https://www.zakonyprolidi.cz/cs/2000-245
- Minimální mzda 2026/2027: https://ppropo.mpsv.cz/XVIII1Minimalnimzdaanejnizsiurov
- Vyhláška 573/2025 Sb. (tuzemské stravné 2026): https://ppropo.mpsv.cz/Vyhlaska_573_2025
- Vyhláška 489/2025 Sb. (zahraniční stravné 2026): https://ppropo.mpsv.cz/Vyhlaska_489_2025
- Проект зарубежного стравного 2027 (вторичный): https://www.finance.cz/clanky/zahranicni-stravne-se-v-roce-2027-zmeni-podivejte-se-na-prehled-sazeb/
- Zákon 435/2004 Sb. § 141a, 141b: https://www.zakonyprolidi.cz/cs/2004-435
- Zákon 541/2020 Sb. (odpady) § 2, 3, 46, 78, 79, 95, 96: https://www.zakonyprolidi.cz/cs/2020-541
- Vyhláška 273/2021 Sb. § 17 (таблички «A»): https://www.zakonyprolidi.cz/cs/2021-273
- NV 327/2025 Sb. (mýtné 2026): https://www.zakonyprolidi.cz/cs/2025-327
- Проект mýtné 2027 (вторичный): https://ekonomickydenik.cz/zvyseni-myta-dopravci-zakaznici/
- Курс ČNB: https://www.cnb.cz/cs/financni-trhy/devizovy-trh/kurzy-devizoveho-trhu/kurzy-devizoveho-trhu/denni_kurz.txt
- RPSD: https://portal.gov.cz/sluzby-vs/zverejneni-udaju-z-rpsd-S1433 , https://rpsd.mdcr.cz/
- Registr plátců DPH: https://adisspr.mfcr.cz/dpr/DphReg
- E-фактуры (вторичный): https://pravniprostor.cz/clanky/financni-pravo/slovensko-od-ledna-konci-s-fakturami-v-pdf-cesko-o-e-fakturaci-teprve-zacina-jednat ; ISDOC: https://www.isdoc.cz/
- POHODA XML: https://www.stormware.cz/xml/ ; Money S3 XML: https://money.cz/navod/s3xmlde/
- Экстренные номера: https://portal.gov.cz/sluzby-vs/112-150-155-a-158-S2824
