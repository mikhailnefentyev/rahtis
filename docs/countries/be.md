# Бельгия (BE) — исследование для пакета страны RAHTIS

Дата: 25.11.2026. Код не менялся. Метки: **подтверждено** — прочитано в первоисточнике (или проверено на живом сервисе) в этой сессии; **не подтверждено** — по вторичным источникам или по памяти, перед выкладкой сверить.

Как устроена страна в коде (прочитано): `src/lib/country/index.ts` (CountryPack), `src/lib/fleet/mass.ts`, `src/lib/pay/allowances.ts` + `src/lib/driverPay.ts` (праздники по странам), `src/lib/sites/wasteDocs.ts` (SITE_COUNTRIES), `src/lib/parts/sources.ts`, `src/lib/invoices/freightVat.ts`, `src/lib/sites/invoice.ts` (STANDARD_VAT_BPS, paymentReference), `src/lib/verification/items.ts` (tilaajavastuu), `data/driver-places/README.md`, миграции `20261116100000_romania.sql` (образец добавления страны), `20261124150000_stop_timezone_europe.sql`.

---

## 1. Сводка

### Можно включить как есть (только запись в пакете + миграция по образцу Румынии)

| Что | Состояние |
|---|---|
| Номер компании (ondernemingsnummer / numéro d'entreprise), mod 97 | алгоритм простой, проверен на Proximus и AB InBev; **подтверждено** (KBO, VIES) |
| НДС-номер = `BE` + 10 цифр номера компании, VIES отдаёт название и адрес | **подтверждено** живым запросом VIES REST (AB InBev) |
| Часовой пояс точки `Europe/Brussels` | уже есть в `COUNTRY_TZ` и в SQL `app.stop_timezone` (миграция 20261124150000) — ничего делать не нужно |
| Валюта EUR | по умолчанию `app.country_currency` → EUR, домен `currency_code` не трогать |
| Телефон +32, индекс 4 цифры | как NO/DK; `normalizeIntlPhone` уберёт национальный «0» |
| `app.business_id_ok` | общий шаблон для не-FI (`^[A-Z0-9][A-Z0-9-]{1,19}$`) пропускает 10 цифр — менять не нужно |
| Места водителя | 299 точек BE в уже лежащем наборе «Грузовые стоянки Европы — обогащённая база.csv»; широта 49,55–51,48 — в пределах `driver_places_lat_check` (43–72); нужен только `country` в CHECK |
| Адреса | BE уже в `ADDRESS_COUNTRIES` |

### Нужны изменения продукта (по важности)

1. **Peppol (e-facturation / e-facturatie) — блокер для бельгийского перевозчика.** С 1.1.2026 счёт между двумя бельгийскими плательщиками НДС — только структурированный электронный (Peppol). Официальная страница прямо: «L'envoi d'une facture en PDF par e-mail ou via une plateforme ne suffira donc plus» (**подтверждено**). Наш PDF-счёт «от имени перевозчика» бельгийскому заказчику законным счётом не будет. Нужна отправка UBL Peppol BIS Billing 3.0 через точку доступа (access point) или хотя бы выгрузка UBL для бухгалтерской программы перевозчика. Подробно — раздел 5.
2. **Языки интерфейса nl и fr.** В `src/lib/i18n/config.ts` их нет (`fi, en, sv, et, lv, lt, pl, de, ru, ro`). Без них Бельгия — как Румыния до перевода: `marketed: false`. Плюс водители: в CHECK `drivers_languages_known` / `vehicles_languages_known` нет `NL`, `FR` (и `BG`, частого у бельгийских перевозчиков).
3. **Шаблон оплаты PC 140.03 (Paritair Comité / Commission paritaire 140.03).** Движок считает центы, а бельгийские ставки — 4 знака после запятой (14,9255 €/ч); отдельная ставка «temps de disponibilité» (99 % базы); ночная надбавка — фиксированная сумма в час (1,8870 €) с 20:00; суточные считаются «по начатым 24 часам» от выезда, а не по календарным дням. Нужны новый тип правила суточных `BE_SEJOUR` и бельгийские праздники в `countryHolidays`. Раздел 4.
4. **Массы с регионами.** Бельгия — это три правила: общее 44 т (AR 15.03.1968 art. 32bis), Валлония 50 т при условиях (с 1.5.2018), Фландрия 48/50 т при условиях (с 6.12.2021) и LZV/écocombi 60 т (пилот до 30.6.2027). Плюс двухосный грузовик 19 т (не 18), ведущая ось 12 т. Нужен `case 'BE'` и классы дорог. Раздел 3.
5. **Документ на грунт — три региона, две госсистемы.** Фландрия: Grondbank (grondverzettoelating/grondtransportmelding + vrachtbon на каждый рейс); Валлония: Walterre (Document de Transport, ≥ 20 м³); Брюссель: Brudalex 3.0. Режим `STATE` в `wasteDocs.ts`, регион объекта — новый параметр. Раздел 7.
6. **Проверка субподрядчика по-бельгийски** вместо tilaajavastuu: KBO активна, VIES, лицензия на перевозку (FPS Mobilité), для земляных работ — «Check obligation de retenue / Check inhoudingsplicht» (art. 30bis ONSS-wet и art. 402 WIB/CIR), для иностранных субподрядчиков — декларация командирования IMI. Раздел 6.
7. **Ошибка, найденная попутно (касается и без Бельгии):** в `src/lib/invoices/freightVat.ts` множество `EU` = `FI, SE, DK, EE, LV, LT, PL, DE, RO`. Финский перевозчик, выставляющий счёт бельгийскому (или нидерландскому, французскому…) клиенту, получит пометку «вне ЕС» вместо reverse charge с проверкой номера `BE…`. Нужен полный список стран ЕС. Также в `STANDARD_VAT_BPS` нет `BE: 2100`.
8. **Платёжная ссылка.** Сейчас не-FI получает RF-ссылку (ISO 11649) — для Бельгии допустимо. Бельгийцам привычнее «structured communication» OGM/VCS `+++123/4567/89002+++` (10 цифр + 2 контрольные mod 97) — желательно (**не подтверждено**: правило Febelfin не читалось).
9. **Дорожный сбор Viapass** — для расчёта себестоимости рейса (раздел 10).

### Риски

- **Язык документов во Фландрии** (**не подтверждено**): Taaldecreet 19.07.1973 требует нидерландского для документов, предписанных законом, у работодателей с местом деятельности во Фландрии; судебная практика относит сюда счета. Двуязычный/английский счёт фламандского перевозчика может быть оспорим. Проверить до выкладки.
- **Штрафы за Peppol**: 1 500 / 3 000 / 5 000 € за повторные нарушения (AR 8.07.2025) — **не подтверждено** (только вторичные источники); толерантный период закончился 31.3.2026 (**подтверждено** заголовком новости на efacture.belgium.be «Fin de la période de tolérance», 07.04.2026).
- **Тарифы PC 140.03** взяты из сводки профсоюза ACV-CSC Transcom (сами CCT на public-search.werk.belgie.be не прочитаны) — цифры совпадают с 2025 + 2,18 %, но формально это вторичный источник.
- **Ночная надбавка**: CCT 2026 меняла окно 20:00–06:00 → 23:00–06:00 для новых работников, затем (сентябрь 2026) по данным CSC вернула 20:00. **не подтверждено** по тексту CCT.
- **VIES для BE**: на Proximus вернул `MS_MAX_CONCURRENT_REQ` (перегрузка бельгийского узла), на AB InBev — валидно. Нужен повтор при этой ошибке, а не «номер недействителен».
- Номера компаний с первой цифрой **1** (новая серия KBO) — **не подтверждено** в первоисточнике; регулярку лучше открыть для `[01]`.

---

## 2. countryPackage

```json
{
  "countryPackage": {
    "code": "BE",
    "eu": true,
    "timeZone": "Europe/Brussels",
    "currency": "EUR",
    "vatStandardBps": 2100,
    "businessId": {
      "label": "Ondernemingsnummer / Numéro d'entreprise (KBO/BCE)",
      "labels": {
        "nl": "Ondernemingsnummer (KBO)",
        "fr": "Numéro d'entreprise (BCE)",
        "de": "Unternehmensnummer (ZDU)",
        "en": "Enterprise number (CBE)"
      },
      "example": "0417497106",
      "display": "0417.497.106",
      "normalize": "убрать префикс BE, точки, пробелы; 9 цифр → дописать ведущий 0 (старые номера писали без него)",
      "regex": "^[01]\\d{9}$",
      "checksum": {
        "algorithm": "mod 97: 97 − (первые 8 цифр mod 97) = последние 2 цифры",
        "workedExamples": [
          { "company": "PROXIMUS NV van publiek recht", "number": "0202.239.951", "body": "02022399", "mod97": 46, "check": "97 − 46 = 51", "ok": true, "source": "KBO Public Search — карточка открыта 25.11.2026" },
          { "company": "NV Anheuser-Busch InBev", "number": "0417.497.106", "body": "04174971", "mod97": 91, "check": "97 − 91 = 6 → 06", "ok": true, "source": "VIES REST 25.11.2026: isValid=true, name «NV Anheuser-Busch InBev», address «Grote Markt 1, 1000 Brussel»" }
        ],
        "status": "алгоритм — не подтверждено официальной страницей SPF Économie (только вторичные), но сходится на двух реальных номерах"
      },
      "note": "Номер, начинающийся с 2, — vestigingseenheid / unité d'établissement (филиал), не компания: отклонять с подсказкой (не подтверждено)"
    },
    "vatFromBusinessId": "BE + 10 цифр, например BE0417497106",
    "vies": { "registry": "VIES", "returnsNameAddress": true, "retryOn": ["MS_MAX_CONCURRENT_REQ", "MS_UNAVAILABLE"] },
    "registryUrl": "https://kbopub.economie.fgov.be/kbopub/toonondernemingps.html?ondernemingsnummer={id}",
    "registryUrlFr": "https://kbopub.economie.fgov.be/kbopub/toonondernemingps.html?lang=fr&ondernemingsnummer={id}",
    "registryOpenData": "https://kbopub.economie.fgov.be/kbo-open-data (ежемесячный CSV + файл изменений, нужна регистрация; Public Search Web Service — там же)",
    "registryHints": [
      "KBO/BCE Public Search: статус (Actief/Actif), форма, дата начала, btw/TVA-статус, NACE",
      "Лицензия на перевозку грузов (vergunning / licence de transport) — FPS Mobilité; заказчик обязан проверить её у субподрядчика (SIRS, guidelines Transport 2024)",
      "Check inhoudingsplicht / Check obligation de retenue — https://www.checkobligationderetenue.be (по номеру KBO)"
    ],
    "phonePrefix": "+32",
    "phoneNote": "национальный 0 (02…, 04xx мобильные) в международном виде убирается: +32 4xx xx xx xx",
    "postcode": "\\b[1-9]\\d{3}\\b",
    "postcodeNote": "1000–9999; 1000–1299 Брюссель. Как у NO/DK — может совпасть с номером дома, город отделять по последнему совпадению",
    "enabled": true,
    "marketed": false,
    "marketedNote": "true только после nl/fr интерфейса и Peppol",
    "driverLanguage": "NL",
    "driverLanguageNote": "NL — 3 региона из 3 не совпадают: Фландрия nl, Валлония fr, Брюссель fr/nl, восточные кантоны de. Пакет даёт одно значение: NL по умолчанию, FR — по индексу 1300–1499 и 4000–7999 (Валлония) — не подтверждено как правило продукта. Язык в DRIVER_LOCALES пока отсутствует.",
    "languages": ["nl", "fr", "de"],
    "foreignDriverLanguages": ["ro", "pl", "bg", "pt", "uk"],
    "sample": {
      "plate": "1-ABC-123",
      "city": "Antwerpen",
      "address": "Haven 1227, Scheldelaan 450, 2040 Antwerpen",
      "place": "Port of Antwerp-Bruges, Deurganckdok",
      "person": "Jan Peeters",
      "email": "jan@voorbeeld.be"
    }
  }
}
```

Примечания к значениям:
- Формат номерного знака `1-ABC-123` — **не подтверждено** (по памяти; знаки с 2010 года).
- 21 % — обычная ставка НДС Бельгии, транспорт грузов облагается по обычной ставке — **не подтверждено** в этой сессии (страница finances.belgium.be закрыта капчей), но общеизвестно.
- KBO-карточка Proximus: «Onderworpen aan btw sinds 1.1.1971», адрес Koning Albert II-laan 27, 1030 Schaarbeek — **подтверждено**.

---

## 3. Массы (форма mass.ts)

Источник: Arrêté royal du 15 mars 1968 portant règlement général sur les conditions techniques… (технический регламент), **art. 32bis**, консолидированный валлонский текст на Wallex: https://wallex.wallonie.be/eli/arrete/1968/03/15/1968031501/2023/10/30 — **подтверждено** (прочитаны пункты 1.6, 3.2.1–3.2.5). С шестой государственной реформы массы — компетенция регионов; базовые цифры art. 32bis одинаковы, регионы добавили свои отступления.

```ts
/* BE — AR 15.03.1968 art. 32bis (Wallex, версия 30.10.2023). */
const BE_RIGID: Record<number, number> = { 2: 19_000, 3: 26_000, 4: 32_000 };   // 3.2.1
const BE_TRAILER: Record<number, number> = { 2: 20_000, 3: 30_000 };             // 3.2.2.2–3.2.2.3 (прицеп с поворотной осью)
const BE_CENTER_AXLE = { 1: 10_000, 2: 18_000, 3: 24_000 };                      // 3.2.2.1 (одиночная/тандем/тридем)
```

| Сцепка | BE общая | Пункт | Примечание |
|---|---|---|---|
| Одиночный 2 оси | 19 000 | 3.2.1 | ЕС 18 т — у Бельгии больше |
| Одиночный 3 оси | 26 000 | 3.2.1 | + до 1 000 кг на альтернативное топливо |
| Одиночный 4 оси | 32 000 | 3.2.1 | |
| Тягач 2 + п/п 1 | 29 000 | 3.2.3 a | |
| Тягач 2 + п/п 2 | 39 000 | 3.2.3 b | + до 1 т zero-emission |
| Тягач 2 + п/п 3 | 43 000 мех. / 44 000 пневмо | 3.2.3 c | подвеска п/п решает → basis 'upper' |
| Тягач 3 + п/п 2 | 44 000 | 3.2.3 d | + до 1 т (альт. топливо) / 2 т (zero-emission) в интермодальной перевозке |
| Тягач 3 + п/п 3 | 44 000 | 3.2.3 e | то же |
| Грузовик 2 + прицеп 1 | 29 000 | 3.2.4 a | |
| Грузовик 2 + тандем ц.о. | 36 000 | 3.2.4 b | |
| Грузовик 2 + тридем ц.о. | 40 000 | 3.2.4 c | |
| Грузовик 2 + прицеп 2 | 39 000 | 3.2.4 d | |
| Грузовик 2 + прицеп 3 | 44 000 | 3.2.4 e | |
| Грузовик 3 + прицеп 1 | 36 000 | 3.2.4 f | |
| Грузовик 3 + тандем/тридем | 42 000 мех. / 44 000 пневмо | 3.2.4 g | |
| Грузовик 3 + прицеп 2 или 3 | 44 000 | 3.2.4 h, i | |

Оси (1.6): несущая 10 000, **ведущая 12 000** (ЕС 11 500); тандем ведущий 19 000 (E < 1,3 м) / 20 000 (1,3–1,8 м); тандем несущий 11–20 т по расстоянию и подвеске; тридем 21–27 т (пневмо 24–27). Допуск измерения 2 % на общую массу, 5 % на распределение по осям (1.4.3). Ретардер — до +500 кг (1.4.2.1).

Региональные отступления:

| Регион | Предел | Условия | Источник | Статус |
|---|---|---|---|---|
| Валлония | **50 000** | 3+3 (тягач+п/п) или грузовик ≥3 + прицеп ≥3; все оси пневмо; оси ≥ 1,3 м; тридем ≤ 25 т; бортовые датчики массы; тягач N3 Euro VI; EBS+AEB+ESC/RSC; дистанция 50 м до машин > 3,5 т; надбавки 1.4.2 не суммируются | AR 1968 art. 32bis п. 3.2.5 (AGW 29.03.2018, в силе с 1.5.2018), Wallex | **подтверждено** |
| Фландрия | **48 000**, CNG/LNG 49 000, zero-emission 50 000, +0,5 т ретардер/интермодаль | 3+3, без прицепа с поворотной/центральной осью; пневмо; оси ≥ 1,3 м; датчики массы; ACC; возраст тягача ≤ 5 лет (ZE ≤ 8), п/п ≤ 8 лет; оси п/п ≤ 25 т; мостовая формула 13 500 + 2 700 × расстояние (м) от 1-й оси тягача до последней оси п/п; дистанция 15 м | https://www.vlaanderen.be/mobiliteit-en-openbare-werken/vrachtverkeer/tonnageverhoging-voor-vrachtverkeer (в силе с 6.12.2021) | **подтверждено** (страница правительства; номер постановления не назван) |
| Фландрия | **LZV 60 000**, 25,25 м | пилот; продлён до 30.6.2027 решением Vlaamse Regering 24.04.2026 | https://www.vlaanderen.be/Decision/69EA0027C6D8AD17F5346093 | **подтверждено** (продление); сеть дорог и разрешение — **не подтверждено** |
| Валлония | VLL/écocombi 60 000, 25,25 м | пилот, AGW 1.12.2016 (версия до 17.12.2023 на Wallex) | Wallex 8014 | действует ли в 2026 — **не подтверждено** |
| Брюссель | 44 000 | своих отступлений не найдено | — | **не подтверждено** |

Предложение для кода: `MassCountry` + `'BE'`, `ROAD_CLASSES.BE = ['STANDARD', 'BE_WAL50', 'BE_VL50', 'LZV']`; без класса — 44 т `exact` для 3+2/3+3, `upper` для 2+3 и 3+тандем (подвеска); 50 т и 60 т — только по выбранному классу, всегда `upper` (условия по оборудованию мы не знаем).

---

## 4. Оплата водителя: PC 140.03 и суточные

### Правовая рамка

- Sous-commission paritaire 140.03 / Paritair subcomité 140.03 — транспорт и логистика за счёт третьих лиц (pour compte de tiers). Шкалы — минимум (CCT объявлены обязательными королевским указом). Источник — SIRS (Service d'information et de recherche sociale), «Guidelines secteur Transport», версия 28.03.2024: https://www.siod.belgie.be/sites/default/files/2024-03/20240328_SIRS_Guidelines_secteur_Transport_FR.pdf — **подтверждено** (прочитан).
- Неделя 38 ч (SIRS 3.2.1); классификация водителей с 1.1.2023 — 4 уровня по 10 критериям, не по массе машины (SIRS 3.4.2) — **подтверждено**.
- Сверхурочные (sursalaire, loi sur le travail): классическая система — порог 9 ч/день и 40 ч/неделю; «grande flexibilité» — 39 ч в среднем за 6 месяцев (после 988 ч — классика). +50 % в будни, +100 % в воскресенье и праздники; работа в воскресенье всегда +100 %, даже если не сверхурочная — **подтверждено** (SIRS 3.2.1.1).
- Секторные надбавки CCT: +100 % за рабочее время в воскресенье/праздник; +50 % за temps de disponibilité в воскресенье/праздник; +50 % за превышение среднего temps de service — **подтверждено** (SIRS 3.2.1.2).
- Temps de disponibilité оплачивается 99 % базовой ставки категории (90 % при сопровождении машины на пароме/поезде) — **подтверждено** (SIRS).
- Ожидание погрузки/разгрузки «известное заранее»: 2 ч на операцию внутри страны, 4 ч в международной, 2 ч на границе — disponibilité; сверх — рабочее время (SIRS 3.4.1) — **подтверждено**.
- Temps de service = работа + disponibilité (+ паром/поезд < 4 ч), без séjour fixe — **подтверждено**.

### Ставки с 1.1.2026 (индекс +2,18 %)

Источник: ACV-CSC Transcom, «Flash info CP 140.03 — Personnel roulant, adaptation le 01/01/2026», https://www.lacsc.be/docs/default-source/acv-csc-docsitemap/6000-centrales/6220-acv-transcom--csc-transcom/6320-sectoren-overzicht-met-links-secteurs-apercu-avec-liens/14003-transport-logistiek/lonen/2026-01-01-14003-transport-fr.pdf — прочитан; это профсоюзная сводка, не текст CCT → **не подтверждено в первоисточнике** (CCT индексации на public-search.werk.belgie.be не прочитана).

| | 38 ч, €/ч | 39 ч, €/ч |
|---|---|---|
| Niveau 1 | 14,9255 | 14,5425 |
| Niveau 2 | 15,4490 | 15,0530 |
| Niveau 3 | 15,6285 | 15,2275 |
| Niveau 4 | 15,8075 | 15,4020 |
| Disponibilité N1 | 14,7760 | 14,3970 |
| Disponibilité N2 | 15,2945 | 14,9025 |
| Disponibilité N3 | 15,4720 | 15,0750 |
| Disponibilité N4 | 15,6495 | 15,2480 |

Прочее (то же для 38/39 ч): Indemnité RGPT 1,8175; Indemnité de séjour +24u 47,9310; −24u 19,4285; Séjour fixe à l'étranger 13,0310; Prime de nuit 1,8870 €/ч (20:00–06:00, см. риски); надбавка за стаж в компании, €/ч: +1 г 0,0695, +3 г 0,1415, +5 л 0,2135, +8 л 0,2855, +10 л 0,3575, +15 л 0,4295, +20 л 0,5015. Студенты — 90 %.

### Шаблон оплаты (в форме tes_rule_sets)

```json
{
  "name": "BE · PC 140.03 rijdend personeel, niveau 1 (38 u)",
  "country": "BE",
  "template_code": "BE_PC140_03_N1",
  "legality": "LEGAL",
  "valid_from": "2026-01-01",
  "currency": "EUR",
  "base_hourly_cents": 1493,
  "base_hourly_exact": "14.9255",
  "daily_regular_minutes": 456,
  "overtime_basis": "DAY",
  "overtime1_minutes": 540,
  "overtime1_bps": 5000,
  "overtime2_bps": 5000,
  "weekly_overtime_minutes": 2400,
  "night_start": "20:00",
  "night_end": "06:00",
  "night_cents": 189,
  "night_bps": 0,
  "saturday_bps": 0,
  "sunday_bps": 10000,
  "holidays_as_sunday": true,
  "holiday_bps": 10000,
  "availability_bps": 9900,
  "availability_sunday_bps": 5000,
  "seniority_cents_per_hour": { "1": 7, "3": 14, "5": 21, "8": 29, "10": 36, "15": 43, "20": 50 },
  "rgpt_cents_per_day": 182,
  "source_note": "PC/PSC 140.03; SIRS Guidelines Transport 28.03.2024 §3.2.1, 3.4.1; ставки — ACV-CSC Flash 01/01/2026 (+2,18 %)."
}
```

Что движку не хватает (product change): 4 знака в ставке (центы теряют до 0,5 цента/ч); отдельная категория времени «disponibilité» с 99 %; недельный порог 40 ч вместе с дневным 9 ч («не считать дважды, выгоднее работнику» — SIRS); надбавка за стаж; уровни 1–4 как выбор, а не четыре набора. 456 мин/день = 38 ч/5 — допущение; на практике 40 ч + 12 дней ADV/RTT (**не подтверждено**).

Праздники (10 jours fériés légaux): 1.1, Пасхальный понедельник, 1.5, Вознесение, Духов понедельник, 21.7, 15.8, 1.11, 11.11, 25.12; праздник в воскресенье переносится на другой день (loi 4.01.1974, AR 18.04.1974) — **не подтверждено** в этой сессии (страница SPF Emploi отдала 404).

### Суточные (forfaitaire verblijfsvergoeding / indemnité de séjour)

Правило (**подтверждено**, SIRS 3.4.1): платится за каждый **начатый период 24 часа**, когда работник по необходимости службы берёт ежедневный и/или еженедельный отдых вне места жительства или вне места работы по договору. Еженедельный нормальный отдых и > 45 ч в кабине запрещены; гостиница — за счёт работодателя (SIRS). При séjour fixe считается, что водитель отдыхал ≥ 8 ч; другие выплаты с séjour не суммируются.

```json
{
  "name": "BE · Verblijfsvergoeding PC 140.03",
  "country": "BE",
  "template_code": "BE_PC140_SEJOUR",
  "rule": "BE_SEJOUR",
  "currency": "EUR",
  "valid_from": "2026-01-01",
  "params": {
    "period": "STARTED_24H_FROM_DEPARTURE",
    "trigger": "rest_outside_residence_or_contract_workplace",
    "over24Cents": 4793,
    "under24Cents": 1943,
    "fixedStayAbroadCents": 1303,
    "hotelPaidByEmployer": true
  },
  "rates": [],
  "legality": "LEGAL",
  "source_note": "CCT PC 140.03 (verblijfsvergoeding), суммы ACV-CSC 01/01/2026; условия — SIRS 3.4.1."
}
```

Не подтверждено: как точно разграничены «+24u» и «−24u» (по памяти — −24u за выезд с ночёвкой короче 24 ч); налог/ONSS: суммы CCT считаются возмещением расходов работодателя и не облагаются — проверить у SPF Finances/ONSS. Суточные за границей по таблице SPF Affaires étrangères для водителей не применяются, есть секторный форфейт — **не подтверждено**.

Командирование в Бельгию (каботаж, cross-trade): минимум — шкала PC 140.03 (Limosa/IMI), декларация в IMI; нарушения — санкции уровня 4 Code pénal social (SIRS 3.5.7) — **подтверждено**. В `docs/pay/seed-data.json` добавить BE posting-минимум 14,9255 €/ч.

---

## 5. Электронные счета (Peppol)

| Пункт | Правило | Статус |
|---|---|---|
| Основание | Loi du 6 février 2024 (изменение Code TVA, art. 53 §2bis), AR 8.07.2025 (MB 14.07.2025) | закон — упомянут на efacture.belgium.be/fr/FAQ (**подтверждено** как ссылка), текст не прочитан |
| Кто | «toutes les entreprises belges assujetties à la TVA» между собой (B2B), с 1.1.2026 | **подтверждено** https://efacture.belgium.be/fr/article/les-factures-electroniques-structurees-entre-entreprises-sont-obligatoires-depuis-2026 |
| PDF | «L'envoi d'une facture en PDF par e-mail ou via une plateforme ne suffira donc plus» | **подтверждено** там же |
| Канал | Peppol (сеть точек доступа); формат — Peppol BIS Billing 3.0 / EN 16931 | Peppol — **подтверждено**; BIS 3.0 — **не подтверждено** |
| Приём | каждая бельгийская фирма обязана уметь принимать | **подтверждено** |
| B2C | не касается | **подтверждено** |
| Иностранный продавец без бельгийского постоянного представительства (finnish carrier) | вне обязанности | **не подтверждено** (вторичные) |
| Бельгийский продавец → иностранный покупатель | вне обязанности, PDF допустим | **не подтверждено** (вторичные; ViDA с 2030) |
| Толерантный период | 3 месяца 2026, закончился | **подтверждено** заголовки новостей efacture.belgium.be (18.12.2025, 07.04.2026) |
| Штрафы | 1 500 / 3 000 / 5 000 € | **не подтверждено** |
| e-reporting | с 1.1.2028 | **не подтверждено** |

Что должен сделать RAHTIS:
1. Для продавца `BE` и покупателя `BE` (оба с `BE…` НДС) — **не отправлять PDF как счёт**. PDF оставить как «копию для сведения».
2. Формировать UBL 2.1 Peppol BIS Billing 3.0: продавец — перевозчик (EndpointID схемы `0208` = номер KBO, **не подтверждено**), покупатель — заказчик; строки, НДС 21 %, ссылка на оплату, IBAN.
3. Отправка: интеграция с сертифицированной точкой доступа (API провайдера) от имени перевозчика, либо скачиваемый UBL для бухгалтерской программы перевозчика (минимальный вариант на старт). Проверка, зарегистрирован ли получатель в Peppol Directory, перед отправкой.
4. Входящие: перевозчик сам принимает счета через своего провайдера — RAHTIS это не касается, но шаблон платёжной ссылки и номер счёта должны совпадать с UBL.
5. Подписка RAHTIS (Aivomaa Oy, FI) бельгийскому перевозчику — продавец не бельгийский → вне обязанности, PDF допустим (**не подтверждено**, проверить с бухгалтером).
6. Исправить `freightVat.ts`: полный список ЕС (сейчас нет BE, NL, FR, …), иначе у финского перевозчика с бельгийским клиентом неверная пометка.

---

## 6. Ответственность заказчика за субподрядчика

| Механизм | Суть | Касается перевозок? | Статус |
|---|---|---|---|
| art. 30bis loi ONSS 27.06.1969 (sociaal) + art. 402 CIR/WIB 1992 (fiscaal): hoofdelijke aansprakelijkheid / responsabilité solidaire + inhoudingsplicht / obligation de retenue | при договоре на travaux immobiliers с фирмой, у которой долги ONSS/налоговые, заказчик отвечает солидарно (до цены работ без НДС; 65 %, если уже применена налоговая); чтобы избежать — удержать 35 % (ONSS) и 15 % (налог), вместе не больше 50 %, и перечислить | **да, для земляных работ**: в списке ONSS «02 Travaux de terrassement», «03 Travaux de démolition»; также «mise à disposition de personnel en vue de l'exécution d'un travail immobilier» и поставка готового бетона. Чистая перевозка грузов — нет | **подтверждено**: https://www.socialsecurity.be/site_fr/employer/applics/30bis/index.htm и «Avis aux entrepreneurs et commettants» ONSS |
| Проверка | https://www.checkobligationderetenue.be (по номеру KBO или иностранному ID): зелёный/красный (+ %)/серый; веб-сервис billRetainment; статусы раз в месяц | — | **подтверждено** |
| Déclaration de travaux (Checkin) | для 30bis-работ: не нужна, если без субподряда и < 30 000 € без НДС; с одним субподрядчиком < 5 000 € | для крупных земляных объектов | **подтверждено** (Avis ONSS) |
| art. 30ter | gardiennage (PC 317), мясо; переезды (loi 15.05.2024) — временно приостановлено | нет (кроме переездов) | **подтверждено** (страница ONSS) |
| Loonbeschermingswet 12.04.1965 art. 35/1–35/6 (hoofdelijke aansprakelijkheid voor lonen) | после уведомления инспекции заказчик отвечает за невыплаченные зарплаты субподрядчика до 1 года | только для видов деятельности, назначенных KB; транспорт в этом списке — **не подтверждено**; законопроект Kamer 55K2475 о транспорте — статус неизвестен | частично **подтверждено** (werk.belgie.be) |
| Code pénal social art. 184/1/2 | заказчик/экспедитор, который «savait ou devait savoir», что иностранный перевозчик не подал декларацию командирования, не даёт документы или расчётные листки, — наказуем | **да**, для всех перевозок с иностранными субподрядчиками | **подтверждено** (SIRS 3.5.7) |
| Лицензия на перевозку | заказчик/посредник проверяет действующую лицензию субподрядчика при заключении договора | **да** | **подтверждено** (SIRS) |

Для продукта: пакет «tilaajavastuu» для BE = 1) KBO активна, 2) VIES, 3) лицензия (сканы + срок), 4) для объектов с terrassement/démolition — снимок статуса checkobligationderetenue.be на дату договора и сумма удержания на счёте субподрядчика (35 % / 15 %), 5) для иностранного субподрядчика — подтверждение декларации IMI на водителя.

