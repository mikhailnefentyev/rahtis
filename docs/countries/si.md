# Словения (SI) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — прочитано в первоисточнике (gov.si, pisrs.si) или проверено живым запросом (VIES); **не подтверждено** — по вторичным источникам или по памяти. У uradni-list.si в этой сессии истёк сертификат, поэтому тексты Uradni list читал через pisrs.si и вторичные порталы (tax-fin-lex.si, racunovodstvo.net, racunovodja.com).

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| Davčna številka, 8 цифр, mod 11 (веса 8…2) | сходится на Petrol и Krka, оба действующие в VIES — **подтверждено** на данных; официального описания FURS не читал |
| VIES SI отдаёт название и адрес | **подтверждено** («PETROL D.D., LJUBLJANA», «DUNAJSKA CESTA 050, … 1000 LJUBLJANA») |
| НДС 22 % (снижены 9,5 % и 5 %) | **подтверждено** (Your Europe) |
| Нерабочие дни — 15 дней (с Пасхой и Троицей в воскресенье) | **подтверждено** gov.si (обновлено 5.11.2026) и ZPDPD-I (UL 1567/2026) |
| Минимальная зарплата 2026 — 1.481,88 € брутто | **подтверждено** (gov.si, новость 28.01.2026) |
| `Europe/Ljubljana`, EUR, +386, индекс 4 цифры | часовой пояс уже в `COUNTRY_TZ`; индекс «1000 LJUBLJANA», «8501 NOVO MESTO» — VIES |

### Нужны изменения продукта (по важности)

1. **Праздники SI** в `countryHolidays`: 1.1, **2.1**, 8.2, Пасха, Пасхальный понедельник, 27.4, 1.5, **2.5**, Троица (воскресенье), 25.6, 15.8, 31.10, 1.11, 25.12, 26.12. Восемь «новых» праздников (7.8, 17.8, 15.9, 23.9, 25.10, 10.11, 23.11, 8.6) — **рабочие дни**.
2. **Суточные за границей — доля по длительности**: > 14 ч — 100 %, 8–14 ч — 75 %, 6–8 ч — 25 %; ставка по стране (IT, AT, DE 66 €; HR, HU 48 €). `GENERIC` считает только полный день.
3. **E-счета B2B обязательны с 1.1.2028** (ZIERDED, e-SLOG / Peppol) — подготовить выгрузку e-SLOG 2.0.
4. **Массы**: 40 т, 44 т только на A3 (терминал Sežana — Fernetiči) и для интермодала.
5. **Отходы**: электронный evidenčni list в IS-Odpadki (ARSO).

### Риски

- Налог на суточные для частных работодателей (Uredba o davčni obravnavi povračil stroškov …) — суммы по racunovodja.com, текст Uredbe не читал — **не подтверждено**.
- Отраслевой коллективный договор для грузовых перевозок не найден (KP 1999 года устарел) — суточные водителей по нему — **не подтверждено**.
- Ставки DarsGo — в приложении к ceniku, не прочитано.

---

## 2. countryPackage

- **Matična številka** (AJPES, 10 цифр): первые 7 — номер субъекта, 7-я — контрольная, последние 3 — номер единицы («000» — головная). Пример Petrol d.d. — **5025796000** (сайт Petrol, годовые отчёты, LEI — **подтверждено**). Контрольная: веса 7,6,5,4,3,2 на первые 6 цифр; 11 − (сумма mod 11), 10 → 0. Petrol: 5·7+0·6+2·5+5·4+7·3+9·2 = 104; 104 mod 11 = 5; 11 − 5 = 6 = 7-я цифра ✓. Алгоритм — по памяти, **не подтверждено** официально.
- **Davčna številka** (FURS, 8 цифр) — основной номер для счёта и НДС. Контрольная (8-я): веса 8,7,6,5,4,3,2; 11 − (сумма mod 11); 10 → 0; остаток 0 → номер недопустим. Petrol 80267432: сумма 152, mod 11 = 9, 11 − 9 = 2 ✓. Krka 82646716: сумма 181, mod 11 = 5, 11 − 5 = 6 ✓.
- **ID za DDV**: SI + davčna številka (**подтверждено** VIES). Из matične številke не выводится.
- **Реестр**: AJPES ePRS — https://www.ajpes.si/prs/ (поиск по номеру, ссылки на карточку не нашёл; не открывал — **не подтверждено**). `registryUrl: null`.
- **Номерной знак**: «LJ 12-ABC» — регион + 5 знаков — **не подтверждено**.
- **Телефон**: +386, 8 цифр без нуля — **не подтверждено**.

