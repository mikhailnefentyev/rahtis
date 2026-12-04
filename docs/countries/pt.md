# Португалия (PT) — исследование для пакета страны RAHTIS

Дата: 04.12.2026. Код не менялся. Метки: **подтверждено** — прочитано в первоисточнике (Diário da República, Portal das Finanças) или проверено живым запросом в этой сессии; **не подтверждено** — по вторичным источникам или по памяти. Образец — `cz.md`, здесь сжато.

---

## 1. Сводка

### Можно включить как есть

| Что | Состояние |
|---|---|
| NIPC/NIF — 9 цифр, mod 11 (веса 9…2) | сходится на 3 реальных номерах (EDP 500697256, Jerónimo Martins 500100144, Galp 504499777 — VIES isValid=true 04.12.2026); официальной страницы AT с формулой нет — **подтверждено на данных** |
| VIES для PT отдаёт **название и адрес** | **подтверждено** живым запросом («EDP, S.A.», «AV 24 DE JULHO N 12 / LISBOA / 1249-300 LISBOA») — можно автозаполнять карточку |
| Индекс «1249-300» (4 цифры, дефис, 3 цифры) | **подтверждено** по адресам VIES |
| НДС 23 % (Мадейра 22 %, Азоры 16 %) | **подтверждено** вторично (PwC 2026, AICEP); art. 18 CIVA |
| Массы: 44 т для 5+ осей (седельные и автопоезда) | **подтверждено** DL 132/2017 art. 10 (ред. DL 59/2023) |
| Минимальная зарплата 920 € × 14 | **подтверждено** DL 139/2025 (DGERT, вторичные) |
| Часовой пояс `Europe/Lisbon` | уже в `COUNTRY_TZ` (Азоры — `Atlantic/Azores`) |

### Нужны изменения продукта (по важности)

1. **Documentos de transporte (Regime de Bens em Circulação, DL 147/2003)**: груз в пути должен сопровождаться документом транспорта (guia de remessa и т. п.), выпущенным **сертифицированной AT программой**, и его данные **сообщаются в AT до начала перевозки** (код AT, ATCUD) — исключение: получатель — конечный потребитель. Обычно выпускает **отправитель**, не перевозчик — RAHTIS должен уметь принять и показать код AT / номер документа в заказе — **подтверждено** частично (Portal das Finanças: RBC действует, обязательная коммуникация; сроки — **не подтверждено**).
2. **Массы**: `case 'PT'` — грузовик 2 оси **19 т** (не 18), седельный 4 оси 38 т, автопоезд 4 оси 37 т; 5+ осей — 44 т; 60 т для леса/портов (раздел 3).
3. **Праздники**: 13 обязательных, включая **Пасхальное воскресенье** и **Corpus Christi** (Пасха +60) — art. 234 Código do Trabalho.
4. **Суточные** — по госшкале DL 106/98 / DL 192/95 с долями по часам для однодневных поездок (раздел 4).
5. **e-GAR** для любых отходов (включая грунт со стройки, если это отход) — SILiAmb (APA).
6. **Платные дороги** — классы 1–4 по осям/высоте, оплата Via Verde; км-тарифа нет.

### Риски

- Свободного реестра компаний по NIPC нет (certidão permanente — по коду доступа) → `registryUrl: null`, но VIES даёт название/адрес.
- Суточные для водителей международных перевозок задаёт **CCT ANTRAM/FECTRANS** (новый — BTE n.º 9 от 08.03.2026), суммы не прочитаны.
- e-счёт: PDF-счета принимаются до **31.12.2026**; проект OE 2027 продлевает до 31.12.2027 — не принят на 04.12.2026.

---

## 2. countryPackage

