# Хорватия (HR) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — видел в официальном/первичном источнике (Narodne novine, zakon.hr — консолидированный текст, Porezna uprava, HAC) или проверено живым запросом в этой сессии; **не подтверждено** — вторичный источник или память, перед выкладкой сверить.

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| OIB — 11 цифр, контрольная ISO 7064 MOD 11,10 | алгоритм сошёлся на 3 реальных номерах из VIES (HT, INA, Hrvatske vode); официальной страницы Porezna uprava с формулой не открыл — **подтверждено на данных** |
| НДС-номер = `HR` + OIB | **подтверждено** VIES (HR81793146560 → «Hrvatski Telekom d.d.», адрес) |
| VIES для HR отдаёт название и адрес | **подтверждено** живым запросом 04.12.2026 |
| Валюта EUR (с 1.1.2023), пояс `Europe/Zagreb` | EUR — **подтверждено** (HAC: цены в евро по закону о введении евро с 1.1.2023) |
| НДС 25 % (сниженные 13 % и 5 %) | **подтверждено** Your Europe (проверено 13.07.2026) |
| Массы 18/26/32 т, сцепка 40 т, 44 т — только интермодал с 3-осным тягачом | **подтверждено** Pravilnik o tehničkim uvjetima vozila, čl. 13 |
| Праздники (14 дней, переноса нет) | **подтверждено** Zakon o blagdanima (NN 110/19, 72/25), čl. 1, 4 |
| Минимальная плата 2026 — 1 050,00 € брутто | **подтверждено** Uredba NN 132/2025 |

### Нужны изменения продукта

1. **Массы**: `case 'HR'` в `mass.ts` — как общий ЕС (40 т), но 44 т только для интермодального 45-футового контейнера с 3-осным тягачом.
2. **Праздники HR** в `countryHolidays` (Tijelovo = Пасха + 60).
3. **Суточные**: внутри — 15 € (8–12 ч) / 30 € (> 12 ч); за границей — таблица Odluka (NN 16/2024) по странам, 8–12 ч — 50 %.
4. **eRačun (Fiskalizacija 2.0)** — плательщики НДС уже с 1.1.2026 обязаны выставлять и принимать структурированные e-счета B2B внутри страны; PDF-счёт RAHTIS для хорватского плательщика НДС **недостаточен** (раздел 5).
5. **Дорожный сбор** — закрытая система HAC по участкам (категория IV), переход на свободный поток (ENC обязателен для тяжёлых) по новому закону NN 156/2025; дата старта не найдена.

### Риски

- Odluka о зарубежных суточных — версия NN 16/2024; новее не искал до конца — **не подтверждено**, что действует в декабре 2026.
- Дата перехода HAC на свободный поток (ESNC) — в законе не нашёл.

---

## 2. countryPackage

- **OIB** (osobni identifikacijski broj) — один номер и для компаний, и для физлиц, выдаёт Porezna uprava. Пример: **81793146560** (Hrvatski Telekom d.d.) — VIES valid, **подтверждено**.
- Контрольная (ISO 7064 MOD 11,10): `a = 10; для каждой из первых 10 цифр d: a = (a + d) mod 10; если a = 0 → a = 10; a = (2·a) mod 11`; `k = 11 − a`; если k = 10 → 0. Пример: 1234567890 → a = 8 → k = 3 → «12345678903» верен; HT 8179314656**0**, INA 2775956062**5**, Hrvatske vode 2892138300**1** — расчёт сходится (проверено скриптом).
- MBS (matični broj subjekta, 9 цифр, sudski registar) — вторичный, не нужен.
- **НДС**: `HR` + 11 цифр (= OIB). **Подтверждено** VIES.
- Реестр: sudski registar — https://sudreg.pravosudje.hr (редирект на `/ords/r/esudreg/public/1`, поиск по OIB/MBS); прямой ссылки на карточку по OIB не нашёл → `registryUrl` = null.
- Телефон **+385**; индекс **5 цифр** («10000 Zagreb», VIES: «10020 Zagreb-Novi Zagreb») — формат по VIES **подтверждено**.
- Номерной знак «ZG 1234-AB» — **не подтверждено**.

## 3. Массы

Pravilnik o tehničkim uvjetima vozila u prometu na cestama (NN 85/2016 + изменения, консолидированный текст zakon.hr), **čl. 13 st. 1** — **подтверждено**:

