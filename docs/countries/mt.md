# Мальта (MT) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — прочитано в первоисточнике (legislation.mt, dier.gov.mt) или проверено живым запросом (VIES); **не подтверждено** — по вторичным источникам или по памяти. Сайты gov.mt, transport.gov.mt и dier.gov.mt отвечают WebFetch ошибкой 403. DIER удалось прочитать обычным HTTP-запросом, gov.mt и Transport Malta — нет.

---

## 1. Сводка

Островная страна без сухопутных соседей. Внешний грузопоток идёт ро-ро паромами в Италию (Catania, Salerno, Pozzallo). Внутренние перевозки короткие, дорожного сбора на трассах нет.

### Можно включить как есть

| Что | Состояние |
|---|---|
| НДС: MT + 8 цифр, контрольные — две последние (mod 37) | алгоритм сходится на GO p.l.c (12826209), который VIES признал действующим — **подтверждено** на данных; официального описания нет |
| VIES отдаёт название и адрес | **подтверждено** («GO p.l.c», «Triq Hal Tarxien, ZTN3000 Zejtun») |
| НДС 18 % (снижены 7 % и 5 %) | **подтверждено** (Your Europe) |
| Праздники — 14 дней | **подтверждено** текстом Cap. 252 |
| Минимальная зарплата 2026 — 229,44 €/нед. | **подтверждено** dier.gov.mt |
| `Europe/Malta`, EUR | уже в `COUNTRY_TZ` |

### Нужны изменения продукта

1. **Праздники MT** в `countryHolidays` (14 дней, Страстная пятница от Пасхи).
2. **Минимальная зарплата недельная**, а не месячная. Часовая = недельная / 40.
3. **Праздник, попавший на субботу или воскресенье, даёт дополнительный день отпуска** (Cap. 252 art. 6(c), с 2021 г.). Его нельзя просто терять.
4. **Отходы**: ERA, регистрация перевозчика и машины; для опасных — consignment note онлайн за 3 дня.

### Риски

- **Массы**: правовой акт Мальты не прочитан. 40 т для сцепок 5–6 осей — по таблицам ITF/OECD и FreightLink — **не подтверждено**.
- **Суточные**: законных суточных для частного сектора нет; ставки министерства финансов — только для госслужбы — **не подтверждено**.
- В VIES индекс приходит без пробела («ZTN3000»), у MaltaPost — с пробелом («VLT 1117»).

---

## 2. countryPackage

- **Номер компании (MBR)**: «C 12345» — буква C и цифры (у партнёрств — P). Пример: GO p.l.c — C 22334 (объявление Malta Stock Exchange; вторичный — **не подтверждено** в MBR). Контрольной цифры нет.
- **Номер НДС**: 8 цифр, без нуля в начале. VIES проверяет только номера по Art. 10 (у номеров по Art. 11 префикса MT нет, и в VIES их нет — Avalara, **не подтверждено**). Из номера компании не выводится.
- **Контрольные цифры НДС**: веса 3, 4, 6, 7, 8, 9 на первые 6 цифр; две последние цифры = 37 − (сумма mod 37). Пример 12826209: 1·3+2·4+8·6+2·7+6·8+2·9 = 139; 139 mod 37 = 28; 37 − 28 = 09 — сходится. Тест из recon-cli: 15121333 → 78 → 4 → 33. При остатке 0 вышло бы «37». python-stdnum проверяет иначе: веса 3,4,6,7,8,9,10,1 на все 8 цифр, сумма mod 37 = 0. По этой проверке при остатке 0 допустимы контрольные «00». Берём проверку stdnum — **не подтверждено** официально.
- **Реестр**: Malta Business Registry, https://registry.mbr.mt/ — поиск без ссылки на карточку по номеру. `registryUrl: null` (**не подтверждено**, не открывал).
- **Индекс**: 3 буквы + 4 цифры («VLT 1117»), есть коды из 2 букв (TP). Вывод — UPU и Википедия, вторичный; VIES пишет без пробела.
- **Телефон**: +356, 8 цифр (**не подтверждено**).
- **Номерной знак**: «ABC 123» (**не подтверждено**).
- **Язык**: официальные мальтийский и английский; деловой и письменный — английский. UI — `en`.

