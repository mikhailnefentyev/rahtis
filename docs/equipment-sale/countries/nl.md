# Нидерланды (NL): продажа грузовика в рассрочку между двумя компаниями

Версия 0.1 · 25.11.2026 · ЧЕРНОВИК, до проверки нидерландским юристом (advocaat) и налоговым консультантом (belastingadviseur).
Метод: сайт wetten.overheid.nl блокирует автоматические запросы (проверка браузера Anubis), поэтому тексты законов прочитаны 25.11.2026 из официального XML того же Wettenbank (repository.officiele-overheidspublicaties.nl, редакции, действующие на 25.11.2026; поиск — через zoekservice.overheid.nl). Ссылки на статьи даны в постоянном формате wetten.overheid.nl (jci). Пояснительная записка (Memorie van Toelichting) к закону 2016 года прочитана на zoek.officielebekendmakingen.nl. Налоговые правила — Wet OB 1968 и постановление Минфина о лизинге (Stcrt. 2023, 17200). Регистрация — страницы RDW, лицензия — бланк-разъяснение NIWO, ставка процентов — rijksoverheid.nl. Не открыты: судебная практика (сайт rechtspraak.nl отклонил запрос) — такие места помечены **не подтверждено**.

---

## 1. Сводка

Финскую схему в Нидерландах использовать можно, но **с изменениями**.

**Главная поправка к заданию:** раздел о рассрочке и huurkoop в Книге 7A ГК (BW 7A:1576–1576x) **отменён с 01.01.2017** (Stb. 2016, 360). Его заменил раздел «Goederenkrediet» — **BW 7:84–7:100** (titel 7.2B). Он действует и между компаниями, но для них почти целиком диспозитивен (7:97). Императивна для всех одна норма — **7:92: полный взаимозачёт (volledige verrekening)** при расторжении, чтобы ни одна сторона не обогатилась (7:98). Huurkoop по закону — это рассрочка, где хотя бы один платёж наступает позже трёх месяцев после передачи, а продавец сохраняет собственность (7:84 lid 3).

Что должно отличаться:
- Законных порогов просрочки для B2B нет — пороги задаёт договор (за образец взята потребительская норма 7:77: два месяца просрочки и письменное требование).
- В реестре RDW записан только один человек — tenaamgestelde (на кого зарегистрирована машина). При huurkoop это покупатель как houder. Отметки об оговорке собственности нет; у продавца не остаётся никакого документа (карта и код перерегистрации — у покупателя). Защита «verstrekkingsvoorbehoud» доступна только аккредитованным лизинговым и финансовым компаниям.
- НДС 21 % со всей цены возникает при передаче, как в Финляндии (Wet OB art. 3 lid 1 b). Проценты освобождены, если начисляются отдельно по указанной ставке.
- Обязательных электронных счетов между компаниями сейчас нет: PDF законен при согласии покупателя. Правительство планирует обязательный e-factuur с 01.07.2030 (законопроект ещё не внесён).

Три главных риска продавца:
1. **Нет реестровой защиты.** Покупатель записан в RDW, у него карта (kentekencard) и код перерегистрации (tenaamstellingscode). Добросовестный покупатель у него приобретает машину (BW 3:86) — продавец теряет собственность.
2. **Нет самопомощи.** Без согласия покупателя машину забирают только через суд (kort geding, бевел по 7:91) и судебного исполнителя (gerechtsdeurwaarder, Rv 491). При банкротстве покупателя суд может объявить «период охлаждения» до 2 + 2 месяцев (Fw 63a).
3. **Обязательный взаимозачёт (7:92).** Продавец не может оставить себе и машину, и все платежи; излишек возвращается покупателю. Плюс НДС-корректировки у обеих сторон (Wet OB art. 29).

---

## 2. Параметры

```json
{
  "country": "NL",
  "language": "nl",
  "currency": "EUR",
  "vatStandardBps": 2100,
  "vatOnWholePriceAtHandover": true,
  "vatOnWholePriceAtHandoverNote": "Wet OB 1968 art. 3 lid 1 onderdeel b: afgifte по договору huurkoop — поставка товара. Stcrt. 2023, 17200, п. 3.2.2 и 3.4.1: НДС со всей суммы в начале. Налог возникает при выставлении счёта (art. 13 lid 1 a), не позже получения оплаты (lid 2); счёт — не позже 15-го числа следующего месяца (art. 34g), на предоплату — до срока её оплаты.",
  "interestVat": "exempt",
  "interestVatNote": "Wet OB art. 11 lid 1 onderdeel j 1°. Условия (Stcrt. 2023, 17200, п. 3.4.1): процентная часть выставляется отдельно и рассчитывается за период по конкретно согласованной ставке. Иначе проценты — часть цены и облагаются 21 %.",
  "specialActAppliesB2B": true,
  "specialActNote": "BW 7:84–7:100 (Goederenkrediet) применяется и между компаниями (7:97, 7:99; MvT 34442 nr. 3), но для B2B диспозитивен; императивен для всех только 7:92 (art. 7:98). Условие: хотя бы один взнос позже 3 месяцев после передачи (7:84 lid 3 a). Прежний BW 7A:1576–1576x отменён с 01.01.2017.",
  "lawName": "Burgerlijk Wetboek Boek 7, Titel 2B Goederenkrediet (artikelen 7:84–7:100); Boek 3 art. 3:92 (eigendomsvoorbehoud)",
  "lawRef": "BW 7:84–7:100, ingevoerd bij wet van 05.10.2016, Stb. 2016, 360 (in werking 01.01.2017)",
  "writtenFormRequired": true,
  "writtenFormNote": "7:86 lid 1: договор заключается на бумаге или ином долговременном носителе; должен содержать кредитную сумму, план погашения и условия об оговорке собственности (lid 3); иначе huurkoop считается рассрочкой БЕЗ оговорки (lid 5). Для B2B норма диспозитивна, но без этих условий оговорку легко потерять — соблюдать всегда.",
  "certifiedDateOrNotaryRequired": false,
  "titleRetentionRegistration": "none",
  "titleRetentionRegistrationNote": "Реестра оговорок нет. Kentekenregister (RDW) показывает только tenaamgestelde. Verstrekkingsvoorbehoud (блокировка выдачи кода перерегистрации) доступен только аккредитованным лизинговым/финансовым компаниям (RDW-erkenning 'Voorbehoud en verplichtingen').",
  "repossessionThresholds": [],
  "suggestedContractThresholds": [
    {
      "daysLate": 60,
      "shareOfPriceBps": null,
      "minInstalmentsOverdue": 1,
      "note": "Взнос просрочен не меньше двух месяцев (при ежемесячных взносах это обычно два неоплаченных взноса), и после письменного требования (ingebrekestelling) с 14-дневным сроком долг не погашен. Образец — потребительская норма 7:77 lid 1 onder c 1°, взята добровольно."
    },
    {
      "daysLate": 14,
      "shareOfPriceBps": null,
      "minInstalmentsOverdue": 1,
      "note": "Просрочен последний взнос (slottermijn) или весь остаток, и истёк 14-дневный срок из письменного требования."
    }
  ],
  "selfHelpRepossessionAllowed": false,
  "selfHelpNote": "Добровольная выдача по письменному заявлению продавца расторгает договор (7:90). Без согласия — суд и gerechtsdeurwaarder. Запрета самоуправства в виде одной статьи нет; вывод — по общей системе и практике, не подтверждено практикой.",
  "enforcementAuthority": "Gerechtsdeurwaarder (Rv art. 491 — исполнение выдачи движимой вещи) по решению суда, в том числе kort geding у voorzieningenrechter (Rv 254) или bevel tot teruggave bij voorraad (BW 7:91); обеспечительный арест для выдачи — beslag tot afgifte (Rv 730)",
  "settlementMandatory": true,
  "settlementNote": "BW 7:92 lid 1: полный взаимозачёт, если сторона после расторжения оказалась бы в лучшем положении, чем при исполнении; императивно и в B2B (7:98). lid 2: покупатель всегда может требовать оценки машины судом. Покупатель удерживает машину, пока ему не вернут причитающееся (7:94).",
  "earlyRepaymentRight": true,
  "earlyRepaymentNote": "Общая норма: срок считается установленным в пользу должника, досрочная оплата не является неосновательной (BW 6:39). Для процентного долга закреплено договором; потребительские правила о досрочном погашении к B2B не применяются.",
  "registerShowsOwnerAndKeeper": false,
  "registrationAuthority": "RDW (Dienst Wegverkeer), kentekenregister",
  "registrationDeadlineDays": 7,
  "registrationDeadlineNote": "Kentekenreglement art. 26 lid 2: новый eigenaar или houder просит о tenaamstelling в течение недели; прежний tenaamgestelde «terstond» передаёт kentekencard и tenaamstellingscode (lid 1). Подаёт покупатель (houder по WVW 1994 art. 1 lid 1 p 1°).",
  "liabilityInsuranceBy": "keeper",
  "liabilityInsuranceNote": "WAM art. 2 lid 1 и lid 2 onder a: при huurkoop обязанность застраховать лежит на huurkoper (houder) и на том, на кого машина зарегистрирована — то есть на покупателе.",
  "eInvoicingMandatory": false,
  "eInvoicingNote": "Wet OB art. 35b lid 1: электронный счёт — только с согласия получателя; PDF от платформы от имени продавца законен (art. 34c lid 1 — счёт может выставить третье лицо от имени продавца). Кабинет (новость Rijksoverheid 11.09.2026) планирует обязательный e-factuur B2B с 01.07.2030 и отчётность с 01.07.2031 — законопроект ещё не внесён, ожидается летом 2027.",
  "defaultInterestRule": "Wettelijke handelsrente, BW 6:119a + 6:120 lid 2: ставка ECB + 8 п.п.; с 01.07.2026 — 10,4 % годовых; капитализация раз в год (6:119a lid 3); наступает со дня после срока без напоминания; договорная ставка допустима (6:119a lid 9, 6:119 lid 3); минимум 40 EUR внесудебных расходов (6:96 lid 4)",
  "platformFlowUsable": "with-changes"
}
```

---

## 3. Правовая основа

### 3.1. Применимое право — подтверждено

