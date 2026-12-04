import type { Locale } from '../../i18n/config.ts';
import type { FinalKind, GraceKind } from '../defaultSteps.ts';

/**
 * Шаги после порога просрочки — тексты страницы сделки и уведомлений на
 * десяти языках кабинета (24.11.2026). Названия шагов общие, а термин права
 * страны, закон и пункт договора подставляются из плана страны
 * (defaultSteps.ts) на языке страны, в скобках — как в остальных текстах
 * страны (countryTexts/<cc>.ts): по ним сторона ищет то же в договоре.
 *
 * Подстановки: {date}, {deadline}, {days}, {term}, {law}, {clause}, {plate},
 * {amount}, {step}.
 * Тексты носителем языка не вычитаны — вычитать до рекламы раздела.
 */
export type DefaultStepsCopy = {
  title: string;
  intro: string;
  sendHint: string;
  holidayHint: string;
  grace: Record<GraceKind, string>;
  final: Record<FinalKind, string>;
  graceRule: string;
  finalRule: string;
  noGrace: string;
  graceDone: string;
  finalDone: string;
  notYet: string;
  sentOn: string;
  deadline: string;
  record: string;
  letter: string;
  warnGraceRunning: string;
  warnDeadline: string;
  warnNoThreshold: string;
  confirm: string;
  needGrace: string;
  stopped: string;
  buyerHint: string;
  notifyGraceBody: string;
  notifyFinalBody: string;
  error: string;
  confirmNeeded: string;
};

