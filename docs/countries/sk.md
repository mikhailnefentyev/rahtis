# Словакия (SK) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — видел в первичном источнике (Slov-Lex — Zbierka zákonov, сайты министерств) или проверено живым запросом в этой сессии; **не подтверждено** — вторичный источник или память.

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| IČO — 8 цифр, mod 11 как в CZ (веса 8…2) | сошлось на 2 реальных номерах (Slovak Telekom, Slovnaft) — **подтверждено на данных** |
| IČ DPH = `SK` + 10 цифр, число делится на 11 | **подтверждено на данных** (2 номера VIES valid, оба ≡ 0 mod 11); официальной формулы не открыл |
| VIES для SK отдаёт название и адрес | **подтверждено** 04.12.2026 |
| RPO API Štatistického úradu — JSON без ключа (название, адрес, регистр) | **подтверждено** живым запросом |
| ORSR — ссылка на карточку по IČO | **подтверждено** (`hladaj_ico.asp?ICO=35763469` → Slovak Telekom) |
| НДС **23 %** (с 1.1.2025; сниженные 19 % и 5 %) | **подтверждено** Your Europe (13.07.2026) |
| Массы 18/26/32 т, 5+ осей 40 т, сцепка 40 т, интермодал **44 т** | **подтверждено** vyhláška 134/2018 Z. z. § 5 |
| Праздники 2026 — 11 дней (8.5 и 15.9 в 2026 рабочие; 1.9, 28.10, 17.11 — не выходные) | **подтверждено** zákon 241/1993 Z. z. (ред. 29.10.2026) |
| Минимальная зарплата 2026 — 915 €/мес., 5,259 €/ч | **подтверждено** по странице MPSVR (в выдаче поиска) |
| Внутреннее stravné с 1.12.2026 — 9,80 / 14,60 / 21,70 € | **подтверждено** oznámenie 255/2026 Z. z. |
| Зарубежное stravné — отдельные ставки для мобильных работников автотранспорта (§ 1a) | **подтверждено** opatrenie 401/2012 v znení 9/2026 |
| Mýto: > 12 т, 5+ осей, Euro VI CO₂ 1 — 0,2677 €/км без DPH (диаľnica) | **подтверждено** NV 418/2024, príloha 5 (ред. 1.7.2025) |

### Нужны изменения продукта

1. **Праздники SK зависят от года**: в 2026 8.5 и 15.9 — рабочие (§ 4b), с 2027 снова выходные; 1.9 и 17.11 — государственные праздники без выходного (§ 2 ods. 3) — нужен год в `countryHolidays`.
2. **Массы** — `case 'SK'`: общий 40 т, 44 т только интермодал; 5+-осный одиночный — 40 т.
3. **Суточные**: внутри — три полосы (5–12 / 12–18 / > 18 ч), суммы меняются 1 декабря; за границей — доля по часам (≤ 6 ч 25 %, 6–12 ч 50 %, > 12 ч 100 %) и **отдельная таблица § 1a для водителей**.
4. **e-фактуры с 1.1.2027** — обязательный структурированный e-счёт B2B внутри страны через Peppol + e-reporting; PDF-счёт RAHTIS для словацкого плательщика DPH с 2027 недостаточен.
5. **Mýto** — ставки по осям × Euro × CO₂ × тип дороги (диаľnica / cesta I. triedy), € без DPH.

### Риски

- Mýto 2026: найден только текст с 1.7.2025; по SITA с 2026 есть удорожание и расширение сети на 645 км — новой версии NV 418/2024 на Slov-Lex не нашёл.
- Внутреннее stravné до 30.11.2026: 5–12 ч — 9,30 €, > 18 ч — 20,60 € (вторично), 12–18 ч — не найдено.
- Надбавки Zákonníka práce не открывал.

---

## 2. countryPackage

