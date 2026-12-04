# Испания (ES) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — прочитано в первоисточнике (BOE, AEAT, MITECO) или проверено живым запросом в этой сессии; **не подтверждено** — по вторичным источникам или по памяти, перед выкладкой сверить. Образец — `cz.md`, здесь сжато.

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| NIF юрлица (бывш. CIF): буква + 7 цифр + контрольный знак | алгоритм сходится на реальных номерах (Telefónica A28015865, Mercadona A46103834 — VIES isValid=true 04.12.2026); официальной страницы с формулой не нашёл — **подтверждено на данных** |
| VIES для ES | **подтверждено** живым запросом: isValid=true, но **название и адрес не отдаёт** («---») — карточку не заполнить из VIES |
| НДС 21 % (снижен. 10 %, 4 %), топливо 21 % | **не подтверждено** в этой сессии (art. 90–91 Ley 37/1992, общеизвестно) |
| Часовой пояс `Europe/Madrid` | уже в `COUNTRY_TZ` (Канары — `Atlantic/Canary`, в пакете не учитывать) |
| Массы: 44 т для сцепок 5+ осей | **подтверждено** Orden PJC/780/2025 (BOE 23.07.2025), действует с 23.10.2025 |
| Праздники 2026 | **подтверждено** Resolución DGT 17.10.2025 (BOE-A-2025-21667) |
| SMI 2026 / 2027 | **подтверждено** RD 126/2026 и RD 1013/2026 (BOE) |

### Нужны изменения продукта (по важности)

1. **Документ контроля (documento de control)** — Orden FOM/2861/2012: обязателен на борту для публичной перевозки грузов; данные art. 6 = ровно то, что есть в заказе RAHTIS (cargador contractual с NIF и адресом, transportista efectivo с NIF, origen/destino, тип и вес груза, дата, номера тягача и прицепа). CMR годится, если содержит все данные art. 6. Выпуск PDF «Documento de control» из заказа — сильная функция для ES. **Подтверждено** (BOE consolidado, art. 2, 4, 6, 8). Слухи об обязательной цифровой форме (Orden TRM/282/2026) — **не подтверждено**, текст не найден.
2. **Массы**: `case 'ES'` — 44 т для 5+ осей, но **тягач/грузовик 2 оси + прицеп (тренес) 3 оси — 42 т**; 4 оси — 36/38 т (раздел 3).
3. **Праздники** — 10 общих дней + региональные (Jueves Santo почти везде, Lunes de Pascua в части регионов); пакет страны даёт только общие.
4. **Электронные счета B2B** (RD 238/2026 + Orden HAC/1028/2026): > 8 млн € оборота — с **06.10.2027**, остальные — с **06.10.2028**, UBL/EN 16931 + копия в государственную solución pública (раздел 5).
5. **Проверка контрагента**: certificado AEAT «estar al corriente» (art. 43.1.f LGT), Registro Público Concursal, autorización de transporte (раздел 6).
6. **Отходы/грунт**: RD 553/2020 — documento de identificación; опасные — notificación previa за 10 дней через eSIR (раздел 7).

### Риски

- Регистр компаний (Registro Mercantil) платный, по NIF бесплатной карточки нет → `registryUrl: null`, а VIES не отдаёт название → название вводит пользователь.
- Суточные — только налоговые лимиты (RIRPF art. 9); реальные суммы для водителей задаёт **провинциальный convenio colectivo** (50+ разных) — шаблон оплаты только как «минимум SMI».
- VERI*FACTU: по вторичному источнику (Cuatrecasas, RDL 43/2026) перенесён на **06.10.2028** — **не подтверждено** в BOE.

---

## 2. countryPackage