- **NIPC/NIF**: 9 цифр. Первая цифра: 1–3 физлица, 5 юрлица, 6 госорганы, 8 ИП (старые), 9 прочие; 45 — нерезиденты-физлица, 70/71/72/77/79 — спецсубъекты — **не подтверждено**. Контроль: `s = Σ d[i]·(9−i), i=0..7; r = s mod 11; check = r < 2 ? 0 : 11 − r`.
  - 500697256 (EDP): 5·9+0+0+6·6+9·5+7·4+2·3+5·2 = 45+36+45+28+6+10 = 170; 170 mod 11 = 5 → 6 ✓.
  - 500100144 (Jerónimo Martins): 45+0+0+6+0+0+3+8 = 62; mod 11 = 7 → 4 ✓.
  - 504499777 (Galp): 45+0+28+24+45+36+21+14 = 213; mod 11 = 4 → 7 ✓.
- **НДС-номер**: `PT` + NIF — **подтверждено** VIES.
- **Телефон** +351, 9 цифр (9x — мобильные, 2x — стационарные) — **не подтверждено**.
- **Номер** «AA-00-AA» (с 2020) — **не подтверждено**.

## 3. Массы (DL 132/2017, anexo — Regulamento de pesos e dimensões, ред. DL 59/2023)

**Подтверждено** (текст DL 132/2017 art. 10, 11, 14; DL 59/2023 изменил art. 10 n.º 8 — alt-fuel/ZE, art. 11, 13, 14).

| Конфигурация | т |
|---|---|
| Грузовик 2 оси | **19** |
| Грузовик 3 оси | 26 |
| Грузовик 4+ оси | 32 |
| Прицеп 1 / 2 / 3+ оси | 10 / 18 / 24 |
| Седельный 3 / 4 / 5+ осей | 29 / 38 / **44** |
| Автопоезд 3 / 4 / 5+ осей | 29 / 37 / **44** |
| Лес, бумага, керамика, металл, руды, вино, фрукты и пр. (5+ осей, art. 11) | 60 (лес — с записью в свидетельстве; прочие — с началом/концом в порту PT) |

Оси: одиночная ведомая 10 т, ведущая 12 т (art. 14 — **12 т** выше ЕС); тандем 12/17/19/20 т по расстоянию; тридем 21/24 т. Alt-fuel +1 т, zero-emission +2 т (art. 10 n.º 8, ред. 2023). Прицеп ≤ 1,5 × масса тягача.

## 4. Оплата водителя и суточные

- **RMMG 2026**: **920 €/мес** (14 выплат), с 01.01.2026 — DL 139/2025 от 29.12.2025 — **подтверждено** (Garrigues/Cuatrecasas/DGERT). Мадейра — **980 €** (DLR 1/2026/M — **подтверждено** ссылкой на DR). Азоры — свой (не найдено). **2027**: соглашение — 970 €, декрет не опубликован — **не подтверждено**.
- Отраслевой договор: **CCT ANTRAM/ANTP – FECTRANS** от 29.01.2026, BTE n.º 9 от 08.03.2026 (n.º 30/2026); распространяется на всех с CAE грузовых перевозок; ajudas de custo пересматриваются ежегодно — **не подтверждено** (суммы не прочитаны).
- **Ajudas de custo** (налоговый ориентир для частного сектора — госшкала; превышение облагается IRS и SS) — **подтверждено** по разбору AICCOPN 20.03.2026 со ссылкой на DL 1/2025 и DL 29-A/2026:

| Уровень | В стране | За границей |
|---|---|---|
| Оклад > 1 604,41 € (общий максимум для работников) | **65,89 €** | **148,91 €** |
| 1 130,72–1 604,41 € | 53,60 € | 131,54 € |
| < 1 130,72 € | 49,20 € | 111,88 € |
| Gerente/administrador | 72,65 € | 167,07 € |