- **BW 7A:1576–1576x отменены.** XML Книги 7A: все статьи 1576–1576x имеют статус «vervallen», источник Stb. 2016, 360, вступление 01.01.2017; раздел назывался «Vijfde titel A. Van koop en verkoop op afbetaling». — https://wetten.overheid.nl/jci1.3:c:BWBR0006000&artikel=1576
- **Новый режим: BW 7:84–7:100 (Titel 2B Goederenkrediet, afdeling 1 — движимые вещи, не регистровые).**
  - 7:84 lid 1–2: goederenkrediet — договор о предоставлении пользования движимой вещью в кредит на срок больше трёх месяцев; к нему относятся «de koop op afbetaling, de huurkoop». lid 3 a: koop op afbetaling (купля-продажа в рассрочку) — цена платится частями, «waarvan ten minste een termijn later verschijnt dan drie maanden nadat de verkochte zaak aan de koper is afgeleverd». lid 3 b: **huurkoop** (купля-продажа в рассрочку с сохранением собственности) — «de koop op afbetaling waarbij de verkoper zich de eigendom van de afgeleverde zaak voorbehoudt». lid 3 e: kredietsom (кредитная сумма) — наличная цена минус наличные платежи. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=84
  - 7:85 — при одновременном применении потребительского раздела 2A приоритет у 2A (для B2B не важно).
  - 7:86 — форма и содержание (см. 3.2).
  - 7:87 — покупатель пользуется вещью до перехода собственности; пока он не собственник, не вправе менять устройство вещи и передавать пользование другим. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=87
  - 7:88 — отчуждение вещи продавцом не вредит покупателю; права продавца можно уступить.
  - 7:90–7:95 — расторжение, возврат, взаимозачёт, выкуп (см. 3.3–3.4).
  - **7:97**: «Indien een overeenkomst van goederenkrediet is gesloten tussen een kredietgever die handelt in de uitoefening van een beroep of bedrijf en een kredietnemer die een natuurlijk persoon is en handelt voor doeleinden die buiten zijn bedrijfsactiviteiten of beroepsactiviteiten vallen, kan niet ten nadele van de kredietnemer van de bepalingen van deze afdeling worden afgeweken» — императивность только для потребителя. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=97
  - **7:98**: «Van artikel 92 kan niet ten nadele van de kredietnemer worden afgeweken» — для всех, включая компании. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=98
  - 7:99 прямо говорит о договоре goederenkrediet, «die niet is gesloten tussen een kredietgever en een kredietnemer als bedoeld in artikel 97» — подтверждает, что раздел применяется и не к потребителям.
- **Пояснительная записка (Kamerstukken II 34442, nr. 3):** «Voor wat betreft bedrijfskrediet betekent de nieuwe regeling een vermindering van dwingend recht. De huidige artikelen 7A:1576–1576x zijn immers ook voor bedrijven van dwingend recht, terwijl de daarvoor in de plaats komende regeling van het goederenkrediet, anders dan voor consumentenkrediet, voor bedrijven niet dwingend is (artikel 7:97)… Verder is de belangrijke regel van artikel 7:92… ook voor krediet aan bedrijven dwingend». К ст. 98: прежний 7A:1576t о полном зачёте «gold dwingendrechtelijk voor alle huurkoop gevallen»; отказ от него и для компаний «kan… tot moeilijk aanvaardbare resultaten leiden». — https://zoek.officielebekendmakingen.nl/kst-34442-3.html
- **Вывод (моё толкование, подтверждено текстом 7:97–7:99 и MvT):** специальный закон применяется к B2B-huurkoop, но кроме 7:92 стороны могут договориться иначе. Если в графике нет ни одного взноса позже трёх месяцев после передачи (N ≤ 3), это не huurkoop, а обычная купля-продажа с оговоркой (BW 3:92, 7:9).
- Потребительский раздел 2A (7:57–7:83) к компаниям не применяется: kredietovereenkomst — это кредит «aan een consument» (7:57 lid 1 c). — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=57
- **Лицензия AFM не нужна:** Wft 2:60 запрещает «krediet aan te bieden» без лицензии, но «aanbieden» определено как предложение договора «met een consument» (Wft 1:1). — https://wetten.overheid.nl/jci1.3:c:BWBR0020368&artikel=2:60 , https://wetten.overheid.nl/jci1.3:c:BWBR0020368&artikel=1:1
- **Оговорка о сохранении собственности (eigendomsvoorbehoud), BW 3:92:** lid 1 — продавец считается обязавшимся передать вещь под отлагательным условием оплаты; lid 2 — оговорка действительна только для требований по этой поставке (и по связанным работам и неисполнению) — «расширенная» оговорка на чужие долги ничтожна в этой части; lid 3 — условие считается наступившим, если продавец удовлетворён иначе или **если истекла исковая давность по цене**. — https://wetten.overheid.nl/jci1.3:c:BWBR0005291&boek=3&artikel=92
- Передача при оговорке = передача вещи «in de macht van de koper» (7:9 lid 3). — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=9
- Обязанность покупателя своевременно заявить о дефекте (klachtplicht), 7:23 lid 1; иск по дефекту — 2 года после заявления (lid 2). — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=23
- Общие условия (algemene voorwaarden), BW 6:231 ff.: шаблон платформы — типовые условия; оспорить «неразумно обременительный» пункт не могут крупные компании (6:235 lid 1 — опубликовавшие отчётность или с 50+ работниками). Мелкий покупатель может. — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=231 , https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=235
- Разумность и справедливость (redelijkheid en billijkheid) могут исключить применение договорного правила (6:248 lid 2). — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=248

Императивные нормы для B2B: 3:92 lid 2 (объём оговорки); 7:92 через 7:98 (полный взаимозачёт); 6:96 lid 4 (не меньше 40 € внесудебных расходов в пользу кредитора); 6:119a lid 6 (см. 3.10); Fw 38a, 63a (банкротство).

### 3.2. Форма и регистрация — подтверждено

- 7:86 lid 1: «De overeenkomst van goederenkrediet wordt op papier of op een andere duurzame drager aangegaan». lid 2: каждой стороне — экземпляр. lid 3: обязательно указать всю кредитную сумму и план регулярного погашения; при оговорке — условия об оговорке и о переходе собственности. lid 4: при рассрочке — всю согласованную цену. **lid 5: если в договоре huurkoop нет условий об оговорке и переходе собственности, он считается рассрочкой без оговорки.** — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=86
- Для B2B 7:86 диспозитивен (7:97), но MvT прямо ожидает, что кредиторы будут его соблюдать. Шаблон соблюдает.
- Нотариус и удостоверенная дата не нужны. Подпись — любая; квалифицированная электронная подпись допустима.
- Реестра оговорок нет. Регистрируется только непосессорный залог (bezitloos pandrecht, 3:237 — заверенный или зарегистрированный акт), но продавцу-собственнику залог на свою вещь не нужен. — https://wetten.overheid.nl/jci1.3:c:BWBR0005291&boek=3&artikel=237
- **Добросовестное приобретение:** BW 3:86 lid 1 — передача движимой вещи неуправомоченным лицом действительна, если приобретение возмездное и приобретатель добросовестен. — https://wetten.overheid.nl/jci1.3:c:BWBR0005291&boek=3&artikel=86 . Какая проверка требуется от покупателя подержанного грузовика (запрос в RDW, кредитный реестр), — судебная практика не прочитана, **не подтверждено**.
- **Банкротство покупателя (Faillissementswet):**
  - Fw 38a: если банкрот — huurkoper, «kan zowel de curator als de verkoper de huurkoop… ontbonden verklaren»; последствия как при расторжении за неисполнение; остаток продавец заявляет как обычный кредитор. — https://wetten.overheid.nl/jci1.3:c:BWBR0001860&artikel=38a
  - Fw 237a — то же при отсрочке платежей (surseance). — https://wetten.overheid.nl/jci1.3:c:BWBR0001860&artikel=237a
  - Fw 63a: судья-комиссар может объявить afkoelingsperiode (период охлаждения) до двух месяцев с одним продлением ещё на два, когда нельзя без его разрешения истребовать вещи, находящиеся у банкрота. — https://wetten.overheid.nl/jci1.3:c:BWBR0001860&artikel=63a
  - Вывод: письменный договор с оговоркой, подписанный до передачи, даёт продавцу право собственника (истребовать вещь, а не делить массу), но с задержкой до 4 месяцев.

### 3.3. Просрочка и возврат — подтверждено (нормы), практика не подтверждена

- Законных порогов для B2B нет. Потребительский образец (7:77 lid 1 c 1°): досрочное истребование только если потребитель «ten minste twee maanden achterstallig is in de betaling van een vervallen termijnbedrag, na in gebreke te zijn gesteld»; 7:81 lid 2: у потребителя нельзя истребовать вещь, если погашено больше 3/4 кредитной суммы. Для B2B не обязательно. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=77 , https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=81
- Расторжение: любая неисправность даёт право расторгнуть договор, если она не слишком незначительна (6:265 lid 1); право возникает при просрочке (verzuim) (lid 2). Просрочка наступает без напоминания, если истёк срок платежа (6:83 a). Расторжение — письменным заявлением или судом (6:267). — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=265 , https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=83 , https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=267 . Письменное требование с разумным сроком — 6:82. — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=82
- **7:90 lid 1:** выдача вещи по письменному заявлению кредитора о том, что он требует её назад из-за неисполнения, **расторгает** договор (если кредитор вправе требовать по договору). lid 2: применяются 6:265 lid 2, 6:266, 6:267 lid 1. MvT: «buitengerechtelijke ontbinding alleen plaatsvindt als het inderdaad tot afgifte komt… in beginsel… vrijwillige afgifte». — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=90
- **7:91:** в иске о расторжении или возврате продавец может получить судебный приказ о возврате «bij voorraad», если у него есть достаточный интерес в немедленной мере. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=91
- 7:93: в решении о возврате суд по требованию включает приказ о возврате и по требованию стороны устанавливает денежную стоимость вещи; исполнять можно и как взыскание этой суммы. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=93
- Принудительный порядок: kort geding у voorzieningenrechter (Rv 254) — https://wetten.overheid.nl/jci1.3:c:BWBR0001827&artikel=254 ; обеспечительный арест для выдачи (beslag tot afgifte, Rv 730) — https://wetten.overheid.nl/jci1.3:c:BWBR0001827&artikel=730 ; исполнение: «de deurwaarder de zaak onder zich neemt en afgeeft» взыскателю (Rv 491 lid 2) — https://wetten.overheid.nl/jci1.3:c:BWBR0001827&artikel=491
- Самопомощь: отдельной статьи-запрета я не нашёл; закон строит возврат без согласия только через суд и деурвардера (7:90 — только добровольная выдача). Вывод о недопустимости самовольного изъятия — **моё толкование, практикой не подтверждено**. Распространённое в нидерландских условиях право продавца «забрать вещь» не включаю (раздел 7).

### 3.4. Расчёт при возврате — подтверждено

