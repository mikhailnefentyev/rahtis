# Франция (FR) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — прочитано в первоисточнике (Légifrance, service-public.gouv.fr, impots.gouv.fr, ecologie.gouv.fr, urssaf.fr) или проверено живым запросом в этой сессии; **не подтверждено** — вторичный источник или память, перед выкладкой сверить. Форма данных — по `docs/countries/BRIEF-EU.md`, образец — `cz.md`.

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| SIREN, 9 цифр, Luhn | EDF 552081317 — Luhn сумма 30 → ok; карточка в API recherche-entreprises (активна) — **подтверждено** на данных; текст стандарта (INSEE) не открывал |
| TVA = FR + ключ 2 цифры + SIREN, ключ = (12 + 3·(SIREN mod 97)) mod 97 | EDF: 552081317 mod 97 = 94 → (12+282) mod 97 = 3 → **FR03552081317**; совпадает с API и VIES (isValid=true, «ELECTRICITE DE FRANCE», 04.12.2026) — **подтверждено** |
| VIES для FR отдаёт название и адрес | **подтверждено** живым запросом (бывает `MS_MAX_CONCURRENT_REQ` — повторять) |
| Реестр: annuaire-entreprises.data.gouv.fr + открытый API recherche-entreprises.api.gouv.fr без ключа | **подтверждено** (API вернул EDF с TVA) |
| НДС 20 % | общеизвестно; страницу CGI art. 278 не открывал — **не подтверждено** в сессии |
| Часовой пояс `Europe/Paris` | уже в `COUNTRY_TZ` |
| Места водителя | **4 337 точек FR** в «Грузовые стоянки Европы — обогащённая база.csv» (High 1 216, Medium 3 121), широта 41,60–51,06 (вкл. Корсику) |

### Нужны изменения продукта (по важности)

1. **Массы**: 44 т только для перевозки **целиком по территории Франции** (R312-4 III); международная — 40 т (кроме интермодала 42/44 т). Двухосный — **19 т** (не 18). Нужен `case 'FR'` (раздел 3).
2. **Праздники FR** (11 дней, L3133-1) + Эльзас-Мозель (+Страстная пятница, +26.12).
3. **Суточные**: отраслевой протокол CCN 16 (avenant n° 81, 2026) — отдельные «indemnité de repas», «casse-croûte», «grand déplacement», а не дневная ставка; правило `FR_CCN16` (раздел 4).
4. **Электронные счета**: с **1.9.2026** все обязаны **принимать** через plateforme agréée; выставлять — крупные/ETI с 1.9.2026, PME/микро с **1.9.2027** (раздел 5). Для RAHTIS — выгрузка Factur-X/UBL в PA клиента.
5. **Проверка контрагента**: attestation de vigilance URSSAF при договоре ≥ 5 000 € HT, повтор каждые 6 мес. (раздел 6).
6. **Отходы**: опасные — BSDD в **Trackdéchets**; реестры отходов и terres excavées — через Trackdéchets с 5.5.2025 (раздел 7).
7. **Дорожные сборы**: платные автомагистрали концессий (класс 4), национального км-сбора нет; **R-Pass Alsace** с 1.1.2027 (раздел 10).

### Риски

- Euro 5 с 1.10.2025 не выше 40 т (FNTP, вторичный) — в тексте R312-4 не прочитал — **не подтверждено**.
- SMIC 12,51 €/ч с 1.12.2026 (décret 2026-1082, «coup de pouce»); возможна ещё одна индексация 1.1.2027 — следить.
- Суммы протокола CCN 16 на 2026 — только по вторичным (juristique.org), суммы расходятся у разных сайтов.

---

## 2. countryPackage