---

## 3. Массы

Акт Мальты о массах и размерах (Motor Vehicles Regulations / Traffic Regulations) не нашёл. По вторичным источникам:

- ITF/OECD (таблицы 2019 и 2021): одиночная ось 10 т, ведущая 11,5 т, 2 оси 18 т, 3 оси 25 т, 4-осная сцепка 36 т, 5 и 6 осей **40 т** — **не подтверждено** первоисточником.
- FreightLink: сцепки 2+2 — 36 т; 2+3, 3+2, 3+3 — 40 т.
- В документе Совета ЕС 2026 Мальта против повышения масс по директиве 96/53 (из-за дорог и портов) — **подтверждено** как позиция (заголовок и выдержка).

```ts
case 'MT': {
  /* 04.12.2026: по ITF/OECD — 40 т для 5–6 осей, 4-осная сцепка 36 т; правовой акт Мальты не прочитан. */
  if (solo) return { kg: rigid({ 2: 18_000, 3: 25_000, 4: 32_000 }, motor.axles), basis: 'upper' };
  if (totalAxles >= 5) return { kg: 40_000, basis: 'upper' };
  return { kg: 36_000, basis: 'upper' };
}
```

---

## 4. Оплата и суточные

### Минимальная зарплата (S.L. 452.71) — **подтверждено** dier.gov.mt

- 2026: **229,44 €/нед.** для 18+ (17 лет — 222,66 €, младше 17 — 219,82 €). Час — **5,74 €** (недельная / 40).
- Структура: 2025 — 221,78 €; COLA 2026 — +4,66 €/нед.; плюс доплата по соглашению 2023 года.
- 2027: WageIndicator пишет, что COLA составит +6,41 €/нед., а минимум вырастет на 10,41 € (≈ 239,85 €/нед.) — **не подтверждено**.
- Отраслевые Wage Regulation Orders бывают выше. Есть ли WRO для автоперевозок — **не подтверждено**.

### Праздники (National Holidays and other Public Holidays Act, Cap. 252) — **подтверждено**