- **7:92 lid 1:** «Indien een der partijen bij ontbinding van de kredietovereenkomst wegens een tekortkoming van de kredietnemer… in een betere vermogenstoestand zou geraken dan bij het in stand blijven van de kredietovereenkomst, vindt volledige verrekening plaats.» lid 2: условие, по которому стоимость возвращённой вещи определяет продавец, не лишает покупателя права на оценку судом. Императивно и в B2B (7:98). MvT: правило защищает от того, чтобы продавец «niet alleen de zaak terugneemt, maar ook alle betaalde termijnen mag behouden»; на него может ссылаться и продавец. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=92
- Общие последствия расторжения: обязанность вернуть полученное (6:271), стоимость, если вернуть нельзя (6:272), убытки от расторжения (6:277). — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=271 , https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=277
- 7:94: если покупателю причитается возврат, он может удерживать вещь, пока ему не заплатят или не дадут обеспечение. — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=94
- **Выкуп (inlossing), 7:95:** если покупатель в течение 14 дней после выдачи вещи оплатит всю просроченную на этот момент сумму, продавец возвращает вещь, расторжение отменяется. При повторной выдаче — нужно заплатить ещё и остаток кредитной суммы с процентами. Суд может исключить правило при разумном интересе продавца. Для B2B диспозитивно; в шаблоне сохранено (как в финской модели). — https://wetten.overheid.nl/jci1.3:c:BWBR0005290&boek=7&artikel=95
- **Вывод:** расчёт = требование продавца (просроченные взносы, остаток кредитной суммы, проценты по день возврата, расходы, убытки) минус стоимость возвращённой машины; излишек — покупателю. Это соответствует 7:92, но формулу должен подтвердить юрист.

### 3.5. Досрочное погашение — подтверждено (норма), применение к процентам — договором

- 6:39 lid 1: если установлен срок, предполагается, что он лишь не позволяет требовать исполнения раньше; lid 2: оплата до срока не является неосновательной. — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=39
- Порядок зачисления платежа: расходы → наступившие проценты → основной долг (6:44); кредитор может отказать в полном погашении без процентов и расходов (6:44 lid 3). — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=44
- Потребительское право на досрочное погашение к B2B не применяется. В шаблоне: право досрочной оплаты, проценты только по день оплаты, без компенсации.

### 3.6. НДС (omzetbelasting / btw) — подтверждено, кроме возврата

- Huurkoop = поставка товара при передаче: Wet OB art. 3 lid 1 onderdeel b — «de afgifte van goederen ingevolge een overeenkomst van huurkoop». — https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=3
- Постановление Минфина «Besluit heffing omzetbelasting bij leasing» (28.06.2023, Stcrt. 2023, 17200), п. 3.2.2: если лизингополучатель получает собственность не позже последнего платежа, это huurkoop, и «op het moment van afgifte… is dan sprake van een levering». П. 3.4.1: налог — «aan het begin… over het totale bedrag»; процентная часть — отдельная освобождённая услуга кредита, если (a) она выставляется отдельно и (b) рассчитывается за период по конкретно согласованной ставке (art. 11 lid 1 j 1°). — https://zoek.officielebekendmakingen.nl/stcrt-2023-17200.pdf
- Ставка 21 % — art. 9 lid 1. — https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=9
- Момент налога: art. 13 lid 1 a — при выставлении счёта (или когда его нужно было выставить); lid 2 — не позже получения оплаты. Срок счёта — до 15-го числа следующего месяца; на предоплату — до срока её оплаты (art. 34g). — https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=13 , https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=34g
- Вычет у покупателя: по надлежащему счёту в периоде декларации (art. 15 lid 1 a). — https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=15
- Освобождение кредита: art. 11 lid 1 onderdeel j 1° — «het verlenen van en de bemiddeling inzake krediet». — https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=11
- Маржинальная схема: art. 28b — только wederverkoper (перепродавец) подержанных товаров, купленных без НДС-вычета (lid 2). Перевозчик, продающий свой тягач, не может её применять. Текст пометки в счёте я не проверял (**не подтверждено**; в шаблоне — «Bijzondere regeling – gebruikte goederen» по формулировке Директивы).
- Освобождённая продажа: art. 11 lid 1 onderdeel r — вещь использовалась только для освобождённой деятельности и вычета не было.
- Малые предприниматели (KOR): art. 25 ff.
- Счёт: обязанность выставить — art. 34c lid 1 a, **в том числе «in zijn naam en voor zijn rekening… door een derde»** (это основание для счетов платформы); на предоплату — lid 1 d. Реквизиты — art. 35a (дата, номер, btw-номера, имена и адреса, описание, дата поставки или предоплаты, база по ставкам, ставка, сумма налога). — https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=34c , https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=35a
- **Электронные счета:** art. 35b lid 1 — «Elektronische facturering wordt toegepast behoudens aanvaarding door de afnemer». Обязательной системы нет; **PDF платформы — законный счёт сейчас, при согласии покупателя (записано в договоре).** — https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=35b . План: новость правительства от 11.09.2026 — e-factuur для B2B (внутренних и между странами ЕС) с 01.07.2030, отчётность по внутренним сделкам с 01.07.2031, KOR освобождены; законопроект ещё разрабатывается, в парламент — ориентировочно летом 2027. — https://www.rijksoverheid.nl/actueel/nieuws/2026/09/11/kabinet-kiest-voor-invoering-e-facturatie-en-rapportage-voor-bedrijven ; KVK: обязательность «als het wetsvoorstel wordt aangenomen» — https://www.kvk.nl/geldzaken/e-facturatie-komt-eraan/
- Возврат при расторжении: art. 29 lid 1 — при «ontbinding» или неоплате база уменьшается, у продавца право на возврат налога; lid 2 — при неоплате не позже 1 года после наступления срока; lid 7 — покупатель, вычевший НДС, должен вернуть его пропорционально, если не заплатит или получит деньги назад (в любом случае через год после срока). — https://wetten.overheid.nl/jci1.3:c:BWBR0002629&artikel=29 . Как именно считать базу при возврате машины с зачётом по 7:92 (уменьшение базы vs обратная поставка покупателя продавцу), — **не подтверждено**, нужен belastingadviseur.

### 3.7. Регистрация транспортного средства — подтверждено

- Орган: RDW (Dienst Wegverkeer), kentekenregister. Машина на дороге должна быть внесена в реестр и «tenaamgesteld» (зарегистрирована на имя) — WVW 1994 art. 47. — https://wetten.overheid.nl/jci1.3:c:BWBR0006622&artikel=47
- WVW 1994 art. 1 lid 1 onderdeel p: **houder** (держатель) — тот, кто владеет машиной «1°. op grond van een overeenkomst van huurkoop onder zich heeft» или иначе в длительном пользовании не как собственник. Lid 3: тот, на кого выдан номер, считается для целей закона «eigenaar of houder». — https://wetten.overheid.nl/jci1.3:c:BWBR0006622&artikel=1
- Номер и документ выдаются собственнику ИЛИ держателю (WVW art. 36). — https://wetten.overheid.nl/jci1.3:c:BWBR0006622&artikel=36
- **Реестр показывает одно имя** (tenaamgestelde). Kentekenreglement art. 26: прежний tenaamgestelde, перестав быть собственником или держателем, «terstond» передаёт kentekencard и tenaamstellingscode новому; новый собственник или держатель **в течение недели** просит о tenaamstelling. — https://wetten.overheid.nl/jci1.3:c:BWBR0006951&artikel=26
- RDW: «U ontvangt geen tenaamstellingscode als uw voertuig eigendom is van een lease- of financieringsmaatschappij. De lease- of financieringsmaatschappij ontvangt de tenaamstellingscode.» — https://www.rdw.nl/het-kentekenbewijs/over-het-kentekenbewijsdocument . Это делается через verstrekkingsvoorbehoud (VVB) — https://www.rdw.nl/zakelijke-partners/erkende-bedrijven/voor-leasemaatschappijen/na-tenaamstelling-verstrekkingsvoorbehoud-maken . Получить его можно только с аккредитацией «Voorbehoud en verplichtingen»: «Als lease- of financieringsmaatschappij kunt u bij ons de erkenning… aanvragen»; в выписке KvK деятельность должна быть лизинг или финансирование транспорта; нужна базовая аккредитация и справка о поведении (VOG); пошлины 69,50 € + 355,50 €/год и др. — https://www.rdw.nl/zakelijke-partners/erkende-bedrijven/voor-leasemaatschappijen/erkenning-voorbehoud-en-verplichtingen-aanvragen
- **Вывод:** обычный продавец-перевозчик не получит VVB. Машина регистрируется на покупателя; у продавца не остаётся документа, без которого нельзя перерегистрировать машину. Финский шаг «продавец остаётся записан собственником» в Нидерландах невозможен.
- После полной оплаты: держатель становится собственником; регистрационных действий нет. При возврате машины: покупатель передаёт kentekencard и код, продавец регистрирует машину на себя в течение недели (Kr art. 26).
- Налог на транспорт (motorrijtuigenbelasting) платит тот, на кого машина зарегистрирована — Wet MRB 1994 я не читал, **не подтверждено**.

### 3.8. Страхование — подтверждено

- WAM art. 2 lid 1: обязаны застраховать «De bezitter van een motorrijtuig en degene op wiens naam dit in het kentekenregister is ingeschreven». Lid 2 onder a: вместо владельца (bezitter) обязанность несёт держатель, который «het motorrijtuig op grond van een overeenkomst van huurkoop onder zich heeft». Значит, при huurkoop — покупатель (и как houder, и как tenaamgestelde). Lid 4: обязанность приостановлена, пока действует страховка, заключённая другим. — https://wetten.overheid.nl/jci1.3:c:BWBR0002415&artikel=2
- Каско: указание продавца как выгодоприобретателя — рыночная практика (оговорка в пользу собственника); норму BW 7:925 ff. о страховании чужого интереса я не читал — **не подтверждено**.

### 3.9. Транспортная лицензия — подтверждено частично

- Wet wegvervoer goederen art. 2.5 lid 1: перевозчику запрещены коммерческие перевозки без communautaire vergunning (Eurovergunning); lid 2 — в машине должна быть заверенная копия. Art. 2.7: копию нельзя передавать третьим лицам. — https://wetten.overheid.nl/jci1.3:c:BWBR0024800&artikel=2.5 , https://wetten.overheid.nl/jci1.3:c:BWBR0024800&artikel=2.7
- Выдаёт NIWO. Разъяснение NIWO (март 2026): на машины выдаются пронумерованные vergunningbewijzen (заверенные копии); предприятие указывает номера машин; «Staat een kenteken niet op naam van de eigenaar van de eenmanszaak, een vennoot van de V.o.f. of de onderneming, dan dient met een huur- of lease-overeenkomst aangetoond te worden dat de onderneming over het voertuig beschikt»; номера ведутся в онлайн-реестре машин (voertuigregister); копия стоит 27 €; финансовая состоятельность 9 000 € на первую машину и 5 000 € на каждую следующую. — https://www.niwo.nl/download/2026-03-niwo-toelichting-aanvraag-eurovergunning.pdf/427ef6dd560e04999397ca96e9e54bf9
- При huurkoop машина зарегистрирована на покупателя, поэтому договор прикладывать не нужно; покупатель вносит номер в реестр NIWO и получает копию. Регламент (ЕС) 1071/2009, ст. 5 п. 1 e, прямо допускает машины по договору huurkoop (прочитан при работе над de.md, здесь не перепроверялся).

### 3.10. Проценты за просрочку — подтверждено

