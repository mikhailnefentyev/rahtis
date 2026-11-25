# Бельгия (BE): продажа грузовика в рассрочку между двумя компаниями

Версия 0.1 · 25.11.2026 · ЧЕРНОВИК, до проверки бельгийским адвокатом (advocaat / avocat) и бухгалтером (accountant / expert-comptable).
Метод: консолидированные тексты прочитаны 25.11.2026 в базе Justel (ejustice.just.fgov.be): Pandwet (Гражданский кодекс, кн. III, разд. XVII), Книга 5 Гражданского кодекса «Обязательства», закон о просрочке платежей 2002 года, королевский указ о регистрации ТС 2001 года, закон WAM 1989 года, королевский указ о грузоперевозках 2014 года, отметка об отмене закона 1957 года; текст ст. XX.194 Кодекса экономического права — по решению Конституционного суда 80/2025. По e-invoicing — официальный портал einvoice.belgium.be / efactuur.belgium.be. **Текст Кодекса НДС (WBTW) в Justel не публикуется** (там только перечень изменений), а Fisconet и EUR-Lex не открылись. Поэтому номера статей WBTW и Директивы 2006/112 помечены **не подтверждено**.

---

## 1. Сводка

Финскую схему в Бельгии использовать можно, но **с изменениями**. Специального закона о рассрочке для B2B нет. Закон 1957 года о продаже в рассрочку отменён законом от 12.06.1991. Он и раньше не применялся к продаже торговцам для профессиональных целей (ст. 2, 1°). Действуют общее договорное право (Книга 5 ГК, 2022) и правило об оговорке о сохранении собственности — eigendomsvoorbehoud / réserve de propriété, ст. 69–72 Pandwet (закон от 11.07.2013, действует с 01.01.2018).

Что должно отличаться:
- **Оговорка действует без регистрации.** Нужно только, чтобы она была письменной и составлена не позже передачи машины (ст. 69). Регистрация в Nationaal Pandregister (национальный реестр залогов) — право продавца, а не условие защиты от третьих лиц. Обязательна она только тогда, когда вещь становится частью недвижимости (ст. 71). Для грузовика регистрация **рекомендуется**: она даёт дату и публичную запись. Посылка задания, что регистрация нужна для противопоставимости, верна лишь частично.
- **Законных порогов просрочки нет.** Пороги задаёт договор. Перед изъятием нужны ingebrekestelling (официальное требование об исполнении) и расторжение договора письменным уведомлением (ст. 5.92 / 5.93 ГК).
- **Обязательный расчёт.** Продавец засчитывает стоимость забранной машины в свой долг и выплачивает излишек покупателю (ст. 72 Pandwet, verrijkingsverbod — запрет обогащения).
- **В реестре DIV один titularis** (лицо, на которое зарегистрирована машина). Им может быть собственник или пользователь (gebruiker) (ст. 10 KB 20.07.2001). Записать «продавец — собственник, покупатель — держатель» нельзя. Номерной знак личный: он следует за titularis, а не за машиной.
- **Peppol с 01.01.2026.** Между двумя бельгийскими плательщиками НДС счёт — только структурированный электронный (Peppol). **PDF, подготовленный платформой, законным счётом не является.**

Три главных риска продавца:
1. **Возврат только через суд и судебного исполнителя (gerechtsdeurwaarder).** При банкротстве покупателя иск о возврате нужно подать до сдачи первого протокола проверки требований — обычно 35–60 дней от решения о банкротстве. Пропуск срока — потеря права (ст. XX.194 WER; Конституционный суд, 80/2025).
2. **Peppol-счёт.** Если первый счёт (весь НДС) выставлен PDF-файлом, у продавца нарушение порядка выставления, а у покупателя — риск отказа в вычете. Продукт должен отправлять счёт через Peppol от имени продавца.
3. **Третьи лица.** Машина записана только на покупателя. Добросовестный покупатель машины у покупателя по рассрочке может приобрести её (правило «владение равносильно титулу», **не подтверждено**). Регистрация в Pandregister и проверка реестра снижают этот риск, но не исключают.

---

## 2. Параметры

```json
{
  "country": "BE",
  "language": "nl",
  "languageNote": "Основной текст — нидерландский (Фландрия). Ниже — тот же договор на французском (Валлония, Брюссель). Язык выбирается по месту нахождения сторон. Для счетов фламандских компаний может действовать требование языкового законодательства (раздел 7, п. 6).",
  "currency": "EUR",
  "vatStandardBps": 2100,
  "vatOnWholePriceAtHandover": true,
  "vatOnWholePriceAtHandoverNote": "Директива 2006/112 ст. 14(2)(b): передача вещи по договору, по которому собственность переходит не позже последнего платежа, — поставка в момент передачи. Бельгийская норма WBTW (ст. 10) и правило об авансе (ст. 17) не прочитаны — не подтверждено.",
  "interestVat": "exempt",
  "interestVatNote": "Отдельно согласованные проценты за рассрочку — освобождённое предоставление кредита (WBTW ст. 44 § 3, 5°; Директива ст. 135(1)(b); ECJ C-281/91 Muys' en De Winter's Bouw). Текст WBTW не открыт — не подтверждено. Если проценты включены в цену, они облагаются 21 %.",
  "specialActAppliesB2B": false,
  "specialActNote": "Закон от 09.07.1957 о продаже в рассрочку отменён законом от 12.06.1991 и не применялся к продаже торговцам для профессиональных целей (ст. 2, 1°). Потребительский кредит (Книга VII WER) — только для потребителей.",
  "lawName": "Burgerlijk Wetboek, Boek III, Titel XVII «Zakelijke zekerheden op roerende goederen» (Pandwet), art. 26, 29, 35, 36, 58, 69–72; Burgerlijk Wetboek Boek 5 «Verbintenissen»; oud BW art. 1582 e.v. (koop)",
  "lawRef": "Wet van 11 juli 2013 (in werking 01.01.2018); Wet van 28 april 2022 (Boek 5, in werking 01.01.2023)",
  "writtenFormRequired": true,
  "writtenFormNote": "Само соглашение о продаже — неформальное. Но право требовать вещь по оговорке есть, только если она письменная и составлена не позже передачи (Pandwet ст. 69 § 1).",
  "certifiedDateOrNotaryRequired": false,
  "certifiedDateNote": "Нотариус и «vaste datum» (достоверная дата) законом не требуются. Доказать дату перед управляющим банкротства помогает регистрация в Pandregister.",
  "titleRetentionRegistration": "recommended",
  "titleRetentionRegistrationNote": "Nationaal Pandregister (FOD Financiën): продавец «вправе» зарегистрировать оговорку (ст. 29 § 2) и обязан письменно сообщить об этом покупателю. Срок записи — 10 лет, можно продлить (ст. 35). После оплаты продавец удаляет запись (ст. 36 § 1). Обязательна только при включении вещи в недвижимость (ст. 71). Сбор (retributie) устанавливает король (ст. 28), сумма не проверена.",
  "repossessionThresholds": [],
  "suggestedContractThresholds": [
    {
      "daysLate": 15,
      "shareOfPriceBps": 1000,
      "minInstalmentsOverdue": 2,
      "note": "Срок договора до 3 лет: два полностью или частично неоплаченных взноса, просрочка не меньше 10 % общей цены с НДС и безрезультатно истёк срок 15 дней после ingebrekestelling с предупреждением о расторжении. Законного образца нет — договорное правило, взято по аналогии с соседними странами."
    },
    {
      "daysLate": 15,
      "shareOfPriceBps": 500,
      "minInstalmentsOverdue": 2,
      "note": "Срок договора больше 3 лет: то же, но не меньше 5 %."
    },
    {
      "daysLate": 15,
      "shareOfPriceBps": null,
      "minInstalmentsOverdue": 1,
      "note": "Просрочен последний взнос или весь остаток, и истёк срок 15 дней после ingebrekestelling."
    }
  ],
  "selfHelpRepossessionAllowed": false,
  "selfHelpNote": "Запрет самоуправства (eigenrichting) — общий принцип, текст нормы или решение Cassatie не прочитаны (не подтверждено). Правила о внесудебной реализации залога (ст. 47–56 Pandwet) касаются залогодержателя, а не продавца с оговоркой.",
  "enforcementAuthority": "gerechtsdeurwaarder / huissier de justice — по решению суда: kort geding или иск по существу в ondernemingsrechtbank / tribunal de l'entreprise; обеспечительная мера beslag tot terugvordering / saisie-revendication (Ger.W. ст. 1462, не подтверждено)",
  "settlementMandatory": true,
  "settlementNote": "Ст. 72 Pandwet: стоимость возвращённой вещи засчитывается в требование, излишек выплачивается покупателю. Порядок оценки законом не задан — его задаёт договор.",
  "earlyRepaymentRight": true,
  "earlyRepaymentNote": "Ст. 5.153 ГК: срок предполагается установленным в пользу должника, если не следует иное. Право и порядок начисления процентов записаны в договоре.",
  "registerShowsOwnerAndKeeper": false,
  "registerNote": "В репертуаре DIV записан один titularis — тот, кто подал заявление: собственник или gebruiker (лицо, которое пользуется не принадлежащей ему машиной). Если регистрировать хотят оба, заявителем может быть только собственник (KB 20.07.2001 ст. 10).",
  "registrationAuthority": "Directie Inschrijvingen Voertuigen (DIV), FOD Mobiliteit en Vervoer / SPF Mobilité et Transports",
  "registrationDeadlineDays": null,
  "registrationDeadlineNote": "Без регистрации на нового titularis машина не может ездить. Прежний titularis возвращает свой номерной знак (или переносит его на другую машину) в течение 15 дней (ст. 35). Изменение данных регистрации — 15 дней (ст. 15).",
  "liabilityInsuranceBy": "owner",
  "liabilityInsuranceNote": "WAM-wet 21.11.1989 ст. 2 § 1: обязанность застраховать лежит на собственнике. Если страховку заключил другой (покупатель), обязанность собственника приостановлена на срок этого договора. На практике полис оформляет покупатель.",
  "eInvoicingMandatory": {
    "system": "структурированный электронный счёт через сеть Peppol (стандарт EN 16931, Peppol BIS Billing 3.0)",
    "since": "2026-01-01",
    "pdfInvoiceValid": false,
    "note": "Между двумя бельгийскими плательщиками НДС отправка PDF по e-mail или через платформу «больше не достаточна» (einvoice.belgium.be). Общий льготный период без штрафов закончился 31.03.2026. Операции, освобождённые по ст. 44 WBTW (в том числе проценты за кредит), под обязанность не подпадают. Суммы штрафов не подтверждены."
  },
  "defaultInterestRule": "Закон от 02.08.2002 ст. 5: проценты начисляются автоматически со дня после даты платежа, без требования. Ставка — ставка ЕЦБ + 8 п.п. с округлением вверх до 0,5; 01.07–31.12.2026: 10,50 %. Ст. 6: 40 EUR фиксированно плюс разумные расходы на взыскание. Договор может установить свою ставку; исключить проценты нельзя (ст. 7). Проценты на проценты — только по письменному требованию или договору и не меньше чем за целый год (ст. 5.207 ГК).",
  "platformFlowUsable": "with-changes"
}
```

---

## 3. Правовая основа

### 3.1. Применимое право — подтверждено

- **Специального закона для B2B нет.** Закон от 09.07.1957 «tot regeling van de verkoop op afbetaling en van zijn financiering» отмечен в Justel: «OPGEHEVEN DOOR: Wet van 12-06-1991». Ст. 2, 1° этого закона и раньше исключала «de verkoop op afbetaling, aan handelaars, van lichamelijke roerende goederen die bestemd zijn voor beroepsdoeleinden». — https://www.ejustice.just.fgov.be/eli/wet/1957/07/09/1957070902/justel
- Потребительский кредит (Книга VII WER) — только для потребителей. По первоисточнику не читал, **не подтверждено**, но для сделки двух компаний это не нужно.
- **Оговорка о сохранении собственности** — ГК, книга III, раздел XVII «Zakelijke zekerheden op roerende goederen» (Pandwet, закон от 11.07.2013, в редакции закона от 25.12.2016, действует с 01.01.2018; консолидация на 02.04.2026) — https://www.ejustice.just.fgov.be/eli/wet/2013/07/11/2013A09377/justel :
  - ст. 69 § 1: проданные с оговоркой движимые вещи «kunnen worden teruggevorderd wanneer de koper in gebreke blijft de koopprijs te betalen», если оговорка письменная и составлена «uiterlijk op het ogenblik van de levering van het goed»; § 2: для потребителя согласие должно следовать из документа; § 3: право требовать вещь действует независимо от юридической природы договора;
  - ст. 70: к оговорке применяются правила о реальной суброгации, переработке и смешении (ст. 9, 18, 20, 23 ч. 1);
  - ст. 71: при включении вещи в недвижимость оговорка сохраняется «op voorwaarde van registratie in het pandregister»;
  - ст. 72 (Verrijkingsverbod): продавец засчитывает стоимость возвращённой вещи в своё требование; излишек выплачивает покупателю;
  - ст. 58 ч. 2: неоплаченный продавец с оговоркой имеет приоритет перед залогодержателями этой вещи.
