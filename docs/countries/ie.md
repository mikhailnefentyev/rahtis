# Ирландия (IE) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — прочитано в первоисточнике (irishstatutebook.ie, revenue.ie, tii.ie, workplacerelations.ie) или проверено живым запросом в этой сессии; **не подтверждено** — вторичный источник или память. Форма данных — по `docs/countries/BRIEF-EU.md`, образец — `cz.md`. Многие gov.ie / citizensinformation.ie / rsa.ie отдавали 403 автоматическому клиенту — использованы тексты S.I. и PDF.

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| CRO number (номер компании), до 6 цифр, без контрольной цифры | Google Ireland Limited = **368047** (LEI-запись Bloomberg, OpenCorporates, EPA) — **не подтверждено** в самом CRO (core.cro.ie отдаёт 403, API CRO требует ключ) |
| VAT: IE + 7 цифр + 1–2 буквы, контрольная буква mod 23 | **подтверждено** на данных: IE6388047V (Google Ireland) и IE3668997OH (Google Cloud EMEA) — VIES isValid=true, 04.12.2026, расчёт сходится; официального описания алгоритма не открывал |
| VIES для IE отдаёт название и адрес | **подтверждено** |
| VAT 23 % (13,5 / 9 / 4,8) с 1.1.2026 | **подтверждено** revenue.ie |
| Часовой пояс `Europe/Dublin` | уже в `COUNTRY_TZ` |
| Места водителя | **71 точка IE** в базе стоянок (High 10, Medium 61), широта 51,75–54,62 |

### Нужны изменения продукта (по важности)

1. **Массы**: 6-осная сочленённая — **46 т** при EBS/ESC/RSC (S.I. 43/2013), 6 осей прочие — 44 т; 5 осей — 40 т (42 т тягач 3 оси + п/п 2 оси; 44 т — 40-футовый ISO-контейнер интермодал). Нужен `case 'IE'`.
2. **Праздники IE** (10 дней, переменные «первый понедельник»; Страстная пятница — не праздник).
3. **Суточные водителей** — особые ставки Revenue для road haulier drivers (TDM 05-02-10) в **3 полосах по недельной зарплате**; правило `IE_HAULIER` (раздел 4).
4. **Дорожные сборы** — шлагбаумные/«свободный поток» по пунктам, сумма за проезд, не за км (раздел 10).
5. **Электронные счета** — с **1.11.2028** приём e-счетов всеми, выставление — крупные (Large Corporates Division); Peppol.
6. **Отходы** — waste collection permit (NWCPO) для перевозчика отходов, включая грунт как отход.

### Риски

- Ирландия — **левостороннее** движение, единственный сухопутный сосед — **GB (Северная Ирландия)**; связь с ЕС — паромы (Rosslare/Dublin – Cherbourg/Dunkerque/Rotterdam и т. п.).
- Рабочие gov.ie/RSA-страницы недоступны боту — массы взяты из исходного текста S.I. 5/2003 (без консолидации поздних поправок, кроме S.I. 43/2013).
- Минимальная зарплата 2027 (€14,94) — только по вторичному.

---

## 2. countryPackage

