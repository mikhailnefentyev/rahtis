import type { Locale } from '../i18n/config.ts';

/**
 * Открытая страница калькулятора рассрочки — слова для страны расчёта не
 * Финляндии (24.11.2026). Решение: страница считает по стране сделки
 * (installmentCountry.ts), и всё, что в основном тексте (installment.ts,
 * installmentI18n/*) сказано о финском праве, для другой страны заменяется:
 *   · нейтральной фразой отсюда — без фактов права конкретной страны;
 *   · или текстом страны из кабинета (countryTexts/<cc>.ts): вступление,
 *     пороги, что сделать до передачи, счета, что после оплаты, подсказка
 *     у процентов. Их здесь не переводим заново — берём как есть.
 * У Финляндии страница остаётся как была.
 *
 * Слова — те же, что в калькуляторе и в кабинете: käsiraha, kontantinsats,
 * sissemakse, pirmā iemaksa, pradinė įmoka, wpłata własna, Anzahlung,
 * первоначальный взнос, avans. {country} — название страны в именительном
 * падеже, в скобках (как в LEGAL_NOTICE), чтобы не склонять.
 *
 * Без зависимостей от приложения: модуль читают страница и тесты.
 */
export type InstallmentCountryLandingCopy = {
  /** Подпись выбора страны и кнопка «показать» (форма GET без JavaScript). */
  countryLabel: string;
  countryApply: string;
  /** Вступление страницы без финского закона. */
  lede: string;
  /** Заголовок порогов: {country}. */
  thresholdsTitle: string;
  /** Подсказка суммы до передачи: {down}, {vat}. */
  firstInvoiceHint: string;
  /** Вступление таблицы «если платежи прекратятся». */
  scenarioText: string;
  /** Вместо блока налога продавца (он считает только по Финляндии). */
  taxNote: string;
  /** Ошибка ставки выше предела страны: {max}. */
  rateMax: string;
  /** Шаги «как это работает» без финского права (четвёртый шаг — общий, из основного текста). */
  how: { contract: string; first: string; register: string; final: string };
  faq: {
    lawQ: string;
    thresholdQ: string;
    thresholdA: string;
    beforeQ: string;
    invoicesQ: string;
    afterQ: string;
    taxQ: string;
    taxA: string;
  };
  /** Первая фраза оговорки; за ней — оговорка «договор подготовлен платформой» (LEGAL_NOTICE). */
  disclaimer: string;
};

const fi: InstallmentCountryLandingCopy = {
  countryLabel: 'Kaupan maa',
  countryApply: 'Näytä',
  lede:
    'Eläkkeelle jäävä yrittäjä saa autostaan hyvän hinnan, ja uusi kuljetusliike pääsee alkuun ilman pankkia. Laskuri näyttää maksuerät, ennen luovutusta maksettavan summan arvonlisäveroineen, myyjän maan viivästysrajat ja sen, mitä tapahtuu, jos maksut loppuvat.',
  thresholdsTitle: 'Viivästysrajat ({country})',
  firstInvoiceHint: 'Käsiraha {down} + koko kauppahinnan arvonlisäveron suuruinen summa {vat}. Auto luovutetaan, kun summa on maksettu.',
  scenarioText:
    'Ostaja maksaa ensimmäiset kuukaudet ja lopettaa. Taulukko on esimerkki: myyjä ottaa auton takaisin, kun raja täyttyy, ja auton arvo luetaan ostajan hyväksi. Milloin myyjä saa toimia – lain tai sopimuksen rajan täytyttyä ja, jos maa sitä edellyttää, kirjallisen lisäajan jälkeen – ja miten tilitys tehdään, määräytyy myyjän maan lain ja sopimuksen mukaan.',
  taxNote:
    'Myyjän vero kaupasta riippuu maasta ja yhtiömuodosta, eikä laskuri laske sitä. Varmista vero kirjanpitäjältäsi ennen kuin sovit kaupasta.',
  rateMax: 'Korko 0–{max} vuodessa.',
  how: {
    contract:
      'Sopimus tehdään kirjallisesti myyjän maan lain mukaan ja allekirjoitetaan ennen kuin auto luovutetaan. Myyjä pysyy omistajana, kunnes koko hinta on maksettu.',
    first:
      'Käsiraha ja koko kauppahinnan arvonlisäveron suuruinen summa maksetaan ennen luovutusta. Se, millaisen asiakirjan myyjä siitä laatii, riippuu maasta – katso kysymykset alla.',
    register: 'Rekisteröinti, vakuutus ja liikennelupa hoidetaan myyjän maan sääntöjen mukaan – katso kysymykset alla.',
    final: 'Kun kaikki on maksettu, omistusoikeus siirtyy ostajalle ja rekisteri päivitetään maan sääntöjen mukaan – katso kysymykset alla.',
  },
  faq: {
    lawQ: 'Minkä maan laki koskee kauppaa, ja mitä RAHTIS laatii?',
    thresholdQ: 'Milloin myyjä saa purkaa kaupan tai ottaa auton takaisin?',
    thresholdA:
      'Vasta kun lain tai sopimuksen viivästysraja täyttyy – laskuri yllä näyttää sen tälle kaupalle – ja, jos maa sitä edellyttää, kirjallisen lisäajan jälkeen. Tilitys tehdään osapuolten kesken maan lain ja sopimuksen mukaan; RAHTIS ei tee sitä.',
    beforeQ: 'Mitä on tehtävä ennen luovutusta?',
    invoicesQ: 'Miten laskut laaditaan?',
    afterQ: 'Mitä tapahtuu, kun kaikki on maksettu?',
    taxQ: 'Lykkääkö osamaksu myyjän veroa?',
    taxA: 'Se riippuu maasta ja yhtiömuodosta. Varmista kirjanpitäjältäsi, minä vuonna kauppahinta verotetaan ja miten auton poistot käsitellään.',
  },
  disclaimer: 'Laskuri on suuntaa-antava eikä korvaa veroneuvontaa tai oikeudellista neuvontaa.',
};

const en: InstallmentCountryLandingCopy = {
  countryLabel: 'Country of the sale',
  countryApply: 'Show',
  lede:
    'A retiring owner-operator gets a fair price for the truck, and a new transport company can start without a bank. The calculator shows the payments, the amount due before handover with VAT, the late-payment thresholds of the seller’s country and what happens if payments stop.',
  thresholdsTitle: 'Late-payment thresholds ({country})',
  firstInvoiceHint: 'Down payment {down} + an amount equal to the VAT on the whole price {vat}. The truck is handed over once it is paid.',
  scenarioText:
    'The buyer pays the first months and stops. The table is an illustration: the seller takes the truck back once the threshold is met, and the truck’s value is credited to the buyer. When the seller may act – after the threshold of the law or the contract and, where the country requires it, a written additional period – and how the settlement is made follow the law of the seller’s country and the contract.',
  taxNote:
    'The seller’s tax on the sale depends on the country and the form of the company, and the calculator does not compute it. Have your accountant confirm the tax before you agree.',
  rateMax: 'Interest 0–{max} a year.',
  how: {
    contract:
      'The contract is made in writing under the law of the seller’s country and signed before the truck is handed over. The seller keeps ownership until the whole price is paid.',
    first:
      'The down payment and an amount equal to the VAT on the whole price are paid before handover. Which document the seller issues for it depends on the country – see the questions below.',
    register: 'Registration, insurance and the operating licence follow the rules of the seller’s country – see the questions below.',
    final: 'Once everything is paid, ownership passes to the buyer and the register is updated as the country’s rules require – see the questions below.',
  },
  faq: {
    lawQ: 'Which country’s law applies, and what does RAHTIS prepare?',
    thresholdQ: 'When may the seller end the sale or take the truck back?',
    thresholdA:
      'Only when the late-payment threshold of the law or the contract is met – the calculator above shows it for this deal – and, where the country requires it, after a written additional period. The settlement is made between the parties under the law of the country and the contract; RAHTIS does not carry it out.',
    beforeQ: 'What must be done before handover?',
    invoicesQ: 'How are the invoices issued?',
    afterQ: 'What happens when everything is paid?',
    taxQ: 'Do instalments defer the seller’s tax?',
    taxA: 'It depends on the country and the form of the company. Ask your accountant in which year the price is taxed and how the truck’s depreciation is treated.',
  },
  disclaimer: 'The calculator is indicative and does not replace tax or legal advice.',
};