- **Книга 5 ГК «Обязательства»** (закон от 28.04.2022, действует с 01.01.2023) — https://www.ejustice.just.fgov.be/eli/wet/2022/04/28/2022A32058/justel . Вероятно, это и есть «закон 2022 года» из задания. Он не о залогах, а об общем договорном праве. Отдельного закона 2022 года о движимом обеспечении я не нашёл.
- Купля-продажа — прежний ГК, ст. 1582 и сл. Текст не читал — **не подтверждено**.
- Императивные нормы для B2B:
  - ст. 69 § 1 (письменная форма не позже передачи — условие права требовать вещь);
  - ст. 72 (выплата излишка);
  - ст. 5.88 ГК: суд может уменьшить явно неразумную договорную неустойку (schadebeding) — подтверждено;
  - ст. 5.201 ГК: суд может дать отсрочку «despite any contrary agreement» — подтверждено;
  - ст. 5.207 ГК (проценты на проценты) — подтверждено;
  - закон от 02.08.2002 ст. 7 (нельзя исключить проценты за просрочку) — подтверждено;
  - ст. 5.52 ГК: явно несбалансированное условие, о котором нельзя было договориться, считается ненаписанным (для договоров присоединения) — подтверждено. Отдельные правила о несправедливых условиях между предприятиями (WER ст. VI.91/1 и сл., с 01.12.2020) — **не подтверждено**, текст не читал.

### 3.2. Форма и регистрация — подтверждено (Pandwet), практика не подтверждена

- Письменная оговорка не позже передачи (ст. 69 § 1). Подпись нотариуса, «vaste datum» не нужны. Квалифицированная электронная подпись допустима (eIDAS ст. 25 ч. 2) — общеевропейское правило.
- **Nationaal Pandregister** (ст. 26: «De registratie van een pandrecht en van een eigendomsvoorbehoud gebeurt in het Nationaal Pandregister»). Ведёт FOD Financiën.
  - ст. 29 § 2: продавец «gerechtigd» (вправе) зарегистрировать оговорку, внеся данные ст. 30 так, как они указаны в документе по ст. 69. Продавец отвечает за неверную запись и **письменно уведомляет покупателя** о регистрации. Согласие покупателя и срок регистрации не требуются;
  - ст. 30 § 2: в записи — продавец, покупатель, проданная вещь, неоплаченная цена, заявление продавца об ответственности;
  - ст. 35 (через ст. 26): запись действует 10 лет, её можно продлевать;
  - ст. 36 § 1: после оплаты продавец обязан удалить запись;
  - ст. 28: сбор за регистрацию, изменение и удаление устанавливает король. Сумму не проверил, с 01.01.2024 сборы индексируются (вторичный источник);
  - вход — по бельгийскому eID или иному средству аутентификации (ст. 27). Иностранной компании-продавцу нужен представитель с бельгийским eID — **не подтверждено**, проверить в руководстве пользователя реестра.
- **Банкротство покупателя.** Ст. XX.194 WER: «Het faillissement doet geen afbreuk aan het recht van terugvordering van de eigenaar…». Но «op straffe van verval» иск о возврате подаётся до сдачи первого протокола проверки требований. Управляющий вправе потребовать возмещения расходов на хранение и возврат и удерживать вещь до их оплаты. Решение о банкротстве назначает подачу требований в срок до 30 дней и сдачу протокола через 5–30 дней после этого (ст. XX.104). Конституционный суд, 15.05.2025, № 80/2025: срок не нарушает право собственности. — https://nl.const-court.be/80/2025.pdf (текст ст. XX.194 приведён в п. B.2.1; сам WER не открывал).
- Реорганизация (WCO, книга XX): судьба оговорки во время моратория — **не подтверждено**.
- Добросовестное приобретение машины третьим лицом у покупателя («bezit geldt als titel», прежний ст. 2279 ГК, ныне книга 3 ГК) — **не подтверждено**, текст не читал.

### 3.3. Просрочка и возврат — подтверждено (нормы), процедура — частично

- Законных порогов нет. Пороги задаёт договор.
- Санкциям за неисполнение (в том числе расторжению) предшествует ingebrekestelling (ст. 5.83, 5.231 ГК). Ст. 5.231: это одностороннее ясное требование исполнения, особой формы нет. Ст. 5.233: требование не нужно, в частности, если закон или договор предусматривают, что должник в просрочке по одному наступлению срока (5°).
- Расторжение: ст. 5.90 — при достаточно серьёзном неисполнении; ст. 5.91 — через суд; ст. 5.92 — по договорному условию о расторжении (ontbindend beding) «zonder voorafgaande tussenkomst van de rechter», письменным уведомлением с перечислением нарушений; ст. 5.93 — расторжение уведомлением «op eigen risico»; ст. 5.94 — неправильное уведомление недействительно; ст. 5.95 — расторжение действует с момента нарушения, к добросовестным третьим лицам — только на будущее.
- Право требовать вещь — ст. 69 Pandwet. Вывод (моё толкование): изъятие по оговорке на практике означает расторжение договора; в договоре оно совмещено с ontbindend beding.
- **Самовольное изъятие запрещено** — общий принцип (eigenrichting). Норму и практику Cassatie не читал — **не подтверждено**.
- Принудительный порядок: иск о выдаче вещи в ondernemingsrechtbank (суд по делам предприятий); срочно — kort geding у председателя (Ger.W. ст. 584); обеспечительно — beslag tot terugvordering (Ger.W. ст. 1462). Исполняет gerechtsdeurwaarder. **Не подтверждено** (Gerechtelijk Wetboek не открывал).
- Взыскание бесспорного денежного долга через судебного исполнителя без суда (Ger.W. ст. 1394/20 и сл.) — только деньги, не вещь; **не подтверждено**.

### 3.4. Расчёт при возврате — подтверждено (ст. 72), порядок — договорный

- Ст. 72 Pandwet — императивное правило: стоимость возвращённой вещи засчитывается, излишек выплачивается покупателю.
- Как оценивать стоимость, что ещё продавец вправе требовать (компенсация за пользование, потеря стоимости, расходы, проценты) — закон не говорит. Последствия расторжения — реституция (ст. 5.95, 5.115–5.124 ГК) плюс убытки. **Вывод:** договор описывает расчёт как сальдо: требование продавца минус стоимость машины по оценке эксперта.
- Законного права выкупить машину после изъятия нет. Договорное право выкупа включено в шаблон.

### 3.5. Досрочное погашение — подтверждено

- Ст. 5.153 ГК: срок предполагается установленным исключительно в пользу должника, если не следует иное. Покупатель может платить раньше. Как пересчитываются проценты — записано в договоре.
- Ст. 5.210 ГК: без согласия кредитора платёж нельзя отнести на капитал раньше процентов.

### 3.6. НДС (btw / TVA)

- Ставка 21 % — общеизвестно; WBTW ст. 37 не читал. **Не подтверждено** по первоисточнику.
- Поставка в момент передачи: Директива 2006/112 ст. 14(2)(b) — обязательна для всех стран ЕС. Бельгийская ст. 10 WBTW и правила о моменте (ст. 16, 17) — **не подтверждено** (Justel не публикует текст WBTW; Fisconet не открылся).
- Проценты: WBTW ст. 44 § 3, 5° (освобождение кредита) и практика ECJ C-281/91 — **не подтверждено** по тексту WBTW. Условие безопасно, если проценты согласованы отдельно, с годовой ставкой, и показаны отдельной строкой.
- Маржинальная схема (bijzondere regeling voor gebruikte goederen, WBTW ст. 58 § 4) — только для торговца подержанной техникой. **Не подтверждено**.
- Малые предприятия (vrijstellingsregeling kleine ondernemingen, оборот до 25 000 EUR, ст. 56bis) — подтверждено частично (порог назван на efactuur.belgium.be).
- Возврат НДС при расторжении: Директива ст. 90; WBTW ст. 77 § 1 — **не подтверждено**. На практике продавец выставляет кредит-ноту (creditnota).
- **E-invoicing — подтверждено (официальный портал):**
  - «Vanaf 1 januari 2026 moeten alle Belgische btw-plichtige ondernemingen» обмениваться структурированными электронными счетами, напрямую между программами двух компаний через Peppol. «Sending a PDF invoice by e-mail or via a platform will no longer be enough.» — https://einvoice.belgium.be/en/article/structured-electronic-invoices-between-companies-are-compulsory-2026 , https://efactuur.belgium.be/nl/article/voor-wie-wordt-e-facturatie-verplicht
  - Исключения: банкроты; лица, совершающие только освобождённые по ст. 44 операции; нерезиденты без постоянного учреждения; режим ст. 56 (паушальный). По операциям, освобождённым по ст. 44, нет обязанности ни отправлять, ни принимать. Предприятия малого режима обязаны как минимум уметь принимать.
  - Льготный период без штрафов — январь–март 2026, закончился (новость на портале, найдена поиском; страницу не открывал — **не подтверждено** по тексту). Штрафы (по вторичным источникам 1 500 / 3 000 / 5 000 EUR) — **не подтверждено**.
  - Законное основание (закон от 06.02.2024, ст. 53 WBTW, KB nr. 1) — **не подтверждено** (Justel показывает только, что ст. 53 изменена законом от 10.02.2026).
  - **Ответ на вопрос задания: PDF-счёт, подготовленный платформой, в Бельгии с 01.01.2026 не является законным счётом между двумя бельгийскими плательщиками НДС.** Законный счёт — структурированный XML через Peppol. PDF можно приложить только как наглядную копию.
  - Платформа может готовить счёт от имени продавца (выставление третьим лицом — Директива ст. 220; бельгийская норма не прочитана — **не подтверждено**), но передавать его нужно через Peppol access point (поставщик доступа к сети) продавца или платформы. Нужен Peppol-идентификатор покупателя (обычно номер предприятия).

### 3.7. Регистрация транспортного средства — подтверждено

- KB от 20.07.2001 «betreffende de inschrijving van voertuigen» — https://www.ejustice.just.fgov.be/eli/besluit/2001/07/20/2001014153/justel
  - ст. 1, 24°: «gebruiker» — лицо, которое использует машину, «waarvan hij geen eigenaar is», для личных или деловых целей, платно или бесплатно;
  - ст. 3 § 1: лица, находящиеся в Бельгии (в том числе юридические лица из KBO), регистрируют машины, которые хотят пустить в движение;
  - **ст. 10:** заявление подаёт «de eigenaar of gebruiker». Если оба хотят зарегистрировать машину, заявителем может быть только собственник. → Покупатель регистрирует машину на себя как gebruiker, продавец письменно отказывается от своей регистрации;
  - ст. 9: в репертуаре — название, форма, адрес и номер предприятия заявителя. Поле «собственник» не предусмотрено;
  - ст. 15: изменение данных — новая регистрация в течение 15 дней;
  - ст. 35: когда titularis прекращает пользоваться машиной, он в течение 15 дней возвращает номерной знак в DIV (или переносит его на другую машину, если это разрешено).
- Номерной знак личный. Продавец снимает свой знак при передаче. Покупатель регистрирует машину со своим знаком до первой поездки.
- После полной оплаты регистрационных действий нет: titularis тот же. Продавец удаляет запись из Pandregister (ст. 36 Pandwet).
- Документы при перерегистрации подержанного грузовика (свидетельство о регистрации, сертификат соответствия — gelijkvormigheidsattest, техосмотр до перерегистрации), подача через страховщика (WebDIV) — **не подтверждено** (сайт mobilit.belgium.be закрыт капчей).
- Налог на ТС (verkeersbelasting) — региональный, платит titularis — **не подтверждено**.

### 3.8. Страхование — подтверждено

- WAM-wet от 21.11.1989 ст. 2 § 1 — https://www.ejustice.just.fgov.be/eli/wet/1989/11/21/1989011371/justel : машина допускается к движению только при страховании гражданской ответственности. «De verplichting tot het sluiten van de verzekering rust op de eigenaar van het motorrijtuig. Indien een andere persoon de verzekering heeft aangegaan, is de verplichting van de eigenaar geschorst…». → Продавец остаётся собственником, поэтому договор обязывает покупателя заключить WAM-полис и подтвердить это до передачи. Если полиса нет, обязанность возвращается к продавцу.
- Каско в пользу продавца (условие о выплате собственнику, verliesbetalingsclausule / clause de délégation) — рыночная практика, закон о страховании от 04.04.2014 не читал — **не подтверждено**.

### 3.9. Транспортная лицензия — подтверждено частично

- KB от 22.05.2014 «betreffende het goederenvervoer over de weg» (консолидация до 11.06.2025) — https://www.ejustice.just.fgov.be/eli/besluit/2014/05/22/2014014302/justel
  - ст. 20: национальная и общинная (communautaire) лицензии выдаются на одно предприятие, не передаются;
  - ст. 21: лицензия недействительна, если заверенная копия используется на машине, номер которой не внесён в eRegister транспортных предприятий (4°). Если машина арендована или в финансовом лизинге — договор или его заверенная копия должна быть в машине (6°). Предприятие сообщает номерной знак при каждом вводе машины в работу, до начала перевозок, и каждое изменение или удаление номера;
  - статьи существуют в региональных версиях (19_VLAAMS_GEWEST, 21_WAALS_GEWEST): **выдача лицензий регионализирована** — Фландрия, Валлония, Брюссель. Орган зависит от места нахождения покупателя.
- Покупка в рассрочку с регистрацией машины на покупателя — не аренда. Обязанность возить договор в машине формально не следует из ст. 21, 6°. Консервативно: копия договора в машине. **Не подтверждено**, как региональный орган квалифицирует такую машину.
- Регламент (ЕС) 1071/2009 ст. 5(1)(e): машины в распоряжении — в собственности или, например, по договору рассрочки (hire-purchase), аренды или лизинга. Подтверждено в немецком исследовании; бельгийскую редакцию не открывал.

### 3.10. Проценты за просрочку — подтверждено