```json
{
  "countryPackage": {
    "code": "FR",
    "eu": true,
    "timeZone": "Europe/Paris",
    "currency": "EUR",
    "vatStandardBps": 2000,
    "vatReducedBps": [1000, 550, 210],
    "businessId": {
      "label": "SIREN",
      "labels": { "fr": "SIREN", "en": "Company ID (SIREN)" },
      "example": "552081317",
      "display": "552 081 317",
      "normalize": "убрать пробелы; из SIRET (14 цифр) взять первые 9",
      "regex": "^\\d{9}$",
      "checksum": "Luhn: справа налево удваивать каждую вторую цифру (−9 если > 9), сумма mod 10 = 0. 552081317: справа налево 7, 1→2, 3, 1→2, 8, 0→0, 2, 5→1, 5: 7+2+3+2+8+0+2+1+5 = 30 → ok"
    },
    "vatFromBusinessId": "FR + ключ + SIREN, ключ = (12 + 3·(SIREN mod 97)) mod 97, две цифры с ведущим нулём",
    "vies": { "returnsNameAddress": true, "example": "FR03552081317 → ELECTRICITE DE FRANCE, 22 AV DE WAGRAM 75008 PARIS" },
    "registryUrl": "https://annuaire-entreprises.data.gouv.fr/entreprise/{id}",
    "api": "https://recherche-entreprises.api.gouv.fr/search?q={id} (без ключа; nom_complet, siege, etat_administratif, TVA)",
    "phonePrefix": "+33",
    "postcode": "^\\d{5}$ (метрополия 01–95, Корсика 20xxx, DOM 97x — не подтверждено)",
    "driverLanguage": "FR",
    "sample": {
      "plate": "AB-123-CD",
      "city": "Lyon",
      "address": "12 rue de la République, 69002 Lyon",
      "place": "Port de Gennevilliers (HAROPA)",
      "person": "Julien Martin",
      "email": "julien.martin@exemple.fr",
      "company": "Transports Morel SARL"
    }
  }
}
```

Примечания: TVA-ключ бывает и не цифровым (у части новых номеров) — проверку ключа делать только для цифрового — **не подтверждено**. Номерной знак SIV «AB-123-CD» — **не подтверждено** официальным источником в сессии. У ИП (entrepreneur individuel) тоже есть SIREN — номер TVA выводится той же формулой.

---

## 3. Массы (Code de la route R312-4, в редакции с 1.1.2022, «en vigueur au 04/12/2026» — **подтверждено** Légifrance)

- I. PTAC: 2 оси (машина или прицеп) **19 т**; 3 оси машины / прицеп 3+ оси **26 т**; машина 4+ оси **32 т**.
- II. PTRA сцепок: **38 т** до 4 осей; **40 т** более 4 осей; **42 т** — тягач 2 оси + п/п 3 оси и **44 т** — тягач 3 оси + п/п, **только** интермодальная перевозка контейнера/съёмного кузова до 45 футов (II bis).
- III. Более 4 осей — **до 44 т**, если перевозка «réalisé entièrement sur le territoire national».
- Нагрузки осей — R312-2 и др. (13 т одиночная — по памяти, **не подтверждено**).
- Электрические грузовики — дерогация «теоретически до 46 т» (документ Assemblée nationale, вторичный) — **не подтверждено**.
- Euro 5 > 40 т запрещено с 1.10.2025 (fntp.fr) — **не подтверждено**.

```ts
case 'FR': {
  /* 04.12.2026: Code de la route R312-4 — 2 оси 19 т; > 4 осей 40 т, 44 т только внутренняя перевозка. */
  if (solo) return { kg: rigid({ 2: 19_000, 3: 26_000, 4: 32_000 }, motor.axles), basis: 'exact' };
  if (totalAxles <= 4) return { kg: 38_000, basis: 'exact' };
  return { kg: domestic ? 44_000 : 40_000, basis: 'upper' };   // интермодал 42/44 т — отдельно
}
```

---

## 4. Оплата водителя и суточные