- одиночные: 2 оси **18 т** (альт. топливо +1 т); 3 оси **25 т / 26 т** (сдвоенные + пневмо или ≤ 9,5 т на ось); 4 оси **31 т / 32 т** (те же условия);
- сцепка 4 оси (2+2) **36 т**; тягач 2 + п/п 2 — 36 т, 38 т при условиях;
- сцепки **5–6 осей — 40 т** (1.2.1);
- тягач + п/п 5–6 осей с **интермодальным контейнером до 45 футов**: 2-осный тягач **42 т**, 3-осный **44 т** (1.2.2 c, d);
- всё, что не перечислено — 40 т (1.11).

## 4. Оплата водителя и суточные

- **Минимальная плата**: 2026 — **1 050,00 € брутто/мес.** (Uredba NN 132/2025) — **подтверждено**; 2027 — **1 130 €** (Uredba NN 124/2026, 30.10.2026) — **подтверждено** по заголовку NN и vlada.gov.hr, текст не открывал.
- Надбавки (сверхурочные, ночь, воскресенье, праздник) — Zakon o radu čl. 94: размер «povećane plaće» — в коллективном договоре/договоре; отраслевые проценты не искал — **не подтверждено**.
- **Праздники** (Zakon o blagdanima čl. 1, переноса с воскресенья нет — čl. 4) — **подтверждено**: 1.1, 6.1, Uskrs, Uskrsni ponedjeljak, Tijelovo (Пасха + 60), 1.5, 30.5, 22.6, 5.8, 15.8, 1.11, 18.11, 25.12, 26.12. Православные/мусульмане/иудеи — право на свой день (не общий выходной).
- **Суточные внутри** (неналоговый предел, Porezna uprava) — **подтверждено**: > 8 до 12 ч — **до 15,00 €**, > 12 ч — **до 30,00 €**; «rad na terenu» — до 30 €.
- **За границей**: > 12 ч — до сумм для госслужащих, 8–12 ч — 50 % (Porezna uprava, **подтверждено**). Суммы — Odluka o visini dnevnice za službeno putovanje u inozemstvo (NN 16/2024, с 8.2.2024) — **подтверждено** как текст: AT, DE, FR, NL, BE, CH, SE, DK, FI — **90 €**; IT, SI, CZ, ES — **80 €**; HU, SK, PL, RO, BG — **70 €**; RS, BA, ME — **50 €**. Uredba: 1 дневница за каждые 24 ч + остаток > 12 ч (по вторичному описанию — **не подтверждено**).
- Особого правила для водителей международных перевозок не нашёл (есть только для моряков: 40/60 €).
- Соседи: SI, HU, RS, BA, ME.

## 5. Электронные счета (Fiskalizacija 2.0)

Porezna uprava, FAQ «Izdavanje i primanje eRačuna…» (обновлено 30.01.2026) — **подтверждено**:
- **с 1.1.2026** плательщики НДС обязаны **выставлять, принимать и фискализировать eRačun** во внутренних B2B; не-плательщики НДС (часть) — принимать с 2026, выставлять с **1.1.2027**;
- формат — «EU norma i HR proširenje» (EN 16931 + HR CIUS), через **informacijski posrednik** из списка Porezna uprava (полномочие через FiskAplikacija); MIKROeRAČUN — бесплатное приложение для не-плательщиков НДС; B2G — через **FINA** (закон о e-счетах в госзакупках);
- обязанность только для внутренних операций; невыдача eRačun — тяжкое нарушение (čl. 71 Zakona o fiskalizaciji).

Для RAHTIS: хорватскому перевозчику-плательщику НДС нужна выгрузка UBL 2.1 (HR CIUS) в его посредника, или интеграция с посредником.

## 6. Проверка контрагента

| Что | Где | Статус |
|---|---|---|
| Регистр компаний | sudreg.pravosudje.hr (Zakon o sudskom registru) | **подтверждено** (адрес в законе, сайт отвечает) |
| НДС | VIES | **подтверждено** |
| Лицензия перевозчика | Registar prijevoznika (Pravilnik NN 56/2014; лицензию выдаёт ured državne uprave u županiji / Grad Zagreb); открытые данные — data.gov.hr «Registar prijevoznika» | **частично**: веб-поиск не нашёл |
| Несостоятельность | e-oglasna.pravosudje.hr | **не подтверждено** |
| Posting | IMI, postingdeclaration.eu | общее для ЕС |

## 7. Грунт и отходы

Zakon o gospodarenju otpadom; **prateći list (PL-O)** сопровождает каждую передачу отхода (неопасного и опасного), электронно в **e-ONTO** (Naputak o informacijskom sustavu gospodarenja otpadom, NN 44/2026); распечатка ePL из e-ONTO действительна без печати; перевозчик — в реестре ONTO-P — **подтверждено** по NN/министерству (вторично-официальные выдержки). Грунт, используемый на той же стройке, — вне отходов (как в ЕС) — **не подтверждено**.