---

## 3. Массы (Pravilnik o merah in masah vozil v cestnem prometu)

По выдержкам из приложений UL 44/2017 и 16/2022 (uradni-list.si, через поиск — **не подтверждено** полным текстом, действующая редакция после 2022 не проверена):

- Сцепки 5–6 осей: **40 т**; **44 т** только на A3 между Terminal Sežana и Terminal Fernetiči и для 3-осного тягача с полуприцепом с контейнером до 45 футов в интермодальной перевозке.
- 4-осный седельный поезд: 36 т.
- 3-осная машина: 25 т; 26 т при сдвоенных шинах и пневмоподвеске ведущей оси. Альтернативное топливо — +1 т, нулевой выброс — +2 т.
- 2 оси 18 т, 4 оси 32 т — по директиве 96/53, в выдержках не видел — **не подтверждено**.

```ts
case 'SI': {
  /* 04.12.2026: Pravilnik o merah in masah vozil (UL 44/2017, 16/2022) — 40 т; 44 т только A3 Sežana–Fernetiči и интермодал. */
  if (solo) return { kg: rigid({ 2: 18_000, 3: 26_000, 4: 32_000 }, motor.axles), basis: motor.axles === 2 ? 'exact' : 'upper' };
  if (totalAxles >= 5) return { kg: 40_000, basis: 'upper' };
  return { kg: 36_000, basis: 'upper' };
}
```

---

## 4. Оплата и суточные

### Минимальная зарплата (Zakon o minimalni plači)

- 2026: **1.481,88 € брутто/мес** за работу с 1.1.2026 по 31.12.2026 (gov.si 28.01.2026; UL 6/2026 — **подтверждено**). 2025 — 1.277,72 €.
- Почасовой ставки в законе нет. Для неделей 40 ч: 1.481,88 / 174 ≈ 8,52 € — расчёт, **не подтверждено**.
- 2027 — не найдено.

### Праздники (ZPDPD; ZPDPD-I, UL 1567/2026 от 2.10.2026) — **подтверждено**

Нерабочие: 1.1, 2.1, 8.2, Velika noč (воскресенье), Velikonočni ponedeljek, 27.4, 1.5, 2.5, Binkoštna nedelja, 25.6, 15.8, 31.10, 1.11, 25.12, 26.12. ZPDPD-I добавил 7.8 (dan Triglava) как **рабочий** праздник. С воскресенья праздник не переносится.

### Внутренние суточные

| Длительность | Без налога (частный сектор)* | Госсектор 2026** |
|---|---|---|
| 6–8 ч | 9,69 € | 7,38 € |
| 8–12 ч | 13,88 € | 13,46 € |
| > 12 ч | 27,81 € | 26,99 € |

\* Uredba o davčni obravnavi povračil stroškov in drugih dohodkov iz delovnega razmerja, с 1.1.2023, по racunovodja.com — **не подтверждено** текстом. С завтраком: 8–12 ч −15 %, > 12 ч −10 %.
\** gov.si «Povračila stroškov» (KP za negospodarske dejavnosti) — **подтверждено**. Бесплатное питание: завтрак −20 %, обед или ужин −40 %.

### Суточные за границей (Uredba o povračilu stroškov za službena potovanja v tujino, UL 102/2025, с 1.1.2026)

Полосы: **> 14–24 ч — 100 %**, **> 8–14 ч — 75 %**, **> 6–8 ч — 25 %**. Те же доли — налоговый предел для частных работодателей (racunovodja.com). Бесплатное питание при > 14 ч: завтрак −10 %, завтрак + обед/ужин −45 %, всё −80 %; при 8–14 ч: −15 % / −55 % / −80 %.