- Закон от 02.08.2002 «betreffende de bestrijding van de betalingsachterstand bij handelstransacties» — https://www.ejustice.just.fgov.be/eli/wet/2002/08/02/2002009716/justel
  - ст. 4 § 3: стороны могут договориться о платеже частями; при просрочке взноса проценты и компенсация начисляются только на просроченные суммы;
  - ст. 5: проценты — «van rechtswege en zonder ingebrekestelling» со дня после даты платежа; ставка — референтная ставка ЕЦБ плюс 8 п.п. с округлением вверх до следующей половины процента; публикует министр финансов;
  - ст. 6: 40 EUR фиксированно плюс разумное возмещение иных расходов на взыскание;
  - ст. 7: суд может пересмотреть условия, явно несправедливые к кредитору; условие, исключающее проценты, — явно несправедливое.
- Ставка 01.07–31.12.2026 — 10,50 % (Your Europe, таблица Еврокомиссии) — https://europa.eu/youreurope/business/finance-funding/making-receiving-payments/late-payment/index_nl.htm . Публикацию FOD Financiën в Staatsblad не открывал.
- Ст. 5.240 ГК: проценты за просрочку — по законной ставке, если закон или договор не предусматривают иное. Договор может установить свою ставку (подтверждено). Чрезмерную ставку суд может уменьшить (ст. 5.88).

### 3.11. Удалённая блокировка — не подтверждено

- Специального бельгийского правила или решения по B2B я не нашёл. Применим общий запрет самоуправства (не подтверждено) и GDPR. **Вывод:** блокировку нельзя использовать для взыскания и возврата. Пункт 8.5 шаблона — такой же консервативный, как в финском.

### 3.12. Валюта и оформление — практика