- **NIF юрлица**: 1-я буква — форма (A — S.A., B — S.L., …), 7 цифр, контрольный знак. Алгоритм: цифры на нечётных позициях (1, 3, 5, 7) умножить на 2 и сложить цифры произведения; прибавить цифры на чётных позициях (2, 4, 6); `c = (10 − сумма mod 10) mod 10`. Для букв **N, P, Q, R, S, W** (и **K, L, M**) — контрольная **буква** `"JABCDEFGHI"[c]`; для **A, B, E, H** — цифра; прочие (C, D, F, G, J, U, V) — цифра или буква. **Не подтверждено** официальным текстом (Orden EHA/451/2008 задаёт буквы, но не формулу), **подтверждено** на данных:
  - A28015865 (Telefónica): нечётные 2,0,5,6 → 4+0+(1+0)+(1+2)=8; чётные 8+1+8=17; итого 25 → c=5 ✓.
  - A46103834 (Mercadona): нечётные 4,1,3,3 → 8+2+6+6=22; чётные 6+0+8=14; итого 36 → c=4 ✓.
- Физлица/автономы: DNI 8 цифр + буква (`"TRWAGMYFPDXBNJZSQVHLCKE"[n mod 23]`), NIE X/Y/Z + 7 цифр + буква (X=0, Y=1, Z=2) — **не подтверждено** в этой сессии.
- **НДС-номер**: `ES` + NIF (9 знаков) — **подтверждено** VIES (номер принят в этом виде).
- **Телефон** +34, 9 цифр (6/7 — мобильные, 8/9 — стационарные) — **не подтверждено**.
- **Индекс** — 5 цифр, первые две — провинция 01–52 — **не подтверждено** официальным источником (Correos).
- **Номерной знак** «1234 BCD» (с 2000 г., без гласных) — **не подтверждено**.

## 3. Массы (Reglamento General de Vehículos, anexo IX, ред. Orden PJC/780/2025)

**Подтверждено** (BOE-A-2025-15231, tabla 2; вступает через 3 месяца после публикации → **23.10.2025**, для цистерн — через 6 месяцев → 23.01.2026).

| Конфигурация | т |
|---|---|
| Грузовик 2 оси | 18 |
| Грузовик 3 оси | 25; **26** при сдвоенных колёсах и пневмоподвеске ведущей оси (или ≤ 9,5 т на ось) |
| Грузовик 4 оси с двумя управляемыми (сдвоенные + пневмо) | 32; прочие 4-осные — **31** |
| Прицеп 2 оси / 3 оси | 18 / 24 |
| Седельный 4 оси | 36 (38 — тягач со сдвоенными+пневмо и тандем ≥ 1,8 м; самосвальный п/п для стройки — 38) |
| Седельный 5+ осей (2+3, 3+2, 3+3) | **44** |
| Автопоезд 4 оси (2+2) | 36 |
| Автопоезд 5+ осей: 2+3 | **42** |
| Автопоезд 5+ осей: 3+2 / 3+3 | **44** |
| Euro-modular (по разрешению) | 72 |

Оговорки: +1 т альтернативное топливо, +2 т zero-emission, ещё +1 т для городских; **+2 т для интермодальных операций** (до 46 т); круглый лес на заданных маршрутах ≤ 150 км — 52 т (5 осей) / 57 т (6+).

## 4. Оплата водителя и суточные

- **SMI 2026**: **1 221 €/мес × 14** (17 094 €/год, 40,70 €/день), с 01.01.2026 — RD 126/2026 (BOE 19.02.2026) — **подтверждено** (ficha BOE + вторичные). **SMI 2027**: **1 286 €/мес × 14** (18 004 €/год, 42,87 €/день) — RD 1013/2026 (BOE 19.11.2026) — **подтверждено** по BOE-ссылке и вторичным.
- Часовой SMI для штатных законом не задан (только дневной/месячный/годовой) — шаблону хранить месячную ставку × 14, час не выводить.
- Реальная зарплата и dietas водителя — **convenio colectivo provincial de transporte de mercancías** (напр., Madrid, Barcelona, Valencia) — общий для страны нет; II Acuerdo General para las Empresas de Transporte de Mercancías por Carretera — рамочный — **не подтверждено**.
- **Налоговые лимиты суточных** (Reglamento IRPF, RD 439/2007, art. 9.A.3) — **подтверждено** (BOE consolidado):
  - с ночёвкой: **53,34 €/день** в Испании, **91,35 €/день** за границей (+ отель по документам);
  - без ночёвки: **26,67 €** в Испании, **48,08 €** за границей;
  - **водители грузовых перевозок**: ночлег без документов до **15 €/день** в Испании и **25 €/день** за границей.
