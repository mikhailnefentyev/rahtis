import type { Locale } from '../../i18n/config.ts';
import type { InstallmentLawCopy } from './types.ts';

/**
 * Швеция — тексты кабинета на десяти языках (23.11.2026). Источник фактов —
 * docs/equipment-sale/countries/se.md:
 *   · сделка — avbetalningsköp по lag (1978:599) om avbetalningsköp mellan
 *     näringsidkare; закон императивен в пользу покупателя;
 *   · порог (7 §): просрочка БОЛЬШЕ 14 дней и сумма БОЛЬШЕ 1/10 (один взнос)
 *     или 1/20 (два и больше) kreditfordran — части цены в кредит плюс все
 *     проценты, а не цены, — либо весь остаток. Покупатель снимает право на
 *     изъятие, погасив просрочку с пенями и расходами до фактического возврата
 *     (8 §). Расчёт (avräkning) обязателен, изъятие — только через Kronofogden
 *     (handräckning), и только при «очевидном» праве: срок и результат не
 *     обещаются;
 *   · в реестре Transportstyrelsen владельцем (ägare) записывается ПОКУПАТЕЛЬ;
 *     у продавца — только отметка о kreditköp, она не мешает перепродаже.
 *     Поэтому нигде не сказано, что продавец «остаётся владельцем в реестре».
 *     Принимает ли Transportstyrelsen отметку от продавца — не автодилера, не
 *     подтверждено (открытый вопрос 3): текст советует спросить до передачи;
 *   · срок заявления о смене владельца — 10 дней; страховку (trafikförsäkring)
 *     и налог несёт покупатель по закону;
 *   · проценты не предлагаются: их НДС не выяснен (открытый вопрос 1), ставка
 *     в форме стоит 0 — подсказка rateHint объясняет почему;
 *   · при возврате машина оценивается без НДС и покупатель счёта не выставляет
 *     — это вывод исследования по справочнику 2014 года, бухгалтером не
 *     подтверждён (открытый вопрос 2): текст говорит об этом прямо;
 *   · счёт в PDF действителен при согласии получателя; ссылка платежа — RF,
 *     OCR-номера и bankgiro нет.
 * Исследование не проверено шведским юристом: формулировки не обещают
 * результата и не называют расчёт базы порога подтверждённым.
 * Тексты носителем языка не вычитаны — вычитать до рекламы раздела.
 */