- BW 6:119a lid 1: по торговому договору (между предпринимателями или юрлицами) — wettelijke rente со дня после согласованного срока оплаты, без напоминания. Lid 3: раз в год проценты прибавляются к сумме. Lid 9: с законными процентами приравнивается иная согласованная ставка. — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=119a
- 6:120 lid 2: ставка = ставка рефинансирования ECB, действующая перед 1-м днём полугодия, + 8 п.п. — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=120
- Rijksoverheid: «De wettelijke rente voor handelstransacties is sinds 1 juli 2026 10,4%». — https://www.rijksoverheid.nl/onderwerpen/schulden/vraag-en-antwoord/hoogte-wettelijke-rente
- 6:119 lid 3: согласованная более высокая ставка продолжает начисляться при просрочке. — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=119
- 6:96 lid 4: по торговому договору внесудебные расходы на взыскание — не меньше 40 €, без напоминания со дня после срока; ухудшить для кредитора нельзя. — https://wetten.overheid.nl/jci1.3:c:BWBR0005289&boek=6&artikel=96
- **Сроки оплаты, 6:119a lid 5–6:** срок оплаты больше 60 дней — только если прямо записан и не явно несправедлив к кредитору; **lid 6: если должник — крупное юрлицо, а кредитор — малое предприятие, срок больше 30 дней ничтожен.** Применяется ли это к графику рассрочки (Директива 2011/7 оговаривает, что не мешает рассрочке), я не проверил — **не подтверждено**, раздел 7.

### 3.11. Удалённая блокировка — не подтверждено

- Нормы или судебного решения о блокировке двигателя продавцом за неоплату в Нидерландах я не нашёл (поиск по rechtspraak.nl не дал результатов, сам сайт отклонил запрос). Сам факт, что закон даёт продавцу только добровольную выдачу (7:90) или суд (7:91, Rv 491), говорит против использования блокировки как средства взыскания. **Вывод:** пункт о блокировке — только как в финском шаблоне (кража; согласие покупателя в данный момент).

### 3.12. Валюта и оформление — практика, нормой не закреплено

- Евро. Суммы: `€ 12.345,67` (точка — тысячи, запятая — десятичные). Даты: `25-11-2026` или `25 november 2026`.
- Идентификаторы: номер KvK (8 цифр, Handelsregister), btw-identificatienummer (`NL123456789B01`; обязателен в счёте — art. 35a lid 1 c), RSIN. Правовые формы: B.V., N.V., V.O.F., C.V., eenmanszaak.
- Стиль договора: «Ondergetekenden: … hierna: "Verkoper"… Partijen komen als volgt overeen:», статьи «Artikel 1», ссылки «artikel 7:92 BW», «artikel 3 lid 1 onderdeel b Wet OB 1968».

### 3.13. Давность и хранение — подтверждено

- Требование об исполнении договора — 5 лет со дня после наступления срока (3:307 lid 1); проценты и периодические платежи — 5 лет (3:308). — https://wetten.overheid.nl/jci1.3:c:BWBR0005291&boek=3&artikel=307 , https://wetten.overheid.nl/jci1.3:c:BWBR0005291&boek=3&artikel=308
- **Важно:** с истечением давности по цене оговорка исчезает — собственность переходит к покупателю (3:92 lid 3). Продавцу нужно прерывать давность (письменное требование) по каждому просроченному взносу.
- Хранение: налоговые документы, в том числе договор и счета, — 7 лет (AWR art. 52 lid 4). — https://wetten.overheid.nl/jci1.3:c:BWBR0002320&artikel=52

---

## 4. Отличия от финской схемы по шагам

**Шаг 1. Объявление, оферта, условия.**
- Только компании и ИП, действующие в рамках бизнеса. Если покупатель — физлицо вне бизнеса, применяются потребительские правила (7:57 ff., 7:97) и нужна лицензия AFM (Wft 2:60) — платформа такую сделку проводить не должна.
- **Если N ≤ 3** (все взносы в течение трёх месяцев после передачи), это не huurkoop (7:84 lid 3 a) — договор остаётся куплей-продажей с оговоркой (3:92), но ссылки на 7:84 ff. надо убрать. Проще: в Нидерландах требовать N ≥ 4 или показывать предупреждение.
- Режимы НДС: 21 %; маржинальная схема (только wederverkoper, art. 28b); освобождение art. 11 lid 1 r; KOR.
- Проценты — отдельной строкой с годовой ставкой, иначе НДС 21 % на них.
- Пороги — договорные (см. JSON). Калькулятор показывает: «право расторгнуть и потребовать машину — после 2 месяцев просрочки взноса и 14 дней после письменного требования».

**Шаг 2. Договор.**
- Письменный (бумага или электронный документ) с обязательным составом 7:86: кредитная сумма, план погашения, условия оговорки и перехода собственности, полная цена. Без условий об оговорке договор превращается в рассрочку без оговорки (7:86 lid 5) — PDF-генератор не должен позволять удалить ст. 5.
- Подпись до передачи. Квалифицированная ЭП допустима, не обязательна.
- Нельзя обещать, что шаблон «гарантирует возврат машины»: это типовые условия (6:231 ff.).

**Шаг 3. Первый счёт.**
- Один счёт на всю поставку: цена нетто, 21 %, итог; сначала оплачивается аванс + весь НДС, затем передача. Счёт датировать днём передачи (или выставить счёт на предоплату и затем итоговый) — момент налога зависит от даты счёта (art. 13). Порядок подтвердить у belastingadviseur.
- PDF законен при согласии покупателя (art. 35b) — согласие записано в договоре. С 01.07.2030 (если закон примут) — только EN 16931/Peppol; продукт должен быть к этому готов.
- Нельзя обещать подачу счёта в налоговую — такой системы пока нет.

**Шаг 4. Передача и регистрация.**
- Машина регистрируется на покупателя как houder (Kr art. 26 — в течение недели). Продавец передаёт kentekencard и tenaamstellingscode. **Продавец не «остаётся записан собственником»**: экран статуса — «зарегистрирована на покупателя (houder); собственник по договору — продавец; в реестре не отражено».
- Покупатель до передачи оформляет WA-страховку (WAM art. 2 lid 2 a) и каско с оговоркой в пользу продавца; вносит номер в voertuigregister NIWO.
- Нельзя обещать, что продавец защищён реестром.

**Шаг 5. Ежемесячные взносы, напоминания, пороги.**
- Ежемесячный документ — termijnnota (требование платежа) без НДС со ссылкой на номер первого счёта; проценты — отдельной строкой «vrijgesteld van btw, art. 11 lid 1 onderdeel j 1° Wet OB 1968».
- Просрочка — автоматически со дня после срока (6:83 a, 6:119a). Напоминание может включать 10,4 % (пересчёт 1 января и 1 июля) и 40 € (6:96 lid 4).
- Уведомление продавцу о пороге: «можно направить ingebrekestelling с 14-дневным сроком; после него — письменное заявление о расторжении и требование выдачи (7:90). Без согласия покупателя — через суд». Платформа может подготовить оба письма.
- Напоминать продавцу о давности (5 лет, 3:307/3:308) и о том, что истечение давности уничтожает оговорку (3:92 lid 3).
- Нельзя предлагать блокировку двигателя или изъятие без согласия.

**Шаг 6. Завершение.**
- Полная оплата: собственность переходит автоматически; регистрация не меняется. Продавец письменно подтверждает переход.
- Возврат: продавец отмечает окончание продажи; счета прекращаются. Расчёт — по 7:92 (полный взаимозачёт), покупатель может удерживать машину до выплаты ему излишка (7:94) и выкупить её в 14 дней (7:95). НДС корректируется по art. 29 Wet OB (не через счёт покупателя, как в Финляндии); формулу калькулятора «V × (1 + t)» для Нидерландов не применять без belastingadviseur. Машину перерегистрируют на продавца в течение недели.

---

## 5. Шаблон договора (нидерландский)

<!--
RAHTIS · Model: huurkoopovereenkomst bedrijfsvoertuig tussen ondernemingen (Nederland)
Versie 0.1 · 25.11.2026 · CONCEPT – vóór gebruik te laten toetsen door een advocaat en een belastingadviseur.
Grondslag: BW 3:86, 3:92, 3:307, 3:308; 6:39, 6:44, 6:82, 6:83, 6:96 lid 4, 6:119a, 6:120, 6:231 e.v., 6:265,
6:267, 6:271, 6:277; 7:9 lid 3, 7:23, 7:84–7:100 (in het bijzonder 7:86, 7:87, 7:90–7:95, 7:97, 7:98);
Fw 38a, 63a; Rv 108, 254, 491, 730; Wet OB 1968 art. 3 lid 1 onderdeel b, 9, 11 lid 1 onderdelen j en r,
13, 15, 25, 28b, 29, 34c, 34g, 35a, 35b; Besluit heffing omzetbelasting bij leasing (Stcrt. 2023, 17200);
Wegenverkeerswet 1994 art. 1, 36, 47; Kentekenreglement art. 26; WAM art. 2; Wet wegvervoer goederen art. 2.5;
Wft 1:1, 2:60; AVG (EU) 2016/679; AWR art. 52.

Aanwijzingen voor het platform (geen onderdeel van de overeenkomst):
- [ ] = wordt ingevuld vanuit het RAHTIS-formulier; van de varianten blijft alleen de gekozen variant staan.
- Datumplaceholder [pp.kk.vvvv] = dd-mm-jjjj. Bedragen in de notatie € 12.345,67.
- NIET gebruiken als de koper een consument is (natuurlijk persoon die niet handelt in de uitoefening
  van een beroep of bedrijf): dan gelden titel 7.2A en het dwingende recht van titel 7.2B (art. 7:97 BW)
  en is een AFM-vergunning vereist (art. 2:60 Wft).
- Huurkoop in de zin van art. 7:84 lid 3 BW vereist dat ten minste één termijn later dan drie maanden
  na aflevering vervalt. Bij N ≤ 3 de verwijzingen naar titel 7.2B schrappen.
- Artikel 5 (eigendomsvoorbehoud) mag niet worden verwijderd (art. 7:86 lid 3 en 5 BW).
- Ondertekening vóór aflevering; het tijdstip van aflevering wordt in het afleveringsrapport vastgelegd.
- Maandelijkse termijnnota's vermelden geen btw.
- De drempels in artikel 9.1 zijn contractueel (naar analogie van art. 7:77 lid 1 onder c 1° BW).
-->

# HUURKOOPOVEREENKOMST BEDRIJFSVOERTUIG

> ## DE EIGENDOM VAN HET VOERTUIG GAAT PAS OP DE KOPER OVER WANNEER DE KOOPPRIJS VOLLEDIG IS BETAALD.

Overeenkomst nr. [ ] · Datum [pp.kk.vvvv]

## 1. Partijen

**Verkoper:** [statutaire naam], [rechtsvorm], gevestigd te [ ], ingeschreven in het Handelsregister van de Kamer van Koophandel onder nummer [ ], btw-identificatienummer [ ], bezoekadres [ ], ondernemer voor de omzetbelasting [ja/nee], te dezen rechtsgeldig vertegenwoordigd door [ ], telefoon [ ], e-mail [ ],