const sv: InstallmentCountryLandingCopy = {
  countryLabel: 'Land för köpet',
  countryApply: 'Visa',
  lede:
    'En åkare som går i pension får ett bra pris för sin bil, och ett nytt åkeri kommer i gång utan banklån. Kalkylatorn visar delbetalningarna, beloppet före överlämnandet med moms, dröjsmålsgränserna i säljarens land och vad som händer om betalningarna upphör.',
  thresholdsTitle: 'Gränser vid dröjsmål ({country})',
  firstInvoiceHint: 'Kontantinsats {down} + ett belopp lika med momsen på hela priset {vat}. Bilen överlämnas när beloppet är betalt.',
  scenarioText:
    'Köparen betalar de första månaderna och slutar sedan. Tabellen är ett exempel: säljaren återtar bilen när gränsen är nådd, och bilens värde tillgodoräknas köparen. När säljaren får agera – efter lagens eller avtalets gräns och, om landet kräver det, en skriftlig tilläggsfrist – och hur avräkningen görs följer lagen i säljarens land och avtalet.',
  taxNote:
    'Säljarens skatt på försäljningen beror på landet och företagsformen, och kalkylatorn räknar inte ut den. Kontrollera skatten med din redovisare innan ni kommer överens.',
  rateMax: 'Ränta 0–{max} per år.',
  how: {
    contract:
      'Avtalet görs skriftligt enligt lagen i säljarens land och undertecknas innan bilen överlämnas. Säljaren behåller äganderätten tills hela priset är betalt.',
    first:
      'Kontantinsatsen och ett belopp lika med momsen på hela priset betalas före överlämnandet. Vilket dokument säljaren upprättar för det beror på landet – se frågorna nedan.',
    register: 'Registrering, försäkring och trafiktillstånd sköts enligt reglerna i säljarens land – se frågorna nedan.',
    final: 'När allt är betalt övergår äganderätten till köparen och registret uppdateras enligt landets regler – se frågorna nedan.',
  },
  faq: {
    lawQ: 'Vilket lands lag gäller, och vad tar RAHTIS fram?',
    thresholdQ: 'När får säljaren häva köpet eller återta bilen?',
    thresholdA:
      'Först när lagens eller avtalets gräns för dröjsmål är nådd – kalkylatorn ovan visar den för det här köpet – och, om landet kräver det, efter en skriftlig tilläggsfrist. Avräkningen görs mellan parterna enligt landets lag och avtalet; RAHTIS gör den inte.',
    beforeQ: 'Vad ska göras före överlämnandet?',
    invoicesQ: 'Hur upprättas fakturorna?',
    afterQ: 'Vad händer när allt är betalt?',
    taxQ: 'Skjuter avbetalning upp säljarens skatt?',
    taxA: 'Det beror på landet och företagsformen. Fråga din redovisare vilket år priset beskattas och hur avskrivningarna på bilen behandlas.',
  },
  disclaimer: 'Kalkylatorn är vägledande och ersätter inte skatterådgivning eller juridisk rådgivning.',
};

const et: InstallmentCountryLandingCopy = {
  countryLabel: 'Tehingu riik',
  countryApply: 'Näita',
  lede:
    'Pensionile minev väikevedaja saab veoki eest hea hinna ja uus vedaja saab alustada ilma pangalaenuta. Kalkulaator näitab osamakseid, enne üleandmist tasutavat summat koos käibemaksuga, müüja riigi viivituse piire ja seda, mis juhtub, kui maksed lakkavad.',
  thresholdsTitle: 'Viivituse piirid ({country})',
  firstInvoiceHint: 'Sissemakse {down} + kogu hinna käibemaksuga võrdne summa {vat}. Veok antakse üle, kui summa on tasutud.',
  scenarioText:
    'Ostja tasub esimesed kuud ja lõpetab siis maksmise. Tabel on näide: müüja võtab veoki tagasi, kui piir on täis, ja veoki väärtus arvestatakse ostja kasuks. Millal müüja võib tegutseda – pärast seaduse või lepingu piiri ja, kui riik seda nõuab, kirjalikku täiendavat tähtaega – ja kuidas lõpparveldus tehakse, sõltub müüja riigi õigusest ja lepingust.',
  taxNote:
    'Müüja maks tehingult sõltub riigist ja ettevõtte vormist ning kalkulaator seda ei arvuta. Lase maks enne kokkuleppimist oma raamatupidajal üle kontrollida.',
  rateMax: 'Intress 0–{max} aastas.',
  how: {
    contract:
      'Leping sõlmitakse kirjalikult müüja riigi õiguse järgi ja allkirjastatakse enne veoki üleandmist. Müüja jääb omanikuks, kuni kogu hind on tasutud.',
    first:
      'Sissemakse ja kogu hinna käibemaksuga võrdne summa tasutakse enne üleandmist. Millise dokumendi müüja selle kohta koostab, sõltub riigist – vaata allpool olevaid küsimusi.',
    register: 'Registreerimine, kindlustus ja tegevusluba käivad müüja riigi reeglite järgi – vaata allpool olevaid küsimusi.',
    final: 'Kui kõik on tasutud, läheb omand ostjale üle ja registrisse tehakse muudatus riigi reeglite järgi – vaata allpool olevaid küsimusi.',
  },
  faq: {
    lawQ: 'Millise riigi õigus kehtib ja mida RAHTIS koostab?',
    thresholdQ: 'Millal võib müüja tehingu lõpetada või veoki tagasi võtta?',
    thresholdA:
      'Alles siis, kui seaduse või lepingu viivituse piir on täis – kalkulaator ülal näitab seda selle tehingu kohta – ja, kui riik seda nõuab, pärast kirjalikku täiendavat tähtaega. Lõpparveldus tehakse poolte vahel riigi õiguse ja lepingu järgi; RAHTIS seda ei tee.',
    beforeQ: 'Mida tuleb teha enne üleandmist?',
    invoicesQ: 'Kuidas arved koostatakse?',
    afterQ: 'Mis juhtub, kui kõik on tasutud?',
    taxQ: 'Kas järelmaks lükkab müüja maksu edasi?',
    taxA: 'See sõltub riigist ja ettevõtte vormist. Küsi oma raamatupidajalt, millisel aastal hind maksustatakse ja kuidas veoki amortisatsiooni käsitletakse.',
  },
  disclaimer: 'Kalkulaator on soovituslik ega asenda maksu- ega õigusnõustamist.',
};

const lv: InstallmentCountryLandingCopy = {
  countryLabel: 'Darījuma valsts',
  countryApply: 'Rādīt',
  lede:
    'Uzņēmējs, kas dodas pensijā, saņem par automašīnu labu cenu, un jauns pārvadātājs var sākt darbu bez bankas kredīta. Kalkulators parāda maksājumus, pirms nodošanas maksājamo summu ar PVN, pārdevēja valsts kavējuma robežas un to, kas notiek, ja maksājumi apstājas.',
  thresholdsTitle: 'Kavējuma robežas ({country})',
  firstInvoiceHint: 'Pirmā iemaksa {down} + summa, kas vienāda ar PVN no visas cenas, {vat}. Automašīnu nodod, kad summa ir samaksāta.',
  scenarioText:
    'Pircējs samaksā pirmos mēnešus un pārstāj maksāt. Tabula ir piemērs: pārdevējs atgūst automašīnu, kad robeža ir sasniegta, un automašīnas vērtību ieskaita pircēja labā. Kad pārdevējs drīkst rīkoties – pēc likuma vai līguma robežas un, ja valsts to prasa, pēc rakstiska papildu termiņa – un kā veic norēķinu, nosaka pārdevēja valsts tiesības un līgums.',
  taxNote:
    'Pārdevēja nodoklis no darījuma ir atkarīgs no valsts un uzņēmuma formas, un kalkulators to neaprēķina. Pirms vienošanās pārbaudiet nodokli pie sava grāmatveža.',
  rateMax: 'Procentu likme 0–{max} gadā.',
  how: {
    contract:
      'Līgumu slēdz rakstveidā saskaņā ar pārdevēja valsts tiesībām un paraksta pirms automašīnas nodošanas. Pārdevējs paliek īpašnieks, līdz visa cena ir samaksāta.',
    first:
      'Pirmo iemaksu un summu, kas vienāda ar PVN no visas cenas, samaksā pirms nodošanas. Kādu dokumentu pārdevējs par to sagatavo, ir atkarīgs no valsts – skatiet jautājumus zemāk.',
    register: 'Reģistrācija, apdrošināšana un pārvadājumu licence notiek saskaņā ar pārdevēja valsts noteikumiem – skatiet jautājumus zemāk.',
    final: 'Kad viss ir samaksāts, īpašuma tiesības pāriet pircējam un reģistru atjaunina saskaņā ar valsts noteikumiem – skatiet jautājumus zemāk.',
  },
  faq: {
    lawQ: 'Kuras valsts tiesības piemēro un ko sagatavo RAHTIS?',
    thresholdQ: 'Kad pārdevējs drīkst izbeigt darījumu vai atgūt automašīnu?',
    thresholdA:
      'Tikai tad, kad ir sasniegta likuma vai līguma kavējuma robeža – kalkulators augstāk to parāda šim darījumam – un, ja valsts to prasa, pēc rakstiska papildu termiņa. Norēķinu veic puses savā starpā saskaņā ar valsts tiesībām un līgumu; RAHTIS to neveic.',
    beforeQ: 'Kas jāizdara pirms nodošanas?',
    invoicesQ: 'Kā tiek sagatavoti rēķini?',
    afterQ: 'Kas notiek, kad viss ir samaksāts?',
    taxQ: 'Vai nomaksa atliek pārdevēja nodokli?',
    taxA: 'Tas ir atkarīgs no valsts un uzņēmuma formas. Jautājiet savam grāmatvedim, kurā gadā cenu apliek ar nodokli un kā tiek uzskaitīts automašīnas nolietojums.',
  },
  disclaimer: 'Kalkulators ir orientējošs un neaizstāj nodokļu vai juridisku konsultāciju.',
};