export const SE_TEXTS: Record<Locale, InstallmentLawCopy> = {
  fi: {
    intro:
      'Myy oma auto osamaksulla tarkastetulle kuljetusliikkeelle tai osta auto osamaksulla. RAHTIS laatii Ruotsin lain mukaisen sopimuksen (avbetalningsköp, takaisinottoehto – förbehåll om återtaganderätt, laki 1978:599), maksusuunnitelman ja laskut myyjän nimissä; ostaja maksaa suoraan myyjän tilille. Summat ovat Ruotsin kruunuina.',
    introSeller:
      'Myy auto osamaksulla tarkastetulle kuljetusliikkeelle. Lisää myytävä auto, me tarkastamme sen tiedot, ja hyväksynnän jälkeen voit julkaista myynti-ilmoituksen. RAHTIS laatii Ruotsin lain mukaisen sopimuksen (avbetalningsköp, takaisinottoehto – förbehåll om återtaganderätt, laki 1978:599), maksusuunnitelman ja laskut myyjän nimissä; ostaja maksaa suoraan tilillesi. Summat ovat Ruotsin kruunuina.',
    notAllowed:
      'Kalustoa voi myydä osamaksulla jokainen RAHTIKSEEN rekisteröitynyt ja tarkastettu ruotsalainen yritys, ja ostajana on aina tarkastettu ruotsalainen kuljetusliike. Kaupan tekee yrityksen pääkäyttäjä.',
    contract: 'Osamaksusopimus (PDF, ruotsiksi)',
    nextSteps:
      'Ennen luovutusta: sopimus on allekirjoitettu – ostaja allekirjoittaa käsin tai vähintään kehittyneellä sähköisellä allekirjoituksella, muuten sopimuksella ei voi hakea virka-apua (handräckning) Kronofogdenilta; ensimmäinen lasku on maksettu; osapuolet ovat allekirjoittaneet omistajanvaihdosilmoituksen Transportstyrelsenille, ja siinä on ilmoitettu, että auto on myyty luotolla takaisinottoehdoin (kreditköp med förbehåll om återtaganderätt), sekä ehdon päättymispäivä – ilmoituksen on saavuttava 10 päivän kuluessa vaihdoksesta. Rekisteriin omistajaksi (ägare) merkitään ostaja; myyjä näkyy vain luotonantajana (kreditgivare), eikä merkintä estä ostajaa myymästä autoa edelleen. Ei ole varmistettu, hyväksyykö Transportstyrelsen merkinnän myyjältä, joka ei ole autoliike tai rahoitusyhtiö – kysy Transportstyrelseniltä ennen luovutusta. Liikennevakuutus (trafikförsäkring) ja ajoneuvovero kuuluvat lain mukaan ostajalle; vakuutusyhtiö vahvistaa kirjallisesti, että kaskovakuutus (vagnskadeförsäkring) on voimassa myyjän hyväksi. Ennen ammattiliikennettä ostaja ilmoittaa auton Transportstyrelsenille liikennelupansa (yrkestrafiktillstånd) käyttöön.',
    invoiceNote:
      'Laskut lähetetään PDF-muodossa Ruotsin kruunuina (kr); PDF-lasku on Ruotsissa pätevä, kun vastaanottaja hyväksyy sähköisen laskun. Maksuviite on kansainvälinen RF-viite: laskuissa ei ole OCR-numeroa eikä bankgiroa, koska ne edellyttävät myyjän omaa pankkisopimusta – ostaja maksaa myyjän tilille (IBAN) ja antaa viitteen viestinä.',
    thresholdsText:
      'Ruotsin lain (1978:599) 7 §:n mukaan myyjä voi vaatia loput tai ottaa auton takaisin vasta, kun maksu on ollut myöhässä yli 14 päivää ja myöhässä on enemmän kuin {tenth} (yksi erä) tai enemmän kuin {twentieth} (kaksi tai useampia eri päivinä erääntyneitä eriä) taikka koko loppuosa. Rajat ovat 1/10 ja 1/20 luottosaatavasta (kreditfordran: luotolle jäävä osa hinnasta ja kaikki korot), eivät kauppahinnasta. Tässä kaupassa se tarkoittaa {needed} erän viivästystä. Ruotsalainen juristi ei ole vahvistanut laskentaperustetta.',
    thresholdTitle: 'Osamaksulain raja ylittyy: {plate}',
    threshold:
      'Myöhässä olevat erät ylittävät lain (1978:599) 7 §:n rajan (sopimuksen kohta 9.1): yli 14 päivää myöhässä ja yli 1/10 (kahdella tai useammalla erällä 1/20) luottosaatavasta (kreditfordran) tai koko loppuosa. Voit nyt vaatia kirjallisesti koko loppuosan tai ottaa auton takaisin. Jos ostaja maksaa myöhässä olevan määrän viivästyskorkoineen (dröjsmålsränta) ja kuluinesi ennen kuin auto on tosiasiallisesti palautettu, et saa ottaa autoa takaisin etkä vaatia ennenaikaista maksua (8 §). Takaisinotossa on tehtävä tilitys (avräkning). Autoa ei saa ottaa itse: jos ostaja ei luovuta sitä vapaaehtoisesti, hae virka-apua (handräckning) Kronofogdenilta; sitä annetaan vain, kun oikeutesi on ilmeinen. Käynnistyksenestoa ei käytetä perintään.',
    checkRegister:
      'Omistajanvaihdosilmoitus Transportstyrelsenille on molempien allekirjoittama, ja siinä on ilmoitettu luottokauppa takaisinottoehdoin ja ehdon päättymispäivä; ostaja merkitään omistajaksi (ägare), myyjä näkyy luotonantajana (kreditgivare).',
    checkInsurance:
      'Ostajan ottama liikennevakuutus (trafikförsäkring) on voimassa luovutuspäivästä, ja vakuutusyhtiö on vahvistanut kirjallisesti, että kaskovakuutus (vagnskadeförsäkring) on voimassa myyjän hyväksi.',
    afterPaid:
      'Omistusoikeus siirtyi ostajalle päivänä, jona viimeinen maksu kirjautui myyjän tilille. Ostaja on jo rekisterissä omistajana: myyjän on heti ilmoitettava Transportstyrelsenille, että takaisinottoehto on päättynyt, ja vahvistettava se ostajalle kirjallisesti.',
    terminationHint:
      'Kirjaa kauppa päättyneeksi, kun olet ottanut auton takaisin (ostaja luovutti sen vapaaehtoisesti tai Kronofogdenin kautta) tai kun olette sopineet ostajan kanssa kaupan purkamisesta. Maksuerien laskutus ja muistutukset loppuvat. Merkintää ei voi perua.',
    reasonRepossessed: 'Myyjä on ottanut auton takaisin (återtagande)',
    settlement:
      'RAHTIS ei laske eikä toimita tilitystä. Sopimuksen kohdan 9.5 ja lain (1978:599) 9–10 §:n mukainen tilitys (avräkning) tehdään osapuolten kesken; virka-apumenettelyssä auton arvioi Kronofogden. Alustan selvityksen mukaan auto arvioidaan ilman arvonlisäveroa eikä ostaja laskuta palautuksesta, jos ostajalla on ollut oikeus vähentää kaupan vero – kirjanpitäjä ei ole vahvistanut tätä, joten varmista käsittely omalta kirjanpitäjältäsi. Myyjä ilmoittaa uuden omistajan Transportstyrelsenille.',
    rateHint:
      'Ruotsissa RAHTIS ei toistaiseksi tarjoa korkoa: osamaksukaupan koron arvonlisäverokäsittely on epäselvä (Ruotsin verohallinnon lähteet poikkeavat toisistaan) eikä kirjanpitäjä ole vahvistanut sitä. Korko on kiinteästi 0.',
  },
  en: {
    intro:
      'Sell your own truck in instalments to a verified carrier, or buy one in instalments. RAHTIS prepares a contract under Swedish law (avbetalningsköp with a reservation of the right to repossess – förbehåll om återtaganderätt, Act 1978:599), the payment plan and the invoices in the seller’s name; the buyer pays straight to the seller’s account. Amounts are in Swedish kronor.',
    introSeller:
      'Sell a truck in instalments to a verified carrier. Add the vehicle you want to sell; we check its details, and once it is approved you can publish a listing. RAHTIS prepares a contract under Swedish law (avbetalningsköp with a reservation of the right to repossess – förbehåll om återtaganderätt, Act 1978:599), the payment plan and the invoices in the seller’s name; the buyer pays straight to your account. Amounts are in Swedish kronor.',
    notAllowed:
      'Any verified Swedish company registered in RAHTIS can sell equipment in instalments; the buyer is always a verified Swedish carrier. The sale is made by the company’s main user.',
    contract: 'Instalment purchase contract (PDF, in Swedish)',
    nextSteps:
      'Before handover: the contract is signed – the buyer signs by hand or with at least an advanced electronic signature, otherwise the contract cannot be used to ask Kronofogden for assistance (handräckning); the first invoice is paid; both parties have signed the notification of change of owner to Transportstyrelsen, stating that the vehicle is sold as a credit purchase with a reservation of the right to repossess (kreditköp med förbehåll om återtaganderätt) and the end date of the reservation – it must arrive within 10 days of the change. In the register the buyer becomes the owner (ägare); the seller is shown only as credit provider (kreditgivare), and this note does not stop the buyer from reselling the vehicle. Whether Transportstyrelsen accepts the note from a seller that is not a vehicle dealer or a finance company is not confirmed – ask Transportstyrelsen before handover. Motor insurance (trafikförsäkring) and vehicle tax are the buyer’s by law; the insurer confirms in writing that the comprehensive cover (vagnskadeförsäkring) is in the seller’s favour. Before using the vehicle in commercial traffic the buyer reports it to Transportstyrelsen under its licence (yrkestrafiktillstånd).',
    invoiceNote:
      'Invoices are sent as PDF in Swedish kronor (kr); a PDF invoice is valid in Sweden when the recipient accepts electronic invoices. The payment reference is an international RF reference: the invoices carry no OCR number and no bankgiro, because those need the seller’s own bank agreement – the buyer pays to the seller’s account (IBAN) and quotes the reference as the message.',
    thresholdsText:
      'Under section 7 of the Swedish Act (1978:599) the seller may demand the rest or take the truck back only when a payment has been overdue for more than 14 days and more than {tenth} (one instalment) or more than {twentieth} (two or more instalments due on different dates) is overdue, or the whole remainder. The limits are 1/10 and 1/20 of the credit claim (kreditfordran: the credited part of the price plus all interest), not of the price. In this deal: overdue instalments needed – {needed}. The basis of the calculation has not been confirmed by a Swedish lawyer.',
    thresholdTitle: 'Instalment Purchase Act threshold exceeded: {plate}',
    threshold:
      'The overdue instalments exceed the threshold of section 7 of the Act (1978:599) (clause 9.1 of the contract): more than 14 days late and more than 1/10 (1/20 with two or more instalments) of the credit claim (kreditfordran), or the whole remainder. You may now demand the whole remainder in writing or take the vehicle back. If the buyer pays the overdue amount with default interest (dröjsmålsränta) and your costs before the vehicle has actually been returned, you may neither take it back nor demand early payment (section 8). A settlement (avräkning) is mandatory on taking back. You may not take the vehicle yourself: if the buyer does not hand it over voluntarily, apply to Kronofogden for assistance (handräckning); it is given only when your right is evident. The immobiliser is not used for debt collection.',
    checkRegister:
      'The notification of change of owner to Transportstyrelsen is signed by both parties and states the credit purchase with a reservation of the right to repossess and its end date; the buyer is registered as owner (ägare), the seller is shown as credit provider (kreditgivare).',
    checkInsurance:
      'Motor insurance (trafikförsäkring) taken out by the buyer is in force from the handover date, and the insurer has confirmed in writing that the comprehensive cover (vagnskadeförsäkring) is in the seller’s favour.',
    afterPaid:
      'Ownership passed to the buyer on the day the last payment was booked on the seller’s account. The buyer is already the registered owner: the seller must immediately notify Transportstyrelsen that the reservation of the right to repossess has ended, and confirm this to the buyer in writing.',
    terminationHint:
      'Record this when you have taken the vehicle back (the buyer handed it over voluntarily or through Kronofogden), or when you and the buyer have agreed to undo the sale. Instalment invoices and reminders stop. This cannot be undone.',
    reasonRepossessed: 'The seller has taken the vehicle back (återtagande)',
    settlement:
      'RAHTIS does not calculate or carry out the settlement. The settlement (avräkning) under clause 9.5 of the contract and sections 9–10 of the Act (1978:599) is made between the parties; in assistance proceedings Kronofogden values the vehicle. According to the platform’s research the vehicle is valued excluding VAT and the buyer issues no invoice for the return if the buyer had the right to deduct the VAT on the purchase – this has not been confirmed by an accountant, so check the treatment with your own. The seller reports the new owner to Transportstyrelsen.',
    rateHint:
      'In Sweden RAHTIS does not offer interest for now: the VAT treatment of interest on an instalment purchase is unclear (the Swedish Tax Agency’s sources differ) and has not been confirmed by an accountant. The rate is fixed at 0.',
  },
  sv: {
    intro:
      'Sälj din egen bil på avbetalning till ett kontrollerat åkeri eller köp en bil på avbetalning. RAHTIS upprättar ett avtal enligt svensk lag (avbetalningsköp med förbehåll om återtaganderätt, lagen (1978:599) om avbetalningsköp mellan näringsidkare m.fl.), en betalningsplan och fakturor i säljarens namn; köparen betalar direkt till säljarens konto. Beloppen anges i svenska kronor.',
    introSeller:
      'Sälj en bil på avbetalning till ett kontrollerat åkeri. Lägg till bilen du vill sälja; vi kontrollerar uppgifterna, och när den har godkänts kan du publicera en annons. RAHTIS upprättar ett avtal enligt svensk lag (avbetalningsköp med förbehåll om återtaganderätt, lagen (1978:599) om avbetalningsköp mellan näringsidkare m.fl.), en betalningsplan och fakturor i säljarens namn; köparen betalar direkt till ditt konto. Beloppen anges i svenska kronor.',
    notAllowed:
      'Varje kontrollerat svenskt företag som är registrerat i RAHTIS kan sälja fordon på avbetalning; köparen är alltid ett kontrollerat svenskt åkeri. Köpet görs av företagets huvudanvändare.',
    contract: 'Avtal om avbetalningsköp (PDF)',
    nextSteps:
      'Före utlämnandet: avtalet är undertecknat – köparen undertecknar för hand eller med minst avancerad elektronisk underskrift, annars kan avtalet inte ligga till grund för handräckning hos Kronofogden; första fakturan är betald; parterna har undertecknat anmälan om ägarbyte till Transportstyrelsen med uppgift om att fordonet har överlåtits genom kreditköp med förbehåll om återtaganderätt och om förbehållets slutdatum – anmälan ska komma in inom 10 dagar från ägarbytet. I vägtrafikregistret registreras köparen som ägare; säljaren syns bara som kreditgivare, och uppgiften hindrar inte köparen från att sälja fordonet vidare. Det är inte bekräftat att Transportstyrelsen godtar uppgiften från en säljare som inte är bilhandlare eller finansbolag – fråga Transportstyrelsen före utlämnandet. Trafikförsäkring och fordonsskatt ligger enligt lag på köparen; försäkringsgivaren bekräftar skriftligen att vagnskadeförsäkringen gäller till förmån för säljaren. Innan fordonet används i yrkesmässig trafik anmäler köparen det till Transportstyrelsen på sitt tillstånd (yrkestrafiktillstånd).',
    invoiceNote:
      'Fakturorna skickas som PDF i svenska kronor (kr); en PDF-faktura är giltig i Sverige när mottagaren godtar elektroniska fakturor. Betalningsreferensen är en internationell RF-referens: fakturorna har inget OCR-nummer och inget bankgiro, eftersom de kräver säljarens eget avtal med banken – köparen betalar till säljarens konto (IBAN) och anger referensen som meddelande.',
    thresholdsText:
      'Enligt 7 § lagen (1978:599) får säljaren kräva resten eller återta bilen först när en betalning har varit försenad i mer än 14 dagar och det försenade beloppet är mer än {tenth} (en avbetalning) eller mer än {twentieth} (två eller flera poster som förfallit vid olika tidpunkter), eller utgör hela återstoden. Gränserna är 1/10 och 1/20 av kreditfordran (kreditbeloppet och all ränta), inte av priset. Antal försenade avbetalningar som krävs i det här köpet: {needed}. Beräkningsgrunden har inte bekräftats av en svensk jurist.',
    thresholdTitle: 'Avbetalningsköplagens gräns är överskriden: {plate}',
    threshold:
      'De försenade avbetalningarna överskrider gränsen i 7 § lagen (1978:599) (avtalets punkt 9.1): mer än 14 dagars dröjsmål och mer än 1/10 (1/20 vid två eller flera poster) av kreditfordran, eller hela återstoden. Du får nu skriftligen kräva hela återstoden eller återta fordonet. Om köparen betalar det försenade beloppet med dröjsmålsränta och dina kostnader innan fordonet faktiskt har lämnats tillbaka, får du varken återta det eller kräva betalning i förtid (8 §). Vid återtagande ska avräkning göras. Du får inte själv ta fordonet: om köparen inte lämnar ut det frivilligt ansöker du om handräckning hos Kronofogden; den beviljas bara när din rätt är uppenbar. Startspärr används inte för indrivning.',
    checkRegister:
      'Anmälan om ägarbyte till Transportstyrelsen är undertecknad av båda parter och anger kreditköp med förbehåll om återtaganderätt och förbehållets slutdatum; köparen registreras som ägare, säljaren syns som kreditgivare.',
    checkInsurance:
      'Trafikförsäkringen som köparen har tecknat gäller från leveransdagen, och försäkringsgivaren har skriftligen bekräftat att vagnskadeförsäkringen gäller till förmån för säljaren.',
    afterPaid:
      'Äganderätten övergick till köparen den dag den sista betalningen bokfördes på säljarens konto. Köparen är redan registrerad ägare: säljaren ska genast anmäla till Transportstyrelsen att förbehållet om återtaganderätt har upphört och bekräfta det skriftligen för köparen.',
    terminationHint:
      'Registrera detta när du har återtagit fordonet (köparen lämnade ut det frivilligt eller genom Kronofogden) eller när du och köparen har kommit överens om att köpet ska gå åter. Fakturor på avbetalningar och påminnelser upphör. Det går inte att ångra.',
    reasonRepossessed: 'Säljaren har återtagit fordonet (återtagande)',
    settlement:
      'RAHTIS beräknar eller genomför inte avräkningen. Avräkningen enligt avtalets punkt 9.5 och 9–10 §§ lagen (1978:599) görs mellan parterna; vid handräckning värderar Kronofogden fordonet. Enligt plattformens utredning värderas fordonet exklusive mervärdesskatt och köparen utfärdar ingen faktura för återtagandet, om köparen har haft rätt till avdrag för skatten på köpet – detta har inte bekräftats av en redovisningskonsult, så kontrollera hanteringen med din egen. Säljaren anmäler den nya ägaren till Transportstyrelsen.',
    rateHint:
      'I Sverige erbjuder RAHTIS tills vidare ingen ränta: hur ränta vid avbetalningsköp ska behandlas i mervärdesskatten är oklart (Skatteverkets källor går isär) och har inte bekräftats av en redovisningskonsult. Räntan är fast 0.',
  },
  et: {
    intro:
      'Müüge oma veok järelmaksuga kontrollitud veoettevõtjale või ostke veok järelmaksuga. RAHTIS koostab Rootsi õiguse kohase lepingu (avbetalningsköp tagasivõtmisõiguse reservatsiooniga – förbehåll om återtaganderätt, seadus 1978:599), maksegraafiku ja arved müüja nimel; ostja tasub otse müüja kontole. Summad on Rootsi kroonides.',
    introSeller:
      'Müüge veok järelmaksuga kontrollitud veoettevõtjale. Lisage müüdav veok; kontrollime selle andmed ja pärast heakskiitmist saate avaldada müügikuulutuse. RAHTIS koostab Rootsi õiguse kohase lepingu (avbetalningsköp tagasivõtmisõiguse reservatsiooniga – förbehåll om återtaganderätt, seadus 1978:599), maksegraafiku ja arved müüja nimel; ostja tasub otse teie kontole. Summad on Rootsi kroonides.',
    notAllowed:
      'Järelmaksuga saab tehnikat müüa iga RAHTISes registreeritud ja kontrollitud Rootsi ettevõte; ostja on alati kontrollitud Rootsi veoettevõtja. Tehingu teeb ettevõtte peakasutaja.',
    contract: 'Järelmaksuga ostu leping (PDF, rootsi keeles)',
    nextSteps:
      'Enne üleandmist: leping on allkirjastatud – ostja allkirjastab omakäeliselt või vähemalt täiustatud e-allkirjaga, muidu ei saa lepingu alusel taotleda Kronofogdenilt abi (handräckning); esimene arve on tasutud; pooled on allkirjastanud omanikuvahetuse teate Transportstyrelsenile, milles on märgitud, et sõiduk on müüdud krediidiga tagasivõtmisõiguse reservatsiooniga (kreditköp med förbehåll om återtaganderätt), ja reservatsiooni lõppkuupäev – teade peab saabuma 10 päeva jooksul vahetusest. Registris märgitakse omanikuks (ägare) ostja; müüja on nähtav ainult krediidiandjana (kreditgivare) ja see märge ei takista ostjal sõidukit edasi müüa. Ei ole kinnitatud, kas Transportstyrelsen võtab märke vastu müüjalt, kes ei ole autokaupmees ega finantseerimisettevõte – küsige Transportstyrelsenilt enne üleandmist. Liikluskindlustus (trafikförsäkring) ja sõidukimaks on seaduse järgi ostja kanda; kindlustusandja kinnitab kirjalikult, et kaskokindlustus (vagnskadeförsäkring) kehtib müüja kasuks. Enne tasulist vedu teatab ostja sõidukist Transportstyrelsenile oma tegevusloa (yrkestrafiktillstånd) alla.',
    invoiceNote:
      'Arved saadetakse PDF-vormingus Rootsi kroonides (kr); PDF-arve kehtib Rootsis, kui saaja on elektroonilise arvega nõus. Makseviide on rahvusvaheline RF-viide: arvetel ei ole OCR-numbrit ega bankgiro numbrit, sest need eeldavad müüja enda lepingut pangaga – ostja tasub müüja kontole (IBAN) ja märgib viite selgitusse.',
    thresholdsText:
      'Rootsi seaduse (1978:599) § 7 järgi võib müüja nõuda jääki või võtta veoki tagasi alles siis, kui makse on hilinenud üle 14 päeva ja hilinenud summa on suurem kui {tenth} (üks osamakse) või suurem kui {twentieth} (kaks või rohkem eri päevadel sissenõutavaks muutunud osamakset) või kogu jääk. Piirid on 1/10 ja 1/20 krediidinõudest (kreditfordran: krediiti jäetud osa hinnast ja kogu intress), mitte hinnast. Selles tehingus tähendab see {needed} osamakse hilinemist. Arvutuse alust ei ole Rootsi jurist kinnitanud.',
    thresholdTitle: 'Järelmaksuseaduse piir on ületatud: {plate}',
    threshold:
      'Hilinenud osamaksed ületavad seaduse (1978:599) § 7 piiri (lepingu punkt 9.1): üle 14 päeva hilinenud ja üle 1/10 (kahe või enama osamakse korral 1/20) krediidinõudest (kreditfordran) või kogu jääk. Nüüd võite kirjalikult nõuda kogu jäägi tasumist või võtta sõiduki tagasi. Kui ostja tasub hilinenud summa koos viivise (dröjsmålsränta) ja teie kuludega enne, kui sõiduk on tegelikult tagastatud, ei või te sõidukit tagasi võtta ega nõuda ennetähtaegset tasumist (§ 8). Tagasivõtmisel tuleb teha arveldus (avräkning). Sõidukit ei tohi ise ära võtta: kui ostja seda vabatahtlikult üle ei anna, taotlege Kronofogdenilt abi (handräckning); seda antakse ainult siis, kui teie õigus on ilmne. Käivitustõket võla sissenõudmiseks ei kasutata.',
    checkRegister:
      'Omanikuvahetuse teade Transportstyrelsenile on mõlema poole allkirjastatud ning selles on märgitud krediidiga ost tagasivõtmisõiguse reservatsiooniga ja selle lõppkuupäev; ostja registreeritakse omanikuna (ägare), müüja on nähtav krediidiandjana (kreditgivare).',
    checkInsurance:
      'Ostja sõlmitud liikluskindlustus (trafikförsäkring) kehtib üleandmise päevast ja kindlustusandja on kirjalikult kinnitanud, et kaskokindlustus (vagnskadeförsäkring) kehtib müüja kasuks.',
    afterPaid:
      'Omand läks ostjale üle päeval, mil viimane makse laekus müüja kontole. Ostja on registris juba omanik: müüja peab viivitamata teatama Transportstyrelsenile, et tagasivõtmisõiguse reservatsioon on lõppenud, ja kinnitama seda ostjale kirjalikult.',
    terminationHint:
      'Märkige tehing lõppenuks, kui olete sõiduki tagasi võtnud (ostja andis selle üle vabatahtlikult või Kronofogdeni kaudu) või kui olete ostjaga kokku leppinud tehingu tagasitäitmises. Osamaksete arved ja meeldetuletused lõpevad. Märget ei saa tagasi võtta.',
    reasonRepossessed: 'Müüja on sõiduki tagasi võtnud (återtagande)',
    settlement:
      'RAHTIS arveldust ei arvuta ega tee. Lepingu punkti 9.5 ja seaduse (1978:599) §-de 9–10 kohane arveldus (avräkning) tehakse poolte vahel; abimenetluses hindab sõiduki Kronofogden. Platvormi uuringu järgi hinnatakse sõiduk käibemaksuta ja ostja tagastamise kohta arvet ei esita, kui ostjal oli õigus ostu käibemaks maha arvata – raamatupidaja ei ole seda kinnitanud, seega kontrollige käsitlust oma raamatupidajaga. Müüja teatab uuest omanikust Transportstyrelsenile.',
    rateHint:
      'Rootsis RAHTIS esialgu intressi ei paku: järelmaksuga ostu intressi käibemaksukäsitlus on ebaselge (Rootsi maksuameti allikad lähevad lahku) ja raamatupidaja ei ole seda kinnitanud. Intressimäär on kindlalt 0.',
  },
  lv: {
    intro:
      'Pārdodiet savu automašīnu uz nomaksu pārbaudītam pārvadātājam vai iegādājieties automašīnu uz nomaksu. RAHTIS sagatavo līgumu saskaņā ar Zviedrijas tiesībām (avbetalningsköp ar atpakaļņemšanas tiesību atrunu – förbehåll om återtaganderätt, likums 1978:599), maksājumu grafiku un rēķinus pārdevēja vārdā; pircējs maksā tieši uz pārdevēja kontu. Summas ir Zviedrijas kronās.',
    introSeller:
      'Pārdodiet automašīnu uz nomaksu pārbaudītam pārvadātājam. Pievienojiet pārdodamo automašīnu; mēs pārbaudīsim tās datus, un pēc apstiprināšanas varēsiet publicēt sludinājumu. RAHTIS sagatavo līgumu saskaņā ar Zviedrijas tiesībām (avbetalningsköp ar atpakaļņemšanas tiesību atrunu – förbehåll om återtaganderätt, likums 1978:599), maksājumu grafiku un rēķinus pārdevēja vārdā; pircējs maksā tieši uz jūsu kontu. Summas ir Zviedrijas kronās.',
    notAllowed:
      'Tehniku uz nomaksu var pārdot jebkurš RAHTIS reģistrēts un pārbaudīts Zviedrijas uzņēmums; pircējs vienmēr ir pārbaudīts Zviedrijas pārvadātājs. Darījumu noformē uzņēmuma galvenais lietotājs.',
    contract: 'Nomaksas pirkuma līgums (PDF, zviedru valodā)',
    nextSteps:
      'Pirms nodošanas: līgums ir parakstīts – pircējs paraksta pašrocīgi vai vismaz ar uzlabotu elektronisko parakstu, citādi ar līgumu nevar lūgt Kronofogden palīdzību (handräckning); pirmais rēķins ir samaksāts; puses ir parakstījušas paziņojumu Transportstyrelsen par īpašnieka maiņu, kurā norādīts, ka transportlīdzeklis pārdots kredītā ar atpakaļņemšanas tiesību atrunu (kreditköp med förbehåll om återtaganderätt), un atrunas beigu datums – paziņojumam jāpienāk 10 dienu laikā pēc maiņas. Reģistrā par īpašnieku (ägare) ieraksta pircēju; pārdevējs redzams tikai kā kredīta devējs (kreditgivare), un šī atzīme neliedz pircējam transportlīdzekli pārdot tālāk. Nav apstiprināts, vai Transportstyrelsen pieņem atzīmi no pārdevēja, kas nav auto tirgotājs vai finanšu sabiedrība, – pirms nodošanas pajautājiet Transportstyrelsen. Transportlīdzekļa obligātā apdrošināšana (trafikförsäkring) un transportlīdzekļa nodoklis saskaņā ar likumu ir pircēja pienākums; apdrošinātājs rakstveidā apliecina, ka KASKO apdrošināšana (vagnskadeförsäkring) ir spēkā par labu pārdevējam. Pirms komercpārvadājumiem pircējs piesaka transportlīdzekli Transportstyrelsen savai atļaujai (yrkestrafiktillstånd).',
    invoiceNote:
      'Rēķinus nosūta PDF formātā Zviedrijas kronās (kr); PDF rēķins Zviedrijā ir derīgs, ja saņēmējs piekrīt elektroniskam rēķinam. Maksājuma atsauce ir starptautiskā RF atsauce: rēķinos nav OCR numura un bankgiro, jo tiem vajadzīgs paša pārdevēja līgums ar banku – pircējs maksā uz pārdevēja kontu (IBAN) un norāda atsauci maksājuma mērķī.',
    thresholdsText:
      'Saskaņā ar Zviedrijas likuma (1978:599) 7. pantu pārdevējs var prasīt atlikumu vai atņemt automašīnu tikai tad, ja maksājums kavēts vairāk nekā 14 dienas un nokavētā summa pārsniedz {tenth} (viens maksājums) vai pārsniedz {twentieth} (divi vai vairāk maksājumi ar dažādiem termiņiem), vai ir viss atlikums. Robežas ir 1/10 un 1/20 no kredīta prasījuma (kreditfordran: kredītā atstātā cenas daļa un visi procenti), nevis no cenas. Šajā darījumā tam vajadzīgais nokavēto maksājumu skaits: {needed}. Aprēķina bāzi Zviedrijas jurists nav apstiprinājis.',
    thresholdTitle: 'Nomaksas pirkuma likuma slieksnis pārsniegts: {plate}',
    threshold:
      'Nokavētie maksājumi pārsniedz likuma (1978:599) 7. panta slieksni (līguma 9.1. punkts): kavējums ilgāks par 14 dienām un vairāk nekā 1/10 (diviem vai vairāk maksājumiem – 1/20) no kredīta prasījuma (kreditfordran) vai viss atlikums. Tagad varat rakstveidā prasīt visu atlikumu vai atņemt transportlīdzekli. Ja pircējs samaksā nokavēto summu ar nokavējuma procentiem (dröjsmålsränta) un jūsu izdevumiem, pirms transportlīdzeklis faktiski atdots, jūs nedrīkstat ne atņemt to, ne prasīt pirmstermiņa samaksu (8. pants). Atņemot transportlīdzekli, obligāti veicams norēķins (avräkning). Transportlīdzekli nedrīkst paņemt pašam: ja pircējs to labprātīgi neatdod, lūdziet Kronofogden palīdzību (handräckning); to sniedz tikai tad, ja jūsu tiesības ir acīmredzamas. Iedarbināšanas bloķēšanu parāda piedziņai neizmanto.',
    checkRegister:
      'Paziņojumu Transportstyrelsen par īpašnieka maiņu parakstījušas abas puses, un tajā norādīts pirkums kredītā ar atpakaļņemšanas tiesību atrunu un tās beigu datums; pircēju reģistrē kā īpašnieku (ägare), pārdevējs redzams kā kredīta devējs (kreditgivare).',
    checkInsurance:
      'Pircēja noslēgtā transportlīdzekļa obligātā apdrošināšana (trafikförsäkring) ir spēkā no nodošanas dienas, un apdrošinātājs rakstveidā apliecinājis, ka KASKO apdrošināšana (vagnskadeförsäkring) ir spēkā par labu pārdevējam.',
    afterPaid:
      'Īpašuma tiesības pārgāja pircējam dienā, kad pēdējais maksājums iegrāmatots pārdevēja kontā. Pircējs reģistrā jau ir īpašnieks: pārdevējam nekavējoties jāpaziņo Transportstyrelsen, ka atpakaļņemšanas tiesību atruna ir beigusies, un tas rakstveidā jāapliecina pircējam.',
    terminationHint:
      'Reģistrējiet darījuma izbeigšanos, kad esat atņēmis transportlīdzekli (pircējs to atdeva labprātīgi vai ar Kronofogden starpniecību) vai kad esat ar pircēju vienojušies atcelt pirkumu. Maksājumu rēķini un atgādinājumi tiek pārtraukti. Atzīmi nevar atsaukt.',
    reasonRepossessed: 'Pārdevējs ir atņēmis transportlīdzekli (återtagande)',
    settlement:
      'RAHTIS neaprēķina un neveic norēķinu. Norēķinu (avräkning) saskaņā ar līguma 9.5. punktu un likuma (1978:599) 9.–10. pantu puses veic savā starpā; palīdzības procedūrā transportlīdzekli novērtē Kronofogden. Saskaņā ar platformas izpēti transportlīdzekli novērtē bez PVN un pircējs par atdošanu rēķinu neizraksta, ja pircējam bija tiesības atskaitīt pirkuma PVN, – grāmatvedis to nav apstiprinājis, tāpēc pārbaudiet kārtību pie sava grāmatveža. Pārdevējs paziņo Transportstyrelsen par jauno īpašnieku.',
    rateHint:
      'Zviedrijā RAHTIS pagaidām procentus nepiedāvā: nomaksas pirkuma procentu aplikšana ar PVN ir neskaidra (Zviedrijas nodokļu dienesta avoti atšķiras), un grāmatvedis to nav apstiprinājis. Likme ir nemainīgi 0.',
  },
  lt: {
    intro:
      'Parduokite savo sunkvežimį išsimokėtinai patikrintam vežėjui arba pirkite sunkvežimį išsimokėtinai. RAHTIS parengia sutartį pagal Švedijos teisę (avbetalningsköp su atsiėmimo teisės išlyga – förbehåll om återtaganderätt, įstatymas 1978:599), mokėjimų grafiką ir sąskaitas pardavėjo vardu; pirkėjas moka tiesiai į pardavėjo sąskaitą. Sumos nurodomos Švedijos kronomis.',
    introSeller:
      'Parduokite sunkvežimį išsimokėtinai patikrintam vežėjui. Pridėkite parduodamą sunkvežimį; patikrinsime jo duomenis, o jį patvirtinus galėsite paskelbti skelbimą. RAHTIS parengia sutartį pagal Švedijos teisę (avbetalningsköp su atsiėmimo teisės išlyga – förbehåll om återtaganderätt, įstatymas 1978:599), mokėjimų grafiką ir sąskaitas pardavėjo vardu; pirkėjas moka tiesiai į jūsų sąskaitą. Sumos nurodomos Švedijos kronomis.',
    notAllowed:
      'Techniką išsimokėtinai gali parduoti kiekviena RAHTIS užregistruota ir patikrinta Švedijos įmonė; pirkėjas visada yra patikrintas Švedijos vežėjas. Sandorį sudaro pagrindinis įmonės naudotojas.',
    contract: 'Pirkimo išsimokėtinai sutartis (PDF, švedų kalba)',
    nextSteps:
      'Iki perdavimo: sutartis pasirašyta – pirkėjas pasirašo ranka arba bent pažangiuoju elektroniniu parašu, kitaip pagal sutartį negalima prašyti Kronofogden pagalbos (handräckning); pirmoji sąskaita apmokėta; šalys pasirašė pranešimą Transportstyrelsen apie savininko pasikeitimą, kuriame nurodyta, kad transporto priemonė parduota kreditu su atsiėmimo teisės išlyga (kreditköp med förbehåll om återtaganderätt), ir išlygos pabaigos data – pranešimas turi būti gautas per 10 dienų nuo pasikeitimo. Registre savininku (ägare) įrašomas pirkėjas; pardavėjas matomas tik kaip kredito davėjas (kreditgivare), ir ši žyma netrukdo pirkėjui parduoti transporto priemonę toliau. Nepatvirtinta, ar Transportstyrelsen priima žymą iš pardavėjo, kuris nėra automobilių prekiautojas ar finansų bendrovė, – prieš perdavimą pasiteiraukite Transportstyrelsen. Privalomasis transporto priemonės draudimas (trafikförsäkring) ir transporto priemonės mokestis pagal įstatymą tenka pirkėjui; draudikas raštu patvirtina, kad KASKO draudimas (vagnskadeförsäkring) galioja pardavėjo naudai. Prieš veždamas krovinius už atlygį pirkėjas praneša Transportstyrelsen apie transporto priemonę pagal savo licenciją (yrkestrafiktillstånd).',
    invoiceNote:
      'Sąskaitos siunčiamos PDF formatu Švedijos kronomis (kr); PDF sąskaita Švedijoje galioja, kai gavėjas sutinka gauti elektroninę sąskaitą. Mokėjimo nuoroda yra tarptautinė RF nuoroda: sąskaitose nėra OCR numerio ir bankgiro, nes jiems reikia paties pardavėjo sutarties su banku – pirkėjas moka į pardavėjo sąskaitą (IBAN) ir nurodo nuorodą mokėjimo paskirtyje.',
    thresholdsText:
      'Pagal Švedijos įstatymo (1978:599) 7 straipsnį pardavėjas gali reikalauti likučio arba atsiimti sunkvežimį tik tada, kai mokėjimas vėluoja ilgiau nei 14 dienų ir vėluojanti suma didesnė nei {tenth} (viena įmoka) arba didesnė nei {twentieth} (dvi ar daugiau įmokų su skirtingais terminais), arba vėluoja visas likutis. Ribos yra 1/10 ir 1/20 kredito reikalavimo (kreditfordran: kredituojama kainos dalis ir visos palūkanos), o ne kainos. Šiame sandoryje tam reikalingas vėluojančių įmokų skaičius: {needed}. Skaičiavimo bazės Švedijos teisininkas nepatvirtino.',
    thresholdTitle: 'Viršyta pirkimo išsimokėtinai įstatymo riba: {plate}',
    threshold:
      'Vėluojančios įmokos viršija įstatymo (1978:599) 7 straipsnio ribą (sutarties 9.1 punktas): vėluojama ilgiau nei 14 dienų ir daugiau nei 1/10 (dviem ar daugiau įmokų – 1/20) kredito reikalavimo (kreditfordran) arba visas likutis. Dabar galite raštu reikalauti viso likučio arba atsiimti transporto priemonę. Jei pirkėjas sumoka vėluojančią sumą su delspinigiais (dröjsmålsränta) ir jūsų išlaidomis, kol transporto priemonė dar faktiškai negrąžinta, jūs negalite nei jos atsiimti, nei reikalauti mokėti anksčiau laiko (8 straipsnis). Atsiimant privaloma atlikti atsiskaitymą (avräkning). Pasiimti transporto priemonės patys negalite: jei pirkėjas jos savanoriškai neperduoda, kreipkitės į Kronofogden dėl pagalbos (handräckning); ji teikiama tik tada, kai jūsų teisė akivaizdi. Užvedimo blokavimas skolai išieškoti nenaudojamas.',
    checkRegister:
      'Pranešimą Transportstyrelsen apie savininko pasikeitimą pasirašė abi šalys, jame nurodytas pirkimas kreditu su atsiėmimo teisės išlyga ir jos pabaigos data; pirkėjas registruojamas savininku (ägare), pardavėjas matomas kaip kredito davėjas (kreditgivare).',
    checkInsurance:
      'Pirkėjo sudarytas privalomasis transporto priemonės draudimas (trafikförsäkring) galioja nuo perdavimo dienos, o draudikas raštu patvirtino, kad KASKO draudimas (vagnskadeförsäkring) galioja pardavėjo naudai.',
    afterPaid:
      'Nuosavybės teisė perėjo pirkėjui tą dieną, kai paskutinis mokėjimas įskaitytas į pardavėjo sąskaitą. Pirkėjas registre jau yra savininkas: pardavėjas privalo nedelsdamas pranešti Transportstyrelsen, kad atsiėmimo teisės išlyga pasibaigė, ir raštu tai patvirtinti pirkėjui.',
    terminationHint:
      'Pažymėkite sandorio pabaigą, kai atsiėmėte transporto priemonę (pirkėjas ją perdavė savanoriškai arba per Kronofogden) arba kai su pirkėju susitarėte panaikinti pirkimą. Įmokų sąskaitos ir priminimai nebesiunčiami. Žymos atšaukti negalima.',
    reasonRepossessed: 'Pardavėjas atsiėmė transporto priemonę (återtagande)',
    settlement:
      'RAHTIS atsiskaitymo neskaičiuoja ir neatlieka. Atsiskaitymą (avräkning) pagal sutarties 9.5 punktą ir įstatymo (1978:599) 9–10 straipsnius šalys atlieka tarpusavyje; pagalbos procedūroje transporto priemonę įvertina Kronofogden. Pagal platformos tyrimą transporto priemonė vertinama be PVM ir pirkėjas už grąžinimą sąskaitos neišrašo, jei pirkėjas turėjo teisę atskaityti pirkimo PVM, – buhalteris to nepatvirtino, todėl tvarką pasitikrinkite su savo buhalteriu. Pardavėjas praneša Transportstyrelsen apie naują savininką.',
    rateHint:
      'Švedijoje RAHTIS kol kas palūkanų nesiūlo: pirkimo išsimokėtinai palūkanų apmokestinimas PVM neaiškus (Švedijos mokesčių tarnybos šaltiniai skiriasi) ir buhalteris jo nepatvirtino. Palūkanų norma fiksuota – 0.',
  },
  pl: {
    intro:
      'Sprzedaj własny pojazd na raty sprawdzonemu przewoźnikowi albo kup pojazd na raty. RAHTIS przygotowuje umowę według prawa szwedzkiego (avbetalningsköp z zastrzeżeniem prawa odebrania – förbehåll om återtaganderätt, ustawa 1978:599), harmonogram płatności i faktury w imieniu sprzedawcy; kupujący płaci bezpośrednio na rachunek sprzedawcy. Kwoty są w koronach szwedzkich.',
    introSeller:
      'Sprzedaj pojazd na raty sprawdzonemu przewoźnikowi. Dodaj pojazd, który chcesz sprzedać; sprawdzimy jego dane, a po zatwierdzeniu możesz opublikować ogłoszenie. RAHTIS przygotowuje umowę według prawa szwedzkiego (avbetalningsköp z zastrzeżeniem prawa odebrania – förbehåll om återtaganderätt, ustawa 1978:599), harmonogram płatności i faktury w imieniu sprzedawcy; kupujący płaci bezpośrednio na Twój rachunek. Kwoty są w koronach szwedzkich.',
    notAllowed:
      'Sprzęt na raty może sprzedać każda sprawdzona szwedzka firma zarejestrowana w RAHTIS; kupującym jest zawsze sprawdzony szwedzki przewoźnik. Transakcję zawiera główny użytkownik firmy.',
    contract: 'Umowa sprzedaży na raty (PDF, po szwedzku)',
    nextSteps:
      'Przed wydaniem: umowa jest podpisana – kupujący podpisuje własnoręcznie albo co najmniej zaawansowanym podpisem elektronicznym, inaczej umowa nie może być podstawą wniosku do Kronofogden o pomoc (handräckning); pierwsza faktura jest zapłacona; strony podpisały zgłoszenie zmiany właściciela do Transportstyrelsen ze wskazaniem, że pojazd sprzedano na kredyt z zastrzeżeniem prawa odebrania (kreditköp med förbehåll om återtaganderätt), oraz daty końca zastrzeżenia – zgłoszenie musi wpłynąć w ciągu 10 dni od zmiany. W rejestrze właścicielem (ägare) zostaje kupujący; sprzedawca jest widoczny tylko jako kredytodawca (kreditgivare), a ta adnotacja nie przeszkadza kupującemu w dalszej sprzedaży pojazdu. Nie potwierdzono, czy Transportstyrelsen przyjmuje adnotację od sprzedawcy, który nie jest dealerem ani firmą finansową – zapytaj w Transportstyrelsen przed wydaniem. Ubezpieczenie OC (trafikförsäkring) i podatek od pojazdu z mocy ustawy obciążają kupującego; ubezpieczyciel potwierdza na piśmie, że autocasco (vagnskadeförsäkring) działa na rzecz sprzedawcy. Przed zarobkowym przewozem kupujący zgłasza pojazd do Transportstyrelsen w ramach swojej licencji (yrkestrafiktillstånd).',
    invoiceNote:
      'Faktury są wysyłane w formacie PDF w koronach szwedzkich (kr); faktura PDF jest w Szwecji ważna, gdy odbiorca akceptuje faktury elektroniczne. Tytuł płatności to międzynarodowy numer RF: faktury nie mają numeru OCR ani bankgiro, bo wymagają one własnej umowy sprzedawcy z bankiem – kupujący płaci na rachunek sprzedawcy (IBAN) i podaje numer w tytule przelewu.',
    thresholdsText:
      'Zgodnie z § 7 szwedzkiej ustawy (1978:599) sprzedawca może żądać reszty albo odebrać pojazd dopiero wtedy, gdy płatność jest opóźniona o ponad 14 dni, a zaległość przekracza {tenth} (jedna rata) albo przekracza {twentieth} (dwie raty lub więcej o różnych terminach), albo obejmuje całą pozostałą kwotę. Progi to 1/10 i 1/20 wierzytelności kredytowej (kreditfordran: kredytowana część ceny i wszystkie odsetki), a nie ceny. W tej transakcji oznacza to liczbę zaległych rat: {needed}. Podstawy obliczenia nie potwierdził szwedzki prawnik.',
    thresholdTitle: 'Przekroczono próg z ustawy o sprzedaży na raty: {plate}',
    threshold:
      'Zaległe raty przekraczają próg z § 7 ustawy (1978:599) (pkt 9.1 umowy): opóźnienie ponad 14 dni i ponad 1/10 (przy dwóch lub więcej ratach 1/20) wierzytelności kredytowej (kreditfordran) albo cała pozostała kwota. Możesz teraz zażądać na piśmie całej pozostałej kwoty albo odebrać pojazd. Jeżeli kupujący zapłaci zaległość z odsetkami za opóźnienie (dröjsmålsränta) i Twoimi kosztami, zanim pojazd zostanie faktycznie zwrócony, nie możesz ani odebrać pojazdu, ani żądać wcześniejszej zapłaty (§ 8). Przy odebraniu obowiązkowe jest rozliczenie (avräkning). Pojazdu nie wolno zabrać samodzielnie: jeśli kupujący nie wyda go dobrowolnie, złóż do Kronofogden wniosek o pomoc (handräckning); jest ona udzielana tylko wtedy, gdy Twoje prawo jest oczywiste. Blokady rozruchu nie stosuje się do windykacji.',
    checkRegister:
      'Zgłoszenie zmiany właściciela do Transportstyrelsen jest podpisane przez obie strony i wskazuje zakup na kredyt z zastrzeżeniem prawa odebrania oraz datę jego końca; kupujący jest rejestrowany jako właściciel (ägare), sprzedawca jest widoczny jako kredytodawca (kreditgivare).',
    checkInsurance:
      'Ubezpieczenie OC (trafikförsäkring) zawarte przez kupującego obowiązuje od dnia wydania, a ubezpieczyciel potwierdził na piśmie, że autocasco (vagnskadeförsäkring) działa na rzecz sprzedawcy.',
    afterPaid:
      'Własność przeszła na kupującego w dniu zaksięgowania ostatniej płatności na rachunku sprzedawcy. Kupujący jest już zarejestrowanym właścicielem: sprzedawca musi niezwłocznie zgłosić do Transportstyrelsen, że zastrzeżenie prawa odebrania wygasło, i potwierdzić to kupującemu na piśmie.',
    terminationHint:
      'Odnotuj zakończenie, gdy odebrałeś pojazd (kupujący wydał go dobrowolnie albo za pośrednictwem Kronofogden) albo gdy uzgodniłeś z kupującym cofnięcie sprzedaży. Faktury za raty i przypomnienia przestają być wysyłane. Tej operacji nie można cofnąć.',
    reasonRepossessed: 'Sprzedawca odebrał pojazd (återtagande)',
    settlement:
      'RAHTIS nie oblicza ani nie przeprowadza rozliczenia. Rozliczenie (avräkning) według pkt 9.5 umowy i §§ 9–10 ustawy (1978:599) strony przeprowadzają między sobą; w postępowaniu o pomoc pojazd wycenia Kronofogden. Według ustaleń platformy pojazd wycenia się bez VAT, a kupujący nie wystawia faktury za zwrot, jeżeli miał prawo odliczyć VAT od zakupu – nie potwierdził tego księgowy, dlatego sprawdź sposób ujęcia u swojego księgowego. Sprzedawca zgłasza nowego właściciela do Transportstyrelsen.',
    rateHint:
      'W Szwecji RAHTIS na razie nie oferuje odsetek: sposób opodatkowania VAT odsetek przy sprzedaży na raty jest niejasny (źródła szwedzkiego urzędu skarbowego są rozbieżne) i nie został potwierdzony przez księgowego. Stopa jest stała – 0.',
  },
  de: {
    intro:
      'Verkaufen Sie Ihren eigenen Lkw auf Raten an ein geprüftes Transportunternehmen oder kaufen Sie einen Lkw auf Raten. RAHTIS erstellt einen Vertrag nach schwedischem Recht (avbetalningsköp mit Rücknahmevorbehalt – förbehåll om återtaganderätt, Gesetz 1978:599), den Zahlungsplan und die Rechnungen im Namen des Verkäufers; der Käufer zahlt direkt auf das Konto des Verkäufers. Die Beträge lauten auf schwedische Kronen.',
    introSeller:
      'Verkaufen Sie einen Lkw auf Raten an ein geprüftes Transportunternehmen. Fügen Sie das Fahrzeug hinzu, das Sie verkaufen möchten; wir prüfen die Angaben, und nach der Freigabe können Sie ein Angebot veröffentlichen. RAHTIS erstellt einen Vertrag nach schwedischem Recht (avbetalningsköp mit Rücknahmevorbehalt – förbehåll om återtaganderätt, Gesetz 1978:599), den Zahlungsplan und die Rechnungen im Namen des Verkäufers; der Käufer zahlt direkt auf Ihr Konto. Die Beträge lauten auf schwedische Kronen.',
    notAllowed:
      'Fahrzeuge auf Raten verkaufen kann jedes geprüfte schwedische Unternehmen, das bei RAHTIS registriert ist; Käufer ist immer ein geprüftes schwedisches Transportunternehmen. Den Kauf schließt der Hauptnutzer des Unternehmens ab.',
    contract: 'Ratenkaufvertrag (PDF, auf Schwedisch)',
    nextSteps:
      'Vor der Übergabe: Der Vertrag ist unterzeichnet – der Käufer unterschreibt eigenhändig oder mindestens mit fortgeschrittener elektronischer Signatur, sonst kann auf den Vertrag kein Antrag auf Amtshilfe (handräckning) bei Kronofogden gestützt werden; die erste Rechnung ist bezahlt; beide Parteien haben die Anzeige des Eigentümerwechsels an Transportstyrelsen unterzeichnet, mit der Angabe, dass das Fahrzeug als Kreditkauf mit Rücknahmevorbehalt (kreditköp med förbehåll om återtaganderätt) verkauft wurde, und mit dem Enddatum des Vorbehalts – sie muss innerhalb von 10 Tagen nach dem Wechsel eingehen. Im Register wird der Käufer als Eigentümer (ägare) eingetragen; der Verkäufer erscheint nur als Kreditgeber (kreditgivare), und dieser Vermerk hindert den Käufer nicht am Weiterverkauf. Ob Transportstyrelsen den Vermerk von einem Verkäufer annimmt, der kein Fahrzeughändler und kein Finanzierungsunternehmen ist, ist nicht bestätigt – fragen Sie vor der Übergabe bei Transportstyrelsen nach. Kfz-Haftpflichtversicherung (trafikförsäkring) und Kfz-Steuer trägt nach dem Gesetz der Käufer; der Versicherer bestätigt schriftlich, dass die Kaskoversicherung (vagnskadeförsäkring) zugunsten des Verkäufers gilt. Vor dem gewerblichen Güterverkehr meldet der Käufer das Fahrzeug bei Transportstyrelsen unter seiner Lizenz (yrkestrafiktillstånd) an.',
    invoiceNote:
      'Rechnungen werden als PDF in schwedischen Kronen (kr) versandt; eine PDF-Rechnung ist in Schweden gültig, wenn der Empfänger elektronische Rechnungen akzeptiert. Der Verwendungszweck ist eine internationale RF-Referenz: Die Rechnungen tragen keine OCR-Nummer und kein Bankgiro, weil dafür ein eigener Bankvertrag des Verkäufers nötig ist – der Käufer zahlt auf das Konto des Verkäufers (IBAN) und gibt die Referenz als Mitteilung an.',
    thresholdsText:
      'Nach § 7 des schwedischen Gesetzes (1978:599) darf der Verkäufer den Rest erst verlangen oder den Lkw zurücknehmen, wenn eine Zahlung seit mehr als 14 Tagen überfällig ist und mehr als {tenth} (eine Rate) oder mehr als {twentieth} (zwei oder mehr zu verschiedenen Zeitpunkten fällige Raten) im Rückstand sind oder der gesamte Rest. Die Grenzen sind 1/10 und 1/20 der Kreditforderung (kreditfordran: kreditierter Teil des Preises und alle Zinsen), nicht des Preises. Erforderliche Zahl überfälliger Raten bei diesem Kauf: {needed}. Die Berechnungsgrundlage wurde nicht von einem schwedischen Juristen bestätigt.',
    thresholdTitle: 'Schwelle des Ratenkaufgesetzes überschritten: {plate}',
    threshold:
      'Die überfälligen Raten überschreiten die Schwelle des § 7 des Gesetzes (1978:599) (Ziffer 9.1 des Vertrags): mehr als 14 Tage Verzug und mehr als 1/10 (bei zwei oder mehr Raten 1/20) der Kreditforderung (kreditfordran) oder der gesamte Rest. Sie können jetzt schriftlich den gesamten Rest verlangen oder das Fahrzeug zurücknehmen. Zahlt der Käufer den Rückstand mit Verzugszinsen (dröjsmålsränta) und Ihren Kosten, bevor das Fahrzeug tatsächlich zurückgegeben ist, dürfen Sie es weder zurücknehmen noch vorzeitige Zahlung verlangen (§ 8). Bei der Rücknahme ist eine Abrechnung (avräkning) zwingend. Sie dürfen das Fahrzeug nicht selbst an sich nehmen: Gibt der Käufer es nicht freiwillig heraus, beantragen Sie Amtshilfe (handräckning) bei Kronofogden; sie wird nur gewährt, wenn Ihr Recht offensichtlich ist. Eine Wegfahrsperre wird nicht zur Eintreibung von Forderungen eingesetzt.',
    checkRegister:
      'Die Anzeige des Eigentümerwechsels an Transportstyrelsen ist von beiden Parteien unterzeichnet und nennt den Kreditkauf mit Rücknahmevorbehalt und dessen Enddatum; der Käufer wird als Eigentümer (ägare) eingetragen, der Verkäufer erscheint als Kreditgeber (kreditgivare).',
    checkInsurance:
      'Die vom Käufer abgeschlossene Kfz-Haftpflichtversicherung (trafikförsäkring) gilt ab dem Übergabetag, und der Versicherer hat schriftlich bestätigt, dass die Kaskoversicherung (vagnskadeförsäkring) zugunsten des Verkäufers gilt.',
    afterPaid:
      'Das Eigentum ist an dem Tag auf den Käufer übergegangen, an dem die letzte Zahlung auf dem Konto des Verkäufers gebucht wurde. Der Käufer ist bereits als Eigentümer eingetragen: Der Verkäufer muss Transportstyrelsen unverzüglich mitteilen, dass der Rücknahmevorbehalt erloschen ist, und dies dem Käufer schriftlich bestätigen.',
    terminationHint:
      'Erfassen Sie dies, wenn Sie das Fahrzeug zurückgenommen haben (der Käufer hat es freiwillig oder über Kronofogden herausgegeben) oder wenn Sie mit dem Käufer die Rückabwicklung des Kaufs vereinbart haben. Ratenrechnungen und Erinnerungen enden. Der Eintrag kann nicht rückgängig gemacht werden.',
    reasonRepossessed: 'Der Verkäufer hat das Fahrzeug zurückgenommen (återtagande)',
    settlement:
      'RAHTIS berechnet die Abrechnung nicht und führt sie nicht durch. Die Abrechnung (avräkning) nach Ziffer 9.5 des Vertrags und §§ 9–10 des Gesetzes (1978:599) erfolgt zwischen den Parteien; im Amtshilfeverfahren bewertet Kronofogden das Fahrzeug. Nach den Recherchen der Plattform wird das Fahrzeug ohne Umsatzsteuer bewertet und der Käufer stellt für die Rückgabe keine Rechnung aus, wenn er zum Vorsteuerabzug aus dem Kauf berechtigt war – dies wurde nicht von einem Buchhalter bestätigt, klären Sie die Behandlung daher mit Ihrem eigenen. Der Verkäufer meldet den neuen Eigentümer an Transportstyrelsen.',
    rateHint:
      'In Schweden bietet RAHTIS vorerst keine Zinsen an: Die umsatzsteuerliche Behandlung von Zinsen beim Ratenkauf ist unklar (die Quellen der schwedischen Steuerbehörde weichen voneinander ab) und wurde nicht von einem Buchhalter bestätigt. Der Zinssatz ist fest 0.',
  },
  ru: {
    intro:
      'Продайте свою машину в рассрочку проверенному перевозчику или купите машину в рассрочку. RAHTIS готовит договор по шведскому праву (avbetalningsköp с оговоркой о праве возврата — förbehåll om återtaganderätt, закон 1978:599), график платежей и счета от имени продавца; покупатель платит напрямую на счёт продавца. Суммы — в шведских кронах.',
    introSeller:
      'Продайте машину в рассрочку проверенному перевозчику. Добавьте машину, которую хотите продать: мы проверим её данные, и после одобрения вы сможете опубликовать объявление. RAHTIS готовит договор по шведскому праву (avbetalningsköp с оговоркой о праве возврата — förbehåll om återtaganderätt, закон 1978:599), график платежей и счета от имени продавца; покупатель платит напрямую на ваш счёт. Суммы — в шведских кронах.',
    notAllowed:
      'Продать технику в рассрочку может любая проверенная шведская компания, зарегистрированная в RAHTIS; покупатель — всегда проверенный шведский перевозчик. Сделку оформляет главный пользователь компании.',
    contract: 'Договор покупки в рассрочку (PDF, на шведском)',
    nextSteps:
      'До передачи: договор подписан — покупатель подписывает от руки или не менее чем усиленной электронной подписью, иначе по договору нельзя просить помощи Kronofogden (handräckning); первый счёт оплачен; стороны подписали заявление в Transportstyrelsen о смене владельца, где указано, что машина продана в кредит с оговоркой о праве возврата (kreditköp med förbehåll om återtaganderätt), и дата окончания оговорки, — заявление должно поступить в течение 10 дней со смены владельца. В реестре владельцем (ägare) записывается покупатель; продавец виден только как кредитор (kreditgivare), и эта отметка не мешает покупателю перепродать машину. Принимает ли Transportstyrelsen отметку от продавца, который не автодилер и не финансовая компания, не подтверждено — уточните в Transportstyrelsen до передачи. Обязательную страховку (trafikförsäkring) и транспортный налог по закону несёт покупатель; страховщик письменно подтверждает, что каско (vagnskadeförsäkring) действует в пользу продавца. До платных перевозок покупатель заявляет машину в Transportstyrelsen по своей лицензии (yrkestrafiktillstånd).',
    invoiceNote:
      'Счета отправляются в PDF в шведских кронах (kr); счёт в PDF действителен в Швеции, если получатель согласен на электронный счёт. Ссылка платежа — международная RF: номера OCR и bankgiro в счетах нет, для них нужен собственный договор продавца с банком, — покупатель платит на счёт продавца (IBAN) и указывает ссылку в назначении платежа.',
    thresholdsText:
      'По § 7 шведского закона (1978:599) продавец может потребовать остаток или забрать машину, только если платёж просрочен больше 14 дней и просрочено больше {tenth} (один платёж) или больше {twentieth} (два платежа и больше с разными сроками) либо весь остаток. Доли — 1/10 и 1/20 кредитного требования (kreditfordran: часть цены в кредит и все проценты), а не цены. В этой сделке — просроченных платежей: {needed}. Расчёт базы шведский юрист не подтверждал.',
    thresholdTitle: 'Превышен порог закона о рассрочке: {plate}',
    threshold:
      'Просроченные платежи превысили порог § 7 закона (1978:599) (п. 9.1 договора): просрочка больше 14 дней и больше 1/10 (при двух и более платежах — 1/20) кредитного требования (kreditfordran) либо весь остаток. Теперь вы можете письменно потребовать весь остаток или забрать машину. Если покупатель оплатит просроченное с пенями (dröjsmålsränta) и вашими расходами до того, как машина фактически возвращена, вы не вправе ни забирать её, ни требовать досрочной оплаты (§ 8). При возврате обязателен расчёт (avräkning). Забирать машину самому нельзя: если покупатель не отдаёт её добровольно, подайте в Kronofogden заявление о помощи (handräckning); её дают, только когда ваше право очевидно. Блокировка запуска двигателя для взыскания не применяется.',
    checkRegister:
      'Заявление в Transportstyrelsen о смене владельца подписано обеими сторонами, в нём указаны покупка в кредит с оговоркой о праве возврата и дата её окончания; покупатель записывается владельцем (ägare), продавец виден как кредитор (kreditgivare).',
    checkInsurance:
      'Обязательная страховка (trafikförsäkring), оформленная покупателем, действует с даты передачи, и страховщик письменно подтвердил, что каско (vagnskadeförsäkring) действует в пользу продавца.',
    afterPaid:
      'Право собственности перешло к покупателю в день, когда последний платёж зачислен на счёт продавца. Покупатель уже записан владельцем: продавец обязан сразу сообщить в Transportstyrelsen, что оговорка о праве возврата прекратилась, и письменно подтвердить это покупателю.',
    terminationHint:
      'Отметьте прекращение сделки, когда вы забрали машину (покупатель отдал её добровольно или через Kronofogden) или когда вы договорились с покупателем отменить покупку. Счета на платежи и напоминания прекратятся. Отменить отметку нельзя.',
    reasonRepossessed: 'Продавец забрал машину (återtagande)',
    settlement:
      'RAHTIS не считает и не проводит расчёт. Расчёт (avräkning) по п. 9.5 договора и §§ 9–10 закона (1978:599) стороны проводят между собой; при обращении за помощью машину оценивает Kronofogden. По исследованию платформы машина оценивается без НДС и покупатель не выставляет счёт за возврат, если у него было право на вычет НДС с покупки, — бухгалтер этого не подтверждал, поэтому уточните порядок у своего. Продавец сообщает о новом владельце в Transportstyrelsen.',
    rateHint:
      'В Швеции RAHTIS пока не предлагает проценты: как проценты при покупке в рассрочку облагаются НДС, неясно (источники шведской налоговой расходятся), и бухгалтер этого не подтверждал. Ставка всегда 0.',
  },
  ro: {
    intro:
      'Vindeți propriul camion cu plata în rate unui transportator verificat sau cumpărați un camion în rate. RAHTIS întocmește un contract conform dreptului suedez (avbetalningsköp cu rezerva dreptului de reluare – förbehåll om återtaganderätt, legea 1978:599), graficul de plăți și facturile în numele vânzătorului; cumpărătorul plătește direct în contul vânzătorului. Sumele sunt în coroane suedeze.',
    introSeller:
      'Vindeți un camion cu plata în rate unui transportator verificat. Adăugați vehiculul pe care doriți să îl vindeți; îi verificăm datele, iar după aprobare puteți publica un anunț. RAHTIS întocmește un contract conform dreptului suedez (avbetalningsköp cu rezerva dreptului de reluare – förbehåll om återtaganderätt, legea 1978:599), graficul de plăți și facturile în numele vânzătorului; cumpărătorul plătește direct în contul dumneavoastră. Sumele sunt în coroane suedeze.',
    notAllowed:
      'Orice firmă suedeză verificată, înregistrată în RAHTIS, poate vinde echipamente în rate; cumpărătorul este întotdeauna un transportator suedez verificat. Vânzarea o încheie utilizatorul principal al firmei.',
    contract: 'Contract de cumpărare în rate (PDF, în suedeză)',
    nextSteps:
      'Înainte de predare: contractul este semnat – cumpărătorul semnează olograf sau cel puțin cu semnătură electronică avansată, altfel contractul nu poate sta la baza unei cereri de asistență (handräckning) la Kronofogden; prima factură este plătită; părțile au semnat notificarea de schimbare a proprietarului către Transportstyrelsen, cu mențiunea că vehiculul a fost vândut pe credit cu rezerva dreptului de reluare (kreditköp med förbehåll om återtaganderätt) și cu data de sfârșit a rezervei – notificarea trebuie să ajungă în 10 zile de la schimbare. În registru, proprietar (ägare) este înscris cumpărătorul; vânzătorul apare doar ca creditor (kreditgivare), iar această mențiune nu îl împiedică pe cumpărător să revândă vehiculul. Nu este confirmat că Transportstyrelsen acceptă mențiunea de la un vânzător care nu este dealer auto sau societate de finanțare – întrebați la Transportstyrelsen înainte de predare. Asigurarea obligatorie de răspundere civilă auto (trafikförsäkring) și taxa pe vehicul revin prin lege cumpărătorului; asigurătorul confirmă în scris că asigurarea casco (vagnskadeförsäkring) este în favoarea vânzătorului. Înainte de transportul de mărfuri contra cost, cumpărătorul declară vehiculul la Transportstyrelsen pe licența sa (yrkestrafiktillstånd).',
    invoiceNote:
      'Facturile se trimit în format PDF, în coroane suedeze (kr); factura PDF este valabilă în Suedia dacă destinatarul acceptă facturi electronice. Referința de plată este o referință internațională RF: facturile nu au număr OCR și nici bankgiro, deoarece acestea necesită un contract propriu al vânzătorului cu banca – cumpărătorul plătește în contul vânzătorului (IBAN) și trece referința la detaliile plății.',
    thresholdsText:
      'Potrivit articolului 7 din legea suedeză (1978:599), vânzătorul poate cere restul sau poate relua camionul numai după ce o plată este restantă de mai mult de 14 zile și suma restantă depășește {tenth} (o rată) sau depășește {twentieth} (două sau mai multe rate cu scadențe diferite) ori reprezintă întregul rest. Limitele sunt 1/10 și 1/20 din creanța de credit (kreditfordran: partea din preț acordată pe credit și toate dobânzile), nu din preț. În această tranzacție, numărul de rate restante necesar este {needed}. Baza de calcul nu a fost confirmată de un jurist suedez.',
    thresholdTitle: 'Pragul din legea vânzării în rate a fost depășit: {plate}',
    threshold:
      'Ratele restante depășesc pragul de la articolul 7 din lege (1978:599) (punctul 9.1 din contract): întârziere de peste 14 zile și peste 1/10 (1/20 la două sau mai multe rate) din creanța de credit (kreditfordran) ori întregul rest. Puteți acum cere în scris întregul rest sau puteți relua vehiculul. Dacă cumpărătorul plătește suma restantă cu dobânda de întârziere (dröjsmålsränta) și cheltuielile dumneavoastră înainte ca vehiculul să fie efectiv restituit, nu puteți nici să îl reluați, nici să cereți plata anticipată (articolul 8). La reluare este obligatorie decontarea (avräkning). Nu puteți lua singur vehiculul: dacă cumpărătorul nu îl predă de bunăvoie, cereți asistență (handräckning) la Kronofogden; aceasta se acordă numai când dreptul dumneavoastră este evident. Imobilizatorul nu se folosește pentru recuperarea datoriilor.',
    checkRegister:
      'Notificarea de schimbare a proprietarului către Transportstyrelsen este semnată de ambele părți și menționează cumpărarea pe credit cu rezerva dreptului de reluare și data ei de sfârșit; cumpărătorul este înscris ca proprietar (ägare), vânzătorul apare ca creditor (kreditgivare).',
    checkInsurance:
      'Asigurarea obligatorie de răspundere civilă auto (trafikförsäkring) încheiată de cumpărător este valabilă de la data predării, iar asigurătorul a confirmat în scris că asigurarea casco (vagnskadeförsäkring) este în favoarea vânzătorului.',
    afterPaid:
      'Proprietatea a trecut la cumpărător în ziua în care ultima plată a fost înregistrată în contul vânzătorului. Cumpărătorul este deja proprietarul înscris: vânzătorul trebuie să anunțe imediat Transportstyrelsen că rezerva dreptului de reluare a încetat și să confirme acest lucru în scris cumpărătorului.',
    terminationHint:
      'Înregistrați încetarea după ce ați reluat vehiculul (cumpărătorul l-a predat de bunăvoie sau prin Kronofogden) ori după ce ați convenit cu cumpărătorul desființarea vânzării. Facturile pentru rate și notificările se opresc. Înregistrarea nu poate fi anulată.',
    reasonRepossessed: 'Vânzătorul a reluat vehiculul (återtagande)',
    settlement:
      'RAHTIS nu calculează și nu efectuează decontarea. Decontarea (avräkning) potrivit punctului 9.5 din contract și articolelor 9–10 din lege (1978:599) se face între părți; în procedura de asistență, vehiculul este evaluat de Kronofogden. Potrivit cercetării platformei, vehiculul se evaluează fără TVA, iar cumpărătorul nu emite factură pentru restituire dacă a avut drept de deducere a TVA la cumpărare – acest lucru nu a fost confirmat de un contabil, așa că verificați tratamentul cu contabilul dumneavoastră. Vânzătorul anunță noul proprietar la Transportstyrelsen.',
    rateHint:
      'În Suedia, RAHTIS nu oferă deocamdată dobândă: tratamentul de TVA al dobânzii la cumpărarea în rate este neclar (sursele autorității fiscale suedeze diferă) și nu a fost confirmat de un contabil. Rata este fixă, 0.',
  },
  nl: {
    intro:
      'Verkoop je eigen truck op afbetaling aan een geverifieerde vervoerder, of koop er een op afbetaling. RAHTIS stelt een contract op naar Zweeds recht (avbetalningsköp met voorbehoud van het recht van terugname – förbehåll om återtaganderätt, wet 1978:599), het betalingsplan en de facturen op naam van de verkoper; de koper betaalt rechtstreeks op de rekening van de verkoper. Bedragen zijn in Zweedse kronen.',
    introSeller:
      'Verkoop een truck op afbetaling aan een geverifieerde vervoerder. Voeg het voertuig toe dat je wilt verkopen; wij controleren de gegevens, en na goedkeuring kun je een advertentie publiceren. RAHTIS stelt een contract op naar Zweeds recht (avbetalningsköp met voorbehoud van het recht van terugname – förbehåll om återtaganderätt, wet 1978:599), het betalingsplan en de facturen op naam van de verkoper; de koper betaalt rechtstreeks op jouw rekening. Bedragen zijn in Zweedse kronen.',
    notAllowed:
      'Elk geverifieerd Zweeds bedrijf dat in RAHTIS geregistreerd is, kan materieel op afbetaling verkopen; de koper is altijd een geverifieerde Zweedse vervoerder. De verkoop wordt gedaan door de hoofdgebruiker van het bedrijf.',
    contract: 'Contract van koop op afbetaling (pdf, in het Zweeds)',
    nextSteps:
      'Vóór de overdracht: het contract is ondertekend – de koper tekent met de hand of met ten minste een geavanceerde elektronische handtekening, anders kan het contract niet worden gebruikt om Kronofogden om bijstand (handräckning) te vragen; de eerste factuur is betaald; beide partijen hebben de melding van eigendomswijziging aan Transportstyrelsen ondertekend, met de vermelding dat het voertuig wordt verkocht als koop op krediet met voorbehoud van het recht van terugname (kreditköp med förbehåll om återtaganderätt) en de einddatum van het voorbehoud – de melding moet binnen 10 dagen na de wijziging binnen zijn. In het register wordt de koper eigenaar (ägare); de verkoper staat alleen vermeld als kredietgever (kreditgivare), en die vermelding belet de koper niet het voertuig door te verkopen. Of Transportstyrelsen de vermelding accepteert van een verkoper die geen voertuighandelaar of financieringsmaatschappij is, is niet bevestigd – vraag het Transportstyrelsen vóór de overdracht. De WA-verzekering (trafikförsäkring) en de motorrijtuigenbelasting zijn wettelijk voor de koper; de verzekeraar bevestigt schriftelijk dat de cascodekking (vagnskadeförsäkring) ten gunste van de verkoper is. Voordat de koper het voertuig in beroepsvervoer gebruikt, meldt hij het bij Transportstyrelsen onder zijn vergunning (yrkestrafiktillstånd).',
    invoiceNote:
      'Facturen worden als pdf in Zweedse kronen (kr) verstuurd; een pdf-factuur is in Zweden geldig als de ontvanger elektronische facturen accepteert. Het betalingskenmerk is een internationaal RF-kenmerk: de facturen hebben geen OCR-nummer en geen bankgiro, omdat die een eigen bankovereenkomst van de verkoper vereisen – de koper betaalt op de rekening (IBAN) van de verkoper en vermeldt het kenmerk als omschrijving.',
    thresholdsText:
      'Volgens artikel 7 van de Zweedse wet (1978:599) mag de verkoper het restant opeisen of de truck terugnemen pas als een betaling meer dan 14 dagen achterstallig is en meer dan {tenth} (één termijn) of meer dan {twentieth} (twee of meer termijnen met verschillende vervaldata) achterstallig is, of het hele restant. De grenzen zijn 1/10 en 1/20 van de kredietvordering (kreditfordran: het gekrediteerde deel van de prijs plus alle rente), niet van de prijs. In deze deal: benodigde achterstallige termijnen – {needed}. De rekengrondslag is niet bevestigd door een Zweedse advocaat.',
    thresholdTitle: 'Drempel van de afbetalingswet overschreden: {plate}',
    threshold:
      'De achterstallige termijnen overschrijden de drempel van artikel 7 van de wet (1978:599) (punt 9.1 van het contract): meer dan 14 dagen te laat en meer dan 1/10 (1/20 bij twee of meer termijnen) van de kredietvordering (kreditfordran), of het hele restant. Je mag nu schriftelijk het hele restant opeisen of het voertuig terugnemen. Betaalt de koper het achterstallige bedrag met vertragingsrente (dröjsmålsränta) en jouw kosten voordat het voertuig daadwerkelijk is teruggegeven, dan mag je het niet terugnemen en ook geen vervroegde betaling eisen (artikel 8). Bij terugname is een afrekening (avräkning) verplicht. Je mag het voertuig niet zelf nemen: geeft de koper het niet vrijwillig af, vraag dan Kronofogden om bijstand (handräckning); die wordt alleen verleend als je recht evident is. De startonderbreker wordt niet gebruikt om schulden te innen.',
    checkRegister:
      'De melding van eigendomswijziging aan Transportstyrelsen is door beide partijen ondertekend en vermeldt de koop op krediet met voorbehoud van het recht van terugname en de einddatum daarvan; de koper is ingeschreven als eigenaar (ägare), de verkoper staat vermeld als kredietgever (kreditgivare).',
    checkInsurance:
      'De WA-verzekering (trafikförsäkring) die de koper heeft afgesloten, loopt vanaf de overdrachtsdatum, en de verzekeraar heeft schriftelijk bevestigd dat de cascodekking (vagnskadeförsäkring) ten gunste van de verkoper is.',
    afterPaid:
      'Het eigendom is overgegaan op de koper op de dag dat de laatste betaling op de rekening van de verkoper werd geboekt. De koper is al de ingeschreven eigenaar: de verkoper moet Transportstyrelsen onmiddellijk melden dat het voorbehoud van het recht van terugname is beëindigd, en dat schriftelijk aan de koper bevestigen.',
    terminationHint:
      'Registreer dit wanneer je het voertuig hebt teruggenomen (de koper heeft het vrijwillig of via Kronofogden afgegeven), of wanneer jij en de koper hebben afgesproken de verkoop ongedaan te maken. Termijnfacturen en herinneringen stoppen. Dit kan niet ongedaan worden gemaakt.',
    reasonRepossessed: 'De verkoper heeft het voertuig teruggenomen (återtagande)',
    settlement:
      'RAHTIS berekent en verzorgt de afrekening niet. De afrekening (avräkning) volgens punt 9.5 van het contract en de artikelen 9–10 van de wet (1978:599) gebeurt tussen de partijen; in een bijstandsprocedure taxeert Kronofogden het voertuig. Volgens het onderzoek van het platform wordt het voertuig exclusief btw gewaardeerd en maakt de koper geen factuur voor de teruggave als de koper de btw op de aankoop mocht aftrekken – dit is niet bevestigd door een boekhouder, dus controleer de behandeling met je eigen boekhouder. De verkoper meldt de nieuwe eigenaar bij Transportstyrelsen.',
    rateHint:
      'In Zweden biedt RAHTIS voorlopig geen rente aan: de btw-behandeling van rente bij koop op afbetaling is onduidelijk (de bronnen van de Zweedse belastingdienst verschillen) en is niet bevestigd door een boekhouder. De rente staat vast op 0.',
  },
  fr: {
    intro:
      'Vendez votre propre camion à tempérament à un transporteur vérifié, ou achetez-en un à tempérament. RAHTIS établit un contrat de droit suédois (avbetalningsköp avec réserve du droit de reprise – förbehåll om återtaganderätt, loi 1978:599), le plan de paiement et les factures au nom du vendeur ; l’acheteur paie directement sur le compte du vendeur. Les montants sont en couronnes suédoises.',
    introSeller:
      'Vendez un camion à tempérament à un transporteur vérifié. Ajoutez le véhicule à vendre ; nous vérifions ses données et, une fois approuvé, vous pouvez publier une annonce. RAHTIS établit un contrat de droit suédois (avbetalningsköp avec réserve du droit de reprise – förbehåll om återtaganderätt, loi 1978:599), le plan de paiement et les factures au nom du vendeur ; l’acheteur paie directement sur votre compte. Les montants sont en couronnes suédoises.',
    notAllowed:
      'Toute entreprise suédoise vérifiée inscrite sur RAHTIS peut vendre du matériel à tempérament ; l’acheteur est toujours un transporteur suédois vérifié. La vente est réalisée par l’utilisateur principal de l’entreprise.',
    contract: 'Contrat d’achat à tempérament (PDF, en suédois)',
    nextSteps:
      'Avant la remise : le contrat est signé – l’acheteur signe à la main ou avec au moins une signature électronique avancée, sinon le contrat ne peut pas servir à demander l’assistance de Kronofogden (handräckning) ; la première facture est payée ; les deux parties ont signé la déclaration de changement de propriétaire à Transportstyrelsen, indiquant que le véhicule est vendu à crédit avec réserve du droit de reprise (kreditköp med förbehåll om återtaganderätt) et la date de fin de la réserve – elle doit parvenir dans les 10 jours suivant le changement. Au registre, l’acheteur devient propriétaire (ägare) ; le vendeur n’apparaît que comme prêteur (kreditgivare), et cette mention n’empêche pas l’acheteur de revendre le véhicule. Que Transportstyrelsen accepte la mention d’un vendeur qui n’est ni concessionnaire ni société de financement n’est pas confirmé – renseignez-vous auprès de Transportstyrelsen avant la remise. L’assurance responsabilité civile (trafikförsäkring) et la taxe sur les véhicules incombent légalement à l’acheteur ; l’assureur confirme par écrit que la garantie dommages (vagnskadeförsäkring) est au profit du vendeur. Avant d’utiliser le véhicule en transport professionnel, l’acheteur le déclare à Transportstyrelsen sous sa licence (yrkestrafiktillstånd).',
    invoiceNote:
      'Les factures sont envoyées en PDF en couronnes suédoises (kr) ; une facture PDF est valable en Suède si le destinataire accepte les factures électroniques. La référence de paiement est une référence internationale RF : les factures ne portent ni numéro OCR ni bankgiro, car ceux-ci nécessitent un contrat bancaire propre au vendeur – l’acheteur paie sur le compte (IBAN) du vendeur en indiquant la référence en communication.',
    thresholdsText:
      'Selon l’article 7 de la loi suédoise (1978:599), le vendeur ne peut exiger le solde ou reprendre le camion que lorsqu’un paiement a plus de 14 jours de retard et que plus de {tenth} (une échéance) ou plus de {twentieth} (deux échéances ou plus à des dates différentes) sont impayés, ou la totalité du solde. Les limites sont de 1/10 et 1/20 de la créance de crédit (kreditfordran : la partie du prix financée à crédit plus tous les intérêts), et non du prix. Dans cette opération : échéances impayées nécessaires – {needed}. La base de calcul n’a pas été confirmée par un avocat suédois.',
    thresholdTitle: 'Seuil de la loi sur l’achat à tempérament dépassé : {plate}',
    threshold:
      'Les échéances impayées dépassent le seuil de l’article 7 de la loi (1978:599) (point 9.1 du contrat) : plus de 14 jours de retard et plus de 1/10 (1/20 avec deux échéances ou plus) de la créance de crédit (kreditfordran), ou la totalité du solde. Vous pouvez maintenant exiger par écrit la totalité du solde ou reprendre le véhicule. Si l’acheteur paie le montant impayé avec les intérêts de retard (dröjsmålsränta) et vos frais avant que le véhicule ne soit effectivement restitué, vous ne pouvez ni le reprendre ni exiger un paiement anticipé (article 8). Un décompte (avräkning) est obligatoire en cas de reprise. Vous ne pouvez pas reprendre le véhicule vous-même : si l’acheteur ne le remet pas volontairement, demandez l’assistance de Kronofogden (handräckning) ; elle n’est accordée que si votre droit est évident. L’antidémarrage n’est pas utilisé pour le recouvrement.',
    checkRegister:
      'La déclaration de changement de propriétaire à Transportstyrelsen est signée par les deux parties et indique l’achat à crédit avec réserve du droit de reprise et sa date de fin ; l’acheteur est inscrit comme propriétaire (ägare), le vendeur apparaît comme prêteur (kreditgivare).',
    checkInsurance:
      'L’assurance responsabilité civile (trafikförsäkring) souscrite par l’acheteur est en vigueur dès la date de remise, et l’assureur a confirmé par écrit que la garantie dommages (vagnskadeförsäkring) est au profit du vendeur.',
    afterPaid:
      'La propriété est passée à l’acheteur le jour où le dernier paiement a été comptabilisé sur le compte du vendeur. L’acheteur est déjà le propriétaire inscrit : le vendeur doit immédiatement informer Transportstyrelsen que la réserve du droit de reprise a pris fin, et le confirmer par écrit à l’acheteur.',
    terminationHint:
      'Enregistrez-le lorsque vous avez repris le véhicule (l’acheteur l’a remis volontairement ou via Kronofogden), ou lorsque vous et l’acheteur avez convenu d’annuler la vente. Les factures d’échéances et les rappels s’arrêtent. Cette action est irréversible.',
    reasonRepossessed: 'Le vendeur a repris le véhicule (återtagande)',
    settlement:
      'RAHTIS ne calcule pas et n’effectue pas le décompte. Le décompte (avräkning) prévu au point 9.5 du contrat et aux articles 9–10 de la loi (1978:599) se fait entre les parties ; dans la procédure d’assistance, Kronofogden évalue le véhicule. Selon les recherches de la plateforme, le véhicule est évalué hors TVA et l’acheteur n’émet pas de facture pour la restitution s’il avait le droit de déduire la TVA sur l’achat – cela n’a pas été confirmé par un comptable, vérifiez donc le traitement avec le vôtre. Le vendeur déclare le nouveau propriétaire à Transportstyrelsen.',
    rateHint:
      'En Suède, RAHTIS ne propose pas d’intérêts pour l’instant : le traitement TVA des intérêts d’un achat à tempérament n’est pas clair (les sources de l’administration fiscale suédoise divergent) et n’a pas été confirmé par un comptable. Le taux est fixé à 0.',
  },
  cs: {
    intro:
      'Prodejte vlastní vozidlo na splátky ověřenému dopravci, nebo si vozidlo na splátky kupte. RAHTIS připraví smlouvu podle švédského práva (koupě na splátky s výhradou práva vzít věc zpět – förbehåll om återtaganderätt, zákon 1978:599), splátkový kalendář a faktury jménem prodávajícího; kupující platí přímo na účet prodávajícího. Částky jsou ve švédských korunách.',
    introSeller:
      'Prodejte vozidlo na splátky ověřenému dopravci. Přidejte vozidlo, které chcete prodat; zkontrolujeme jeho údaje a po schválení můžete zveřejnit inzerát. RAHTIS připraví smlouvu podle švédského práva (koupě na splátky s výhradou práva vzít věc zpět – förbehåll om återtaganderätt, zákon 1978:599), splátkový kalendář a faktury jménem prodávajícího; kupující platí přímo na váš účet. Částky jsou ve švédských korunách.',
    notAllowed:
      'Vozidla na splátky může prodávat každá ověřená švédská firma registrovaná v RAHTIS; kupujícím je vždy ověřený švédský dopravce. Prodej provádí hlavní uživatel firmy.',
    contract: 'Smlouva o koupi na splátky (PDF, ve švédštině)',
    nextSteps:
      'Před předáním: smlouva je podepsána – kupující podepisuje vlastnoručně nebo alespoň zaručeným elektronickým podpisem, jinak smlouvu nelze použít k žádosti o součinnost úřadu Kronofogden (handräckning); první faktura je zaplacena; obě strany podepsaly oznámení o změně vlastníka pro Transportstyrelsen s uvedením, že vozidlo je prodáno na úvěr s výhradou práva vzít věc zpět (kreditköp med förbehåll om återtaganderätt), a s datem skončení výhrady – oznámení musí dojít do 10 dnů od změny. V registru se vlastníkem (ägare) stává kupující; prodávající je uveden pouze jako poskytovatel úvěru (kreditgivare) a tento záznam kupujícímu nebrání vozidlo dále prodat. Zda Transportstyrelsen záznam přijme od prodávajícího, který není prodejcem vozidel ani finanční společností, není potvrzeno – před předáním se na to Transportstyrelsen zeptejte. Povinné ručení (trafikförsäkring) a silniční daň ze zákona nese kupující; pojistitel písemně potvrdí, že havarijní pojištění (vagnskadeförsäkring) je sjednáno ve prospěch prodávajícího. Před použitím vozidla v obchodní dopravě ho kupující nahlásí Transportstyrelsen v rámci své licence (yrkestrafiktillstånd).',
    invoiceNote:
      'Faktury se zasílají ve formátu PDF ve švédských korunách (kr); faktura v PDF je ve Švédsku platná, pokud příjemce elektronické faktury přijímá. Platební reference je mezinárodní reference RF: faktury neobsahují číslo OCR ani bankgiro, protože ty vyžadují vlastní smlouvu prodávajícího s bankou – kupující platí na účet prodávajícího (IBAN) a referenci uvede jako zprávu pro příjemce.',
    thresholdsText:
      'Podle § 7 švédského zákona (1978:599) může prodávající požadovat zbytek kupní ceny nebo si vozidlo vzít zpět, jen pokud je platba v prodlení déle než 14 dnů a v prodlení je více než {tenth} (jedna splátka) nebo více než {twentieth} (dvě a více splátek splatných v různých dnech), nebo celý zbytek. Limity činí 1/10 a 1/20 úvěrové pohledávky (kreditfordran: úvěrovaná část ceny včetně všech úroků), nikoli kupní ceny. V tomto obchodě je potřebný počet splátek v prodlení: {needed}. Základ výpočtu nebyl potvrzen švédským advokátem.',
    thresholdTitle: 'Překročen limit zákona o koupi na splátky: {plate}',
    threshold:
      'Splátky v prodlení překračují limit podle § 7 zákona (1978:599) (čl. 9.1 smlouvy): prodlení delší než 14 dnů a více než 1/10 (při dvou a více splátkách 1/20) úvěrové pohledávky (kreditfordran), nebo celý zbytek. Nyní můžete písemně požadovat celý zbytek kupní ceny, nebo si vozidlo vzít zpět. Zaplatí-li kupující dlužnou částku s úrokem z prodlení (dröjsmålsränta) a vašimi náklady dříve, než je vozidlo skutečně vráceno, nesmíte si ho vzít zpět ani požadovat předčasné zaplacení (§ 8). Při vzetí zpět je vypořádání (avräkning) povinné. Vozidlo si nesmíte vzít sami: pokud ho kupující dobrovolně nevydá, požádejte úřad Kronofogden o součinnost (handräckning); ta se poskytuje, jen je-li vaše právo zjevné. Imobilizér se k vymáhání plateb nepoužívá.',
    checkRegister:
      'Oznámení o změně vlastníka pro Transportstyrelsen je podepsáno oběma stranami a uvádí koupi na úvěr s výhradou práva vzít věc zpět a datum jejího skončení; kupující je zapsán jako vlastník (ägare), prodávající jako poskytovatel úvěru (kreditgivare).',
    checkInsurance:
      'Povinné ručení (trafikförsäkring) sjednané kupujícím platí ode dne předání a pojistitel písemně potvrdil, že havarijní pojištění (vagnskadeförsäkring) je sjednáno ve prospěch prodávajícího.',
    afterPaid:
      'Vlastnické právo přešlo na kupujícího dnem, kdy byla poslední platba připsána na účet prodávajícího. Kupující je již zapsaným vlastníkem: prodávající musí neprodleně oznámit Transportstyrelsen, že výhrada práva vzít věc zpět zanikla, a písemně to kupujícímu potvrdit.',
    terminationHint:
      'Zaznamenejte ukončení, pokud jste si vozidlo vzali zpět (kupující ho vydal dobrovolně nebo prostřednictvím úřadu Kronofogden), nebo pokud jste se s kupujícím dohodli na zrušení prodeje. Faktury za splátky a upomínky se zastaví. Tento krok nelze vrátit.',
    reasonRepossessed: 'Prodávající si vozidlo vzal zpět (återtagande)',
    settlement:
      'RAHTIS vypořádání nepočítá ani neprovádí. Vypořádání (avräkning) podle čl. 9.5 smlouvy a § 9–10 zákona (1978:599) probíhá mezi stranami; v řízení o součinnosti oceňuje vozidlo úřad Kronofogden. Podle průzkumu platformy se vozidlo oceňuje bez DPH a kupující za vrácení nevystavuje fakturu, pokud měl nárok na odpočet DPH z koupě – to nebylo potvrzeno účetním, proto si postup ověřte u svého účetního. Nového vlastníka nahlásí Transportstyrelsen prodávající.',
    rateHint:
      'Ve Švédsku RAHTIS zatím úrok nenabízí: režim DPH u úroku z koupě na splátky je nejasný (zdroje švédské daňové správy se liší) a nebylo potvrzeno účetním. Úroková sazba je pevně 0.',
  },
  es: {
    intro:
      'Venda su propio vehículo a plazos a un transportista verificado o compre uno a plazos. RAHTIS prepara un contrato conforme a la ley sueca (avbetalningsköp con reserva del derecho de recuperación – förbehåll om återtaganderätt, Ley 1978:599), el plan de pagos y las facturas en nombre del vendedor; el comprador paga directamente en la cuenta del vendedor. Los importes están en coronas suecas.',
    introSeller:
      'Venda un vehículo a plazos a un transportista verificado. Añada el vehículo que desea vender; comprobamos sus datos y, una vez aprobado, puede publicar un anuncio. RAHTIS prepara un contrato conforme a la ley sueca (avbetalningsköp con reserva del derecho de recuperación – förbehåll om återtaganderätt, Ley 1978:599), el plan de pagos y las facturas en nombre del vendedor; el comprador paga directamente en su cuenta. Los importes están en coronas suecas.',
    notAllowed:
      'Cualquier empresa sueca verificada y registrada en RAHTIS puede vender vehículos a plazos; el comprador es siempre un transportista sueco verificado. La venta la realiza el usuario principal de la empresa.',
    contract: 'Contrato de compraventa a plazos (PDF, en sueco)',
    nextSteps:
      'Antes de la entrega: el contrato está firmado; el comprador firma a mano o al menos con firma electrónica avanzada, de lo contrario el contrato no sirve para pedir asistencia a Kronofogden (handräckning); la primera factura está pagada; ambas partes han firmado la notificación de cambio de propietario a Transportstyrelsen, indicando que el vehículo se vende a crédito con reserva del derecho de recuperación (kreditköp med förbehåll om återtaganderätt) y la fecha de fin de la reserva; debe llegar en un plazo de 10 días desde el cambio. En el registro el comprador pasa a ser propietario (ägare); el vendedor figura solo como acreedor (kreditgivare), y esta anotación no impide al comprador revender el vehículo. No está confirmado si Transportstyrelsen acepta la anotación de un vendedor que no sea concesionario ni entidad financiera: consúltelo con Transportstyrelsen antes de la entrega. El seguro obligatorio (trafikförsäkring) y el impuesto de circulación corresponden por ley al comprador; la aseguradora confirma por escrito que la cobertura de daños propios (vagnskadeförsäkring) es a favor del vendedor. Antes de usar el vehículo en el transporte comercial, el comprador lo declara ante Transportstyrelsen con su autorización (yrkestrafiktillstånd).',
    invoiceNote:
      'Las facturas se envían en PDF en coronas suecas (kr); una factura en PDF es válida en Suecia si el destinatario acepta facturas electrónicas. La referencia de pago es una referencia internacional RF: las facturas no llevan número OCR ni bankgiro, porque requieren un acuerdo bancario propio del vendedor; el comprador paga en la cuenta del vendedor (IBAN) e indica la referencia como concepto.',
    thresholdsText:
      'Según el artículo 7 de la ley sueca (1978:599), el vendedor solo puede exigir el importe pendiente o recuperar el vehículo cuando un pago lleva más de 14 días vencido y está vencido más de {tenth} (un plazo) o más de {twentieth} (dos o más plazos con vencimientos distintos), o la totalidad del importe pendiente. Los límites son 1/10 y 1/20 del crédito (kreditfordran: la parte financiada del precio más todos los intereses), no del precio. En esta operación, los plazos vencidos necesarios son: {needed}. La base del cálculo no ha sido confirmada por un abogado sueco.',
    thresholdTitle: 'Superado el límite de la ley de compraventa a plazos: {plate}',
    threshold:
      'Los plazos vencidos superan el límite del artículo 7 de la ley (1978:599) (cláusula 9.1 del contrato): más de 14 días de retraso y más de 1/10 (1/20 con dos o más plazos) del crédito (kreditfordran), o la totalidad del importe pendiente. Ahora puede exigir por escrito la totalidad del importe pendiente o recuperar el vehículo. Si el comprador paga el importe vencido con intereses de demora (dröjsmålsränta) y sus gastos antes de que el vehículo se haya devuelto efectivamente, no puede recuperarlo ni exigir el pago anticipado (artículo 8). Al recuperarlo, la liquidación (avräkning) es obligatoria. No puede recuperar el vehículo por su cuenta: si el comprador no lo entrega voluntariamente, solicite asistencia a Kronofogden (handräckning); solo se concede cuando su derecho es evidente. El inmovilizador no puede utilizarse para cobrar deudas.',
    checkRegister:
      'La notificación de cambio de propietario a Transportstyrelsen está firmada por ambas partes e indica la compraventa a crédito con reserva del derecho de recuperación y su fecha de fin; el comprador figura como propietario (ägare) y el vendedor como acreedor (kreditgivare).',
    checkInsurance:
      'El seguro obligatorio (trafikförsäkring) contratado por el comprador está vigente desde la fecha de entrega y la aseguradora ha confirmado por escrito que la cobertura de daños propios (vagnskadeförsäkring) es a favor del vendedor.',
    afterPaid:
      'La propiedad pasó al comprador el día en que el último pago se abonó en la cuenta del vendedor. El comprador ya es el propietario registrado: el vendedor debe notificar de inmediato a Transportstyrelsen que la reserva del derecho de recuperación ha terminado y confirmarlo por escrito al comprador.',
    terminationHint:
      'Regístrela si ha recuperado el vehículo (el comprador lo entregó voluntariamente o a través de Kronofogden) o si usted y el comprador han acordado poner fin a la venta. Las facturas de los plazos y los recordatorios se detienen. Esta acción no se puede deshacer.',
    reasonRepossessed: 'El vendedor ha recuperado el vehículo (återtagande)',
    settlement:
      'RAHTIS no calcula ni realiza la liquidación. La liquidación (avräkning) según la cláusula 9.5 del contrato y los artículos 9 y 10 de la ley (1978:599) se realiza entre las partes; en el procedimiento de asistencia, Kronofogden tasa el vehículo. Según las comprobaciones de la plataforma, el vehículo se tasa sin IVA y el comprador no emite factura por la devolución si tenía derecho a deducir el IVA de la compra; esto no ha sido confirmado por un asesor contable, así que consulte el tratamiento con el suyo. El vendedor comunica el nuevo propietario a Transportstyrelsen.',
    rateHint:
      'En Suecia, RAHTIS no ofrece intereses por ahora: el tratamiento del IVA de los intereses en una compraventa a plazos no está claro (las fuentes de la Agencia Tributaria sueca difieren) y no ha sido confirmado por un asesor contable. El tipo está fijado en 0.',
  },
  it: {
    intro:
      'Vendi il tuo veicolo a rate a un vettore verificato o acquistane uno a rate. RAHTIS prepara un contratto secondo la legge svedese (avbetalningsköp con riserva del diritto di ripresa – förbehåll om återtaganderätt, legge 1978:599), il piano di pagamento e le fatture a nome del venditore; l’acquirente paga direttamente sul conto del venditore. Gli importi sono in corone svedesi.',
    introSeller:
      'Vendi un veicolo a rate a un vettore verificato. Aggiungi il veicolo che vuoi vendere; ne verifichiamo i dati e, una volta approvato, puoi pubblicare un annuncio. RAHTIS prepara un contratto secondo la legge svedese (avbetalningsköp con riserva del diritto di ripresa – förbehåll om återtaganderätt, legge 1978:599), il piano di pagamento e le fatture a nome del venditore; l’acquirente paga direttamente sul tuo conto. Gli importi sono in corone svedesi.',
    notAllowed:
      'Ogni azienda svedese verificata e registrata su RAHTIS può vendere veicoli a rate; l’acquirente è sempre un vettore svedese verificato. La vendita è effettuata dall’utente principale dell’azienda.',
    contract: 'Contratto di acquisto a rate (PDF, in svedese)',
    nextSteps:
      'Prima della consegna: il contratto è firmato – l’acquirente firma a mano o almeno con firma elettronica avanzata, altrimenti il contratto non può essere usato per chiedere l’assistenza del Kronofogden (handräckning); la prima fattura è pagata; entrambe le parti hanno firmato la comunicazione di cambio di proprietario a Transportstyrelsen, indicando che il veicolo è venduto a credito con riserva del diritto di ripresa (kreditköp med förbehåll om återtaganderätt) e la data di fine della riserva – deve pervenire entro 10 giorni dalla modifica. Nel registro l’acquirente diventa proprietario (ägare); il venditore figura solo come creditore (kreditgivare), e questa annotazione non impedisce all’acquirente di rivendere il veicolo. Non è confermato se Transportstyrelsen accetti l’annotazione da un venditore che non sia un concessionario o una società finanziaria: chiedi a Transportstyrelsen prima della consegna. L’RC auto (trafikförsäkring) e la tassa di circolazione spettano per legge all’acquirente; l’assicuratore conferma per iscritto che la copertura danni al veicolo (vagnskadeförsäkring) è a favore del venditore. Prima di usare il veicolo nel trasporto commerciale, l’acquirente lo dichiara a Transportstyrelsen nell’ambito della propria autorizzazione (yrkestrafiktillstånd).',
    invoiceNote:
      'Le fatture sono inviate in PDF in corone svedesi (kr); una fattura PDF è valida in Svezia se il destinatario accetta fatture elettroniche. Il riferimento di pagamento è un riferimento internazionale RF: le fatture non riportano numero OCR né bankgiro, perché richiedono un accordo bancario proprio del venditore; l’acquirente paga sul conto del venditore (IBAN) e indica il riferimento come causale.',
    thresholdsText:
      'Secondo l’articolo 7 della legge svedese (1978:599) il venditore può esigere il residuo o riprendere il veicolo solo quando un pagamento è scaduto da più di 14 giorni ed è scaduto più di {tenth} (una rata) o più di {twentieth} (due o più rate con scadenze diverse), oppure l’intero residuo. I limiti sono 1/10 e 1/20 del credito (kreditfordran: la parte finanziata del prezzo più tutti gli interessi), non del prezzo. In questo contratto le rate scadute necessarie sono: {needed}. La base del calcolo non è stata confermata da un avvocato svedese.',
    thresholdTitle: 'Superata la soglia della legge sull’acquisto a rate: {plate}',
    threshold:
      'Le rate scadute superano la soglia dell’articolo 7 della legge (1978:599) (punto 9.1 del contratto): più di 14 giorni di ritardo e più di 1/10 (1/20 con due o più rate) del credito (kreditfordran), oppure l’intero residuo. Ora puoi esigere per iscritto l’intero residuo o riprendere il veicolo. Se l’acquirente paga l’importo scaduto con gli interessi di mora (dröjsmålsränta) e le tue spese prima che il veicolo sia stato effettivamente restituito, non puoi né riprenderlo né esigere il pagamento anticipato (articolo 8). Alla ripresa la liquidazione (avräkning) è obbligatoria. Non puoi riprendere il veicolo di tua iniziativa: se l’acquirente non lo consegna volontariamente, chiedi l’assistenza del Kronofogden (handräckning); viene concessa solo quando il tuo diritto è evidente. L’immobilizzatore non può essere usato per il recupero del credito.',
    checkRegister:
      'La comunicazione di cambio di proprietario a Transportstyrelsen è firmata da entrambe le parti e indica l’acquisto a credito con riserva del diritto di ripresa e la sua data di fine; l’acquirente è registrato come proprietario (ägare), il venditore figura come creditore (kreditgivare).',
    checkInsurance:
      'L’RC auto (trafikförsäkring) stipulata dall’acquirente è in vigore dalla data di consegna e l’assicuratore ha confermato per iscritto che la copertura danni al veicolo (vagnskadeförsäkring) è a favore del venditore.',
    afterPaid:
      'La proprietà è passata all’acquirente il giorno in cui l’ultimo pagamento è stato accreditato sul conto del venditore. L’acquirente è già il proprietario registrato: il venditore deve comunicare immediatamente a Transportstyrelsen che la riserva del diritto di ripresa è cessata e confermarlo per iscritto all’acquirente.',
    terminationHint:
      'Registrala quando hai ripreso il veicolo (l’acquirente lo ha consegnato volontariamente o tramite il Kronofogden) oppure quando tu e l’acquirente avete concordato di porre fine alla vendita. Le fatture delle rate e i solleciti si interrompono. L’operazione non può essere annullata.',
    reasonRepossessed: 'Il venditore ha ripreso il veicolo (återtagande)',
    settlement:
      'RAHTIS non calcola né esegue la liquidazione. La liquidazione (avräkning) di cui al punto 9.5 del contratto e agli articoli 9–10 della legge (1978:599) avviene tra le parti; nel procedimento di assistenza il Kronofogden stima il veicolo. Secondo le ricerche della piattaforma il veicolo è stimato al netto dell’IVA e l’acquirente non emette fattura per la restituzione se aveva diritto a detrarre l’IVA sull’acquisto; ciò non è stato confermato da un commercialista, quindi verifica il trattamento con il tuo. Il venditore comunica il nuovo proprietario a Transportstyrelsen.',
    rateHint:
      'In Svezia RAHTIS per ora non offre interessi: il trattamento IVA degli interessi in un acquisto a rate non è chiaro (le fonti dell’Agenzia delle entrate svedese divergono) e non è stato confermato da un commercialista. Il tasso è fissato a 0.',
  },
  pt: {
    intro:
      'Venda o seu próprio veículo a prestações a um transportador verificado ou compre um veículo a prestações. A RAHTIS prepara um contrato nos termos da lei sueca (avbetalningsköp com reserva do direito de recuperação – förbehåll om återtaganderätt, Lei 1978:599), o plano de pagamentos e as faturas em nome do vendedor; o comprador paga diretamente na conta do vendedor. Os montantes são em coroas suecas.',
    introSeller:
      'Venda um veículo a prestações a um transportador verificado. Adicione o veículo que pretende vender; verificamos os seus dados e, depois de aprovado, pode publicar um anúncio. A RAHTIS prepara um contrato nos termos da lei sueca (avbetalningsköp com reserva do direito de recuperação – förbehåll om återtaganderätt, Lei 1978:599), o plano de pagamentos e as faturas em nome do vendedor; o comprador paga diretamente na sua conta. Os montantes são em coroas suecas.',
    notAllowed:
      'Qualquer empresa sueca verificada e registada na RAHTIS pode vender veículos a prestações; o comprador é sempre um transportador sueco verificado. A venda é feita pelo utilizador principal da empresa.',
    contract: 'Contrato de compra a prestações (PDF, em sueco)',
    nextSteps:
      'Antes da entrega: o contrato está assinado – o comprador assina à mão ou pelo menos com assinatura eletrónica avançada, caso contrário o contrato não pode ser usado para pedir assistência ao Kronofogden (handräckning); a primeira fatura está paga; ambas as partes assinaram a comunicação de mudança de proprietário à Transportstyrelsen, indicando que o veículo é vendido a crédito com reserva do direito de recuperação (kreditköp med förbehåll om återtaganderätt) e a data de fim da reserva – tem de chegar no prazo de 10 dias após a mudança. No registo, o comprador passa a ser o proprietário (ägare); o vendedor figura apenas como credor (kreditgivare), e esta anotação não impede o comprador de revender o veículo. Não está confirmado se a Transportstyrelsen aceita a anotação de um vendedor que não seja concessionário nem sociedade financeira – pergunte à Transportstyrelsen antes da entrega. O seguro obrigatório de responsabilidade civil (trafikförsäkring) e o imposto de circulação cabem por lei ao comprador; a seguradora confirma por escrito que a cobertura de danos próprios (vagnskadeförsäkring) é a favor do vendedor. Antes de usar o veículo no transporte comercial, o comprador declara-o à Transportstyrelsen ao abrigo da sua licença (yrkestrafiktillstånd).',
    invoiceNote:
      'As faturas são enviadas em PDF em coroas suecas (kr); uma fatura em PDF é válida na Suécia quando o destinatário aceita faturas eletrónicas. A referência de pagamento é uma referência internacional RF: as faturas não têm número OCR nem bankgiro, porque estes exigem um acordo bancário próprio do vendedor – o comprador paga na conta do vendedor (IBAN) e indica a referência como descritivo.',
    thresholdsText:
      'Segundo o artigo 7.º da lei sueca (1978:599), o vendedor só pode exigir o restante ou recuperar o veículo quando um pagamento estiver em atraso há mais de 14 dias e estiver em atraso mais de {tenth} (uma prestação) ou mais de {twentieth} (duas ou mais prestações com vencimentos diferentes), ou a totalidade do restante. Os limites são 1/10 e 1/20 do crédito (kreditfordran: a parte financiada do preço mais todos os juros), não do preço. Neste negócio, prestações em atraso necessárias: {needed}. A base do cálculo não foi confirmada por um advogado sueco.',
    thresholdTitle: 'Ultrapassado o limite da lei da compra a prestações: {plate}',
    threshold:
      'As prestações em atraso ultrapassam o limite do artigo 7.º da lei (1978:599) (cláusula 9.1 do contrato): mais de 14 dias de atraso e mais de 1/10 (1/20 com duas ou mais prestações) do crédito (kreditfordran), ou a totalidade do restante. Pode agora exigir por escrito a totalidade do restante ou recuperar o veículo. Se o comprador pagar o montante em atraso com juros de mora (dröjsmålsränta) e as suas despesas antes de o veículo ter sido efetivamente devolvido, não pode recuperá-lo nem exigir o pagamento antecipado (artigo 8.º). Na recuperação, a liquidação (avräkning) é obrigatória. Não pode levar o veículo por si: se o comprador não o entregar voluntariamente, peça assistência ao Kronofogden (handräckning); só é concedida quando o seu direito é evidente. O imobilizador não é usado para cobrança de dívidas.',
    checkRegister:
      'A comunicação de mudança de proprietário à Transportstyrelsen está assinada por ambas as partes e indica a compra a crédito com reserva do direito de recuperação e a sua data de fim; o comprador está registado como proprietário (ägare) e o vendedor figura como credor (kreditgivare).',
    checkInsurance:
      'O seguro obrigatório de responsabilidade civil (trafikförsäkring) contratado pelo comprador está em vigor a partir da data de entrega e a seguradora confirmou por escrito que a cobertura de danos próprios (vagnskadeförsäkring) é a favor do vendedor.',
    afterPaid:
      'A propriedade passou para o comprador no dia em que o último pagamento foi creditado na conta do vendedor. O comprador já é o proprietário registado: o vendedor tem de comunicar de imediato à Transportstyrelsen que a reserva do direito de recuperação terminou e confirmá-lo por escrito ao comprador.',
    terminationHint:
      'Registe-o quando tiver recuperado o veículo (o comprador entregou-o voluntariamente ou através do Kronofogden) ou quando tiver acordado com o comprador desfazer a venda. As faturas das prestações e os lembretes são interrompidos. Esta ação não pode ser anulada.',
    reasonRepossessed: 'O vendedor recuperou o veículo (återtagande)',
    settlement:
      'A RAHTIS não calcula nem efetua a liquidação. A liquidação (avräkning) prevista na cláusula 9.5 do contrato e nos artigos 9.º e 10.º da lei (1978:599) é feita entre as partes; no processo de assistência, o Kronofogden avalia o veículo. Segundo a pesquisa da plataforma, o veículo é avaliado sem IVA e o comprador não emite fatura pela devolução se tinha direito a deduzir o IVA da compra – isto não foi confirmado por um contabilista, por isso confirme o tratamento com o seu. O vendedor comunica o novo proprietário à Transportstyrelsen.',
    rateHint:
      'Na Suécia, a RAHTIS não oferece juros por agora: o tratamento em IVA dos juros numa compra a prestações não é claro (as fontes da Autoridade Tributária sueca divergem) e não foi confirmado por um contabilista. A taxa está fixada em 0.',
  },
  el: {
    intro:
      'Πουλήστε το δικό σας όχημα με δόσεις σε επαληθευμένο μεταφορέα ή αγοράστε όχημα με δόσεις. Το RAHTIS συντάσσει σύμβαση σύμφωνα με το σουηδικό δίκαιο (avbetalningsköp με επιφύλαξη δικαιώματος ανάκτησης – förbehåll om återtaganderätt, νόμος 1978:599), το πρόγραμμα πληρωμών και τα τιμολόγια στο όνομα του πωλητή· ο αγοραστής πληρώνει απευθείας στον λογαριασμό του πωλητή. Τα ποσά είναι σε σουηδικές κορόνες.',
    introSeller:
      'Πουλήστε ένα όχημα με δόσεις σε επαληθευμένο μεταφορέα. Προσθέστε το όχημα που θέλετε να πουλήσετε· ελέγχουμε τα στοιχεία του και, μόλις εγκριθεί, μπορείτε να δημοσιεύσετε αγγελία. Το RAHTIS συντάσσει σύμβαση σύμφωνα με το σουηδικό δίκαιο (avbetalningsköp με επιφύλαξη δικαιώματος ανάκτησης – förbehåll om återtaganderätt, νόμος 1978:599), το πρόγραμμα πληρωμών και τα τιμολόγια στο όνομα του πωλητή· ο αγοραστής πληρώνει απευθείας στον λογαριασμό σας. Τα ποσά είναι σε σουηδικές κορόνες.',
    notAllowed:
      'Κάθε επαληθευμένη σουηδική εταιρεία εγγεγραμμένη στο RAHTIS μπορεί να πουλά οχήματα με δόσεις· αγοραστής είναι πάντα επαληθευμένος σουηδός μεταφορέας. Την πώληση πραγματοποιεί ο κύριος χρήστης της εταιρείας.',
    contract: 'Σύμβαση αγοράς με δόσεις (PDF, στα σουηδικά)',
    nextSteps:
      'Πριν από την παράδοση: η σύμβαση έχει υπογραφεί – ο αγοραστής υπογράφει ιδιοχείρως ή τουλάχιστον με προηγμένη ηλεκτρονική υπογραφή, αλλιώς η σύμβαση δεν μπορεί να χρησιμοποιηθεί για αίτηση συνδρομής από την Kronofogden (handräckning)· το πρώτο τιμολόγιο έχει πληρωθεί· και τα δύο μέρη έχουν υπογράψει τη δήλωση αλλαγής κυρίου προς την Transportstyrelsen, αναφέροντας ότι το όχημα πωλείται με πίστωση και επιφύλαξη δικαιώματος ανάκτησης (kreditköp med förbehåll om återtaganderätt) και την ημερομηνία λήξης της επιφύλαξης – πρέπει να φτάσει εντός 10 ημερών από την αλλαγή. Στο μητρώο ο αγοραστής γίνεται κύριος (ägare)· ο πωλητής εμφανίζεται μόνο ως πιστωτής (kreditgivare), και η σημείωση αυτή δεν εμποδίζει τον αγοραστή να μεταπωλήσει το όχημα. Δεν έχει επιβεβαιωθεί αν η Transportstyrelsen δέχεται τη σημείωση από πωλητή που δεν είναι έμπορος οχημάτων ή χρηματοδοτική εταιρεία – ρωτήστε την Transportstyrelsen πριν από την παράδοση. Η υποχρεωτική ασφάλιση αστικής ευθύνης (trafikförsäkring) και ο φόρος κυκλοφορίας βαρύνουν κατά τον νόμο τον αγοραστή· ο ασφαλιστής επιβεβαιώνει εγγράφως ότι η κάλυψη ιδίων ζημιών (vagnskadeförsäkring) είναι υπέρ του πωλητή. Πριν χρησιμοποιήσει το όχημα σε εμπορικές μεταφορές, ο αγοραστής το δηλώνει στην Transportstyrelsen στο πλαίσιο της άδειάς του (yrkestrafiktillstånd).',
    invoiceNote:
      'Τα τιμολόγια αποστέλλονται σε PDF σε σουηδικές κορόνες (kr)· ένα τιμολόγιο PDF είναι έγκυρο στη Σουηδία όταν ο παραλήπτης δέχεται ηλεκτρονικά τιμολόγια. Η αναφορά πληρωμής είναι διεθνής αναφορά RF: τα τιμολόγια δεν φέρουν αριθμό OCR ούτε bankgiro, γιατί αυτά απαιτούν δική του τραπεζική συμφωνία του πωλητή – ο αγοραστής πληρώνει στον λογαριασμό του πωλητή (IBAN) και αναγράφει την αναφορά ως αιτιολογία.',
    thresholdsText:
      'Σύμφωνα με το άρθρο 7 του σουηδικού νόμου (1978:599) ο πωλητής μπορεί να απαιτήσει το υπόλοιπο ή να ανακτήσει το όχημα μόνο όταν μια πληρωμή καθυστερεί περισσότερο από 14 ημέρες και είναι ληξιπρόθεσμο περισσότερο από {tenth} (μία δόση) ή περισσότερο από {twentieth} (δύο ή περισσότερες δόσεις με διαφορετικές ημερομηνίες λήξης), ή ολόκληρο το υπόλοιπο. Τα όρια είναι 1/10 και 1/20 της πιστωτικής απαίτησης (kreditfordran: το πιστωμένο μέρος της τιμής συν όλους τους τόκους), όχι της τιμής. Σε αυτή τη συμφωνία απαιτούνται ληξιπρόθεσμες δόσεις: {needed}. Η βάση του υπολογισμού δεν έχει επιβεβαιωθεί από σουηδό δικηγόρο.',
    thresholdTitle: 'Υπέρβαση του ορίου του νόμου για την αγορά με δόσεις: {plate}',
    threshold:
      'Οι ληξιπρόθεσμες δόσεις υπερβαίνουν το όριο του άρθρου 7 του νόμου (1978:599) (όρος 9.1 της σύμβασης): καθυστέρηση πάνω από 14 ημέρες και πάνω από 1/10 (1/20 με δύο ή περισσότερες δόσεις) της πιστωτικής απαίτησης (kreditfordran), ή ολόκληρο το υπόλοιπο. Μπορείτε τώρα να απαιτήσετε εγγράφως ολόκληρο το υπόλοιπο ή να ανακτήσετε το όχημα. Αν ο αγοραστής πληρώσει το ληξιπρόθεσμο ποσό με τόκους υπερημερίας (dröjsmålsränta) και τα έξοδά σας πριν επιστραφεί πράγματι το όχημα, δεν μπορείτε ούτε να το ανακτήσετε ούτε να απαιτήσετε πρόωρη πληρωμή (άρθρο 8). Κατά την ανάκτηση η εκκαθάριση (avräkning) είναι υποχρεωτική. Δεν μπορείτε να πάρετε το όχημα μόνοι σας: αν ο αγοραστής δεν το παραδώσει οικειοθελώς, ζητήστε συνδρομή από την Kronofogden (handräckning)· παρέχεται μόνο όταν το δικαίωμά σας είναι προφανές. Το immobiliser δεν χρησιμοποιείται για είσπραξη οφειλών.',
    checkRegister:
      'Η δήλωση αλλαγής κυρίου προς την Transportstyrelsen έχει υπογραφεί και από τα δύο μέρη και αναφέρει την αγορά με πίστωση με επιφύλαξη δικαιώματος ανάκτησης και την ημερομηνία λήξης της· ο αγοραστής είναι καταχωρισμένος ως κύριος (ägare), ο πωλητής εμφανίζεται ως πιστωτής (kreditgivare).',
    checkInsurance:
      'Η υποχρεωτική ασφάλιση αστικής ευθύνης (trafikförsäkring) που συνήψε ο αγοραστής ισχύει από την ημερομηνία παράδοσης και ο ασφαλιστής έχει επιβεβαιώσει εγγράφως ότι η κάλυψη ιδίων ζημιών (vagnskadeförsäkring) είναι υπέρ του πωλητή.',
    afterPaid:
      'Η κυριότητα πέρασε στον αγοραστή την ημέρα που η τελευταία πληρωμή πιστώθηκε στον λογαριασμό του πωλητή. Ο αγοραστής είναι ήδη ο καταχωρισμένος κύριος: ο πωλητής πρέπει να ενημερώσει αμέσως την Transportstyrelsen ότι η επιφύλαξη δικαιώματος ανάκτησης έληξε και να το επιβεβαιώσει εγγράφως στον αγοραστή.',
    terminationHint:
      'Καταγράψτε τη λήξη όταν έχετε ανακτήσει το όχημα (ο αγοραστής το παρέδωσε οικειοθελώς ή μέσω της Kronofogden) ή όταν έχετε συμφωνήσει με τον αγοραστή να ακυρωθεί η πώληση. Τα τιμολόγια δόσεων και οι υπενθυμίσεις σταματούν. Η ενέργεια δεν αναιρείται.',
    reasonRepossessed: 'Ο πωλητής ανέκτησε το όχημα (återtagande)',
    settlement:
      'Το RAHTIS δεν υπολογίζει ούτε διενεργεί την εκκαθάριση. Η εκκαθάριση (avräkning) κατά τον όρο 9.5 της σύμβασης και τα άρθρα 9–10 του νόμου (1978:599) γίνεται μεταξύ των μερών· στη διαδικασία συνδρομής η Kronofogden αποτιμά το όχημα. Σύμφωνα με την έρευνα της πλατφόρμας, το όχημα αποτιμάται χωρίς ΦΠΑ και ο αγοραστής δεν εκδίδει τιμολόγιο για την επιστροφή αν είχε δικαίωμα έκπτωσης του ΦΠΑ της αγοράς – αυτό δεν έχει επιβεβαιωθεί από λογιστή, οπότε ελέγξτε τη μεταχείριση με τον δικό σας. Ο πωλητής δηλώνει τον νέο κύριο στην Transportstyrelsen.',
    rateHint:
      'Στη Σουηδία το RAHTIS προς το παρόν δεν προσφέρει τόκο: η μεταχείριση του ΦΠΑ στον τόκο αγοράς με δόσεις είναι ασαφής (οι πηγές της σουηδικής φορολογικής αρχής διαφέρουν) και δεν έχει επιβεβαιωθεί από λογιστή. Το επιτόκιο είναι σταθερό στο 0.',
  },
  bg: {
    intro:
      'Продайте собственото си превозно средство на изплащане на проверен превозвач или купете такова на изплащане. RAHTIS изготвя договор по шведското право (avbetalningsköp със запазено право на връщане – förbehåll om återtaganderätt, Закон 1978:599), погасителния план и фактурите от името на продавача; купувачът плаща директно по сметката на продавача. Сумите са в шведски крони.',
    introSeller:
      'Продайте превозно средство на изплащане на проверен превозвач. Добавете превозното средство, което искате да продадете; проверяваме данните му и след одобрение можете да публикувате обява. RAHTIS изготвя договор по шведското право (avbetalningsköp със запазено право на връщане – förbehåll om återtaganderätt, Закон 1978:599), погасителния план и фактурите от името на продавача; купувачът плаща директно по Вашата сметка. Сумите са в шведски крони.',
    notAllowed:
      'Всяка проверена шведска фирма, регистрирана в RAHTIS, може да продава превозни средства на изплащане; купувачът винаги е проверен шведски превозвач. Продажбата се извършва от основния потребител на фирмата.',
    contract: 'Договор за покупка на изплащане (PDF, на шведски)',
    nextSteps:
      'Преди предаването: договорът е подписан – купувачът подписва саморъчно или поне с усъвършенстван електронен подпис, иначе договорът не може да се използва за искане на съдействие от Kronofogden (handräckning); първата фактура е платена; двете страни са подписали уведомлението за смяна на собственика до Transportstyrelsen, в което е посочено, че превозното средство се продава на кредит със запазено право на връщане (kreditköp med förbehåll om återtaganderätt), и крайната дата на запазването – то трябва да пристигне в срок от 10 дни от промяната. В регистъра купувачът става собственик (ägare); продавачът се показва само като кредитор (kreditgivare) и тази бележка не пречи на купувача да препродаде превозното средство. Не е потвърдено дали Transportstyrelsen приема бележката от продавач, който не е търговец на превозни средства или финансова компания – попитайте Transportstyrelsen преди предаването. Задължителната застраховка „Гражданска отговорност“ (trafikförsäkring) и данъкът върху превозното средство по закон са за сметка на купувача; застрахователят потвърждава писмено, че покритието за собствени щети (vagnskadeförsäkring) е в полза на продавача. Преди да използва превозното средство в търговски превоз, купувачът го заявява в Transportstyrelsen по своя лиценз (yrkestrafiktillstånd).',
    invoiceNote:
      'Фактурите се изпращат в PDF в шведски крони (kr); PDF фактура е валидна в Швеция, когато получателят приема електронни фактури. Референцията за плащане е международна RF референция: фактурите нямат OCR номер и bankgiro, защото те изискват собствено банково споразумение на продавача – купувачът плаща по сметката на продавача (IBAN) и посочва референцията като основание.',
    thresholdsText:
      'Съгласно раздел 7 от шведския закон (1978:599) продавачът може да поиска остатъка или да си върне превозното средство само когато дадено плащане е просрочено повече от 14 дни и е просрочено повече от {tenth} (една вноска) или повече от {twentieth} (две или повече вноски с различни падежи), или целият остатък. Праговете са 1/10 и 1/20 от кредитното вземане (kreditfordran: кредитираната част от цената плюс всички лихви), а не от цената. В тази сделка са необходими просрочени вноски: {needed}. Основата на изчислението не е потвърдена от шведски адвокат.',
    thresholdTitle: 'Надвишен е прагът по закона за покупката на изплащане: {plate}',
    threshold:
      'Просрочените вноски надвишават прага по раздел 7 от закона (1978:599) (т. 9.1 от договора): повече от 14 дни закъснение и повече от 1/10 (1/20 при две или повече вноски) от кредитното вземане (kreditfordran) или целият остатък. Сега можете писмено да поискате целия остатък или да си върнете превозното средство. Ако купувачът плати просрочената сума с лихва за забава (dröjsmålsränta) и Вашите разходи, преди превозното средство действително да е върнато, не можете нито да си го върнете, нито да поискате предсрочно плащане (раздел 8). При връщането уреждането на сметките (avräkning) е задължително. Не можете да вземете превозното средство сами: ако купувачът не го предаде доброволно, поискайте съдействие от Kronofogden (handräckning); то се дава само когато правото Ви е очевидно. Имобилайзерът не се използва за събиране на вземания.',
    checkRegister:
      'Уведомлението за смяна на собственика до Transportstyrelsen е подписано от двете страни и посочва покупката на кредит със запазено право на връщане и крайната дата на запазването; купувачът е вписан като собственик (ägare), продавачът се показва като кредитор (kreditgivare).',
    checkInsurance:
      'Задължителната застраховка „Гражданска отговорност“ (trafikförsäkring), сключена от купувача, е в сила от датата на предаване, а застрахователят е потвърдил писмено, че покритието за собствени щети (vagnskadeförsäkring) е в полза на продавача.',
    afterPaid:
      'Собствеността премина към купувача в деня, в който последното плащане е заверено по сметката на продавача. Купувачът вече е вписаният собственик: продавачът трябва незабавно да уведоми Transportstyrelsen, че запазеното право на връщане е прекратено, и да го потвърди писмено на купувача.',
    terminationHint:
      'Отбележете прекратяването, когато сте си върнали превозното средство (купувачът го е предал доброволно или чрез Kronofogden) или когато сте се договорили с купувача да развалите продажбата. Фактурите за вноски и напомнянията спират. Действието е необратимо.',
    reasonRepossessed: 'Продавачът си върна превозното средство (återtagande)',
    settlement:
      'RAHTIS не изчислява и не извършва уреждането на сметките. Уреждането (avräkning) по т. 9.5 от договора и раздели 9–10 от закона (1978:599) се извършва между страните; в производството по съдействие Kronofogden оценява превозното средство. Според проучването на платформата превозното средство се оценява без ДДС и купувачът не издава фактура за връщането, ако е имал право да приспадне ДДС по покупката – това не е потвърдено от счетоводител, затова проверете третирането със своя счетоводител. Продавачът съобщава новия собственик на Transportstyrelsen.',
    rateHint:
      'В Швеция RAHTIS засега не предлага лихва: третирането по ДДС на лихвата при покупка на изплащане е неясно (източниците на шведската данъчна агенция се различават) и не е потвърдено от счетоводител. Лихвата е фиксирана на 0.',
  },
  hr: {
    intro:
      'Prodajte vlastito vozilo na obroke provjerenom prijevozniku ili kupite vozilo na obroke. RAHTIS sastavlja ugovor prema švedskom pravu (avbetalningsköp s pridržajem prava povrata – förbehåll om återtaganderätt, Zakon 1978:599), plan otplate i račune u ime prodavatelja; kupac plaća izravno na račun prodavatelja. Iznosi su u švedskim krunama.',
    introSeller:
      'Prodajte vozilo na obroke provjerenom prijevozniku. Dodajte vozilo koje želite prodati; provjerit ćemo njegove podatke, a nakon odobrenja možete objaviti oglas. RAHTIS sastavlja ugovor prema švedskom pravu (avbetalningsköp s pridržajem prava povrata – förbehåll om återtaganderätt, Zakon 1978:599), plan otplate i račune u ime prodavatelja; kupac plaća izravno na Vaš račun. Iznosi su u švedskim krunama.',
    notAllowed:
      'Vozila na obroke može prodavati svaka provjerena švedska tvrtka registrirana u RAHTIS-u; kupac je uvijek provjereni švedski prijevoznik. Prodaju obavlja glavni korisnik tvrtke.',
    contract: 'Ugovor o kupnji na obroke (PDF, na švedskom)',
    nextSteps:
      'Prije predaje: ugovor je potpisan – kupac potpisuje vlastoručno ili barem naprednim elektroničkim potpisom, inače se ugovor ne može upotrijebiti za traženje pomoći od Kronofogdena (handräckning); prvi račun je plaćen; obje su strane potpisale prijavu promjene vlasnika Transportstyrelsenu u kojoj se navodi da se vozilo prodaje na kredit s pridržajem prava povrata (kreditköp med förbehåll om återtaganderätt) i datum isteka pridržaja – prijava mora stići u roku od 10 dana od promjene. U registru kupac postaje vlasnik (ägare); prodavatelj se prikazuje samo kao vjerovnik (kreditgivare), a ta zabilješka ne sprječava kupca da vozilo ponovno proda. Nije potvrđeno prihvaća li Transportstyrelsen zabilješku od prodavatelja koji nije trgovac vozilima ni financijska tvrtka – raspitajte se kod Transportstyrelsena prije predaje. Osiguranje od automobilske odgovornosti (trafikförsäkring) i porez na vozilo po zakonu snosi kupac; osiguratelj pisano potvrđuje da je osiguranje od štete na vozilu (vagnskadeförsäkring) u korist prodavatelja. Prije korištenja vozila u komercijalnom prijevozu kupac ga prijavljuje Transportstyrelsenu u okviru svoje dozvole (yrkestrafiktillstånd).',
    invoiceNote:
      'Računi se šalju u PDF-u u švedskim krunama (kr); račun u PDF-u valjan je u Švedskoj kada primatelj prihvaća elektroničke račune. Poziv na broj je međunarodna RF referenca: računi nemaju OCR broj ni bankgiro jer oni zahtijevaju vlastiti bankovni ugovor prodavatelja – kupac plaća na račun prodavatelja (IBAN) i navodi referencu kao opis plaćanja.',
    thresholdsText:
      'Prema odjeljku 7 švedskog zakona (1978:599) prodavatelj može zatražiti ostatak ili preuzeti vozilo natrag samo kada plaćanje kasni više od 14 dana i dospjelo je neplaćeno više od {tenth} (jedan obrok) ili više od {twentieth} (dva ili više obroka s različitim dospijećima), ili cijeli ostatak. Pragovi su 1/10 i 1/20 kreditnog potraživanja (kreditfordran: kreditirani dio cijene plus sve kamate), a ne cijene. U ovom poslu potrebno je dospjelih obroka: {needed}. Osnovicu izračuna nije potvrdio švedski odvjetnik.',
    thresholdTitle: 'Prekoračen je prag iz zakona o kupnji na obroke: {plate}',
    threshold:
      'Dospjeli neplaćeni obroci prekoračuju prag iz odjeljka 7 zakona (1978:599) (točka 9.1 ugovora): više od 14 dana kašnjenja i više od 1/10 (1/20 kod dva ili više obroka) kreditnog potraživanja (kreditfordran), ili cijeli ostatak. Sada možete pisano zatražiti cijeli ostatak ili preuzeti vozilo natrag. Ako kupac plati dospjeli iznos sa zateznim kamatama (dröjsmålsränta) i Vašim troškovima prije nego što je vozilo stvarno vraćeno, ne smijete ga preuzeti natrag ni zatražiti prijevremenu otplatu (odjeljak 8). Pri povratu je obračun (avräkning) obvezan. Vozilo ne smijete sami uzeti: ako ga kupac ne preda dobrovoljno, zatražite pomoć od Kronofogdena (handräckning); ona se daje samo kada je Vaše pravo očito. Imobilizator se ne koristi za naplatu potraživanja.',
    checkRegister:
      'Prijavu promjene vlasnika Transportstyrelsenu potpisale su obje strane i u njoj se navodi kupnja na kredit s pridržajem prava povrata i datum njegova isteka; kupac je upisan kao vlasnik (ägare), a prodavatelj se prikazuje kao vjerovnik (kreditgivare).',
    checkInsurance:
      'Osiguranje od automobilske odgovornosti (trafikförsäkring) koje je ugovorio kupac na snazi je od datuma predaje, a osiguratelj je pisano potvrdio da je osiguranje od štete na vozilu (vagnskadeförsäkring) u korist prodavatelja.',
    afterPaid:
      'Vlasništvo je prešlo na kupca na dan kada je zadnja uplata knjižena na račun prodavatelja. Kupac je već upisani vlasnik: prodavatelj mora odmah obavijestiti Transportstyrelsen da je pridržaj prava povrata prestao i to pisano potvrditi kupcu.',
    terminationHint:
      'Zabilježite završetak kada ste preuzeli vozilo natrag (kupac ga je predao dobrovoljno ili putem Kronofogdena) ili kada ste se s kupcem dogovorili o sporazumnom raskidu prodaje. Računi za obroke i podsjetnici se zaustavljaju. Radnja se ne može poništiti.',
    reasonRepossessed: 'Prodavatelj je preuzeo vozilo natrag (återtagande)',
    settlement:
      'RAHTIS ne izračunava niti provodi obračun. Obračun (avräkning) prema točki 9.5 ugovora i odjeljcima 9–10 zakona (1978:599) provodi se između strana; u postupku pružanja pomoći Kronofogden procjenjuje vozilo. Prema istraživanju platforme vozilo se procjenjuje bez PDV-a, a kupac ne izdaje račun za povrat ako je imao pravo na odbitak PDV-a pri kupnji – to nije potvrdio računovođa, pa porezni tretman provjerite sa svojim računovođom. Prodavatelj prijavljuje novog vlasnika Transportstyrelsenu.',
    rateHint:
      'U Švedskoj RAHTIS zasad ne nudi kamate: PDV tretman kamata kod kupnje na obroke nije jasan (izvori švedske porezne uprave se razlikuju) i nije ga potvrdio računovođa. Stopa je fiksno postavljena na 0.',
  },
  sl: {
    intro:
      'Prodajte svoje vozilo na obroke preverjenemu prevozniku ali kupite vozilo na obroke. RAHTIS pripravi pogodbo po švedskem pravu (avbetalningsköp s pridržkom pravice do odvzema – förbehåll om återtaganderätt, zakon 1978:599), načrt odplačevanja in račune v imenu prodajalca; kupec plačuje neposredno na račun prodajalca. Zneski so v švedskih kronah.',
    introSeller:
      'Prodajte vozilo na obroke preverjenemu prevozniku. Dodajte vozilo, ki ga želite prodati; preverimo njegove podatke, po odobritvi pa lahko objavite oglas. RAHTIS pripravi pogodbo po švedskem pravu (avbetalningsköp s pridržkom pravice do odvzema – förbehåll om återtaganderätt, zakon 1978:599), načrt odplačevanja in račune v imenu prodajalca; kupec plačuje neposredno na vaš račun. Zneski so v švedskih kronah.',
    notAllowed:
      'Vozila na obroke lahko prodaja vsako preverjeno švedsko podjetje, registrirano v RAHTIS; kupec je vedno preverjen švedski prevoznik. Prodajo opravi glavni uporabnik podjetja.',
    contract: 'Pogodba o nakupu na obroke (PDF, v švedščini)',
    nextSteps:
      'Pred predajo: pogodba je podpisana – kupec podpiše lastnoročno ali vsaj z naprednim elektronskim podpisom, sicer pogodbe ni mogoče uporabiti za zahtevo za pomoč pri Kronofogden (handräckning); prvi račun je plačan; obe stranki sta podpisali prijavo spremembe lastnika pri Transportstyrelsen, v kateri je navedeno, da je vozilo prodano na kredit s pridržkom pravice do odvzema (kreditköp med förbehåll om återtaganderätt), in datum izteka pridržka – prijava mora prispeti v 10 dneh od spremembe. V registru postane kupec lastnik (ägare); prodajalec je prikazan le kot upnik (kreditgivare), ta zaznamba pa kupcu ne preprečuje nadaljnje prodaje vozila. Ni potrjeno, ali Transportstyrelsen sprejme zaznambo od prodajalca, ki ni trgovec z vozili ali finančna družba – pred predajo vprašajte Transportstyrelsen. Avtomobilsko zavarovanje (trafikförsäkring) in davek na vozilo sta po zakonu breme kupca; zavarovalnica pisno potrdi, da je kritje škode na vozilu (vagnskadeförsäkring) v korist prodajalca. Preden kupec vozilo uporabi v komercialnem prevozu, ga prijavi pri Transportstyrelsen v okviru svoje licence (yrkestrafiktillstånd).',
    invoiceNote:
      'Računi se pošiljajo v PDF v švedskih kronah (kr); račun v PDF je na Švedskem veljaven, če prejemnik sprejema elektronske račune. Sklic plačila je mednarodni sklic RF: računi nimajo številke OCR ne bankgiro, ker ti zahtevata lastno bančno pogodbo prodajalca – kupec plača na račun prodajalca (IBAN) in sklic navede kot namen plačila.',
    thresholdsText:
      'Po oddelku 7 švedskega zakona (1978:599) lahko prodajalec zahteva preostanek ali vzame vozilo nazaj le, ko je plačilo v zamudi več kot 14 dni in je zapadlo več kot {tenth} (en obrok) ali več kot {twentieth} (dva ali več obrokov z različnimi zapadlostmi) ali celoten preostanek. Pragova sta 1/10 in 1/20 kreditne terjatve (kreditfordran: kreditirani del cene in vse obresti), ne cene. V tem poslu je potrebnih zapadlih obrokov: {needed}. Osnove izračuna ni potrdil švedski odvetnik.',
    thresholdTitle: 'Presežen prag po zakonu o nakupu na obroke: {plate}',
    threshold:
      'Zapadli obroki presegajo prag iz oddelka 7 zakona (1978:599) (točka 9.1 pogodbe): več kot 14 dni zamude in več kot 1/10 (1/20 pri dveh ali več obrokih) kreditne terjatve (kreditfordran) ali celoten preostanek. Zdaj lahko pisno zahtevate celoten preostanek ali vzamete vozilo nazaj. Če kupec plača zapadli znesek z zamudnimi obrestmi (dröjsmålsränta) in vašimi stroški, preden je vozilo dejansko vrnjeno, ga ne smete vzeti nazaj niti zahtevati predčasnega plačila (oddelek 8). Ob odvzemu je poračun (avräkning) obvezen. Vozila ne smete vzeti sami: če ga kupec ne izroči prostovoljno, zaprosite za pomoč pri Kronofogden (handräckning); ta se odobri le, ko je vaša pravica očitna. Imobilizator se ne uporablja za izterjavo.',
    checkRegister:
      'Prijavo spremembe lastnika pri Transportstyrelsen sta podpisali obe stranki in v njej sta navedena nakup na kredit s pridržkom pravice do odvzema ter datum njegovega izteka; kupec je vpisan kot lastnik (ägare), prodajalec je prikazan kot upnik (kreditgivare).',
    checkInsurance:
      'Avtomobilsko zavarovanje (trafikförsäkring), ki ga je sklenil kupec, velja od datuma predaje, zavarovalnica pa je pisno potrdila, da je kritje škode na vozilu (vagnskadeförsäkring) v korist prodajalca.',
    afterPaid:
      'Lastninska pravica je prešla na kupca na dan, ko je bilo zadnje plačilo knjiženo na račun prodajalca. Kupec je že vpisani lastnik: prodajalec mora takoj obvestiti Transportstyrelsen, da je pridržek pravice do odvzema prenehal, in to pisno potrditi kupcu.',
    terminationHint:
      'Konec prodaje zabeležite, ko ste vozilo vzeli nazaj (kupec ga je izročil prostovoljno ali prek Kronofogden) ali ko ste se s kupcem dogovorili o koncu prodaje. Računi za obroke in opomini se ustavijo. Dejanja ni mogoče razveljaviti.',
    reasonRepossessed: 'Prodajalec je vozilo vzel nazaj (återtagande)',
    settlement:
      'RAHTIS poračuna ne izračuna niti ne izvede. Poračun (avräkning) po točki 9.5 pogodbe in oddelkih 9–10 zakona (1978:599) opravita stranki med seboj; v postopku pomoči Kronofogden oceni vozilo. Po raziskavi platforme se vozilo oceni brez DDV, kupec pa za vrnitev ne izda računa, če je imel pravico do odbitka DDV pri nakupu – tega ni potrdil računovodja, zato obravnavo preverite pri svojem. Prodajalec prijavi novega lastnika pri Transportstyrelsen.',
    rateHint:
      'Na Švedskem RAHTIS zaenkrat ne ponuja obresti: obravnava DDV obresti pri nakupu na obroke ni jasna (viri švedske davčne uprave se razlikujejo) in je ni potrdil računovodja. Obrestna mera je določena na 0.',
  },
  sk: {
    intro:
      'Predajte vlastné vozidlo na splátky overenému dopravcovi alebo si kúpte vozidlo na splátky. RAHTIS pripraví zmluvu podľa švédskeho práva (avbetalningsköp s výhradou práva na odobratie – förbehåll om återtaganderätt, zákon 1978:599), splátkový kalendár a faktúry v mene predávajúceho; kupujúci platí priamo na účet predávajúceho. Sumy sú vo švédskych korunách.',
    introSeller:
      'Predajte vozidlo na splátky overenému dopravcovi. Pridajte vozidlo, ktoré chcete predať; skontrolujeme jeho údaje a po schválení môžete zverejniť inzerát. RAHTIS pripraví zmluvu podľa švédskeho práva (avbetalningsköp s výhradou práva na odobratie – förbehåll om återtaganderätt, zákon 1978:599), splátkový kalendár a faktúry v mene predávajúceho; kupujúci platí priamo na váš účet. Sumy sú vo švédskych korunách.',
    notAllowed:
      'Vozidlá na splátky môže predávať každá overená švédska firma registrovaná v RAHTIS; kupujúcim je vždy overený švédsky dopravca. Predaj vykonáva hlavný používateľ firmy.',
    contract: 'Zmluva o kúpe na splátky (PDF, vo švédčine)',
    nextSteps:
      'Pred odovzdaním: zmluva je podpísaná – kupujúci podpisuje vlastnoručne alebo aspoň zdokonaleným elektronickým podpisom, inak zmluvu nemožno použiť na žiadosť o pomoc u Kronofogden (handräckning); prvá faktúra je zaplatená; obe strany podpísali oznámenie o zmene vlastníka pre Transportstyrelsen s uvedením, že vozidlo sa predáva na úver s výhradou práva na odobratie (kreditköp med förbehåll om återtaganderätt), a dátumu skončenia výhrady – musí byť doručené do 10 dní od zmeny. V registri sa vlastníkom (ägare) stáva kupujúci; predávajúci je uvedený iba ako veriteľ (kreditgivare) a táto poznámka kupujúcemu nebráni vozidlo ďalej predať. Nie je potvrdené, či Transportstyrelsen prijme poznámku od predávajúceho, ktorý nie je predajcom vozidiel ani finančnou spoločnosťou – pred odovzdaním sa opýtajte na Transportstyrelsen. Poistenie zodpovednosti (trafikförsäkring) a daň z vozidla sú zo zákona povinnosťou kupujúceho; poisťovňa písomne potvrdí, že havarijné poistenie (vagnskadeförsäkring) je v prospech predávajúceho. Pred použitím vozidla v komerčnej doprave ho kupujúci nahlási na Transportstyrelsen v rámci svojho povolenia (yrkestrafiktillstånd).',
    invoiceNote:
      'Faktúry sa zasielajú vo formáte PDF vo švédskych korunách (kr); faktúra v PDF je vo Švédsku platná, ak príjemca prijíma elektronické faktúry. Platobná referencia je medzinárodná referencia RF: faktúry neobsahujú číslo OCR ani bankgiro, pretože tie vyžadujú vlastnú bankovú zmluvu predávajúceho – kupujúci platí na účet predávajúceho (IBAN) a referenciu uvedie ako správu pre príjemcu.',
    thresholdsText:
      'Podľa § 7 švédskeho zákona (1978:599) môže predávajúci požadovať zvyšok alebo si vozidlo vziať späť iba vtedy, ak je platba v omeškaní viac ako 14 dní a v omeškaní je viac ako {tenth} (jedna splátka) alebo viac ako {twentieth} (dve alebo viac splátok s rôznou splatnosťou), alebo celý zvyšok. Limity predstavujú 1/10 a 1/20 úverovej pohľadávky (kreditfordran: úverovaná časť ceny plus všetky úroky), nie ceny. V tomto obchode je potrebný počet splátok v omeškaní: {needed}. Základ výpočtu nepotvrdil švédsky advokát.',
    thresholdTitle: 'Prekročený limit zákona o kúpe na splátky: {plate}',
    threshold:
      'Splátky v omeškaní prekračujú limit podľa § 7 zákona (1978:599) (čl. 9.1 zmluvy): viac ako 14 dní omeškania a viac ako 1/10 (1/20 pri dvoch alebo viacerých splátkach) úverovej pohľadávky (kreditfordran), alebo celý zvyšok. Teraz môžete písomne požadovať celý zvyšok alebo si vozidlo vziať späť. Ak kupujúci zaplatí dlžnú sumu s úrokmi z omeškania (dröjsmålsränta) a vašimi nákladmi skôr, ako je vozidlo skutočne vrátené, nesmiete si ho vziať späť ani požadovať predčasné splatenie (§ 8). Pri odobratí je vyúčtovanie (avräkning) povinné. Vozidlo si nesmiete vziať sami: ak ho kupujúci dobrovoľne neodovzdá, požiadajte Kronofogden o pomoc (handräckning); poskytne sa iba vtedy, keď je vaše právo zjavné. Imobilizér sa na vymáhanie platieb nepoužíva.',
    checkRegister:
      'Oznámenie o zmene vlastníka pre Transportstyrelsen je podpísané oboma stranami a uvádza kúpu na úver s výhradou práva na odobratie a dátum jej skončenia; kupujúci je zapísaný ako vlastník (ägare), predávajúci je uvedený ako veriteľ (kreditgivare).',
    checkInsurance:
      'Poistenie zodpovednosti (trafikförsäkring) uzavreté kupujúcim platí odo dňa odovzdania a poisťovňa písomne potvrdila, že havarijné poistenie (vagnskadeförsäkring) je v prospech predávajúceho.',
    afterPaid:
      'Vlastnícke právo prešlo na kupujúceho dňom, keď bola posledná platba pripísaná na účet predávajúceho. Kupujúci je už zapísaným vlastníkom: predávajúci musí okamžite oznámiť Transportstyrelsen, že výhrada práva na odobratie zanikla, a písomne to potvrdiť kupujúcemu.',
    terminationHint:
      'Zaznamenajte ukončenie, ak ste si vozidlo vzali späť (kupujúci ho odovzdal dobrovoľne alebo prostredníctvom Kronofogden), alebo ak ste sa s kupujúcim dohodli na zrušení predaja. Faktúry za splátky a upomienky sa zastavia. Tento krok nie je možné vrátiť.',
    reasonRepossessed: 'Predávajúci si vzal vozidlo späť (återtagande)',
    settlement:
      'RAHTIS vyúčtovanie nepočíta ani nevykonáva. Vyúčtovanie (avräkning) podľa čl. 9.5 zmluvy a § 9–10 zákona (1978:599) prebieha medzi stranami; v konaní o pomoc vozidlo ocení Kronofogden. Podľa prieskumu platformy sa vozidlo oceňuje bez DPH a kupujúci za vrátenie nevystavuje faktúru, ak mal nárok na odpočet DPH pri kúpe – to nepotvrdil účtovník, preto si postup overte u svojho účtovníka. Predávajúci oznámi nového vlastníka na Transportstyrelsen.',
    rateHint:
      'Vo Švédsku RAHTIS zatiaľ neponúka úrok: režim DPH pri úroku z kúpy na splátky je nejasný (zdroje švédskej daňovej správy sa líšia) a nepotvrdil ho účtovník. Sadzba je pevne stanovená na 0.',
  },
  hu: {
    intro:
      'Adja el saját járművét részletre ellenőrzött fuvarozónak, vagy vásároljon járművet részletre. A RAHTIS elkészíti a svéd jog szerinti szerződést (avbetalningsköp visszavételi jog fenntartásával – förbehåll om återtaganderätt, 1978:599. törvény), a fizetési ütemtervet és a számlákat az eladó nevében; a vevő közvetlenül az eladó számlájára fizet. Az összegek svéd koronában vannak.',
    introSeller:
      'Adjon el járművet részletre ellenőrzött fuvarozónak. Adja hozzá az eladni kívánt járművet; ellenőrizzük az adatait, és jóváhagyás után közzéteheti a hirdetést. A RAHTIS elkészíti a svéd jog szerinti szerződést (avbetalningsköp visszavételi jog fenntartásával – förbehåll om återtaganderätt, 1978:599. törvény), a fizetési ütemtervet és a számlákat az eladó nevében; a vevő közvetlenül az Ön számlájára fizet. Az összegek svéd koronában vannak.',
    notAllowed:
      'Részletre bármely, a RAHTIS-ban regisztrált, ellenőrzött svéd cég értékesíthet járművet; a vevő mindig ellenőrzött svéd fuvarozó. Az eladást a cég fő felhasználója végzi.',
    contract: 'Részletvételi szerződés (PDF, svéd nyelven)',
    nextSteps:
      'Az átadás előtt: a szerződés alá van írva – a vevő kézzel vagy legalább fokozott biztonságú elektronikus aláírással ír alá, különben a szerződés nem használható fel a Kronofogden segítségének kérésére (handräckning); az első számla ki van fizetve; mindkét fél aláírta a Transportstyrelsennek szóló tulajdonosváltozási bejelentést, amely feltünteti, hogy a járművet hitelre, visszavételi jog fenntartásával (kreditköp med förbehåll om återtaganderätt) adják el, valamint a fenntartás lejártának dátumát – a bejelentésnek a változástól számított 10 napon belül be kell érkeznie. A nyilvántartásban a vevő lesz a tulajdonos (ägare); az eladó csak hitelezőként (kreditgivare) szerepel, és ez a bejegyzés nem akadályozza meg a vevőt a jármű továbbértékesítésében. Nem megerősített, hogy a Transportstyrelsen elfogadja-e a bejegyzést olyan eladótól, amely nem járműkereskedő vagy pénzügyi vállalkozás – az átadás előtt érdeklődjön a Transportstyrelsennél. A gépjármű-felelősségbiztosítás (trafikförsäkring) és a gépjárműadó jogszabály szerint a vevőt terheli; a biztosító írásban megerősíti, hogy a casco fedezet (vagnskadeförsäkring) az eladó javára szól. Mielőtt a vevő a járművet kereskedelmi fuvarozásban használná, bejelenti a Transportstyrelsennél az engedélye (yrkestrafiktillstånd) alapján.',
    invoiceNote:
      'A számlákat PDF formátumban, svéd koronában (kr) küldjük; a PDF-számla Svédországban akkor érvényes, ha a címzett elfogadja az elektronikus számlát. A fizetési hivatkozás nemzetközi RF hivatkozás: a számlákon nincs OCR-szám és bankgiro, mert ezekhez az eladó saját banki megállapodása szükséges – a vevő az eladó számlájára (IBAN) fizet, és a hivatkozást közleményként adja meg.',
    thresholdsText:
      'A svéd törvény (1978:599) 7. szakasza szerint az eladó csak akkor követelheti a fennmaradó összeget vagy veheti vissza a járművet, ha egy fizetés több mint 14 napja késik, és több mint {tenth} (egy részlet) vagy több mint {twentieth} (két vagy több, eltérő esedékességű részlet) lejárt, vagy a teljes fennmaradó összeg lejárt. A határok a hitelkövetelés (kreditfordran: a vételár hitelezett része és az összes kamat) 1/10-e és 1/20-a, nem a vételáré. Ebben az ügyletben ehhez szükséges lejárt részletek száma: {needed}. A számítás alapját svéd ügyvéd nem erősítette meg.',
    thresholdTitle: 'Túllépte a részletvételi törvény szerinti határt: {plate}',
    threshold:
      'A lejárt részletek túllépik a törvény (1978:599) 7. szakasza szerinti határt (a szerződés 9.1. pontja): több mint 14 nap késés és a hitelkövetelés (kreditfordran) több mint 1/10-e (két vagy több részlet esetén 1/20-a), vagy a teljes fennmaradó összeg. Most írásban követelheti a teljes fennmaradó összeget, vagy visszaveheti a járművet. Ha a vevő a jármű tényleges visszaadása előtt késedelmi kamattal (dröjsmålsränta) és az Ön költségeivel együtt kifizeti a lejárt összeget, sem visszavenni, sem előtörlesztést követelni nem lehet (8. szakasz). Visszavételkor az elszámolás (avräkning) kötelező. A járművet nem veheti el saját maga: ha a vevő nem adja át önként, kérje a Kronofogden segítségét (handräckning); ezt csak akkor adják meg, ha az Ön joga nyilvánvaló. Az indításgátló nem használható követelésbehajtásra.',
    checkRegister:
      'A Transportstyrelsennek szóló tulajdonosváltozási bejelentést mindkét fél aláírta, és az feltünteti a visszavételi jog fenntartásával történő hitelre vételt és annak lejárati dátumát; a vevő tulajdonosként (ägare), az eladó hitelezőként (kreditgivare) szerepel.',
    checkInsurance:
      'A vevő által megkötött gépjármű-felelősségbiztosítás (trafikförsäkring) az átadás napjától hatályos, és a biztosító írásban megerősítette, hogy a casco fedezet (vagnskadeförsäkring) az eladó javára szól.',
    afterPaid:
      'A tulajdonjog azon a napon szállt át a vevőre, amikor az utolsó fizetést jóváírták az eladó számláján. A vevő már bejegyzett tulajdonos: az eladónak haladéktalanul értesítenie kell a Transportstyrelsent, hogy a visszavételi jog fenntartása megszűnt, és ezt írásban meg kell erősítenie a vevőnek.',
    terminationHint:
      'Az adásvétel megszűnését akkor rögzítse, ha visszavette a járművet (a vevő önként vagy a Kronofogden útján adta át), vagy ha a vevővel megállapodtak az adásvétel megszüntetéséről. A részletszámlák és az emlékeztetők leállnak. A művelet nem vonható vissza.',
    reasonRepossessed: 'Az eladó visszavette a járművet (återtagande)',
    settlement:
      'A RAHTIS az elszámolást nem számítja ki és nem végzi el. A szerződés 9.5. pontja és a törvény (1978:599) 9–10. szakasza szerinti elszámolás (avräkning) a felek között történik; a segítségnyújtási eljárásban a Kronofogden értékeli a járművet. A platform vizsgálata szerint a járművet áfa nélkül értékelik, és a vevő nem állít ki számlát a visszaadásról, ha a vételkor jogosult volt az áfa levonására – ezt könyvelő nem erősítette meg, ezért egyeztesse a kezelést saját könyvelőjével. Az eladó bejelenti az új tulajdonost a Transportstyrelsennél.',
    rateHint:
      'Svédországban a RAHTIS egyelőre nem kínál kamatot: a részletvétel kamatának áfakezelése nem egyértelmű (a svéd adóhatóság forrásai eltérnek), és könyvelő nem erősítette meg. A kamatláb rögzítetten 0.',
  },
};