hierna: "**Verkoper**",

**Koper:** [statutaire naam], [rechtsvorm], gevestigd te [ ], ingeschreven in het Handelsregister van de Kamer van Koophandel onder nummer [ ], btw-identificatienummer [ ], bezoekadres [ ], recht op aftrek van voorbelasting [ja/nee], Eurovergunning nr. [ ], te dezen rechtsgeldig vertegenwoordigd door [ ], telefoon [ ], e-mail [ ],

hierna: "**Koper**",

hierna gezamenlijk: "**Partijen**".

Verkoper is kredietgever in de zin van artikel 7:84 van het Burgerlijk Wetboek (BW); een derde is bij de financiering niet betrokken.

Koper verklaart deze overeenkomst aan te gaan in de uitoefening van zijn beroep of bedrijf.

Partijen komen als volgt overeen:

## 2. Het voertuig

| | |
|---|---|
| Voertuig | [merk, type] |
| Kenteken | [ ] |
| Voertuigidentificatienummer (VIN) | [ ] |
| Datum eerste toelating | [ ] |
| Kilometerstand bij het sluiten van de overeenkomst | [ ] km |
| Toebehoren | [opsomming, prijs per onderdeel in artikel 4.1 / geen toebehoren] |
| Rechten van derden | [geen / omschrijving] |

2.1 Verkoper verklaart dat hij eigenaar is van het voertuig en de toebehoren, dat daarop geen eigendomsvoorbehoud, pandrecht, beslag of ander recht van een derde rust dat hiervoor niet is vermeld, en dat hij bevoegd is het voertuig op de voorwaarden van deze overeenkomst te verkopen. Verkoper legt vóór ondertekening de kentekencard en een actueel uittreksel uit het kentekenregister aan Koper over.

2.2 Het voertuig is gebruikt en wordt verkocht in de staat die is beschreven in het afleveringsrapport (bijlage 2). Koper dient Verkoper binnen bekwame tijd nadat hij een gebrek heeft ontdekt of redelijkerwijs had behoren te ontdekken, schriftelijk daarvan kennis te geven (artikel 7:23 BW).

## 3. Aflevering

3.1 Wijze van aflevering: [afhalen bij Verkoper / bezorging door Verkoper op het adres [ ]]. Datum van aflevering: [pp.kk.vvvv].

3.2 Het voertuig wordt pas afgeleverd wanneer
1. deze overeenkomst door beide Partijen is ondertekend;
2. de eerste factuur (artikel 4.2) is bijgeschreven op de rekening van Verkoper;
3. Koper heeft aangetoond dat met ingang van de dag van aflevering een WA-verzekering als bedoeld in artikel 7.1 en een cascoverzekering als bedoeld in artikel 7.2 van kracht zijn; en
4. de kentekencard en de tenaamstellingscode tegen ondertekening van het afleveringsrapport aan Koper worden overhandigd, zodat Koper het voertuig overeenkomstig artikel 5.2 op zijn naam kan laten stellen.

3.3 Bij aflevering inspecteren Partijen het voertuig gezamenlijk en ondertekenen zij het afleveringsrapport (bijlage 2), waarin datum en tijdstip van aflevering worden vermeld. Het voertuig is vanaf de aflevering voor risico van Koper.

## 4. Prijs en betaling

### 4.1 Prijs

| | € |
|---|---|
| Koopprijs voertuig (exclusief btw) | [P] |
| Toebehoren, gespecificeerd en geprijsd (exclusief btw) | [L] |
| Omzetbelasting 21% over [P + L] | [V] |
| **Contante prijs (inclusief btw)** | [P + L + V] |
| Aanbetaling, verschuldigd vóór aflevering (omvat de volledige btw van de koop) | [K + V] |
| Kredietsom: restant koopprijs (exclusief btw; artikel 7:84 lid 3 onder e BW) | [P + L − K] |
| Kredietvergoeding: afzonderlijk verschuldigde rente (artikel 4.4) | [bedrag €] / geen rente |
| **Totale koopprijs** (aanbetaling en termijnen 1–[N] tezamen; exclusief de afzonderlijk verschuldigde rente) | [P + L + V] |

In deze overeenkomst zijn de contante prijs en de totale koopprijs bedragen inclusief omzetbelasting. Omdat de rente afzonderlijk wordt betaald, zijn de contante prijs en de totale koopprijs gelijk.

### 4.2 Factuur en omzetbelasting

Verkoper reikt ter zake van de levering van het voertuig één factuur uit over de volledige koopprijs met afzonderlijke vermelding van de omzetbelasting. De aanbetaling, die de volledige omzetbelasting van de koop omvat, is verschuldigd vóór aflevering. De afgifte van het voertuig op grond van deze huurkoopovereenkomst is een levering in de zin van artikel 3, eerste lid, onderdeel b, van de Wet op de omzetbelasting 1968; de omzetbelasting over de volledige koopprijs wordt verschuldigd overeenkomstig artikel 13 van die wet.

Koper aanvaardt dat facturen en termijnnota's elektronisch in pdf-formaat worden uitgereikt (artikel 35b, eerste lid, Wet op de omzetbelasting 1968). Zodra elektronische facturering in een gestructureerd formaat wettelijk verplicht wordt, worden facturen in dat formaat uitgereikt; Koper draagt zorg voor de ontvangst daarvan.

*[Variant B, uitsluitend wederverkoper]* Verkoper is wederverkoper in de zin van artikel 28b van de Wet op de omzetbelasting 1968 en past op deze levering de margeregeling toe. De omzetbelasting wordt niet afzonderlijk op de factuur vermeld; de factuur vermeldt "Bijzondere regeling – gebruikte goederen". Koper kan de in de koopprijs begrepen omzetbelasting niet in aftrek brengen.

*[Variant C]* De levering is vrijgesteld van omzetbelasting op grond van artikel 11, eerste lid, onderdeel r, van de Wet op de omzetbelasting 1968. De factuur vermeldt "vrijgestelde levering, artikel 11, eerste lid, onderdeel r, Wet OB 1968".

*[Variant D]* Verkoper past de kleineondernemersregeling (artikel 25 en volgende van de Wet op de omzetbelasting 1968) toe; in de koopprijs is geen omzetbelasting begrepen.

*In de varianten B–D vervalt de btw-regel in artikel 4.1.*

### 4.3 Termijnen

Looptijd [N] maanden. Aantal termijnen [N].
Termijnen 1–[N−1]: elk € [ ], te voldoen op de [ ]e van iedere maand, voor het eerst op [pp.kk.vvvv].
Slottermijn [N]: € [ ], te voldoen op [pp.kk.vvvv].
De termijnen omvatten geen omzetbelasting, omdat de volledige omzetbelasting van de koop in rekening is gebracht op factuur nr. [ ]. Termijnnota's zijn geen facturen in de zin van artikel 35a van de Wet op de omzetbelasting 1968 en vermelden geen omzetbelasting.
Plan van regelmatige afbetaling: bijlage 1 (artikel 7:86 lid 3 BW).

Partijen komen uitdrukkelijk overeen dat de kredietsom in de hiervoor vermelde termijnen wordt voldaan; de vervaldagen gelden als de overeengekomen uiterste dagen van betaling.

### 4.4 Rente (kredietvergoeding)

*[Variant A]* Over de kredietsom is geen rente verschuldigd.

*[Variant B]* Naast de levering van het voertuig verleent Verkoper Koper krediet. Over de telkens openstaande kredietsom is vanaf de dag van aflevering een vaste rente van [r]% per jaar verschuldigd. De rente wordt per dag berekend (werkelijk aantal dagen / 365), afzonderlijk bij iedere termijn in rekening gebracht en tegelijk met die termijn voldaan. Bij betaling volgens het afbetalingsplan bedraagt de rente in totaal € [ ] (bijlage 1). De kredietverlening is vrijgesteld van omzetbelasting op grond van artikel 11, eerste lid, onderdeel j, onder 1°, van de Wet op de omzetbelasting 1968.

Koper is geen andere rente, kosten of vergoedingen verschuldigd dan in deze overeenkomst vermeld.

### 4.5 Verzuim en wettelijke handelsrente

De vervaldagen zijn fatale termijnen: Koper is zonder ingebrekestelling in verzuim wanneer hij niet uiterlijk op de vervaldag betaalt (artikel 6:83 onder a BW). Over het achterstallige bedrag is Koper vanaf de dag na de vervaldag tot de dag van volledige betaling de wettelijke handelsrente verschuldigd (artikelen 6:119a en 6:120 lid 2 BW). Is de rente volgens artikel 4.4 hoger, dan loopt die rente tijdens het verzuim door.

### 4.6 Vervroegde aflossing

Koper is te allen tijde bevoegd de kredietsom geheel of gedeeltelijk vervroegd af te lossen. Rente volgens artikel 4.4 is slechts verschuldigd tot de dag van ontvangst van de betaling. Een vergoeding voor vervroegde aflossing is niet verschuldigd. Een gedeeltelijke vervroegde aflossing wordt in mindering gebracht op de laatst vervallende termijnen, tenzij Koper anders aangeeft.

### 4.7 Overige kosten

Bij verzuim is Koper een vergoeding voor buitengerechtelijke incassokosten verschuldigd van ten minste € 40 (artikel 6:96 lid 4 BW), en voor het overige de redelijke kosten ter verkrijging van voldoening buiten rechte. Koper draagt daarnaast de noodzakelijke kosten van terugneming, vervoer, taxatie en verkoop van het voertuig in de gevallen van artikel 9. De kosten van de tenaamstelling draagt Koper. Andere kosten worden niet in rekening gebracht.

### 4.8 Toerekening van betalingen

Betalingen van Koper worden uitsluitend toegerekend op vorderingen uit deze overeenkomst, en wel eerst op de kosten, vervolgens op de vervallen rente en ten slotte op de termijnen, te beginnen met de oudste (artikel 6:44 BW).

## 5. Eigendomsvoorbehoud, tenaamstelling en gebruik

5.1 Verkoper behoudt zich de eigendom van het voertuig en de toebehoren voor totdat de totale koopprijs en de rente volgens artikel 4.4 volledig zijn voldaan (artikel 3:92 BW; huurkoop in de zin van artikel 7:84 lid 3 onder b BW). Het voertuig wordt Koper in de macht gesteld (artikel 7:9 lid 3 BW). De eigendom gaat van rechtswege op Koper over op de dag waarop de laatste verschuldigde betaling op de rekening van Verkoper is bijgeschreven. De eigendomsovergang is niet afhankelijk van de voldoening van andere vorderingen dan die uit deze overeenkomst.

5.2 Koper wordt houder van het voertuig in de zin van artikel 1, eerste lid, onderdeel p, onder 1°, van de Wegenverkeerswet 1994. Verkoper overhandigt Koper bij aflevering de kentekencard en de tenaamstellingscode (artikel 26, eerste lid, Kentekenreglement). Koper verzoekt de Dienst Wegverkeer (RDW) uiterlijk binnen een week na aflevering om tenaamstelling op zijn naam (artikel 26, tweede lid, Kentekenreglement) en zendt Verkoper binnen die termijn een bewijs daarvan. Partijen erkennen dat de tenaamstelling op naam van Koper geen bewijs van eigendom is. De motorrijtuigenbelasting en alle overige lasten van het voertuig komen voor rekening van Koper.