const lt: InstallmentCountryLandingCopy = {
  countryLabel: 'Sandorio šalis',
  countryApply: 'Rodyti',
  lede:
    'Į pensiją išeinantis verslininkas gauna gerą kainą už sunkvežimį, o naujas vežėjas gali pradėti be banko paskolos. Skaičiuoklė parodo įmokas, prieš perdavimą mokamą sumą su PVM, pardavėjo šalies vėlavimo ribas ir tai, kas nutinka, jei mokėjimai nutrūksta.',
  thresholdsTitle: 'Vėlavimo ribos ({country})',
  firstInvoiceHint: 'Pradinė įmoka {down} + suma, lygi visos kainos PVM, {vat}. Sunkvežimis perduodamas, kai suma sumokėta.',
  scenarioText:
    'Pirkėjas sumoka už pirmus mėnesius ir nustoja mokėti. Lentelė yra pavyzdys: pardavėjas susigrąžina sunkvežimį, kai pasiekiama riba, o sunkvežimio vertė įskaitoma pirkėjo naudai. Kada pardavėjas gali veikti – pasiekus įstatymo ar sutarties ribą ir, jei šalis to reikalauja, praėjus raštu nustatytam papildomam terminui – ir kaip atsiskaitoma, lemia pardavėjo šalies teisė ir sutartis.',
  taxNote:
    'Pardavėjo mokestis nuo sandorio priklauso nuo šalies ir įmonės formos, o skaičiuoklė jo neskaičiuoja. Prieš susitardami mokestį pasitikrinkite su savo buhalteriu.',
  rateMax: 'Palūkanos 0–{max} per metus.',
  how: {
    contract:
      'Sutartis sudaroma raštu pagal pardavėjo šalies teisę ir pasirašoma prieš perduodant sunkvežimį. Pardavėjas lieka savininku, kol sumokama visa kaina.',
    first:
      'Pradinė įmoka ir suma, lygi visos kainos PVM, sumokamos prieš perdavimą. Kokį dokumentą pardavėjas už tai išrašo, priklauso nuo šalies – žr. klausimus žemiau.',
    register: 'Registracija, draudimas ir vežimo licencija tvarkomi pagal pardavėjo šalies taisykles – žr. klausimus žemiau.',
    final: 'Kai viskas sumokėta, nuosavybės teisė pereina pirkėjui, o registras atnaujinamas pagal šalies taisykles – žr. klausimus žemiau.',
  },
  faq: {
    lawQ: 'Kurios šalies teisė taikoma ir ką parengia RAHTIS?',
    thresholdQ: 'Kada pardavėjas gali nutraukti sandorį arba susigrąžinti sunkvežimį?',
    thresholdA:
      'Tik tada, kai pasiekiama įstatymo arba sutarties vėlavimo riba – skaičiuoklė viršuje ją rodo šiam sandoriui – ir, jei šalis to reikalauja, praėjus raštu nustatytam papildomam terminui. Atsiskaitymą šalys atlieka tarpusavyje pagal šalies teisę ir sutartį; RAHTIS jo neatlieka.',
    beforeQ: 'Ką reikia padaryti prieš perdavimą?',
    invoicesQ: 'Kaip išrašomos sąskaitos?',
    afterQ: 'Kas nutinka, kai viskas sumokėta?',
    taxQ: 'Ar pardavimas išsimokėtinai atideda pardavėjo mokestį?',
    taxA: 'Tai priklauso nuo šalies ir įmonės formos. Paklauskite savo buhalterio, kuriais metais kaina apmokestinama ir kaip apskaitomas sunkvežimio nusidėvėjimas.',
  },
  disclaimer: 'Skaičiuoklė yra orientacinė ir nepakeičia mokesčių ar teisinės konsultacijos.',
};

const pl: InstallmentCountryLandingCopy = {
  countryLabel: 'Kraj sprzedaży',
  countryApply: 'Pokaż',
  lede:
    'Przewoźnik przechodzący na emeryturę dostaje dobrą cenę za pojazd, a nowa firma transportowa rusza bez kredytu bankowego. Kalkulator pokazuje raty, kwotę płatną przed wydaniem razem z VAT, progi opóźnienia w kraju sprzedawcy i to, co się dzieje, gdy płatności ustają.',
  thresholdsTitle: 'Progi opóźnienia ({country})',
  firstInvoiceHint: 'Wpłata własna {down} + kwota równa VAT od całej ceny {vat}. Pojazd jest wydawany po jej zapłacie.',
  scenarioText:
    'Kupujący płaci przez pierwsze miesiące, a potem przestaje. Tabela jest przykładem: sprzedawca odbiera pojazd po spełnieniu progu, a wartość pojazdu zalicza się na korzyść kupującego. Kiedy sprzedawca może działać – po spełnieniu progu z ustawy lub umowy i, jeśli kraj tego wymaga, po dodatkowym terminie wyznaczonym na piśmie – oraz jak wygląda rozliczenie, zależy od prawa kraju sprzedawcy i umowy.',
  taxNote:
    'Podatek sprzedawcy od sprzedaży zależy od kraju i formy firmy, a kalkulator go nie liczy. Zanim dobijesz targu, sprawdź podatek u swojego księgowego.',
  rateMax: 'Oprocentowanie 0–{max} rocznie.',
  how: {
    contract:
      'Umowę zawiera się na piśmie według prawa kraju sprzedawcy i podpisuje przed wydaniem pojazdu. Sprzedawca pozostaje właścicielem do zapłaty całej ceny.',
    first:
      'Wpłatę własną i kwotę równą VAT od całej ceny płaci się przed wydaniem. Jaki dokument wystawia na nią sprzedawca, zależy od kraju – zobacz pytania poniżej.',
    register: 'Rejestracja, ubezpieczenie i licencja transportowa – według przepisów kraju sprzedawcy; zobacz pytania poniżej.',
    final: 'Po spłacie całości własność przechodzi na kupującego, a rejestr jest aktualizowany według przepisów kraju – zobacz pytania poniżej.',
  },
  faq: {
    lawQ: 'Prawo którego kraju obowiązuje i co przygotowuje RAHTIS?',
    thresholdQ: 'Kiedy sprzedawca może zakończyć sprzedaż albo odebrać pojazd?',
    thresholdA:
      'Dopiero po spełnieniu progu opóźnienia z ustawy lub umowy – kalkulator powyżej pokazuje go dla tej transakcji – i, jeśli kraj tego wymaga, po dodatkowym terminie wyznaczonym na piśmie. Rozliczenie strony przeprowadzają między sobą według prawa kraju i umowy; RAHTIS go nie przeprowadza.',
    beforeQ: 'Co trzeba zrobić przed wydaniem pojazdu?',
    invoicesQ: 'Kto i jak wystawia faktury?',
    afterQ: 'Co się dzieje po spłacie całości?',
    taxQ: 'Czy sprzedaż na raty odracza podatek sprzedawcy?',
    taxA: 'To zależy od kraju i formy firmy. Zapytaj swojego księgowego, w którym roku cena jest opodatkowana i jak ujmuje się amortyzację pojazdu.',
  },
  disclaimer: 'Kalkulator ma charakter orientacyjny i nie zastępuje porady podatkowej ani prawnej.',
};

const de: InstallmentCountryLandingCopy = {
  countryLabel: 'Land des Kaufs',
  countryApply: 'Anzeigen',
  lede:
    'Ein Fuhrunternehmer, der in den Ruhestand geht, erzielt einen guten Preis für seinen Lkw, und ein neues Transportunternehmen startet ohne Bankkredit. Der Rechner zeigt die Raten, den vor der Übergabe fälligen Betrag mit Umsatzsteuer, die Verzugsschwellen im Land des Verkäufers und was passiert, wenn die Zahlungen ausbleiben.',
  thresholdsTitle: 'Verzugsschwellen ({country})',
  firstInvoiceHint: 'Anzahlung {down} + ein Betrag in Höhe der Umsatzsteuer auf den gesamten Kaufpreis {vat}. Der Lkw wird übergeben, sobald dieser Betrag bezahlt ist.',
  scenarioText:
    'Der Käufer zahlt die ersten Monate und hört dann auf. Die Tabelle ist ein Beispiel: Der Verkäufer nimmt den Lkw zurück, sobald die Schwelle erreicht ist, und der Wert des Lkw wird dem Käufer gutgeschrieben. Wann der Verkäufer handeln darf – nach der Schwelle aus Gesetz oder Vertrag und, wo das Land es verlangt, nach einer schriftlichen Nachfrist – und wie abgerechnet wird, richtet sich nach dem Recht des Landes des Verkäufers und dem Vertrag.',
  taxNote:
    'Die Steuer des Verkäufers auf den Verkauf hängt vom Land und von der Rechtsform ab, und der Rechner berechnet sie nicht. Lassen Sie die Steuer vor der Vereinbarung von Ihrem Steuerberater prüfen.',
  rateMax: 'Zinssatz 0–{max} pro Jahr.',
  how: {
    contract:
      'Der Vertrag wird schriftlich nach dem Recht des Landes des Verkäufers geschlossen und vor der Übergabe des Lkw unterschrieben. Der Verkäufer bleibt Eigentümer, bis der gesamte Kaufpreis bezahlt ist.',
    first:
      'Die Anzahlung und ein Betrag in Höhe der Umsatzsteuer auf den gesamten Kaufpreis werden vor der Übergabe bezahlt. Welches Dokument der Verkäufer dafür ausstellt, hängt vom Land ab – siehe die Fragen unten.',
    register: 'Zulassung, Versicherung und Güterkraftverkehrserlaubnis richten sich nach den Regeln im Land des Verkäufers – siehe die Fragen unten.',
    final: 'Sobald alles bezahlt ist, geht das Eigentum auf den Käufer über, und das Register wird nach den Regeln des Landes angepasst – siehe die Fragen unten.',
  },
  faq: {
    lawQ: 'Welches Recht gilt, und was erstellt RAHTIS?',
    thresholdQ: 'Wann darf der Verkäufer vom Kauf zurücktreten oder den Lkw zurücknehmen?',
    thresholdA:
      'Erst wenn die Verzugsschwelle aus Gesetz oder Vertrag erreicht ist – der Rechner oben zeigt sie für diesen Kauf – und, wo das Land es verlangt, nach einer schriftlichen Nachfrist. Die Abrechnung nehmen die Parteien untereinander nach dem Recht des Landes und dem Vertrag vor; RAHTIS führt sie nicht durch.',
    beforeQ: 'Was muss vor der Übergabe erledigt sein?',
    invoicesQ: 'Wie werden die Rechnungen ausgestellt?',
    afterQ: 'Was passiert, wenn alles bezahlt ist?',
    taxQ: 'Schiebt der Ratenkauf die Steuer des Verkäufers hinaus?',
    taxA: 'Das hängt vom Land und von der Rechtsform ab. Fragen Sie Ihren Steuerberater, in welchem Jahr der Kaufpreis versteuert wird und wie die Abschreibung des Lkw behandelt wird.',
  },
  disclaimer: 'Der Rechner dient der Orientierung und ersetzt keine Steuer- oder Rechtsberatung.',
};