## 8. Бухгалтерия

Pantheon (Datalab), Minimax, Synesis, e-Računi, Rhea — по знанию рынка, **не подтверждено**.

## 9. Места и номера

112 — единый (**подтверждено** как стандарт ЕС); 192 полиция, 193 пожарные, 194 скорая — **не подтверждено**. Заправки: INA, Tifon, Petrol, Crodux, MOL — **не подтверждено**. Порты: Rijeka (Brajdica, AGCT), Ploče.

## 10. Дорожный сбор

- **Сейчас**: закрытая система по участкам (HAC, а также ARZ, Bina-Istra, AZM). Категория **IV** = 4+ оси > 3,5 т или 2-осник + 2–3-осный прицеп, или 3-осник с прицепом (**подтверждено**, hac.hr). Цены в € с НДС; пример: A1 Zagreb → Split, кат. IV — **83,70 €**, Zagreb → Zadar centar — **57,30 €** (**подтверждено**, страница hac.hr; дата цен на странице — «с 1.1.2023», актуальность 2026 не подтверждена). ≈ 0,21–0,23 €/км (длина ~380 км — **не подтверждено**).
- **Новый Zakon o naplati cestarine NN 156/2025** (с 1.1.2026): единая система в свободном потоке (ESNC), для тяжёлых (> 3,5 т) **обязателен ENC 5,8 GHz** (čl. 15 st. 3), сбор за загрязнение воздуха для тяжёлых — не позднее 25.03.2026 (čl. 10) — **подтверждено**; дата запуска свободного потока — **не найдена**.

## 11. Открытые вопросы

1. Дата запуска ESNC и новые тарифы с внешними издержками/Euro-классами.
2. Действует ли Odluka NN 16/2024 в 2026 (или есть новая).
3. Надбавки по отраслевому KU для перевозок.
4. eRačun: выгрузка HR CIUS из RAHTIS.
5. Ссылка на карточку sudreg по OIB; веб-поиск лицензий перевозчиков.

## Источники