- Право: однодневные поездки > 20 км, многодневные > 50 км от «domicílio necessário».
- **Однодневная** (≤ 24 ч): 25 % если охватывает 13–14 ч, +25 % если 20–21 ч, +50 % при ночёвке.
- **Многодневная**: день выезда — до 13 ч 100 %, 13–21 ч 75 %, после 21 ч 50 %; день возвращения — до 13 ч 0 %, 13–20 ч 25 %, после 20 ч 50 %; прочие дни 100 %; максимум 90 дней (+90).
- **За границей**: день выезда и возвращения — 100 %, часы не важны; вариант «отель 3* + 70 % суточных».
- Обед в стоимости — вычитается subsídio de refeição (art. 37 DL 106/98). Субсидия на питание без налога: 10,46 € картой / 6,15 € деньгами — **не подтверждено** (Montepio).

### Праздники (Código do Trabalho art. 234, ред. Lei 8/2016 — **подтверждено** вторично, текст DR не открыт)

1.1, **Sexta-feira Santa**, **Domingo de Páscoa**, 25.4, 1.5, **Corpo de Deus** (Пасха +60), 10.6, 15.8, 5.10, 1.11, 1.12, 8.12, 25.12. Факультативные (art. 235): Carnaval (вторник, Пасха −47) и муниципальный праздник. Работа в праздник: 50 % надбавки или отгул (art. 269).

## 5. Электронные счета

| Пункт | Состояние | Статус |
|---|---|---|
| Сертифицированное ПО, ATCUD, QR, SAF-T (PT), коммуникация счетов в AT | обязательно (DL 28/2019) | **не подтверждено** в сессии (общеизвестно) |
| PDF как e-счёт | принимается до **31.12.2026**; с 2027 — квалифицированная подпись/печать; OE 2027 (проект от 08.10.2026) предлагает продлить до 31.12.2027 | **подтверждено** вторично (Thomson Reuters, InvoiceXpress) |
| B2G | CIUS-PT через провайдеров (DL 111-B/2017); для МСП — переходный режим продлён до 31.12.2026 (Lei 73-A/2025 OE 2026 art. 260) | **подтверждено** вторично |
| Documentos de transporte | коммуникация в AT, ПО сертифицировано (DL 147/2003, DL 28/2019) | **подтверждено** частично |

## 6. Проверка контрагента

| Механизм | Суть | Статус |
|---|---|---|
| Certidão permanente (registo comercial) | https://www.portaldaempresa.pt — по коду доступа, который даёт сам контрагент | **не подтверждено** |
| Certidão de dívida e não dívida — AT и Segurança Social | у субподрядчика; CT art. 551 — солидарная ответственность заказчика за контраордении субподрядчика; CIVA art. 79 — солидарность по НДС | **не подтверждено** |
| Licença / alvará de transporte de mercadorias (IMT) | https://www.imt-ip.pt — публичный поиск не проверен | **не подтверждено** |
| Insolvências — Citius | https://www.citius.mj.pt/portal/consultas/ConsultasCire.aspx | **не подтверждено** |
| VIES | название + адрес | **подтверждено** |
| Posting | https://www.postingdeclaration.eu | — |

## 7. Грунт и отходы

- **e-GAR** (guia eletrónica de acompanhamento de resíduos), **Portaria 145/2017** (ред. Portaria 28/2019), с 01.01.2018 обязательна для любых отходов, выпускается в **SILiAmb / SIRER** (APA). Производитель/держатель оформляет до перевозки, перевозчик проверяет до старта, показывает при проверке и хранит **5 лет**; ответственность производителя и перевозчика солидарная — **подтверждено** вторично (APCMC, DRE consolidado).
- Строительные отходы и грунт — RGGR (DL 102-D/2020); незагрязнённый грунт, использованный на той же стройке, — не отход — **не подтверждено**.
- Для `wasteDocs.ts`: и неопасный, и опасный — `STATE` `{ name: 'SILiAmb (e-GAR)', url: 'https://siliamb.apambiente.pt' }`.

## 8. Бухгалтерские программы (рынок, **не подтверждено**)

PHC CS (Cegid PHC), Cegid Primavera, Sage (Sage 50 PT), TOConline, Moloni, ARTSOFT. Все сертифицированы AT и читают SAF-T (PT) — **не подтверждено**.