const ru: InstallmentCountryLandingCopy = {
  countryLabel: 'Страна сделки',
  countryApply: 'Показать',
  lede:
    'Перевозчик, который уходит на пенсию, получает за машину хорошую цену, а новая транспортная компания начинает работу без банковского кредита. Калькулятор показывает платежи, сумму к оплате до передачи с НДС, пороги просрочки в стране продавца и что будет, если платежи прекратятся.',
  thresholdsTitle: 'Пороги просрочки ({country})',
  firstInvoiceHint: 'Первоначальный взнос {down} + сумма, равная НДС со всей цены, {vat}. Машина передаётся после оплаты.',
  scenarioText:
    'Покупатель платит первые месяцы, а потом перестаёт. Таблица — пример: продавец забирает машину, когда порог достигнут, а стоимость машины засчитывается в пользу покупателя. Когда продавец вправе действовать — после достижения порога по закону или договору и, если страна этого требует, после письменного дополнительного срока, — и как делается взаиморасчёт, определяют право страны продавца и договор.',
  taxNote:
    'Налог продавца с продажи зависит от страны и формы компании, калькулятор его не считает. Прежде чем заключать сделку, уточните налог у своего бухгалтера.',
  rateMax: 'Ставка 0–{max} годовых.',
  how: {
    contract:
      'Договор заключается письменно по праву страны продавца и подписывается до передачи машины. Продавец остаётся собственником, пока не оплачена вся цена.',
    first:
      'Первоначальный взнос и сумма, равная НДС со всей цены, оплачиваются до передачи. Какой документ продавец на них выставляет, зависит от страны — см. вопросы ниже.',
    register: 'Регистрация, страховка и лицензия на перевозки — по правилам страны продавца; см. вопросы ниже.',
    final: 'Когда всё выплачено, право собственности переходит к покупателю, а реестр обновляется по правилам страны — см. вопросы ниже.',
  },
  faq: {
    lawQ: 'Право какой страны действует и что готовит RAHTIS?',
    thresholdQ: 'Когда продавец может прекратить сделку или забрать машину?',
    thresholdA:
      'Только когда достигнут порог просрочки по закону или договору — калькулятор выше показывает его для этой сделки — и, если страна этого требует, после письменного дополнительного срока. Взаиморасчёт стороны проводят между собой по праву страны и договору; RAHTIS его не проводит.',
    beforeQ: 'Что нужно сделать до передачи?',
    invoicesQ: 'Как выставляются счета?',
    afterQ: 'Что происходит, когда всё выплачено?',
    taxQ: 'Откладывает ли рассрочка налог продавца?',
    taxA: 'Это зависит от страны и формы компании. Уточните у своего бухгалтера, в каком году цена продажи облагается налогом и как учитывается амортизация машины.',
  },
  disclaimer: 'Расчёт ориентировочный и не заменяет налоговую или юридическую консультацию.',
};

const ro: InstallmentCountryLandingCopy = {
  countryLabel: 'Țara vânzării',
  countryApply: 'Afișați',
  lede:
    'Transportatorul care iese la pensie obține un preț bun pentru camion, iar o firmă de transport nouă pornește fără credit bancar. Calculatorul arată ratele, suma de plătit înainte de predare cu TVA, pragurile de întârziere din țara vânzătorului și ce se întâmplă dacă plățile se opresc.',
  thresholdsTitle: 'Pragurile de întârziere ({country})',
  firstInvoiceHint: 'Avans {down} + o sumă egală cu TVA aferentă întregului preț, {vat}. Camionul se predă după plata acesteia.',
  scenarioText:
    'Cumpărătorul plătește primele luni și apoi nu mai plătește. Tabelul este un exemplu: vânzătorul recuperează camionul când pragul este atins, iar valoarea camionului se ia în calcul în favoarea cumpărătorului. Când poate acționa vânzătorul – după pragul din lege sau din contract și, dacă țara o cere, după un termen suplimentar acordat în scris – și cum se face regularizarea depind de legea țării vânzătorului și de contract.',
  taxNote:
    'Impozitul vânzătorului pe vânzare depinde de țară și de forma firmei, iar calculatorul nu îl calculează. Verificați impozitul cu contabilul dumneavoastră înainte să conveniți.',
  rateMax: 'Dobândă 0–{max} pe an.',
  how: {
    contract:
      'Contractul se încheie în scris potrivit legii țării vânzătorului și se semnează înainte de predarea camionului. Vânzătorul rămâne proprietar până la plata întregului preț.',
    first:
      'Avansul și o sumă egală cu TVA aferentă întregului preț se plătesc înainte de predare. Ce document emite vânzătorul pentru ele depinde de țară – vedeți întrebările de mai jos.',
    register: 'Înmatricularea, asigurarea și licența de transport urmează regulile țării vânzătorului – vedeți întrebările de mai jos.',
    final: 'După plata integrală, proprietatea trece la cumpărător, iar registrul se actualizează potrivit regulilor țării – vedeți întrebările de mai jos.',
  },
  faq: {
    lawQ: 'Legea cărei țări se aplică și ce pregătește RAHTIS?',
    thresholdQ: 'Când poate vânzătorul să rezilieze vânzarea sau să recupereze camionul?',
    thresholdA:
      'Numai când este atins pragul de întârziere din lege sau din contract – calculatorul de mai sus îl arată pentru această vânzare – și, dacă țara o cere, după un termen suplimentar acordat în scris. Regularizarea o fac părțile între ele, potrivit legii țării și contractului; RAHTIS nu o efectuează.',
    beforeQ: 'Ce trebuie făcut înainte de predare?',
    invoicesQ: 'Cum se emit facturile?',
    afterQ: 'Ce se întâmplă după plata integrală?',
    taxQ: 'Amână plata în rate impozitul vânzătorului?',
    taxA: 'Depinde de țară și de forma firmei. Întrebați-vă contabilul în ce an se impozitează prețul și cum se tratează amortizarea camionului.',
  },
  disclaimer: 'Calculatorul este orientativ și nu înlocuiește consultanța fiscală sau juridică.',
};

/* Нидерландский (на «je») и французский (на «vous»), 25.11.2026: перевод с английского. */
const nl: InstallmentCountryLandingCopy = {
  countryLabel: 'Land van verkoop',
  countryApply: 'Tonen',
  lede:
    'Een ondernemer die met pensioen gaat, krijgt een eerlijke prijs voor zijn truck, en een nieuw transportbedrijf kan starten zonder banklening. De calculator toont de termijnen, het bedrag dat vóór de levering met btw verschuldigd is, de achterstandsdrempels in het land van de verkoper en wat er gebeurt als de betalingen stoppen.',
  thresholdsTitle: 'Achterstandsdrempels ({country})',
  firstInvoiceHint: 'Aanbetaling {down} + een bedrag gelijk aan de btw over de volledige prijs {vat}. De truck wordt geleverd zodra dit is betaald.',
  scenarioText:
    'De koper betaalt de eerste maanden en stopt dan. De tabel is een voorbeeld: de verkoper neemt de truck terug zodra de drempel is bereikt, en de waarde van de truck wordt aan de koper gecrediteerd. Wanneer de verkoper mag optreden – na de drempel uit de wet of het contract en, als het land dat vereist, na een schriftelijke extra termijn – en hoe de afrekening gebeurt, volgt uit het recht van het land van de verkoper en het contract.',
  taxNote:
    'De belasting van de verkoper op de verkoop hangt af van het land en de rechtsvorm, en de calculator berekent die niet. Laat je boekhouder de belasting bevestigen voordat je akkoord gaat.',
  rateMax: 'Rente 0–{max} per jaar.',
  how: {
    contract:
      'Het contract wordt schriftelijk opgesteld volgens het recht van het land van de verkoper en ondertekend voordat de truck wordt geleverd. De verkoper blijft eigenaar tot de volledige prijs is betaald.',
    first:
      'De aanbetaling en een bedrag gelijk aan de btw over de volledige prijs worden vóór de levering betaald. Welk document de verkoper daarvoor opmaakt, hangt af van het land – zie de vragen hieronder.',
    register: 'Inschrijving, verzekering en vervoersvergunning volgen de regels van het land van de verkoper – zie de vragen hieronder.',
    final: 'Zodra alles is betaald, gaat de eigendom over op de koper en wordt het register bijgewerkt volgens de regels van het land – zie de vragen hieronder.',
  },
  faq: {
    lawQ: 'Welk recht is van toepassing, en wat stelt RAHTIS op?',
    thresholdQ: 'Wanneer mag de verkoper de verkoop ontbinden of de truck terugnemen?',
    thresholdA:
      'Pas wanneer de achterstandsdrempel uit de wet of het contract is bereikt – de calculator hierboven toont die voor deze koop – en, als het land dat vereist, na een schriftelijke extra termijn. De afrekening gebeurt tussen de partijen volgens het recht van het land en het contract; RAHTIS voert die niet uit.',
    beforeQ: 'Wat moet er vóór de levering gebeuren?',
    invoicesQ: 'Hoe worden de facturen opgemaakt?',
    afterQ: 'Wat gebeurt er als alles is betaald?',
    taxQ: 'Stelt verkoop op afbetaling de belasting van de verkoper uit?',
    taxA: 'Dat hangt af van het land en de rechtsvorm. Vraag je boekhouder in welk jaar de prijs wordt belast en hoe de afschrijving van de truck wordt verwerkt.',
  },
  disclaimer: 'De calculator is indicatief en vervangt geen fiscaal of juridisch advies.',
};