Ставки, EUR за > 14 ч (racunovodstvo.net, со ссылкой на UL 102/25 — **не подтверждено** приложением):

| 66 € | 48 € | 76 € | прочие |
|---|---|---|---|
| IT, AT, DE, FR, NL, ES, CH | HR, HU, CZ, SK, PL, RS, BA, MT, RO, BG | BE | 60 USD |

Суточные водителей международных перевозок: отраслевой KP не найден — **не подтверждено**.

### Соседи

IT, AT, HU, HR.

---

## 5. Электронные счета

| Пункт | Состояние |
|---|---|
| B2G | обязательны с 1.1.2015 через UJP (e-SLOG) — **не подтверждено** |
| B2B | **обязательны с 1.1.2028** — Zakon o izmenjavi elektronskih računov in drugih elektronskih dokumentov (ZIERDED), принят ДЗ 23.10.2025. Каналы: e-провайдеры, Peppol, прямая связь, бесплатное приложение miniBlagajna; стандарт **e-SLOG**; e-mail с PDF больше нельзя; отчёта в FURS нет (gov.si — **подтверждено** по выдержкам) |
| ViDA | cross-border после 2030 |

---

## 6. Проверка контрагента

| Механизм | Ссылка | Статус |
|---|---|---|
| AJPES ePRS (реестр) | https://www.ajpes.si/prs/ | **не подтверждено** |
| Несостоятельность — AJPES eObjave | https://www.ajpes.si/eObjave/ | **не подтверждено** |
| Плательщик НДС — FURS, VIES | https://ec.europa.eu/taxation_customs/vies/ | **подтверждено** (VIES) |
| Лицензия ЕС на перевозку | выдаёт GZS / OZS, реестр licenc — **не подтверждено** | — |
| Командирование | https://www.postingdeclaration.eu | — |

Цепной ответственности заказчика (как в IT art. 83-bis) не нашёл — **не подтверждено** (отсутствие).

---

## 7. Грунт и отходы