- Правило дня: лимит за календарный день, без доли по часам; ночёвка в другом муниципалитете → ставка «con pernocta».
- **Командирование** (2020/1057): каботаж и cross-trade — декларация в IMI (postingdeclaration.eu); минимум — SMI + convenio провинции — **не подтверждено**.

### Праздники 2026 (Resolución DGT 17.10.2025, BOE-A-2025-21667 — **подтверждено**)

Общие для всей страны: **1.1, 6.1, Viernes Santo, 1.5, 15.8, 12.10, 1.11, 6.12, 8.12, 25.12** (10 дней; 1.11 и 6.12 по закону, в 2026 пришлись на воскресенье и большинство регионов перенесли на понедельник 2.11 / 7.12). **Jueves Santo** — во всех регионах, кроме Cataluña (и, по таблице 2026, La Rioja — сверить). **Lunes de Pascua** — Baleares, Castilla-La Mancha, Cataluña, Navarra, País Vasco, La Rioja, C. Valenciana. Плюс 2 местных праздника. Всего не более 14 в год.

## 5. Электронные счета

| Пункт | Состояние | Статус |
|---|---|---|
| B2B (Ley 18/2022 «Crea y Crece», **RD 238/2026**, **Orden HAC/1028/2026**, BOE 05.10.2026, в силе с 06.10.2026) | > 8 млн € оборота — выставлять/получать e-счета с **06.10.2027**; остальные — с **06.10.2028**; статусы для физлиц — с 06.10.2029. Формат — EN 16931, синтаксис UBL; при частной платформе — копия в solución pública AEAT | **подтверждено** (AEAT novedades 2026) |
| VERI*FACTU (RD 1007/2023) | был 01.01/01.07.2027 (RDL 15/2025); по RDL 43/2026 — **06.10.2028** для всех | **не подтверждено** (только сводка Cuatrecasas) |
| B2G | FACe, формат **Facturae** (Ley 25/2013) | **не подтверждено** в этой сессии |
| SII | только оборот > 6 млн € | вторично |

Для RAHTIS: PDF-счёт пока законен; к 10.2027–10.2028 нужен экспорт UBL (EN 16931) или интеграция с платформой.

## 6. Проверка контрагента

| Механизм | Суть | Статус |
|---|---|---|
| Certificado de estar al corriente (AEAT) для contratistas/subcontratistas | без него заказчик субсидиарно отвечает за налоги субподрядчика (art. 43.1.f Ley 58/2003 LGT); выдаётся в Sede AEAT | **не подтверждено** |
| TGSS — certificado de estar al corriente | art. 42 ET — солидарная ответственность при субподряде «propia actividad» | **не подтверждено** |
| Autorización de transporte (MDPE/MDLE) | REAT, Ministerio de Transportes; публичного поиска по NIF не нашёл | **не подтверждено** |
| Registro Público Concursal | https://www.publicidadconcursal.es — бесплатно (RD 892/2013) | **подтверждено** (e-Justice) |
| Registro Mercantil | https://sede.registradores.org — платно | **не подтверждено** |
| VIES | только valid/invalid | **подтверждено** |
| Posting | https://www.postingdeclaration.eu | — |

## 7. Грунт и отходы