5.3 Koper draagt er zorg voor dat het voertuig vóór het eerste gebruik in het beroepsgoederenvervoer is opgenomen in het voertuigregister van de NIWO en dat zich in het voertuig een gewaarmerkte kopie (vergunningbewijs) van zijn Eurovergunning bevindt (artikel 2.5 Wet wegvervoer goederen). Het voertuig staat uitsluitend ter beschikking van Koper.

5.4 Zolang de eigendom niet is overgegaan, is het Koper zonder voorafgaande schriftelijke toestemming van Verkoper niet toegestaan
1. het voertuig te verkopen, te ruilen, te schenken of anderszins te vervreemden;
2. het voertuig te verpanden of anderszins te bezwaren;
3. het voertuig te verhuren, uit te lenen of anderszins het gebruik of de macht daarover aan een derde af te staan (artikel 7:87 lid 3 BW);
4. het voertuig in een andere staat te laten registreren of het kenteken te laten schorsen of de tenaamstelling te laten vervallen;
5. de inrichting of gedaante van het voertuig te veranderen (artikel 7:87 lid 3 BW), waaronder wijzigingen die een nieuwe keuring vereisen;
6. het voertuig of de toebehoren met andere zaken te verbinden of toebehoren te verwijderen om deze aan een ander over te dragen;
7. de kentekencard of de tenaamstellingscode aan een derde af te geven of mee te delen.

Het besturen van het voertuig in het eigen vervoer van Koper door werknemers van Koper of door aan hem ter beschikking gestelde chauffeurs geldt niet als afstaan van het gebruik in de zin van onderdeel 3.

5.5 Koper mag het voertuig in zijn eigen vervoer gebruiken binnen het overeengekomen gebied: [de lidstaten van de EER en Zwitserland / anders]. Gebruik buiten dat gebied vereist voorafgaande schriftelijke toestemming van Verkoper.

5.6 Wordt beslag gelegd op het voertuig, wordt het in beslag genomen of maakt een derde anderszins aanspraak op het voertuig, dan wijst Koper op de eigendom van Verkoper en stelt hij Verkoper onverwijld schriftelijk in kennis onder toezending van de stukken. Hetzelfde geldt bij een aanvraag tot faillietverklaring of surseance van betaling van Koper. De kosten van noodzakelijk verweer van Verkoper komen voor rekening van Koper, voor zover zij niet op de derde worden verhaald.

## 6. Onderhoud en keuringen

6.1 Onderhoud is niet in de koopprijs begrepen. *[Facultatief:]* Partijen sluiten een afzonderlijke onderhoudsovereenkomst (bijlage 4), op grond waarvan Verkoper het voertuig tweemaal per jaar onderhoudt. Het onderhoud omvat het verversen van motor- en versnellingsbakolie met filters en het uitlezen van foutcodes. De prijs bedraagt € [ ] (exclusief btw) per beurt en wordt na uitvoering vermeerderd met btw gefactureerd.

6.2 Alle overige kosten van gebruik en onderhoud van het voertuig, waaronder reparaties, banden, ruiten, remmen, brandstof, AdBlue, tol en reiniging, komen voor rekening van Koper.

6.3 Koper houdt het voertuig in goede staat, gebruikt het overeenkomstig zijn bestemming (artikel 7:87 lid 2 BW) en meldt Verkoper onverwijld schade en gebreken die de waarde van het voertuig aanmerkelijk kunnen verminderen.

6.4 Koper laat de wettelijk voorgeschreven periodieke keuringen (APK) tijdig uitvoeren en zendt Verkoper het keuringsrapport via de dienst RAHTIS of anderszins schriftelijk toe.

6.5 **Inspectierecht van Verkoper:** Verkoper is bevoegd het voertuig om de [twee / drie] maanden op een vooraf afgesproken tijdstip op het bedrijfsadres van Koper te inspecteren. Van de inspectie wordt een rapport opgemaakt.

## 7. Verzekeringen

7.1 Koper sluit als houder van het voertuig een verzekering tegen wettelijke aansprakelijkheid als bedoeld in de Wet aansprakelijkheidsverzekering motorrijtuigen (WA-verzekering) en houdt deze gedurende de gehele looptijd van deze overeenkomst in stand (artikel 2, eerste en tweede lid onder a, WAM).

7.2 Koper sluit voor zijn rekening een cascoverzekering die ten minste [aanrijdings-, brand-, diefstal- en vandalismeschade] dekt, met een eigen risico van ten hoogste € [ ], en houdt deze in stand tot de eigendom is overgegaan. In de polis wordt Verkoper als eigenaar en begunstigde vermeld. Koper overhandigt Verkoper vóór aflevering een schriftelijke bevestiging van de verzekeraar dat uitkeringen voor het voertuig aan Verkoper worden gedaan en dat de verzekeraar Verkoper informeert over premieachterstand en beëindiging van de verzekering.

7.3 Tenietgaan, verlies of beschadiging van het voertuig laat de betalingsverplichting van Koper onverlet. Een aan Verkoper betaalde verzekeringsuitkering wordt als vervroegde aflossing volgens artikel 4.6 op de vorderingen uit deze overeenkomst in mindering gebracht en uitsluitend daarvoor gebruikt. Een overschot wordt onverwijld aan Koper uitbetaald.

## 8. Plaatsbepaling

8.1 Gedurende de looptijd is in het voertuig een door Verkoper ingebouwd of goedgekeurd volgsysteem aanwezig. Koper verwijdert het systeem niet en belemmert de werking ervan niet.

8.2 Verkoper ziet uitsluitend de kilometerstand en of het voertuig zich binnen het overeengekomen gebied (artikel 5.5) bevindt. De precieze locatie wordt aan Verkoper slechts getoond indien
1. aangifte is gedaan van diefstal of verduistering van het voertuig;
2. het voertuig zich zonder toestemming van Verkoper langer dan [24] uur buiten het overeengekomen gebied heeft bevonden; of
3. de voorwaarden van artikel 9.1 zijn vervuld of de overeenkomst is ontbonden.

8.3 Verkoper is verwerkingsverantwoordelijke voor de locatiegegevens. De gegevens worden verwerkt ter bescherming van de eigendom van Verkoper op grond van diens gerechtvaardigd belang (artikel 6, eerste lid, onder f, van Verordening (EU) 2016/679). Verkoper gebruikt de locatiegegevens niet om arbeidstijd, rijgedrag of andere prestaties of gedragingen van chauffeurs te controleren. Iedere raadpleging van de precieze locatie wordt met de reden vastgelegd en binnen [3] dagen aan Koper meegedeeld, tenzij de mededeling de opsporing van een strafbaar feit zou belemmeren. Precieze locatiegegevens worden na [30] dagen verwijderd of, indien zij op grond van artikel 8.2 zijn geraadpleegd, zodra de zaak is afgehandeld.

8.4 Verkoper stelt voor de chauffeurs de informatie op als bedoeld in artikel 14 van Verordening (EU) 2016/679; Koper verstrekt deze vóór aflevering aan zijn chauffeurs. Koper is als werkgever verantwoordelijk voor de naleving van de regels inzake de bescherming van persoonsgegevens van werknemers en, voor zover vereist, voor het verkrijgen van instemming van de ondernemingsraad.

8.5 *[Facultatief]* In het voertuig kan een op afstand bedienbare startonderbreker worden ingebouwd. Deze mag uitsluitend worden geactiveerd terwijl het voertuig stilstaat en alleen indien (a) de politie daarom verzoekt of daarmee instemt na aangifte van diefstal van het voertuig, of (b) Koper daarmee op dat moment schriftelijk instemt. De startonderbreker wordt niet gebruikt om betaling af te dwingen of het voertuig terug te nemen; terugneming geschiedt uitsluitend volgens artikel 9.

## 9. Betalingsachterstand, tekortkoming en terugneming

9.1 Wegens een betalingsachterstand kan Verkoper slechts gebruikmaken van de bevoegdheden van artikel 9.2 indien
1. Koper ten minste twee maanden achterstallig is in de betaling van een vervallen termijnbedrag, dan wel in verzuim is met de slottermijn of met het gehele nog verschuldigde restant; en
2. Verkoper Koper schriftelijk in gebreke heeft gesteld onder vermelding van het achterstallige bedrag en een termijn van ten minste veertien dagen om dit te voldoen, met de mededeling dat hij na het verstrijken van die termijn de overeenkomst zal ontbinden of het gehele restant zal opeisen, en Koper binnen die termijn niet volledig heeft betaald.

9.2 Indien de voorwaarden van artikel 9.1 zijn vervuld, kan Verkoper bij schriftelijke verklaring naar zijn keuze
1. het gehele nog openstaande restant van de kredietsom onmiddellijk opeisen; over de periode na opeising is geen rente volgens artikel 4.4 verschuldigd, maar wettelijke handelsrente volgens artikel 4.5; of
2. de overeenkomst ontbinden (artikel 6:265 en 6:267 BW) en afgifte van het voertuig vorderen (artikel 7:90 BW).

9.3 Verkoper kan de overeenkomst eveneens ontbinden indien Koper een van de volgende verplichtingen wezenlijk niet nakomt en de tekortkoming niet binnen [14] dagen na een schriftelijke ingebrekestelling van Verkoper herstelt, tenzij herstel naar de aard van de tekortkoming niet mogelijk is:
1. de verboden van artikel 5.4;
2. de verplichtingen tot tenaamstelling en vergunningsregistratie van artikel 5.2 en 5.3;
3. de verplichting de verzekeringen volgens de artikelen 7.1 en 7.2 in stand te houden, ongeacht de reden waarom de dekking is geëindigd of het voertuig niet meer dekt;
4. de verplichting tot tijdige periodieke keuring (artikel 6.4);
5. het verbod het volgsysteem te verwijderen of de werking ervan te belemmeren (artikel 8.1);
6. de meldingsplicht van artikel 5.6.

9.4 Na ontbinding geeft Koper het voertuig met toebehoren, sleutels, kentekencard, tenaamstellingscode en onderhoudsdocumenten onverwijld af aan Verkoper. Afgifte ingevolge de schriftelijke verklaring van Verkoper heeft de gevolgen van artikel 7:90 BW. Verkoper is niet bevoegd het voertuig zonder of tegen de wil van Koper tot zich te nemen. Geeft Koper het voertuig niet vrijwillig af, dan vordert Verkoper afgifte in rechte, zo nodig bij voorraad (artikel 7:91 BW) of in kort geding; de tenuitvoerlegging geschiedt door een gerechtsdeurwaarder (artikel 491 Wetboek van Burgerlijke Rechtsvordering). Na terugneming verzoekt Verkoper binnen een week om tenaamstelling op zijn naam.