## 9. Места, экстренные номера

- Сети: Galp, Repsol, BP, Prio, Moeve (Cepsa); Via Verde — электронная оплата сборов.
- **112** (единый); GNR — дорожный контроль; **не подтверждено** в сессии.
- Порты/терминалы: Sines, Leixões, Lisboa, Setúbal; MARL / Plataforma logística Lisboa Norte.

## 10. Дорожный сбор

Платные autoestradas (Brisa, Ascendi, Infraestruturas de Portugal и др.), оплата на пунктах или **Via Verde**; км-тарифа и e-виньетки нет. **Классы 1–4**: класс 4 — 4+ осей (≥ 1,10 м высота над осью) — **не подтверждено**. Тарифы класса 2/3/4 ≈ ×1,75 / ×2,25 / ×2,5 от класса 1 — **подтверждено** (отчёт IMT по DL 38/2025). Пример: **A1 Lisboa–Porto класс 1 — 25,05 € (2026)** → класс 4 ≈ **62,6 €** (≈ 0,21 €/км на ~300 км) — **оценка, не опубликованное значение**. С 01.01.2025 отменены сборы на бывших SCUT (A4 Trás-os-Montes, A13, A22, A23, A24, A25, A28) — **не подтверждено**; CREP — грузовики освобождены с 2026 (RR 24.02.2026, вторичный).

## 11. Открытые вопросы

1. Documentos de transporte — нужна ли RAHTIS роль (перевозчик не выпускает, но обязан везти; ввод кода AT в заказ).
2. CCT ANTRAM/FECTRANS 2026 — прочитать суммы ajudas de custo и правила для TIR-водителей.
3. Ajudas de custo за границей для частного сектора — портария по DL 1/2025 не опубликована (по OCC 11.2025).
4. Публичный поиск лицензии IMT; certidão permanente.
5. OE 2027 — продление PDF-счетов; RMMG 2027 (970 €?).
6. Классы и тарифы класса 4 по участкам — из таблиц IMT.
7. Телефон, номер, NIF-префиксы — сверить; тексты pt-PT вычитать носителем (не pt-BR).

## Источники (открыты в этой сессии)

- VIES REST: https://ec.europa.eu/taxation_customs/vies/rest-api/ms/PT/vat/500697256 (и 500100144, 504499777)
- DL 132/2017 (pesos e dimensões): https://www.madeira.gov.pt//Portals/27/Documentos/Legislacao/2017_10_11_DecLei_132_2017_AprovaRQFPDMAVCtranspondoDiretivaUE_2015_719.pdf
- DL 59/2023: https://www.madeira.gov.pt//Portals/27/Documentos/Legislacao/20230721_DecLei_59_2023_AlteraRegulamentoQueFixaPesosDimensoesMaximosAutorizadosVeiculosCirculacao.pdf
- RMMG 2026: https://www.dgert.gov.pt/retribuicao-minima-mensal-garantida-para-2026 ; https://www.garrigues.com/pt/pt-PT/news/aumento-da-remuneracao-minima-mensal-garantida-2026
- Ajudas de custo 2026 (AICCOPN): https://www.aiccopn.pt/wp-content/uploads/2026/03/20260320-Ajudas-custo.pdf ; OCC: https://occ.pt/pt-pt/noticias/atualizacao-de-ajudas-de-custo-para-2025
- CCT ANTRAM/FECTRANS 2026 (упоминание): https://ces.pt/wp-content/uploads/2026/06/Decisao_ARB_01_2026.pdf
- Feriados art. 234 CT (вторичный): https://sabiasque.pt/codigo-trabalho/1322-artigo-234-feriados-obrigatorios.html
- IVA: https://www.pwc.pt/pt/pwcinforfisco/guia-fiscal/2026/iva.html ; https://portugalglobal.pt/pt/investimento/investir-em-portugal/sistema-fiscal/iva/
- E-faturação: https://europe.thomsonreuters.com/compliance/world-map/portugal/ ; https://invoicexpress.com/blog/assinatura-digital-nas-faturas-adiada-para-2027/
- Documentos de transporte: https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/legislacao/diplomas_legislativos/Documents/Reg_bens_circ.pdf ; https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/Folhetos_informativos/Documents/documentos_de_transporte.pdf
- e-GAR: https://diariodarepublica.pt/dr/legislacao-consolidada/portaria/2017-108332779 ; https://apcmc.pt/legislacao/gui-eletronica-gar-no-transporte-residuos/
- Portagens: https://www.imt-ip.pt/wp-content/uploads/2026/01/Relatorio_sobre_Portagens_2025_art_28_DL_38_2025_v2.pdf ; https://www.forbespt.com/?p=177877