- Закон: **Ley 7/2022** de residuos y suelos contaminados; перевозки между автономиями — **RD 553/2020** (BOE-A-2020-6422, в силе с 01.07.2020) — **подтверждено** (BOE/MITECO).
- Каждый traslado сопровождает **documento de identificación (DI)**; для опасных и некоторых других — **notificación previa ≥ 10 дней** до перевозки, электронно через **eSIR** (MITECO); для неопасных на valorización без notificación eSIR не используется — **подтверждено** (MITECO, сводка).
- Внутри одной автономии — региональные правила и платформы (напр., Euskadi IKS-eeM, Cataluña) — **не подтверждено**.
- Незагрязнённый грунт, использованный на той же стройке, — не отход; tierras y piedras для других obras — Orden APM/1007/2017 — **не подтверждено**.
- Транспортист отходов профессионально — регистрация в Registro de Producción y Gestión de Residuos (комуникация previa) — **не подтверждено**.
- Для `wasteDocs.ts`: неопасный — `PRINT` «Documento de identificación del traslado (RD 553/2020)»; опасный — `STATE` eSIR.

## 8. Бухгалтерские программы (рынок, **не подтверждено**)

a3innuva / a3ERP (Wolters Kluwer), Sage 50 / Sage 200, ContaSol (Software DELSOL), Holded, Odoo. Форматы экспорта не исследованы.

## 9. Места, экстренные номера

- Сети: Repsol, Moeve (бывш. Cepsa), BP, Galp, Shell; LNG/CNG для грузовиков — сети Naturgy, Redexis, Repsol (**не подтверждено**).
- Экстренные: **112** (единый), 091 Policía Nacional, 062 Guardia Civil (дорожный контроль на трассах — Agrupación de Tráfico GC) — **не подтверждено** в этой сессии.
- Терминалы/порты: Valencia, Algeciras, Barcelona, Bilbao; Madrid — Puerto Seco de Coslada.

## 10. Дорожный сбор

Общегосударственного км-сбора для грузовиков **нет**; платные концессионные autopistas (AP-6, AP-9, AP-68, AP-71 и др.; часть AP-7/AP-2 бесплатна с 2021) с категориями «Pesados 1» (2–3 оси) и «Pesados 2» (4+ оси) — **не подтверждено**. Исключение — **Gipuzkoa**: сбор для грузовиков на N-1 и A-15 (Bidegi), с 2023 г. **0,28 €/км** для > 12 т (0,22 €/км 3,5–12 т), скидки 15–25 % за чистые двигатели — **не подтверждено** (вторичное, тарифы 2026 не найдены). Бизкайя — свой сбор на нескольких участках (не изучено).

## 11. Открытые вопросы

1. Документ контроля — цифровая форма (Orden TRM/282/2026?) — найти текст.
2. VERI*FACTU — подтвердить RDL 43/2026 в BOE.
3. Публичный поиск autorización de transporte по NIF.
4. Convenios provinciales: какие ставки dietas подставлять в шаблон.
5. Номерной знак, телефон, индексы — сверить; тексты es — вычитать носителем.
6. Тарифы Gipuzkoa/Bizkaia 2026; категории autopistas.

## Источники (открыты в этой сессии)