const fr: InstallmentCountryLandingCopy = {
  countryLabel: 'Pays de la vente',
  countryApply: 'Afficher',
  lede:
    'Un transporteur qui part à la retraite obtient un juste prix pour son camion, et une nouvelle entreprise de transport démarre sans prêt bancaire. Le calculateur affiche les échéances, le montant dû avant la remise du véhicule TVA comprise, les seuils de retard du pays du vendeur et ce qui se passe si les paiements s’arrêtent.',
  thresholdsTitle: 'Seuils de retard ({country})',
  firstInvoiceHint: 'Acompte {down} + un montant égal à la TVA sur le prix total {vat}. Le camion est remis une fois ce montant payé.',
  scenarioText:
    'L’acheteur paie les premiers mois, puis s’arrête. Le tableau est une illustration : le vendeur reprend le camion une fois le seuil atteint, et la valeur du camion est portée au crédit de l’acheteur. Le moment où le vendeur peut agir – après le seuil prévu par la loi ou le contrat et, si le pays l’exige, après un délai supplémentaire accordé par écrit – et la manière dont le décompte est établi relèvent du droit du pays du vendeur et du contrat.',
  taxNote:
    'L’impôt du vendeur sur la vente dépend du pays et de la forme de la société, et le calculateur ne le calcule pas. Faites confirmer l’impôt par votre comptable avant de vous engager.',
  rateMax: 'Taux d’intérêt 0–{max} par an.',
  how: {
    contract:
      'Le contrat est établi par écrit selon le droit du pays du vendeur et signé avant la remise du camion. Le vendeur reste propriétaire jusqu’au paiement intégral du prix.',
    first:
      'L’acompte et un montant égal à la TVA sur le prix total sont payés avant la remise. Le document que le vendeur émet pour ce paiement dépend du pays – voir les questions ci-dessous.',
    register: 'L’immatriculation, l’assurance et la licence de transport suivent les règles du pays du vendeur – voir les questions ci-dessous.',
    final: 'Une fois tout payé, la propriété passe à l’acheteur et le registre est mis à jour selon les règles du pays – voir les questions ci-dessous.',
  },
  faq: {
    lawQ: 'Quel droit s’applique, et que prépare RAHTIS ?',
    thresholdQ: 'Quand le vendeur peut-il résoudre la vente ou reprendre le camion ?',
    thresholdA:
      'Seulement lorsque le seuil de retard prévu par la loi ou le contrat est atteint – le calculateur ci-dessus l’indique pour cette vente – et, si le pays l’exige, après un délai supplémentaire accordé par écrit. Le décompte est établi entre les parties selon le droit du pays et le contrat ; RAHTIS ne s’en charge pas.',
    beforeQ: 'Que faut-il faire avant la remise ?',
    invoicesQ: 'Comment les factures sont-elles émises ?',
    afterQ: 'Que se passe-t-il une fois tout payé ?',
    taxQ: 'La vente à tempérament reporte-t-elle l’impôt du vendeur ?',
    taxA: 'Cela dépend du pays et de la forme de la société. Demandez à votre comptable en quelle année le prix est imposé et comment l’amortissement du camion est traité.',
  },
  disclaimer: 'Le calculateur est indicatif et ne remplace pas un conseil fiscal ou juridique.',
};

/* Čeština (vykání), 03.12.2026: překlad z angličtiny. */
const cs: InstallmentCountryLandingCopy = {
  countryLabel: 'Země prodeje',
  countryApply: 'Zobrazit',
  lede:
    'Dopravce, který končí s podnikáním, dostane za vozidlo férovou cenu a nová dopravní firma může začít bez banky. Kalkulačka ukáže splátky, částku splatnou před předáním vč. DPH, limity prodlení v zemi prodávajícího a co se stane, když platby ustanou.',
  thresholdsTitle: 'Limity prodlení ({country})',
  firstInvoiceHint: 'Akontace {down} + částka ve výši DPH z celé ceny {vat}. Vozidlo se předá po jejím zaplacení.',
  scenarioText:
    'Kupující zaplatí první měsíce a pak přestane. Tabulka je jen ilustrace: prodávající si vozidlo vezme zpět, jakmile je limit dosažen, a hodnota vozidla se započte ve prospěch kupujícího. Kdy smí prodávající jednat – po dosažení limitu ze zákona nebo ze smlouvy a tam, kde to země vyžaduje, po písemné dodatečné lhůtě – a jak proběhne vypořádání, se řídí právem země prodávajícího a smlouvou.',
  taxNote:
    'Daň prodávajícího z prodeje závisí na zemi a právní formě firmy a kalkulačka ji nepočítá. Než se dohodnete, nechte si daň potvrdit od svého účetního.',
  rateMax: 'Úrok 0–{max} ročně.',
  how: {
    contract:
      'Smlouva se uzavírá písemně podle práva země prodávajícího a podepisuje se před předáním vozidla. Prodávající zůstává vlastníkem, dokud není zaplacena celá cena.',
    first:
      'Akontace a částka ve výši DPH z celé ceny se platí před předáním. Jaký doklad na ně prodávající vystaví, závisí na zemi – viz otázky níže.',
    register: 'Registrace, pojištění a licence k podnikání v silniční dopravě se řídí pravidly země prodávajícího – viz otázky níže.',
    final: 'Po úplném zaplacení přechází vlastnictví na kupujícího a registr se aktualizuje podle pravidel dané země – viz otázky níže.',
  },
  faq: {
    lawQ: 'Kterým právem se prodej řídí a co RAHTIS připraví?',
    thresholdQ: 'Kdy může prodávající od prodeje odstoupit nebo si vozidlo vzít zpět?',
    thresholdA:
      'Jen když je dosažen limit prodlení ze zákona nebo ze smlouvy – kalkulačka výše ho pro tento obchod ukazuje – a tam, kde to země vyžaduje, po písemné dodatečné lhůtě. Vypořádání provádějí strany mezi sebou podle práva země a smlouvy; RAHTIS ho neprovádí.',
    beforeQ: 'Co je třeba udělat před předáním?',
    invoicesQ: 'Jak se vystavují faktury?',
    afterQ: 'Co se stane po úplném zaplacení?',
    taxQ: 'Odkládají splátky daň prodávajícího?',
    taxA: 'Záleží na zemi a právní formě firmy. Zeptejte se svého účetního, ve kterém roce se cena zdaňuje a jak se zachází s odpisy vozidla.',
  },
  disclaimer: 'Kalkulačka je orientační a nenahrazuje daňové ani právní poradenství.',
};

/* Español (usted), 04.12.2026: traducción del inglés. */
const es: InstallmentCountryLandingCopy = {
  countryLabel: 'País de la venta',
  countryApply: 'Mostrar',
  lede:
    'El transportista autónomo que se jubila obtiene un precio justo por su camión, y una nueva empresa de transporte puede arrancar sin financiación bancaria. La calculadora muestra los pagos, el importe con IVA que se paga antes de la entrega, los umbrales de impago del país del vendedor y qué ocurre si se dejan de pagar los plazos.',
  thresholdsTitle: 'Umbrales de impago ({country})',
  firstInvoiceHint: 'Entrada {down} + un importe igual al IVA de todo el precio {vat}. El camión se entrega una vez pagado.',
  scenarioText:
    'El comprador paga los primeros meses y deja de pagar. La tabla es una ilustración: el vendedor recupera el camión cuando se alcanza el umbral y el valor del camión se abona al comprador. Cuándo puede actuar el vendedor (tras el umbral de la ley o del contrato y, si el país lo exige, tras un plazo adicional por escrito) y cómo se hace la liquidación dependen de la ley del país del vendedor y del contrato.',
  taxNote:
    'El impuesto del vendedor por la venta depende del país y de la forma jurídica de la empresa, y la calculadora no lo calcula. Pida a su asesor fiscal que confirme el impuesto antes de cerrar el acuerdo.',
  rateMax: 'Interés 0–{max} anual.',
  how: {
    contract:
      'El contrato se formaliza por escrito conforme a la ley del país del vendedor y se firma antes de entregar el camión. El vendedor conserva la propiedad hasta que se paga todo el precio.',
    first:
      'La entrada y un importe igual al IVA de todo el precio se pagan antes de la entrega. El documento que emite el vendedor por este importe depende del país: consulte las preguntas más abajo.',
    register: 'La matriculación, el seguro y la autorización de transporte siguen las normas del país del vendedor: consulte las preguntas más abajo.',
    final: 'Una vez pagado todo, la propiedad pasa al comprador y el registro se actualiza según las normas del país: consulte las preguntas más abajo.',
  },
  faq: {
    lawQ: '¿Qué ley se aplica y qué prepara RAHTIS?',
    thresholdQ: '¿Cuándo puede el vendedor resolver la venta o recuperar el camión?',
    thresholdA:
      'Solo cuando se alcanza el umbral de impago de la ley o del contrato (la calculadora de arriba lo muestra para esta operación) y, si el país lo exige, tras un plazo adicional por escrito. La liquidación la hacen las partes entre sí conforme a la ley del país y al contrato; RAHTIS no la realiza.',
    beforeQ: '¿Qué hay que hacer antes de la entrega?',
    invoicesQ: '¿Cómo se emiten las facturas?',
    afterQ: '¿Qué ocurre cuando todo está pagado?',
    taxQ: '¿Los plazos aplazan el impuesto del vendedor?',
    taxA: 'Depende del país y de la forma jurídica de la empresa. Pregunte a su asesor fiscal en qué año tributa el precio y cómo se trata la amortización del camión.',
  },
  disclaimer: 'La calculadora es orientativa y no sustituye el asesoramiento fiscal ni jurídico.',
};