- **IČO** (identifikačné číslo organizácie): 8 цифр. Пример: **35763469** Slovak Telekom, a.s. (RPO и ORSR — **подтверждено**).
- Контрольная (как CZ): `s = Σ d[i]·(8−i), i=0..6; r = s mod 11; check = (11 − r) mod 10`. Slovak Telekom: s = 167, r = 2 → **9** ✓; Slovnaft 31322832: s = 97, r = 9 → **2** ✓.
- **DIČ** — 10 цифр (у юрлиц обычно начинается на 20…); **IČ DPH** = `SK` + 10 цифр, всё число делится на 11: SK2020273893 (Slovak Telekom) и SK2020372541 (Prima banka) — VIES valid, mod 11 = 0 (**подтверждено на данных**). Из IČO не выводится → `fromBusinessId` = null.
- Реестры: ORSR `https://www.orsr.sk/hladaj_ico.asp?ICO={id}&SID=0` (**подтверждено**); RPO API `https://api.statistics.sk/rpo/v1/search?identifier={id}` — JSON без ключа: названия с датами, адреса, `sourceRegister` (**подтверждено**). Živnostníci — ŽRSR (www.zrsr.sk, не открывал).
- Телефон **+421**; PSČ «817 62» (VIES: «81762 Bratislava», RPO `postalCodes: ["81762"]`) — 5 цифр, часто с пробелом 3+2.
- Номерной знак: «BA-123AB» (до 2023) / «BA123AB» — **не подтверждено**.

## 3. Массы

Vyhláška MV SR č. 134/2018 Z. z. **§ 5 ods. 1** (ред. 1.1.2025–31.12.2026) — **подтверждено**:
- одиночные: 2 оси **18 т** (19,5 т — сдвоенные + пневмо, или автобус); 3 оси **25 т / 26 т**; 4 оси **32 т**; 5+ осей **40 т**;
- jazdné súpravy — **40 т** (písm. l); в интермодальной перевозке — **44 т** (písm. m);
- альт. топливо +1 т, нулевые выбросы +2 т (ods. 6).
- Редакция действует до 31.12.2026 — с 2027 возможны изменения (в т. ч. проект EMS 60 т в TRIS) — **не подтверждено**.

## 4. Оплата водителя и суточные

- **Минимальная mzda**: 2026 — **915 €/мес., 5,259 €/ч** (MPSVR, sumy minimálnej mzdy); 2027 — **972 €** (заголовок пресс-релиза MPSVR) — **подтверждено** как MPSVR, текст NV не открывал. Минимальные мзды по 6 ступеням сложности (×1,2… для 2–4 ступени) — **не подтверждено**.
- Надбавки Zákonník práce 311/2001: сверхурочные ≥ 25 % (§ 121), ночь ≥ 40 % минимальной часовой (§ 123), суббота ≥ 50 %, воскресенье ≥ 100 % минимальной часовой (§ 122a, 122b), праздник ≥ 100 % средней (§ 122) — **не подтверждено** (по памяти).
- **Праздники** (zákon 241/1993 Z. z., ред. 29.10.2026) — **подтверждено**: дни pracovného pokoja — 1.1, 6.1, Veľký piatok, Veľkonočný pondelok, 1.5, **8.5***, 5.7, 29.8, **15.9***, 1.11, 24.12, 25.12, 26.12. *В 2026 8.5 и 15.9 — не выходные (§ 4b), с 2027 — выходные. 1.9, 28.10, 17.11 — štátne sviatky, но не выходные (§ 2 ods. 3). По podnikajte.sk за работу 17.11 и в 2026 8.5/15.9 надбавка за праздник сохраняется (**не подтверждено**).
- **Внутреннее stravné** (zákon 283/2002 Z. z. § 5): с **1.12.2026** — **9,80 €** (5–12 ч), **14,60 €** (> 12–18 ч), **21,70 €** (> 18 ч) — oznámenie 255/2026 Z. z., **подтверждено**. До 30.11.2026 (oznámenie 280/2025): 9,30 € / ? / 20,60 € — **не подтверждено**.
- **Зарубежное stravné** (opatrenie MF SR 401/2012 Z. z. v znení 9/2026, účinnosť 30.1.2026) — **подтверждено**:

| Страна | Základná sadzba (§ 1) | Мобильный работник автотранспорта (§ 1a) |
|---|---|---|
| CZ | 600 CZK | 1 200 CZK |
| DE, AT, IT, FR, NL, BE | 45 € | 63 € |
| HU | 39 € | 55 € |
| PL | 37 € | 52 € |
| SI | 38 € | 53 € |
| HR | 40 € | 56 € |
| RO | 43 € | 60 € |
| BG | 36 € | 43 € |
| ES | 43 € | 60 € |
| FI | 50 € | 60 € |
| SE | 455 SEK | 637 SEK |
| DK | 380 DKK | 456 DKK |
| UA | 37 € | 52 € |
| CH | 80 CHF | — |

  Доля по времени за границей в день: ≤ 6 ч — 25 %, 6–12 ч — 50 %, > 12 ч — 100 % (zákon 283/2002 § 13; по вторичному описанию — **не подтверждено** текстом закона).
- Соседи: CZ, PL, UA, HU, AT.