export const DEFAULT_STEPS_TEXTS: Record<Locale, DefaultStepsCopy> = {
  fi: {
    title: 'Toimet maksurajan täyttymisen jälkeen',
    intro:
      'Nämä ovat vain merkintöjä ja muistutuksia: ne eivät siirrä rahaa eivätkä ajoneuvoa. Myyjä kirjaa kunkin vaiheen lähetettyään kirjeen ostajalle, ja ostaja saa ilmoituksen RAHTIKSESSA. Kaupan päättyminen kirjataan alla, kun ajoneuvo on palautettu tai olette sopineet asiasta.',
    sendHint:
      'RAHTIS laatii kirjeen sopimuksen kielellä; myyjä allekirjoittaa sen ja lähettää sen sopimuksen kohdan 11.2 mukaisesti. Kirje katsotaan vastaanotetuksi lähettämistä seuraavana arkipäivänä.',
    holidayHint: 'Viikonloput on otettu huomioon, arkipyhät eivät – tarkista päivämäärä.',
    grace: { PERIOD: 'Lisäaika maksulle', WARNING: 'Kirjallinen varoitus ja maksun määräaika' },
    final: { WITHDRAWAL: 'Sopimuksesta vetäytyminen', TERMINATION: 'Sopimuksen purkaminen', REPOSSESSION: 'Ilmoitus takaisinotosta' },
    graceRule: 'Vähintään {days} päivää kirjeen vastaanottamisesta ({term}, {law}; sopimuksen kohta {clause}).',
    finalRule: '{term}, {law}; sopimuksen kohta {clause}.',
    noGrace:
      'Maan laki ei edellytä lisäaikaa: rajan täytyttyä myyjä voi antaa kirjallisen ilmoituksen heti. Ostaja voi silti pitää ajoneuvon maksamalla erääntyneen määrän ennen takaisinottoa.',
    graceDone: 'Kirje {date}; viimeinen maksupäivä {deadline}.',
    finalDone: 'Ilmoitettu {date}.',
    notYet: 'Ei kirjattu.',
    sentOn: 'Kirjeen lähetyspäivä',
    deadline: 'Viimeinen maksupäivä: {deadline}',
    record: 'Kirjaa',
    letter: 'Kirje (PDF)',
    warnGraceRunning: 'Edellinen lisäaika on voimassa {deadline} asti.',
    warnDeadline:
      'Lisäaika on voimassa {deadline} asti. Joissakin maissa vetäytymisestä voi ilmoittaa etukäteen, mutta varmista asia juristilta ennen kuin teet niin.',
    warnNoThreshold: 'RAHTIKSEEN kirjattujen maksujen mukaan sopimuksen raja ei ole täyttynyt. RAHTIKSEN ulkopuolella maksettuja suorituksia ei näy tässä.',
    confirm: 'Ymmärrän ja haluan kirjata vaiheen nyt',
    needGrace: 'Kirjaa ensin lisäaika.',
    stopped: 'Vaihe on kirjattu: RAHTIS ei enää lähetä tästä kaupasta maksumuistutuksia eikä uusia maksuerien asiakirjoja.',
    buyerHint: 'Myyjä on kirjannut seuraavat vaiheet. Maksa erääntynyt määrä viimeiseen maksupäivään mennessä tai ota yhteyttä myyjään.',
    notifyGraceBody:
      'Myyjä on asettanut erääntyneen määrän {amount} maksulle määräajan {deadline} ({term}). Jos määrää ei makseta, myyjä voi siirtyä sopimuksen seuraavaan vaiheeseen. Tiedot ovat kaupan sivulla.',
    notifyFinalBody:
      'Myyjä on kirjannut: {step} ({term}) {date}. Ajoneuvon palautus ja tilitys tehdään sopimuksen mukaan; myyjä ei saa ottaa ajoneuvoa ilman suostumustasi tai viranomaisen päätöstä. Tiedot ovat kaupan sivulla.',
    error: 'Vaihetta ei voitu kirjata. Päivitä sivu ja yritä uudelleen.',
    confirmNeeded: 'Vahvista, että haluat kirjata vaiheen nyt.',
  },
  en: {
    title: 'Steps after the payment threshold',
    intro:
      'These are records and reminders only: they do not move money or the vehicle. The seller records each step after sending the letter to the buyer, and the buyer is notified in RAHTIS. The end of the sale is recorded below once the vehicle has been returned or you have agreed.',
    sendHint:
      'RAHTIS prepares the letter in the language of the contract; the seller signs it and sends it as clause 11.2 of the contract requires. A letter counts as received on the next working day after sending.',
    holidayHint: 'Weekends are taken into account, public holidays are not – check the date.',
    grace: { PERIOD: 'Additional period for payment', WARNING: 'Written warning with a payment deadline' },
    final: { WITHDRAWAL: 'Withdrawal from the contract', TERMINATION: 'Termination of the contract', REPOSSESSION: 'Notice of repossession' },
    graceRule: 'At least {days} days from receipt of the letter ({term}, {law}; contract clause {clause}).',
    finalRule: '{term}, {law}; contract clause {clause}.',
    noGrace:
      'The law of the country requires no additional period: once the threshold is reached, the seller may give the written notice straight away. The buyer can still keep the vehicle by paying the overdue amount before it is taken back.',
    graceDone: 'Letter of {date}; last day for payment {deadline}.',
    finalDone: 'Declared on {date}.',
    notYet: 'Not recorded.',
    sentOn: 'Date the letter was sent',
    deadline: 'Last day for payment: {deadline}',
    record: 'Record',
    letter: 'Letter (PDF)',
    warnGraceRunning: 'The previous period runs until {deadline}.',
    warnDeadline:
      'The additional period runs until {deadline}. In some countries the withdrawal may be declared in advance, but check with your lawyer before doing so.',
    warnNoThreshold: 'According to the payments recorded in RAHTIS the threshold of the contract has not been reached. Payments made outside RAHTIS are not shown here.',
    confirm: 'I understand and want to record the step now',
    needGrace: 'Record the additional period first.',
    stopped: 'Step recorded: RAHTIS no longer sends payment reminders or new instalment documents for this deal.',
    buyerHint: 'The seller has recorded the steps below. Pay the overdue amount by the last day for payment, or contact the seller.',
    notifyGraceBody:
      'The seller has set a deadline for paying the overdue amount {amount}: {deadline} ({term}). If it is not paid, the seller may take the next step under the contract. Details are on the deal page.',
    notifyFinalBody:
      'The seller has recorded: {step} ({term}) on {date}. The return of the vehicle and the settlement follow the contract; the seller may not take the vehicle without your consent or a decision of the authorities. Details are on the deal page.',
    error: 'The step could not be recorded. Refresh the page and try again.',
    confirmNeeded: 'Confirm that you want to record the step now.',
  },
  sv: {
    title: 'Åtgärder efter betalningsgränsen',
    intro:
      'Detta är bara anteckningar och påminnelser: de flyttar varken pengar eller fordonet. Säljaren registrerar varje steg efter att ha skickat brevet till köparen, och köparen får ett meddelande i RAHTIS. Att köpet har upphört registreras nedan när fordonet har lämnats tillbaka eller ni har kommit överens.',
    sendHint:
      'RAHTIS upprättar brevet på avtalets språk; säljaren undertecknar det och skickar det enligt avtalets punkt 11.2. Ett brev anses ha kommit fram vardagen efter avsändandet.',
    holidayHint: 'Helger (lördag och söndag) är beaktade, helgdagar inte – kontrollera datumet.',
    grace: { PERIOD: 'Tilläggstid för betalning', WARNING: 'Skriftlig varning med sista betalningsdag' },
    final: { WITHDRAWAL: 'Frånträdande av avtalet', TERMINATION: 'Hävning av avtalet', REPOSSESSION: 'Meddelande om återtagande' },
    graceRule: 'Minst {days} dagar från mottagandet av brevet ({term}, {law}; avtalets punkt {clause}).',
    finalRule: '{term}, {law}; avtalets punkt {clause}.',
    noGrace:
      'Landets lag kräver ingen tilläggstid: när gränsen är nådd får säljaren genast lämna det skriftliga meddelandet. Köparen kan ändå behålla fordonet genom att betala det förfallna beloppet innan det återtas.',
    graceDone: 'Brev {date}; sista betalningsdag {deadline}.',
    finalDone: 'Meddelat {date}.',
    notYet: 'Inte registrerat.',
    sentOn: 'Dag då brevet skickades',
    deadline: 'Sista betalningsdag: {deadline}',
    record: 'Registrera',
    letter: 'Brev (PDF)',
    warnGraceRunning: 'Den tidigare tilläggstiden löper till {deadline}.',
    warnDeadline:
      'Tilläggstiden löper till {deadline}. I vissa länder får frånträdandet meddelas i förväg, men kontrollera med er jurist innan ni gör det.',
    warnNoThreshold: 'Enligt de betalningar som registrerats i RAHTIS är avtalets gräns inte nådd. Betalningar utanför RAHTIS syns inte här.',
    confirm: 'Jag förstår och vill registrera steget nu',
    needGrace: 'Registrera tilläggstiden först.',
    stopped: 'Steget är registrerat: RAHTIS skickar inte längre betalningspåminnelser eller nya dokument för delbetalningar i detta köp.',
    buyerHint: 'Säljaren har registrerat stegen nedan. Betala det förfallna beloppet senast sista betalningsdagen eller kontakta säljaren.',
    notifyGraceBody:
      'Säljaren har satt en sista dag för betalning av det förfallna beloppet {amount}: {deadline} ({term}). Om beloppet inte betalas får säljaren gå vidare enligt avtalet. Detaljer finns på köpets sida.',
    notifyFinalBody:
      'Säljaren har registrerat: {step} ({term}) {date}. Återlämnandet av fordonet och avräkningen sker enligt avtalet; säljaren får inte ta fordonet utan ert samtycke eller myndighetsbeslut. Detaljer finns på köpets sida.',
    error: 'Steget kunde inte registreras. Uppdatera sidan och försök igen.',
    confirmNeeded: 'Bekräfta att du vill registrera steget nu.',
  },
  et: {
    title: 'Sammud pärast makseviivituse künnist',
    intro:
      'Need on üksnes märked ja meeldetuletused: need ei liiguta raha ega sõidukit. Müüja märgib iga sammu pärast seda, kui on saatnud ostjale kirja, ja ostja saab RAHTISes teate. Tehingu lõppemine märgitakse allpool, kui sõiduk on tagastatud või olete kokku leppinud.',
    sendHint:
      'RAHTIS koostab kirja lepingu keeles; müüja allkirjastab selle ja saadab lepingu punkti 11.2 kohaselt. Kiri loetakse kättesaaduks saatmisele järgneval tööpäeval.',
    holidayHint: 'Nädalavahetused on arvesse võetud, riigipühad mitte – kontrollige kuupäeva.',
    grace: { PERIOD: 'Täiendav tähtaeg tasumiseks', WARNING: 'Kirjalik hoiatus maksetähtajaga' },
    final: { WITHDRAWAL: 'Lepingust taganemine', TERMINATION: 'Lepingu lõpetamine', REPOSSESSION: 'Teade sõiduki tagasivõtmise kohta' },
    graceRule: 'Vähemalt {days} päeva kirja kättesaamisest ({term}, {law}; lepingu punkt {clause}).',
    finalRule: '{term}, {law}; lepingu punkt {clause}.',
    noGrace:
      'Riigi seadus täiendavat tähtaega ei nõua: künnise täitumisel võib müüja kirjaliku teate anda kohe. Ostja võib sõiduki siiski endale jätta, kui tasub võlgnevuse enne sõiduki tagasivõtmist.',
    graceDone: 'Kiri {date}; viimane maksepäev {deadline}.',
    finalDone: 'Teatatud {date}.',
    notYet: 'Märkimata.',
    sentOn: 'Kirja saatmise kuupäev',
    deadline: 'Viimane maksepäev: {deadline}',
    record: 'Märgi',
    letter: 'Kiri (PDF)',
    warnGraceRunning: 'Eelmine täiendav tähtaeg kestab kuni {deadline}.',
    warnDeadline:
      'Täiendav tähtaeg kestab kuni {deadline}. Mõnes riigis võib taganemisest teatada ette, kuid enne seda pidage nõu oma juristiga.',
    warnNoThreshold: 'RAHTISesse märgitud maksete järgi lepingu künnis ei ole täitunud. Väljaspool RAHTISt tehtud makseid siin ei näe.',
    confirm: 'Saan aru ja soovin sammu kohe märkida',
    needGrace: 'Märkige kõigepealt täiendav tähtaeg.',
    stopped: 'Samm on märgitud: RAHTIS ei saada selle tehingu kohta enam maksemeeldetuletusi ega uusi osamaksete dokumente.',
    buyerHint: 'Müüja on märkinud allolevad sammud. Tasuge võlgnevus viimaseks maksepäevaks või võtke ühendust müüjaga.',
    notifyGraceBody:
      'Müüja on määranud võlgnevuse {amount} tasumiseks tähtaja {deadline} ({term}). Kui seda ei tasuta, võib müüja astuda lepingu järgmise sammu. Üksikasjad on tehingu lehel.',
    notifyFinalBody:
      'Müüja on märkinud: {step} ({term}) {date}. Sõiduki tagastamine ja lõpparveldus toimuvad lepingu kohaselt; müüja ei või sõidukit ära võtta ilma teie nõusoleku või kohtu otsuseta. Üksikasjad on tehingu lehel.',
    error: 'Sammu ei õnnestunud märkida. Värskendage lehte ja proovige uuesti.',
    confirmNeeded: 'Kinnitage, et soovite sammu kohe märkida.',
  },
  lv: {
    title: 'Darbības pēc maksājumu kavējuma sliekšņa',
    intro:
      'Tās ir tikai atzīmes un atgādinājumi: tās nepārvieto ne naudu, ne transportlīdzekli. Pārdevējs atzīmē katru soli pēc vēstules nosūtīšanas pircējam, un pircējs saņem paziņojumu RAHTIS. Pirkuma izbeigšanos atzīmē zemāk, kad transportlīdzeklis ir atdots vai esat vienojušies.',
    sendHint:
      'RAHTIS sagatavo vēstuli līguma valodā; pārdevējs to paraksta un nosūta, kā noteikts līguma 11.2. punktā. Vēstule uzskatāma par saņemtu nākamajā darbdienā pēc nosūtīšanas.',
    holidayHint: 'Brīvdienas ir ņemtas vērā, svētku dienas nav – pārbaudiet datumu.',
    grace: { PERIOD: 'Papildu termiņš samaksai', WARNING: 'Rakstveida brīdinājums ar samaksas termiņu' },
    final: { WITHDRAWAL: 'Atkāpšanās no līguma', TERMINATION: 'Līguma atcelšana', REPOSSESSION: 'Paziņojums par transportlīdzekļa atņemšanu' },
    graceRule: 'Vismaz {days} dienas no vēstules saņemšanas ({term}, {law}; līguma {clause}. punkts).',
    finalRule: '{term}, {law}; līguma {clause}. punkts.',
    noGrace:
      'Valsts likums papildu termiņu neprasa: kad slieksnis sasniegts, pārdevējs var uzreiz sniegt rakstveida paziņojumu. Pircējs tomēr var paturēt transportlīdzekli, samaksājot kavēto summu, pirms tas atņemts.',
    graceDone: 'Vēstule {date}; pēdējā samaksas diena {deadline}.',
    finalDone: 'Paziņots {date}.',
    notYet: 'Nav atzīmēts.',
    sentOn: 'Vēstules nosūtīšanas datums',
    deadline: 'Pēdējā samaksas diena: {deadline}',
    record: 'Atzīmēt',
    letter: 'Vēstule (PDF)',
    warnGraceRunning: 'Iepriekšējais termiņš ir spēkā līdz {deadline}.',
    warnDeadline:
      'Termiņš ir spēkā līdz {deadline}. Dažās valstīs par atcelšanu var paziņot iepriekš, taču pirms tam konsultējieties ar savu juristu.',
    warnNoThreshold: 'Saskaņā ar RAHTIS reģistrētajiem maksājumiem līguma slieksnis nav sasniegts. Maksājumi ārpus RAHTIS šeit nav redzami.',
    confirm: 'Saprotu un vēlos atzīmēt soli tagad',
    needGrace: 'Vispirms atzīmējiet termiņu.',
    stopped: 'Solis atzīmēts: RAHTIS par šo darījumu vairs nesūta maksājumu atgādinājumus un jaunus maksājumu dokumentus.',
    buyerHint: 'Pārdevējs ir atzīmējis tālāk norādītos soļus. Samaksājiet kavēto summu līdz pēdējai samaksas dienai vai sazinieties ar pārdevēju.',
    notifyGraceBody:
      'Pārdevējs ir noteicis kavētās summas {amount} samaksas termiņu: {deadline} ({term}). Ja summa netiek samaksāta, pārdevējs var spert nākamo soli saskaņā ar līgumu. Sīkāk – darījuma lapā.',
    notifyFinalBody:
      'Pārdevējs ir atzīmējis: {step} ({term}) {date}. Transportlīdzekļa atdošana un norēķins notiek saskaņā ar līgumu; pārdevējs nedrīkst paņemt transportlīdzekli bez jūsu piekrišanas vai tiesas nolēmuma. Sīkāk – darījuma lapā.',
    error: 'Soli neizdevās atzīmēt. Atsvaidziniet lapu un mēģiniet vēlreiz.',
    confirmNeeded: 'Apstipriniet, ka vēlaties atzīmēt soli tagad.',
  },
  lt: {
    title: 'Veiksmai pasiekus pradelstų mokėjimų ribą',
    intro:
      'Tai tik žymos ir priminimai: jie neperkelia nei pinigų, nei transporto priemonės. Pardavėjas pažymi kiekvieną žingsnį išsiuntęs pirkėjui laišką, o pirkėjas gauna pranešimą RAHTIS. Sandorio pabaiga pažymima žemiau, kai transporto priemonė grąžinta arba susitarėte.',
    sendHint:
      'RAHTIS parengia laišką sutarties kalba; pardavėjas jį pasirašo ir išsiunčia, kaip nustatyta sutarties 11.2 punkte. Laikoma, kad laiškas gautas kitą darbo dieną po išsiuntimo.',
    holidayHint: 'Savaitgaliai įvertinti, šventinės dienos – ne; patikrinkite datą.',
    grace: { PERIOD: 'Papildomas terminas sumokėti', WARNING: 'Rašytinis įspėjimas su mokėjimo terminu' },
    final: { WITHDRAWAL: 'Atsisakymas sutarties', TERMINATION: 'Sutarties nutraukimas', REPOSSESSION: 'Pranešimas apie transporto priemonės atsiėmimą' },
    graceRule: 'Ne trumpiau kaip {days} dienų nuo laiško gavimo ({term}, {law}; sutarties {clause} punktas).',
    finalRule: '{term}, {law}; sutarties {clause} punktas.',
    noGrace:
      'Šalies įstatymas papildomo termino nereikalauja: pasiekus ribą pardavėjas gali iš karto pateikti rašytinį pranešimą. Pirkėjas vis tiek gali pasilikti transporto priemonę, sumokėjęs pradelstą sumą iki jos atsiėmimo.',
    graceDone: 'Laiškas {date}; paskutinė mokėjimo diena {deadline}.',
    finalDone: 'Pranešta {date}.',
    notYet: 'Nepažymėta.',
    sentOn: 'Laiško išsiuntimo data',
    deadline: 'Paskutinė mokėjimo diena: {deadline}',
    record: 'Pažymėti',
    letter: 'Laiškas (PDF)',
    warnGraceRunning: 'Ankstesnis terminas galioja iki {deadline}.',
    warnDeadline:
      'Papildomas terminas galioja iki {deadline}. Kai kuriose šalyse apie nutraukimą galima pranešti iš anksto, tačiau prieš tai pasitarkite su savo teisininku.',
    warnNoThreshold: 'Pagal RAHTIS pažymėtus mokėjimus sutarties riba nepasiekta. Mokėjimai ne per RAHTIS čia nematomi.',
    confirm: 'Suprantu ir noriu pažymėti žingsnį dabar',
    needGrace: 'Pirmiausia pažymėkite papildomą terminą.',
    stopped: 'Žingsnis pažymėtas: RAHTIS dėl šio sandorio nebesiunčia mokėjimo priminimų ir naujų įmokų dokumentų.',
    buyerHint: 'Pardavėjas pažymėjo toliau nurodytus žingsnius. Sumokėkite pradelstą sumą iki paskutinės mokėjimo dienos arba susisiekite su pardavėju.',
    notifyGraceBody:
      'Pardavėjas nustatė pradelstos sumos {amount} sumokėjimo terminą: {deadline} ({term}). Jei suma nesumokama, pardavėjas gali imtis kito sutartyje numatyto žingsnio. Išsamiau – sandorio puslapyje.',
    notifyFinalBody:
      'Pardavėjas pažymėjo: {step} ({term}) {date}. Transporto priemonės grąžinimas ir atsiskaitymas vyksta pagal sutartį; pardavėjas negali paimti transporto priemonės be jūsų sutikimo ar teismo sprendimo. Išsamiau – sandorio puslapyje.',
    error: 'Žingsnio pažymėti nepavyko. Atnaujinkite puslapį ir bandykite dar kartą.',
    confirmNeeded: 'Patvirtinkite, kad norite pažymėti žingsnį dabar.',
  },
  pl: {
    title: 'Kroki po przekroczeniu progu zaległości',
    intro:
      'To wyłącznie zapisy i przypomnienia: nie przenoszą pieniędzy ani pojazdu. Sprzedawca zapisuje każdy krok po wysłaniu pisma do Kupującego, a Kupujący dostaje powiadomienie w RAHTIS. Zakończenie sprzedaży zapisuje się poniżej, gdy pojazd został zwrócony albo strony się porozumiały.',
    sendHint:
      'RAHTIS przygotowuje pismo w języku umowy; Sprzedawca je podpisuje i wysyła zgodnie z pkt 11.2 umowy. Pismo uważa się za doręczone w następnym dniu roboczym po wysłaniu.',
    holidayHint: 'Weekendy są uwzględnione, święta – nie; sprawdź datę.',
    grace: { PERIOD: 'Dodatkowy termin zapłaty', WARNING: 'Pisemne ostrzeżenie z terminem zapłaty' },
    final: { WITHDRAWAL: 'Odstąpienie od umowy', TERMINATION: 'Rozwiązanie umowy', REPOSSESSION: 'Zawiadomienie o odebraniu pojazdu' },
    graceRule: 'Co najmniej {days} dni od doręczenia pisma ({term}, {law}; pkt {clause} umowy).',
    finalRule: '{term}, {law}; pkt {clause} umowy.',
    noGrace:
      'Prawo kraju nie wymaga dodatkowego terminu: po przekroczeniu progu Sprzedawca może od razu złożyć pisemne zawiadomienie. Kupujący nadal może zachować pojazd, płacąc zaległość przed jego odebraniem.',
    graceDone: 'Pismo z {date}; ostatni dzień zapłaty {deadline}.',
    finalDone: 'Złożono {date}.',
    notYet: 'Nie zapisano.',
    sentOn: 'Data wysłania pisma',
    deadline: 'Ostatni dzień zapłaty: {deadline}',
    record: 'Zapisz',
    letter: 'Pismo (PDF)',
    warnGraceRunning: 'Poprzedni termin biegnie do {deadline}.',
    warnDeadline:
      'Dodatkowy termin biegnie do {deadline}. W niektórych krajach odstąpienie można zapowiedzieć z góry, ale przed takim krokiem skonsultuj się z prawnikiem.',
    warnNoThreshold: 'Według płatności zapisanych w RAHTIS próg z umowy nie został przekroczony. Płatności poza RAHTIS nie są tu widoczne.',
    confirm: 'Rozumiem i chcę zapisać krok teraz',
    needGrace: 'Najpierw zapisz dodatkowy termin.',
    stopped: 'Krok zapisany: RAHTIS nie wysyła już dla tej sprzedaży przypomnień o płatnościach ani nowych dokumentów rat.',
    buyerHint: 'Sprzedawca zapisał poniższe kroki. Zapłać zaległość do ostatniego dnia terminu albo skontaktuj się ze Sprzedawcą.',
    notifyGraceBody:
      'Sprzedawca wyznaczył termin zapłaty zaległości {amount}: {deadline} ({term}). Jeżeli nie zostanie zapłacona, Sprzedawca może podjąć kolejny krok przewidziany w umowie. Szczegóły na stronie transakcji.',
    notifyFinalBody:
      'Sprzedawca zapisał: {step} ({term}) {date}. Zwrot pojazdu i rozliczenie następują zgodnie z umową; Sprzedawca nie może odebrać pojazdu bez Twojej zgody lub orzeczenia sądu. Szczegóły na stronie transakcji.',
    error: 'Nie udało się zapisać kroku. Odśwież stronę i spróbuj ponownie.',
    confirmNeeded: 'Potwierdź, że chcesz zapisać krok teraz.',
  },
  de: {
    title: 'Schritte nach Erreichen der Verzugsschwelle',
    intro:
      'Dies sind nur Vermerke und Erinnerungen: Sie bewegen weder Geld noch das Fahrzeug. Der Verkäufer vermerkt jeden Schritt, nachdem er das Schreiben an den Käufer versandt hat; der Käufer wird in RAHTIS benachrichtigt. Das Ende des Kaufs wird unten vermerkt, wenn das Fahrzeug zurückgegeben wurde oder Sie sich geeinigt haben.',
    sendHint:
      'RAHTIS erstellt das Schreiben in der Vertragssprache; der Verkäufer unterzeichnet es und versendet es gemäß Ziffer 11.2 des Vertrags. Ein Schreiben gilt am nächsten Werktag nach dem Versand als zugegangen.',
    holidayHint: 'Wochenenden sind berücksichtigt, Feiertage nicht – prüfen Sie das Datum.',
    grace: { PERIOD: 'Nachfrist zur Zahlung', WARNING: 'Schriftliche Abmahnung mit Zahlungsfrist' },
    final: { WITHDRAWAL: 'Rücktritt vom Vertrag', TERMINATION: 'Aufhebung des Vertrags', REPOSSESSION: 'Mitteilung über die Rücknahme' },
    graceRule: 'Mindestens {days} Tage ab Zugang des Schreibens ({term}, {law}; Ziffer {clause} des Vertrags).',
    finalRule: '{term}, {law}; Ziffer {clause} des Vertrags.',
    noGrace:
      'Das Recht des Landes verlangt keine Nachfrist: Ist die Schwelle erreicht, kann der Verkäufer die schriftliche Mitteilung sofort abgeben. Der Käufer kann das Fahrzeug dennoch behalten, wenn er den Rückstand vor der Rücknahme zahlt.',
    graceDone: 'Schreiben vom {date}; letzter Zahlungstag {deadline}.',
    finalDone: 'Erklärt am {date}.',
    notYet: 'Nicht vermerkt.',
    sentOn: 'Versanddatum des Schreibens',
    deadline: 'Letzter Zahlungstag: {deadline}',
    record: 'Vermerken',
    letter: 'Schreiben (PDF)',
    warnGraceRunning: 'Die vorherige Frist läuft bis {deadline}.',
    warnDeadline:
      'Die Nachfrist läuft bis {deadline}. In einigen Ländern kann der Rücktritt vorab erklärt werden; klären Sie dies vorher mit Ihrem Anwalt.',
    warnNoThreshold: 'Nach den in RAHTIS vermerkten Zahlungen ist die vertragliche Schwelle nicht erreicht. Zahlungen außerhalb von RAHTIS sind hier nicht sichtbar.',
    confirm: 'Ich habe verstanden und möchte den Schritt jetzt vermerken',
    needGrace: 'Vermerken Sie zuerst die Nachfrist.',
    stopped: 'Schritt vermerkt: RAHTIS versendet für diesen Kauf keine Zahlungserinnerungen und keine neuen Ratendokumente mehr.',
    buyerHint: 'Der Verkäufer hat die folgenden Schritte vermerkt. Zahlen Sie den Rückstand bis zum letzten Zahlungstag oder wenden Sie sich an den Verkäufer.',
    notifyGraceBody:
      'Der Verkäufer hat für den Rückstand von {amount} eine Zahlungsfrist bis {deadline} gesetzt ({term}). Wird nicht gezahlt, kann der Verkäufer den nächsten vertraglichen Schritt gehen. Einzelheiten auf der Seite des Kaufs.',
    notifyFinalBody:
      'Der Verkäufer hat vermerkt: {step} ({term}) am {date}. Rückgabe des Fahrzeugs und Abrechnung richten sich nach dem Vertrag; der Verkäufer darf das Fahrzeug nicht ohne Ihre Zustimmung oder eine gerichtliche Entscheidung an sich nehmen. Einzelheiten auf der Seite des Kaufs.',
    error: 'Der Schritt konnte nicht vermerkt werden. Laden Sie die Seite neu und versuchen Sie es erneut.',
    confirmNeeded: 'Bestätigen Sie, dass Sie den Schritt jetzt vermerken möchten.',
  },
  ru: {
    title: 'Шаги после порога просрочки',
    intro:
      'Это только записи и напоминания: они не двигают ни денег, ни машины. Продавец записывает каждый шаг после того, как отправил письмо покупателю, а покупатель получает уведомление в RAHTIS. Прекращение сделки записывается ниже, когда машина возвращена или стороны договорились.',
    sendHint:
      'RAHTIS готовит письмо на языке договора; продавец подписывает его и отправляет так, как требует п. 11.2 договора. Письмо считается полученным на следующий рабочий день после отправки.',
    holidayHint: 'Выходные учтены, праздники страны — нет: проверьте дату.',
    grace: { PERIOD: 'Дополнительный срок для оплаты', WARNING: 'Письменное предупреждение со сроком оплаты' },
    final: { WITHDRAWAL: 'Отказ от договора', TERMINATION: 'Расторжение договора', REPOSSESSION: 'Уведомление об изъятии машины' },
    graceRule: 'Не меньше {days} дней с получения письма ({term}, {law}; п. {clause} договора).',
    finalRule: '{term}, {law}; п. {clause} договора.',
    noGrace:
      'Закон страны дополнительного срока не требует: после порога продавец может сразу дать письменное уведомление. Покупатель всё равно может сохранить машину, погасив просрочку до изъятия.',
    graceDone: 'Письмо от {date}; последний день оплаты {deadline}.',
    finalDone: 'Заявлено {date}.',
    notYet: 'Не записано.',
    sentOn: 'Дата отправки письма',
    deadline: 'Последний день оплаты: {deadline}',
    record: 'Записать',
    letter: 'Письмо (PDF)',
    warnGraceRunning: 'Прежний срок идёт до {deadline}.',
    warnDeadline:
      'Дополнительный срок идёт до {deadline}. В некоторых странах отказ можно заявить заранее, но до этого посоветуйтесь со своим юристом.',
    warnNoThreshold: 'По платежам, отмеченным в RAHTIS, порог договора не достигнут. Платежи вне RAHTIS здесь не видны.',
    confirm: 'Понимаю и хочу записать шаг сейчас',
    needGrace: 'Сначала запишите дополнительный срок.',
    stopped: 'Шаг записан: RAHTIS больше не шлёт по этой сделке напоминаний об оплате и новых документов на взносы.',
    buyerHint: 'Продавец записал шаги ниже. Погасите просрочку до последнего дня срока или свяжитесь с продавцом.',
    notifyGraceBody:
      'Продавец назначил срок оплаты просрочки {amount}: до {deadline} ({term}). Если она не будет погашена, продавец вправе перейти к следующему шагу по договору. Подробности — на странице сделки.',
    notifyFinalBody:
      'Продавец записал: {step} ({term}) {date}. Возврат машины и взаиморасчёт — по договору; продавец не вправе забрать машину без вашего согласия или решения суда. Подробности — на странице сделки.',
    error: 'Шаг не записан. Обновите страницу и попробуйте ещё раз.',
    confirmNeeded: 'Подтвердите, что хотите записать шаг сейчас.',
  },
  ro: {
    title: 'Pașii după atingerea pragului de întârziere',
    intro:
      'Acestea sunt doar înregistrări și mementouri: nu mută bani și nici vehiculul. Vânzătorul înregistrează fiecare pas după ce a trimis scrisoarea cumpărătorului, iar cumpărătorul primește o notificare în RAHTIS. Încetarea vânzării se înregistrează mai jos, după ce vehiculul a fost restituit sau părțile s-au înțeles.',
    sendHint:
      'RAHTIS întocmește scrisoarea în limba contractului; vânzătorul o semnează și o trimite potrivit pct. 11.2 din contract. Scrisoarea se consideră primită în ziua lucrătoare următoare trimiterii.',
    holidayHint: 'Weekendurile sunt luate în calcul, sărbătorile legale nu – verificați data.',
    grace: { PERIOD: 'Termen suplimentar de plată', WARNING: 'Avertisment scris cu termen de plată' },
    final: { WITHDRAWAL: 'Retragerea din contract', TERMINATION: 'Rezoluțiunea contractului', REPOSSESSION: 'Notificarea preluării vehiculului' },
    graceRule: 'Cel puțin {days} zile de la primirea scrisorii ({term}, {law}; pct. {clause} din contract).',
    finalRule: '{term}, {law}; pct. {clause} din contract.',
    noGrace:
      'Legea țării nu cere un termen suplimentar: după atingerea pragului, vânzătorul poate trimite imediat notificarea scrisă. Cumpărătorul poate totuși păstra vehiculul plătind restanța înainte de preluare.',
    graceDone: 'Scrisoarea din {date}; ultima zi de plată {deadline}.',
    finalDone: 'Declarat la {date}.',
    notYet: 'Neînregistrat.',
    sentOn: 'Data trimiterii scrisorii',
    deadline: 'Ultima zi de plată: {deadline}',
    record: 'Înregistrează',
    letter: 'Scrisoare (PDF)',
    warnGraceRunning: 'Termenul anterior curge până la {deadline}.',
    warnDeadline:
      'Termenul curge până la {deadline}. În unele țări rezoluțiunea poate fi declarată în avans, dar consultați-vă înainte cu avocatul dumneavoastră.',
    warnNoThreshold: 'Potrivit plăților înregistrate în RAHTIS, pragul din contract nu este atins. Plățile din afara RAHTIS nu apar aici.',
    confirm: 'Înțeleg și vreau să înregistrez pasul acum',
    needGrace: 'Înregistrați mai întâi termenul.',
    stopped: 'Pas înregistrat: RAHTIS nu mai trimite pentru această vânzare mementouri de plată și nici înștiințări noi pentru rate.',
    buyerHint: 'Vânzătorul a înregistrat pașii de mai jos. Plătiți restanța până în ultima zi a termenului sau contactați vânzătorul.',
    notifyGraceBody:
      'Vânzătorul a stabilit un termen de plată pentru restanța de {amount}: {deadline} ({term}). Dacă nu este plătită, vânzătorul poate trece la pasul următor prevăzut în contract. Detalii pe pagina vânzării.',
    notifyFinalBody:
      'Vânzătorul a înregistrat: {step} ({term}) la {date}. Restituirea vehiculului și decontul se fac potrivit contractului; vânzătorul nu poate prelua vehiculul fără acordul dumneavoastră sau o hotărâre judecătorească. Detalii pe pagina vânzării.',
    error: 'Pasul nu a putut fi înregistrat. Reîncărcați pagina și încercați din nou.',
    confirmNeeded: 'Confirmați că doriți să înregistrați pasul acum.',
  },
  nl: {
    title: 'Stappen na de betalingsdrempel',
    intro:
      'Dit zijn alleen registraties en herinneringen: ze verplaatsen geen geld en geen voertuig. De verkoper registreert elke stap nadat hij de brief naar de koper heeft gestuurd, en de koper krijgt een melding in RAHTIS. Het einde van de verkoop registreer je hieronder zodra het voertuig is teruggegeven of jullie het eens zijn geworden.',
    sendHint:
      'RAHTIS stelt de brief op in de taal van het contract; de verkoper ondertekent hem en verstuurt hem zoals punt 11.2 van het contract voorschrijft. Een brief geldt als ontvangen op de eerstvolgende werkdag na verzending.',
    holidayHint: 'Weekenden zijn meegerekend, feestdagen niet – controleer de datum.',
    grace: { PERIOD: 'Extra betalingstermijn', WARNING: 'Schriftelijke waarschuwing met betalingstermijn' },
    final: { WITHDRAWAL: 'Terugtrekking uit het contract', TERMINATION: 'Ontbinding van het contract', REPOSSESSION: 'Kennisgeving van terugname' },
    graceRule: 'Ten minste {days} dagen na ontvangst van de brief ({term}, {law}; punt {clause} van het contract).',
    finalRule: '{term}, {law}; punt {clause} van het contract.',
    noGrace:
      'Het recht van het land vereist geen extra termijn: zodra de drempel is bereikt, mag de verkoper meteen de schriftelijke kennisgeving sturen. De koper kan het voertuig toch houden door het achterstallige bedrag te betalen voordat het wordt teruggenomen.',
    graceDone: 'Brief van {date}; laatste betaaldag {deadline}.',
    finalDone: 'Verklaard op {date}.',
    notYet: 'Niet geregistreerd.',
    sentOn: 'Verzenddatum van de brief',
    deadline: 'Laatste betaaldag: {deadline}',
    record: 'Registreren',
    letter: 'Brief (pdf)',
    warnGraceRunning: 'De vorige termijn loopt tot {deadline}.',
    warnDeadline:
      'De extra termijn loopt tot {deadline}. In sommige landen kan de terugtrekking vooraf worden verklaard, maar overleg eerst met je advocaat.',
    warnNoThreshold: 'Volgens de in RAHTIS geregistreerde betalingen is de drempel van het contract niet bereikt. Betalingen buiten RAHTIS zie je hier niet.',
    confirm: 'Ik begrijp het en wil de stap nu registreren',
    needGrace: 'Registreer eerst de extra termijn.',
    stopped: 'Stap geregistreerd: RAHTIS stuurt voor deze deal geen betalingsherinneringen of nieuwe termijndocumenten meer.',
    buyerHint: 'De verkoper heeft de onderstaande stappen geregistreerd. Betaal het achterstallige bedrag uiterlijk op de laatste betaaldag of neem contact op met de verkoper.',
    notifyGraceBody:
      'De verkoper heeft een termijn gesteld voor betaling van het achterstallige bedrag {amount}: {deadline} ({term}). Wordt het niet betaald, dan kan de verkoper de volgende stap volgens het contract zetten. Details staan op de dealpagina.',
    notifyFinalBody:
      'De verkoper heeft geregistreerd: {step} ({term}) op {date}. De teruggave van het voertuig en de afrekening volgen het contract; de verkoper mag het voertuig niet nemen zonder jouw toestemming of een beslissing van de autoriteiten. Details staan op de dealpagina.',
    error: 'De stap kon niet worden geregistreerd. Vernieuw de pagina en probeer het opnieuw.',
    confirmNeeded: 'Bevestig dat je de stap nu wilt registreren.',
  },
  fr: {
    title: 'Étapes après le seuil de paiement',
    intro:
      'Il s’agit uniquement d’enregistrements et de rappels : ils ne déplacent ni argent ni véhicule. Le vendeur enregistre chaque étape après avoir envoyé la lettre à l’acheteur, et l’acheteur est notifié dans RAHTIS. La fin de la vente s’enregistre ci-dessous une fois le véhicule restitué ou un accord trouvé.',
    sendHint:
      'RAHTIS rédige la lettre dans la langue du contrat ; le vendeur la signe et l’envoie comme l’exige le point 11.2 du contrat. Une lettre est réputée reçue le jour ouvrable suivant son envoi.',
    holidayHint: 'Les week-ends sont pris en compte, les jours fériés non – vérifiez la date.',
    grace: { PERIOD: 'Délai supplémentaire de paiement', WARNING: 'Avertissement écrit avec délai de paiement' },
    final: { WITHDRAWAL: 'Retrait du contrat', TERMINATION: 'Résolution du contrat', REPOSSESSION: 'Avis de reprise' },
    graceRule: 'Au moins {days} jours à compter de la réception de la lettre ({term}, {law} ; point {clause} du contrat).',
    finalRule: '{term}, {law} ; point {clause} du contrat.',
    noGrace:
      'Le droit du pays n’exige pas de délai supplémentaire : une fois le seuil atteint, le vendeur peut envoyer immédiatement l’avis écrit. L’acheteur peut néanmoins garder le véhicule en payant l’arriéré avant la reprise.',
    graceDone: 'Lettre du {date} ; dernier jour de paiement {deadline}.',
    finalDone: 'Déclaré le {date}.',
    notYet: 'Non enregistré.',
    sentOn: 'Date d’envoi de la lettre',
    deadline: 'Dernier jour de paiement : {deadline}',
    record: 'Enregistrer',
    letter: 'Lettre (PDF)',
    warnGraceRunning: 'Le délai précédent court jusqu’au {deadline}.',
    warnDeadline:
      'Le délai supplémentaire court jusqu’au {deadline}. Dans certains pays, le retrait peut être déclaré à l’avance, mais consultez d’abord votre avocat.',
    warnNoThreshold: 'D’après les paiements enregistrés dans RAHTIS, le seuil du contrat n’est pas atteint. Les paiements effectués hors de RAHTIS n’apparaissent pas ici.',
    confirm: 'Je comprends et je veux enregistrer l’étape maintenant',
    needGrace: 'Enregistrez d’abord le délai supplémentaire.',
    stopped: 'Étape enregistrée : RAHTIS n’envoie plus de rappels de paiement ni de nouveaux documents d’échéance pour cette opération.',
    buyerHint: 'Le vendeur a enregistré les étapes ci-dessous. Payez l’arriéré au plus tard le dernier jour de paiement ou contactez le vendeur.',
    notifyGraceBody:
      'Le vendeur a fixé un délai pour le paiement de l’arriéré de {amount} : {deadline} ({term}). À défaut de paiement, le vendeur peut passer à l’étape suivante prévue au contrat. Détails sur la page de l’opération.',
    notifyFinalBody:
      'Le vendeur a enregistré : {step} ({term}) le {date}. La restitution du véhicule et le décompte suivent le contrat ; le vendeur ne peut pas reprendre le véhicule sans votre accord ou une décision des autorités. Détails sur la page de l’opération.',
    error: 'L’étape n’a pas pu être enregistrée. Actualisez la page et réessayez.',
    confirmNeeded: 'Confirmez que vous voulez enregistrer l’étape maintenant.',
  },
  cs: {
    title: 'Kroky po dosažení limitu prodlení',
    intro:
      'Jde pouze o záznamy a připomínky: nepřevádějí se jimi peníze ani vozidlo. Prodávající zaznamená každý krok po odeslání dopisu kupujícímu a kupující dostane v RAHTIS oznámení. Ukončení prodeje se zaznamenává níže, jakmile je vozidlo vráceno nebo jste se dohodli.',
    sendHint:
      'RAHTIS připraví dopis v jazyce smlouvy; prodávající jej podepíše a odešle tak, jak vyžaduje čl. 11.2 smlouvy. Dopis se považuje za doručený první pracovní den po odeslání.',
    holidayHint: 'Víkendy se zohledňují, státní svátky ne – datum zkontrolujte.',
    grace: { PERIOD: 'Dodatečná lhůta k zaplacení', WARNING: 'Písemná výzva se lhůtou k zaplacení' },
    final: { WITHDRAWAL: 'Odstoupení od smlouvy', TERMINATION: 'Zrušení smlouvy', REPOSSESSION: 'Oznámení o odebrání vozidla' },
    graceRule: 'Nejméně {days} dní od doručení dopisu ({term}, {law}; čl. {clause} smlouvy).',
    finalRule: '{term}, {law}; čl. {clause} smlouvy.',
    noGrace:
      'Právo dané země dodatečnou lhůtu nevyžaduje: po dosažení limitu může prodávající ihned zaslat písemné oznámení. Kupující si přesto může vozidlo ponechat, pokud dlužnou částku zaplatí dříve, než je vozidlo odebráno.',
    graceDone: 'Dopis ze dne {date}; poslední den k zaplacení {deadline}.',
    finalDone: 'Oznámeno dne {date}.',
    notYet: 'Nezaznamenáno.',
    sentOn: 'Datum odeslání dopisu',
    deadline: 'Poslední den k zaplacení: {deadline}',
    record: 'Zaznamenat',
    letter: 'Dopis (PDF)',
    warnGraceRunning: 'Předchozí lhůta běží do {deadline}.',
    warnDeadline:
      'Dodatečná lhůta běží do {deadline}. V některých zemích lze odstoupení oznámit předem, ale před takovým krokem se poraďte se svým advokátem.',
    warnNoThreshold: 'Podle plateb zaznamenaných v RAHTIS nebyl smluvní limit dosažen. Platby provedené mimo RAHTIS se zde nezobrazují.',
    confirm: 'Rozumím a chci krok zaznamenat nyní',
    needGrace: 'Nejprve zaznamenejte dodatečnou lhůtu.',
    stopped: 'Krok zaznamenán: RAHTIS u tohoto obchodu již neposílá upomínky ani nové doklady ke splátkám.',
    buyerHint: 'Prodávající zaznamenal níže uvedené kroky. Zaplaťte dlužnou částku do posledního dne lhůty, nebo se obraťte na prodávajícího.',
    notifyGraceBody:
      'Prodávající stanovil lhůtu k zaplacení dlužné částky {amount}: {deadline} ({term}). Pokud nebude zaplaceno, může prodávající přistoupit k dalšímu kroku podle smlouvy. Podrobnosti najdete na stránce obchodu.',
    notifyFinalBody:
      'Prodávající zaznamenal: {step} ({term}) dne {date}. Vrácení vozidla a vypořádání se řídí smlouvou; prodávající si vozidlo nesmí vzít bez vašeho souhlasu nebo rozhodnutí příslušného orgánu. Podrobnosti najdete na stránce obchodu.',
    error: 'Krok se nepodařilo zaznamenat. Obnovte stránku a zkuste to znovu.',
    confirmNeeded: 'Potvrďte, že chcete krok zaznamenat nyní.',
  },
  es: {
    title: 'Pasos tras alcanzar el límite de impago',
    intro:
      'Son solo registros y recordatorios: no mueven dinero ni el vehículo. El vendedor registra cada paso después de enviar la carta al comprador, y el comprador recibe un aviso en RAHTIS. La finalización de la venta se registra más abajo una vez devuelto el vehículo o alcanzado un acuerdo.',
    sendHint:
      'RAHTIS prepara la carta en el idioma del contrato; el vendedor la firma y la envía como exige la cláusula 11.2 del contrato. Una carta se considera recibida el día hábil siguiente a su envío.',
    holidayHint: 'Se tienen en cuenta los fines de semana, pero no los festivos: compruebe la fecha.',
    grace: { PERIOD: 'Plazo adicional de pago', WARNING: 'Requerimiento escrito con plazo de pago' },
    final: { WITHDRAWAL: 'Desistimiento del contrato', TERMINATION: 'Resolución del contrato', REPOSSESSION: 'Notificación de recuperación del vehículo' },
    graceRule: 'Al menos {days} días desde la recepción de la carta ({term}, {law}; cláusula {clause} del contrato).',
    finalRule: '{term}, {law}; cláusula {clause} del contrato.',
    noGrace:
      'La ley del país no exige plazo adicional: una vez alcanzado el límite, el vendedor puede enviar la notificación escrita de inmediato. El comprador aún puede conservar el vehículo pagando el importe vencido antes de que se recupere.',
    graceDone: 'Carta del {date}; último día de pago: {deadline}.',
    finalDone: 'Declarado el {date}.',
    notYet: 'No registrado.',
    sentOn: 'Fecha de envío de la carta',
    deadline: 'Último día de pago: {deadline}',
    record: 'Registrar',
    letter: 'Carta (PDF)',
    warnGraceRunning: 'El plazo anterior vence el {deadline}.',
    warnDeadline:
      'El plazo adicional vence el {deadline}. En algunos países el desistimiento puede declararse por adelantado, pero consúltelo con su abogado antes de hacerlo.',
    warnNoThreshold: 'Según los pagos registrados en RAHTIS, no se ha alcanzado el límite del contrato. Los pagos realizados fuera de RAHTIS no se muestran aquí.',
    confirm: 'Lo entiendo y quiero registrar el paso ahora',
    needGrace: 'Registre primero el plazo adicional.',
    stopped: 'Paso registrado: RAHTIS ya no envía recordatorios de pago ni nuevos documentos de plazos para esta operación.',
    buyerHint: 'El vendedor ha registrado los pasos siguientes. Pague el importe vencido antes del último día de pago o póngase en contacto con el vendedor.',
    notifyGraceBody:
      'El vendedor ha fijado un plazo para pagar el importe vencido de {amount}: {deadline} ({term}). Si no se paga, el vendedor puede dar el siguiente paso previsto en el contrato. Los detalles figuran en la página de la operación.',
    notifyFinalBody:
      'El vendedor ha registrado: {step} ({term}) el {date}. La devolución del vehículo y la liquidación se rigen por el contrato; el vendedor no puede recuperar el vehículo sin su consentimiento o una resolución de las autoridades. Los detalles figuran en la página de la operación.',
    error: 'No se ha podido registrar el paso. Actualice la página e inténtelo de nuevo.',
    confirmNeeded: 'Confirme que desea registrar el paso ahora.',
  },
  it: {
    title: 'Passi dopo il raggiungimento della soglia di ritardo',
    intro:
      'Si tratta solo di registrazioni e promemoria: non spostano denaro né il veicolo. Il venditore registra ogni passo dopo aver inviato la lettera all’acquirente, e l’acquirente riceve una notifica in RAHTIS. La fine della vendita va registrata qui sotto, una volta restituito il veicolo o raggiunto un accordo.',
    sendHint:
      'RAHTIS prepara la lettera nella lingua del contratto; il venditore la firma e la invia come richiesto dal punto 11.2 del contratto. Una lettera si considera ricevuta il giorno lavorativo successivo all’invio.',
    holidayHint: 'Si tiene conto dei fine settimana, non dei giorni festivi: verifica la data.',
    grace: { PERIOD: 'Termine supplementare di pagamento', WARNING: 'Diffida scritta con termine di pagamento' },
    final: { WITHDRAWAL: 'Recesso dal contratto', TERMINATION: 'Risoluzione del contratto', REPOSSESSION: 'Comunicazione di ripresa del veicolo' },
    graceRule: 'Almeno {days} giorni dal ricevimento della lettera ({term}, {law}; punto {clause} del contratto).',
    finalRule: '{term}, {law}; punto {clause} del contratto.',
    noGrace:
      'La legge del paese non richiede un termine supplementare: raggiunta la soglia, il venditore può inviare subito la comunicazione scritta. L’acquirente può comunque tenere il veicolo pagando l’importo scaduto prima che venga ripreso.',
    graceDone: 'Lettera del {date}; ultimo giorno di pagamento {deadline}.',
    finalDone: 'Dichiarato il {date}.',
    notYet: 'Non registrato.',
    sentOn: 'Data di invio della lettera',
    deadline: 'Ultimo giorno di pagamento: {deadline}',
    record: 'Registra',
    letter: 'Lettera (PDF)',
    warnGraceRunning: 'Il termine precedente scade il {deadline}.',
    warnDeadline:
      'Il termine supplementare scade il {deadline}. In alcuni paesi il recesso può essere dichiarato in anticipo, ma verifica con il tuo avvocato prima di farlo.',
    warnNoThreshold: 'Secondo i pagamenti registrati in RAHTIS la soglia del contratto non è stata raggiunta. I pagamenti effettuati al di fuori di RAHTIS non sono mostrati qui.',
    confirm: 'Ho capito e voglio registrare il passo ora',
    needGrace: 'Registra prima il termine supplementare.',
    stopped: 'Passo registrato: RAHTIS non invia più solleciti di pagamento né nuovi documenti relativi alle rate per questo contratto.',
    buyerHint: 'Il venditore ha registrato i passi seguenti. Paga l’importo scaduto entro l’ultimo giorno di pagamento o contatta il venditore.',
    notifyGraceBody:
      'Il venditore ha fissato un termine per pagare l’importo scaduto di {amount}: {deadline} ({term}). Se non viene pagato, il venditore può compiere il passo successivo previsto dal contratto. I dettagli sono nella pagina del contratto.',
    notifyFinalBody:
      'Il venditore ha registrato: {step} ({term}) il {date}. La restituzione del veicolo e la liquidazione seguono il contratto; il venditore non può riprendersi il veicolo senza il tuo consenso o una decisione delle autorità. I dettagli sono nella pagina del contratto.',
    error: 'Impossibile registrare il passo. Aggiorna la pagina e riprova.',
    confirmNeeded: 'Conferma che vuoi registrare il passo ora.',
  },
  pt: {
    title: 'Passos após atingir o limite de atraso',
    intro:
      'São apenas registos e lembretes: não movimentam dinheiro nem o veículo. O vendedor regista cada passo depois de enviar a carta ao comprador, e o comprador é notificado na RAHTIS. O fim da venda regista-se mais abaixo, depois de o veículo ter sido devolvido ou de ter sido alcançado um acordo.',
    sendHint:
      'A RAHTIS prepara a carta na língua do contrato; o vendedor assina-a e envia-a conforme exige a cláusula 11.2 do contrato. Uma carta considera-se recebida no dia útil seguinte ao envio.',
    holidayHint: 'Os fins de semana são tidos em conta, os feriados não – verifique a data.',
    grace: { PERIOD: 'Prazo adicional de pagamento', WARNING: 'Interpelação escrita com prazo de pagamento' },
    final: { WITHDRAWAL: 'Resolução do contrato', TERMINATION: 'Cessação do contrato', REPOSSESSION: 'Notificação de recuperação do veículo' },
    graceRule: 'Pelo menos {days} dias a contar da receção da carta ({term}, {law}; cláusula {clause} do contrato).',
    finalRule: '{term}, {law}; cláusula {clause} do contrato.',
    noGrace:
      'A lei do país não exige prazo adicional: atingido o limite, o vendedor pode enviar de imediato a notificação escrita. O comprador pode ainda ficar com o veículo pagando o montante em atraso antes de este ser recuperado.',
    graceDone: 'Carta de {date}; último dia de pagamento {deadline}.',
    finalDone: 'Declarado em {date}.',
    notYet: 'Não registado.',
    sentOn: 'Data de envio da carta',
    deadline: 'Último dia de pagamento: {deadline}',
    record: 'Registar',
    letter: 'Carta (PDF)',
    warnGraceRunning: 'O prazo anterior decorre até {deadline}.',
    warnDeadline:
      'O prazo adicional decorre até {deadline}. Em alguns países a resolução pode ser declarada antecipadamente, mas confirme com o seu advogado antes de o fazer.',
    warnNoThreshold: 'Segundo os pagamentos registados na RAHTIS, o limite do contrato não foi atingido. Os pagamentos feitos fora da RAHTIS não aparecem aqui.',
    confirm: 'Compreendo e pretendo registar o passo agora',
    needGrace: 'Registe primeiro o prazo adicional.',
    stopped: 'Passo registado: a RAHTIS deixa de enviar lembretes de pagamento e novos documentos de prestações para este negócio.',
    buyerHint: 'O vendedor registou os passos abaixo. Pague o montante em atraso até ao último dia de pagamento ou contacte o vendedor.',
    notifyGraceBody:
      'O vendedor fixou um prazo para pagar o montante em atraso de {amount}: {deadline} ({term}). Se não for pago, o vendedor pode avançar para o passo seguinte previsto no contrato. Os detalhes estão na página do negócio.',
    notifyFinalBody:
      'O vendedor registou: {step} ({term}) em {date}. A devolução do veículo e a liquidação seguem o contrato; o vendedor não pode levar o veículo sem o seu consentimento ou uma decisão das autoridades. Os detalhes estão na página do negócio.',
    error: 'Não foi possível registar o passo. Atualize a página e tente novamente.',
    confirmNeeded: 'Confirme que pretende registar o passo agora.',
  },
  el: {
    title: 'Βήματα μετά τη συμπλήρωση του ορίου καθυστέρησης',
    intro:
      'Πρόκειται μόνο για καταγραφές και υπενθυμίσεις: δεν μετακινούν χρήματα ούτε το όχημα. Ο πωλητής καταγράφει κάθε βήμα αφού στείλει την επιστολή στον αγοραστή, και ο αγοραστής ειδοποιείται στο RAHTIS. Η λήξη της πώλησης καταγράφεται παρακάτω, αφού το όχημα επιστραφεί ή επιτευχθεί συμφωνία.',
    sendHint:
      'Το RAHTIS συντάσσει την επιστολή στη γλώσσα της σύμβασης· ο πωλητής την υπογράφει και την αποστέλλει όπως ορίζει ο όρος 11.2 της σύμβασης. Μια επιστολή θεωρείται ότι παραλήφθηκε την επόμενη εργάσιμη ημέρα μετά την αποστολή.',
    holidayHint: 'Τα Σαββατοκύριακα λαμβάνονται υπόψη, οι αργίες όχι – ελέγξτε την ημερομηνία.',
    grace: { PERIOD: 'Πρόσθετη προθεσμία πληρωμής', WARNING: 'Έγγραφη όχληση με προθεσμία πληρωμής' },
    final: { WITHDRAWAL: 'Υπαναχώρηση από τη σύμβαση', TERMINATION: 'Καταγγελία της σύμβασης', REPOSSESSION: 'Ειδοποίηση ανάκτησης του οχήματος' },
    graceRule: 'Τουλάχιστον {days} ημέρες από την παραλαβή της επιστολής ({term}, {law}· όρος {clause} της σύμβασης).',
    finalRule: '{term}, {law}· όρος {clause} της σύμβασης.',
    noGrace:
      'Το δίκαιο της χώρας δεν απαιτεί πρόσθετη προθεσμία: μόλις συμπληρωθεί το όριο, ο πωλητής μπορεί να στείλει αμέσως την έγγραφη ειδοποίηση. Ο αγοραστής μπορεί ακόμη να κρατήσει το όχημα πληρώνοντας το ληξιπρόθεσμο ποσό πριν ανακτηθεί.',
    graceDone: 'Επιστολή της {date}· τελευταία ημέρα πληρωμής {deadline}.',
    finalDone: 'Δηλώθηκε στις {date}.',
    notYet: 'Δεν έχει καταγραφεί.',
    sentOn: 'Ημερομηνία αποστολής της επιστολής',
    deadline: 'Τελευταία ημέρα πληρωμής: {deadline}',
    record: 'Καταγραφή',
    letter: 'Επιστολή (PDF)',
    warnGraceRunning: 'Η προηγούμενη προθεσμία τρέχει έως {deadline}.',
    warnDeadline:
      'Η πρόσθετη προθεσμία τρέχει έως {deadline}. Σε ορισμένες χώρες η υπαναχώρηση μπορεί να δηλωθεί εκ των προτέρων, αλλά συμβουλευτείτε τον δικηγόρο σας πριν το κάνετε.',
    warnNoThreshold: 'Σύμφωνα με τις πληρωμές που έχουν καταγραφεί στο RAHTIS, το όριο της σύμβασης δεν έχει συμπληρωθεί. Πληρωμές εκτός RAHTIS δεν εμφανίζονται εδώ.',
    confirm: 'Κατανοώ και θέλω να καταγράψω το βήμα τώρα',
    needGrace: 'Καταγράψτε πρώτα την πρόσθετη προθεσμία.',
    stopped: 'Το βήμα καταγράφηκε: το RAHTIS δεν στέλνει πλέον υπενθυμίσεις πληρωμής ούτε νέα έγγραφα δόσεων για αυτή τη συμφωνία.',
    buyerHint: 'Ο πωλητής έχει καταγράψει τα παρακάτω βήματα. Πληρώστε το ληξιπρόθεσμο ποσό έως την τελευταία ημέρα πληρωμής ή επικοινωνήστε με τον πωλητή.',
    notifyGraceBody:
      'Ο πωλητής όρισε προθεσμία για την πληρωμή του ληξιπρόθεσμου ποσού {amount}: {deadline} ({term}). Αν δεν πληρωθεί, ο πωλητής μπορεί να προχωρήσει στο επόμενο βήμα βάσει της σύμβασης. Λεπτομέρειες στη σελίδα της συμφωνίας.',
    notifyFinalBody:
      'Ο πωλητής κατέγραψε: {step} ({term}) στις {date}. Η επιστροφή του οχήματος και η εκκαθάριση γίνονται σύμφωνα με τη σύμβαση· ο πωλητής δεν μπορεί να πάρει το όχημα χωρίς τη συναίνεσή σας ή απόφαση των αρχών. Λεπτομέρειες στη σελίδα της συμφωνίας.',
    error: 'Δεν ήταν δυνατή η καταγραφή του βήματος. Ανανεώστε τη σελίδα και δοκιμάστε ξανά.',
    confirmNeeded: 'Επιβεβαιώστε ότι θέλετε να καταγράψετε το βήμα τώρα.',
  },
  bg: {
    title: 'Стъпки след достигане на прага на просрочие',
    intro:
      'Това са само записи и напомняния: чрез тях не се превеждат пари и не се предава превозното средство. Продавачът отбелязва всяка стъпка, след като изпрати писмото на купувача, а купувачът получава известие в RAHTIS. Прекратяването на продажбата се отбелязва по-долу, след като превозното средство е върнато или е постигнато споразумение.',
    sendHint:
      'RAHTIS изготвя писмото на езика на договора; продавачът го подписва и изпраща, както изисква т. 11.2 от договора. Писмото се смята за получено на следващия работен ден след изпращането.',
    holidayHint: 'Почивните дни се отчитат, официалните празници – не. Проверете датата.',
    grace: { PERIOD: 'Допълнителен срок за плащане', WARNING: 'Писмено предупреждение със срок за плащане' },
    final: { WITHDRAWAL: 'Разваляне на договора', TERMINATION: 'Прекратяване на договора', REPOSSESSION: 'Уведомление за връщане на превозното средство' },
    graceRule: 'Най-малко {days} дни от получаването на писмото ({term}, {law}; т. {clause} от договора).',
    finalRule: '{term}, {law}; т. {clause} от договора.',
    noGrace:
      'Правото на държавата не изисква допълнителен срок: щом прагът е достигнат, продавачът може веднага да изпрати писменото уведомление. Купувачът все още може да запази превозното средство, като плати просрочената сума, преди то да бъде върнато.',
    graceDone: 'Писмо от {date}; последен ден за плащане: {deadline}.',
    finalDone: 'Изявлението е направено на {date}.',
    notYet: 'Не е отбелязано.',
    sentOn: 'Дата на изпращане на писмото',
    deadline: 'Последен ден за плащане: {deadline}',
    record: 'Отбележи',
    letter: 'Писмо (PDF)',
    warnGraceRunning: 'Предишният срок тече до {deadline}.',
    warnDeadline:
      'Допълнителният срок тече до {deadline}. В някои държави развалянето може да се заяви предварително, но се консултирайте с адвоката си, преди да го направите.',
    warnNoThreshold: 'Според плащанията, отбелязани в RAHTIS, прагът по договора не е достигнат. Плащанията извън RAHTIS не се показват тук.',
    confirm: 'Разбирам и искам да отбележа стъпката сега',
    needGrace: 'Първо отбележете допълнителния срок.',
    stopped: 'Стъпката е отбелязана: RAHTIS вече не изпраща напомняния за плащане, нито нови документи за вноски по тази сделка.',
    buyerHint: 'Продавачът е отбелязал стъпките по-долу. Платете просрочената сума до последния ден за плащане или се свържете с продавача.',
    notifyGraceBody:
      'Продавачът е определил срок за плащане на просрочената сума {amount}: {deadline} ({term}). Ако сумата не бъде платена, продавачът може да предприеме следващата стъпка по договора. Подробности има на страницата на сделката.',
    notifyFinalBody:
      'Продавачът е отбелязал: {step} ({term}) на {date}. Връщането на превозното средство и уреждането на сметките се извършват съгласно договора; продавачът не може да вземе превозното средство без Вашето съгласие или решение на компетентен орган. Подробности има на страницата на сделката.',
    error: 'Стъпката не можа да бъде отбелязана. Опреснете страницата и опитайте отново.',
    confirmNeeded: 'Потвърдете, че искате да отбележите стъпката сега.',
  },
  hr: {
    title: 'Koraci nakon dosezanja praga kašnjenja',
    intro:
      'Ovo su samo zapisi i podsjetnici: njima se ne prenosi novac niti predaje vozilo. Prodavatelj bilježi svaki korak nakon što pošalje dopis kupcu, a kupac dobiva obavijest u RAHTIS-u. Završetak prodaje bilježi se u nastavku, nakon što je vozilo vraćeno ili je postignut dogovor.',
    sendHint:
      'RAHTIS sastavlja dopis na jeziku ugovora; prodavatelj ga potpisuje i šalje kako to zahtijeva točka 11.2 ugovora. Dopis se smatra primljenim sljedećeg radnog dana nakon slanja.',
    holidayHint: 'Vikendi se uzimaju u obzir, praznici i blagdani ne – provjerite datum.',
    grace: { PERIOD: 'Dodatni rok za plaćanje', WARNING: 'Pisana opomena s rokom plaćanja' },
    final: { WITHDRAWAL: 'Odustanak od ugovora', TERMINATION: 'Raskid ugovora', REPOSSESSION: 'Obavijest o povratu vozila' },
    graceRule: 'Najmanje {days} dana od primitka dopisa ({term}, {law}; točka {clause} ugovora).',
    finalRule: '{term}, {law}; točka {clause} ugovora.',
    noGrace:
      'Pravo države ne zahtijeva dodatni rok: kada je prag dosegnut, prodavatelj može odmah poslati pisanu obavijest. Kupac i dalje može zadržati vozilo ako plati dospjeli iznos prije nego što vozilo bude vraćeno.',
    graceDone: 'Dopis od {date}; zadnji dan za plaćanje: {deadline}.',
    finalDone: 'Izjava dana {date}.',
    notYet: 'Nije zabilježeno.',
    sentOn: 'Datum slanja dopisa',
    deadline: 'Zadnji dan za plaćanje: {deadline}',
    record: 'Zabilježi',
    letter: 'Dopis (PDF)',
    warnGraceRunning: 'Prethodni rok traje do {deadline}.',
    warnDeadline:
      'Dodatni rok traje do {deadline}. U nekim se državama odustanak može izjaviti unaprijed, ali se prije toga posavjetujte sa svojim odvjetnikom.',
    warnNoThreshold: 'Prema plaćanjima zabilježenima u RAHTIS-u prag iz ugovora nije dosegnut. Plaćanja izvan RAHTIS-a ovdje se ne prikazuju.',
    confirm: 'Razumijem i želim sada zabilježiti korak',
    needGrace: 'Najprije zabilježite dodatni rok.',
    stopped: 'Korak zabilježen: RAHTIS za ovaj posao više ne šalje podsjetnike na plaćanje ni nove dokumente za obroke.',
    buyerHint: 'Prodavatelj je zabilježio korake u nastavku. Platite dospjeli iznos do zadnjeg dana za plaćanje ili se obratite prodavatelju.',
    notifyGraceBody:
      'Prodavatelj je odredio rok za plaćanje dospjelog iznosa {amount}: {deadline} ({term}). Ako iznos ne bude plaćen, prodavatelj može poduzeti sljedeći korak prema ugovoru. Pojedinosti su na stranici posla.',
    notifyFinalBody:
      'Prodavatelj je {date} zabilježio: {step} ({term}). Povrat vozila i obračun provode se prema ugovoru; prodavatelj ne smije uzeti vozilo bez Vaše suglasnosti ili odluke nadležnog tijela. Pojedinosti su na stranici posla.',
    error: 'Korak nije bilo moguće zabilježiti. Osvježite stranicu i pokušajte ponovno.',
    confirmNeeded: 'Potvrdite da sada želite zabilježiti korak.',
  },
  sl: {
    title: 'Koraki po doseženem pragu zamude',
    intro:
      'To so le zapisi in opomniki: ne premikajo ne denarja ne vozila. Prodajalec zabeleži vsak korak, potem ko kupcu pošlje dopis, kupec pa prejme obvestilo v RAHTIS. Konec prodaje se zabeleži spodaj, ko je vozilo vrnjeno ali je dosežen dogovor.',
    sendHint:
      'RAHTIS pripravi dopis v jeziku pogodbe; prodajalec ga podpiše in pošlje, kot zahteva točka 11.2 pogodbe. Šteje se, da je dopis prejet naslednji delovni dan po odpošiljanju.',
    holidayHint: 'Vikendi se upoštevajo, prazniki ne – preverite datum.',
    grace: { PERIOD: 'Naknadni rok za plačilo', WARNING: 'Pisni opomin z rokom plačila' },
    final: { WITHDRAWAL: 'Odstop od pogodbe', TERMINATION: 'Razveza pogodbe', REPOSSESSION: 'Obvestilo o odvzemu vozila' },
    graceRule: 'Najmanj {days} dni od prejema dopisa ({term}, {law}; točka {clause} pogodbe).',
    finalRule: '{term}, {law}; točka {clause} pogodbe.',
    noGrace:
      'Pravo države ne zahteva naknadnega roka: ko je prag dosežen, lahko prodajalec takoj pošlje pisno obvestilo. Kupec lahko vozilo še vedno obdrži, če plača zapadli znesek, preden mu je vozilo odvzeto.',
    graceDone: 'Dopis z dne {date}; zadnji dan za plačilo {deadline}.',
    finalDone: 'Izjavljeno {date}.',
    notYet: 'Ni zabeleženo.',
    sentOn: 'Datum odpošiljanja dopisa',
    deadline: 'Zadnji dan za plačilo: {deadline}',
    record: 'Zabeleži',
    letter: 'Dopis (PDF)',
    warnGraceRunning: 'Prejšnji rok teče do {deadline}.',
    warnDeadline:
      'Naknadni rok teče do {deadline}. V nekaterih državah je odstop mogoče izjaviti vnaprej, vendar se pred tem posvetujte s svojim odvetnikom.',
    warnNoThreshold: 'Glede na plačila, zabeležena v RAHTIS, pogodbeni prag ni dosežen. Plačila zunaj RAHTIS tukaj niso prikazana.',
    confirm: 'Razumem in želim korak zabeležiti zdaj',
    needGrace: 'Najprej zabeležite naknadni rok.',
    stopped: 'Korak zabeležen: RAHTIS za ta posel ne pošilja več opominov za plačilo niti novih dokumentov za obroke.',
    buyerHint: 'Prodajalec je zabeležil spodnje korake. Zapadli znesek plačajte do zadnjega dne za plačilo ali se obrnite na prodajalca.',
    notifyGraceBody:
      'Prodajalec je določil rok za plačilo zapadlega zneska {amount}: {deadline} ({term}). Če znesek ne bo plačan, lahko prodajalec izvede naslednji korak po pogodbi. Podrobnosti so na strani posla.',
    notifyFinalBody:
      'Prodajalec je zabeležil: {step} ({term}) {date}. Vrnitev vozila in poračun potekata po pogodbi; prodajalec vozila ne sme vzeti brez vašega soglasja ali odločbe pristojnega organa. Podrobnosti so na strani posla.',
    error: 'Koraka ni bilo mogoče zabeležiti. Osvežite stran in poskusite znova.',
    confirmNeeded: 'Potrdite, da želite korak zabeležiti zdaj.',
  },
  sk: {
    title: 'Kroky po dosiahnutí limitu omeškania',
    intro:
      'Ide iba o záznamy a pripomienky: nepresúvajú sa nimi peniaze ani vozidlo. Predávajúci zaznamená každý krok po odoslaní listu kupujúcemu a kupujúci dostane oznámenie v RAHTIS. Ukončenie predaja sa zaznamenáva nižšie, keď je vozidlo vrátené alebo je dosiahnutá dohoda.',
    sendHint:
      'RAHTIS pripraví list v jazyku zmluvy; predávajúci ho podpíše a odošle tak, ako vyžaduje čl. 11.2 zmluvy. List sa považuje za doručený nasledujúci pracovný deň po odoslaní.',
    holidayHint: 'Víkendy sa zohľadňujú, sviatky nie – skontrolujte dátum.',
    grace: { PERIOD: 'Dodatočná lehota na zaplatenie', WARNING: 'Písomná výzva s lehotou na zaplatenie' },
    final: { WITHDRAWAL: 'Odstúpenie od zmluvy', TERMINATION: 'Zrušenie zmluvy', REPOSSESSION: 'Oznámenie o odobratí vozidla' },
    graceRule: 'Najmenej {days} dní od doručenia listu ({term}, {law}; čl. {clause} zmluvy).',
    finalRule: '{term}, {law}; čl. {clause} zmluvy.',
    noGrace:
      'Právo krajiny nevyžaduje dodatočnú lehotu: po dosiahnutí limitu môže predávajúci ihneď poslať písomné oznámenie. Kupujúci si môže vozidlo stále ponechať, ak zaplatí dlžnú sumu skôr, ako je vozidlo odobraté.',
    graceDone: 'List zo dňa {date}; posledný deň na zaplatenie {deadline}.',
    finalDone: 'Oznámené dňa {date}.',
    notYet: 'Nezaznamenané.',
    sentOn: 'Dátum odoslania listu',
    deadline: 'Posledný deň na zaplatenie: {deadline}',
    record: 'Zaznamenať',
    letter: 'List (PDF)',
    warnGraceRunning: 'Predchádzajúca lehota plynie do {deadline}.',
    warnDeadline:
      'Dodatočná lehota plynie do {deadline}. V niektorých krajinách možno odstúpenie oznámiť vopred, ale predtým sa poraďte so svojím advokátom.',
    warnNoThreshold: 'Podľa platieb zaznamenaných v RAHTIS nebol zmluvný limit dosiahnutý. Platby mimo RAHTIS sa tu nezobrazujú.',
    confirm: 'Rozumiem a chcem krok zaznamenať teraz',
    needGrace: 'Najprv zaznamenajte dodatočnú lehotu.',
    stopped: 'Krok zaznamenaný: RAHTIS už pre tento obchod neposiela upomienky ani nové dokumenty k splátkam.',
    buyerHint: 'Predávajúci zaznamenal nasledujúce kroky. Zaplaťte dlžnú sumu do posledného dňa na zaplatenie alebo kontaktujte predávajúceho.',
    notifyGraceBody:
      'Predávajúci stanovil lehotu na zaplatenie dlžnej sumy {amount}: {deadline} ({term}). Ak nebude zaplatená, predávajúci môže pristúpiť k ďalšiemu kroku podľa zmluvy. Podrobnosti nájdete na stránke obchodu.',
    notifyFinalBody:
      'Predávajúci zaznamenal: {step} ({term}) dňa {date}. Vrátenie vozidla a vyúčtovanie sa riadia zmluvou; predávajúci si nesmie vziať vozidlo bez vášho súhlasu alebo rozhodnutia príslušného orgánu. Podrobnosti nájdete na stránke obchodu.',
    error: 'Krok sa nepodarilo zaznamenať. Obnovte stránku a skúste to znova.',
    confirmNeeded: 'Potvrďte, že chcete krok zaznamenať teraz.',
  },
  hu: {
    title: 'Lépések a késedelmi határ elérése után',
    intro:
      'Ezek csak nyilvántartások és emlékeztetők: nem mozgatnak sem pénzt, sem járművet. Az eladó minden lépést azután rögzít, hogy a levelet elküldte a vevőnek, a vevő pedig értesítést kap a RAHTIS-ban. Az adásvétel megszűnését lent kell rögzíteni, miután a járművet visszaadták, vagy megállapodás született.',
    sendHint:
      'A RAHTIS a szerződés nyelvén készíti el a levelet; az eladó aláírja és a szerződés 11.2. pontja szerint küldi el. A levelet az elküldést követő munkanapon kézbesítettnek kell tekinteni.',
    holidayHint: 'A hétvégéket figyelembe vesszük, a munkaszüneti napokat nem – ellenőrizze a dátumot.',
    grace: { PERIOD: 'Póthatáridő a fizetésre', WARNING: 'Írásbeli felszólítás fizetési határidővel' },
    final: { WITHDRAWAL: 'Elállás a szerződéstől', TERMINATION: 'A szerződés felmondása', REPOSSESSION: 'Értesítés a jármű visszavételéről' },
    graceRule: 'Legalább {days} nap a levél kézbesítésétől ({term}, {law}; a szerződés {clause}. pontja).',
    finalRule: '{term}, {law}; a szerződés {clause}. pontja.',
    noGrace:
      'Az ország joga nem ír elő póthatáridőt: a határ elérésekor az eladó azonnal elküldheti az írásbeli értesítést. A vevő még megtarthatja a járművet, ha a visszavétel előtt kifizeti a lejárt összeget.',
    graceDone: 'A levél kelte: {date}; a fizetés utolsó napja: {deadline}.',
    finalDone: 'Közölve: {date}.',
    notYet: 'Nincs rögzítve.',
    sentOn: 'A levél elküldésének dátuma',
    deadline: 'A fizetés utolsó napja: {deadline}',
    record: 'Rögzítés',
    letter: 'Levél (PDF)',
    warnGraceRunning: 'Az előző határidő lejárata: {deadline}.',
    warnDeadline:
      'A póthatáridő lejárata: {deadline}. Egyes országokban az elállás előre is közölhető, de ehhez előbb kérje ki ügyvédje véleményét.',
    warnNoThreshold: 'A RAHTIS-ban rögzített fizetések szerint a szerződéses határt nem érték el. A RAHTIS-on kívüli fizetések itt nem jelennek meg.',
    confirm: 'Megértettem, és most szeretném rögzíteni a lépést',
    needGrace: 'Először rögzítse a póthatáridőt.',
    stopped: 'Lépés rögzítve: a RAHTIS ehhez az ügylethez már sem fizetési emlékeztetőt, sem új részletdokumentumot nem küld.',
    buyerHint: 'Az eladó az alábbi lépéseket rögzítette. Fizesse ki a lejárt összeget a fizetés utolsó napjáig, vagy vegye fel a kapcsolatot az eladóval.',
    notifyGraceBody:
      'Az eladó határidőt szabott a(z) {amount} lejárt összeg megfizetésére: {deadline} ({term}). Ha az összeget nem fizeti meg, az eladó a szerződés szerinti következő lépést teheti meg. A részletek az ügylet oldalán találhatók.',
    notifyFinalBody:
      'Az eladó rögzítette: {step} ({term}), {date}. A jármű visszaadása és az elszámolás a szerződés szerint történik; az eladó az Ön hozzájárulása vagy hatósági határozat nélkül nem viheti el a járművet. A részletek az ügylet oldalán találhatók.',
    error: 'A lépést nem sikerült rögzíteni. Frissítse az oldalt, és próbálja újra.',
    confirmNeeded: 'Erősítse meg, hogy most szeretné rögzíteni a lépést.',
  },
};