---

## 12. Значения для кода

```json
{
  "pack": {
    "businessId": {
      "label": "NIPC / NIF",
      "example": "500697256",
      "format": "^[1-35-9]\\d{8}$",
      "check": "s = Σ d[i]·(9−i), i=0..7; r = s mod 11; контроль = r<2 ? 0 : 11−r. Пример EDP 500697256: 45+0+0+36+45+28+6+10=170; 170 mod 11=5 → 11−5=6 ✓",
      "unconfirmed": "формула подтверждена на 3 номерах VIES, официального текста AT нет; допустимые первые цифры — по памяти"
    },
    "vat": { "prefix": "PT", "format": "^\\d{9}$", "fromBusinessId": "PT + NIPC без изменений", "check": "тот же mod 11; VIES отдаёт название и адрес" },
    "registryUrl": null,
    "registryNote": "certidão permanente только по коду доступа (portaldaempresa.pt); для названия/адреса — VIES",
    "vatStandardBps": 2300, "fuelVatBps": 2300,
    "vatRegional": { "madeira": 2200, "azores": 1600 },
    "phonePrefix": "+351", "postcodeRegex": "^\\d{4}-\\d{3}$", "timeZone": "Europe/Lisbon", "currency": "EUR",
    "sample": { "plate": "AA-12-BC", "city": "Porto", "address": "Rua de Santa Catarina 120, 4000-442 Porto", "place": "Porto de Leixões, terminal de contentores", "person": "João Silva", "email": "joao@exemplo.pt", "company": "Transportes Ferreira & Filhos, Lda." },
    "unconfirmed": "телефон, формат номерного знака — не подтверждены; sample вымышлен"
  },
  "mass": {
    "rigid": { "2": 19000, "3": 26000, "4": 32000 },
    "combination5plus": 44000,
    "max": 44000,
    "notes": "DL 132/2017 art. 10 (ред. DL 59/2023). Седельный 3/4 оси 29/38 т, автопоезд 3/4 оси 29/37 т. 60 т (5+ осей) для леса и ряда грузов с началом/концом в порту PT (art. 11, 13). Ведущая ось 12 т. Alt-fuel +1 т, ZE +2 т. Отдельного интермодального 44+ нет."
  },
  "holidays": ["01-01", "good-friday (Пасха −2)", "easter-sunday (Пасха)", "04-25", "05-01", "corpus-christi (Пасха +60)", "06-10", "08-15", "10-05", "11-01", "12-01", "12-08", "12-25", "факультативно: carnival (Пасха −47) и муниципальный"],
  "neighbours": ["ES"],
  "allowances": {
    "domestic": "Госшкала (DL 106/98; DL 1/2025, DL 29-A/2026): 65,89 €/день (оклад > 1 604,41 €), 53,60 €, 49,20 €; gerentes 72,65 €. Однодневная: 25 % за 13–14 ч, 25 % за 20–21 ч, 50 % ночёвка. Многодневная: выезд до 13 ч 100 %, 13–21 ч 75 %, после 21 ч 50 %; возвращение до 13 ч 0 %, 13–20 ч 25 %, после 20 ч 50 %; прочие дни 100 %. Порог 20 км (однодневные) / 50 км (многодневные).",
    "abroad": "148,91 €/день (оклад > 1 604,41 €), 131,54 €, 111,88 €; gerentes 167,07 €; одна ставка для любой страны; дни выезда и возвращения — 100 %; или отель 3* + 70 % (DL 192/95).",
    "drivers": "CCT ANTRAM/ANTP–FECTRANS (BTE n.º 9, 08.03.2026) — свои ajudas de custo для национальных и международных рейсов, ежегодный пересмотр; суммы не прочитаны (unconfirmed)."
  },
  "minWage2026": "RMMG 920 €/мес × 14 (DL 139/2025, с 01.01.2026); Мадейра 980 € (DLR 1/2026/M); 2027 — 970 € по соглашению, декрет не опубликован",
  "tolls": {
    "system": "Платные autoestradas по участкам, классы 1–4 по осям/высоте; оплата на пунктах или Via Verde (электронно); км-тарифа нет",
    "operator": "Brisa, Ascendi, Infraestruturas de Portugal и др.; Via Verde",
    "truckRateExample": "A1 Lisboa–Porto: класс 1 = 25,05 € (2026); класс 4 ≈ 2,5 × = 62,6 € (≈ 0,21 €/км) — оценка по коэффициенту IMT",
    "source": "https://www.imt-ip.pt/wp-content/uploads/2026/01/Relatorio_sobre_Portagens_2025_art_28_DL_38_2025_v2.pdf",
    "unconfirmed": "точная сумма класса 4 не опубликована в найденных источниках"
  },
  "accounting": ["PHC CS (Cegid PHC)", "Cegid Primavera", "Sage 50 (PT)", "TOConline", "Moloni"],
  "einvoicing": "Сертифицированное AT ПО, ATCUD, QR, SAF-T (PT) обязательны. PDF принимается как e-счёт до 31.12.2026 (OE 2027 предлагает до 31.12.2027 — не принято); затем — квалифицированная эл. подпись/печать. B2G — CIUS-PT (DL 111-B/2017), МСП — переходный режим до 31.12.2026. Documentos de transporte — коммуникация в AT до начала перевозки (DL 147/2003).",
  "chainChecks": [
    "Certidão permanente (registo comercial): https://www.portaldaempresa.pt — по коду доступа от контрагента",
    "Certidão de não dívida AT (Portal das Finanças) и Segurança Social Direta — солидарность CT art. 551 / CIVA art. 79 (не подтверждено)",
    "Licença de transporte rodoviário de mercadorias / licença comunitária — IMT: https://www.imt-ip.pt (публичный поиск не проверен)",
    "Insolvências — Citius: https://www.citius.mj.pt/portal/consultas/ConsultasCire.aspx (не подтверждено)",
    "VIES (название + адрес): https://ec.europa.eu/taxation_customs/vies/",
    "Posting: https://www.postingdeclaration.eu"
  ],
  "waste": "e-GAR в SILiAmb/SIRER (APA), Portaria 145/2017 (ред. 28/2019) — для неопасных и опасных отходов, включая строительные/грунт как отход; оформляет производитель до перевозки, перевозчик проверяет, хранит 5 лет. RCD — DL 102-D/2020.",
  "places": "Galp, Repsol, BP, Prio, Moeve (Cepsa); Via Verde для сборов. Экстренный 112; GNR — дорожная полиция.",
  "language": { "ui": "pt", "driverLanguage": "PT" },
  "extra": {
    "regionalTimeZones": { "azores": "Atlantic/Azores", "madeira": "Atlantic/Madeira" },
    "documentosDeTransporte": "RBC (DL 147/2003): документ транспорта из сертифицированного ПО, данные сообщаются в AT до старта (код AT); выпускает отправитель; исключение — получатель конечный потребитель"
  }
}
```