## 5. Электронные счета

- **С 1.1.2027** все плательщики DPH обязаны выставлять и принимать **структурированные e-счета** во внутренних B2B (и B2G) через **Peppol** (аккредитованные access points), плюс почти-реальное **e-reporting** в Finančná správa; добровольно — с Q2 2026; переходный период до 30.06.2030; трансграничные — с 1.7.2030 (ViDA) — **подтверждено** вторично (peppol.org country profile, KPMG/PwC в выдаче). Предлагалось «мягкое» начало санкций 1.1–31.3.2027 — **не подтверждено**, что принято.
- Для RAHTIS: нужен вывод счёта в Peppol BIS (EN 16931) через access point.

## 6. Проверка контрагента

| Что | Где | Статус |
|---|---|---|
| Obchodný register | https://www.orsr.sk/hladaj_ico.asp?ICO={id}&SID=0 | **подтверждено** |
| RPO (все юрлица и ИП) | https://api.statistics.sk/rpo/v1/search?identifier={id} | **подтверждено** |
| DPH и «čierna listina» (zoznam platiteľov DPH s dôvodmi na zrušenie registrácie; ručenie за DPH § 69 ods. 14 zákona o DPH) | https://www.financnasprava.sk (zoznamy) | **не подтверждено** (текст § 69 не прочитан) |
| Index daňovej spoľahlivosti | financnasprava.sk | **не подтверждено** |
| Úpadcovia | https://ru.justice.sk (register úpadcov) | **не подтверждено** |
| Лицензия (povolenie na podnikanie v cestnej doprave) | okresný úrad; публичный реестр — не найден | — |
| Posting | IMI, postingdeclaration.eu | общее для ЕС |

## 7. Грунт и отходы

- Zákon 79/2015 Z. z. o odpadoch; **sprievodný list nebezpečného odpadu** — с 2025 электронно: отправитель **до перевозки** регистрирует её в **ISOH** (isoh.gov.sk), печатает 4 экземпляра; получатель отчитывается ≤ 5 рабочих дней; хранить: отправитель/получатель 5 лет, перевозчик 1 год — **подтверждено** по выдержкам vyhlášky 366/2015 / 89/2024 на Slov-Lex (часть — в редакции с 1.1.2027).
- Ohlásenia — только через ISOH с 1.1.2025 (оповещение okresného úradu) — **подтверждено**.
- Неопасный грунт: отдельного документа перевозки не нашёл; регистрация перевозчика отходов на okresnom úrade — **не подтверждено**.

## 8. Бухгалтерия

OMEGA (KROS), POHODA SK (Stormware), Money S3 (Seyfor), Alfa (KROS), SuperFaktúra — **не подтверждено** (знание рынка; Stormware публикует e-book по e-фактурам SK).

## 9. Места и номера

112 единый; 150 пожарные, 155 скорая, 158 полиция — **не подтверждено**. Заправки Slovnaft, OMV, Shell, Orlen; терминалы Bratislava (ÚNS/SPaP), Dobrá (на границе с UA), Žilina — **не подтверждено**.

## 10. Дорожный сбор (mýto)

Nariadenie vlády 418/2024 Z. z. (способ расчёта, ставки, Euro/CO₂, скидки), версия с **1.7.2025** — **подтверждено**; сеть — vymedzené úseky diaľnic, rýchlostných ciest и ciest I. triedy; по SITA с 2026 сеть расширена на 645 км и ставки выросли (**не подтверждено**). Príloha 5 — diaľnice, **€/км без DPH**:

| > 12 т | EURO V/EEV | EURO VI CO₂ 1 | CO₂ 2–3 | CO₂ 4 | ZEV |
|---|---|---|---|---|---|
| 2 оси | 0,2113 | 0,1919 | 0,1853 | 0,1801 | 0,1781 |
| 3 оси | 0,2914 | 0,2700 | 0,2622 | 0,2557 | 0,2532 |
| 4 оси | 0,3250 | 0,3002 | 0,2903 | 0,2817 | 0,2783 |
| 5+ осей | 0,2951 | **0,2677** | 0,2563 | 0,2459 | 0,2419 |

3,5–12 т (любые оси) Euro VI CO₂ 1 — 0,1039. Cesty I. triedy — príloha 6 (не открывал). Správca výberu mýta — по закону 474/2013 Z. z.; кто именно (NDS) — **не подтверждено**.

## 11. Открытые вопросы