- VIES REST: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/HR/vat/81793146560 (и 27759560625, 28921383001)
- НДС: https://www.europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm
- Pravilnik o tehničkim uvjetima vozila (čl. 13): https://www.zakon.hr/c/podzakonski-propis/26485/ ; https://narodne-novine.nn.hr/clanci/sluzbeni/2016_09_85_1864.html
- Zakon o blagdanima: https://www.zakon.hr/z/372/
- Minimalna plaća 2026: https://narodne-novine.nn.hr/clanci/sluzbeni/2025_10_132_1931.html ; 2027: https://narodne-novine.nn.hr/clanci/sluzbeni/2026_10_124_1481.html
- Neoporezivi primici: https://porezna-uprava.gov.hr/hr/neoporezive-naknade-potpore-darovi-nagrade-dnevnice-dodaci-otpremnine-i-drugi-primici-koji-se-ne-smatraju-dohotkom-od-nesamostalnog-rada/4680
- Odluka o dnevnicama (inozemstvo): https://narodne-novine.nn.hr/clanci/sluzbeni/full/2024_02_16_277.html
- eRačun FAQ: https://porezna-uprava.gov.hr/hr/izdavanje-i-primanje-eracuna-i-fiskalizacija-eracuna-azurirano-30-01-2026/8047
- Zakon o naplati cestarine NN 156/2025: https://narodne-novine.nn.hr/clanci/sluzbeni/full/2025_12_156_2346.html
- HAC cijene: https://www.hac.hr/en/toll/toll-rates/a1 , https://www.hac.hr/en/toll/toll-rates/a2
- e-ONTO Naputak NN 44/2026: https://narodne-novine.nn.hr/clanci/sluzbeni/2026_04_44_518.html
- Registar prijevoznika: https://narodne-novine.nn.hr/clanci/sluzbeni/2014_05_56_1053.html
- Sudski registar: https://sudreg.pravosudje.hr

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": { "label": "OIB", "example": "81793146560", "format": "^\\d{11}$", "check": "ISO 7064 MOD 11,10: a=10; для каждой из 10 первых цифр: a=(a+d) mod 10, если 0 → 10; a=(2a) mod 11; контрольная = 11−a (10 → 0). Пример 1234567890 → a=8 → 3; HT 81793146560 → 0 ✓" },
    "vat": { "prefix": "HR", "format": "^\\d{11}$", "fromBusinessId": "HR + OIB", "check": "как OIB" },
    "registryUrl": null,
    "registryUrlNote": { "unconfirmed": "поиск на https://sudreg.pravosudje.hr по OIB вручную; прямой ссылки на карточку не нашёл" },
    "vatStandardBps": 2500, "fuelVatBps": 2500,
    "fuelVatNote": { "unconfirmed": "дизель по стандартной ставке — не проверял отдельно" },
    "phonePrefix": "+385", "postcodeRegex": "^\\d{5}$", "timeZone": "Europe/Zagreb", "currency": "EUR",
    "sample": { "plate": "ZG 1234-AB", "city": "Zagreb", "address": "Radnička cesta 21, 10000 Zagreb", "place": "Rijeka, kontejnerski terminal Brajdica", "person": "Ivan Horvat", "email": "ivan@primjer.hr", "company": "Prijevoz Kovačević d.o.o.", "unconfirmed": "формат номерного знака" }
  },
  "mass": { "rigid": { "2": 18000, "3": 26000, "4": 32000 }, "combination5plus": 40000, "max": 44000, "notes": "Pravilnik o tehničkim uvjetima vozila čl. 13: 3 оси 25 т (26 т — сдвоенные+пневмо), 4 оси 31 т (32 т — те же условия); 4-осная сцепка 36 т (38 т тягач+п/п при условиях); 5–6 осей 40 т; 44 т только тягач 3 оси + п/п с интермодальным контейнером ≤ 45 футов (2-осный тягач — 42 т); альт. топливо +1 т к одиночным" },
  "holidays": ["01-01", "01-06", "easter-sunday", "easter-monday", "corpus-christi (Пасха + 60)", "05-01", "05-30", "06-22", "08-05", "08-15", "11-01", "11-18", "12-25", "12-26"],
  "holidaysNote": "Zakon o blagdanima NN 110/19, 72/25 čl. 1; праздник в воскресенье не переносится (čl. 4)",
  "neighbours": ["SI", "HU", "RS", "BA", "ME"],
  "allowances": {
    "domestic": "неналоговый предел: > 8 до 12 ч — 15,00 €, > 12 ч — 30,00 € (Pravilnik o porezu na dohodak; Porezna uprava)",
    "abroad": "> 12 ч — ставка Odluka NN 16/2024 (AT/DE/FR/NL/BE/CH/SE/DK/FI 90 €; IT/SI/CZ/ES 80 €; HU/SK/PL/RO/BG 70 €; RS/BA/ME 50 €), 8–12 ч — 50 %",
    "drivers": "отдельного правила для водителей не нашёл; работодатель вправе платить меньше — пределы только налоговые",
    "unconfirmed": "действует ли Odluka NN 16/2024 в 2026; правило «24 ч + остаток > 12 ч»"
  },
  "minWage2026": "1 050,00 € брутто/мес. (Uredba NN 132/2025); 2027 — 1 130 € (NN 124/2026)",
  "tolls": { "system": "закрытая система по участкам, категория IV для 4+ осей; по Zakon o naplati cestarine NN 156/2025 — переход на свободный поток ESNC, ENC 5,8 GHz обязателен для > 3,5 т", "operator": "Hrvatske autoceste (HAC); также ARZ, Bina-Istra, AZM (концессионеры — не подтверждено)", "truckRateExample": "кат. IV A1 Zagreb → Split 83,70 € с НДС (≈ 0,22 €/км), Zagreb → Zadar centar 57,30 €", "source": "https://www.hac.hr/en/toll/toll-rates/a1", "unconfirmed": "цены помечены «с 1.1.2023», актуальность на 12.2026 и дата запуска ESNC не подтверждены" },
  "accounting": ["Pantheon (Datalab)", "Minimax", "Synesis", "e-Računi", "Rhea"],
  "accountingNote": { "unconfirmed": "список по знанию рынка" },
  "einvoicing": "Fiskalizacija 2.0: с 1.1.2026 плательщики НДС выставляют, принимают и фискализируют eRačun (EN 16931 + HR CIUS) во внутренних B2B через информационного посредника; не-плательщики НДС принимают с 2026, выставляют с 1.1.2027; B2G — через FINA",
  "chainChecks": ["Sudski registar: https://sudreg.pravosudje.hr", "VIES (HR+OIB)", "Registar prijevoznika (лицензия; data.gov.hr/ckan/dataset/registar-prijevoznika) — веб-поиск не подтверждён", "Несостоятельность: https://e-oglasna.pravosudje.hr (не подтверждено)", "Posting: https://www.postingdeclaration.eu"],
  "waste": "prateći list PL-O (ePL в e-ONTO, Naputak NN 44/2026) для любого отхода, в т. ч. грунта как отхода; перевозчик в реестре ONTO-P",
  "places": "112; заправки INA, Tifon, Petrol, Crodux, MOL (не подтверждено); порты Rijeka, Ploče",
  "language": { "ui": "hr", "driverLanguage": "HR" }
}
```