- Национальные (art. 2): 31.3 Freedom Day, 7.6 Sette Giugno, 8.9 Victory Day, 21.9 Independence Day, 13.12 Republic Day.
- Публичные (Schedule): 1.1, 10.2 (St Paul's Shipwreck), 19.3 (St Joseph), Good Friday, 1.5, 29.6 (St Peter and St Paul), 15.8, 8.12, 25.12.
- **Пасхального понедельника и 26.12 нет.** Праздник на выходном не переносится, но даёт день отпуска (art. 6(c), с 1.1.2021).

### Суточные

Законных суточных для частного работодателя нет. Министерство финансов публикует per diem для госслужбы (finanzi.gov.mt «rati per diem»), страница не прочитана — **не подтверждено**. Налоговый режим суточных — **не подтверждено**. Шаблон — `GENERIC` без ставок, оператор вводит сам.

### Соседи

Сухопутных нет: `[]`. Для правила «соседних стран» Италия — паромное направление (Сицилия).

### Командирование

Директива 2020/1057; рейс Мальта ↔ Италия на пароме — двусторонний, не командирование; каботаж в Италии — командирование (IMI). **Не подтверждено** практикой.

---

## 5. Электронные счета

Обязательного B2B e-счёта нет; B2G — приём EN 16931 по директиве 2014/55 — **не подтверждено**. ViDA — cross-border с 1.7.2030. PDF-счёт законен.

---

## 6. Проверка контрагента

| Механизм | Ссылка | Статус |
|---|---|---|
| Malta Business Registry | https://registry.mbr.mt/ | **не подтверждено** (не открывал) |
| VIES | https://ec.europa.eu/taxation_customs/vies/ | **подтверждено** |
| Лицензия перевозчика (operator's licence, community licence) | Transport Malta: https://www.transport.gov.mt/land/carriage-of-goods-and-dangerous-goods/carriage-of-goods-for-hire-or-reward-within-the-european-union-3740 | страница найдена поиском, не прочитана (403) |
| Несостоятельность | ликвидации — MBR и Government Gazette | **не подтверждено** |
| Командирование | https://www.postingdeclaration.eu | — |

Цепной ответственности заказчика за перевозчика не нашёл — **не подтверждено** (отсутствие).

---

## 7. Грунт и отходы (ERA)

- **Регистрация перевозчика**: каждый перевозчик и каждая машина, везущая отходы, регистрируются в ERA (Waste Management (Activity Registration) Regulations, S.L. 549.45) — ERA, **не подтверждено** текстом.
- **Consignment permit / consignment note** (Waste Regulations S.L. 549.63, reg. 14): для всех опасных и для неопасных, если ERA так решит. Предварительная копия — минимум за 3 дня, всё в онлайн-системе ERA — **не подтверждено** (по выдержке поиска, era.org.mt).
- **Незагрязнённый грунт** со стройки, если его точно используют повторно, не считается отходом (исключение в S.L. 549.63) — **не подтверждено**.
- Для `wasteDocs.ts`: опасные — `STATE` (`{ name: 'ERA — Waste Consignment Note', url: 'https://era.org.mt/topic/waste-consignment-note-cn/' }`); неопасные — `PRINT` (накладная перевозчика с регистрационным номером ERA), уточнить.

---

## 8. Бухгалтерские программы

Sage (50 / Business Cloud), QuickBooks Online, Xero, Microsoft Dynamics 365 Business Central, Shireburn (Indigo — зарплата) — **не подтверждено**.

---

## 9. Места, экстренные номера

- Топливо: оптовый поставщик Enemed (государственный); АЗС — частные станции под разными брендами — **не подтверждено**.
- Ро-ро: Grand Harbour (Valletta / Marsa), Malta Freeport (Birżebbuġa) — контейнеры; Gozo Channel (Ċirkewwa ↔ Mġarr) — **не подтверждено**.
- 112 — единый экстренный номер.

---

## 10. Дорожный сбор

На дорогах платы нет. Есть CVA (Controlled Vehicular Access) в Валлетте и платный паром Gozo Channel — **не подтверждено**. `tolls` — пустой.

---

## 11. Открытые вопросы

1. Найти мальтийский акт о массах и размерах (legislation.mt) и сверить 40 т.
2. Минимум 2027 — новое уведомление DIER (ожидается ≈ 239,85 €/нед.).
3. Есть ли WRO для «road transport»; суточные частного сектора и налог на них.
4. Ссылка на карточку MBR по номеру C.
5. ERA: формат регистрационного номера перевозчика и машины.

## Источники (открыты в этой сессии)

- VIES: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/MT/vat/12826209
- НДС: https://europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm
- Cap. 252: https://legislation.mt/eli/cap/252/eng (PDF)
- Минимальная зарплата: https://dier.gov.mt/en/services/employment-conditions/wages/national-minimum-wage/
- 2027 (вторичный): https://wageindicator.org/ai/work/collective-bargaining-agreement/updates/2026/malta-cost-of-living-adjustment-of-641-a-week-minimum-wage-up-1041-per-week-october-31-2026/
- Массы (вторичные): https://www.itf-oecd.org/sites/default/files/docs/weights-2021.pdf ; https://www.freightlink.co.uk/knowledge/country-guides/malta ; позиция Мальты: https://data.consilium.europa.eu/doc/document/WK-4377-2026-ADD-4/en/pdf
- Номер НДС (алгоритм): https://arthurdejong.org/git/python-stdnum/tree/stdnum/mt/vat.py ; https://docs.rs/crate/recon-cli/0.94.0/source/src/checkdigit/vat/mt.rs
- GO plc C 22334: https://cdn.borzamalta.com.mt/download/announcements/GO253.pdf
- Индекс: https://en.wikipedia.org/wiki/Postal_codes_in_Malta
- ERA: https://era.org.mt/topic/waste-consignment-note-cn/ ; https://era.org.mt/era-topic-categories/waste-carriers/

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": { "label": "Company Registration Number (MBR)", "example": "C 22334", "format": "^[CP]\\s?\\d{1,6}$", "check": null },
    "vat": { "prefix": "MT", "format": "^[1-9]\\d{7}$", "fromBusinessId": null, "check": "веса 3,4,6,7,8,9 на цифры 1–6; две последние цифры = (37 − сумма mod 37) mod 37, т. е. остаток 0 → «00» (равносильно: веса 3,4,6,7,8,9,10,1 на все 8 цифр, сумма mod 37 = 0). 12826209: 1·3+2·4+8·6+2·7+6·8+2·9 = 139, 139 mod 37 = 28, 37 − 28 = 09 ✓" },
    "registryUrl": null,
    "vatStandardBps": 1800, "fuelVatBps": 1800,
    "phonePrefix": "+356", "postcodeRegex": "^[A-Z]{2,3}\\s?\\d{4}$", "timeZone": "Europe/Malta", "currency": "EUR",
    "sample": { "plate": "ABC 123", "city": "Marsa", "address": "Triq il-Port 10, Marsa MRS 1000", "place": "Malta Freeport, Birżebbuġa", "person": "Joseph Borg", "email": "joseph@ezempju.com.mt", "company": "Borg Haulage Ltd" },
    "unconfirmed": ["businessId example C 22334 — из объявления биржи, не из MBR", "fuelVatBps 18 % — не проверял отдельно", "plate format", "телефон 8 цифр", "адрес sample вымышлен, индекс MRS 1000 не проверен"]
  },
  "mass": { "rigid": { "2": 18000, "3": 25000, "4": 32000 }, "combination5plus": 40000, "max": 40000, "notes": "unconfirmed: по ITF/OECD и FreightLink — 4-осная сцепка 36 т, 5–6 осей 40 т; 4-осный одиночный 32 т — по директиве 96/53, не по мальтийскому акту; Мальта против повышения масс в ЕС" },
  "holidays": ["01-01", "02-10", "03-19", "03-31", "good-friday", "05-01", "06-07", "06-29", "08-15", "09-08", "09-21", "12-08", "12-13", "12-25"],
  "neighbours": [],
  "allowances": { "domestic": "законных суточных нет (частный сектор)", "abroad": "законных ставок нет; per diem министерства финансов — только для госслужбы (unconfirmed)", "drivers": "нет отраслевых правил (unconfirmed); праздник на выходном → +1 день отпуска (Cap. 252 art. 6(c))" },
  "minWage2026": "229,44 €/нед. (18+), 5,74 €/ч = неделя / 40; 2027 ≈ 239,85 €/нед. (unconfirmed)",
  "tolls": { "system": "нет дорожного сбора на трассах; CVA в Валлетте (unconfirmed)", "operator": null, "truckRateExample": null, "source": null },
  "accounting": ["Sage 50 / Sage Business Cloud", "QuickBooks Online", "Xero", "Microsoft Dynamics 365 Business Central", "Shireburn Indigo (зарплата)"],
  "einvoicing": "обязательного B2B нет; B2G — EN 16931 по директиве 2014/55 (unconfirmed); ViDA cross-border с 1.7.2030",
  "chainChecks": [
    "Malta Business Registry: https://registry.mbr.mt/",
    "VIES MT: https://ec.europa.eu/taxation_customs/vies/",
    "Transport Malta — operator's licence / community licence: https://www.transport.gov.mt/",
    "Командирование (каботаж в IT и др.): https://www.postingdeclaration.eu"
  ],
  "waste": "ERA: регистрация перевозчика и каждой машины (S.L. 549.45); consignment note онлайн, предварительная копия за 3 дня — для опасных и для неопасных по решению ERA (S.L. 549.63 reg. 14); чистый грунт для повторного использования — не отход (unconfirmed)",
  "places": "Enemed (оптовое топливо), частные АЗС; Grand Harbour / Malta Freeport, ро-ро в Италию; 112",
  "language": { "ui": "en", "driverLanguage": "EN" },
  "unconfirmed": ["массы — правовой акт не прочитан", "суточные", "e-счета B2G", "ERA — только выдержки", "accounting", "places"]
}
```