1. Mýto 2026 — актуальная редакция NV 418/2024 и příloha 6 (cesty I. triedy).
2. Праздники: учесть год (2026 vs 2027+).
3. Stravné до 1.12.2026 (полоса 12–18 ч), правило долей за границей по тексту § 13 zákona 283/2002.
4. Peppol-выгрузка счетов к 1.1.2027.
5. Ручательство за DPH § 69 ods. 14 — прочитать; ссылки на списки Finančnej správy.
6. Надбавки Zákonníka práce; лицензии перевозчиков — публичный реестр.

## Источники

- VIES: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/SK/vat/2020273893 (и 2020372541)
- RPO API: https://api.statistics.sk/rpo/v1/search?identifier=35763469 ; ORSR: https://www.orsr.sk/hladaj_ico.asp?ICO=35763469&SID=0
- НДС: https://www.europa.eu/youreurope/business/taxation/vat/vat-rules-rates/index_en.htm
- Vyhláška 134/2018 Z. z.: https://static.slov-lex.sk/static/SK/ZZ/2018/134/20250101.html
- Zákon 241/1993 Z. z.: https://static.slov-lex.sk/static/SK/ZZ/1993/241/20261029.html
- Minimálna mzda: https://employment.gov.sk/sk/praca-zamestnanost/vztah-zamestnanca-zamestnavatela/odmenovanie/minimalna-mzda/sumy-minimalnej-mzdy.html ; 2027: https://www.employment.gov.sk/sk/uvodna-stranka/informacie-media/aktuality/minimalna-mzda-bude-opat-stupat-roku-2027-dosiahne-sumu-972-eur.html
- Stravné 255/2026 Z. z.: https://static.slov-lex.sk/pdf/SK/ZZ/2026/255/ZZ_2026_255_20261028.pdf
- Opatrenie 401/2012 (zahraničné stravné, ред. 30.1.2026): https://static.slov-lex.sk/static/SK/ZZ/2012/401/20260130.html
- NV 418/2024 Z. z. (mýto): https://static.slov-lex.sk/static/SK/ZZ/2024/418/20250701.html ; príloha 5: https://static.slov-lex.sk/pdf/prilohy/SK/ZZ/2024/418/20250701_5704381-2.pdf
- E-fakturácia: https://peppol.org/learn-more/country-profiles/slovakia/ ; https://kpmg.com/sk/sk/sluzby/danove-poradenstvo/elektronicka-fakturacia.html
- Odpady: https://static.slov-lex.sk/static/SK/ZZ/2024/89/20270101.html ; ISOH: https://isoh.gov.sk
- Вторичные: https://sita.sk/nasadoprava/slovenski-dopravcovia-si-v-susednych-krajinach-za-myto-priplatia-ktore-staty-zdrazeli-najviac/ ; https://www.podnikajte.sk/zamestnanci-a-hr/sviatky-pracovne-dni-s-priplatkom-8-maj-15-september-2026

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": { "label": "IČO", "example": "35763469", "format": "^\\d{8}$", "check": "s = Σ d[i]·(8−i), i=0..6; r = s mod 11; check = (11 − r) mod 10. Slovak Telekom 35763469: s=167, r=2 → 9 ✓" },
    "vat": { "prefix": "SK", "format": "^\\d{10}$", "fromBusinessId": null, "check": "всё 10-значное число делится на 11 (SK2020273893: 2020273893 mod 11 = 0)", "unconfirmed": "правило mod 11 — по данным, официальной формулы не открыл" },
    "registryUrl": "https://www.orsr.sk/hladaj_ico.asp?ICO={id}&SID=0",
    "registryApi": "https://api.statistics.sk/rpo/v1/search?identifier={id}",
    "vatStandardBps": 2300, "fuelVatBps": 2300,
    "fuelVatNote": { "unconfirmed": "дизель по стандартной ставке — не проверял отдельно" },
    "phonePrefix": "+421", "postcodeRegex": "^\\d{3}\\s?\\d{2}$", "timeZone": "Europe/Bratislava", "currency": "EUR",
    "sample": { "plate": "BA123AB", "city": "Bratislava", "address": "Bajkalská 28, 817 62 Bratislava", "place": "Dobrá, terminál intermodálnej prepravy", "person": "Peter Horváth", "email": "peter@priklad.sk", "company": "Doprava Kováč s.r.o.", "unconfirmed": "формат номерного знака, название терминала" }
  },
  "mass": { "rigid": { "2": 18000, "3": 26000, "4": 32000 }, "combination5plus": 40000, "max": 44000, "notes": "vyhláška 134/2018 Z. z. § 5 ods. 1 (ред. до 31.12.2026): 2 оси 18 т (19,5 т сдвоенные+пневмо), 3 оси 25/26 т, 4 оси 32 т, 5+ осей одиночный 40 т; jazdné súpravy 40 т; 44 т — jazdné súpravy v intermodálnej doprave; альт. топливо +1 т, ZE +2 т" },
  "holidays": ["01-01", "01-06", "good-friday", "easter-monday", "05-01", "05-08 (кроме 2026)", "07-05", "08-29", "09-15 (кроме 2026)", "11-01", "12-24", "12-25", "12-26"],
  "holidaysNote": "zákon 241/1993 Z. z. § 2, § 4b (2026 без 8.5 и 15.9); 1.9, 28.10, 17.11 — štátne sviatky без выходного (§ 2 ods. 3)",
  "neighbours": ["CZ", "PL", "UA", "HU", "AT"],
  "allowances": {
    "domestic": "stravné (zákon 283/2002 § 5): с 1.12.2026 — 5–12 ч 9,80 €, > 12–18 ч 14,60 €, > 18 ч 21,70 € (oznámenie 255/2026); до 30.11.2026 — 9,30 € / ? / 20,60 € (не подтверждено)",
    "abroad": "opatrenie MF SR 401/2012 § 1: DE/AT/IT/FR/NL/BE 45 €, HU 39 €, PL 37 €, SI 38 €, HR 40 €, RO 43 €, BG 36 €, ES 43 €, FI 50 €, CZ 600 CZK, SE 455 SEK, DK 380 DKK, CH 80 CHF; доля: ≤ 6 ч 25 %, 6–12 ч 50 %, > 12 ч 100 % (не подтверждено текстом закона)",
    "drivers": "§ 1a (с 30.1.2026, opatrenie 9/2026) — мобильные работники автотранспорта: DE/AT/IT/FR/NL/BE 63 €, HU 55 €, PL 52 €, SI 53 €, HR 56 €, RO 60 €, BG 43 €, ES 60 €, FI 60 €, UA 52 €, CZ 1 200 CZK, SE 637 SEK, DK 456 DKK"
  },
  "minWage2026": "915 €/мес., 5,259 €/ч; 2027 — 972 €",
  "tolls": { "system": "электронное mýto по км для > 3,5 т на vymedzené úseky diaľnic, rýchlostných ciest a ciest I. triedy; ставка по осям × EURO × CO₂, € без DPH", "operator": "správca výberu mýta по zákonu 474/2013 Z. z. (NDS — не подтверждено)", "truckRateExample": "> 12 т, 5+ осей, Euro VI CO₂ 1, diaľnica — 0,2677 €/км без DPH (CO₂ 4 — 0,2459)", "source": "https://static.slov-lex.sk/pdf/prilohy/SK/ZZ/2024/418/20250701_5704381-2.pdf", "unconfirmed": "ставки 2026 (SITA: рост и +645 км сети), cesty I. triedy — príloha 6 не открыта" },
  "accounting": ["OMEGA (KROS)", "POHODA SK (Stormware)", "Money S3 (Seyfor)", "Alfa (KROS)", "SuperFaktúra"],
  "accountingNote": { "unconfirmed": "список по знанию рынка" },
  "einvoicing": "с 1.1.2027 обязательный структурированный e-счёт B2B/B2G внутри страны через Peppol + e-reporting в Finančná správa; добровольно с Q2 2026; трансграничные — с 1.7.2030 (ViDA)",
  "chainChecks": ["ORSR: https://www.orsr.sk/hladaj_ico.asp?ICO={id}&SID=0", "RPO API: https://api.statistics.sk/rpo/v1/search?identifier={id}", "VIES (SK+DIČ)", "Finančná správa — zoznam platiteľov DPH s dôvodmi na zrušenie registrácie, ručenie § 69 ods. 14 (не подтверждено)", "Register úpadcov: https://ru.justice.sk (не подтверждено)", "Posting: https://www.postingdeclaration.eu"],
  "waste": "опасный: sprievodný list nebezpečného odpadu — электронно в ISOH до перевозки, 4 печатных экземпляра, перевозчик хранит 1 год (zákon 79/2015, vyhláška 366/2015 / 89/2024); неопасный грунт — отдельного документа не найдено",
  "places": "112 (150 пожарные, 155 скорая, 158 полиция — не подтверждено); Slovnaft, OMV, Shell, Orlen; терминалы Bratislava, Dobrá, Žilina",
  "language": { "ui": "sk", "driverLanguage": "SK" }
}
```