- **SMIC**: **12,51 €/ч**, **1 897,35 €/мес.** (35 ч) — service-public.gouv.fr F2300 (проверено 1.12.2026) — **подтверждено**; действует с **1.12.2026** по décret n° 2026-1082 du 25.11.2026 (JO 26.11) — дата и номер по вторичным (weka.fr, juristique.org), **не подтверждено** Légifrance. До этого 12,31 €/ч — **не подтверждено**.
- Отраслевые минимумы — CCN transports routiers (IDCC 16), сетки по coefficient — не исследовано.
- **Праздники** (Code du travail L3133-1 — **подтверждено**): 1.1, Пасхальный понедельник, 1.5, 8.5, Вознесение (Пасха+39), Духов понедельник (Пасха+50; часто «journée de solidarité» — рабочий), 14.7, 15.8, 1.11, 11.11, 25.12. Эльзас-Мозель (Bas-Rhin, Haut-Rhin, Moselle): + Страстная пятница и 26.12 (L3134-13 — **не подтверждено**, не открывал).
- **Суточные внутри страны — протокол CCN 16** (frais de déplacement des ouvriers, avenant n° 81 от 2.12.2025, с 1.1.2026, расширен arrêté du 3.2.2026, JO 7.2.2026) — суммы по juristique.org, **не подтверждено** первоисточником:
  - indemnité de repas **16,36 €**; repas unique **10,07 €**; casse-croûte **8,87 €**;
  - grand déplacement: 1 repas + découcher **52,31 €**; 2 repas + découcher **68,67 €** (у travail-industrie.com 51,79 / 67,99 — расхождение).
  - Лимиты URSSAF 2026 без взносов (вторичные): ресторан в поездке 21,40 €, вне ресторана 10,40 €, на месте 7,50 €.
- **За границей**: для grand déplacement à l'étranger предел URSSAF — барем «frais de mission à l'étranger» (arrêté du 3 juillet 2006, ставки по странам на economie.gouv.fr/dgfip/taux-de-chancellerie/bareme-des-frais-de-mission-letranger) — **не подтверждено** (BOSS не открыт). Надбавка +18 % для международных рейсов в протоколе (travail-industrie.com) — **не подтверждено**.
- **Командирование в FR** (каботаж, cross-trade): декларация через IMI (postingdeclaration.eu), французский минимум = SMIC + сетка CCN 16 — **не подтверждено**.
- **Соседи**: BE, LU, DE, CH, IT, ES, AD, MC (+ GB через Ла-Манш, на практике).

---

## 5. Электронные счета

| Пункт | Состояние | Статус |
|---|---|---|
| B2B приём | все компании через **plateforme agréée (PA)** с 1.9.2026 | **подтверждено** impots.gouv.fr (дата 1.9.2026; «se déploie à partir du») |
| B2B выставление | крупные и ETI — 1.9.2026; **PME и микро — 1.9.2027** | **подтверждено** entreprendre.service-public.gouv.fr F31808 |
| e-reporting | данные сделок и платежей через PA с 1.9.2026 (поэтапно) | **подтверждено** impots.gouv.fr |
| Новые обязательные реквизиты | SIREN клиента, адрес доставки, характер операций, option débits | **подтверждено** F31808 |
| B2G | Chorus Pro (с 2020 для всех) | **не подтверждено** в сессии |
| Форматы | Factur-X, UBL, CII (socle) | **не подтверждено** |

---

## 6. Проверка контрагента

| Механизм | Суть | Статус |
|---|---|---|
| Obligation de vigilance (L8222-1 C. trav.) | договор **≥ 5 000 € HT**: при заключении и **каждые 6 мес.** требовать **attestation de vigilance** URSSAF; проверка по 15-значному коду на urssaf.fr; иначе солидарная ответственность за взносы/налоги субподрядчика при travail dissimulé | **подтверждено** urssaf.fr |
| Реестр/Kbis | annuaire-entreprises.data.gouv.fr (статус, TVA, dirigeants) | **подтверждено** |
| Лицензия перевозчика | Registre électronique national des entreprises de transport par route — списки (zip) на ecologie.gouv.fr, поиска по номеру нет | **подтверждено** как наличие списков |
| Неплатёжеспособность | BODACC (bodacc.fr) — procédures collectives | **не подтверждено** |
| Командирование | postingdeclaration.eu (IMI) | **не подтверждено** |

---

## 7. Грунт и отходы