```json
{
  "countryPackage": {
    "code": "IE",
    "eu": true,
    "timeZone": "Europe/Dublin",
    "currency": "EUR",
    "vatStandardBps": 2300,
    "vatReducedBps": [1350, 900, 480],
    "businessId": {
      "label": "CRO number",
      "labels": { "en": "Company number (CRO)", "ga": "Uimhir chuideachta (CRO)" },
      "example": "368047",
      "regex": "^\\d{1,6}$",
      "checksum": null,
      "note": "у sole trader нет CRO-номера — идентификатор VAT (или регистрация business name, отдельная нумерация)"
    },
    "vatFromBusinessId": null,
    "vatRule": {
      "current": "^\\d{7}[A-W][A-IW]?$ — 7 цифр + контрольная буква (+ вторая буква у 9-символьных, с 2013)",
      "legacy": "^\\d[A-Z+*]\\d{5}[A-W]$ — старый формат (вторая позиция — буква/+/*) — unconfirmed",
      "check": "s = Σ d[i]·(8−i) по 7 цифрам + 9 × значение второй буквы (A=1 … I=9, W=0); r = s mod 23; буква: r=0 → W, 1 → A … 22 → V"
    },
    "registryUrl": null,
    "registryHints": [
      "CORE (поиск CRO): https://core.cro.ie/ — шаблона ссылки на карточку не нашёл",
      "CRO API: https://services.cro.ie/cws/company/{num}/c — нужен ключ (ответ «Invalid API credentials»)",
      "Сторонний: https://opencorporates.com/companies/ie/{id}"
    ],
    "phonePrefix": "+353",
    "postcode": "Eircode: ^(?:[AC-FHKNPRTV-Y]\\d{2}|D6W) ?[0-9AC-FHKNPRTV-Y]{4}$ (unconfirmed)",
    "driverLanguage": "EN",
    "sample": {
      "plate": "261-D-12345",
      "city": "Dublin",
      "address": "Gordon House, Barrow Street, Dublin 4, D04 E5W5",
      "place": "Dublin Port, Alexandra Road",
      "person": "Seán Murphy",
      "email": "sean.murphy@sampla.ie",
      "company": "Murphy Haulage Ltd"
    }
  }
}
```

Расчёт VAT: **6388047V** → 6·8+3·7+8·6+8·5+0·4+4·3+7·2 = 183; 183 mod 23 = 22 → **V** ✔. **3668997OH** → 219 + 9·8 (H) = 291; 291 mod 23 = 15 → **O** ✔. Номерной знак «261-D-12345» (год+полугодие, графство, номер) — **не подтверждено**. Адрес — Google Ireland (OpenCorporates), Eircode D04 E5W5.

---

## 3. Массы (S.I. 5/2003 Road Traffic (Construction and Use of Vehicles) Regulations, Part 3 — исходный текст, + S.I. 43/2013 — **подтверждено** irishstatutebook.ie)

- Оси: одиночная 10 т; ведущая 10,5 т (двойные шины), 11,5 т (двойные + пневмо); тандем 11,5/16/18 т (< 1,0 / 1,0–1,3 / 1,3–1,8 м), 19 т машины при условиях; тридем 21/24 т.
- Одиночные (Reg. 9–11): 2 оси **18 т** (16 т при базе < 3 м); 3 оси 25 т, **26 т** при двойных + пневмо; 4 оси 30 т, **32 т** при двойных + пневмо. 5+ осей rigid — 36 т с 1.2.2018 (RSA, вторичный) — **не подтверждено**.
- Сочленённые (Reg. 13–15): 4 оси 35/38 т; 5 осей **40 т**, **42 т** — «appropriate motor vehicle» (3-осный тягач) + п/п 2 оси, **44 т** — + 40-футовый ISO-контейнер на интермодальной перевозке; 6+ осей — **44 т** (тягач 3 + п/п 3).
- **46 т** (S.I. 43/2013, Reg. 15(3), с 1.4.2013): 3-осный тягач + 3-осная п/п, EBS у обоих; новые тягачи с 1.4.2013 — ESC, новые п/п — roll stability; 5,75 т/м вместо 5,5.
- Автопоезда (Reg. 16–19): 4 оси 36 т; 5 осей 40 т (42 т с «appropriate» машиной + 2-осный прицеп); 6 осей 40 / **44 т** (с 3-осным прицепом), расстояние ≥ 3 м.
- Поздние поправки (2015, 2018, 2025 — S.I. 47/2025) не прочитаны — **не подтверждено**, что числа не менялись.