- Евро. NL: `12.345,67 EUR` / `€ 12.345,67`; FR: `12 345,67 EUR` (пробел) или `12.345,67 EUR`. Даты: `25/11/2026` или `25.11.2026`.
- Номер предприятия (ondernemingsnummer / numéro d'entreprise) в KBO / BCE: `0123.456.789`. НДС: `BE 0123.456.789`. В документах компании: «RPR Gent, afdeling Brugge» / «RPM Liège, division Namur» — суд по месту нахождения (WVV ст. 2:20, **не подтверждено**).
- Формы: BV / SRL, NV / SA, CommV / SComm, VOF / SNC, eenmanszaak / entreprise individuelle.

### 3.13. Давность и хранение — не подтверждено (тексты не открывал)

- Общий срок по договорным требованиям — 10 лет (прежний ГК ст. 2262bis). Периодические платежи (проценты и всё, что платится ежегодно или чаще) — 5 лет (ст. 2277). Применяется ли 5 лет к взносам цены — спорно.
- Ст. 5.60 ГК: иск о недействительности — 5 лет с момента, когда стало известно, но не позже 20 лет (подтверждено).
- Хранение счетов — 10 лет (WBTW ст. 60, изменена законом от 18.12.2025); бухгалтерские документы — 10 лет (WER ст. III.86) — **не подтверждено**.
- Запись в Pandregister — 10 лет с продлением (ст. 35) — подтверждено. Для договора на 120 месяцев запись нужно продлить до истечения срока.

---

## 4. Отличия от финской схемы по шагам

**Шаг 1. Объявление, оферта, условия.**
- Язык договора: NL для фламандских сторон, FR для валлонских, любой из двух для брюссельских. Если стороны из разных регионов — двуязычный вариант.
- Режимы НДС: обычный 21 %; маржинальная схема (только торговец); малое предприятие (до 25 000 EUR). Финского «AVL 61 §» нет.
- Проценты — отдельной строкой с годовой ставкой. Иначе они облагаются 21 %.
- Пороги — договорные, не законные. Калькулятор показывает договорные пороги (10 % / 5 % и два взноса) и срок 15 дней после ingebrekestelling.
- Собрать: номер предприятия и Peppol-ID покупателя, номер лицензии и регион, который её выдал.

**Шаг 2. Договор.**
- Подписать до передачи (ст. 69 Pandwet). Квалифицированная электронная подпись допустима.
- Сразу после подписания предложить продавцу зарегистрировать оговорку в Pandregister. Продукт готовит данные ст. 30 § 2 и письменное уведомление покупателя (ст. 29 § 2 — уведомление включено в договор, п. 5.2).
- Нельзя обещать, что регистрация «гарантирует» возврат или что без неё оговорка не действует.

**Шаг 3. Первый счёт.**
- **Только Peppol.** Платформа формирует UBL-счёт (EN 16931) от имени продавца и отправляет через access point. PDF — только копия для просмотра. Если продавец или платформа не подключены к Peppol, бельгийскую сделку запускать нельзя.
- Счёт на всю поставку: нетто, 21 %, итог; к оплате до передачи — взнос плюс весь НДС. Если предоплата получена до передачи — НДС с неё возникает при получении (правило Директивы; бельгийская норма — открытый вопрос).

**Шаг 4. Передача и регистрация.**
- Нет «продавец — собственник, покупатель — держатель» в реестре. Экран: «машина зарегистрирована в DIV на покупателя (gebruiker); собственность у продавца по договору; оговорка зарегистрирована в Pandregister № […]».
- Продавец снимает свой номерной знак и в течение 15 дней возвращает его в DIV или переносит на другую машину.
- Покупатель: WAM-полис, регистрация со своим знаком, внесение номера в eRegister транспортных предприятий до первой перевозки.

**Шаг 5. Ежемесячные взносы, напоминания, пороги.**
- Ежемесячный документ — не счёт с НДС, а требование платежа (betalingsverzoek / demande de paiement) со ссылкой на номер первого счёта. Проценты освобождены по ст. 44 — Peppol-счёт на них не обязателен, но если продавец его выставляет, — с пометкой об освобождении (уточнить у бухгалтера).
- Проценты за просрочку начисляются автоматически со следующего дня (10,50 % во втором полугодии 2026, пересчёт 1 января и 1 июля) плюс 40 EUR.
- При достижении порога уведомление: «можно направить ingebrekestelling со сроком 15 дней и предупреждением о расторжении», а не «можно забрать машину». После срока — письменное расторжение (ст. 5.92) и требование вернуть машину. Платформа готовит оба текста.
- Нельзя предлагать блокировку двигателя или изъятие без согласия покупателя. Бельгийского аналога финского «исполнительного органа, который проводит расчёт», нет.
- При банкротстве покупателя: сразу предупредить продавца о сроке подачи иска о возврате по ст. XX.194 WER (до первого протокола проверки) — дата есть в публикации о банкротстве в Staatsblad и в реестре RegSol.

**Шаг 6. Завершение.**
- Полная оплата: собственность переходит автоматически. Продавец удаляет запись из Pandregister (обязанность по ст. 36). Регистрация в DIV не меняется. В продукте — отметка «запись в Pandregister удалена».
- Возврат: продавец отмечает окончание продажи; требования и напоминания прекращаются. Расчёт по ст. 72 (излишек — покупателю). НДС: кредит-нота продавца через Peppol, а не встречный счёт покупателя, как в Финляндии. Порядок подтверждает бухгалтер. Финскую формулу «V × (1 + t)» для Бельгии не применять.

---

## 5. Шаблон договора (нидерландский)

<!--
RAHTIS · Model: koop op afbetaling van een bedrijfsvoertuig met eigendomsvoorbehoud tussen ondernemingen (België)
Versie 0.1 · 25.11.2026 · ONTWERP – vóór gebruik na te kijken door een Belgische advocaat en accountant.
Grondslag: Burgerlijk Wetboek, Boek III, Titel XVII (Wet van 11 juli 2013), art. 26, 28, 29, 30, 35, 36, 58, 69–72;
Burgerlijk Wetboek Boek 5 (Wet van 28 april 2022), art. 5.52, 5.83, 5.88, 5.90–5.95, 5.153, 5.207–5.210, 5.231–5.233, 5.240;
oud Burgerlijk Wetboek art. 1582 e.v.; Wetboek van economisch recht art. XX.194;
Wet van 2 augustus 2002 betreffende de bestrijding van de betalingsachterstand bij handelstransacties, art. 4–7;
Btw-Wetboek (art. 44, 53, 58, 56bis – nummering na te kijken); KB 20 juli 2001 betreffende de inschrijving van voertuigen, art. 10, 15, 35;
Wet van 21 november 1989 (WAM-wet), art. 2; KB 22 mei 2014 betreffende het goederenvervoer over de weg, art. 20, 21;
Verordening (EU) 2016/679.

Aanwijzingen voor het platform (geen deel van de overeenkomst):
- [ ] = in te vullen vanuit het RAHTIS-formulier; van de varianten blijft alleen de gekozen staan.
- Datumplaatshouder [pp.kk.vvvv] = DD/MM/JJJJ. Bedragen in de vorm 12.345,67 EUR.
- Ondertekening vóór de levering (art. 69 Pandwet); het tijdstip van de levering wordt in het leveringsprotocol vermeld.
- Facturen en creditnota's worden uitsluitend via Peppol uitgereikt; de PDF is enkel een leesbare kopie.
- Maandelijkse betalingsverzoeken vermelden geen btw.
- De drempels in punt 9.1 zijn contractueel; bij een looptijd van meer dan drie jaar 5 % in plaats van 10 %.
-->

# KOOPOVEREENKOMST OP AFBETALING MET EIGENDOMSVOORBEHOUD

> ## DE EIGENDOM VAN HET VERKOCHTE VOERTUIG GAAT PAS OVER OP DE KOPER NA VOLLEDIGE BETALING VAN DE KOOPPRIJS.

Overeenkomst nr. [ ] · Datum [pp.kk.vvvv]

## 1. Partijen

**Verkoper:** [naam], [rechtsvorm], met zetel te [ ], ondernemingsnummer [ ], RPR [ ], btw-nummer BE [ ], btw-plichtig [ja/nee], Peppol-identificatie [ ], vertegenwoordigd door [ ], telefoon [ ], e-mail [ ]

**Koper:** [naam], [rechtsvorm], met zetel te [ ], ondernemingsnummer [ ], RPR [ ], btw-nummer BE [ ], btw-plichtig [ja/nee], Peppol-identificatie [ ], [communautaire / nationale] vergunning voor goederenvervoer over de weg nr. [ ], afgegeven door [ ], vertegenwoordigd door [ ], telefoon [ ], e-mail [ ]

De verkoper verleent het betalingsuitstel zelf; geen derde neemt deel aan de financiering.

De koper verklaart dat hij deze overeenkomst sluit als onderneming, voor doeleinden die binnen zijn beroeps- of bedrijfsactiviteit vallen, en niet als consument.

## 2. Voorwerp van de koop

| | |
|---|---|
| Voertuig | [merk, type] |
| Inschrijvingsnummer (kentekenplaat) van de verkoper | [ ] |
| Chassisnummer (VIN) | [ ] |
| Datum eerste inschrijving | [ ] |
| Kilometerstand bij het sluiten van de overeenkomst | [ ] km |
| Toebehoren | [lijst, elk met prijs in punt 4.1 / geen toebehoren] |
| Rechten van derden | [geen / gegevens] |

2.1 De verkoper verklaart dat hij eigenaar is van het voertuig en de toebehoren, dat daarop geen eigendomsvoorbehoud, pandrecht, leasing- of huurrecht of ander recht van een derde rust dat hierboven niet vermeld is, en dat hij gerechtigd is het voertuig onder de voorwaarden van deze overeenkomst te verkopen. De verkoper legt de koper vóór de ondertekening het inschrijvingsbewijs en het gelijkvormigheidsattest voor, alsook een uittreksel uit het Nationaal Pandregister waaruit blijkt dat op zijn naam geen pand op het voertuig is geregistreerd.

2.2 Het voertuig is gebruikt en wordt verkocht in de staat beschreven in het leveringsprotocol (bijlage 2). De koper meldt een gebrek schriftelijk aan de verkoper binnen een redelijke termijn nadat hij het heeft ontdekt of had moeten ontdekken.

## 3. Levering

3.1 Wijze van levering: [afhaling bij de verkoper / levering door de verkoper op het adres [ ]]. Leveringsdatum: [pp.kk.vvvv].

3.2 Het voertuig wordt pas geleverd wanneer
1. deze overeenkomst door beide partijen is ondertekend;
2. het vóór de levering verschuldigde bedrag (punt 4.2) op de rekening van de verkoper is ontvangen;
3. de koper het bewijs heeft voorgelegd van de verzekering burgerrechtelijke aansprakelijkheid motorrijtuigen bedoeld in punt 7.1, die ingaat op de leveringsdatum, en het bewijs bedoeld in punt 7.2; en
4. de inschrijving van het voertuig op naam van de koper als gebruiker bij de Directie Inschrijvingen Voertuigen (DIV) overeenkomstig punt 5.3 is verkregen of voor de leveringsdatum vaststaat.

3.3 Bij de levering onderzoeken de partijen samen het voertuig en ondertekenen zij het leveringsprotocol (bijlage 2), waarin datum en uur van de levering worden vermeld. Het risico gaat bij de levering over op de koper.

## 4. Prijs en betaling

### 4.1 Prijs

| | EUR |
|---|---|
| Prijs van het voertuig (exclusief btw) | [P] |
| Toebehoren, afzonderlijk vermeld en geprijsd (exclusief btw) | [L] |
| Btw 21 % op [P + L] | [V] |
| **Contante prijs (inclusief btw)** | [P + L + V] |
| Voorschot, betaalbaar vóór de levering (omvat de volledige btw van de koop) | [K + V] |
| Saldo van de koopprijs (zonder btw) | [P + L − K] |
| Kredietkosten: afzonderlijk te betalen interest (punt 4.4) | [bedrag EUR] / geen interest |
| **Totale afbetalingsprijs** (voorschot en termijnen 1–[N] samen; zonder de afzonderlijk te betalen interest) | [P + L + V] |

In deze overeenkomst zijn de contante prijs en de totale afbetalingsprijs bedragen inclusief btw. Omdat de interest afzonderlijk wordt betaald, zijn beide bedragen gelijk.

### 4.2 Factuur en btw

De verkoper reikt voor de levering van het voertuig één factuur uit voor de volledige koopprijs, met afzonderlijke vermelding van de btw. Het voorschot, dat de volledige btw van de koop omvat, is vóór de levering betaalbaar. De levering wordt verricht op het ogenblik dat het voertuig ter beschikking van de koper wordt gesteld; de btw wordt opeisbaar overeenkomstig het Btw-Wetboek, voor een vóór de levering ontvangen voorschot op het ogenblik van de ontvangst ervan.

De facturen en creditnota's worden uitgereikt als gestructureerde elektronische factuur via het Peppol-netwerk, overeenkomstig de verplichting die sinds 1 januari 2026 tussen Belgische btw-plichtigen geldt. De koper zorgt ervoor dat hij via de in punt 1 vermelde Peppol-identificatie kan ontvangen. Een PDF-weergave is slechts een kopie en geen factuur.

*[Variant B, enkel wederverkoper]* De verkoper is een belastingplichtige wederverkoper en past op deze levering de bijzondere regeling voor gebruikte goederen toe. De btw wordt op de factuur niet afzonderlijk vermeld; de factuur bevat de vermelding „Bijzondere regeling – gebruikte goederen”. De koper kan de in de prijs begrepen btw niet in aftrek brengen.

*[Variant C]* De verkoper valt onder de vrijstellingsregeling voor kleine ondernemingen; de levering is vrijgesteld van btw en de prijs bevat geen btw. De factuur bevat de vermelding „Bijzondere vrijstellingsregeling kleine ondernemingen”.

*[Variant D]* De verkoper is niet btw-plichtig, en de koopprijs bevat geen btw.

*In de varianten B–D vervalt de btw-regel in punt 4.1.*

### 4.3 Termijnen

Looptijd [N] maanden. Aantal termijnen [N].
Termijnen 1–[N−1]: elk [ ] euro, betaalbaar op de [ ]e van elke maand, voor het eerst op [pp.kk.vvvv].
Laatste termijn [N]: [ ] euro, betaalbaar op [pp.kk.vvvv].
De termijnen bevatten geen btw, omdat de volledige btw van de koop werd aangerekend op factuur nr. [ ]. De betalingsverzoeken voor de afzonderlijke termijnen zijn geen facturen en vermelden geen btw.
Afbetalingsplan: bijlage 1.

De betaling in termijnen is uitdrukkelijk overeengekomen (artikel 4, § 3, van de wet van 2 augustus 2002).

### 4.4 Interest

*[Variant A]* Op het saldo van de koopprijs wordt geen interest aangerekend.

*[Variant B]* De partijen komen, afzonderlijk van de levering van het voertuig, een kredietverlening door de verkoper overeen: op het saldo van de koopprijs is vanaf de leveringsdatum een vaste interest van [r] procent per jaar verschuldigd. De interest wordt berekend op het telkens openstaande saldo volgens het werkelijke aantal dagen (werkelijke dagen / 365) en wordt bij elke termijn afzonderlijk aangerekend en betaald. Bij betaling volgens het afbetalingsplan bedraagt de interest in totaal [ ] euro (bijlage 1). De kredietverlening is vrijgesteld van btw (artikel 44, § 3, 5°, van het Btw-Wetboek).

De koper is geen andere interest, kosten of vergoedingen verschuldigd dan die in deze overeenkomst vermeld.

### 4.5 Verwijlinterest

De vervaldagen zijn kalenderdata. Bij niet-betaling op de vervaldag is de koper van rechtswege en zonder ingebrekestelling verwijlinterest verschuldigd vanaf de dag na de vervaldag tegen de rentevoet bepaald in artikel 5 van de wet van 2 augustus 2002 betreffende de bestrijding van de betalingsachterstand bij handelstransacties. Is de interest bedoeld in punt 4.4 hoger, dan blijft die tijdens de achterstand verschuldigd. Vervallen interest brengt slechts interest op onder de voorwaarden van artikel 5.207 van het Burgerlijk Wetboek.

### 4.6 Vervroegde betaling

De termijn is in het voordeel van de koper bepaald (artikel 5.153 van het Burgerlijk Wetboek). De koper mag het saldo te allen tijde geheel of gedeeltelijk vervroegd betalen. De interest bedoeld in punt 4.4 is enkel verschuldigd tot de dag van ontvangst van de betaling. Er is geen wederbeleggingsvergoeding verschuldigd. Een gedeeltelijke vervroegde betaling wordt aangerekend op de laatst vervallende termijnen, tenzij de koper anders bepaalt.

### 4.7 Andere kosten

Bij laattijdige betaling is de koper de forfaitaire vergoeding van 40 euro bedoeld in artikel 6 van de wet van 2 augustus 2002 verschuldigd, onverminderd een redelijke schadeloosstelling voor hogere invorderingskosten. De koper draagt ook de noodzakelijke kosten van terugname, vervoer, expertise en verkoop van het voertuig in het geval van punt 9. De kosten van de inschrijving bij de DIV en van de kentekenplaat van de koper zijn ten laste van de koper. Er worden geen andere kosten aangerekend.

### 4.8 Toerekening van betalingen

Betalingen van de koper worden uitsluitend aangerekend op schulden uit deze overeenkomst: eerst op vervallen kosten, dan op vervallen interest en vervolgens op de termijnen, te beginnen met de oudste (artikelen 5.208 tot 5.210 van het Burgerlijk Wetboek).

## 5. Eigendomsvoorbehoud, inschrijving en gebruik

5.1 De verkoper behoudt zich de eigendom van het voertuig en de toebehoren voor tot de volledige betaling van de totale afbetalingsprijs en van de interest bedoeld in punt 4.4 (artikel 69 van Boek III, Titel XVII, van het Burgerlijk Wetboek). De eigendomsoverdracht is niet afhankelijk van de betaling van andere schulden dan die uit deze overeenkomst. Dit beding is schriftelijk opgesteld vóór de levering van het voertuig.

5.2 De verkoper is gerechtigd het eigendomsvoorbehoud te laten registreren in het Nationaal Pandregister (artikel 29, § 2, van Boek III, Titel XVII, van het Burgerlijk Wetboek). Deze overeenkomst geldt als schriftelijke kennisgeving van die registratie aan de koper; de verkoper bezorgt de koper bovendien het registratienummer. De verkoper hernieuwt de registratie vóór het verstrijken van tien jaar indien de overeenkomst langer loopt, en laat ze verwijderen binnen [vijftien] dagen na volledige betaling (artikel 36, § 1).

5.3 Het voertuig wordt bij de DIV ingeschreven op naam van de koper als gebruiker, met een kentekenplaat van de koper (artikel 10 van het koninklijk besluit van 20 juli 2001 betreffende de inschrijving van voertuigen). De verkoper stemt daarmee in en verzoekt zelf niet om inschrijving op zijn naam. De verkoper neemt zijn kentekenplaat van het voertuig af en handelt daarmee overeenkomstig artikel 35 van dat besluit. De inschrijving op naam van de koper bewijst geen eigendom. De verkeersbelasting is ten laste van de koper.

5.4 Vóór hij het voertuig voor vervoer van goederen tegen vergoeding gebruikt, laat de koper het inschrijvingsnummer opnemen in het eRegister van wegvervoersondernemingen en beschikt hij over een voor eensluidend gewaarmerkt afschrift van zijn vergunning voor dat voertuig (artikelen 20 en 21 van het koninklijk besluit van 22 mei 2014 betreffende het goederenvervoer over de weg). Een kopie van deze overeenkomst bevindt zich aan boord van het voertuig. Het voertuig staat uitsluitend ter beschikking van de koper.

5.5 Met de ontvangst van de laatste verschuldigde betaling op de rekening van de verkoper gaat de eigendom zonder verdere verklaring over op de koper. De verkoper bevestigt de eigendomsoverdracht schriftelijk binnen zeven dagen.

5.6 Zolang de eigendom niet is overgegaan, mag de koper zonder voorafgaande schriftelijke toestemming van de verkoper niet
1. het voertuig verkopen, ruilen, schenken of er op een andere wijze over beschikken;
2. het voertuig in pand geven of het in een pandovereenkomst opnemen;
3. het voertuig verhuren, uitlenen of op een andere wijze aan een derde in bezit of gebruik geven;
4. het voertuig in een andere staat laten inschrijven of de inschrijving in België laten schrappen;
5. wijzigingen aan het voertuig aanbrengen die een nieuwe technische keuring of goedkeuring vereisen;
6. het voertuig of zijn toebehoren met andere goederen verbinden, of toebehoren verwijderen om ze over te dragen.

Het besturen van het voertuig in het eigen vervoer van de koper door zijn werknemers of door uitzendkrachten is geen terbeschikkingstelling in de zin van nummer 3.

5.7 De koper mag het voertuig gebruiken in zijn eigen vervoer in het contractgebied: [de staten van de EER en Zwitserland / ander]. Gebruik buiten het contractgebied vereist de voorafgaande schriftelijke toestemming van de verkoper.

5.8 Bij beslag of een andere maatregel van een derde op het voertuig wijst de koper op de eigendom van de verkoper en verwittigt hij de verkoper onmiddellijk schriftelijk, met afschrift van de stukken. Hetzelfde geldt bij een verzoek tot faillissement of tot gerechtelijke reorganisatie van de koper.

## 6. Onderhoud en keuring

6.1 Het periodieke onderhoud is niet in de koopprijs begrepen. *[Optioneel:]* De partijen sluiten een afzonderlijke onderhoudsovereenkomst (bijlage 4), volgens welke de verkoper het voertuig tweemaal per jaar onderhoudt. Het onderhoud omvat de vervanging van motor- en versnellingsbakolie en filters en het uitlezen van foutcodes. De prijs bedraagt [ ] euro exclusief btw per beurt en wordt na het onderhoud met btw gefactureerd.

6.2 De koper draagt alle andere kosten van gebruik en onderhoud van het voertuig, zoals herstellingen, banden, ruiten, remmen, brandstof, AdBlue, tol en reiniging.

6.3 De koper houdt het voertuig in goede staat, gebruikt het overeenkomstig zijn bestemming en meldt de verkoper onverwijld schade en gebreken die de waarde van het voertuig aanzienlijk kunnen verminderen.

6.4 De koper laat de wettelijk verplichte periodieke technische keuring tijdig uitvoeren en bezorgt de verkoper het keuringsbewijs via de dienst RAHTIS of op een andere schriftelijke wijze.

6.5 **Inspectierecht van de verkoper:** de verkoper mag het voertuig om de [twee / drie] maanden na afspraak op de bedrijfszetel van de koper inspecteren. Van de inspectie wordt een verslag opgemaakt.

## 7. Verzekeringen

7.1 Het voertuig moet gedurende de volledige looptijd verzekerd zijn overeenkomstig de wet van 21 november 1989 betreffende de verplichte aansprakelijkheidsverzekering inzake motorrijtuigen. De koper sluit en betaalt deze verzekering. Zolang zij loopt, is de verplichting van de verkoper als eigenaar geschorst (artikel 2, § 1, van die wet). De koper meldt de verkoper onmiddellijk elke schorsing, opzegging of beëindiging.

7.2 De koper sluit op zijn kosten een omniumverzekering die ten minste [aanrijdings-, brand-, diefstal- en vandalismeschade] dekt, met een vrijstelling van ten hoogste [ ] euro, en houdt ze in stand tot de eigendomsoverdracht. De verkoper wordt in de polis als eigenaar en begunstigde van de vergoedingen voor het voertuig vermeld. De koper bezorgt de verkoper vóór de levering een schriftelijke bevestiging van de verzekeraar dat de vergoedingen aan de verkoper worden betaald en dat de verzekeraar de verkoper inlicht over niet-betaling van de premie en beëindiging van de overeenkomst.

7.3 Verlies, tenietgaan of beschadiging van het voertuig doet de betalingsverplichting van de koper niet vervallen. Een aan de verkoper betaalde verzekeringsvergoeding wordt als vervroegde betaling volgens punt 4.6 aangerekend op de schulden uit deze overeenkomst en enkel daarvoor gebruikt. Het overschot wordt onverwijld aan de koper betaald.

## 8. Plaatsbepaling

8.1 Tijdens de looptijd bevindt zich in het voertuig een door de verkoper ingebouwd of goedgekeurd plaatsbepalingstoestel. De koper mag het toestel niet verwijderen of de werking ervan verhinderen.

8.2 De verkoper ziet enkel de kilometerstand en of het voertuig zich in het contractgebied (punt 5.7) bevindt. De precieze locatie wordt de verkoper enkel getoond wanneer
1. klacht werd ingediend wegens diefstal of verduistering van het voertuig;
2. het voertuig zich zonder toestemming van de verkoper meer dan [24] uur buiten het contractgebied heeft bevonden; of
3. de voorwaarden van punt 9.1 vervuld zijn of de overeenkomst ontbonden is.

8.3 De verkoper is verwerkingsverantwoordelijke voor de plaatsbepalingsgegevens. De gegevens worden verwerkt ter bescherming van de eigendom van de verkoper, op grond van zijn gerechtvaardigd belang (artikel 6, lid 1, f), van Verordening (EU) 2016/679). De verkoper gebruikt de gegevens niet om de arbeidstijd, de rijstijl of andere prestaties of gedragingen van de bestuurders te controleren. Elke raadpleging van de precieze locatie wordt met haar reden vastgelegd en binnen [3] dagen aan de koper meegedeeld, tenzij de mededeling het onderzoek naar een misdrijf in gevaar zou brengen. Precieze locatiegegevens worden na [30] dagen gewist of, als zij op grond van punt 8.2 werden geraadpleegd, zodra de zaak is afgehandeld.