- Опасные отходы — **BSDD электронно в Trackdéchets** (также BSDA асбест, BSFF, BSVHU) — **подтверждено** ecologie.gouv.fr.
- Реестры: перевозчики ведут хронологический реестр; с **5.5.2025** реестры отходов и **terres excavées et sédiments** (RNDTS, R541-43-1) передаются в Trackdéchets: отходы — 7 дней, terres excavées — до конца следующего месяца — **подтверждено**.
- Неопасный грунт: обязательного BSD нет; перевозчик отходов должен иметь **récépissé de déclaration** préfecture (R541-50 и сл., порог ~0,5 т неопасных / 0,1 т опасных за загрузку) — **не подтверждено**.
- Для `wasteDocs.ts`: неопасный — `PRINT` (бон перевозки + номер récépissé); опасный — `STATE` `{ name: 'Trackdéchets', url: 'https://trackdechets.beta.gouv.fr' }` (URL — **не подтверждено**).

---

## 8. Бухгалтерские программы (**не подтверждено**, рыночная оценка)

Sage 100, Cegid (Quadra/Loop), EBP Compta, Pennylane, ACD. Общий формат выгрузки — **FEC** (fichier des écritures comptables, LPF A47 A-1) — **не подтверждено** в сессии.

---

## 9. Места, экстренные номера

- 4 337 точек FR в базе стоянок; в fuel_brand чаще Intermarché, TotalEnergies/Total, Leclerc, Super U, Dyneff, Carrefour. Крупные сети для грузовиков: TotalEnergies, AS24, Esso, DKV-партнёры; bioGNV/LNG — сети GNVert, Air Liquide, Endesa — **не подтверждено**.
- Экстренные: **112**; 15 SAMU, 17 police, 18 pompiers, 114 (SMS) — **не подтверждено** в сессии.

---

## 10. Дорожные сборы

- Платные автомагистрали **концессий** (VINCI: ASF, Cofiroute, Escota; APRR/AREA; Sanef/SAPN и др.), грузовик — **класс 4** (3+ оси, > 3 м, > 3,5 т; 2-осный — класс 2); тарифы по участку, модуляция по Euro. Рост 2026: в среднем +0,86 % с 1.2.2026, у APRR класс 4 **+3,365 %** (вторичный); сетки класса 4 VINCI на 2026 опубликованы (ASF с 1.6.2026) — **подтверждено** как наличие, конкретных сумм не извлёк.
- Национального км-сбора для грузовиков нет (écotaxe отменена) — **не подтверждено** в сессии.
- **R-Pass Alsace**: с **1.1.2027**, A35/A36/RD83/RD1363 и др. ≈ 200 км, средний тариф ≈ **0,15 €/км**, скидка 13 % при > 20 поездок/мес. (trans.info, решения CeA) — **не подтверждено** сетка. Grand Est — свой сбор с середины 2027 (вторичный).
- Télépéage для грузовиков — EETS (Bip&Go, Axxès, AS24 и т. п.).

---

## 11. Открытые вопросы

1. Различать в массах «внутренняя/международная» (44 vs 40 т) и Euro 5.
2. Правило `FR_CCN16` (repas/casse-croûte/découcher) — первоисточник avenant n° 81 на Légifrance (KALI).
3. Ставки étranger (arrêté 3.7.2006) для водителей; надбавка для международных рейсов.
4. Выгрузка Factur-X/UBL и подключение к PA до 1.9.2027 (клиенты-PME).
5. Тариф R-Pass и пример класса 4 по участку для `tolls.ts`.
6. Номер récépissé перевозчика отходов и Trackdéchets API.
7. Тексты fr — сверить с носителем (правило памяти).

## Источники (открыты в этой сессии)