/* Italiano, 04.12.2026: traduzione dall’inglese. */
const it: InstallmentCountryLandingCopy = {
  countryLabel: 'Paese della vendita',
  countryApply: 'Mostra',
  lede:
    'Il padroncino che va in pensione ricava un prezzo giusto dal suo camion, e una nuova impresa di trasporto può partire senza passare dalla banca. Il calcolatore mostra le rate, l’importo IVA inclusa da pagare prima della consegna, le soglie di ritardo nei pagamenti del paese del venditore e cosa succede se i pagamenti si interrompono.',
  thresholdsTitle: 'Soglie di ritardo nei pagamenti ({country})',
  firstInvoiceHint: 'Anticipo {down} + un importo pari all’IVA sull’intero prezzo {vat}. Il camion viene consegnato dopo il pagamento.',
  scenarioText:
    'L’acquirente paga i primi mesi e poi smette. La tabella è solo un esempio: il venditore riprende il camion una volta raggiunta la soglia, e il valore del camion viene accreditato all’acquirente. Quando il venditore può agire – dopo la soglia prevista dalla legge o dal contratto e, se il paese lo richiede, dopo un ulteriore termine dato per iscritto – e come avviene la liquidazione dipende dalla legge del paese del venditore e dal contratto.',
  taxNote:
    'Le imposte del venditore sulla vendita dipendono dal paese e dalla forma giuridica dell’azienda, e il calcolatore non le calcola. Prima di accordarti, fattele confermare dal tuo commercialista.',
  rateMax: 'Interessi 0–{max} annui.',
  how: {
    contract:
      'Il contratto si stipula per iscritto secondo la legge del paese del venditore e si firma prima della consegna del camion. Il venditore resta proprietario finché non è pagato l’intero prezzo.',
    first:
      'L’anticipo e un importo pari all’IVA sull’intero prezzo si pagano prima della consegna. Il documento che il venditore emette per questo dipende dal paese – vedi le domande qui sotto.',
    register: 'Immatricolazione, assicurazione e licenza di trasporto seguono le regole del paese del venditore – vedi le domande qui sotto.',
    final: 'Una volta pagato tutto, la proprietà passa all’acquirente e il registro viene aggiornato secondo le regole del paese – vedi le domande qui sotto.',
  },
  faq: {
    lawQ: 'La legge di quale paese si applica e cosa prepara RAHTIS?',
    thresholdQ: 'Quando il venditore può risolvere la vendita o riprendersi il camion?',
    thresholdA:
      'Solo quando è raggiunta la soglia di ritardo prevista dalla legge o dal contratto – il calcolatore qui sopra la mostra per questa operazione – e, se il paese lo richiede, dopo un ulteriore termine dato per iscritto. La liquidazione avviene tra le parti secondo la legge del paese e il contratto; RAHTIS non se ne occupa.',
    beforeQ: 'Cosa bisogna fare prima della consegna?',
    invoicesQ: 'Come vengono emesse le fatture?',
    afterQ: 'Cosa succede quando è tutto pagato?',
    taxQ: 'Con le rate il venditore paga le imposte più tardi?',
    taxA: 'Dipende dal paese e dalla forma giuridica dell’azienda. Chiedi al tuo commercialista in quale anno il prezzo viene tassato e come si tratta l’ammortamento del camion.',
  },
  disclaimer: 'Il calcolatore è indicativo e non sostituisce una consulenza fiscale o legale.',
};

/* Português europeu, 04.12.2026: tradução do inglês. */
const pt: InstallmentCountryLandingCopy = {
  countryLabel: 'País da venda',
  countryApply: 'Mostrar',
  lede:
    'Um transportador por conta própria que se reforma recebe um preço justo pelo camião, e uma nova transportadora pode arrancar sem financiamento bancário. A calculadora mostra as prestações, o montante com IVA a pagar antes da entrega, os limites de atraso do país do vendedor e o que acontece se os pagamentos pararem.',
  thresholdsTitle: 'Limites de atraso ({country})',
  firstInvoiceHint: 'Entrada {down} + um montante igual ao IVA sobre o preço total {vat}. O camião é entregue depois de pago.',
  scenarioText:
    'O comprador paga os primeiros meses e deixa de pagar. A tabela é uma ilustração: o vendedor recupera o camião quando o limite é atingido, e o valor do camião é creditado ao comprador. Quando o vendedor pode agir – depois do limite da lei ou do contrato e, se o país o exigir, de um prazo adicional concedido por escrito – e como se faz a liquidação dependem da lei do país do vendedor e do contrato.',
  taxNote:
    'O imposto do vendedor sobre a venda depende do país e da forma jurídica da empresa, e a calculadora não o calcula. Peça ao seu contabilista que confirme o imposto antes de fechar o acordo.',
  rateMax: 'Juro: 0–{max} por ano.',
  how: {
    contract:
      'O contrato é celebrado por escrito ao abrigo da lei do país do vendedor e assinado antes da entrega do camião. O vendedor mantém a propriedade até o preço total estar pago.',
    first:
      'A entrada e um montante igual ao IVA sobre o preço total são pagos antes da entrega. O documento que o vendedor emite por este montante depende do país – veja as perguntas abaixo.',
    register: 'O registo, o seguro e a licença de transporte seguem as regras do país do vendedor – veja as perguntas abaixo.',
    final: 'Quando tudo estiver pago, a propriedade passa para o comprador e o registo é atualizado conforme as regras do país – veja as perguntas abaixo.',
  },
  faq: {
    lawQ: 'A lei de que país se aplica e o que prepara o RAHTIS?',
    thresholdQ: 'Quando pode o vendedor resolver a venda ou recuperar o camião?',
    thresholdA:
      'Só quando o limite de atraso da lei ou do contrato é atingido – a calculadora acima mostra-o para este negócio – e, se o país o exigir, depois de um prazo adicional concedido por escrito. A liquidação é feita entre as partes nos termos da lei do país e do contrato; o RAHTIS não a efetua.',
    beforeQ: 'O que é preciso fazer antes da entrega?',
    invoicesQ: 'Como são emitidas as faturas?',
    afterQ: 'O que acontece quando tudo estiver pago?',
    taxQ: 'As prestações adiam o imposto do vendedor?',
    taxA: 'Depende do país e da forma jurídica da empresa. Pergunte ao seu contabilista em que ano o preço é tributado e como é tratada a depreciação do camião.',
  },
  disclaimer: 'A calculadora é indicativa e não substitui aconselhamento fiscal ou jurídico.',
};

/* Ελληνικά (πληθυντικός ευγενείας), 04.12.2026: μετάφραση από τα αγγλικά. */
const el: InstallmentCountryLandingCopy = {
  countryLabel: 'Χώρα πώλησης',
  countryApply: 'Εμφάνιση',
  lede:
    'Ο ιδιοκτήτης-οδηγός που βγαίνει στη σύνταξη πουλά το φορτηγό του σε δίκαιη τιμή, και μια νέα μεταφορική εταιρεία μπορεί να ξεκινήσει χωρίς δάνειο από τράπεζα. Ο υπολογιστής δείχνει τις δόσεις, το ποσό με ΦΠΑ που καταβάλλεται πριν από την παράδοση, τα όρια καθυστέρησης πληρωμών της χώρας του πωλητή και τι γίνεται αν σταματήσουν οι πληρωμές.',
  thresholdsTitle: 'Όρια καθυστέρησης πληρωμών ({country})',
  firstInvoiceHint: 'Προκαταβολή {down} + ποσό ίσο με τον ΦΠΑ επί ολόκληρης της τιμής {vat}. Το φορτηγό παραδίδεται μόλις πληρωθεί το ποσό.',
  scenarioText:
    'Ο αγοραστής πληρώνει τους πρώτους μήνες και σταματά. Ο πίνακας είναι ενδεικτικός: ο πωλητής παίρνει πίσω το φορτηγό μόλις συμπληρωθεί το όριο, και η αξία του φορτηγού πιστώνεται στον αγοραστή. Πότε μπορεί να ενεργήσει ο πωλητής – μετά το όριο του νόμου ή της σύμβασης και, όπου το απαιτεί η χώρα, μετά από πρόσθετη προθεσμία που δίνεται γραπτώς – και πώς γίνεται η εκκαθάριση ορίζονται από το δίκαιο της χώρας του πωλητή και τη σύμβαση.',
  taxNote:
    'Ο φόρος του πωλητή επί της πώλησης εξαρτάται από τη χώρα και τη νομική μορφή της εταιρείας, και ο υπολογιστής δεν τον υπολογίζει. Ζητήστε από τον λογιστή σας να επιβεβαιώσει τον φόρο πριν συμφωνήσετε.',
  rateMax: 'Επιτόκιο 0–{max} ετησίως.',
  how: {
    contract:
      'Η σύμβαση συνάπτεται γραπτώς σύμφωνα με το δίκαιο της χώρας του πωλητή και υπογράφεται πριν από την παράδοση του φορτηγού. Ο πωλητής παραμένει κύριος μέχρι να εξοφληθεί ολόκληρη η τιμή.',
    first:
      'Η προκαταβολή και ποσό ίσο με τον ΦΠΑ επί ολόκληρης της τιμής καταβάλλονται πριν από την παράδοση. Ποιο παραστατικό εκδίδει ο πωλητής γι’ αυτό εξαρτάται από τη χώρα – δείτε τις ερωτήσεις παρακάτω.',
    register: 'Η ταξινόμηση, η ασφάλιση και η άδεια μεταφορέα ακολουθούν τους κανόνες της χώρας του πωλητή – δείτε τις ερωτήσεις παρακάτω.',
    final: 'Μόλις εξοφληθούν όλα, η κυριότητα περνά στον αγοραστή και το μητρώο ενημερώνεται όπως ορίζουν οι κανόνες της χώρας – δείτε τις ερωτήσεις παρακάτω.',
  },
  faq: {
    lawQ: 'Ποιας χώρας το δίκαιο ισχύει και τι ετοιμάζει το RAHTIS;',
    thresholdQ: 'Πότε μπορεί ο πωλητής να λύσει τη σύμβαση ή να πάρει πίσω το φορτηγό;',
    thresholdA:
      'Μόνο όταν συμπληρωθεί το όριο καθυστέρησης του νόμου ή της σύμβασης – ο υπολογιστής παραπάνω το δείχνει για αυτή τη συναλλαγή – και, όπου το απαιτεί η χώρα, μετά από πρόσθετη προθεσμία που δίνεται γραπτώς. Η εκκαθάριση γίνεται μεταξύ των μερών σύμφωνα με το δίκαιο της χώρας και τη σύμβαση· το RAHTIS δεν τη διενεργεί.',
    beforeQ: 'Τι πρέπει να γίνει πριν από την παράδοση;',
    invoicesQ: 'Πώς εκδίδονται τα τιμολόγια;',
    afterQ: 'Τι γίνεται όταν εξοφληθούν όλα;',
    taxQ: 'Οι δόσεις μεταθέτουν χρονικά τον φόρο του πωλητή;',
    taxA: 'Εξαρτάται από τη χώρα και τη νομική μορφή της εταιρείας. Ρωτήστε τον λογιστή σας σε ποιο έτος φορολογείται η τιμή και πώς αντιμετωπίζονται οι αποσβέσεις του φορτηγού.',
  },
  disclaimer: 'Ο υπολογιστής είναι ενδεικτικός και δεν αντικαθιστά φορολογική ή νομική συμβουλή.',
};