8.4 De verkoper stelt voor de bestuurders de informatie bedoeld in artikel 14 van Verordening (EU) 2016/679 op; de koper bezorgt ze aan zijn bestuurders vóór de levering. De koper is als werkgever verantwoordelijk voor de naleving van de regels inzake de bescherming van de persoonlijke levenssfeer van werknemers en voor de eventueel vereiste informatie en raadpleging van de werknemersvertegenwoordiging.

8.5 *[Optioneel]* In het voertuig kan een startonderbreker op afstand worden ingebouwd. Hij mag enkel bij een geparkeerd voertuig worden geactiveerd, en enkel wanneer (a) de politie daarom verzoekt of ermee instemt na een klacht wegens diefstal van het voertuig, of (b) de koper er op dat ogenblik schriftelijk mee instemt. De startonderbreker wordt niet gebruikt om betalingen af te dwingen of om het voertuig terug te nemen; de terugname gebeurt uitsluitend volgens punt 9.

## 9. Wanprestatie, ontbinding en terugname

9.1 Wegens betalingsachterstand kan de verkoper slechts volgens punt 9.2 handelen wanneer
1. de koper ten minste twee termijnen geheel of gedeeltelijk niet heeft betaald en het achterstallige bedrag ten minste [10 / 5] procent van de totale afbetalingsprijs bedraagt, of de koper de laatste termijn of het volledige saldo niet heeft betaald; en
2. de verkoper de koper per aangetekende zending of per e-mail met ontvangstbevestiging in gebreke heeft gesteld, hem een termijn van ten minste vijftien dagen heeft gegeven om het achterstallige bedrag te betalen en heeft meegedeeld dat hij na het verstrijken van die termijn de overeenkomst zal ontbinden of het volledige saldo opeisbaar zal stellen, en die termijn verstreken is zonder volledige betaling.

[10 / 5] procent van de totale afbetalingsprijs van deze overeenkomst bedraagt [ ] euro.

9.2 Zijn de voorwaarden van punt 9.1 vervuld, dan kan de verkoper, naar zijn keuze en door schriftelijke kennisgeving,
1. het volledige openstaande saldo onmiddellijk opeisbaar stellen; voor de periode na de opeisbaarstelling is geen interest volgens punt 4.4 verschuldigd, maar enkel verwijlinterest volgens punt 4.5; of
2. de overeenkomst zonder voorafgaande tussenkomst van de rechter ontbinden (artikel 5.92 van het Burgerlijk Wetboek), met vermelding van de tekortkomingen, en het voertuig terugvorderen (artikel 69 van Boek III, Titel XVII, van het Burgerlijk Wetboek).

9.3 De verkoper kan de overeenkomst op dezelfde wijze ontbinden wanneer de koper een van de volgende verplichtingen ernstig schendt en de schending niet herstelt binnen [vijftien] dagen na een schriftelijke ingebrekestelling, tenzij de schending naar haar aard niet kan worden hersteld:
1. de verboden van punt 5.6;
2. de verplichtingen inzake inschrijving en vergunning van de punten 5.3 en 5.4;
3. de verplichting de verzekeringen van de punten 7.1 en 7.2 in stand te houden, ongeacht de reden waarom de dekking eindigt of het voertuig niet meer dekt;
4. de periodieke technische keuring (punt 6.4);
5. het verbod het plaatsbepalingstoestel te verwijderen of de werking ervan te verhinderen (punt 8.1);
6. de meldingsplicht van punt 5.8.

9.4 Na de ontbinding geeft de koper het voertuig met toebehoren, sleutels, inschrijvingsbewijs, gelijkvormigheidsattest en onderhoudsdocumenten onverwijld terug aan de verkoper, en laat hij de inschrijving op zijn naam schrappen. De verkoper mag het voertuig niet zonder of tegen de wil van de koper in bezit nemen. Geeft de koper het voertuig niet vrijwillig terug, dan vordert de verkoper de teruggave in rechte, in voorkomend geval in kort geding of door middel van een beslag tot terugvordering; de tenuitvoerlegging gebeurt door een gerechtsdeurwaarder.

9.5 Na de teruggave rekenen de partijen als volgt af. De waarde van het voertuig op het ogenblik van de teruggave wordt, bij gebrek aan schriftelijk akkoord van de partijen, vastgesteld door een door beide partijen aangewezen deskundige of, bij gebrek aan akkoord over de deskundige, door een deskundige aangewezen door de voorzitter van de ondernemingsrechtbank van de zetel van de verkoper, als de normale verkoopwaarde exclusief btw; daarbij wordt ook rekening gehouden met de contante prijs vermeld in deze overeenkomst, de duur van het gebruik en de staat van onderhoud. De verkoper heeft recht op de tot de ontbinding vervallen en onbetaalde termijnen, het nog niet vervallen saldo van de koopprijs, de tot de teruggave verschuldigde interest volgens de punten 4.4 en 4.5 en de kosten volgens punt 4.7. De vastgestelde waarde van het voertuig wordt daarmee verrekend. Is de waarde hoger dan de vordering van de verkoper, dan betaalt de verkoper het verschil aan de koper binnen vijftien dagen na de vaststelling van de waarde (artikel 72 van Boek III, Titel XVII, van het Burgerlijk Wetboek). Is de waarde lager, dan is de koper het verschil verschuldigd als schadevergoeding, en niet meer dan dat verschil. De koper kan bewijzen dat de schade van de verkoper lager is.

9.6 De btw-behandeling van de ontbinding volgt het Btw-Wetboek. De verkoper reikt via Peppol een creditnota uit voor de factuur bedoeld in punt 4.2, voor zover de levering ongedaan wordt gemaakt, en de partijen herzien de btw en de aftrek voor het tijdvak van de teruggave. In de afrekening volgens punt 9.5 wordt de btw die de koper heeft betaald en die de verkoper ingevolge de creditnota terugkrijgt, aan de koper gecrediteerd.

9.7 De koper kan de ontbinding voorkomen door binnen de termijn van punt 9.1 het achterstallige bedrag met verwijlinterest en kosten te betalen. Na de ontbinding kan de koper het voertuig behouden of terugkopen tot vijftien dagen na de teruggave door het volledige bedrag dat de verkoper volgens punt 9.5 toekomt in één keer te betalen; in dat geval wordt de overeenkomst geacht te zijn voortgezet en uitgevoerd.

9.8 Bij faillissement van de koper stelt de verkoper de vordering tot terugvordering in vóór de neerlegging van het eerste proces-verbaal van verificatie van de schuldvorderingen (artikel XX.194 van het Wetboek van economisch recht). Er bestaat geen overheidsinstantie die de afrekening tussen de partijen verricht; geschillen worden door de rechter beslecht.

9.9 Eindigt de koop doordat de verkoper het voertuig terugneemt of doordat de partijen de overeenkomst in onderling akkoord beëindigen, dan vermeldt de verkoper dit onverwijld in de dienst RAHTIS. Vanaf die vermelding worden via de dienst geen betalingsverzoeken en geen betalingsherinneringen meer opgesteld. De vermelding wijzigt de rechten en plichten van de partijen niet; de afrekening volgens punt 9.5 gebeurt tussen de partijen.

## 10. Gegevensdeling in de dienst RAHTIS

10.1 De partijen komen overeen dat de verkoper in de dienst RAHTIS tijdens de looptijd de kilometerstand, de onderhouds-, gebreken-, inspectie- en keuringsgegevens van het voertuig, de betalingstoestand en de locatie binnen de grenzen van punt 8 te zien krijgt. Gegevens over vervoersopdrachten en opbrengsten van het voertuig worden de verkoper enkel als maandoverzicht getoond en enkel als de koper dit in de dienst afzonderlijk heeft goedgekeurd.

10.2 Aivomaa Oy (RAHTIS) is geen partij bij deze overeenkomst. Zij stelt de partijen enkel de berekening, de contract- en factuurdocumenten, betalingsherinneringen en meldingen ter beschikking. Zij verleent geen financiering, geeft geen borgtocht of waarborg, ontvangt geen betalingen, int geen schuldvorderingen en is niet aansprakelijk voor de verbintenissen van de partijen. Facturen die via de dienst worden opgesteld, worden uitgereikt in naam en voor rekening van de verkoper. Aivomaa Oy verstrekt geen juridisch of fiscaal advies. Zij verwerkt persoonsgegevens voor rekening van de partijen volgens de gebruiksvoorwaarden van de dienst en de verwerkersovereenkomst.

## 11. Slotbepalingen

11.1 De verkoper kan zijn schuldvorderingen uit deze overeenkomst samen met het eigendomsvoorbehoud overdragen aan een kredietinstelling of financieringsonderneming. De overdracht wordt de koper schriftelijk ter kennis gebracht; na die kennisgeving kan de koper enkel nog bevrijdend betalen aan de overnemer.

11.2 Kennisgevingen volgens deze overeenkomst gebeuren schriftelijk aan de e-mailadressen vermeld in punt 1, behalve wanneer deze overeenkomst een aangetekende zending vereist. Een kennisgeving per e-mail wordt geacht ontvangen te zijn op de werkdag na de verzending. Elke partij meldt een wijziging van haar adres of e-mailadres onverwijld.

11.3 Op deze overeenkomst is het Belgische recht van toepassing.

11.4 Geschillen behoren tot de uitsluitende bevoegdheid van de ondernemingsrechtbank van [de zetel van de verkoper]. Dit belet de verkoper niet om voorlopige of bewarende maatregelen te vorderen bij de rechter van de plaats waar het voertuig zich bevindt.

11.5 Wijzigingen van deze overeenkomst gebeuren schriftelijk.

11.6 Is een bepaling van deze overeenkomst ongeldig, dan blijven de overige bepalingen gelden.

11.7 De overeenkomst wordt vóór de levering van het voertuig ondertekend, hetzij met de hand in twee gelijkluidende exemplaren, waarvan elke partij er één ontvangt, hetzij door beide partijen met een gekwalificeerde elektronische handtekening, in welk geval elke partij het ondertekende elektronische document ontvangt.

## 12. Handtekeningen

Plaats en datum: [ ]

Verkoper: ______________________ [naam, hoedanigheid]

Koper: ______________________ [naam, hoedanigheid]

**Bijlagen:** 1. Afbetalingsplan · 2. Leveringsprotocol · 3. Factuur volgens punt 4.2 · 4. Onderhoudsovereenkomst · 5. Privacy-informatie voor de bestuurders

---

### Bijlage 1 – Afbetalingsplan

Overeenkomst nr. [ ] · Voertuig [merk, type], VIN [ ]

| Nr. | Vervaldag | Termijn (kapitaal) EUR | Interest EUR (vrijgesteld, art. 44, § 3, 5°, Btw-Wetboek) | Te betalen EUR | Saldo na betaling EUR |
|---|---|---|---|---|---|
| Voorschot | vóór de levering | [K + V] | – | [K + V] | [P + L − K] |
| 1 | [pp.kk.vvvv] | [ ] | [ ] | [ ] | [ ] |
| … | … | … | … | … | … |
| [N] (laatste termijn) | [pp.kk.vvvv] | [ ] | [ ] | [ ] | 0,00 |
| **Totaal** | | [P + L + V] | [ ] | [ ] | |

De interest is berekend voor betaling volgens plan (jaarinterest [r] %, werkelijke dagen / 365, vanaf de levering). Bij vervroegde of laattijdige betaling wijzigt hij volgens de punten 4.4 tot 4.6.

Drempel volgens punt 9.1: [10 / 5] % van de totale afbetalingsprijs = [ ] euro.

### Bijlage 2 – Leveringsprotocol

Overeenkomst nr. [ ] · Verkoper [ ] · Koper [ ]