9.5 Na afgifte van het voertuig vindt tussen Partijen volledige verrekening plaats (artikel 7:92 BW). De waarde van het voertuig op het moment van afgifte wordt bepaald door een door Partijen gezamenlijk aangewezen onafhankelijke taxateur, tenzij Partijen schriftelijk een waarde overeenkomen; daarbij wordt mede rekening gehouden met de in deze overeenkomst vermelde contante prijs, de gebruiksduur en de staat van onderhoud. Ten gunste van Verkoper komen: de tot de ontbinding vervallen en onbetaalde termijnen, het nog niet vervallen restant van de kredietsom, de tot de afgifte verschuldigde rente volgens de artikelen 4.4 en 4.5, de kosten volgens artikel 4.7 en de schade die Verkoper door de ontbinding lijdt (artikel 6:277 BW). Daarop wordt de vastgestelde waarde van het voertuig in mindering gebracht. Is de waarde hoger dan de vordering van Verkoper, dan betaalt Verkoper het verschil binnen veertien dagen na de vaststelling aan Koper; Koper is bevoegd het voertuig onder zich te houden totdat dit bedrag is betaald of daarvoor zekerheid is gesteld (artikel 7:94 BW). Is de waarde lager, dan betaalt Koper het verschil. Iedere Partij behoudt de bevoegdheid de waarde van het voertuig door de rechter te laten vaststellen (artikel 7:92 lid 2 BW). Niets in deze overeenkomst strekt ertoe ten nadele van Koper af te wijken van artikel 7:92 BW.

9.6 De gevolgen van de ontbinding voor de omzetbelasting worden bepaald overeenkomstig artikel 29 van de Wet op de omzetbelasting 1968. Verkoper reikt voor zover de maatstaf van heffing wordt verlaagd een creditnota uit met verwijzing naar de factuur van artikel 4.2; Koper corrigeert de in aftrek gebrachte omzetbelasting overeenkomstig het zevende lid van dat artikel. In de verrekening volgens artikel 9.5 wordt de omzetbelasting die Verkoper op grond van de creditnota terugontvangt, aan Koper gecrediteerd.

9.7 Koper kan de ontbinding voorkomen door binnen de termijn van artikel 9.1 het achterstallige bedrag met rente en kosten te voldoen. Heeft Koper het voertuig na ontbinding afgegeven en voldoet hij binnen veertien dagen na de afgifte het totale op dat moment opeisbare achterstallige bedrag, dan geeft Verkoper het voertuig terug en wordt de ontbinding ongedaan gemaakt; bij herhaalde afgifte geldt dit slechts na betaling van tevens het restant van de kredietsom en de verschuldigde rente (artikel 7:95 BW).

9.8 Geschillen over afgifte en verrekening worden beslecht door de bevoegde rechter. Er bestaat geen overheidsinstantie die de verrekening tussen Partijen vaststelt.

9.9 Eindigt de koop doordat Verkoper het voertuig heeft teruggenomen of doordat Partijen de overeenkomst in onderling overleg hebben beëindigd, dan legt Verkoper dit onverwijld vast in de dienst RAHTIS. Vanaf die vastlegging worden via de dienst geen termijnnota's en geen betalingsherinneringen meer opgesteld. De vastlegging laat de rechten en verplichtingen van Partijen onverlet; de verrekening volgens artikel 9.5 vindt tussen Partijen plaats.

## 10. Gegevensdeling in de dienst RAHTIS

10.1 Partijen komen overeen dat aan Verkoper in de dienst RAHTIS gedurende de looptijd de kilometerstand, de onderhouds-, gebreken-, inspectie- en keuringsgegevens van het voertuig, de betalingsstand en de locatie binnen de grenzen van artikel 8 worden getoond. Gegevens over vervoersopdrachten en opbrengsten van het voertuig worden aan Verkoper uitsluitend als maandoverzicht getoond en alleen indien Koper daarvoor in de dienst afzonderlijk toestemming heeft gegeven.

10.2 Aivomaa Oy (RAHTIS) is geen partij bij deze overeenkomst. Zij stelt Partijen uitsluitend de berekening, de contract- en factuurdocumenten, betalingsherinneringen en meldingen ter beschikking. Zij verleent geen krediet of financiering, stelt zich niet borg en geeft geen garantie, ontvangt geen betalingen, int geen vorderingen en is niet aansprakelijk voor de verplichtingen van Partijen. Voor zover via de dienst facturen worden opgemaakt, geschiedt dit in naam en voor rekening van Verkoper (artikel 34c, eerste lid, Wet op de omzetbelasting 1968). Aivomaa Oy verstrekt geen juridisch of fiscaal advies. Zij verwerkt persoonsgegevens ten behoeve van Partijen overeenkomstig de gebruiksvoorwaarden van de dienst en de verwerkersovereenkomst.

## 11. Slotbepalingen

11.1 Verkoper kan zijn vorderingen uit deze overeenkomst, met de voorbehouden eigendom, overdragen aan een financiële instelling (artikel 7:88 lid 3 BW). De overdracht wordt Koper schriftelijk meegedeeld; na de mededeling kan Koper slechts bevrijdend betalen aan de nieuwe schuldeiser.

11.2 Verklaringen en mededelingen op grond van deze overeenkomst geschieden schriftelijk of per e-mail aan de in artikel 1 vermelde e-mailadressen. Partijen delen wijzigingen van adres en e-mailadres onverwijld aan elkaar mee.

11.3 Op deze overeenkomst is Nederlands recht van toepassing, in het bijzonder titel 7.2B van het Burgerlijk Wetboek.

11.4 Geschillen worden in eerste aanleg beslecht door de bevoegde rechter in het arrondissement waar Verkoper is gevestigd, onverminderd artikel 108 lid 2 Wetboek van Burgerlijke Rechtsvordering en onverminderd de bevoegdheid van Verkoper een voorziening bij voorraad te vragen bij de voorzieningenrechter in het arrondissement waar het voertuig zich bevindt.

11.5 Wijzigingen van deze overeenkomst zijn slechts geldig indien zij schriftelijk zijn overeengekomen.

11.6 Indien een bepaling van deze overeenkomst nietig is of wordt vernietigd, blijven de overige bepalingen van kracht; Partijen vervangen de bepaling door een geldige bepaling die zoveel mogelijk aansluit bij doel en strekking van de oorspronkelijke bepaling.

11.7 Deze overeenkomst wordt vóór de aflevering van het voertuig ondertekend, hetzij eigenhandig in twee gelijkluidende exemplaren, waarvan iedere Partij er één ontvangt, hetzij door beide Partijen met een gekwalificeerde elektronische handtekening, in welk geval iedere Partij het ondertekende elektronische document ontvangt (artikel 7:86 lid 1 en 2 BW).

## 12. Ondertekening

Plaats en datum: [ ]

Verkoper: ______________________ [naam, functie]

Koper: ______________________ [naam, functie]

**Bijlagen:** 1. Afbetalingsplan · 2. Afleveringsrapport · 3. Factuur volgens artikel 4.2 · 4. Onderhoudsovereenkomst · 5. Privacyinformatie voor chauffeurs

---

### Bijlage 1 – Afbetalingsplan

Overeenkomst nr. [ ] · Voertuig [merk, type], VIN [ ]

| Nr. | Vervaldag | Termijn (aflossing) € | Rente € (vrijgesteld van btw, art. 11 lid 1 onderdeel j 1° Wet OB 1968) | Te betalen € | Restant kredietsom na betaling € |
|---|---|---|---|---|---|
| Aanbetaling | vóór aflevering | [K + V] | – | [K + V] | [P + L − K] |
| 1 | [pp.kk.vvvv] | [ ] | [ ] | [ ] | [ ] |
| … | … | … | … | … | … |
| [N] (slottermijn) | [pp.kk.vvvv] | [ ] | [ ] | [ ] | 0,00 |
| **Totaal** | | [P + L + V] | [ ] | [ ] | |

De rente is berekend bij betaling volgens plan (rente [r]% per jaar, werkelijk aantal dagen / 365, vanaf aflevering). Bij vervroegde of late betaling wijzigt de rente volgens de artikelen 4.4 tot en met 4.6.

Drempel artikel 9.1: een termijnbedrag ten minste twee maanden achterstallig (bij dit plan: [ ] termijnen = € [ ]) en een ingebrekestelling met een termijn van veertien dagen.

### Bijlage 2 – Afleveringsrapport

Overeenkomst nr. [ ] · Verkoper [ ] · Koper [ ]