---

## 7. Документы на грунт и отходы (объекты)

| Регион | Документ | Госсистема | Правило | Статус |
|---|---|---|---|---|
| Фландрия, грунт | grondverzettoelating или grondtransportmelding до перевозки; **vrachtbon / transportdocument на каждый рейс** с номером toelating/melding, кодом грунта, исполнителем работ; ontvangstverklaring получателя после | Grondbank vzw (или Grondwijzer vzw) — bodembeheerorganisatie; VLAREBO (grondverzetregeling) | перевозчик должен быть aangesloten bij Grondbank; копии — исполнителю, хранить ≥ 5 лет; < 3,5 т — без документа; малые объекты < 250 м³ — melding kleine werven; CMR или identificatieformulier с теми же ссылками заменяют vrachtbon | **подтверждено** https://www.grondbank.be/nl/wat-moet-ik-weten/vervoerder-schippers/ ; номера статей VLAREBO — **не подтверждено** (кроме «art. 173» для исключений) |
| Фландрия, отходы | identificatieformulier (VLAREMA гл. 6); регистрация vervoerder van afvalstoffen в OVAM (свои отходы — без регистрации) | OVAM Webloket | | регистрация — **подтверждено** https://www.vlaanderen.be/registratie-als-vervoerder-van-afvalstoffen ; когда форма не нужна — **не подтверждено** |
| Валлония, грунт | **Document de Transport (DT)** до перевозки, если > 20 м³ или участок «suspect»; ≥ 2 экземпляра в машине (перевозчику и получателю); перевозчик зарегистрирован на платформе Walterre; CCQT при > 400 м³ или suspect | Walterre asbl; AGW 5.07.2018 relatif à la gestion et à la traçabilité des terres (в силе с 1.5.2020) | перевозчик — enregistrement SPW-ARNE (déchets non dangereux), бесплатно; DT = регистр, хранить ≥ 5 лет | **подтверждено** https://walterre.be/que-dois-je-faire/entrepreneurs-transporteurs/ |
| Брюссель | документы прослеживаемости для непромышленных отходов; Brudalex 3.0 (MB 13.02.2025) про грунт и вторичный заполнитель; цифровая платформа анонсирована | Bruxelles Environnement | | **не подтверждено** (только обзор) |