/* Български (учтива форма „вие“), 04.12.2026: превод от английски. */
const bg: InstallmentCountryLandingCopy = {
  countryLabel: 'Държава на продажбата',
  countryApply: 'Покажи',
  lede:
    'Превозвач, който прекратява дейността си, получава справедлива цена за камиона, а нова транспортна фирма може да започне без банка. Калкулаторът показва вноските, сумата с ДДС, дължима преди предаването, праговете на забава в държавата на продавача и какво става, ако плащанията спрат.',
  thresholdsTitle: 'Прагове на забава ({country})',
  firstInvoiceHint: 'Първоначална вноска {down} + сума, равна на ДДС върху цялата цена {vat}. Камионът се предава след плащането ѝ.',
  scenarioText:
    'Купувачът плаща първите месеци и спира. Таблицата е само илюстрация: продавачът си взема камиона обратно, щом прагът бъде достигнат, а стойността на камиона се приспада в полза на купувача. Кога продавачът може да действа – след прага по закон или по договор и, където държавата го изисква, след писмен допълнителен срок – и как се извършва уреждането на сметките, се определя от правото на държавата на продавача и от договора.',
  taxNote:
    'Данъкът на продавача от продажбата зависи от държавата и правната форма на фирмата и калкулаторът не го изчислява. Преди да се договорите, проверете данъка със счетоводителя си.',
  rateMax: 'Лихва 0–{max} годишно.',
  how: {
    contract:
      'Договорът се сключва писмено по правото на държавата на продавача и се подписва преди предаването на камиона. Продавачът остава собственик, докато не бъде платена цялата цена.',
    first:
      'Първоначалната вноска и сума, равна на ДДС върху цялата цена, се плащат преди предаването. Какъв документ издава продавачът за тях, зависи от държавата – вижте въпросите по-долу.',
    register: 'Регистрацията, застраховката и лицензът за превоз следват правилата на държавата на продавача – вижте въпросите по-долу.',
    final: 'След пълното плащане собствеността преминава към купувача и регистърът се актуализира според правилата на държавата – вижте въпросите по-долу.',
  },
  faq: {
    lawQ: 'Правото на коя държава се прилага и какво подготвя RAHTIS?',
    thresholdQ: 'Кога продавачът може да прекрати продажбата или да вземе камиона обратно?',
    thresholdA:
      'Само когато прагът на забава по закон или по договор е достигнат – калкулаторът по-горе го показва за тази сделка – и, където държавата го изисква, след писмен допълнителен срок. Уреждането на сметките се извършва между страните по правото на държавата и договора; RAHTIS не го извършва.',
    beforeQ: 'Какво трябва да се направи преди предаването?',
    invoicesQ: 'Как се издават фактурите?',
    afterQ: 'Какво става, когато всичко е платено?',
    taxQ: 'Отлагат ли вноските данъка на продавача?',
    taxA: 'Зависи от държавата и правната форма на фирмата. Попитайте счетоводителя си в коя година се облага цената и как се третира амортизацията на камиона.',
  },
  disclaimer: 'Калкулаторът е ориентировъчен и не замества данъчна или правна консултация.',
};

/* Hrvatski (persiranje), 04.12.2026: prijevod s engleskog. */
const hr: InstallmentCountryLandingCopy = {
  countryLabel: 'Zemlja prodaje',
  countryApply: 'Prikaži',
  lede:
    'Prijevoznik koji se povlači iz posla dobiva poštenu cijenu za kamion, a nova prijevoznička tvrtka može početi bez banke. Kalkulator prikazuje obroke, iznos s PDV-om koji dospijeva prije predaje, pragove kašnjenja u zemlji prodavatelja i što se događa ako plaćanja prestanu.',
  thresholdsTitle: 'Pragovi kašnjenja ({country})',
  firstInvoiceHint: 'Učešće {down} + iznos jednak PDV-u na cijelu cijenu {vat}. Kamion se predaje nakon što se taj iznos plati.',
  scenarioText:
    'Kupac plaća prvih nekoliko mjeseci, a zatim prestane. Tablica je samo ilustracija: prodavatelj uzima kamion natrag čim je prag dosegnut, a vrijednost kamiona uračunava se u korist kupca. Kada prodavatelj smije postupiti – nakon praga iz zakona ili ugovora te, gdje to zemlja zahtijeva, nakon pisanog dodatnog roka – i kako se provodi obračun, uređuju pravo zemlje prodavatelja i ugovor.',
  taxNote:
    'Porez prodavatelja na prodaju ovisi o zemlji i pravnom obliku tvrtke, a kalkulator ga ne izračunava. Prije dogovora provjerite porez sa svojim računovođom.',
  rateMax: 'Kamata 0–{max} godišnje.',
  how: {
    contract:
      'Ugovor se sklapa u pisanom obliku prema pravu zemlje prodavatelja i potpisuje prije predaje kamiona. Prodavatelj ostaje vlasnik dok cijela cijena ne bude plaćena.',
    first:
      'Učešće i iznos jednak PDV-u na cijelu cijenu plaćaju se prije predaje. Koju ispravu prodavatelj za to izdaje, ovisi o zemlji – pogledajte pitanja u nastavku.',
    register: 'Registracija, osiguranje i licencija za prijevoz uređuju se pravilima zemlje prodavatelja – pogledajte pitanja u nastavku.',
    final: 'Nakon potpune otplate vlasništvo prelazi na kupca, a registar se ažurira prema pravilima zemlje – pogledajte pitanja u nastavku.',
  },
  faq: {
    lawQ: 'Pravo koje zemlje vrijedi i što priprema RAHTIS?',
    thresholdQ: 'Kada prodavatelj smije raskinuti prodaju ili uzeti kamion natrag?',
    thresholdA:
      'Samo kada je dosegnut prag kašnjenja iz zakona ili ugovora – kalkulator iznad ga prikazuje za ovaj posao – te, gdje to zemlja zahtijeva, nakon pisanog dodatnog roka. Obračun provode stranke međusobno prema pravu zemlje i ugovoru; RAHTIS ga ne provodi.',
    beforeQ: 'Što treba učiniti prije predaje?',
    invoicesQ: 'Kako se izdaju računi?',
    afterQ: 'Što se događa kada je sve plaćeno?',
    taxQ: 'Odgađaju li obroci porez prodavatelja?',
    taxA: 'Ovisi o zemlji i pravnom obliku tvrtke. Pitajte svog računovođu u kojoj se godini cijena oporezuje i kako se postupa s amortizacijom kamiona.',
  },
  disclaimer: 'Kalkulator je okviran i ne zamjenjuje porezni ni pravni savjet.',
};