- **Evidenčni list** заполняется в IS-Odpadki (ARSO, https://odpadki.arso.gov.si/). Действителен после электронной подписи отправителя (при передаче) и получателя (в течение 15 дней). Опасный отход едет с копией (можно электронной). Отправитель может поручить получателю заполнить лист за него (SPOT / gov.si — **подтверждено** по выдержкам).
- Перевозчик отходов — в evidenca prevoznikov odpadkov при ARSO — **не подтверждено**.
- Чистый грунт для повторного использования на месте — не отход (директива 2008/98) — **не подтверждено** национальным текстом.
- Для `wasteDocs.ts`: неопасные и опасные — `STATE` (`{ name: 'IS-Odpadki (ARSO) — evidenčni list', url: 'https://odpadki.arso.gov.si/' }`).

---

## 8. Бухгалтерские программы

Minimax, Pantheon (Datalab), Vasco, Birokrat, SAOP iCenter — **не подтверждено**. Все — с выгрузкой e-SLOG (оценка).

---

## 9. Места, экстренные номера

- Заправки: Petrol, OMV, MOL, Shell — **не подтверждено**.
- Luka Koper (контейнерный и ро-ро терминал), Terminal Sežana — **не подтверждено**.
- 112 — спасатели, пожарные, скорая; 113 — полиция (**не подтверждено**).

---

## 10. Дорожный сбор (DarsGo)

- Электронная система free-flow **DarsGo** для машин > 3,5 т: устройство на машине, оплата за пройденные участки (DARS).
- Классы: R2 (2 оси), R3 (3 оси), R4 (4+ осей) — **не подтверждено** определение.
- Тариф зависит от класса, EURO (0–III, IV, V, EEV, VI; альтернативное топливо, кроме гибридов, — как EURO VI) и CO₂ (1–5).
- Cenik cestnine — действующая редакция с 26.10.2026 (tax-fin-lex — **подтверждено** как редакция). Суммы без НДС, НДС 22 % сверху. Ставки участков — в приложении (не прочитано).
- Ориентир: ≈ 0,16 €/км (EURO VI) — 0,25 €/км (EURO 0) — autopay.eu, **не подтверждено**.

---

## 11. Открытые вопросы

1. Приложение к ceniku DarsGo — ставки R4 EURO VI CO₂ 1 по участкам.
2. Uredba o davčni obravnavi povračil — текст и суммы 2026; правила для водителей международных перевозок.
3. Pravilnik o merah in masah vozil — действующая редакция (18 / 32 т, 44 т).
4. Реестр лицензий перевозчиков (GZS/OZS) и ссылка AJPES по номеру.
5. Тексты на sl — вычитать носителем.

## Источники (открыты в этой сессии)

- VIES: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/SI/vat/80267432 , …/82646716
- НДС: https://europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm
- Праздники: https://www.gov.si/teme/drzavni-prazniki-in-dela-prosti-dnevi/ ; ZPDPD-I: https://pisrs.si/api/uradni-list/objava/u20261567.pdf
- Минимальная зарплата: https://www.gov.si/novice/2026-01-28-dolocen-znesek-minimalne-place-za-2026/
- Суточные госсектора: https://www.gov.si/teme/povracila-stroskov-in-drugi-osebni-prejemki/
- Налоговые пределы: https://www.racunovodja.com/Clanek/355
- Зарубежные ставки: https://www.racunovodstvo.net/tabelice/53/dnevnice-za-sluzbena-potovanja-v-tujino ; Uredba: https://tax-fin-lex.si/Dokument/Podrobnosti/e3bc4f63-3365-4b98-b6b6-92f3fbca3840
- Массы (выдержки): https://www.uradni-list.si/files/RS_-2017-044-02206-OB~P002-0000.PDF , https://www.uradni-list.si/files/RS_-2022-016-00296-OB~P002-0000.PDF
- Cenik cestnine: https://tax-fin-lex.si/dokument/podrobnosti/d3962179-b42f-4103-b964-849272110f54 ; ориентир: https://mobility.autopay.eu/sl/znanje/vodnik-za-voznike/cestnina-slovenija/
- E-счета: https://www.gov.si/novice/2025-10-23-drzavni-zbor-sprejel-zakon-o-izmenjavi-elektronskih-racunov-in-drugih-elektronskih-dokumentov/
- Evidenčni listi: https://www.gov.si/zbirke/storitve/evidencni-listi/
- Matična Petrol: https://www.petrol.eu/petrol-group/about-petrol-group

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": { "label": "Davčna številka", "example": "80267432", "format": "^[1-9]\\d{7}$", "check": "веса 8,7,6,5,4,3,2 на цифры 1–7; контрольная = 11 − (сумма mod 11); 10 → 0; остаток 0 → номер недопустим. 80267432: 8·8+0·7+2·6+6·5+7·4+4·3+3·2 = 152, 152 mod 11 = 9, 11 − 9 = 2 ✓" },
    "secondaryId": { "label": "Matična številka", "example": "5025796000", "format": "^\\d{10}$", "check": "веса 7,6,5,4,3,2 на цифры 1–6; 7-я = 11 − (сумма mod 11), 10 → 0; 5025796000: 104 mod 11 = 5 → 6 ✓ (unconfirmed)" },
    "vat": { "prefix": "SI", "format": "^[1-9]\\d{7}$", "fromBusinessId": "SI + davčna številka", "check": "тот же mod 11, что у davčne številke" },
    "registryUrl": null,
    "vatStandardBps": 2200, "fuelVatBps": 2200,
    "phonePrefix": "+386", "postcodeRegex": "^\\d{4}$", "timeZone": "Europe/Ljubljana", "currency": "EUR",
    "sample": { "plate": "LJ 12-ABC", "city": "Ljubljana", "address": "Tržaška cesta 12, 1000 Ljubljana", "place": "Luka Koper, kontejnerski terminal", "person": "Janez Novak", "email": "janez@primer.si", "company": "Prevozi Kovač d.o.o." },
    "unconfirmed": ["registryUrl", "plate format", "phone", "matična številka check", "fuelVatBps — стандартная ставка, отдельно не проверял"]
  },
  "mass": { "rigid": { "2": 18000, "3": 26000, "4": 32000 }, "combination5plus": 40000, "max": 44000, "notes": "40 т для 5–6 осей; 44 т только на A3 Terminal Sežana — Terminal Fernetiči и для 3-осного тягача с контейнером до 45 футов в интермодале; 4-осный седельный поезд 36 т; 3 оси 25 т (26 т при сдвоенных шинах и пневмоподвеске); альтернативное топливо +1 т, нулевой выброс +2 т; 18 и 32 т — unconfirmed" },
  "holidays": ["01-01", "01-02", "02-08", "easter-sunday", "easter-monday", "04-27", "05-01", "05-02", "pentecost-sunday", "06-25", "08-15", "10-31", "11-01", "12-25", "12-26"],
  "neighbours": ["IT", "AT", "HU", "HR"],
  "allowances": {
    "domestic": "без налога (частный сектор, Uredba o davčni obravnavi …, с 2023, unconfirmed): 6–8 ч 9,69 €, 8–12 ч 13,88 €, > 12 ч 27,81 €; госсектор 2026: 7,38 / 13,46 / 26,99 €",
    "abroad": "Uredba UL 102/2025 с 1.1.2026: > 14 ч 100 %, 8–14 ч 75 %, 6–8 ч 25 %; IT/AT/DE/FR/NL/ES/CH 66 €, HR/HU/CZ/SK/PL/RS/BA/MT/RO/BG 48 €, BE 76 €, прочие 60 USD; бесплатное питание при > 14 ч −10/−45/−80 %",
    "drivers": "отраслевой KP для грузовых перевозок не найден (unconfirmed); налоговый предел за границей = те же доли от ставок Uredbe"
  },
  "minWage2026": "1.481,88 € брутто/мес (с 1.1.2026, UL 6/2026)",
  "tolls": { "system": "DarsGo — электронный free-flow для > 3,5 т; классы R2/R3/R4 по осям × EURO × CO₂", "operator": "DARS d.d.", "truckRateExample": "ориентир 0,16 €/км EURO VI — 0,25 €/км EURO 0 + НДС 22 % (unconfirmed; ставки — приложение к ceniku, редакция с 26.10.2026)", "source": "https://tax-fin-lex.si/dokument/podrobnosti/d3962179-b42f-4103-b964-849272110f54" },
  "accounting": ["Minimax", "Pantheon (Datalab)", "Vasco", "Birokrat", "SAOP iCenter"],
  "einvoicing": "B2G обязательно (e-SLOG через UJP, с 2015 — unconfirmed); B2B обязательно с 1.1.2028 (ZIERDED: e-SLOG / Peppol / miniBlagajna, PDF по e-mail нельзя, отчёта в FURS нет)",
  "chainChecks": [
    "AJPES ePRS: https://www.ajpes.si/prs/",
    "AJPES eObjave (несостоятельность): https://www.ajpes.si/eObjave/",
    "VIES SI: https://ec.europa.eu/taxation_customs/vies/",
    "Лицензия ЕС — GZS/OZS (unconfirmed)",
    "Командирование: https://www.postingdeclaration.eu"
  ],
  "waste": "электронный evidenčni list в IS-Odpadki (ARSO, https://odpadki.arso.gov.si/): подписи отправителя при передаче и получателя в 15 дней; опасный — копия листа в машине; перевозчик в evidenca prevoznikov odpadkov (unconfirmed)",
  "places": "Petrol, OMV, MOL, Shell; Luka Koper, Terminal Sežana; 112, полиция 113 (unconfirmed)",
  "language": { "ui": "sl", "driverLanguage": "SL" },
  "unconfirmed": ["налоговые пределы внутренних суточных", "ставки DarsGo", "массы 18/32 т и действующая редакция Pravilnika", "лицензии GZS/OZS", "accounting", "places"]
}
```