| | |
|---|---|
| Voertuig | [merk, type] |
| VIN | [ ] |
| Inschrijvingsnummer van de koper | [ ] |
| Kilometerstand bij de levering | [ ] km |
| Draaiuren (indien van toepassing) | [ ] |
| Volgende periodieke technische keuring | [ ] |
| Brandstof / AdBlue | [ ] / [ ] |
| Banden (profieldiepte per as) | [ ] |
| Overhandigde toebehoren | [ ] |
| Aantal sleutels | [ ] |
| Overhandigde documenten | inschrijvingsbewijs, gelijkvormigheidsattest, onderhoudsboekje, [ ] |
| Registratie eigendomsvoorbehoud in het Nationaal Pandregister | [nr. [ ] van [pp.kk.vvvv] / niet geregistreerd] |
| Vastgestelde gebreken en schade | [beschrijving, foto's nr. [ ]] |
| Plaatsbepalingstoestel ingebouwd en getest | [ja/nee] |

Het voertuig werd aan de koper geleverd op [pp.kk.vvvv] om [uu.mm] uur, nadat koopovereenkomst nr. [ ] door beide partijen was ondertekend en het vóór de levering verschuldigde bedrag was betaald. De koper bevestigt dat hij weet dat het voertuig tot de volledige betaling eigendom van de verkoper blijft.

Plaats, datum: [ ]

Verkoper: ______________________ Koper: ______________________

---

## 5bis. Шаблон договора (французский)

<!--
RAHTIS · Modèle : vente à tempérament d'un véhicule utilitaire avec réserve de propriété entre entreprises (Belgique)
Version 0.1 · 25.11.2026 · PROJET – à faire vérifier avant usage par un avocat et un expert-comptable belges.
Base : Code civil, Livre III, Titre XVII (loi du 11 juillet 2013), art. 26, 28, 29, 30, 35, 36, 58, 69–72 ;
Code civil, Livre 5 (loi du 28 avril 2022), art. 5.52, 5.83, 5.88, 5.90–5.95, 5.153, 5.207–5.210, 5.231–5.233, 5.240 ;
ancien Code civil, art. 1582 et s. ; Code de droit économique, art. XX.194 ;
loi du 2 août 2002 concernant la lutte contre le retard de paiement dans les transactions commerciales, art. 4–7 ;
Code de la TVA (art. 44, 53, 58, 56bis – numérotation à vérifier) ; AR du 20 juillet 2001 relatif à l'immatriculation des véhicules, art. 10, 15, 35 ;
loi du 21 novembre 1989 relative à l'assurance obligatoire de la responsabilité en matière de véhicules automoteurs, art. 2 ;
AR du 22 mai 2014 relatif au transport de marchandises par route, art. 20, 21 ; Règlement (UE) 2016/679.

Instructions pour la plateforme (ne font pas partie du contrat) :
- [ ] = à compléter depuis le formulaire RAHTIS ; parmi les variantes, seule celle choisie est conservée.
- Date [pp.kk.vvvv] = JJ/MM/AAAA. Montants au format 12 345,67 EUR.
- Signature avant la livraison (art. 69) ; l'heure de livraison figure au procès-verbal de livraison.
- Factures et notes de crédit uniquement via Peppol ; le PDF n'est qu'une copie lisible.
- Les demandes de paiement mensuelles ne mentionnent pas de TVA.
- Seuils du point 9.1 contractuels ; 5 % au lieu de 10 % si la durée dépasse trois ans.
-->

# CONTRAT DE VENTE À TEMPÉRAMENT AVEC RÉSERVE DE PROPRIÉTÉ

> ## LA PROPRIÉTÉ DU VÉHICULE VENDU N'EST TRANSFÉRÉE À L'ACHETEUR QU'APRÈS LE PAIEMENT INTÉGRAL DU PRIX.

Contrat n° [ ] · Date [pp.kk.vvvv]

## 1. Parties

**Vendeur :** [dénomination], [forme juridique], dont le siège est établi à [ ], numéro d'entreprise [ ], RPM [ ], numéro de TVA BE [ ], assujetti à la TVA [oui/non], identifiant Peppol [ ], représenté par [ ], téléphone [ ], e-mail [ ]

**Acheteur :** [dénomination], [forme juridique], dont le siège est établi à [ ], numéro d'entreprise [ ], RPM [ ], numéro de TVA BE [ ], assujetti à la TVA [oui/non], identifiant Peppol [ ], licence [communautaire / nationale] de transport de marchandises par route n° [ ], délivrée par [ ], représenté par [ ], téléphone [ ], e-mail [ ]

Le vendeur accorde lui-même le délai de paiement ; aucun tiers ne participe au financement.

L'acheteur déclare conclure le présent contrat en qualité d'entreprise, à des fins qui entrent dans le cadre de son activité professionnelle, et non en qualité de consommateur.

## 2. Objet de la vente

| | |
|---|---|
| Véhicule | [marque, type] |
| Numéro d'immatriculation (plaque) du vendeur | [ ] |
| Numéro de châssis (VIN) | [ ] |
| Date de première immatriculation | [ ] |
| Kilométrage à la conclusion du contrat | [ ] km |
| Accessoires | [liste, prix de chacun au point 4.1 / aucun accessoire] |
| Droits de tiers | [aucun / précisions] |

2.1 Le vendeur déclare être propriétaire du véhicule et des accessoires, qu'aucune réserve de propriété, aucun gage, aucun droit de leasing ou de location ni aucun autre droit d'un tiers non mentionné ci-dessus ne les grève, et qu'il a le droit de vendre le véhicule aux conditions du présent contrat. Avant la signature, le vendeur présente à l'acheteur le certificat d'immatriculation et le certificat de conformité, ainsi qu'un extrait du Registre national des gages dont il ressort qu'aucun gage n'est enregistré à son nom sur le véhicule.

2.2 Le véhicule est d'occasion et est vendu dans l'état décrit au procès-verbal de livraison (annexe 2). L'acheteur dénonce un vice par écrit au vendeur dans un délai raisonnable après l'avoir découvert ou aurait dû le découvrir.

## 3. Livraison

3.1 Mode de livraison : [enlèvement chez le vendeur / livraison par le vendeur à l'adresse [ ]]. Date de livraison : [pp.kk.vvvv].

3.2 Le véhicule n'est livré que lorsque
1. le présent contrat est signé par les deux parties ;
2. le montant exigible avant la livraison (point 4.2) a été reçu sur le compte du vendeur ;
3. l'acheteur a produit la preuve de l'assurance de la responsabilité civile en matière de véhicules automoteurs visée au point 7.1, prenant cours à la date de livraison, et la preuve visée au point 7.2 ; et
4. l'immatriculation du véhicule au nom de l'acheteur en qualité d'utilisateur auprès de la Direction Immatriculation des Véhicules (DIV) conformément au point 5.3 est obtenue ou acquise pour la date de livraison.

3.3 Lors de la livraison, les parties examinent ensemble le véhicule et signent le procès-verbal de livraison (annexe 2), qui mentionne la date et l'heure de la livraison. Les risques sont transférés à l'acheteur lors de la livraison.

## 4. Prix et paiement

### 4.1 Prix

| | EUR |
|---|---|
| Prix du véhicule (hors TVA) | [P] |
| Accessoires, détaillés et chiffrés séparément (hors TVA) | [L] |
| TVA 21 % sur [P + L] | [V] |
| **Prix au comptant (TVA comprise)** | [P + L + V] |
| Acompte, payable avant la livraison (comprend la totalité de la TVA de la vente) | [K + V] |
| Solde du prix (sans TVA) | [P + L − K] |
| Coût du crédit : intérêts payables séparément (point 4.4) | [montant EUR] / pas d'intérêts |
| **Prix total à tempérament** (acompte et échéances 1 à [N] ; hors intérêts payables séparément) | [P + L + V] |

Dans le présent contrat, le prix au comptant et le prix total à tempérament s'entendent TVA comprise. Les intérêts étant payés séparément, ces deux montants sont égaux.

### 4.2 Facture et TVA

Le vendeur émet pour la livraison du véhicule une facture unique portant sur la totalité du prix, avec mention distincte de la TVA. L'acompte, qui comprend la totalité de la TVA de la vente, est exigible avant la livraison. La livraison est effectuée au moment où le véhicule est mis à la disposition de l'acheteur ; la TVA devient exigible conformément au Code de la TVA, et, pour un acompte encaissé avant la livraison, au moment de son encaissement.

Les factures et notes de crédit sont émises sous forme de factures électroniques structurées via le réseau Peppol, conformément à l'obligation applicable entre assujettis belges depuis le 1er janvier 2026. L'acheteur veille à pouvoir les recevoir via l'identifiant Peppol mentionné au point 1. Une représentation PDF n'est qu'une copie et ne constitue pas une facture.

*[Variante B, revendeur uniquement]* Le vendeur est un assujetti-revendeur et applique à cette livraison le régime particulier des biens d'occasion. La TVA n'est pas mentionnée séparément sur la facture ; celle-ci porte la mention « Régime particulier – biens d'occasion ». L'acheteur ne peut pas déduire la TVA comprise dans le prix.

*[Variante C]* Le vendeur relève du régime de la franchise de la taxe pour les petites entreprises ; la livraison est exemptée de TVA et le prix ne comprend pas de TVA. La facture porte la mention « Régime particulier de franchise des petites entreprises ».

*[Variante D]* Le vendeur n'est pas assujetti à la TVA et le prix ne comprend pas de TVA.

*Dans les variantes B à D, la ligne TVA du point 4.1 est supprimée.*

### 4.3 Échéances

Durée [N] mois. Nombre d'échéances [N].
Échéances 1 à [N−1] : chacune de [ ] euros, payable le [ ] de chaque mois, pour la première fois le [pp.kk.vvvv].
Dernière échéance [N] : [ ] euros, payable le [pp.kk.vvvv].
Les échéances ne comprennent pas de TVA, la totalité de la TVA de la vente ayant été portée en compte sur la facture n° [ ]. Les demandes de paiement relatives aux échéances ne sont pas des factures et ne mentionnent pas de TVA.
Plan de paiement : annexe 1.

Le paiement par échéances est expressément convenu (article 4, § 3, de la loi du 2 août 2002).

### 4.4 Intérêts

*[Variante A]* Le solde du prix ne porte pas intérêt.

*[Variante B]* Les parties conviennent, séparément de la livraison du véhicule, d'un octroi de crédit par le vendeur : le solde du prix porte, à compter de la date de livraison, un intérêt fixe de [r] pour cent l'an. L'intérêt est calculé sur le solde restant dû selon le nombre réel de jours (jours réels / 365) et est porté en compte et payé séparément avec chaque échéance. En cas de paiement conforme au plan, les intérêts s'élèvent au total à [ ] euros (annexe 1). L'octroi de crédit est exempté de TVA (article 44, § 3, 5°, du Code de la TVA).

L'acheteur n'est redevable d'aucun intérêt, frais ou rémunération autres que ceux mentionnés dans le présent contrat.

### 4.5 Intérêts de retard

Les échéances sont fixées à des dates du calendrier. À défaut de paiement à l'échéance, l'acheteur est redevable de plein droit et sans mise en demeure, à compter du jour suivant l'échéance, d'intérêts de retard au taux fixé par l'article 5 de la loi du 2 août 2002 concernant la lutte contre le retard de paiement dans les transactions commerciales. Si l'intérêt visé au point 4.4 est plus élevé, il reste dû pendant le retard. Les intérêts échus ne produisent eux-mêmes intérêt qu'aux conditions de l'article 5.207 du Code civil.

### 4.6 Paiement anticipé

Le terme est stipulé en faveur de l'acheteur (article 5.153 du Code civil). L'acheteur peut à tout moment payer anticipativement tout ou partie du solde. L'intérêt visé au point 4.4 n'est dû que jusqu'au jour de la réception du paiement. Aucune indemnité de remploi n'est due. Un paiement anticipé partiel est imputé sur les dernières échéances, sauf indication contraire de l'acheteur.

### 4.7 Autres frais

En cas de retard de paiement, l'acheteur est redevable de l'indemnité forfaitaire de 40 euros visée à l'article 6 de la loi du 2 août 2002, sans préjudice d'un dédommagement raisonnable pour des frais de recouvrement plus élevés. L'acheteur supporte également les frais nécessaires de reprise, de transport, d'expertise et de vente du véhicule dans le cas visé au point 9. Les frais d'immatriculation auprès de la DIV et de la plaque de l'acheteur sont à charge de l'acheteur. Aucun autre frais n'est porté en compte.

### 4.8 Imputation des paiements

Les paiements de l'acheteur sont imputés exclusivement sur les dettes nées du présent contrat : d'abord sur les frais échus, ensuite sur les intérêts échus, puis sur les échéances, en commençant par la plus ancienne (articles 5.208 à 5.210 du Code civil).

## 5. Réserve de propriété, immatriculation et utilisation

5.1 Le vendeur se réserve la propriété du véhicule et des accessoires jusqu'au paiement intégral du prix total à tempérament et des intérêts visés au point 4.4 (article 69 du Livre III, Titre XVII, du Code civil). Le transfert de propriété ne dépend pas du paiement d'autres dettes que celles nées du présent contrat. La présente clause est établie par écrit avant la livraison du véhicule.

5.2 Le vendeur a le droit de faire enregistrer la réserve de propriété dans le Registre national des gages (article 29, § 2, du Livre III, Titre XVII, du Code civil). Le présent contrat vaut information écrite de cet enregistrement à l'acheteur ; le vendeur communique en outre à l'acheteur le numéro d'enregistrement. Le vendeur renouvelle l'enregistrement avant l'expiration du délai de dix ans si le contrat dure plus longtemps et le fait radier dans les [quinze] jours du paiement intégral (article 36, § 1er).

5.3 Le véhicule est immatriculé auprès de la DIV au nom de l'acheteur en qualité d'utilisateur, avec une plaque de l'acheteur (article 10 de l'arrêté royal du 20 juillet 2001 relatif à l'immatriculation des véhicules). Le vendeur y consent et ne demande pas lui-même l'immatriculation à son nom. Le vendeur retire sa plaque du véhicule et en dispose conformément à l'article 35 dudit arrêté. L'immatriculation au nom de l'acheteur ne prouve pas sa propriété. La taxe de circulation est à charge de l'acheteur.

5.4 Avant d'utiliser le véhicule pour le transport de marchandises par route pour compte d'autrui, l'acheteur fait inscrire le numéro d'immatriculation dans l'eRegistre des entreprises de transport par route et dispose d'une copie certifiée conforme de sa licence pour ce véhicule (articles 20 et 21 de l'arrêté royal du 22 mai 2014 relatif au transport de marchandises par route). Une copie du présent contrat se trouve à bord du véhicule. Le véhicule est exclusivement à la disposition de l'acheteur.

5.5 Dès la réception du dernier paiement dû sur le compte du vendeur, la propriété est transférée à l'acheteur sans autre déclaration. Le vendeur confirme le transfert de propriété par écrit dans les sept jours.

5.6 Tant que la propriété n'est pas transférée, l'acheteur ne peut, sans l'accord écrit préalable du vendeur,
1. vendre, échanger, donner le véhicule ou en disposer de quelque autre manière ;
2. donner le véhicule en gage ou l'inclure dans une convention de gage ;
3. louer, prêter le véhicule ou en céder de toute autre manière la possession ou l'usage à un tiers ;
4. faire immatriculer le véhicule dans un autre État ou faire radier son immatriculation en Belgique ;
5. apporter au véhicule des modifications nécessitant un nouveau contrôle technique ou une nouvelle réception ;
6. unir le véhicule ou ses accessoires à d'autres biens, ou en retirer des accessoires pour les céder.

La conduite du véhicule dans le cadre du transport propre de l'acheteur par ses travailleurs ou par des intérimaires ne constitue pas une cession au sens du 3.

5.7 L'acheteur peut utiliser le véhicule pour ses propres transports dans la zone contractuelle : [les États de l'EEE et la Suisse / autre]. Toute utilisation hors de la zone contractuelle requiert l'accord écrit préalable du vendeur.

5.8 En cas de saisie ou d'autre mesure d'un tiers sur le véhicule, l'acheteur signale la propriété du vendeur et avertit immédiatement le vendeur par écrit, copie des pièces à l'appui. Il en va de même en cas de demande de faillite ou de réorganisation judiciaire de l'acheteur.

## 6. Entretien et contrôle technique

6.1 L'entretien périodique n'est pas compris dans le prix. *[Facultatif :]* Les parties concluent un contrat d'entretien distinct (annexe 4), selon lequel le vendeur entretient le véhicule deux fois par an. L'entretien comprend le remplacement des huiles et filtres du moteur et de la boîte de vitesses ainsi que la lecture des codes d'erreur. Le prix s'élève à [ ] euros hors TVA par intervention et est facturé TVA comprise après l'entretien.

6.2 L'acheteur supporte tous les autres frais d'utilisation et d'entretien du véhicule, tels que réparations, pneus, vitrages, freins, carburant, AdBlue, péages et nettoyage.

6.3 L'acheteur maintient le véhicule en bon état, l'utilise conformément à sa destination et signale sans délai au vendeur les dommages et défauts susceptibles d'en diminuer sensiblement la valeur.

6.4 L'acheteur fait effectuer en temps utile le contrôle technique périodique légalement obligatoire et transmet le certificat de contrôle au vendeur via le service RAHTIS ou par tout autre écrit.

6.5 **Droit d'inspection du vendeur :** le vendeur peut inspecter le véhicule tous les [deux / trois] mois, sur rendez-vous, au siège de l'acheteur. L'inspection fait l'objet d'un procès-verbal.

## 7. Assurances

7.1 Le véhicule doit être assuré pendant toute la durée du contrat conformément à la loi du 21 novembre 1989 relative à l'assurance obligatoire de la responsabilité en matière de véhicules automoteurs. L'acheteur souscrit et paie cette assurance. Tant qu'elle est en cours, l'obligation du vendeur en qualité de propriétaire est suspendue (article 2, § 1er, de ladite loi). L'acheteur signale immédiatement au vendeur toute suspension, résiliation ou fin de l'assurance.

7.2 L'acheteur souscrit à ses frais une assurance omnium couvrant au moins [les dégâts par collision, incendie, vol et vandalisme], avec une franchise de [ ] euros au maximum, et la maintient jusqu'au transfert de propriété. Le vendeur est mentionné dans la police en qualité de propriétaire et de bénéficiaire des indemnités relatives au véhicule. Avant la livraison, l'acheteur remet au vendeur une confirmation écrite de l'assureur selon laquelle les indemnités sont versées au vendeur et l'assureur informe le vendeur du non-paiement de la prime et de la fin du contrat.

7.3 La perte, la destruction ou l'endommagement du véhicule ne libèrent pas l'acheteur de son obligation de paiement. Une indemnité d'assurance versée au vendeur est imputée, comme un paiement anticipé au sens du point 4.6, sur les dettes nées du présent contrat et n'est affectée qu'à celles-ci. L'excédent est versé sans délai à l'acheteur.

## 8. Géolocalisation

8.1 Pendant la durée du contrat, le véhicule est équipé d'un dispositif de géolocalisation installé ou agréé par le vendeur. L'acheteur ne peut ni retirer ce dispositif ni en empêcher le fonctionnement.

8.2 Le vendeur ne voit que le kilométrage et l'indication de la présence du véhicule dans la zone contractuelle (point 5.7). La position précise n'est affichée au vendeur que si
1. une plainte a été déposée pour vol ou détournement du véhicule ;
2. le véhicule s'est trouvé hors de la zone contractuelle pendant plus de [24] heures sans l'accord du vendeur ; ou
3. les conditions du point 9.1 sont réunies ou le contrat est résolu.

8.3 Le vendeur est responsable du traitement des données de géolocalisation. Les données sont traitées pour protéger la propriété du vendeur, sur la base de son intérêt légitime (article 6, paragraphe 1, f), du Règlement (UE) 2016/679). Le vendeur n'utilise pas ces données pour contrôler le temps de travail, la conduite ou les autres prestations ou comportements des conducteurs. Chaque consultation de la position précise est enregistrée avec son motif et communiquée à l'acheteur dans les [3] jours, sauf si cette communication compromet la recherche d'une infraction. Les données de position précise sont effacées après [30] jours ou, si elles ont été consultées sur la base du point 8.2, dès que l'affaire est clôturée.

8.4 Le vendeur établit pour les conducteurs l'information visée à l'article 14 du Règlement (UE) 2016/679 ; l'acheteur la remet à ses conducteurs avant la livraison. L'acheteur est responsable, en qualité d'employeur, du respect des règles relatives à la protection de la vie privée des travailleurs et de l'information et de la consultation éventuellement requises des représentants des travailleurs.

8.5 *[Facultatif]* Le véhicule peut être équipé d'un dispositif d'immobilisation à distance. Il ne peut être activé que lorsque le véhicule est à l'arrêt et uniquement si (a) la police le demande ou y consent après une plainte pour vol du véhicule, ou (b) l'acheteur y consent par écrit à ce moment. Le dispositif n'est pas utilisé pour obtenir un paiement ni pour reprendre le véhicule ; la reprise a lieu exclusivement conformément au point 9.

## 9. Inexécution, résolution et reprise

9.1 En raison d'un retard de paiement, le vendeur ne peut agir conformément au point 9.2 que si
1. l'acheteur n'a pas payé, en tout ou en partie, au moins deux échéances et que le montant arriéré atteint au moins [10 / 5] pour cent du prix total à tempérament, ou que l'acheteur n'a pas payé la dernière échéance ou la totalité du solde ; et
2. le vendeur a mis l'acheteur en demeure par envoi recommandé ou par e-mail avec accusé de réception, lui a accordé un délai d'au moins quinze jours pour payer le montant arriéré et l'a informé qu'à l'expiration de ce délai il résoudra le contrat ou rendra exigible la totalité du solde, et que ce délai a expiré sans paiement intégral.

[10 / 5] pour cent du prix total à tempérament du présent contrat représentent [ ] euros.

9.2 Si les conditions du point 9.1 sont réunies, le vendeur peut, à son choix et par notification écrite,
1. rendre immédiatement exigible la totalité du solde restant dû ; pour la période postérieure à l'exigibilité, aucun intérêt n'est dû au titre du point 4.4, mais uniquement des intérêts de retard au titre du point 4.5 ; ou
2. résoudre le contrat sans intervention préalable du juge (article 5.92 du Code civil), en indiquant les manquements, et revendiquer le véhicule (article 69 du Livre III, Titre XVII, du Code civil).

9.3 Le vendeur peut résoudre le contrat de la même manière si l'acheteur manque gravement à l'une des obligations suivantes et ne remédie pas au manquement dans les [quinze] jours d'une mise en demeure écrite, sauf si le manquement, par sa nature, ne peut être réparé :
1. les interdictions du point 5.6 ;
2. les obligations d'immatriculation et de licence des points 5.3 et 5.4 ;
3. l'obligation de maintenir les assurances des points 7.1 et 7.2, quelle que soit la raison pour laquelle la couverture prend fin ou ne couvre plus le véhicule ;
4. le contrôle technique périodique (point 6.4) ;
5. l'interdiction de retirer le dispositif de géolocalisation ou d'en empêcher le fonctionnement (point 8.1) ;
6. l'obligation d'information du point 5.8.

9.4 Après la résolution, l'acheteur restitue sans délai au vendeur le véhicule avec ses accessoires, ses clés, le certificat d'immatriculation, le certificat de conformité et les documents d'entretien, et fait radier l'immatriculation à son nom. Le vendeur ne peut prendre possession du véhicule sans l'accord ou contre la volonté de l'acheteur. Si l'acheteur ne restitue pas volontairement le véhicule, le vendeur en poursuit la restitution en justice, le cas échéant en référé ou au moyen d'une saisie-revendication ; l'exécution est confiée à un huissier de justice.

9.5 Après la restitution, les parties établissent le décompte suivant. La valeur du véhicule au moment de la restitution est fixée, à défaut d'accord écrit des parties, par un expert désigné par les deux parties ou, à défaut d'accord sur l'expert, par un expert désigné par le président du tribunal de l'entreprise du siège du vendeur, en tant que valeur vénale normale hors TVA ; il est également tenu compte du prix au comptant mentionné dans le présent contrat, de la durée d'utilisation et de l'état d'entretien. Le vendeur a droit aux échéances échues et impayées jusqu'à la résolution, au solde non encore échu du prix, aux intérêts dus jusqu'à la restitution selon les points 4.4 et 4.5 et aux frais visés au point 4.7. La valeur fixée du véhicule est imputée sur ces montants. Si la valeur dépasse la créance du vendeur, celui-ci paie la différence à l'acheteur dans les quinze jours de la fixation de la valeur (article 72 du Livre III, Titre XVII, du Code civil). Si la valeur est inférieure, l'acheteur doit la différence à titre de dommages et intérêts, et pas davantage. L'acheteur peut prouver que le dommage du vendeur est moindre.

9.6 Le traitement de la résolution en matière de TVA suit le Code de la TVA. Le vendeur émet via Peppol une note de crédit relative à la facture visée au point 4.2, dans la mesure où la livraison est anéantie, et les parties régularisent la TVA et la déduction pour la période de la restitution. Dans le décompte visé au point 9.5, la TVA payée par l'acheteur et récupérée par le vendeur à la suite de la note de crédit est portée au crédit de l'acheteur.

9.7 L'acheteur peut éviter la résolution en payant, dans le délai du point 9.1, le montant arriéré avec les intérêts de retard et les frais. Après la résolution, l'acheteur peut conserver ou racheter le véhicule jusqu'à quinze jours après la restitution en payant en une fois la totalité du montant revenant au vendeur selon le point 9.5 ; dans ce cas, le contrat est réputé poursuivi et exécuté.

9.8 En cas de faillite de l'acheteur, le vendeur introduit l'action en revendication avant le dépôt du premier procès-verbal de vérification des créances (article XX.194 du Code de droit économique). Aucune autorité publique n'établit le décompte entre les parties ; les litiges sont tranchés par le juge.

9.9 Si la vente prend fin par la reprise du véhicule par le vendeur ou par une résiliation d'un commun accord, le vendeur l'indique sans délai dans le service RAHTIS. À partir de cette indication, aucune demande de paiement ni aucun rappel de paiement n'est plus établi via le service. Cette indication ne modifie pas les droits et obligations des parties ; le décompte selon le point 9.5 est établi entre les parties.

## 10. Partage de données dans le service RAHTIS

10.1 Les parties conviennent que, pendant la durée du contrat, le service RAHTIS affiche au vendeur le kilométrage, les données d'entretien, de défauts, d'inspection et de contrôle technique du véhicule, l'état des paiements et la position dans les limites du point 8. Les données relatives aux missions de transport et aux recettes du véhicule ne sont affichées au vendeur que sous forme de synthèse mensuelle et uniquement si l'acheteur l'a spécialement autorisé dans le service.

10.2 Aivomaa Oy (RAHTIS) n'est pas partie au présent contrat. Elle met uniquement à la disposition des parties le calcul, les documents contractuels et de facturation, les rappels de paiement et les notifications. Elle n'accorde aucun financement, ne donne aucun cautionnement ni aucune garantie, ne reçoit aucun paiement, ne recouvre aucune créance et n'est pas responsable des obligations des parties. Les factures établies via le service sont émises au nom et pour le compte du vendeur. Aivomaa Oy ne fournit aucun conseil juridique ou fiscal. Elle traite des données à caractère personnel pour le compte des parties conformément aux conditions d'utilisation du service et au contrat de sous-traitance.

## 11. Dispositions finales

11.1 Le vendeur peut céder ses créances nées du présent contrat, avec la réserve de propriété, à un établissement de crédit ou à une entreprise de financement. La cession est notifiée par écrit à l'acheteur ; après cette notification, l'acheteur ne peut plus payer valablement qu'au cessionnaire.

11.2 Les notifications prévues par le présent contrat sont faites par écrit aux adresses e-mail mentionnées au point 1, sauf lorsque le présent contrat exige un envoi recommandé. Une notification par e-mail est réputée reçue le jour ouvrable suivant son envoi. Chaque partie communique sans délai toute modification de son adresse ou de son adresse e-mail.

11.3 Le présent contrat est régi par le droit belge.

11.4 Les litiges relèvent de la compétence exclusive du tribunal de l'entreprise de [siège du vendeur]. Le vendeur peut néanmoins demander des mesures provisoires ou conservatoires au juge du lieu où se trouve le véhicule.

11.5 Toute modification du présent contrat est faite par écrit.

11.6 Si une disposition du présent contrat est nulle, les autres dispositions restent applicables.

11.7 Le contrat est signé avant la livraison du véhicule, soit à la main en deux exemplaires originaux, chaque partie recevant le sien, soit par les deux parties au moyen d'une signature électronique qualifiée, auquel cas chaque partie reçoit le document électronique signé.

## 12. Signatures

Lieu et date : [ ]

Vendeur : ______________________ [nom, qualité]

Acheteur : ______________________ [nom, qualité]

**Annexes :** 1. Plan de paiement · 2. Procès-verbal de livraison · 3. Facture visée au point 4.2 · 4. Contrat d'entretien · 5. Information sur la protection des données pour les conducteurs

---

### Annexe 1 – Plan de paiement

Contrat n° [ ] · Véhicule [marque, type], VIN [ ]

| N° | Échéance | Échéance (capital) EUR | Intérêts EUR (exemptés, art. 44, § 3, 5°, Code de la TVA) | À payer EUR | Solde après paiement EUR |
|---|---|---|---|---|---|
| Acompte | avant la livraison | [K + V] | – | [K + V] | [P + L − K] |
| 1 | [pp.kk.vvvv] | [ ] | [ ] | [ ] | [ ] |
| … | … | … | … | … | … |
| [N] (dernière échéance) | [pp.kk.vvvv] | [ ] | [ ] | [ ] | 0,00 |
| **Total** | | [P + L + V] | [ ] | [ ] | |

Les intérêts sont calculés pour un paiement conforme au plan (taux annuel [r] %, jours réels / 365, à compter de la livraison). En cas de paiement anticipé ou tardif, ils varient conformément aux points 4.4 à 4.6.

Seuil du point 9.1 : [10 / 5] % du prix total à tempérament = [ ] euros.

### Annexe 2 – Procès-verbal de livraison

Contrat n° [ ] · Vendeur [ ] · Acheteur [ ]

| | |
|---|---|
| Véhicule | [marque, type] |
| VIN | [ ] |
| Numéro d'immatriculation de l'acheteur | [ ] |
| Kilométrage à la livraison | [ ] km |
| Heures de fonctionnement (le cas échéant) | [ ] |
| Prochain contrôle technique périodique | [ ] |
| Carburant / AdBlue | [ ] / [ ] |
| Pneus (profondeur de sculpture par essieu) | [ ] |
| Accessoires remis | [ ] |
| Nombre de clés | [ ] |
| Documents remis | certificat d'immatriculation, certificat de conformité, carnet d'entretien, [ ] |
| Enregistrement de la réserve de propriété au Registre national des gages | [n° [ ] du [pp.kk.vvvv] / non enregistrée] |
| Défauts et dommages constatés | [description, photos n° [ ]] |
| Dispositif de géolocalisation installé et testé | [oui/non] |

Le véhicule a été livré à l'acheteur le [pp.kk.vvvv] à [hh.mm] heures, après la signature du contrat de vente n° [ ] par les deux parties et le paiement du montant exigible avant la livraison. L'acheteur confirme savoir que le véhicule reste la propriété du vendeur jusqu'au paiement intégral.

Lieu, date : [ ]

Vendeur : ______________________ Acheteur : ______________________

---

## 6. Словарь интерфейса

| Понятие | Нидерландский (NL) | Французский (FR) | Источник |
|---|---|---|---|
| Продажа в рассрочку | koop op afbetaling / verkoop op afbetaling | vente à tempérament | закон 09.07.1957 (отменён), ст. 1 — термин остался в практике |
| Оговорка о сохранении собственности | eigendomsvoorbehoud | réserve de propriété | Pandwet ст. 69–72 |
| Реестр залогов | Nationaal Pandregister | Registre national des gages | Pandwet ст. 26 |
| Первоначальный взнос | voorschot | acompte | практика; WBTW (не подтверждено) |
| Взнос | termijn / afbetalingstermijn | échéance / mensualité | закон 02.08.2002 ст. 4 § 3 |
| Последний (увеличенный) взнос | laatste termijn / slottermijn | dernière échéance | практика |
| Возврат машины | terugvordering; terugname | revendication; reprise | Pandwet ст. 69, WER ст. XX.194 |
| Расторжение | ontbinding (ontbindend beding; ontbinding bij kennisgeving) | résolution (clause résolutoire; résolution par notification) | ГК ст. 5.90–5.93 |
| Требование об исполнении | ingebrekestelling | mise en demeure | ГК ст. 5.231 |
| Расчёт при возврате | afrekening; verrekening (verrijkingsverbod) | décompte; imputation (interdiction d'enrichissement) | Pandwet ст. 72 |
| Досрочное погашение | vervroegde betaling / vervroegde terugbetaling | paiement anticipé / remboursement anticipé | ГК ст. 5.153 |
| Протокол передачи | leveringsprotocol / proces-verbaal van levering | procès-verbal de livraison | практика |
| Кредит-нота | creditnota | note de crédit | практика; WBTW (не подтверждено) |
| Требование платежа (не счёт) | betalingsverzoek | demande de paiement | практика |
| Лицо, на которое зарегистрирована машина | titularis (de tenaamgestelde) | titulaire | KB 20.07.2001 |
| Держатель (пользователь) | gebruiker | utilisateur | KB 20.07.2001 ст. 1, 24°; ст. 10 |
| Собственник | eigenaar | propriétaire | KB 20.07.2001 ст. 10; WAM ст. 2 |
| Судебный исполнитель | gerechtsdeurwaarder | huissier de justice | Ger.W. (не подтверждено) |
| Суд | ondernemingsrechtbank | tribunal de l'entreprise | WER / Ger.W. (не подтверждено) |
| Проценты за просрочку | verwijlinterest / nalatigheidsinterest | intérêts de retard | закон 02.08.2002 ст. 5; ГК ст. 5.240 (moratoire interest) |
| Транспортная лицензия | communautaire / nationale vergunning; voor eensluidend gewaarmerkt afschrift | licence communautaire / nationale; copie certifiée conforme | KB 22.05.2014 ст. 20, 21 |
| Реестр перевозчиков | eRegister van wegvervoersondernemingen | eRegistre des entreprises de transport par route | KB 22.05.2014 ст. 21 |
| Обязательная страховка | verplichte aansprakelijkheidsverzekering motorrijtuigen (BA-auto) | assurance obligatoire RC automobile (RC auto) | WAM-wet 21.11.1989 ст. 2 |
| Каско | omniumverzekering | assurance omnium | практика |
| Регистрационная служба | DIV (Directie Inschrijvingen Voertuigen) | DIV (Direction Immatriculation des Véhicules) | KB 20.07.2001 ст. 11 |
| Электронный счёт | gestructureerde elektronische factuur (Peppol) | facture électronique structurée (Peppol) | einvoice.belgium.be |

---

## 7. Открытые вопросы (по убыванию риска)

1. **Peppol: техника и право выставления от имени продавца.** Подтверждено, что PDF не годится. Не проверены: законное основание (закон от 06.02.2024, ст. 53 WBTW, KB nr. 1), правила выставления счёта третьим лицом от имени продавца, суммы штрафов, нужен ли Peppol-документ на освобождённые проценты. Без подключения к Peppol (своего access point или партнёра) бельгийскую сделку запускать нельзя.
2. **НДС: момент возникновения налога и возврат.** Ст. 10, 16, 17 и 77 WBTW не прочитаны. Порядок кредит-ноты при расторжении, НДС с компенсации за пользование, судьба НДС, если покупатель обанкротился, — подтвердить у бельгийского бухгалтера до включения калькулятора для BE.
3. **Возврат при банкротстве покупателя (ст. XX.194 WER).** Срок короткий и жёсткий (подтверждено Конституционным судом). Продукту нужен мониторинг публикаций о банкротстве (Staatsblad, RegSol) и срочное предупреждение продавцу. Судьба оговорки при судебной реорганизации (WCO) не проверена.
4. **Самовольное изъятие и процедура.** Запрет eigenrichting, kort geding, beslag tot terugvordering (Ger.W. ст. 1462) — по первоисточнику не проверены. Сколько времени занимает возврат на практике — неизвестно.
5. **Добросовестное приобретение третьим лицом.** Норма книги 3 ГК («bezit geldt als titel») и влияние записи в Pandregister на добросовестность покупателя у покупателя — не проверены.
6. **Язык счетов и договоров.** Языковое законодательство может требовать нидерландского языка в документах фламандских компаний (в том числе в счетах; ECJ C-15/15 New Valmar касался только трансграничных счетов). Не проверено — подтвердить у юриста, прежде чем отправлять счета фламандских продавцов на другом языке.
7. **Несправедливые условия между предприятиями (WER ст. VI.91/1 и сл.) и ст. 5.52 ГК.** Шаблон платформы — типовые условия. Проверить: досрочное истребование остатка (9.2, 1°), расчёт сальдо (9.5), перечень оснований расторжения (9.3), сохранение обязанности платить при гибели машины (7.3), внесудебное расторжение.
8. **DIV: практика перерегистрации грузовика.** Не проверены: какие документы остаются у кого (свидетельство о регистрации, сертификат соответствия), обязателен ли техосмотр до перерегистрации подержанного грузовика, подача через страховщика (WebDIV), возможность записать продавца в поле «сведения» (ст. 10 упоминает его только для иностранного собственника из ЕС).
9. **Pandregister: доступ иностранного продавца и сбор.** Вход по бельгийскому eID — нужен ли представитель; размер retributie на 2026 год.
10. **Регионализированные лицензии.** Требует ли региональный орган (Фландрия, Валлония, Брюссель) договор или иные документы для машины, купленной в рассрочку и зарегистрированной на покупателя. Обязательна ли копия договора в машине.
11. **Сроки давности.** Ст. 2262bis и 2277 прежнего ГК не прочитаны; применяется ли пятилетний срок к взносам цены — спорно.
12. **Хранение документов.** 10 лет по WBTW ст. 60 и WER ст. III.86 — не прочитано.
13. **Удалённая блокировка (8.5).** Бельгийского правила нет. Пункт консервативный; подтвердить у юриста, нужен ли он вообще.
14. **Каско в пользу продавца.** Проверить у бельгийских страховщиков, выдают ли подтверждение о выплате собственнику (не банку).
15. **Защита данных работников.** Обязанности перед представительством работников при GPS-трекере (CAO, Закон от 30.07.2018) — не проверены.
16. **«Закон 2022 года о движимом обеспечении»** из задания найден не был. Вероятно, имелась в виду Книга 5 ГК (обязательства, 28.04.2022) или реформа Pandwet 2013/2018. Если есть конкретный закон — нужен его номер.

---

## 8. Источники (фактически прочитаны 25.11.2026)

Гражданское право и банкротство:
- https://www.ejustice.just.fgov.be/eli/wet/2013/07/11 (перечень законов от 11.07.2013)
- https://www.ejustice.just.fgov.be/eli/wet/2013/07/11/2013A09377/justel (ГК, книга III, разд. XVII — Pandwet, ст. 15, 26–31, 35, 36, 47–53, 58, 69–72; консолидация на 02.04.2026)
- https://www.ejustice.just.fgov.be/eli/wet/2022/04/28 (перечень)
- https://www.ejustice.just.fgov.be/eli/wet/2022/04/28/2022A32058/justel (ГК, Книга 5: ст. 5.52, 5.60, 5.83, 5.88, 5.90–5.96, 5.153, 5.155, 5.201–5.210, 5.231–5.233, 5.240, 5.241)
- https://www.ejustice.just.fgov.be/eli/wet/1957/07/09 и https://www.ejustice.just.fgov.be/eli/wet/1957/07/09/1957070902/justel (закон 1957 года, отметка об отмене, ст. 1, 2)
- https://www.ejustice.just.fgov.be/eli/wet/2002/08/02/2002009716/justel (закон о просрочке платежей, ст. 2, 4–7)
- https://nl.const-court.be/80/2025.pdf (Конституционный суд, 15.05.2025, № 80/2025; текст ст. XX.194 WER)

Налоги и e-invoicing:
- https://www.ejustice.just.fgov.be/eli/wet/1969/07/03/1969070305/justel (WBTW — только перечень изменений, текста статей нет)
- https://einvoice.belgium.be/en/article/structured-electronic-invoices-between-companies-are-compulsory-2026
- https://efactuur.belgium.be/nl/article/voor-wie-wordt-e-facturatie-verplicht
- https://europa.eu/youreurope/business/finance-funding/making-receiving-payments/late-payment/index_nl.htm (ставка 10,50 % на 01.07–31.12.2026)

Транспорт, регистрация, страхование:
- https://www.ejustice.just.fgov.be/eli/besluit/2001/07/20/2001014153/justel (KB о регистрации ТС: ст. 1, 3, 9, 10, 15, 35)
- https://www.ejustice.just.fgov.be/eli/wet/1989/11/21/1989011371/justel (WAM-wet, ст. 2)
- https://www.ejustice.just.fgov.be/eli/besluit/2014/05/22/2014014302/justel (KB о грузоперевозках: ст. 15, 19, 20, 21 и региональные версии)

Не открылись или известны только по результатам поиска (в тексте помечено «не подтверждено»):
- текст WBTW (Fisconet не открывался; Justel не публикует текст кодекса); Директива 2006/112 на EUR-Lex (страница вернулась пустой)
- https://einvoice.belgium.be/en/news/period-tolerance-during-first-three-months-2026 и https://efactuur.belgium.be/nl/news/einde-van-de-algemene-tolerantieperiode-voor-e-facturering (только выдержки из поиска)
- https://mobilit.belgium.be/en/node/1282 (капча)
- Gerechtelijk Wetboek (ст. 584, 1394/20, 1462), WER (книги VI и XX, ст. III.86), прежний ГК (ст. 1582, 2262bis, 2277, 2279), закон о страховании от 04.04.2014
- вторичные: https://legalnews.be/?p=31809 , https://financien.belgium.be/sites/default/files/GAPD/20230912-gebruikershandleiding-pandregister.pdf (не открывал), https://www.deloitte.com/be/en/services/tax/blogs/tax-legal-pulse/belgium-peppol-mandate-what-changes-for-smes.html