```ts
case 'IE': {
  /* 04.12.2026: S.I. 5/2003 Reg. 9–19 + S.I. 43/2013 (46 т 6 осей при EBS/ESC/RSC). */
  if (solo) return { kg: rigid({ 2: 18_000, 3: 26_000, 4: 32_000 }, motor.axles), basis: 'upper' };
  if (totalAxles >= 6) return { kg: articulated ? 46_000 : 44_000, basis: 'upper' };
  if (totalAxles === 5) return { kg: motor.axles >= 3 ? 42_000 : 40_000, basis: 'upper' };
  return { kg: articulated ? 38_000 : 36_000, basis: 'upper' };
}
```

---

## 4. Оплата водителя и суточные

- **Минимальная зарплата**: **€14,15/ч** с 1.1.2026 — National Minimum Wage Order 2025, **S.I. 472/2025** (выдержка irishstatutebook.ie в поиске) — **подтверждено** по выдержке. 2027: **€14,94** (S.I. 533/2026, Budget 2027) — **не подтверждено** (xero.com).
- **Праздники** (workplacerelations.ie — **подтверждено**): 1.1; **первый понедельник февраля**, но если 1 февраля — пятница, то 1.2 (St Brigid's Day, с 2023); 17.3; Пасхальный понедельник; первый понедельник мая, июня, августа; последний понедельник октября; 25.12; 26.12. Good Friday — не праздник. Перенос при выпадении на выходной — права работника (день отгула/оплата), автоматического «in lieu» нет — **не подтверждено**.
- **Суточные водителей-экспедиторов** — Revenue Tax and Duty Manual Part 05-02-10 (соглашение Revenue–IRHA 1996), ставки **с 29.1.2025** — **подтверждено** (PDF revenue.ie). Полоса по недельной зарплате брутто: до €378 / €378–442 / от €442:

| Отсутствие | ≤ €378 | €378–442 | ≥ €442 |
|---|---|---|---|
| > 8 км, 5–10 ч | 17,66 | 17,66 | 19,25 |
| > 8 км, > 10 ч | 34,10 | 34,10 | 46,17 |
| > 100 км в Ирландии, 24 ч (ночь) | 66,11 | 80,86 | 93,71 |
| Ночь в Великобритании и Сев. Ирландии, 24 ч | 104,11 | 128,92 | 143,78 |
| Европа и прочие, 24 ч | 123,95 | 141,30 | 173,56 |

  Условия: ночная ставка включает 10-часовую; время на длинном пароме Ирландия–континент (не UK) не даёт ночёвку; учёт рейсов и тахографов 6 лет; с 1.1.2024 выплаты без налога отражаются в Enhanced Reporting (s. 897C TCA). Альтернатива — ставки госслужбы (TDM 05-01-06) или фактические расходы.
- **Ставки госслужбы** (с 29.1.2025 — **подтверждено** revenue.ie): ночь €205,53 (normal), €184,98 (reduced), €102,76 (detention); день 5–10 ч €19,25, ≥ 10 ч €46,17. За границей — Circular 07/2017 (проценты от ночной ставки по стране).
- Отраслевого обязательного минимума (SEO/ERO) для автоперевозок не искал — **не подтверждено**.
- **Соседи**: GB (сухопутная граница с Сев. Ирландией); паромы — FR, BE, NL, ES.

---

## 5. Электронные счета

| Пункт | Состояние | Статус |
|---|---|---|
| Приём структурированных e-счетов | **все** VAT-плательщики с **1.11.2028** | **подтверждено** revenue.ie (пресс-релиз 2026) |
| Выставление, фаза 1 | **1.11.2028** — крупные (Large Corporates Division), ≈ 2 400 фирм, внутренний B2B + отчёт данных в Revenue | **подтверждено** |
| Фаза 2 | 1.11.2029 — B2B внутри ЕС для прочих VAT-фирм | **не подтверждено** (EY/KPMG) |
| Фаза 3 | 1.7.2030 — ViDA | **подтверждено** (упомянуто Revenue) |
| B2G | Peppol, с 2019 (директива 2014/55); Revenue — Peppol Authority с 1.1.2027 | **не подтверждено** |

---

## 6. Проверка контрагента

| Механизм | Суть | Статус |
|---|---|---|
| CRO | статус компании, директора, отчётность: https://core.cro.ie/ | наличие **подтверждено** (страница помощи CRO), карточку не открыл |
| VAT | VIES | **подтверждено** |
| Tax clearance | eTax Clearance — проверка по номеру налогоплательщика и TCAN на revenue.ie | **не подтверждено** |
| Лицензия | Road Transport Operator Licence — RTOL Unit, Department of Transport (rtol.ie); публичного поиска не нашёл | **не подтверждено** |
| RCT | Relevant Contracts Tax — субподряд в строительстве (возможно, включая haulage for hire) | **не подтверждено** (страница Revenue 404) |
| Неплатёжеспособность | CRO, Iris Oifigiúil, Insolvency Service of Ireland | **не подтверждено** |
| Командирование | postingdeclaration.eu (IMI) | **не подтверждено** |

---

## 7. Грунт и отходы

- Перевозка отходов «на коммерческой основе» — **waste collection permit** (Waste Management Act 1996 s. 34, Waste Management (Collection Permit) Regulations 2007, S.I. 820/2007), выдаёт **NWCPO** (Offaly County Council) — **подтверждено** по советам графств (вторичные), S.I. не открыт.
- Грунт и камни как не-отход — уведомление **Article 27** (by-product) в EPA; EPA-критерии для «greenfield soil and stone» — **не подтверждено** в деталях.
- Опасные отходы внутри страны — документ движения (**C1**/eTFS) через **National TFS Office** (Dublin City Council) — **не подтверждено**.
- Для `wasteDocs.ts`: неопасный — `PRINT` (накладная + номер collection permit); опасный — `STATE` (National TFS Office) — **не подтверждено**.

---

## 8. Бухгалтерские программы (**не подтверждено**, рыночная оценка)

Sage 50 Accounts (IE), Xero, QuickBooks Online, Big Red Book, Surf Accounts. Зарплата — BrightPay / Thesaurus Payroll.

---

## 9. Места, экстренные номера

- 71 точка IE в базе стоянок. Сети: Circle K, Applegreen, Maxol, Top Oil; карты DKV/AS24 на части станций — **не подтверждено**. CNG — Gas Networks Ireland (несколько станций) — **не подтверждено**.
- Экстренные: **112** и **999** — **не подтверждено** в сессии.

---

## 10. Дорожные сборы (TII, тарифы на 2026 — **подтверждено** PDF tii.ie)

- **M50** (между J6 и J7, бесшлагбаумный eFlow), класс 4 (грузовик > 10 т без нагрузки или тягач): **€6,50** с транспондером, **€7,20** видео-аккаунт, **€7,80** без регистрации; без НДС; неоплата к 20:00 следующего дня — +€4, далее +€51, +€128.
- **M1, N6, M7/M8, N8 Fermoy, N25 Waterford, Limerick Tunnel** (PPP): грузовик > 3,5 т, **4+ оси — €7,50**, 2–3 оси — €5,90 за проезд (с НДС 23 %, НДС возвращается).
- M4 Kilcock–Kinnegad, M3, East Link, Dublin Port Tunnel (грузовики **освобождены**) — отдельные операторы; суммы не извлёк.
- Км-сбора нет; ставка — за пункт оплаты.

---

## 11. Открытые вопросы

1. Консолидированный текст S.I. 5/2003 со всеми поправками (2015, 2018, 2025) — проверить 5-осный rigid 36 т и drawbar.
2. Правило `IE_HAULIER` — полосы по недельной зарплате; «Europe & Elsewhere» одной ставкой без страны.
3. Шаблон ссылки CRO (CORE) или ключ CRO API.
4. RTOL — публичная проверка лицензии; RCT для земляных работ.
5. Eircode-регулярка и формат номерного знака — сверить с официальными источниками.
6. Ставки M4/M3/East Link для `tolls.ts`.

## Источники (открыты в этой сессии)

- VIES: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/IE/vat/6388047V ; …/IE/vat/3668997OH
- S.I. 5/2003: https://www.irishstatutebook.ie/2003/en/si/0005.html ; S.I. 43/2013: https://www.irishstatutebook.ie/2013/en/si/0043.html
- VAT rates: https://www.revenue.ie/en/vat/vat-rates/search-vat-rates/current-vat-rates.aspx
- Haulier subsistence: https://www.revenue.ie/en/tax-professionals/tdm/income-tax-capital-gains-tax-corporation-tax/part-05/05-02-10.pdf
- Civil service rates: https://www.revenue.ie/en/employing-people/employee-expenses/travel-and-subsistence/civil-service-rates.aspx
- Праздники: https://www.workplacerelations.ie/en/what_you_should_know/public-holidays/
- Минимальная зарплата: https://www.irishstatutebook.ie/2025/en/si/0472.html (выдержка); 2027 (вторичный): https://www.xero.com/ie/guides/minimum-wage-in-ireland-2026/
- E-счета: https://www.revenue.ie/ga/corporate/press-office/press-releases/2026/pr-021026-phase-one-vat-modernisation.aspx
- Тарифы: https://www.tii.ie/media/1zbduud3/tii-m50-tolls-2026.pdf ; https://www.tii.ie/media/mo2jrtjg/tii-m1-m7-m8-n6-tolls-2026.pdf
- CRO: https://www.cro.ie/Help/Using-Services/About-CRO-Company-Search/ ; https://services.cro.ie/helpcompany.aspx ; CRO 368047 (вторичный): https://opencorporates.com/companies/ie/368047
- RTOL: https://www.gov.ie/en/department-of-transport/services/apply-for-a-road-haulage-operator-licence
- Отходы (вторичный): https://www.corkcity.ie/en/council-services/services/environment/waste-enforcement/waste-collection-permits-and-movement-of-waste

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": { "label": "CRO number", "example": "368047", "format": "^\\d{1,6}$", "check": null, "unconfirmed": "номер Google Ireland Limited по LEI/OpenCorporates, в самом CRO не открыт" },
    "vat": { "prefix": "IE", "format": "^(\\d{7}[A-W][A-IW]?|\\d[A-Z+*]\\d{5}[A-W])$", "fromBusinessId": null, "check": "7 цифр × веса 8,7,6,5,4,3,2 + 9 × вторая буква (A=1…I=9, W=0 или нет); mod 23; 0 → W, 1…22 → A…V. 6388047V: 183 mod 23 = 22 → V; 3668997OH: 219 + 72 = 291 mod 23 = 15 → O (оба VIES valid)", "unconfirmed": "старый формат с буквой на 2-й позиции — без проверки" },
    "registryUrl": null,
    "vatStandardBps": 2300, "fuelVatBps": 2300,
    "phonePrefix": "+353", "postcodeRegex": "^(?:[AC-FHKNPRTV-Y]\\d{2}|D6W) ?[0-9AC-FHKNPRTV-Y]{4}$", "timeZone": "Europe/Dublin", "currency": "EUR",
    "sample": { "plate": "261-D-12345", "city": "Dublin", "address": "Gordon House, Barrow Street, Dublin 4, D04 E5W5", "place": "Dublin Port, Alexandra Road", "person": "Seán Murphy", "email": "sean.murphy@sampla.ie", "company": "Murphy Haulage Ltd" },
    "unconfirmed": ["registryUrl — шаблон CORE не найден", "fuelVatBps 23 % для дизеля — страница ставок не называет топливо", "Eircode regex и номерной знак"]
  },
  "mass": { "rigid": { "2": 18000, "3": 26000, "4": 32000 }, "combination5plus": 40000, "max": 46000, "notes": "S.I. 5/2003 Reg. 9–19 + S.I. 43/2013: 2 оси 18 т (16 т при базе < 3 м); 3 оси 26 т и 4 оси 32 т — при двойных шинах + пневмо; 5 осей 40 т, 42 т при 3-осном тягаче/машине + 2-осный (п/)прицеп, 44 т — 40-ft ISO-контейнер интермодал; 6 осей 44 т; 6-осная сочленённая (3+3) до 46 т при EBS (+ESC/RSC у новых с 1.4.2013); rigid 5+ осей 36 т с 1.2.2018 — unconfirmed" },
  "holidays": ["01-01", "first-monday-february (если 1.2 — пятница, то 02-01)", "03-17", "easter-monday (Пасха+1)", "first-monday-may", "first-monday-june", "first-monday-august", "last-monday-october", "12-25", "12-26"],
  "neighbours": ["GB"],
  "allowances": {
    "domestic": "Revenue civil service rates с 29.1.2025: день 5–10 ч €19,25, ≥ 10 ч €46,17; ночь normal €205,53 / reduced €184,98 / detention €102,76",
    "abroad": "госслужба — DPER Circular 07/2017 (по странам, % от ночной ставки): https://www.revenue.ie/en/employing-people/documents/dper-circular-07-2017-subsistence-allowances-abroad.pdf",
    "drivers": "Road haulier drivers (TDM 05-02-10, с 29.1.2025), полосы недельной зарплаты ≤ €378 / €378–442 / ≥ €442: 5–10 ч 17,66/17,66/19,25; > 10 ч 34,10/34,10/46,17; ночь в IE (> 100 км) 66,11/80,86/93,71; ночь в GB и NI 104,11/128,92/143,78; ночь Европа и прочие 123,95/141,30/173,56. Ночная включает 10-часовую; паром IE–континент не даёт ночёвку"
  },
  "minWage2026": "€14,15/ч с 1.1.2026 (S.I. 472/2025); 2027 — €14,94 (S.I. 533/2026, unconfirmed)",
  "tolls": { "system": "плата за проезд пункта (шлагбаум или свободный поток M50 eFlow), не за км", "operator": "Transport Infrastructure Ireland (TII) и концессионеры PPP; M50 — eFlow", "truckRateExample": "M50 класс 4: €6,50 транспондер / €7,20 видео-аккаунт / €7,80 без регистрации (без НДС); M1, M7/M8, N6, N8, N25, Limerick Tunnel: > 3,5 т 4+ оси €7,50 (с НДС 23 %); Dublin Port Tunnel — грузовики бесплатно (unconfirmed)", "source": "https://www.tii.ie/media/1zbduud3/tii-m50-tolls-2026.pdf" },
  "accounting": ["Sage 50 Accounts", "Xero", "QuickBooks Online", "Big Red Book", "Surf Accounts"],
  "einvoicing": "B2B: с 1.11.2028 все VAT-плательщики обязаны принимать структурированные e-счета; выставлять — крупные (Large Corporates Division) с 1.11.2028; остальные — 1.11.2029 (unconfirmed); ViDA — 1.7.2030. Peppol; B2G — Peppol с 2019 (unconfirmed)",
  "chainChecks": [
    "CRO / CORE — статус компании: https://core.cro.ie/",
    "НДС: VIES https://ec.europa.eu/taxation_customs/vies/",
    "Tax clearance (eTax Clearance, TCAN) на revenue.ie (unconfirmed)",
    "Лицензия: Road Transport Operator Licence — RTOL Unit, https://www.rtol.ie (публичного поиска нет, unconfirmed)",
    "RCT для субподряда в строительстве (unconfirmed)",
    "Командирование: https://www.postingdeclaration.eu (unconfirmed)"
  ],
  "waste": "Перевозчик отходов (вкл. грунт и камни как отход, 17 05 04) — waste collection permit NWCPO (S.I. 820/2007); грунт как by-product — уведомление Article 27 в EPA; опасные внутри страны — документ движения через National TFS Office (Dublin City Council) — unconfirmed",
  "places": "71 точка IE в базе; сети Circle K, Applegreen, Maxol, Top Oil; CNG — Gas Networks Ireland (unconfirmed). Экстренные: 112 и 999 (unconfirmed)",
  "language": { "ui": "en", "driverLanguage": "EN" }
}
```