Для `wasteDocs.ts`: `BE` → режим `STATE` с регионом: VL → Grondbank (https://www.grondbank.be), WAL → Walterre (https://www.walterre.be), BXL → Bruxelles Environnement. Наш PDF — «запись о рейсе» с весом и местом (как RO), с номером toelating/DT в отдельном поле. Регион определять по индексу объекта (1000–1299 BXL; 1300–1499 и 4000–7999 WAL; прочие VL — **не подтверждено** как полное правило, есть исключения у границ).

---

## 8. Запчасти, шины, помощь в пути

Шаблоны поиска **не проверены в браузере** (в отличие от остальных стран в `sources.ts`) — ставить `direct: false`, пока не проверены.

| id | Название | kind | Ссылка | Цены без входа | Статус |
|---|---|---|---|---|---|
| beneparts-remco | Beneparts-Remco (лидер Бенилюкса по aftermarket truck/trailer) | NEW | https://www.benepartsremco.be (заказ — Connects, только клиентам) | нет | сайт открыт 25.11.2026 — **подтверждено** |
| europart-be | Europart | NEW | https://www.europart.net | нет | бельгийская страница — **не подтверждено** |
| sanders-parts | Sanders Parts (Dendermonde; MAN/Volvo/Mercedes, трейлеры) | NEW | — | — | **не подтверждено** (каталог bsearch.be) |
| 2dehands | 2dehands / 2ememain | USED | https://www.2dehands.be/q/{query}/ | да | шаблон — **не подтверждено** |
| mascus-be | Mascus | USED | https://www.mascus.be | да | **не подтверждено** |
| partslink24 | partslink24 (OEM) | NEW | как в EU | нет | есть в коде |

Шины: Euromaster Belgium (https://www.euromaster.be — страница не открылась), сети Vandenban, Q-Tyres — **не подтверждено**.

Помощь в пути (BREAKDOWN.BE):
- Hankook Road Assist 24h, +32 3540 5121 (по договору/шины Hankook) — номер уже в коде для SE; бельгийский номер **подтверждено** (hankooktire.com, через поиск).
- DAF International Truck Service, +31 40 214 3000 (клиенты DAF) — **не подтверждено**.
- Goodyear ServiceLine24h, Michelin ONCall, Continental Conti360, AS24 Truck Assistance — по договору; номера **не подтверждено**.
- Touring (078 178 178) и VAB — только до 5,5 т, для тягачей не подходят (Touring — **подтверждено** через поиск).

WEB_WORD: `{ parts: 'vrachtwagen onderdeel', tyres: 'vrachtwagenband' }` (fr: `pièce camion`, `pneu poids lourd`).

---

## 9. Места водителя

- Источник уже в репозитории: `data/driver-places/source/Грузовые стоянки Европы — обогащённая база.csv` — **299 точек BE** (High 144, Medium 155; Parking 118, Rest Area 70, Parking/Rest Area 41, Fueling 40, Fueling/Truck Stop 25, Truck Stop/Rest Area 5), услуги по OSM есть у 99. Широта 49,55–51,48. **подтверждено** (подсчёт по файлу).
- Отбор по образцу README: все точки High + Medium в пределах 5 км от коридоров E17/E19/E40/E313/E34/E411/E42 (порты Антверпен, Зебрюгге, Гент) — правило отбора — решение продукта.
- Миграция: `driver_places_country_check` + `'BE'`; широтный CHECK менять не нужно.
- Нормы отдыха: EU 561/2006 + Директива 2002/15 (48 ч/нед, до 60 ч при среднем 48 за 6 мес; перерыв 30 мин при 6–9 ч, 45 мин > 9 ч; ночью не больше 10 ч работы за 24 ч) — перенесено королевскими указами — **подтверждено** (SIRS). Запрет нормального еженедельного отдыха в кабине — **подтверждено** (SIRS); бельгийский штраф (1 800 €) — **не подтверждено**.

---

## 10. Дорожный сбор (Viapass, kilometerheffing / prélèvement kilométrique)

Для всех машин > 3,5 т, бортовое устройство (OBU) обязательно. Тарифы на автомагистралях, €/км, редакция Viapass 01.07.2026 — **подтверждено** https://www.viapass.be/en/rates/:

| Регион | 12–32 т Euro V | 12–32 т Euro VI | > 32 т Euro V | > 32 т Euro VI |
|---|---|---|---|---|
| Фландрия (CO₂-класс 1) | 0,246 | 0,233 | 0,299 | 0,285 |
| Валлония (без НДС) | 0,188 | 0,172 | 0,221 | 0,205 |
| Брюссель (автомагистраль) | 0,179 | 0,166 | 0,184 | 0,171 |

Фландрия с 1.7.2026 — 5 классов CO₂ (> 32 т Euro VI: классы 2–4 — 0,281 / 0,277 / 0,245; класс 5 — zero-emission); машины до 1.7.2019 — класс 1. Валлония — по решению SOFICO 28.11.2025 (утверждено 2.04.2026); Брюссель — индексация — **подтверждено** (новость Viapass). Тарифы 3,5–12 т и на прочих дорогах — **не прочитаны**.

Для продукта: в экономике машины (`rahtis-vehicle-economics`) — €/км по региону × км по региону маршрута; полям машины добавить класс Euro и (для Фландрии) CO₂-класс. Нидерланды с 1.7.2026 — свой vrachtwagenheffing (для бельгийских рейсов в NL).

---

## 11. Открытые вопросы (по важности)

1. **Peppol**: выбрать провайдера точки доступа (API, отправка от имени перевозчика) или начать с выгрузки UBL; проверить схему EndpointID 0208 и обязательные поля BIS 3.0; уточнить у бухгалтера, нужен ли Peppol для подписки RAHTIS бельгийцам (продавец — финская Aivomaa Oy).
2. **Перевод nl и fr** (кабинет, приложение водителя, тренажёр) — без него `marketed` не включать; проверить носителем (правило памяти: тексты сверять с тем, как говорят в стране).
3. **Taaldecreet 1973**: обязателен ли нидерландский текст счёта у фламандского перевозчика; если да — счёт BE-VL печатать на nl.
4. **Тексты CCT PC 140.03** с public-search.werk.belgie.be: индексация 2026, окно ночной надбавки после сентябрьской CCT 2026, разграничение séjour +24u / −24u, налоговый статус суточных.
5. **Регион объекта** для масс и документов на грунт: определять по индексу или спрашивать при создании объекта.
6. **Брюссель**: Brudalex 3.0 — какой документ на рейс грунта и есть ли госплатформа.
7. **Номера KBO на 1…** и правило для 2… (unité d'établissement) — сверить с SPF Économie.
8. **Бельгийские поставщики запчастей и шин**: проверить шаблоны поиска в браузере, как для других стран 29.10.2026.
9. **Loonbeschermingswet 35/1** — входит ли транспорт (PC 140.03) в KB со списком видов деятельности.
10. Тарифы Viapass для 3,5–12 т и не-автомагистралей; бельгийский возврат акциза на professional diesel — влияет на стоимость топлива (**не подтверждено**, не исследовалось).

## Источники (прочитаны в этой сессии)

- KBO Public Search, Proximus: https://kbopub.economie.fgov.be/kbopub/toonondernemingps.html?ondernemingsnummer=0202239951
- VIES REST: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/BE/vat/0417497106
- AR 15.03.1968 art. 32bis (Wallex): https://wallex.wallonie.be/eli/arrete/1968/03/15/1968031501/2023/10/30
- Фландрия, tonnageverhoging: https://www.vlaanderen.be/mobiliteit-en-openbare-werken/vrachtverkeer/tonnageverhoging-voor-vrachtverkeer
- Фландрия, продление LZV: https://www.vlaanderen.be/Decision/69EA0027C6D8AD17F5346093
- SIRS Guidelines Transport 2024: https://www.siod.belgie.be/sites/default/files/2024-03/20240328_SIRS_Guidelines_secteur_Transport_FR.pdf
- ACV-CSC Flash CP 140.03 01/01/2026: см. ссылку в разделе 4
- e-facture: https://efacture.belgium.be/fr/article/les-factures-electroniques-structurees-entre-entreprises-sont-obligatoires-depuis-2026 , https://efacture.belgium.be/fr/FAQ
- ONSS obligation de retenue: https://www.socialsecurity.be/site_fr/employer/applics/30bis/index.htm ; Avis aux entrepreneurs et commettants (PDF там же)
- SPF Emploi, hoofdelijke aansprakelijkheid lonen: https://werk.belgie.be/nl/themas/verloning/loonbescherming/de-hoofdelijke-aansprakelijkheid-algemene-regeling
- Grondbank: https://www.grondbank.be/ , https://www.grondbank.be/nl/wat-moet-ik-weten/vervoerder-schippers/
- Walterre: https://walterre.be/que-dois-je-faire/entrepreneurs-transporteurs/
- OVAM регистрация перевозчика: https://www.vlaanderen.be/registratie-als-vervoerder-van-afvalstoffen
- Viapass тарифы: https://www.viapass.be/en/rates/ ; изменения 1.7.2026: https://viapass.be/en/news/kilometer-charge-changes-planned-from-july-1-2026-1.html
- Beneparts-Remco: https://www.benepartsremco.be/
