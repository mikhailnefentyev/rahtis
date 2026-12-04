# Италия (IT) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — прочитано в первоисточнике или проверено живым запросом в этой сессии (VIES, текст CCNL, сайт оператора); **не подтверждено** — по вторичным источникам или по памяти, перед выкладкой сверить. Normattiva в этой сессии отдавала только оглавление актов, поэтому тексты Codice della strada и TUIR читал по перепечатке brocardi.it (это вторичный источник, но он воспроизводит текст закона).

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| Partita IVA, 11 цифр, контрольная — алгоритм Луна | сходится на 3 номерах, 2 из них проверены живым запросом VIES (ENI, Autostrade per l'Italia). Официальный текст алгоритма (DM 23.12.1976) не читал — **подтверждено** на данных |
| VIES для IT отдаёт название и адрес | **подтверждено** (ENI SPA, «PIAZZALE ENRICO MATTEI 1, 00144 ROMA RM») |
| НДС 22 % (снижены 10 % и 5 %, сверхснижена 4 %) | **подтверждено** (Your Europe, проверено 13.07.2026) |
| `Europe/Rome`, EUR, +39, CAP из 5 цифр | часовой пояс уже в `COUNTRY_TZ`; CAP «00144 ROMA» — по VIES (**подтверждено**) |
| Электронные счета B2B через SdI — обязательны | **подтверждено** (FAQ Agenzia delle Entrate: B2B — «elettroniche via SdI») |

### Нужны изменения продукта (по важности)

1. **Праздник 4 октября (San Francesco) с 2026 г.** — закон 151/2025, вступил в силу 1.1.2026. Без него в `countryHolidays` будет 11 дней вместо 12.
2. **Массы: 44 т для сцепок с 5+ осями** (art. 62 c. 4 CdS) — нужен `case 'IT'`.
3. **Суточные водителя по CCNL** — ставки по полосам 6–12 / 12–18 / 18–24 ч, отдельно Италия и заграница; зарубежная ставка — только за часы за границей (art. 62 CCNL). Нужно правило `IT_CCNL`.
4. **Проверка перевозчика заказчиком** (art. 83-bis D.L. 112/2008) — проверка регулярности на портале Albo autotrasportatori снимает солидарную ответственность.
5. **Отходы и грунт — FIR в цифровом виде через RENTRI** с 13.02.2026.

### Риски

- **TUIR (DPR 917/1986) отменён** D.Lgs. 19 giugno 2026 n. 117 с 1.1.2027 (пометка на Normattiva — **подтверждено** как пометка; новый Testo unico не читал). Не облагаемые налогом пороги суточных 46,48 / 77,47 € в новом тексте — **не подтверждено**.
- Солидарная ответственность заказчика по art. 83-bis: ItaliaOggi сообщает о декрете-законе, который её сузил. Дату и конвертацию в закон не нашёл — **не подтверждено**.
- Минимальной зарплаты по закону нет. Ориентир — коллективный договор CCNL; какой CCNL применяет фирма, решает фирма.

---

## 2. countryPackage

- **Partita IVA**: 11 цифр. Первые 7 — номер фирмы, следующие 3 — код провинции (ufficio), последняя — контрольная. У юрлица codice fiscale = Partita IVA; у физлица codice fiscale из 16 знаков, а P.IVA — отдельный номер. Код провинции — по памяти, **не подтверждено**.
- **Контрольная цифра**: цифры на нечётных позициях (1-я, 3-я … 9-я) складываем как есть. Цифры на чётных позициях (2-я … 10-я) удваиваем и вычитаем 9, если вышло больше 9. Контрольная = (10 − сумма mod 10) mod 10. Пример 00905811006 (ENI): сумма 24 → (10 − 4) mod 10 = 6, последняя цифра 6, сходится. 07516911000 (Autostrade): сумма 30 → 0, сходится. 01114601006: сумма 14 → 6, сходится.
- **Номер НДС**: IT + P.IVA, по VIES (**подтверждено**).
- **Реестр**: Registro Imprese (InfoCamere, registroimprese.it). Открытой ссылки на карточку по номеру без входа не нашёл, поэтому `registryUrl: null`; оператор ищет сам на https://www.registroimprese.it/.
- **Телефон**: +39, номер без нуля в начале не обрезается (стационарные начинаются с 0). Это по памяти, **не подтверждено**.
- **Номерной знак**: «AB 123 CD» — по памяти, **не подтверждено**.

---

## 3. Массы (Codice della strada, D.Lgs. 285/1992, art. 62)

Текст статьи по brocardi.it (**подтверждено** как перепечатка):

- **Одиночные машины** (c. 3): 2 оси — **18 т**; 3 оси и больше — **25 т**. Если ведущая ось на сдвоенных шинах и пневмоподвеске: 3 оси — **26 т**, 4 оси и больше — **32 т**.
- **Прицепы** (c. 2): 1 ось — 6 т, 2 оси — 22 т, 3 оси и больше — 26 т.
- **Сцепки и седельные поезда** (c. 4): autotreno из 3 осей — 24 т, autoarticolato из 3 осей — 30 т, 4 оси — **40 т**, **5 осей и больше — 44 т**.
- **Оси**: самая нагруженная ось — не больше 12 т (c. 5). Тандем (c. 6): 12 т при расстоянии меньше 1 м, 16 т при 1–1,3 м, 20 т при 1,3–2 м.

Предложение для кода:

```ts
case 'IT': {
  /* 04.12.2026: CdS art. 62 — 4 оси 40 т, 5+ осей 44 т; одиночные 18/25(26)/32 т. */
  if (solo) return { kg: rigid({ 2: 18_000, 3: 26_000, 4: 32_000 }, motor.axles), basis: motor.axles >= 3 ? 'upper' : 'exact' };
  if (totalAxles >= 5) return { kg: 44_000, basis: 'exact' };
  if (totalAxles === 4) return { kg: 40_000, basis: 'exact' };
  return { kg: 30_000, basis: 'upper' };   // 3 оси: autoarticolato 30 т, autotreno 24 т
}
```

---

## 4. Оплата водителя и суточные

### Минимальная оплата

Минимальной зарплаты по закону нет. Применяется CCNL **«Logistica, Trasporto merci e spedizione»** от 6.12.2024 (Filt-CGIL, Fit-CISL, Uiltrasporti с Confetra, ANITA и др.), текст прочитан — **подтверждено** (PDF legacoop.coop):

| Уровень | 1.1.2026 | 1.1.2027 |
|---|---|---|
| B3 (водитель категории CE, personale viaggiante) | minimo 1.970,37 + EPA 40,00 = **2.010,37 €/мес** | **2.050,37 €/мес** |
| 3° Super (не водитель) | 1.970,37 + 30,00 = **2.000,37 €/мес** | 2.040,37 €/мес |

Рабочая неделя водителя — **39 ч** (art. 11 bis CCNL, **подтверждено**). За год 14 выплат (13-я и 14-я) — по памяти, **не подтверждено**. Есть другой CCNL — Federdat / Unionquadri, протокол 15.04.2025 — со своими ставками трасферты. Его цифры не нашёл.

### Индивидуальная трасферта (art. 62 CCNL, с 1.1.2025) — **подтверждено**

| Время вне города | Италия | За границей |
|---|---|---|
| 6–12 ч | 23,80 € | 31,94 € |
| 12–18 ч | 35,02 € | 45,05 € |
| 18–24 ч | 43,16 € | 62,49 € |

- Зарубежная ставка платится только за часы, проведённые за границей; часы в Италии считаются по итальянской ставке, обе суммы складываются (c. 5).
- Если весь выезд не дольше 6 ч подряд, трасферта не положена; короткие выезды за день суммируются (c. 8–9).
- Ночные надбавки при трасферте не платятся — вместо них ночная индемнита по art. 16 (c. 11).
- Отдельно платятся 0,93 € за каждую трасферту 18–24 ч (строка 2904 текста; что это за выплата, не разбирал).

**Налоги (TUIR art. 51 c. 5)**: не облагается до **46,48 €/день** в Италии и **77,47 €** за границей (в евро — по сноскам brocardi; в тексте ещё лиры). Для «trasfertisti» (c. 6) облагается 50 %. С 1.1.2027 TUIR заменён новым Testo unico — **не подтверждено**, сохранились ли суммы.

### Праздники (L. 260/1949 + L. 151/2025)

1.1, 6.1, Пасхальный понедельник, 25.4, 1.5, 2.6, 15.8, **4.10 (с 2026)**, 1.11, 8.12, 25.12, 26.12. Местный праздник покровителя города — отдельно. 4.10 по L. 151/2025 (G.U. 236 от 10.10.2025, в силе с 1.1.2026) — **подтверждено** через поиск (страница Normattiva с датой вступления). Остальные даты — по памяти, **не подтверждено** текстом L. 260/1949.

### Соседи

FR, CH, AT, SI, а также SM и VA (анклавы).

### Командирование

Применяется директива 2020/1057; декларация — в IMI (postingdeclaration.eu). Национальный минимум для каботажа — CCNL — **не подтверждено**.

---

## 5. Электронные счета

| Пункт | Состояние |
|---|---|
| B2B и B2C | обязательный FatturaPA (XML) через **SdI** с 1.1.2019 (L. 205/2017); с 1.1.2024 — и для режима forfettario. FAQ AdE подтверждает «B2B … elettroniche via SdI» — **подтверждено**; даты — **не подтверждено** |
| B2G | FatturaPA через SdI с 2014–2015 — **не подтверждено** |
| Для RAHTIS | PDF-счёт **незаконен** как основной счёт. Нужна выгрузка XML FatturaPA (FPR12) через посредника (TeamSystem, Aruba и др.) или передача в бухгалтерскую программу |

---

## 6. Проверка контрагента

| Механизм | Суть | Статус |
|---|---|---|
| **Art. 83-bis D.L. 112/2008** | заказчик перед договором проверяет регулярность перевозчика (Albo, Registro imprese, REN, взносы). Онлайн-проверка на портале Albo заменяет DURC и снимает солидарную ответственность за зарплату, взносы и страховку перевозчика и субподрядчиков (до 1 года после договора) | по Assolombarda — **подтверждено** вторично; новая редакция — **не подтверждено** |
| Albo nazionale degli autotrasportatori | https://www.alboautotrasporto.it/ — «verifica regolarità» после регистрации заказчика | ссылка — **не подтверждено** (не открывал) |
| REN / лицензия ЕС | Registro Elettronico Nazionale, Portale dell'Automobilista: https://www.ilportaledellautomobilista.it/ | **не подтверждено** |
| Registro Imprese | https://www.registroimprese.it/ — карточка, процедуры несостоятельности | **не подтверждено** |
| DURC online (INPS/INAIL) | регулярность взносов | **не подтверждено** |
| VIES | **подтверждено** | — |

---

## 7. Грунт и отходы

- **FIR** (formulario di identificazione del rifiuto, art. 193 D.Lgs. 152/2006) — на каждую перевозку отхода. С **13.02.2026** — цифровой FIR (xFIR) через **RENTRI** для тех, кто обязан там регистрироваться. Аварийные бумажные режимы прекращены с 14.04.2026 (rentri.gov.it, **подтверждено**). Производители отходов без регистрации пользуются бумажным FIR нового образца (там же).
- **Перевозчик** зарегистрирован в Albo Nazionale Gestori Ambientali (категория 4 — неопасные, 5 — опасные; 2-bis — свои отходы) — **не подтверждено**.
- **Terre e rocce da scavo** как побочный продукт (DPR 120/2017) едут с documento di trasporto (Allegato 7) — **не подтверждено**.
- Для `wasteDocs.ts`: и неопасные, и опасные — `STATE` (`{ name: 'RENTRI — FIR digitale', url: 'https://www.rentri.gov.it/' }`).

---

## 8. Бухгалтерские программы

TeamSystem (вкл. Fatture in Cloud), Zucchetti, Danea Easyfatt, Passepartout, Sistemi. Все принимают и выгружают FatturaPA XML — по памяти, **не подтверждено**.

---

## 9. Места, экстренные номера

- Заправки: Enilive (Eni), Q8, IP (Italiana Petroli), Tamoil, Esso. Большая сеть LNG для грузовиков — **не подтверждено**.
- 112 — единый номер NUE. Он работает в большинстве регионов; 113, 115, 118 тоже действуют — **не подтверждено**.
- Интерпорты: Verona Quadrante Europa, Bologna, Padova, Novara — **не подтверждено**.

---

## 10. Дорожный сбор

Платные autostrade (концессии), система **по участкам** (вход–выход), оплата — Telepass и другие EETS. Класс по числу осей: **класс 5 — 5 осей и больше** (по памяти, **не подтверждено**; A22 пишет «3 и больше» для класса 5 — это неточность их страницы или иная трактовка).

Autostrade per l'Italia, ставки с 1.1.2026 (**подтверждено** autostrade.it):

| Участок | A | B | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Равнина, €/км | 0,07869 | 0,08054 | 0,10615 | 0,16108 | **0,19034** |
| Горы, €/км | 0,09315 | 0,09536 | 0,12320 | 0,18922 | **0,22437** |

К сумме добавляется НДС 22 %, итог округляется до 10 центов. Euro-класс на тариф не влияет. Другие концессии (A22 +1,46 % в 2026) — свои тарифы.

---

## 11. Открытые вопросы

1. Новый Testo unico imposte sui redditi (D.Lgs. 117/2026) с 2027 — пороги трасферты.
2. Art. 83-bis — действующая редакция (декрет об ограничении солидарной ответственности).
3. Классификация осей для класса 5 и тарифы других концессий.
4. Какой CCNL предлагать по умолчанию — Confetra 6.12.2024 (выбран) или Federdat.
5. Тексты на it — вычитать носителем (правило памяти); праздники кроме 4.10 сверить с L. 260/1949.

## Источники (открыты в этой сессии)

- VIES: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/IT/vat/00905811006 , …/07516911000
- НДС: https://europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm
- CdS art. 62: https://www.brocardi.it/codice-della-strada/titolo-iii/capo-i/art62.html
- TUIR art. 51: https://www.brocardi.it/testo-unico-imposte-redditi/titolo-i/capo-iv/art51.html ; пометка об отмене: https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:1986-12-22;917~art51
- L. 151/2025: https://www.normattiva.it/eli/id/2025/10/10/25G00153/ORIGINAL
- CCNL Logistica 6.12.2024: https://www.legacoop.coop/wp-content/uploads/2025/10/Nuovo-Testo-Unico-del-CCNL-logistica-trasporto-e-spedizione.pdf
- Art. 83-bis / Albo: https://www.assolombarda.it/servizi/mobilita-e-trasporti/informazioni/autotrasporto-merci-in-conto-terzi-operativa-la-verifica-on-line-della-regolarita-dei-vettori-da-parte-dei-committenti ; https://www.italiaoggi.it/diritto-e-fisco/diritto-e-impresa/autotrasporto-in-regola-non-ce-responsabilita-solidale-del-committente-nt04rse4
- RENTRI: https://www.rentri.gov.it/
- Пошлина: https://www.autostrade.it/en/il-pedaggio/come-si-calcola-il-pedaggio ; https://www.autobrennero.it/it/in-viaggio/pedaggio/costi-autostrada/
- E-счета: https://www.agenziaentrate.gov.it/portale/web/guest/schede/comunicazioni/fatture-e-corrispettivi/faq-fe/risposte-alle-domande-piu-frequenti-categoria/compilazione-della-fattura-elettronica

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": { "label": "Partita IVA", "example": "00905811006", "format": "^\\d{11}$", "check": "Луна: цифры на нечётных позициях 1,3,5,7,9 складываем как есть; на чётных 2,4,6,8,10 удваиваем, если > 9 — минус 9; контрольная (11-я) = (10 − сумма mod 10) mod 10. 00905811006: нечётные 0,9,5,1,0 → 15; чётные 0,0,8,1,0 → 0+0+(16−9=7)+2+0 = 9; сумма 24 → (10−4) mod 10 = 6 = последняя цифра" },
    "vat": { "prefix": "IT", "format": "^\\d{11}$", "fromBusinessId": "IT + Partita IVA", "check": "тот же алгоритм, что у Partita IVA" },
    "registryUrl": null,
    "vatStandardBps": 2200, "fuelVatBps": 2200,
    "phonePrefix": "+39", "postcodeRegex": "^\\d{5}$", "timeZone": "Europe/Rome", "currency": "EUR",
    "sample": { "plate": "AB 123 CD", "city": "Milano", "address": "Via Roma 12, 20121 Milano", "place": "Interporto Quadrante Europa, Verona", "person": "Marco Rossi", "email": "marco@esempio.it", "company": "Trasporti Bianchi S.r.l." },
    "unconfirmed": ["registryUrl: открытой ссылки по номеру не нашёл", "plate format", "fuelVatBps — стандартная ставка, отдельно не проверял"]
  },
  "mass": { "rigid": { "2": 18000, "3": 26000, "4": 32000 }, "combination5plus": 44000, "max": 44000, "notes": "CdS art. 62: 3 оси 25 т (26 т при сдвоенных колёсах и пневмоподвеске ведущей оси), 4+ оси 32 т при тех же условиях; сцепка 3 оси 24 т (autotreno) / 30 т (autoarticolato), 4 оси 40 т, 5+ осей 44 т без условия об интермодале; ось ≤ 12 т" },
  "holidays": ["01-01", "01-06", "easter-monday", "04-25", "05-01", "06-02", "08-15", "10-04 (с 2026, L. 151/2025)", "11-01", "12-08", "12-25", "12-26"],
  "neighbours": ["FR", "CH", "AT", "SI", "SM", "VA"],
  "allowances": {
    "domestic": "CCNL Logistica, Trasporto merci e spedizione (6.12.2024), art. 62, с 1.1.2025: 6–12 ч 23,80 €, 12–18 ч 35,02 €, 18–24 ч 43,16 €; ≤ 6 ч подряд — 0",
    "abroad": "там же: 6–12 ч 31,94 €, 12–18 ч 45,05 €, 18–24 ч 62,49 € — только за часы за границей, часы в Италии по внутренней ставке, суммы складываются",
    "drivers": "налог: TUIR art. 51 c. 5 — без налога до 46,48 €/день в Италии, 77,47 € за границей; trasfertisti (c. 6) — облагается 50 %. TUIR отменён с 1.1.2027 (D.Lgs. 117/2026), unconfirmed — сохранились ли пороги"
  },
  "minWage2026": "законного минимума нет; CCNL Logistica: водитель B3 — 1.970,37 + EPA 40 = 2.010,37 €/мес (1.1.2026), 2.050,37 € с 1.1.2027; неделя 39 ч",
  "tolls": { "system": "платные autostrade по участкам (вход–выход), класс по осям; Euro-класс не влияет", "operator": "Autostrade per l'Italia и другие концессии (A22 Autobrennero и др.); оплата Telepass/EETS", "truckRateExample": "ASPI 2026, класс 5: 0,19034 €/км равнина, 0,22437 €/км горы + НДС 22 %, округление до 0,10 €", "source": "https://www.autostrade.it/en/il-pedaggio/come-si-calcola-il-pedaggio" },
  "accounting": ["TeamSystem (вкл. Fatture in Cloud)", "Zucchetti", "Danea Easyfatt", "Passepartout", "Sistemi"],
  "einvoicing": "обязательно: B2B и B2C — FatturaPA XML через SdI с 1.1.2019, forfettari с 1.1.2024; B2G — через SdI. PDF не является счётом",
  "chainChecks": [
    "Albo autotrasportatori — verifica regolarità (art. 83-bis D.L. 112/2008, снимает солидарную ответственность): https://www.alboautotrasporto.it/",
    "Registro Imprese (карточка, процедуры несостоятельности): https://www.registroimprese.it/",
    "REN / лицензия ЕС — Portale dell'Automobilista: https://www.ilportaledellautomobilista.it/",
    "VIES IT: https://ec.europa.eu/taxation_customs/vies/",
    "DURC online (INPS/INAIL)",
    "Командирование (каботаж, cross-trade): https://www.postingdeclaration.eu"
  ],
  "waste": "FIR (art. 193 D.Lgs. 152/2006); с 13.02.2026 цифровой xFIR через RENTRI (https://www.rentri.gov.it/) для обязанных регистрироваться; перевозчик в Albo Gestori Ambientali (кат. 4/5); terre e rocce как sottoprodotto — DPR 120/2017, documento di trasporto (unconfirmed)",
  "places": "Enilive (Eni), Q8, IP, Tamoil, Esso; широкая сеть LNG (unconfirmed); 112 NUE, также 113/115/118 (unconfirmed)",
  "language": { "ui": "it", "driverLanguage": "IT" },
  "unconfirmed": ["праздники кроме 4.10 — по памяти", "налоговые пороги трасферты с 2027", "редакция art. 83-bis", "класс 5 = 5+ осей", "даты обязательности FatturaPA", "Albo Gestori Ambientali и DPR 120/2017"]
}
```