- VIES REST: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/ES/vat/A28015865 (и A46103834)
- Orden PJC/780/2025 (anexo IX RGV): https://www.boe.es/boe/dias/2025/07/23/pdfs/BOE-A-2025-15231.pdf ; пресс-релиз DGT: https://www.dgt.es/comunicacion/notas-de-prensa/20250723-espana-eleva-a-44-toneladas-la-masa-maxima-permitida-transporte-mercancias/
- Fiestas 2026: https://www.boe.es/buscar/doc.php?id=BOE-A-2025-21667
- SMI 2026: https://boe.es/buscar/act.php?id=BOE-A-2026-3815 ; SMI 2027: https://www.boe.es/boe/dias/2026/11/19/pdfs/BOE-A-2026-24189.pdf
- RIRPF art. 9: https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820
- Orden FOM/2861/2012: https://www.boe.es/eli/es/o/2012/12/13/fom2861/con
- Orden HAC/1028/2026: https://sede.agenciatributaria.gob.es/Sede/iva/novedades-iva/novedades-normativa-2026/orden-hac-1028-2026-2-electronica.html
- VERI*FACTU (вторичный): https://www.cuatrecasas.com/resources/rdl-43-2026-veri-factu-cuadro-6b06a6c8c18bf932539641.pdf
- RD 553/2020: https://www.boe.es/eli/es/rd/2020/06/02/553/con ; MITECO: https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/prevencion-y-gestion-residuos/traslados/procedimiento-traslado-residuos-interior-territorio-estado.html
- Registro Público Concursal: https://e-justice.europa.eu/topics/registers-business-insolvency-land/bankruptcy-and-insolvency-registers/es_en
- Gipuzkoa (вторичный): https://orain.eus/es/actualidad/economia/2023/05/09/peajes-para-camiones-y-ahora-que/

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": {
      "label": "NIF",
      "example": "A28015865",
      "format": "^[ABCDEFGHJNPQRSUVW]\\d{7}[0-9A-J]$",
      "check": "Цифры d1..d7: нечётные позиции (d1,d3,d5,d7) ×2 и сложить цифры произведения, плюс d2+d4+d6; c=(10−sum mod 10) mod 10. Буквы N,P,Q,R,S,W → контроль буква 'JABCDEFGHI'[c]; A,B,E,H → цифра c; прочие → цифра или буква. Пример A28015865: нечётные 2,0,5,6 → 4+0+1+3=8; чётные 8+1+8=17; 25 → c=5 ✓. Автономы: DNI ^\\d{8}[A-Z]$ (буква 'TRWAGMYFPDXBNJZSQVHLCKE'[n mod 23]), NIE ^[XYZ]\\d{7}[A-Z]$ (X=0,Y=1,Z=2).",
      "unconfirmed": "формула — по данным (2 номера VIES valid), официального текста нет; DNI/NIE — по памяти"
    },
    "vat": { "prefix": "ES", "format": "^[0-9A-Z]\\d{7}[0-9A-Z]$", "fromBusinessId": "ES + NIF без изменений", "check": "тот же, что NIF; VIES не отдаёт название/адрес для ES" },
    "registryUrl": null,
    "registryNote": "Registro Mercantil платный (sede.registradores.org); бесплатной карточки по NIF нет",
    "vatStandardBps": 2100, "fuelVatBps": 2100,
    "phonePrefix": "+34", "postcodeRegex": "^(0[1-9]|[1-4]\\d|5[0-2])\\d{3}$", "timeZone": "Europe/Madrid", "currency": "EUR",
    "sample": { "plate": "1234 BCD", "city": "Zaragoza", "address": "Calle de Alfonso I 12, 50003 Zaragoza", "place": "Puerto de Valencia, terminal de contenedores", "person": "Javier García López", "email": "javier@ejemplo.es", "company": "Transportes Hermanos Ruiz S.L." },
    "unconfirmed": "НДС 21 % и топливо 21 % — общеизвестно, в сессии не открыто; телефон, индекс 01–52, формат номера — не подтверждены; sample вымышлен"
  },
  "mass": {
    "rigid": { "2": 18000, "3": 26000, "4": 32000 },
    "combination5plus": 44000,
    "max": 44000,
    "notes": "Orden PJC/780/2025, с 23.10.2025 (цистерны 23.01.2026). 3 оси: 25 т без сдвоенных+пневмо; 4 оси: 31 т если не две управляемые+пневмо. Автопоезд 2+3 — 42 т (не 44). Седельный 4 оси 36 (38 с условиями), автопоезд 4 оси 36. +2 т для интермодала (46), +1/+2 т alt-fuel/ZE. Euro-modular 72 т по разрешению. Круглый лес ≤150 км: 52 т (5 осей), 57 т (6+)."
  },
  "holidays": ["01-01", "01-06", "good-friday (Пасха −2)", "05-01", "08-15", "10-12", "11-01", "12-06", "12-08", "12-25", "регион: maundy-thursday (Пасха −3) — везде кроме CT; easter-monday (Пасха +1) — IB, CM, CT, NC, PV, RI, VC; перенос с воскресенья — по решению региона"],
  "neighbours": ["FR", "PT", "AD"],
  "allowances": {
    "domestic": "Налоговый лимит RIRPF art. 9.A.3: 53,34 €/день с ночёвкой (+ отель по документам), 26,67 €/день без ночёвки; за календарный день, без долей по часам. Реальные суммы — convenio colectivo провинции.",
    "abroad": "91,35 €/день с ночёвкой, 48,08 €/день без ночёвки — единая ставка для любой страны (таблицы по странам нет).",
    "drivers": "Водители грузовых перевозок: ночлег без документов до 15 €/день в Испании и 25 €/день за границей (art. 9.A.3). Каботаж/cross-trade — posting (2020/1057), декларация IMI."
  },
  "minWage2026": "SMI 1 221 €/мес × 14 (17 094 €/год; 40,70 €/день), RD 126/2026; с 01.01.2027 — 1 286 €/мес × 14 (18 004 €/год; 42,87 €/день), RD 1013/2026",
  "tolls": {
    "system": "Нет общегосударственного км-сбора; платные концессионные autopistas (категории Pesados 1 / Pesados 2); региональный км-сбор для грузовиков в Gipuzkoa (N-1, A-15)",
    "operator": "концессионеры autopistas (Abertis и др.); Bidegi (Gipuzkoa)",
    "truckRateExample": "Gipuzkoa N-1/A-15, > 12 т: 0,28 €/км (тариф 2023, скидки 15–25 % за чистые двигатели)",
    "source": "https://orain.eus/es/actualidad/economia/2023/05/09/peajes-para-camiones-y-ahora-que/",
    "unconfirmed": "тариф 2026 не найден; вторичный источник"
  },
  "accounting": ["a3innuva / a3ERP (Wolters Kluwer)", "Sage 50 / Sage 200", "ContaSol (Software DELSOL)", "Holded", "Odoo"],
  "einvoicing": "B2B обязательна по RD 238/2026 + Orden HAC/1028/2026 (в силе 06.10.2026): оборот > 8 млн € — с 06.10.2027, остальные — с 06.10.2028; EN 16931 / UBL, копия в solución pública AEAT. B2G — FACe / Facturae (не подтверждено). VERI*FACTU перенесён на 06.10.2028 (RDL 43/2026 — не подтверждено).",
  "chainChecks": [
    "AEAT — certificado de estar al corriente para contratistas y subcontratistas (art. 43.1.f LGT): https://sede.agenciatributaria.gob.es — не подтверждено",
    "TGSS — certificado de estar al corriente (art. 42 ET): https://sede.seg-social.gob.es — не подтверждено",
    "Registro Público Concursal: https://www.publicidadconcursal.es — подтверждено",
    "Autorización de transporte (MDPE/MDLE, REAT, Ministerio de Transportes) — публичного поиска не найдено",
    "VIES: https://ec.europa.eu/taxation_customs/vies/ (только valid/invalid для ES)",
    "Posting: https://www.postingdeclaration.eu",
    "Documento de control (Orden FOM/2861/2012) — заказчик (cargador contractual) отвечает вместе с перевозчиком за его отсутствие — подтверждено"
  ],
  "waste": "Ley 7/2022; RD 553/2020: каждый traslado — documento de identificación (DI); опасные — notificación previa ≥ 10 дней через eSIR (MITECO). Неопасный грунт на valorización — DI без eSIR; внутри одной автономии — региональные платформы (не подтверждено).",
  "places": "Repsol, Moeve (бывш. Cepsa), BP, Galp, Shell; LNG/CNG — Naturgy, Redexis, Repsol (не подтверждено). Экстренный 112; 062 Guardia Civil; 091 Policía Nacional.",
  "language": { "ui": "es", "driverLanguage": "ES" },
  "extra": {
    "documentoDeControl": "Orden FOM/2861/2012 art. 6: cargador contractual (nombre, NIF, domicilio), transportista efectivo (nombre, NIF), origen, destino, naturaleza y peso, fecha, matrículas (тягач + п/п); 2 экземпляра; CMR годится, если содержит всё — подтверждено",
    "canaryTimeZone": "Atlantic/Canary"
  }
}
```