/* Slovenščina (vikanje), 04.12.2026: prevod iz angleščine. */
const sl: InstallmentCountryLandingCopy = {
  countryLabel: 'Država prodaje',
  countryApply: 'Prikaži',
  lede:
    'Samostojni prevoznik, ki gre v pokoj, dobi za tovornjak pošteno ceno, novo prevozno podjetje pa lahko začne brez banke. Kalkulator prikaže obroke, znesek z DDV, ki ga je treba plačati pred izročitvijo, pragove zamude v državi prodajalca in kaj se zgodi, če plačila prenehajo.',
  thresholdsTitle: 'Pragovi zamude ({country})',
  firstInvoiceHint: 'Polog {down} + znesek v višini DDV od celotne cene {vat}. Tovornjak se izroči, ko je plačan.',
  scenarioText:
    'Kupec plača prve mesece in nato preneha. Tabela je le ponazoritev: prodajalec vzame tovornjak nazaj, ko je prag dosežen, vrednost tovornjaka pa se kupcu všteje v dobro. Kdaj sme prodajalec ukrepati – po pragu iz zakona ali pogodbe in, kjer to zahteva država, po pisnem dodatnem roku – in kako poteka poračun, določata pravo države prodajalca in pogodba.',
  taxNote:
    'Davek prodajalca od prodaje je odvisen od države in pravne oblike podjetja, kalkulator ga ne izračuna. Preden se dogovorite, naj davek preveri vaš računovodja.',
  rateMax: 'Obresti 0–{max} letno.',
  how: {
    contract:
      'Pogodba se sklene v pisni obliki po pravu države prodajalca in podpiše pred izročitvijo tovornjaka. Prodajalec ostane lastnik, dokler ni plačana celotna cena.',
    first:
      'Polog in znesek v višini DDV od celotne cene se plačata pred izročitvijo. Kateri dokument zanju izda prodajalec, je odvisno od države – glejte vprašanja spodaj.',
    register: 'Registracija, zavarovanje in licenca za prevoz sledijo pravilom države prodajalca – glejte vprašanja spodaj.',
    final: 'Ko je vse plačano, lastništvo preide na kupca in register se posodobi po pravilih države – glejte vprašanja spodaj.',
  },
  faq: {
    lawQ: 'Pravo katere države velja in kaj pripravi RAHTIS?',
    thresholdQ: 'Kdaj lahko prodajalec odstopi od prodaje ali vzame tovornjak nazaj?',
    thresholdA:
      'Samo ko je dosežen prag zamude iz zakona ali pogodbe – kalkulator zgoraj ga prikaže za ta posel – in, kjer to zahteva država, po pisnem dodatnem roku. Poračun izvedeta stranki med seboj po pravu države in pogodbi; RAHTIS ga ne izvaja.',
    beforeQ: 'Kaj je treba urediti pred izročitvijo?',
    invoicesQ: 'Kako se izdajajo računi?',
    afterQ: 'Kaj se zgodi, ko je vse plačano?',
    taxQ: 'Ali obroki odložijo davek prodajalca?',
    taxA: 'Odvisno od države in pravne oblike podjetja. Vprašajte svojega računovodjo, v katerem letu se cena obdavči in kako se obravnava amortizacija tovornjaka.',
  },
  disclaimer: 'Izračun je informativen in ne nadomešča davčnega ali pravnega svetovanja.',
};

/* Slovenčina (vykanie), 04.12.2026: preklad z angličtiny. */
const sk: InstallmentCountryLandingCopy = {
  countryLabel: 'Krajina predaja',
  countryApply: 'Zobraziť',
  lede:
    'Dopravca, ktorý končí s podnikaním, dostane za vozidlo férovú cenu a nová dopravná firma môže začať bez banky. Kalkulačka ukáže splátky, sumu splatnú pred odovzdaním vrátane DPH, limity omeškania v krajine predávajúceho a čo sa stane, keď platby prestanú.',
  thresholdsTitle: 'Limity omeškania ({country})',
  firstInvoiceHint: 'Akontácia {down} + suma vo výške DPH z celej ceny {vat}. Vozidlo sa odovzdá po jej zaplatení.',
  scenarioText:
    'Kupujúci zaplatí prvé mesiace a potom prestane. Tabuľka je len ilustrácia: predávajúci si vozidlo vezme späť, keď je limit dosiahnutý, a hodnota vozidla sa započíta v prospech kupujúceho. Kedy smie predávajúci konať – po dosiahnutí limitu zo zákona alebo zo zmluvy a tam, kde to krajina vyžaduje, po písomnej dodatočnej lehote – a ako prebehne vyúčtovanie, sa riadi právom krajiny predávajúceho a zmluvou.',
  taxNote:
    'Daň predávajúceho z predaja závisí od krajiny a právnej formy firmy a kalkulačka ju nepočíta. Skôr než sa dohodnete, nechajte si daň potvrdiť od svojho účtovníka.',
  rateMax: 'Úrok 0–{max} ročne.',
  how: {
    contract:
      'Zmluva sa uzatvára písomne podľa práva krajiny predávajúceho a podpisuje sa pred odovzdaním vozidla. Predávajúci zostáva vlastníkom, kým nie je zaplatená celá cena.',
    first:
      'Akontácia a suma vo výške DPH z celej ceny sa platia pred odovzdaním. Aký doklad na ne predávajúci vystaví, závisí od krajiny – pozrite otázky nižšie.',
    register: 'Evidencia vozidla, poistenie a licencia na prevádzkovanie dopravy sa riadia pravidlami krajiny predávajúceho – pozrite otázky nižšie.',
    final: 'Po úplnom zaplatení prechádza vlastníctvo na kupujúceho a register sa aktualizuje podľa pravidiel danej krajiny – pozrite otázky nižšie.',
  },
  faq: {
    lawQ: 'Ktorým právom sa predaj riadi a čo RAHTIS pripraví?',
    thresholdQ: 'Kedy môže predávajúci od predaja odstúpiť alebo si vozidlo vziať späť?',
    thresholdA:
      'Len keď je dosiahnutý limit omeškania zo zákona alebo zo zmluvy – kalkulačka vyššie ho pre tento obchod ukazuje – a tam, kde to krajina vyžaduje, po písomnej dodatočnej lehote. Vyúčtovanie robia strany medzi sebou podľa práva krajiny a zmluvy; RAHTIS ho nevykonáva.',
    beforeQ: 'Čo treba urobiť pred odovzdaním?',
    invoicesQ: 'Ako sa vystavujú faktúry?',
    afterQ: 'Čo sa stane po úplnom zaplatení?',
    taxQ: 'Odkladajú splátky daň predávajúceho?',
    taxA: 'Závisí to od krajiny a právnej formy firmy. Opýtajte sa svojho účtovníka, v ktorom roku sa cena zdaňuje a ako sa zaobchádza s odpismi vozidla.',
  },
  disclaimer: 'Kalkulačka je orientačná a nenahrádza daňové ani právne poradenstvo.',
};

/* Magyar (magázó), 04.12.2026: fordítás angolból. */
const hu: InstallmentCountryLandingCopy = {
  countryLabel: 'Az eladás országa',
  countryApply: 'Megjelenítés',
  lede:
    'A visszavonuló egyéni fuvarozó tisztességes árat kap a teherautóért, egy új fuvarozó cég pedig bank nélkül indulhat. A kalkulátor megmutatja a részleteket, az átadás előtt fizetendő összeget áfával, az eladó országának késedelmi küszöbeit, és hogy mi történik, ha a fizetések elmaradnak.',
  thresholdsTitle: 'Késedelmi küszöbök ({country})',
  firstInvoiceHint: 'Előleg {down} + a teljes ár áfájával egyező összeg {vat}. A teherautót ennek kifizetése után adják át.',
  scenarioText:
    'A vevő kifizeti az első hónapokat, majd abbahagyja. A táblázat csak szemléltetés: az eladó a küszöb teljesülésekor visszaveszi a teherautót, és annak értékét a vevő javára jóváírják. Hogy az eladó mikor léphet – a törvényi vagy szerződéses küszöb után, és ahol az ország előírja, írásbeli póthatáridő után –, és hogyan történik az elszámolás, azt az eladó országának joga és a szerződés határozza meg.',
  taxNote:
    'Az eladó adója az eladás után az országtól és a cégformától függ, a kalkulátor nem számolja ki. Mielőtt megállapodik, ellenőriztesse az adót a könyvelőjével.',
  rateMax: 'Kamat évi 0–{max}.',
  how: {
    contract:
      'A szerződést írásban, az eladó országának joga szerint kötik, és a teherautó átadása előtt írják alá. A teljes vételár kifizetéséig az eladó marad a tulajdonos.',
    first:
      'Az előleget és a teljes ár áfájával egyező összeget az átadás előtt kell kifizetni. Hogy az eladó milyen bizonylatot állít ki róla, az országtól függ – lásd az alábbi kérdéseket.',
    register: 'A forgalmi nyilvántartásra, a biztosításra és a közúti árufuvarozói engedélyre az eladó országának szabályai vonatkoznak – lásd az alábbi kérdéseket.',
    final: 'A teljes kifizetés után a tulajdonjog a vevőre száll, és a nyilvántartást az ország szabályai szerint frissítik – lásd az alábbi kérdéseket.',
  },
  faq: {
    lawQ: 'Melyik ország joga az irányadó, és mit készít elő a RAHTIS?',
    thresholdQ: 'Mikor állhat el az eladó az adásvételtől, vagy mikor veheti vissza a teherautót?',
    thresholdA:
      'Csak akkor, ha a törvényi vagy szerződéses késedelmi küszöb teljesül – a fenti kalkulátor megmutatja ennél az ügyletnél –, és ahol az ország előírja, írásbeli póthatáridő után. Az elszámolást a felek egymás között végzik az ország joga és a szerződés szerint; a RAHTIS nem végzi el.',
    beforeQ: 'Mit kell elintézni az átadás előtt?',
    invoicesQ: 'Hogyan állítják ki a számlákat?',
    afterQ: 'Mi történik a teljes kifizetés után?',
    taxQ: 'Elhalasztja a részletfizetés az eladó adóját?',
    taxA: 'Az országtól és a cégformától függ. Kérdezze meg a könyvelőjét, melyik évben adózik a vételár, és hogyan kezelik a teherautó értékcsökkenését.',
  },
  disclaimer: 'A kalkulátor tájékoztató jellegű, és nem helyettesíti az adó- vagy jogi tanácsadást.',
};

export const INSTALLMENT_COUNTRY_LANDING: Record<Locale, InstallmentCountryLandingCopy> = { fi, en, sv, et, lv, lt, pl, de, ru, ro, nl, fr, cs, es, it, pt, el, bg, hr, sl, sk, hu };

export function installmentCountryLandingCopy(locale: string): InstallmentCountryLandingCopy {
  return INSTALLMENT_COUNTRY_LANDING[locale as Locale] ?? en;
}