| | |
|---|---|
| Voertuig | [merk, type] |
| Kenteken | [ ] |
| VIN | [ ] |
| Kilometerstand bij aflevering | [ ] km |
| Draaiuren (indien van toepassing) | [ ] |
| Vervaldatum APK | [ ] |
| Brandstof / AdBlue | [ ] / [ ] |
| Banden (profieldiepte per as) | [ ] |
| Overhandigde toebehoren | [ ] |
| Aantal sleutels | [ ] |
| Overhandigde documenten | kentekencard, tenaamstellingscode, onderhoudsboekje, [ ] |
| Geconstateerde gebreken en schade | [omschrijving, foto's nr. [ ]] |
| Volgsysteem ingebouwd en getest | [ja/nee] |

Het voertuig is op [pp.kk.vvvv] om [hh.mm] uur aan Koper afgeleverd, nadat huurkoopovereenkomst nr. [ ] door beide Partijen was ondertekend en de vóór aflevering verschuldigde aanbetaling was voldaan. Koper bevestigt ermee bekend te zijn dat het voertuig eigendom van Verkoper blijft totdat de koopprijs volledig is betaald, en dat de tenaamstelling op zijn naam geen eigendom bewijst.

Plaats, datum: [ ]

Verkoper: ______________________ Koper: ______________________

---

## 6. Словарь интерфейса

| Понятие | Нидерландский термин | Источник |
|---|---|---|
| Продажа в рассрочку | huurkoop (с оговоркой собственности); koop op afbetaling (без оговорки); общее — goederenkrediet | BW 7:84 lid 2–3 |
| Оговорка о сохранении собственности | eigendomsvoorbehoud | BW 3:92, 7:9 lid 3, 7:86 lid 3 |
| Первоначальный взнос | aanbetaling (в законе — contante betaling) | BW 7:84 lid 3 onder e; практика |
| Кредитная сумма (остаток цены) | kredietsom | BW 7:84 lid 3 onder e |
| Взнос | termijn; termijnbedrag | BW 7:77 lid 1 c, 7:84 lid 3 a |
| Последний (увеличенный) взнос | slottermijn | практика (в законе нет) |
| План погашения | afbetalingsplan / plan van regelmatige afbetaling | BW 7:86 lid 3 |
| Возврат / изъятие машины | terugvordering; afgifte van de zaak; teruggave | BW 7:90, 7:91, 7:93 |
| Расторжение | ontbinding | BW 6:265, 6:267, 7:90 |
| Расчёт при возврате | (volledige) verrekening | BW 7:92 |
| Выкуп после выдачи | inlossing | BW 7:95 (MvT) |
| Досрочное погашение | vervroegde aflossing | практика; BW 6:39 |
| Требование с дополнительным сроком | ingebrekestelling | BW 6:82 |
| Протокол передачи | afleveringsrapport / proces-verbaal van aflevering | практика; «aflevering» — BW 7:9 |
| Кредит-нота | creditnota | практика; Wet OB art. 29 |
| Требование платежа по взносу | termijnnota / betalingsverzoek | практика (не factuur) |
| Держатель (зарегистрированный) | houder; tenaamgestelde; kentekenhouder | WVW 1994 art. 1 lid 1 p; Kentekenreglement art. 26 |
| Собственник | eigenaar | BW 3:92; WVW 1994 art. 36 |
| Свидетельство о регистрации / код перерегистрации | kentekencard / tenaamstellingscode | Kentekenreglement art. 26; RDW |
| Судебный исполнитель | gerechtsdeurwaarder | Rv 491 |
| Суд по срочным делам | voorzieningenrechter (kort geding) | Rv 254 |
| Проценты за просрочку | wettelijke handelsrente | BW 6:119a |
| Внесудебные расходы на взыскание | buitengerechtelijke incassokosten | BW 6:96 lid 2 c, lid 4 |
| Транспортная лицензия | Eurovergunning (communautaire vergunning); vergunningbewijs — на каждую машину | Wet wegvervoer goederen art. 2.5; NIWO |
| Обязательная страховка | WA-verzekering (aansprakelijkheidsverzekering motorrijtuigen) | WAM art. 2 |
| Период охлаждения при банкротстве | afkoelingsperiode | Fw 63a |

---

## 7. Открытые вопросы (по убыванию риска)

1. **Реестровая защита продавца.** Обычный продавец не может получить verstrekkingsvoorbehoud (только аккредитованные лизинговые и финансовые компании). Нужно подтвердить у RDW и юриста: (а) нет ли другого законного способа удержать tenaamstellingscode (например, оставить регистрацию на продавце и указать покупателя пользователем — с последствиями по WAM, налогу и штрафам); (б) насколько велик риск добросовестного приобретения (3:86) для подержанного тягача и какую проверку требует практика от покупателя. Рассмотреть партнёрство с аккредитованной финансовой компанией.
2. **Применение 7:84 ff. к B2B и формулировки.** Вывод о применении (7:97–7:99, MvT) сделан мной; проверить: что даёт договору ссылка на титул 7.2B, нужно ли сохранять 7:95 (выкуп) и 7:94 (удержание) для B2B, соответствует ли формулировка расчёта (9.5) императивному 7:92 и не будет ли оспорена как типовое условие (6:233) мелким покупателем.
3. **НДС при возврате машины (9.6).** Art. 29 прочитан, но как считать базу при расторжении с зачётом по 7:92, облагается ли удержанная продавцом сумма как плата за пользование, и как исправлять вычет покупателя — подтвердить у belastingadviseur. Формулу калькулятора не включать без этого.
4. **Сроки оплаты 6:119a lid 5–6.** Применяются ли пределы 60/30 дней (lid 6 — ничтожность, если покупатель крупное юрлицо, а продавец малое) к графику рассрочки. Директива 2011/7 оговаривает рассрочку, но нидерландский текст такой оговорки не содержит. В шаблоне сроки «uitdrukkelijk overeengekomen».
5. **Момент НДС и вид первого счёта.** Art. 13 связывает налог с датой счёта: если счёт на всю цену выставлен до передачи, налог может возникнуть раньше. Подтвердить: один счёт в день передачи или счёт на предоплату + итоговый счёт. Текст пометки для маржинальной схемы (art. 35a) не проверен.
6. **Самопомощь и блокировка.** Судебная практика о самовольном изъятии и удалённой блокировке не прочитана (rechtspraak.nl недоступен). Пункт 8.5 написан консервативно; уточнить у юриста, нужен ли он.
7. **Банкротство покупателя.** Как на практике применяются Fw 38a и 63a к одному тягачу; действительность ipso facto-условий; порядок требования к curator.
8. **Пороги 9.1.** Взяты по аналогии с потребительским 7:77 (два месяца + ingebrekestelling). Проверить, не нужна ли для «geringe betekenis» (6:265 lid 1) иная формулировка и не слишком ли строги пороги для продавца.
9. **Каско.** Оговорка в пользу собственника — рыночная практика; проверить у страховщиков и норму BW 7:925 ff. (не читал).
10. **Налог на транспорт и штрафы.** Wet MRB 1994 и правила ответственности tenaamgestelde за штрафы (Wet Mulder) не читал.
11. **Защита данных.** Позиция Autoriteit Persoonsgegevens по трекерам у третьего лица и право согласия ondernemingsraad (WOR art. 27) не проверены.
12. **Электронные счета.** Следить за законопроектом (консультация осенью 2026, внесение летом 2027, вступление 01.07.2030).
13. **NIWO.** Регламент 1071/2009 здесь не перечитывался; порядок внесения машины в voertuigregister при смене держателя проверить на сайте NIWO.
14. **Подсудность (11.4).** Rv 108 lid 2: выбор суда не действует для требований до 25 000 €, пока спор не возник.

---

## 8. Источники (фактически прочитаны 25.11.2026)

Законы — официальный XML Wettenbank (действующие редакции; ссылки на статьи — в разделе 3):
- BW Boek 3 (BWBR0005291, toestand 2025-07-01): art. 84, 86, 90, 92, 236, 237, 238, 291, 296, 306, 307, 308, 310 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0005291/2025-07-01_0/xml/BWBR0005291_2025-07-01_0.xml
- BW Boek 6 (BWBR0005289, 2026-07-16): art. 39, 43, 44, 81, 82, 83, 96, 119, 119a, 120, 231, 235, 248, 265, 267, 269, 271, 272, 277 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0005289/2026-07-16_0/xml/BWBR0005289_2026-07-16_0.xml
- BW Boek 7 (BWBR0005290, 2026-10-08): art. 9, 23, 57, 58, 77, 81, 82, 84–100 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0005290/2026-10-08_0/xml/BWBR0005290_2026-10-08_0.xml
- BW Boek 7A (BWBR0006000, 2025-07-01): art. 1576–1576x (vervallen) — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0006000/2025-07-01_0/xml/BWBR0006000_2025-07-01_0.xml
- Faillissementswet (BWBR0001860, 2026-09-01): art. 38a, 57, 60, 63a, 63b, 237a — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0001860/2026-09-01_0/xml/BWBR0001860_2026-09-01_0.xml
- Wetboek van Burgerlijke Rechtsvordering (BWBR0001827, 2026-07-14): art. 108, 254, 491, 730 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0001827/2026-07-14_0/xml/BWBR0001827_2026-07-14_0.xml
- Wet op de omzetbelasting 1968 (BWBR0002629, 2026-01-01): art. 3, 9, 11, 13, 15, 25, 26, 28b, 29, 34, 34c, 34e, 34g, 35, 35a, 35b, 52 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0002629/2026-01-01_0/xml/BWBR0002629_2026-01-01_0.xml
- Algemene wet inzake rijksbelastingen (BWBR0002320, 2026-10-01): art. 52 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0002320/2026-10-01_0/xml/BWBR0002320_2026-10-01_0.xml
- Wegenverkeerswet 1994 (BWBR0006622, 2026-09-01): art. 1, 10, 36, 37, 47, 49 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0006622/2026-09-01_0/xml/BWBR0006622_2026-09-01_0.xml
- Kentekenreglement (BWBR0006951, 2026-07-04): art. 1, 21–33 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0006951/2026-07-04_0/xml/BWBR0006951_2026-07-04_0.xml
- Wet aansprakelijkheidsverzekering motorrijtuigen (BWBR0002415, 2025-07-24): art. 1, 2 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0002415/2025-07-24_0/xml/BWBR0002415_2025-07-24_0.xml
- Wet wegvervoer goederen (BWBR0024800, 2024-01-01): art. 1.2, 2.5, 2.7 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0024800/2024-01-01_0/xml/BWBR0024800_2024-01-01_0.xml
- Regeling wegvervoer goederen (BWBR0025704) — просмотрен поиском по ключевым словам
- Wet op het financieel toezicht (BWBR0020368, 2026-09-29): art. 1:1, 2:60 — https://repository.officiele-overheidspublicaties.nl/bwb/BWBR0020368/2026-09-29_0/xml/BWBR0020368_2026-09-29_0.xml
- Поиск редакций: https://zoekservice.overheid.nl/sru/Search

Парламентские и официальные документы:
- Kamerstukken II 34442, nr. 3 (Memorie van Toelichting) — https://zoek.officielebekendmakingen.nl/kst-34442-3.html
- Besluit heffing omzetbelasting bij leasing, Stcrt. 2023, 17200 — https://zoek.officielebekendmakingen.nl/stcrt-2023-17200.pdf
- Rijksoverheid, wettelijke rente — https://www.rijksoverheid.nl/onderwerpen/schulden/vraag-en-antwoord/hoogte-wettelijke-rente
- Rijksoverheid, новость 11.09.2026 об e-facturatie — https://www.rijksoverheid.nl/actueel/nieuws/2026/09/11/kabinet-kiest-voor-invoering-e-facturatie-en-rapportage-voor-bedrijven
- KVK, e-facturatie — https://www.kvk.nl/geldzaken/e-facturatie-komt-eraan/

Регистрация и лицензия:
- RDW, kentekenbewijs — https://www.rdw.nl/het-kentekenbewijs/over-het-kentekenbewijsdocument
- RDW, verstrekkingsvoorbehoud — https://www.rdw.nl/zakelijke-partners/erkende-bedrijven/voor-leasemaatschappijen/na-tenaamstelling-verstrekkingsvoorbehoud-maken
- RDW, erkenning Voorbehoud en verplichtingen — https://www.rdw.nl/zakelijke-partners/erkende-bedrijven/voor-leasemaatschappijen/erkenning-voorbehoud-en-verplichtingen-aanvragen
- NIWO, Toelichting aanvraag Eurovergunning (март 2026) — https://www.niwo.nl/download/2026-03-niwo-toelichting-aanvraag-eurovergunning.pdf/427ef6dd560e04999397ca96e9e54bf9

Не открылись или известны только по результатам поиска (в тексте помечено «не подтверждено»):
- wetten.overheid.nl (HTML-страницы закрыты проверкой браузера; тексты взяты из официального XML того же сервиса)
- rechtspraak.nl / data.rechtspraak.nl (запрос отклонён): практика о самопомощи, удалённой блокировке, добросовестном приобретении грузовиков; ECLI:NL:RBROT:2026:9059 (huurkoop коммерческого транспорта) — только заголовок в поиске
- Wet MRB 1994, BW 7:925 ff., WOR art. 27, Регламент (ЕС) 1071/2009 (в этой работе не перечитывался)