- API реестра: https://recherche-entreprises.api.gouv.fr/search?q=552081317 ; карточка: https://annuaire-entreprises.data.gouv.fr/entreprise/552081317
- VIES: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/FR/vat/03552081317
- R312-4: https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074228/LEGISCTA000006177084/
- L3133-1: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006902611
- SMIC: https://www.service-public.gouv.fr/particuliers/vosdroits/F2300 ; décret 2026-1082 (вторичный): https://www.juristique.org/wp-content/uploads/2026/11/decret-2026-1082-du-25-novembre-2026-smic-1er-decembre-2026.pdf
- CCN 16 2026 (вторичный): https://www.juristique.org/conventionnel/indemnites-ouvriers-transport-routier-2026
- Барем étranger: https://www.economie.gouv.fr/dgfip/taux-de-chancellerie/bareme-des-frais-de-mission-letranger
- E-счета: https://www.impots.gouv.fr/facturation-electronique-et-plateformes-agreees ; https://entreprendre.service-public.gouv.fr/vosdroits/F31808
- Vigilance: https://www.urssaf.fr/accueil/attestation-vigilance.html
- Реестр транспортных фирм: https://www.ecologie.gouv.fr/politiques-publiques/liste-entreprises-inscrites-registre-electronique-national-entreprises
- Отходы: https://www.ecologie.gouv.fr/politiques-publiques/tracabilite-dechets-terres-excavees-sediments
- Тарифы VINCI: https://www.vinci-autoroutes.com/fr/tarifs-principales-liaisons ; R-Pass (вторичный): https://trans.info/fr/nouvelle-taxation-routiere-435602

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": { "label": "SIREN", "example": "552081317", "format": "^\\d{9}$", "check": "Luhn (mod 10): справа налево каждую вторую цифру удвоить, если > 9 вычесть 9, сумма mod 10 = 0. 552081317 → справа налево 7, 1→2, 3, 1→2, 8, 0→0, 2, 5→1, 5: 7+2+3+2+8+0+2+1+5 = 30 → ok (EDF)" },
    "vat": { "prefix": "FR", "format": "^[0-9A-HJ-NP-Z]{2}\\d{9}$", "fromBusinessId": "ключ = (12 + 3 × (SIREN mod 97)) mod 97, две цифры; 552081317 mod 97 = 94 → (12 + 282) mod 97 = 3 → FR03552081317 (VIES: valid)", "check": "для цифрового ключа — та же формула + Luhn SIREN; буквенные ключи — только VIES", "unconfirmed": "буквенные ключи (формат и алгоритм)" },
    "registryUrl": "https://annuaire-entreprises.data.gouv.fr/entreprise/{id}",
    "vatStandardBps": 2000, "fuelVatBps": 2000,
    "phonePrefix": "+33", "postcodeRegex": "^\\d{5}$", "timeZone": "Europe/Paris", "currency": "EUR",
    "sample": { "plate": "AB-123-CD", "city": "Lyon", "address": "12 rue de la République, 69002 Lyon", "place": "Port de Gennevilliers (HAROPA)", "person": "Julien Martin", "email": "julien.martin@exemple.fr", "company": "Transports Morel SARL" },
    "unconfirmed": ["vatStandardBps/fuelVatBps — CGI не открыт", "postcodeRegex — без источника", "формат номерного знака SIV"]
  },
  "mass": { "rigid": { "2": 19000, "3": 26000, "4": 32000 }, "combination5plus": 40000, "max": 44000, "notes": "Code de la route R312-4 (с 1.1.2022): сцепка ≤ 4 осей 38 т; > 4 осей 40 т; до 44 т — если перевозка целиком по Франции (III); 42 т (2+3) и 44 т (3+п/п) — интермодал контейнер/съёмный кузов ≤ 45 ft (II bis). Euro 5 > 40 т запрещено с 1.10.2025 и электрогрузовики до 46 т — unconfirmed" },
  "holidays": ["01-01", "easter-monday (Пасха+1)", "05-01", "05-08", "ascension (Пасха+39)", "whit-monday (Пасха+50, journée de solidarité — часто рабочий)", "07-14", "08-15", "11-01", "11-11", "12-25", "Эльзас-Мозель (67, 68, 57): good-friday (Пасха−2) и 12-26 — unconfirmed"],
  "neighbours": ["BE", "LU", "DE", "CH", "IT", "ES", "AD", "MC"],
  "allowances": {
    "domestic": "CCN 16 (IDCC 16), avenant n° 81 от 2.12.2025, с 1.1.2026, расширен arrêté 3.2.2026: indemnité de repas 16,36 €; repas unique 10,07 €; casse-croûte 8,87 €; grand déplacement 1 repas + découcher 52,31 €, 2 repas + découcher 68,67 € (unconfirmed — juristique.org; у travail-industrie 51,79/67,99). Начисляется по событиям (приём пищи вне базы, ночёвка), а не дневной ставкой",
    "abroad": "предел без взносов — барем frais de mission à l'étranger (arrêté du 3 juillet 2006), ставки по странам: https://www.economie.gouv.fr/dgfip/taux-de-chancellerie/bareme-des-frais-de-mission-letranger (unconfirmed для водителей)",
    "drivers": "международные рейсы — надбавка к протоколу ≈ +18 % (unconfirmed); каботаж/cross-trade в FR — декларация IMI, минимум SMIC + сетка CCN 16 (unconfirmed)"
  },
  "minWage2026": "SMIC 12,51 €/ч брутто, 1 897,35 €/мес. (35 ч) с 1.12.2026 (service-public.gouv.fr; décret 2026-1082 — по вторичным); до 30.11.2026 — 12,31 €/ч (unconfirmed)",
  "tolls": { "system": "платные автомагистрали концессий, класс 4 (3+ оси), тариф по участку с модуляцией Euro; национального км-сбора нет; R-Pass Alsace с 1.1.2027 (A35/A36 и др., ≈ 200 км)", "operator": "VINCI Autoroutes (ASF, Cofiroute, Escota), APRR/AREA, Sanef/SAPN и др.; R-Pass — Collectivité européenne d'Alsace", "truckRateExample": "сумма по участку не извлечена (unconfirmed); R-Pass ≈ 0,15 €/км в среднем (unconfirmed, trans.info)", "source": "https://www.vinci-autoroutes.com/fr/tarifs-principales-liaisons" },
  "accounting": ["Sage 100", "Cegid (Quadra / Loop)", "EBP Compta", "Pennylane", "ACD"],
  "einvoicing": "B2B: приём через plateforme agréée обязателен для всех с 1.9.2026; выставление — крупные и ETI с 1.9.2026, PME и микро с 1.9.2027; e-reporting через PA с 1.9.2026. B2G: Chorus Pro (unconfirmed). Форматы Factur-X / UBL / CII (unconfirmed)",
  "chainChecks": [
    "Attestation de vigilance URSSAF — договор ≥ 5 000 € HT, при заключении и каждые 6 мес., проверка кода: https://www.urssaf.fr/accueil/attestation-vigilance.html",
    "Реестр / статус / TVA: https://annuaire-entreprises.data.gouv.fr/entreprise/{siren}",
    "НДС: VIES https://ec.europa.eu/taxation_customs/vies/",
    "Лицензия: Registre électronique national des entreprises de transport par route (списки zip): https://www.ecologie.gouv.fr/politiques-publiques/liste-entreprises-inscrites-registre-electronique-national-entreprises",
    "Неплатёжеспособность: BODACC https://www.bodacc.fr (unconfirmed)",
    "Командирование: https://www.postingdeclaration.eu (unconfirmed)"
  ],
  "waste": "Опасные: BSDD в Trackdéchets (обязательно электронно). Реестры отходов и terres excavées (RNDTS) — через Trackdéchets с 5.5.2025. Неопасный грунт: BSD не нужен, перевозчик — récépissé de déclaration préfecture (R541-50, unconfirmed)",
  "places": "4 337 точек FR в базе; сети: TotalEnergies, AS24, Esso, Intermarché/Leclerc (АЗС гипермаркетов); bioGNV/LNG — unconfirmed. Экстренные: 112; 15 SAMU, 17 police, 18 pompiers (unconfirmed)",
  "language": { "ui": "fr", "driverLanguage": "FR" }
}
```
