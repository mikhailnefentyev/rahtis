import type { Locale } from '../../i18n/config.ts';
import type { InstallmentLawCopy } from './types.ts';

/**
 * Эстония — тексты кабинета на десяти языках (23.11.2026). Источник фактов —
 * docs/equipment-sale/countries/ee.md:
 *   · специального закона о рассрочке нет: договор по võlaõigusseadus, § 233;
 *   · порогов в законе нет — их задаёт договор (п. 9.1), затем дополнительный
 *     срок не короче 14 дней (täiendav tähtaeg, § 114) и только потом отказ
 *     от договора (taganemine); забрать машину самому нельзя — добровольно
 *     по акту либо через суд и kohtutäitur;
 *   · реестр — liiklusregister (Transpordiamet): продавец omanik, покупатель
 *     vastutav kasutaja, пять рабочих дней; ОСАГО оформляет покупатель;
 *   · e-arve: покупатель из äriregister вправе требовать машиночитаемый счёт.
 * Исследование не проверено эстонским юристом: формулировки не обещают
 * результата в суде и не называют расчёт «законным».
 * Тексты носителем языка не вычитаны — вычитать до рекламы раздела.
 */
export const EE_TEXTS: Record<Locale, InstallmentLawCopy> = {
  fi: {
    intro:
      'Myy oma auto osamaksulla tarkastetulle kuljetusliikkeelle tai osta auto osamaksulla. RAHTIS laatii Viron lain mukaisen sopimuksen (omistuksenpidätysehtoinen kauppa, võlaõigusseadus § 233), maksusuunnitelman ja laskut myyjän nimissä; ostaja maksaa suoraan myyjän tilille.',
    introSeller:
      'Myy auto osamaksulla tarkastetulle kuljetusliikkeelle. Lisää myytävä auto, me tarkastamme sen tiedot, ja hyväksynnän jälkeen voit julkaista myynti-ilmoituksen. RAHTIS laatii Viron lain mukaisen sopimuksen (omistuksenpidätysehtoinen kauppa, võlaõigusseadus § 233), maksusuunnitelman ja laskut myyjän nimissä; ostaja maksaa suoraan tilillesi.',
    notAllowed:
      'Kalustoa voi myydä osamaksulla jokainen RAHTIKSEEN rekisteröitynyt ja tarkastettu virolainen yritys, ja ostajana on aina tarkastettu virolainen kuljetusliike. Kaupan tekee yrityksen pääkäyttäjä.',
    contract: 'Osamaksusopimus (PDF, viroksi)',
    nextSteps:
      'Ennen luovutusta: sopimus allekirjoitettu, ensimmäinen lasku maksettu, ostaja merkitty Viron liikennerekisteriin (liiklusregister, Transpordiamet) vastuulliseksi käyttäjäksi (vastutav kasutaja) ja myyjä edelleen omistajana – hakemuksen tekee myyjä ostajan kirjallisella suostumuksella viiden työpäivän kuluessa muutoksesta; ostaja on ottanut pakollisen liikennevakuutuksen (liikluskindlustus) luovutuspäivästä alkaen ja kaskovakuutukseen on merkitty edunsaajaksi myyjä. Ennen maksullista tavarankuljetusta ostaja hankkii autolle liikenneluvan jäljennöksen (tegevusloa ärakiri).',
    invoiceNote:
      'Laskut lähetetään PDF-muodossa. Jos ostaja on merkitty kaupparekisteriin (äriregister) verkkolaskun vastaanottajaksi ja vaatii verkkolaskun (e-arve), myyjän on lähetettävä koneluettava lasku omasta taloushallinto-ohjelmastaan – RAHTIS ei laadi verkkolaskuja.',
    thresholdsText:
      'Viron laissa ei ole valmiita rajoja; ne tulevat sopimuksesta (kohta 9.1). Myyjä voi ryhtyä purkamaan kauppaa vasta, kun maksu on ollut myöhässä vähintään 14 päivää ja myöhässä on vähintään {tenth} (yksi erä) tai {twentieth} (kaksi tai useampia eriä) – tässä kaupassa se tarkoittaa {needed} erän viivästystä. Sen jälkeen myyjän on annettava kirjallisesti vähintään 14 päivän lisäaika; vasta sen päätyttyä myyjä voi purkaa sopimuksen ja vaatia auton takaisin.',
    thresholdTitle: 'Sopimuksen raja täyttyy: {plate}',
    threshold:
      'Myöhässä olevat erät täyttävät sopimuksen kohdan 9.1 rajan. Seuraava vaihe on kirjallinen, vähintään 14 päivän lisäaika maksulle (täiendav tähtaeg, VÕS § 114). Vasta jos se päättyy ilman maksua, voit vaatia koko loppuosan tai purkaa sopimuksen ja vaatia auton takaisin. Autoa ei saa ottaa itse: se palautetaan vapaaehtoisesti palautuspöytäkirjalla tai tuomioistuimen ja ulosottomiehen (kohtutäitur) kautta. Käynnistyksenestoa ei käytetä perintään.',
    checkRegister: 'Ostaja on merkitty liikennerekisteriin (Transpordiamet) vastuulliseksi käyttäjäksi (vastutav kasutaja), myyjä on edelleen omistaja.',
    checkInsurance: 'Ostajan ottama pakollinen liikennevakuutus (liikluskindlustus) on voimassa luovutuspäivästä, ja kaskovakuutukseen on merkitty edunsaajaksi myyjä.',
    afterPaid:
      'Omistusoikeus siirtyi ostajalle viimeisen maksun päivänä. Osapuolet tekevät viiden työpäivän kuluessa Transpordiametille yhteisen hakemuksen ostajan merkitsemiseksi omistajaksi, tai myyjä ilmoittaa luovutuksesta ja ostaja hakee muutosta.',
    terminationHint:
      'Kirjaa kauppa päättyneeksi, kun olet purkanut sopimuksen ja auto on palautettu sinulle (vapaaehtoisesti tai tuomioistuimen ja ulosottomiehen kautta) tai kun olette sopineet ostajan kanssa kaupan purkamisesta. Maksuerien laskutus ja muistutukset loppuvat. Merkintää ei voi perua.',
    reasonRepossessed: 'Myyjä on purkanut sopimuksen ja auto on palautettu',
    settlement:
      'RAHTIS ei laske eikä toimita lopputilitystä. Sopimuksen kohdan 9.6 mukainen lopputilitys (lõpparveldus) tehdään osapuolten kesken; riidan ratkaisee tuomioistuin. Palautuksen arvonlisäverokäsittely (hyvityslasku tai takaisinmyynti) sovitaan kirjanpitäjän kanssa. Ostaja hakee itsensä poistamista liikennerekisteristä vastuullisena käyttäjänä viiden työpäivän kuluessa palautuksesta.',
  },
  en: {
    intro:
      'Sell your own truck in instalments to a verified carrier, or buy one in instalments. RAHTIS prepares a contract under Estonian law (sale with retention of title, võlaõigusseadus § 233), the payment plan and the invoices in the seller’s name; the buyer pays straight to the seller’s account.',
    introSeller:
      'Sell a truck in instalments to a verified carrier. Add the vehicle you want to sell; we check its details, and once it is approved you can publish a listing. RAHTIS prepares a contract under Estonian law (sale with retention of title, võlaõigusseadus § 233), the payment plan and the invoices in the seller’s name; the buyer pays straight to your account.',
    notAllowed:
      'Any verified Estonian company registered in RAHTIS can sell equipment in instalments; the buyer is always a verified Estonian carrier. The sale is made by the company’s main user.',
    contract: 'Instalment sale contract (PDF, in Estonian)',
    nextSteps:
      'Before handover: contract signed, first invoice paid, the buyer entered in the Estonian traffic register (liiklusregister, Transpordiamet) as responsible user (vastutav kasutaja) while the seller stays the owner – the seller applies with the buyer’s written consent within 5 working days of the change; compulsory motor insurance (liikluskindlustus) taken out by the buyer from the handover date, and the seller named as beneficiary on the comprehensive (kasko) policy. Before carrying goods for hire the buyer obtains a copy of its operating licence for the vehicle (tegevusloa ärakiri).',
    invoiceNote:
      'Invoices are sent as PDF. If the buyer is marked in the business register (äriregister) as an e-invoice recipient and asks for an e-invoice (e-arve), the seller must send a machine-readable invoice from its own accounting software – RAHTIS does not produce e-invoices.',
    thresholdsText:
      'Estonian law sets no default thresholds; they come from the contract (clause 9.1). The seller may start ending the sale only after a payment has been overdue for at least 14 days and at least {tenth} (one instalment) or {twentieth} (two or more) is overdue – in this deal: overdue instalments needed – {needed}. The seller must then give a written additional period of at least 14 days; only after it has passed may the seller withdraw from the contract and ask for the truck back.',
    thresholdTitle: 'Contract threshold reached: {plate}',
    threshold:
      'The overdue instalments meet the threshold of clause 9.1 of the contract. The next step is a written additional period of at least 14 days for payment (täiendav tähtaeg, VÕS § 114). Only if it passes without payment may you demand the whole remainder or withdraw from the contract and ask for the vehicle back. You may not take the vehicle yourself: it is returned voluntarily under a return record, or through a court and a bailiff (kohtutäitur). The immobiliser is not used for debt collection.',
    checkRegister: 'The buyer is entered in the traffic register (Transpordiamet) as responsible user (vastutav kasutaja); the seller remains the owner.',
    checkInsurance: 'Compulsory motor insurance (liikluskindlustus) taken out by the buyer is in force from the handover date, and the seller is named as beneficiary on the comprehensive (kasko) policy.',
    afterPaid:
      'Ownership passed to the buyer on the day of the last payment. Within 5 working days the parties file a joint application with Transpordiamet to register the buyer as owner, or the seller reports the transfer and the buyer applies for the change.',
    terminationHint:
      'Record this when you have withdrawn from the contract and the vehicle has been returned to you (voluntarily or through a court and a bailiff), or when you and the buyer have agreed to end the sale. Instalment invoices and reminders stop. This cannot be undone.',
    reasonRepossessed: 'The seller withdrew from the contract and the vehicle was returned',
    settlement:
      'RAHTIS does not calculate or carry out the settlement. The final settlement (lõpparveldus) under clause 9.6 of the contract is made between the parties; a dispute is decided by a court. How VAT is handled on the return (credit invoice or resale) is agreed with an accountant. The buyer applies to be removed from the traffic register as responsible user within 5 working days of the return.',
  },
  sv: {
    intro:
      'Sälj din egen bil på avbetalning till ett kontrollerat åkeri eller köp en bil på avbetalning. RAHTIS upprättar ett avtal enligt estnisk lag (köp med äganderättsförbehåll, võlaõigusseadus § 233), en betalningsplan och fakturor i säljarens namn; köparen betalar direkt till säljarens konto.',
    introSeller:
      'Sälj en bil på avbetalning till ett kontrollerat åkeri. Lägg till bilen du vill sälja; vi kontrollerar uppgifterna, och när den har godkänts kan du publicera en annons. RAHTIS upprättar ett avtal enligt estnisk lag (köp med äganderättsförbehåll, võlaõigusseadus § 233), en betalningsplan och fakturor i säljarens namn; köparen betalar direkt till ditt konto.',
    notAllowed:
      'Varje kontrollerat estniskt företag som är registrerat i RAHTIS kan sälja fordon på avbetalning; köparen är alltid ett kontrollerat estniskt åkeri. Köpet görs av företagets huvudanvändare.',
    contract: 'Avbetalningsavtal (PDF, på estniska)',
    nextSteps:
      'Före överlämnandet: avtalet undertecknat, första fakturan betald, köparen införd i det estniska trafikregistret (liiklusregister, Transpordiamet) som ansvarig användare (vastutav kasutaja) och säljaren kvar som ägare – säljaren ansöker med köparens skriftliga samtycke inom 5 arbetsdagar från ändringen; köparen har tecknat obligatorisk trafikförsäkring (liikluskindlustus) från överlämnandedagen och säljaren står som förmånstagare i kaskoförsäkringen. Före yrkesmässig godstransport skaffar köparen en kopia av trafiktillståndet för bilen (tegevusloa ärakiri).',
    invoiceNote:
      'Fakturorna skickas som PDF. Om köparen är antecknad i handelsregistret (äriregister) som mottagare av e-fakturor och begär e-faktura (e-arve), måste säljaren skicka en maskinläsbar faktura från sitt eget ekonomiprogram – RAHTIS skapar inga e-fakturor.',
    thresholdsText:
      'Estnisk lag har inga färdiga gränser; de kommer från avtalet (punkt 9.1). Säljaren får börja avsluta köpet först när en betalning har varit försenad i minst 14 dagar och minst {tenth} (en delbetalning) eller {twentieth} (två eller flera) är försenat – antal försenade delbetalningar som krävs i det här köpet: {needed}. Därefter måste säljaren ge en skriftlig tilläggsfrist på minst 14 dagar; först när den har löpt ut får säljaren häva avtalet och kräva tillbaka bilen.',
    thresholdTitle: 'Avtalets gräns är nådd: {plate}',
    threshold:
      'De försenade delbetalningarna når gränsen i avtalets punkt 9.1. Nästa steg är en skriftlig tilläggsfrist på minst 14 dagar för betalning (täiendav tähtaeg, VÕS § 114). Först om den löper ut utan betalning får du kräva hela återstoden eller häva avtalet och kräva tillbaka fordonet. Du får inte själv ta fordonet: det lämnas tillbaka frivilligt med ett protokoll eller via domstol och exekutor (kohtutäitur). Startspärr används inte för indrivning.',
    checkRegister: 'Köparen är införd i trafikregistret (Transpordiamet) som ansvarig användare (vastutav kasutaja); säljaren är fortfarande ägare.',
    checkInsurance: 'Den obligatoriska trafikförsäkringen (liikluskindlustus) som köparen har tecknat gäller från överlämnandedagen, och säljaren står som förmånstagare i kaskoförsäkringen.',
    afterPaid:
      'Äganderätten övergick till köparen den dag den sista betalningen kom in. Inom 5 arbetsdagar lämnar parterna en gemensam ansökan till Transpordiamet om att köparen registreras som ägare, eller så anmäler säljaren överlåtelsen och köparen ansöker om ändringen.',
    terminationHint:
      'Registrera detta när du har hävt avtalet och fordonet har lämnats tillbaka till dig (frivilligt eller via domstol och exekutor), eller när du och köparen har kommit överens om att avsluta köpet. Fakturor för delbetalningar och påminnelser upphör. Det går inte att ångra.',
    reasonRepossessed: 'Säljaren har hävt avtalet och fordonet har lämnats tillbaka',
    settlement:
      'RAHTIS beräknar eller genomför inte avräkningen. Slutavräkningen (lõpparveldus) enligt avtalets punkt 9.6 görs mellan parterna; en tvist avgörs av domstol. Hur momsen hanteras vid återlämnandet (kreditfaktura eller återförsäljning) bestäms tillsammans med en redovisare. Köparen ansöker om att strykas ur trafikregistret som ansvarig användare inom 5 arbetsdagar från återlämnandet.',
  },
  et: {
    intro:
      'Müüge oma veok järelmaksuga kontrollitud veoettevõtjale või ostke veok järelmaksuga. RAHTIS koostab Eesti õiguse kohase lepingu (omandireservatsiooniga müügileping, võlaõigusseadus § 233), maksegraafiku ja arved müüja nimel; ostja tasub otse müüja kontole.',
    introSeller:
      'Müüge veok järelmaksuga kontrollitud veoettevõtjale. Lisage müüdav veok; kontrollime selle andmed ja pärast heakskiitmist saate avaldada müügikuulutuse. RAHTIS koostab Eesti õiguse kohase lepingu (omandireservatsiooniga müügileping, võlaõigusseadus § 233), maksegraafiku ja arved müüja nimel; ostja tasub otse teie kontole.',
    notAllowed:
      'Järelmaksuga saab tehnikat müüa iga RAHTISes registreeritud ja kontrollitud Eesti ettevõte; ostja on alati kontrollitud Eesti veoettevõtja. Tehingu teeb ettevõtte peakasutaja.',
    contract: 'Järelmaksuga müügi leping (PDF)',
    nextSteps:
      'Enne üleandmist: leping allkirjastatud, esimene arve tasutud, ostja kantud liiklusregistrisse (Transpordiamet) vastutava kasutajana ja müüja jätkuvalt omanikuna – taotluse esitab müüja ostja kirjalikul nõusolekul viie tööpäeva jooksul andmete muutumisest; ostja on sõlminud kohustusliku liikluskindlustuse lepingu alates üleandmise päevast ja kaskokindlustuses on müüja märgitud soodustatud isikuks. Enne tasulist veosevedu taotleb ostja sõidukile tegevusloa ärakirja.',
    invoiceNote:
      'Arved saadetakse PDF-vormingus. Kui ostja on äriregistris märgitud e-arve vastuvõtjaks ja nõuab e-arvet, peab müüja saatma masintöödeldava arve oma raamatupidamistarkvarast – RAHTIS e-arveid ei koosta.',
    thresholdsText:
      'Eesti seadus valmis lävesid ette ei näe; need tulenevad lepingust (punkt 9.1). Müüja võib asuda tehingut lõpetama alles siis, kui makse on olnud vähemalt 14 päeva hilinenud ja hilinenud on vähemalt {tenth} (üks osamakse) või {twentieth} (kaks või rohkem osamakset) – selles tehingus tähendab see {needed} osamakse hilinemist. Seejärel peab müüja andma kirjaliku täiendava tähtaja vähemalt 14 päeva; alles pärast selle möödumist võib müüja lepingust taganeda ja nõuda veoki tagastamist.',
    thresholdTitle: 'Lepinguline lävi on täitunud: {plate}',
    threshold:
      'Hilinenud osamaksed täidavad lepingu punkti 9.1 läve. Järgmine samm on kirjalik täiendav tähtaeg tasumiseks, vähemalt 14 päeva (VÕS § 114). Alles siis, kui see möödub tasumata, võite nõuda kogu jäägi tasumist või lepingust taganeda ja nõuda sõiduki tagastamist. Sõidukit ei tohi ise ära võtta: see tagastatakse vabatahtlikult akti alusel või kohtu ja kohtutäituri kaudu. Käivitustõket võla sissenõudmiseks ei kasutata.',
    checkRegister: 'Ostja on kantud liiklusregistrisse (Transpordiamet) vastutava kasutajana, müüja on jätkuvalt omanik.',
    checkInsurance: 'Ostja sõlmitud kohustuslik liikluskindlustus kehtib üleandmise päevast ja kaskokindlustuses on müüja märgitud soodustatud isikuks.',
    afterPaid:
      'Omand läks ostjale üle viimase makse laekumise päeval. Pooled esitavad viie tööpäeva jooksul Transpordiametile ühise taotluse ostja kandmiseks omanikuna või teatab müüja võõrandamisest ja ostja esitab taotluse andmete muutmiseks.',
    terminationHint:
      'Märkige tehing lõppenuks, kui olete lepingust taganenud ja sõiduk on teile tagastatud (vabatahtlikult või kohtu ja kohtutäituri kaudu) või kui olete ostjaga kokku leppinud tehingu lõpetamises. Osamaksete arved ja meeldetuletused lõpevad. Märget ei saa tagasi võtta.',
    reasonRepossessed: 'Müüja taganes lepingust ja sõiduk on tagastatud',
    settlement:
      'RAHTIS lõpparveldust ei arvuta ega tee. Lepingu punkti 9.6 kohane lõpparveldus tehakse poolte vahel; vaidluse lahendab kohus. Tagastamise käibemaksu vormistus (kreeditarve või tagasimüük) otsustatakse koos raamatupidajaga. Ostja taotleb enda kustutamist liiklusregistrist vastutava kasutajana viie tööpäeva jooksul tagastamisest.',
  },
  lv: {
    intro:
      'Pārdodiet savu automašīnu uz nomaksu pārbaudītam pārvadātājam vai iegādājieties automašīnu uz nomaksu. RAHTIS sagatavo līgumu saskaņā ar Igaunijas tiesībām (pirkums ar īpašuma tiesību paturēšanu, võlaõigusseadus § 233), maksājumu grafiku un rēķinus pārdevēja vārdā; pircējs maksā tieši uz pārdevēja kontu.',
    introSeller:
      'Pārdodiet automašīnu uz nomaksu pārbaudītam pārvadātājam. Pievienojiet pārdodamo automašīnu; mēs pārbaudīsim tās datus, un pēc apstiprināšanas varēsiet publicēt sludinājumu. RAHTIS sagatavo līgumu saskaņā ar Igaunijas tiesībām (pirkums ar īpašuma tiesību paturēšanu, võlaõigusseadus § 233), maksājumu grafiku un rēķinus pārdevēja vārdā; pircējs maksā tieši uz jūsu kontu.',
    notAllowed:
      'Tehniku uz nomaksu var pārdot jebkurš RAHTIS reģistrēts un pārbaudīts Igaunijas uzņēmums; pircējs vienmēr ir pārbaudīts Igaunijas pārvadātājs. Darījumu noformē uzņēmuma galvenais lietotājs.',
    contract: 'Nomaksas pirkuma līgums (PDF, igauņu valodā)',
    nextSteps:
      'Pirms nodošanas: līgums parakstīts, pirmais rēķins samaksāts, pircējs ierakstīts Igaunijas satiksmes reģistrā (liiklusregister, Transpordiamet) kā atbildīgais lietotājs (vastutav kasutaja), bet pārdevējs joprojām ir īpašnieks – iesniegumu iesniedz pārdevējs ar pircēja rakstveida piekrišanu 5 darbdienu laikā pēc izmaiņām; pircējs ir noslēdzis obligāto transportlīdzekļa apdrošināšanu (liikluskindlustus) no nodošanas dienas, un KASKO polisē pārdevējs norādīts kā labuma guvējs. Pirms komercpārvadājumiem pircējs saņem automašīnai darbības atļaujas kopiju (tegevusloa ärakiri).',
    invoiceNote:
      'Rēķinus nosūta PDF formātā. Ja pircējs komercreģistrā (äriregister) ir atzīmēts kā e-rēķinu saņēmējs un pieprasa e-rēķinu (e-arve), pārdevējam jānosūta mašīnlasāms rēķins no savas grāmatvedības programmas – RAHTIS e-rēķinus nesagatavo.',
    thresholdsText:
      'Igaunijas likumā gatavu sliekšņu nav; tie izriet no līguma (9.1. punkts). Pārdevējs var sākt darījuma izbeigšanu tikai tad, ja maksājums kavēts vismaz 14 dienas un nokavēti ir vismaz {tenth} (viens maksājums) vai {twentieth} (divi vai vairāk maksājumi) – šajā darījumā tam vajadzīgais nokavēto maksājumu skaits: {needed}. Pēc tam pārdevējam rakstveidā jādod papildu termiņš, vismaz 14 dienas; tikai pēc tā beigām pārdevējs var atkāpties no līguma un prasīt automašīnas atdošanu.',
    thresholdTitle: 'Līguma slieksnis sasniegts: {plate}',
    threshold:
      'Nokavētie maksājumi sasniedz līguma 9.1. punkta slieksni. Nākamais solis ir rakstveida papildu termiņš samaksai, vismaz 14 dienas (täiendav tähtaeg, VÕS § 114). Tikai tad, ja tas paiet bez samaksas, varat prasīt visu atlikumu vai atkāpties no līguma un prasīt transportlīdzekļa atdošanu. Transportlīdzekli nedrīkst paņemt pašam: to atdod labprātīgi ar aktu vai ar tiesas un tiesu izpildītāja (kohtutäitur) starpniecību. Iedarbināšanas bloķēšanu parāda piedziņai neizmanto.',
    checkRegister: 'Pircējs ir ierakstīts satiksmes reģistrā (Transpordiamet) kā atbildīgais lietotājs (vastutav kasutaja); pārdevējs joprojām ir īpašnieks.',
    checkInsurance: 'Pircēja noslēgtā obligātā transportlīdzekļa apdrošināšana (liikluskindlustus) ir spēkā no nodošanas dienas, un KASKO polisē pārdevējs norādīts kā labuma guvējs.',
    afterPaid:
      'Īpašuma tiesības pārgāja pircējam pēdējā maksājuma saņemšanas dienā. Puses 5 darbdienu laikā iesniedz Transpordiamet kopīgu iesniegumu par pircēja reģistrāciju īpašnieka statusā, vai arī pārdevējs paziņo par atsavināšanu un pircējs iesniedz iesniegumu par datu maiņu.',
    terminationHint:
      'Reģistrējiet darījuma izbeigšanos, kad esat atkāpies no līguma un transportlīdzeklis jums ir atdots (labprātīgi vai ar tiesas un tiesu izpildītāja starpniecību) vai kad esat ar pircēju vienojušies izbeigt darījumu. Maksājumu rēķini un atgādinājumi tiek pārtraukti. Atzīmi nevar atsaukt.',
    reasonRepossessed: 'Pārdevējs atkāpās no līguma, un transportlīdzeklis ir atdots',
    settlement:
      'RAHTIS neaprēķina un neveic norēķinu. Galīgo norēķinu (lõpparveldus) saskaņā ar līguma 9.6. punktu puses veic savā starpā; strīdu izšķir tiesa. PVN noformēšanu, atdodot transportlīdzekli (kredītrēķins vai atpakaļpārdošana), saskaņo ar grāmatvedi. Pircējs 5 darbdienu laikā pēc atdošanas lūdz svītrot sevi no satiksmes reģistra kā atbildīgo lietotāju.',
  },
  lt: {
    intro:
      'Parduokite savo sunkvežimį išsimokėtinai patikrintam vežėjui arba pirkite sunkvežimį išsimokėtinai. RAHTIS parengia sutartį pagal Estijos teisę (pirkimas–pardavimas su nuosavybės teisės išlaikymu, võlaõigusseadus § 233), mokėjimų grafiką ir sąskaitas pardavėjo vardu; pirkėjas moka tiesiai į pardavėjo sąskaitą.',
    introSeller:
      'Parduokite sunkvežimį išsimokėtinai patikrintam vežėjui. Pridėkite parduodamą sunkvežimį; patikrinsime jo duomenis, o jį patvirtinus galėsite paskelbti skelbimą. RAHTIS parengia sutartį pagal Estijos teisę (pirkimas–pardavimas su nuosavybės teisės išlaikymu, võlaõigusseadus § 233), mokėjimų grafiką ir sąskaitas pardavėjo vardu; pirkėjas moka tiesiai į jūsų sąskaitą.',
    notAllowed:
      'Techniką išsimokėtinai gali parduoti kiekviena RAHTIS užregistruota ir patikrinta Estijos įmonė; pirkėjas visada yra patikrintas Estijos vežėjas. Sandorį sudaro pagrindinis įmonės naudotojas.',
    contract: 'Pirkimo išsimokėtinai sutartis (PDF, estų kalba)',
    nextSteps:
      'Iki perdavimo: sutartis pasirašyta, pirmoji sąskaita apmokėta, pirkėjas įrašytas į Estijos eismo registrą (liiklusregister, Transpordiamet) kaip atsakingas naudotojas (vastutav kasutaja), o pardavėjas lieka savininku – prašymą pateikia pardavėjas su rašytiniu pirkėjo sutikimu per 5 darbo dienas nuo pasikeitimo; pirkėjas yra sudaręs privalomąjį transporto priemonės draudimą (liikluskindlustus) nuo perdavimo dienos, o KASKO draudime pardavėjas nurodytas naudos gavėju. Prieš veždamas krovinius už atlygį pirkėjas gauna sunkvežimiui veiklos licencijos kopiją (tegevusloa ärakiri).',
    invoiceNote:
      'Sąskaitos siunčiamos PDF formatu. Jei pirkėjas verslo registre (äriregister) pažymėtas kaip e. sąskaitų gavėjas ir reikalauja e. sąskaitos (e-arve), pardavėjas turi išsiųsti kompiuterio skaitomą sąskaitą iš savo apskaitos programos – RAHTIS e. sąskaitų nerengia.',
    thresholdsText:
      'Estijos įstatymas ribų nenustato; jos kyla iš sutarties (9.1 punktas). Pardavėjas gali pradėti nutraukti sandorį tik tada, kai mokėjimas vėluoja bent 14 dienų ir vėluoja bent {tenth} (viena įmoka) arba {twentieth} (dvi ar daugiau įmokų) – šiame sandoryje tam reikalingas vėluojančių įmokų skaičius: {needed}. Tada pardavėjas privalo raštu duoti papildomą bent 14 dienų terminą; tik jam pasibaigus pardavėjas gali atsisakyti sutarties ir reikalauti grąžinti sunkvežimį.',
    thresholdTitle: 'Pasiekta sutarties riba: {plate}',
    threshold:
      'Vėluojančios įmokos pasiekė sutarties 9.1 punkto ribą. Kitas žingsnis – rašytinis papildomas bent 14 dienų terminas sumokėti (täiendav tähtaeg, VÕS § 114). Tik jam pasibaigus be mokėjimo galite reikalauti viso likučio arba atsisakyti sutarties ir reikalauti grąžinti transporto priemonę. Pasiimti transporto priemonės patys negalite: ji grąžinama savanoriškai pagal aktą arba per teismą ir antstolį (kohtutäitur). Užvedimo blokavimas skolai išieškoti nenaudojamas.',
    checkRegister: 'Pirkėjas įrašytas į eismo registrą (Transpordiamet) kaip atsakingas naudotojas (vastutav kasutaja); pardavėjas lieka savininku.',
    checkInsurance: 'Pirkėjo sudarytas privalomasis transporto priemonės draudimas (liikluskindlustus) galioja nuo perdavimo dienos, o KASKO draudime pardavėjas nurodytas naudos gavėju.',
    afterPaid:
      'Nuosavybės teisė perėjo pirkėjui paskutinio mokėjimo gavimo dieną. Per 5 darbo dienas šalys pateikia Transpordiamet bendrą prašymą įregistruoti pirkėją savininku arba pardavėjas praneša apie perleidimą, o pirkėjas pateikia prašymą pakeisti duomenis.',
    terminationHint:
      'Pažymėkite sandorio pabaigą, kai atsisakėte sutarties ir transporto priemonė jums grąžinta (savanoriškai arba per teismą ir antstolį) arba kai su pirkėju susitarėte nutraukti sandorį. Įmokų sąskaitos ir priminimai nebesiunčiami. Žymos atšaukti negalima.',
    reasonRepossessed: 'Pardavėjas atsisakė sutarties, transporto priemonė grąžinta',
    settlement:
      'RAHTIS galutinio atsiskaitymo neskaičiuoja ir neatlieka. Galutinį atsiskaitymą (lõpparveldus) pagal sutarties 9.6 punktą šalys atlieka tarpusavyje; ginčą sprendžia teismas. PVM įforminimas grąžinant (kreditinė sąskaita arba pardavimas atgal) sutariamas su buhalteriu. Pirkėjas per 5 darbo dienas nuo grąžinimo prašo išbraukti jį iš eismo registro kaip atsakingą naudotoją.',
  },
  pl: {
    intro:
      'Sprzedaj własny pojazd na raty sprawdzonemu przewoźnikowi albo kup pojazd na raty. RAHTIS przygotowuje umowę według prawa estońskiego (sprzedaż z zastrzeżeniem własności, võlaõigusseadus § 233), harmonogram płatności i faktury w imieniu sprzedawcy; kupujący płaci bezpośrednio na rachunek sprzedawcy.',
    introSeller:
      'Sprzedaj pojazd na raty sprawdzonemu przewoźnikowi. Dodaj pojazd, który chcesz sprzedać; sprawdzimy jego dane, a po zatwierdzeniu możesz opublikować ogłoszenie. RAHTIS przygotowuje umowę według prawa estońskiego (sprzedaż z zastrzeżeniem własności, võlaõigusseadus § 233), harmonogram płatności i faktury w imieniu sprzedawcy; kupujący płaci bezpośrednio na Twój rachunek.',
    notAllowed:
      'Sprzęt na raty może sprzedać każda sprawdzona estońska firma zarejestrowana w RAHTIS; kupującym jest zawsze sprawdzony estoński przewoźnik. Transakcję zawiera główny użytkownik firmy.',
    contract: 'Umowa sprzedaży na raty (PDF, po estońsku)',
    nextSteps:
      'Przed wydaniem: umowa podpisana, pierwsza faktura zapłacona, kupujący wpisany do estońskiego rejestru pojazdów (liiklusregister, Transpordiamet) jako użytkownik odpowiedzialny (vastutav kasutaja), a sprzedawca pozostaje właścicielem – wniosek składa sprzedawca za pisemną zgodą kupującego w ciągu 5 dni roboczych od zmiany; kupujący zawarł obowiązkowe ubezpieczenie OC (liikluskindlustus) od dnia wydania, a w polisie autocasco sprzedawca jest wskazany jako uposażony. Przed zarobkowym przewozem rzeczy kupujący uzyskuje dla pojazdu wypis z licencji (tegevusloa ärakiri).',
    invoiceNote:
      'Faktury są wysyłane w formacie PDF. Jeżeli kupujący jest oznaczony w rejestrze handlowym (äriregister) jako odbiorca e-faktur i żąda e-faktury (e-arve), sprzedawca musi wysłać fakturę w formie nadającej się do przetwarzania maszynowego ze swojego programu księgowego – RAHTIS nie tworzy e-faktur.',
    thresholdsText:
      'Prawo estońskie nie określa gotowych progów; wynikają one z umowy (pkt 9.1). Sprzedawca może przystąpić do zakończenia transakcji dopiero wtedy, gdy płatność jest opóźniona o co najmniej 14 dni, a zaległość wynosi co najmniej {tenth} (jedna rata) lub {twentieth} (dwie raty lub więcej) – w tej transakcji oznacza to liczbę zaległych rat: {needed}. Następnie sprzedawca musi wyznaczyć na piśmie dodatkowy termin, co najmniej 14 dni; dopiero po jego upływie może odstąpić od umowy i żądać zwrotu pojazdu.',
    thresholdTitle: 'Osiągnięto próg z umowy: {plate}',
    threshold:
      'Zaległe raty osiągnęły próg z pkt 9.1 umowy. Kolejny krok to pisemny dodatkowy termin na zapłatę, co najmniej 14 dni (täiendav tähtaeg, VÕS § 114). Dopiero gdy upłynie on bez zapłaty, możesz żądać całej pozostałej kwoty albo odstąpić od umowy i żądać zwrotu pojazdu. Pojazdu nie wolno zabrać samodzielnie: zwrot następuje dobrowolnie na podstawie protokołu albo przez sąd i komornika (kohtutäitur). Blokady rozruchu nie stosuje się do windykacji.',
    checkRegister: 'Kupujący jest wpisany do rejestru pojazdów (Transpordiamet) jako użytkownik odpowiedzialny (vastutav kasutaja); sprzedawca pozostaje właścicielem.',
    checkInsurance: 'Obowiązkowe ubezpieczenie OC (liikluskindlustus) zawarte przez kupującego obowiązuje od dnia wydania, a w polisie autocasco sprzedawca jest wskazany jako uposażony.',
    afterPaid:
      'Własność przeszła na kupującego w dniu wpływu ostatniej płatności. W ciągu 5 dni roboczych strony składają w Transpordiamet wspólny wniosek o wpisanie kupującego jako właściciela albo sprzedawca zgłasza zbycie, a kupujący składa wniosek o zmianę danych.',
    terminationHint:
      'Odnotuj zakończenie, gdy odstąpiłeś od umowy, a pojazd został Ci zwrócony (dobrowolnie albo przez sąd i komornika), albo gdy uzgodniłeś z kupującym zakończenie sprzedaży. Faktury za raty i przypomnienia przestają być wysyłane. Tej operacji nie można cofnąć.',
    reasonRepossessed: 'Sprzedawca odstąpił od umowy, pojazd został zwrócony',
    settlement:
      'RAHTIS nie oblicza ani nie przeprowadza rozliczenia. Rozliczenie końcowe (lõpparveldus) według pkt 9.6 umowy strony przeprowadzają między sobą; spór rozstrzyga sąd. Sposób ujęcia VAT przy zwrocie (faktura korygująca albo odsprzedaż) ustala się z księgowym. Kupujący w ciągu 5 dni roboczych od zwrotu wnosi o wykreślenie go z rejestru pojazdów jako użytkownika odpowiedzialnego.',
  },
  de: {
    intro:
      'Verkaufen Sie Ihren eigenen Lkw auf Raten an ein geprüftes Transportunternehmen oder kaufen Sie einen Lkw auf Raten. RAHTIS erstellt einen Vertrag nach estnischem Recht (Kauf unter Eigentumsvorbehalt, võlaõigusseadus § 233), den Zahlungsplan und die Rechnungen im Namen des Verkäufers; der Käufer zahlt direkt auf das Konto des Verkäufers.',
    introSeller:
      'Verkaufen Sie einen Lkw auf Raten an ein geprüftes Transportunternehmen. Fügen Sie das Fahrzeug hinzu, das Sie verkaufen möchten; wir prüfen die Angaben, und nach der Freigabe können Sie ein Angebot veröffentlichen. RAHTIS erstellt einen Vertrag nach estnischem Recht (Kauf unter Eigentumsvorbehalt, võlaõigusseadus § 233), den Zahlungsplan und die Rechnungen im Namen des Verkäufers; der Käufer zahlt direkt auf Ihr Konto.',
    notAllowed:
      'Fahrzeuge auf Raten verkaufen kann jedes geprüfte estnische Unternehmen, das bei RAHTIS registriert ist; Käufer ist immer ein geprüftes estnisches Transportunternehmen. Den Kauf schließt der Hauptnutzer des Unternehmens ab.',
    contract: 'Ratenkaufvertrag (PDF, auf Estnisch)',
    nextSteps:
      'Vor der Übergabe: Vertrag unterzeichnet, erste Rechnung bezahlt, der Käufer im estnischen Verkehrsregister (liiklusregister, Transpordiamet) als verantwortlicher Nutzer (vastutav kasutaja) eingetragen, der Verkäufer bleibt Eigentümer – den Antrag stellt der Verkäufer mit schriftlicher Zustimmung des Käufers innerhalb von 5 Arbeitstagen nach der Änderung; der Käufer hat die Kfz-Haftpflichtversicherung (liikluskindlustus) ab dem Übergabetag abgeschlossen, und in der Kaskoversicherung ist der Verkäufer als Begünstigter eingetragen. Vor dem gewerblichen Güterverkehr beschafft der Käufer für das Fahrzeug eine Abschrift der Lizenz (tegevusloa ärakiri).',
    invoiceNote:
      'Rechnungen werden als PDF versandt. Ist der Käufer im Handelsregister (äriregister) als Empfänger von E-Rechnungen vermerkt und verlangt eine E-Rechnung (e-arve), muss der Verkäufer eine maschinenlesbare Rechnung aus seiner eigenen Buchhaltungssoftware senden – RAHTIS erstellt keine E-Rechnungen.',
    thresholdsText:
      'Das estnische Recht kennt keine festen Schwellen; sie ergeben sich aus dem Vertrag (Ziffer 9.1). Der Verkäufer darf den Kauf erst dann beenden, wenn eine Zahlung seit mindestens 14 Tagen überfällig ist und mindestens {tenth} (eine Rate) oder {twentieth} (zwei oder mehr Raten) im Rückstand sind – erforderliche Zahl überfälliger Raten bei diesem Kauf: {needed}. Danach muss der Verkäufer schriftlich eine Nachfrist von mindestens 14 Tagen setzen; erst nach deren Ablauf darf er vom Vertrag zurücktreten und den Lkw herausverlangen.',
    thresholdTitle: 'Vertragliche Schwelle erreicht: {plate}',
    threshold:
      'Die überfälligen Raten erreichen die Schwelle nach Ziffer 9.1 des Vertrags. Der nächste Schritt ist eine schriftliche Nachfrist von mindestens 14 Tagen zur Zahlung (täiendav tähtaeg, VÕS § 114). Erst wenn sie ohne Zahlung abläuft, können Sie den gesamten Restbetrag verlangen oder vom Vertrag zurücktreten und das Fahrzeug herausverlangen. Sie dürfen das Fahrzeug nicht selbst an sich nehmen: Es wird freiwillig mit Protokoll zurückgegeben oder über Gericht und Gerichtsvollzieher (kohtutäitur). Eine Wegfahrsperre wird nicht zur Eintreibung von Forderungen eingesetzt.',
    checkRegister: 'Der Käufer ist im Verkehrsregister (Transpordiamet) als verantwortlicher Nutzer (vastutav kasutaja) eingetragen; der Verkäufer bleibt Eigentümer.',
    checkInsurance: 'Die vom Käufer abgeschlossene Kfz-Haftpflichtversicherung (liikluskindlustus) gilt ab dem Übergabetag, und in der Kaskoversicherung ist der Verkäufer als Begünstigter eingetragen.',
    afterPaid:
      'Das Eigentum ist am Tag des Eingangs der letzten Zahlung auf den Käufer übergegangen. Innerhalb von 5 Arbeitstagen stellen die Parteien bei Transpordiamet einen gemeinsamen Antrag auf Eintragung des Käufers als Eigentümer, oder der Verkäufer meldet die Veräußerung und der Käufer beantragt die Änderung.',
    terminationHint:
      'Erfassen Sie dies, wenn Sie vom Vertrag zurückgetreten sind und das Fahrzeug an Sie zurückgegeben wurde (freiwillig oder über Gericht und Gerichtsvollzieher) oder wenn Sie mit dem Käufer die Beendigung des Kaufs vereinbart haben. Ratenrechnungen und Erinnerungen enden. Der Eintrag kann nicht rückgängig gemacht werden.',
    reasonRepossessed: 'Der Verkäufer ist vom Vertrag zurückgetreten, das Fahrzeug wurde zurückgegeben',
    settlement:
      'RAHTIS berechnet die Abrechnung nicht und führt sie nicht durch. Die Schlussabrechnung (lõpparveldus) nach Ziffer 9.6 des Vertrags erfolgt zwischen den Parteien; über einen Streit entscheidet ein Gericht. Die umsatzsteuerliche Behandlung der Rückgabe (Gutschrift oder Rückverkauf) wird mit dem Buchhalter festgelegt. Der Käufer beantragt innerhalb von 5 Arbeitstagen nach der Rückgabe seine Löschung als verantwortlicher Nutzer im Verkehrsregister.',
  },
  ru: {
    intro:
      'Продайте свою машину в рассрочку проверенному перевозчику или купите машину в рассрочку. RAHTIS готовит договор по эстонскому праву (продажа с сохранением права собственности, võlaõigusseadus § 233), график платежей и счета от имени продавца; покупатель платит напрямую на счёт продавца.',
    introSeller:
      'Продайте машину в рассрочку проверенному перевозчику. Добавьте машину, которую хотите продать: мы проверим её данные, и после одобрения вы сможете опубликовать объявление. RAHTIS готовит договор по эстонскому праву (продажа с сохранением права собственности, võlaõigusseadus § 233), график платежей и счета от имени продавца; покупатель платит напрямую на ваш счёт.',
    notAllowed:
      'Продать технику в рассрочку может любая проверенная эстонская компания, зарегистрированная в RAHTIS; покупатель — всегда проверенный эстонский перевозчик. Сделку оформляет главный пользователь компании.',
    contract: 'Договор продажи в рассрочку (PDF, на эстонском)',
    nextSteps:
      'До передачи: договор подписан, первый счёт оплачен, покупатель внесён в эстонский регистр движения (liiklusregister, Transpordiamet) как ответственный пользователь (vastutav kasutaja), а продавец остаётся собственником — заявление подаёт продавец с письменного согласия покупателя в течение 5 рабочих дней с изменения; покупатель оформил обязательное дорожное страхование (liikluskindlustus) с даты передачи, а в полисе каско продавец указан выгодоприобретателем. До платных перевозок покупатель получает на машину копию лицензии (tegevusloa ärakiri).',
    invoiceNote:
      'Счета отправляются в PDF. Если покупатель отмечен в коммерческом регистре (äriregister) как получатель электронных счетов и требует электронный счёт (e-arve), продавец должен отправить машиночитаемый счёт из своей бухгалтерской программы — RAHTIS электронных счетов не делает.',
    thresholdsText:
      'Эстонский закон готовых порогов не задаёт: они записаны в договоре (п. 9.1). Продавец может начать прекращение сделки, только если платёж просрочен не менее 14 дней и просрочено не меньше {tenth} (один платёж) или {twentieth} (два платежа и больше); в этой сделке — просроченных платежей: {needed}. После этого продавец обязан письменно дать дополнительный срок не короче 14 дней, и только когда он истёк, может отказаться от договора и потребовать машину назад.',
    thresholdTitle: 'Достигнут порог договора: {plate}',
    threshold:
      'Просроченные платежи достигли порога п. 9.1 договора. Следующий шаг — письменный дополнительный срок для оплаты не короче 14 дней (täiendav tähtaeg, VÕS § 114). Только если он истёк без оплаты, вы можете потребовать весь остаток либо отказаться от договора и потребовать вернуть машину. Забирать машину самому нельзя: её возвращают добровольно по акту либо через суд и судебного исполнителя (kohtutäitur). Блокировка запуска двигателя для взыскания не применяется.',
    checkRegister: 'Покупатель внесён в регистр движения (Transpordiamet) как ответственный пользователь (vastutav kasutaja), продавец остаётся собственником.',
    checkInsurance: 'Обязательное дорожное страхование (liikluskindlustus), оформленное покупателем, действует с даты передачи, а в полисе каско продавец указан выгодоприобретателем.',
    afterPaid:
      'Право собственности перешло к покупателю в день поступления последнего платежа. В течение 5 рабочих дней стороны подают в Transpordiamet общее заявление о записи покупателя собственником, либо продавец сообщает об отчуждении, а покупатель подаёт заявление об изменении данных.',
    terminationHint:
      'Отметьте прекращение сделки, когда вы отказались от договора и машина вам возвращена (добровольно либо через суд и судебного исполнителя) или когда вы договорились с покупателем прекратить продажу. Счета на платежи и напоминания прекратятся. Отменить отметку нельзя.',
    reasonRepossessed: 'Продавец отказался от договора, машина возвращена',
    settlement:
      'RAHTIS не считает и не проводит взаиморасчёт. Окончательный расчёт (lõpparveldus) по п. 9.6 договора стороны проводят между собой; спор решает суд. Как оформить НДС при возврате (кредит-счёт или обратная продажа), решают с бухгалтером. Покупатель в течение 5 рабочих дней после возврата просит исключить его из регистра движения как ответственного пользователя.',
  },
  ro: {
    intro:
      'Vindeți propriul camion cu plata în rate unui transportator verificat sau cumpărați un camion în rate. RAHTIS întocmește un contract conform dreptului estonian (vânzare cu rezerva dreptului de proprietate, võlaõigusseadus § 233), graficul de plăți și facturile în numele vânzătorului; cumpărătorul plătește direct în contul vânzătorului.',
    introSeller:
      'Vindeți un camion cu plata în rate unui transportator verificat. Adăugați vehiculul pe care doriți să îl vindeți; îi verificăm datele, iar după aprobare puteți publica un anunț. RAHTIS întocmește un contract conform dreptului estonian (vânzare cu rezerva dreptului de proprietate, võlaõigusseadus § 233), graficul de plăți și facturile în numele vânzătorului; cumpărătorul plătește direct în contul dumneavoastră.',
    notAllowed:
      'Orice firmă estoniană verificată, înregistrată în RAHTIS, poate vinde echipamente în rate; cumpărătorul este întotdeauna un transportator estonian verificat. Vânzarea o încheie utilizatorul principal al firmei.',
    contract: 'Contract de vânzare în rate (PDF, în estonă)',
    nextSteps:
      'Înainte de predare: contractul semnat, prima factură plătită, cumpărătorul înscris în registrul de circulație estonian (liiklusregister, Transpordiamet) ca utilizator responsabil (vastutav kasutaja), vânzătorul rămânând proprietar – cererea o depune vânzătorul cu acordul scris al cumpărătorului, în 5 zile lucrătoare de la modificare; cumpărătorul a încheiat asigurarea obligatorie de răspundere civilă auto (liikluskindlustus) de la data predării, iar în polița casco vânzătorul este trecut ca beneficiar. Înainte de transportul de mărfuri contra cost, cumpărătorul obține pentru vehicul copia licenței (tegevusloa ärakiri).',
    invoiceNote:
      'Facturile se trimit în format PDF. Dacă cumpărătorul este marcat în registrul comerțului (äriregister) ca destinatar de facturi electronice și cere o factură electronică (e-arve), vânzătorul trebuie să trimită o factură prelucrabilă automat din propriul program de contabilitate – RAHTIS nu emite facturi electronice.',
    thresholdsText:
      'Legea estoniană nu stabilește praguri; ele rezultă din contract (punctul 9.1). Vânzătorul poate începe încetarea vânzării numai după ce o plată este restantă de cel puțin 14 zile și suma restantă este de cel puțin {tenth} (o rată) sau {twentieth} (două sau mai multe rate) – în această tranzacție, numărul de rate restante necesar este {needed}. Apoi vânzătorul trebuie să acorde în scris un termen suplimentar de cel puțin 14 zile; abia după expirarea lui poate denunța contractul și cere restituirea camionului.',
    thresholdTitle: 'Pragul din contract a fost atins: {plate}',
    threshold:
      'Ratele restante ating pragul de la punctul 9.1 din contract. Pasul următor este un termen suplimentar scris de cel puțin 14 zile pentru plată (täiendav tähtaeg, VÕS § 114). Numai dacă acesta expiră fără plată puteți cere întregul rest sau puteți denunța contractul și cere restituirea vehiculului. Nu puteți lua singur vehiculul: acesta se restituie de bunăvoie, pe bază de proces-verbal, sau prin instanță și executor judecătoresc (kohtutäitur). Imobilizatorul nu se folosește pentru recuperarea datoriilor.',
    checkRegister: 'Cumpărătorul este înscris în registrul de circulație (Transpordiamet) ca utilizator responsabil (vastutav kasutaja); vânzătorul rămâne proprietar.',
    checkInsurance: 'Asigurarea obligatorie de răspundere civilă auto (liikluskindlustus) încheiată de cumpărător este valabilă de la data predării, iar în polița casco vânzătorul este trecut ca beneficiar.',
    afterPaid:
      'Proprietatea a trecut la cumpărător în ziua încasării ultimei plăți. În 5 zile lucrătoare părțile depun la Transpordiamet o cerere comună de înscriere a cumpărătorului ca proprietar sau vânzătorul anunță înstrăinarea, iar cumpărătorul cere modificarea datelor.',
    terminationHint:
      'Înregistrați încetarea după ce ați denunțat contractul și vehiculul v-a fost restituit (de bunăvoie sau prin instanță și executor judecătoresc) ori după ce ați convenit cu cumpărătorul încetarea vânzării. Facturile pentru rate și notificările se opresc. Înregistrarea nu poate fi anulată.',
    reasonRepossessed: 'Vânzătorul a denunțat contractul, iar vehiculul a fost restituit',
    settlement:
      'RAHTIS nu calculează și nu efectuează decontarea. Decontarea finală (lõpparveldus) potrivit punctului 9.6 din contract se face între părți; litigiul îl soluționează instanța. Tratamentul TVA la restituire (factură de stornare sau revânzare) se stabilește cu contabilul. Cumpărătorul cere, în 5 zile lucrătoare de la restituire, radierea sa din registrul de circulație ca utilizator responsabil.',
  },
  nl: {
    intro:
      'Verkoop je eigen vrachtwagen op afbetaling aan een geverifieerde vervoerder, of koop er een op afbetaling. RAHTIS stelt een overeenkomst naar Ests recht op (koop met eigendomsvoorbehoud, võlaõigusseadus § 233), het betalingsschema en de facturen op naam van de verkoper; de koper betaalt rechtstreeks op de rekening van de verkoper.',
    introSeller:
      'Verkoop een vrachtwagen op afbetaling aan een geverifieerde vervoerder. Voeg het voertuig toe dat je wilt verkopen; wij controleren de gegevens, en na goedkeuring kun je een advertentie publiceren. RAHTIS stelt een overeenkomst naar Ests recht op (koop met eigendomsvoorbehoud, võlaõigusseadus § 233), het betalingsschema en de facturen op naam van de verkoper; de koper betaalt rechtstreeks op jouw rekening.',
    notAllowed:
      'Elk geverifieerd Ests bedrijf dat in RAHTIS is geregistreerd, kan materieel op afbetaling verkopen; de koper is altijd een geverifieerde Estse vervoerder. De verkoop wordt gedaan door de hoofdgebruiker van het bedrijf.',
    contract: 'Overeenkomst van koop op afbetaling (pdf, in het Ests)',
    nextSteps:
      'Vóór de overdracht: overeenkomst ondertekend, eerste factuur betaald, de koper ingeschreven in het Estse verkeersregister (liiklusregister, Transpordiamet) als verantwoordelijke gebruiker (vastutav kasutaja) terwijl de verkoper eigenaar blijft – de verkoper dient de aanvraag in met schriftelijke toestemming van de koper binnen 5 werkdagen na de wijziging; de verplichte motorrijtuigenverzekering (liikluskindlustus) door de koper afgesloten vanaf de dag van overdracht, en de verkoper als begunstigde vermeld op de cascopolis (kasko). Voordat de koper goederen tegen betaling vervoert, verkrijgt hij een afschrift van zijn vergunning voor het voertuig (tegevusloa ärakiri).',
    invoiceNote:
      'Facturen worden als pdf verstuurd. Staat de koper in het handelsregister (äriregister) vermeld als ontvanger van e-facturen en vraagt hij om een e-factuur (e-arve), dan moet de verkoper een machineleesbare factuur sturen vanuit zijn eigen boekhoudsoftware – RAHTIS maakt geen e-facturen.',
    thresholdsText:
      'De Estse wet kent geen standaarddrempels; die komen uit de overeenkomst (artikel 9.1). De verkoper mag pas beginnen de koop te beëindigen nadat een betaling ten minste 14 dagen achterstallig is en ten minste {tenth} (één termijn) of {twentieth} (twee of meer) achterstallig is – in deze verkoop: benodigde achterstallige termijnen – {needed}. De verkoper moet dan schriftelijk een aanvullende termijn van ten minste 14 dagen geven; pas nadat die is verstreken, mag de verkoper de overeenkomst ontbinden en de vrachtwagen terugvragen.',
    thresholdTitle: 'Contractuele drempel bereikt: {plate}',
    threshold:
      'De achterstallige termijnen halen de drempel van artikel 9.1 van de overeenkomst. De volgende stap is een schriftelijke aanvullende betalingstermijn van ten minste 14 dagen (täiendav tähtaeg, VÕS § 114). Pas als die onbetaald verstrijkt, mag je het hele restant opeisen of de overeenkomst ontbinden en het voertuig terugvragen. Je mag het voertuig niet zelf meenemen: het wordt vrijwillig teruggegeven met een proces-verbaal van teruggave, of via de rechter en een gerechtsdeurwaarder (kohtutäitur). De startonderbreker wordt niet gebruikt voor het innen van schulden.',
    checkRegister: 'De koper is in het verkeersregister (Transpordiamet) ingeschreven als verantwoordelijke gebruiker (vastutav kasutaja); de verkoper blijft eigenaar.',
    checkInsurance: 'De verplichte motorrijtuigenverzekering (liikluskindlustus), afgesloten door de koper, is vanaf de dag van overdracht van kracht, en de verkoper staat als begunstigde vermeld op de cascopolis (kasko).',
    afterPaid:
      'De eigendom ging over op de koper op de dag van de laatste betaling. Binnen 5 werkdagen dienen de partijen een gezamenlijke aanvraag in bij Transpordiamet om de koper als eigenaar in te schrijven, of meldt de verkoper de overdracht en vraagt de koper de wijziging aan.',
    terminationHint:
      'Leg dit vast wanneer je de overeenkomst hebt ontbonden en het voertuig aan je is teruggegeven (vrijwillig of via de rechter en een gerechtsdeurwaarder), of wanneer jij en de koper hebben afgesproken de verkoop te beëindigen. Termijnfacturen en herinneringen stoppen. Dit kan niet ongedaan worden gemaakt.',
    reasonRepossessed: 'De verkoper heeft de overeenkomst ontbonden en het voertuig is teruggegeven',
    settlement:
      'RAHTIS berekent de afrekening niet en voert die ook niet uit. De eindafrekening (lõpparveldus) volgens artikel 9.6 van de overeenkomst wordt tussen de partijen gemaakt; over een geschil beslist de rechter. Hoe de btw bij de teruggave wordt behandeld (creditfactuur of doorverkoop), spreek je af met een boekhouder. De koper vraagt binnen 5 werkdagen na de teruggave aan om als verantwoordelijke gebruiker uit het verkeersregister te worden geschrapt.',
  },
  fr: {
    intro:
      'Vendez votre propre camion à tempérament à un transporteur vérifié, ou achetez-en un à tempérament. RAHTIS établit un contrat de droit estonien (vente avec réserve de propriété, võlaõigusseadus § 233), l’échéancier et les factures au nom du vendeur ; l’acheteur paie directement sur le compte du vendeur.',
    introSeller:
      'Vendez un camion à tempérament à un transporteur vérifié. Ajoutez le véhicule que vous souhaitez vendre ; nous vérifions ses données et, une fois qu’il est validé, vous pouvez publier une annonce. RAHTIS établit un contrat de droit estonien (vente avec réserve de propriété, võlaõigusseadus § 233), l’échéancier et les factures au nom du vendeur ; l’acheteur paie directement sur votre compte.',
    notAllowed:
      'Toute entreprise estonienne vérifiée inscrite sur RAHTIS peut vendre du matériel à tempérament ; l’acheteur est toujours un transporteur estonien vérifié. La vente est réalisée par l’utilisateur principal de l’entreprise.',
    contract: 'Contrat de vente à tempérament (PDF, en estonien)',
    nextSteps:
      'Avant la remise : contrat signé, première facture payée, l’acheteur inscrit au registre estonien de la circulation (liiklusregister, Transpordiamet) comme utilisateur responsable (vastutav kasutaja), le vendeur restant propriétaire – le vendeur dépose la demande avec le consentement écrit de l’acheteur dans les 5 jours ouvrables suivant le changement ; l’assurance automobile obligatoire (liikluskindlustus) souscrite par l’acheteur à compter de la date de remise, et le vendeur désigné comme bénéficiaire sur la police tous risques (kasko). Avant de transporter des marchandises pour compte d’autrui, l’acheteur obtient une copie de sa licence d’exploitation pour le véhicule (tegevusloa ärakiri).',
    invoiceNote:
      'Les factures sont envoyées en PDF. Si l’acheteur est indiqué au registre du commerce (äriregister) comme destinataire de factures électroniques et demande une facture électronique (e-arve), le vendeur doit envoyer une facture lisible par machine depuis son propre logiciel comptable – RAHTIS ne produit pas de factures électroniques.',
    thresholdsText:
      'Le droit estonien ne fixe pas de seuils par défaut ; ils découlent du contrat (article 9.1). Le vendeur ne peut engager la fin de la vente qu’après qu’un paiement est en retard d’au moins 14 jours et qu’au moins {tenth} (une échéance) ou {twentieth} (deux ou plus) est impayé – dans cette vente : échéances en retard nécessaires – {needed}. Le vendeur doit ensuite accorder par écrit un délai supplémentaire d’au moins 14 jours ; ce n’est qu’à son expiration qu’il peut résoudre le contrat et demander la restitution du camion.',
    thresholdTitle: 'Seuil contractuel atteint : {plate}',
    threshold:
      'Les échéances en retard atteignent le seuil de l’article 9.1 du contrat. L’étape suivante est un délai supplémentaire de paiement écrit d’au moins 14 jours (täiendav tähtaeg, VÕS § 114). Ce n’est que s’il expire sans paiement que vous pouvez exiger la totalité du solde ou résoudre le contrat et demander la restitution du véhicule. Vous ne pouvez pas reprendre le véhicule vous-même : il est restitué volontairement avec un procès-verbal de restitution, ou par voie judiciaire et par un huissier de justice (kohtutäitur). L’antidémarrage n’est pas utilisé pour le recouvrement des dettes.',
    checkRegister: 'L’acheteur est inscrit au registre de la circulation (Transpordiamet) comme utilisateur responsable (vastutav kasutaja) ; le vendeur reste propriétaire.',
    checkInsurance: 'L’assurance automobile obligatoire (liikluskindlustus) souscrite par l’acheteur est en vigueur à compter de la date de remise, et le vendeur est désigné comme bénéficiaire sur la police tous risques (kasko).',
    afterPaid:
      'La propriété est passée à l’acheteur le jour du dernier paiement. Dans les 5 jours ouvrables, les parties déposent une demande conjointe auprès de Transpordiamet pour inscrire l’acheteur comme propriétaire, ou le vendeur déclare le transfert et l’acheteur demande la modification.',
    terminationHint:
      'Enregistrez ceci lorsque vous avez résolu le contrat et que le véhicule vous a été restitué (volontairement ou par voie judiciaire et par un huissier de justice), ou lorsque l’acheteur et vous avez convenu de mettre fin à la vente. Les factures d’échéances et les relances s’arrêtent. Cette action est irréversible.',
    reasonRepossessed: 'Le vendeur a résolu le contrat et le véhicule a été restitué',
    settlement:
      'RAHTIS ne calcule ni n’effectue le décompte. Le décompte final (lõpparveldus) prévu à l’article 9.6 du contrat est établi entre les parties ; un litige est tranché par un tribunal. Le traitement de la TVA lors de la restitution (facture d’avoir ou revente) se décide avec un comptable. L’acheteur demande, dans les 5 jours ouvrables suivant la restitution, sa radiation du registre de la circulation en tant qu’utilisateur responsable.',
  },
  cs: {
    intro:
      'Prodejte vlastní vozidlo na splátky ověřenému dopravci, nebo si vozidlo na splátky kupte. RAHTIS připraví smlouvu podle estonského práva (koupě s výhradou vlastnického práva, võlaõigusseadus § 233), splátkový kalendář a faktury jménem prodávajícího; kupující platí přímo na účet prodávajícího.',
    introSeller:
      'Prodejte vozidlo na splátky ověřenému dopravci. Přidejte vozidlo, které chcete prodat; zkontrolujeme jeho údaje a po schválení můžete zveřejnit inzerát. RAHTIS připraví smlouvu podle estonského práva (koupě s výhradou vlastnického práva, võlaõigusseadus § 233), splátkový kalendář a faktury jménem prodávajícího; kupující platí přímo na váš účet.',
    notAllowed:
      'Vozidla na splátky může prodávat každá ověřená estonská firma registrovaná v RAHTIS; kupujícím je vždy ověřený estonský dopravce. Prodej provádí hlavní uživatel firmy.',
    contract: 'Smlouva o prodeji na splátky (PDF, v estonštině)',
    nextSteps:
      'Před předáním: podepsaná smlouva, zaplacená první faktura, kupující zapsaný v estonském registru vozidel (liiklusregister, Transpordiamet) jako odpovědný uživatel (vastutav kasutaja), přičemž vlastníkem zůstává prodávající – žádost podává prodávající s písemným souhlasem kupujícího do 5 pracovních dnů od změny; povinné ručení (liikluskindlustus) sjednané kupujícím ode dne předání a prodávající uvedený jako oprávněná osoba v havarijním pojištění (kasko). Před zahájením přepravy zboží za úplatu si kupující opatří pro vozidlo opis licence (tegevusloa ärakiri).',
    invoiceNote:
      'Faktury se zasílají ve formátu PDF. Je-li kupující v obchodním rejstříku (äriregister) zapsán jako příjemce elektronických faktur a e-fakturu (e-arve) požaduje, musí mu ji prodávající zaslat ve strojově čitelné podobě ze svého účetního programu – RAHTIS e-faktury nevytváří.',
    thresholdsText:
      'Estonské právo žádné výchozí limity nestanoví; vyplývají ze smlouvy (čl. 9.1). Prodávající může začít s ukončením prodeje až poté, co je platba v prodlení nejméně 14 dnů a v prodlení je nejméně {tenth} (jedna splátka) nebo {twentieth} (dvě a více splátek) – v tomto obchodě je potřebný počet splátek v prodlení: {needed}. Prodávající pak musí písemně poskytnout dodatečnou lhůtu nejméně 14 dnů; teprve po jejím uplynutí může od smlouvy odstoupit a požadovat vrácení vozidla.',
    thresholdTitle: 'Dosažen smluvní limit: {plate}',
    threshold:
      'Splátky v prodlení dosahují limitu podle čl. 9.1 smlouvy. Dalším krokem je písemná dodatečná lhůta k zaplacení v délce nejméně 14 dnů (täiendav tähtaeg, VÕS § 114). Teprve pokud marně uplyne, můžete požadovat celý zbytek kupní ceny, nebo od smlouvy odstoupit a požadovat vrácení vozidla. Vozidlo si nesmíte vzít sami: vrací se dobrovolně na základě protokolu o vrácení, nebo prostřednictvím soudu a soudního exekutora (kohtutäitur). Imobilizér se k vymáhání plateb nepoužívá.',
    checkRegister: 'Kupující je zapsán v registru vozidel (Transpordiamet) jako odpovědný uživatel (vastutav kasutaja); vlastníkem zůstává prodávající.',
    checkInsurance: 'Povinné ručení (liikluskindlustus) sjednané kupujícím platí ode dne předání a prodávající je uveden jako oprávněná osoba v havarijním pojištění (kasko).',
    afterPaid:
      'Vlastnické právo přešlo na kupujícího dnem poslední platby. Do 5 pracovních dnů podají strany u Transpordiametu společnou žádost o zápis kupujícího jako vlastníka, nebo prodávající oznámí převod a kupující požádá o zápis změny.',
    terminationHint:
      'Zaznamenejte ukončení, pokud jste od smlouvy odstoupili a vozidlo vám bylo vráceno (dobrovolně nebo prostřednictvím soudu a soudního exekutora), nebo pokud jste se s kupujícím dohodli na ukončení prodeje. Faktury za splátky a upomínky se zastaví. Tento krok nelze vrátit.',
    reasonRepossessed: 'Prodávající odstoupil od smlouvy a vozidlo bylo vráceno',
    settlement:
      'RAHTIS vypořádání nepočítá ani neprovádí. Konečné vypořádání (lõpparveldus) podle čl. 9.6 smlouvy probíhá mezi stranami; spor rozhoduje soud. Jak naložit s DPH při vrácení vozidla (opravný daňový doklad, nebo další prodej), dohodněte s účetním. Kupující do 5 pracovních dnů od vrácení požádá o výmaz svého zápisu jako odpovědného uživatele z registru vozidel.',
  },
  es: {
    intro:
      'Venda su propio vehículo a plazos a un transportista verificado o compre uno a plazos. RAHTIS prepara un contrato conforme a la ley estonia (compraventa con reserva de dominio, võlaõigusseadus § 233), el plan de pagos y las facturas en nombre del vendedor; el comprador paga directamente en la cuenta del vendedor.',
    introSeller:
      'Venda un vehículo a plazos a un transportista verificado. Añada el vehículo que desea vender; comprobamos sus datos y, una vez aprobado, puede publicar un anuncio. RAHTIS prepara un contrato conforme a la ley estonia (compraventa con reserva de dominio, võlaõigusseadus § 233), el plan de pagos y las facturas en nombre del vendedor; el comprador paga directamente en su cuenta.',
    notAllowed:
      'Cualquier empresa estonia verificada y registrada en RAHTIS puede vender vehículos a plazos; el comprador es siempre un transportista estonio verificado. La venta la realiza el usuario principal de la empresa.',
    contract: 'Contrato de venta a plazos (PDF, en estonio)',
    nextSteps:
      'Antes de la entrega: contrato firmado, primera factura pagada, comprador inscrito en el registro estonio de tráfico (liiklusregister, Transpordiamet) como usuario responsable (vastutav kasutaja) mientras el vendedor sigue siendo el propietario; la solicitud la presenta el vendedor con el consentimiento escrito del comprador en un plazo de 5 días hábiles desde el cambio; seguro obligatorio (liikluskindlustus) contratado por el comprador desde la fecha de entrega y el vendedor designado como beneficiario en la póliza a todo riesgo (kasko). Antes de transportar mercancías por cuenta ajena, el comprador obtiene para el vehículo una copia de su licencia de actividad (tegevusloa ärakiri).',
    invoiceNote:
      'Las facturas se envían en PDF. Si el comprador figura en el registro mercantil (äriregister) como destinatario de facturas electrónicas y solicita una factura electrónica (e-arve), el vendedor debe enviarle una factura legible por máquina desde su propio programa de contabilidad: RAHTIS no genera facturas electrónicas.',
    thresholdsText:
      'La ley estonia no fija límites por defecto; se derivan del contrato (cláusula 9.1). El vendedor solo puede iniciar la finalización de la venta cuando un pago lleva al menos 14 días vencido y está vencido al menos {tenth} (un plazo) o {twentieth} (dos o más); en esta operación, los plazos vencidos necesarios son: {needed}. El vendedor debe entonces conceder por escrito un plazo adicional de al menos 14 días; solo cuando haya transcurrido puede desistir del contrato y reclamar la devolución del vehículo.',
    thresholdTitle: 'Alcanzado el límite del contrato: {plate}',
    threshold:
      'Los plazos vencidos alcanzan el límite de la cláusula 9.1 del contrato. El siguiente paso es un plazo adicional de pago por escrito de al menos 14 días (täiendav tähtaeg, VÕS § 114). Solo si transcurre sin pago puede exigir la totalidad del importe pendiente o desistir del contrato y reclamar la devolución del vehículo. No puede recuperar el vehículo por su cuenta: se devuelve voluntariamente con un acta de devolución o a través de un tribunal y un agente judicial (kohtutäitur). El inmovilizador no puede utilizarse para cobrar deudas.',
    checkRegister: 'El comprador está inscrito en el registro de tráfico (Transpordiamet) como usuario responsable (vastutav kasutaja); el vendedor sigue siendo el propietario.',
    checkInsurance: 'El seguro obligatorio (liikluskindlustus) contratado por el comprador está vigente desde la fecha de entrega y el vendedor figura como beneficiario en la póliza a todo riesgo (kasko).',
    afterPaid:
      'La propiedad pasó al comprador el día del último pago. En un plazo de 5 días hábiles, las partes presentan una solicitud conjunta ante Transpordiamet para inscribir al comprador como propietario, o bien el vendedor comunica la transmisión y el comprador solicita el cambio.',
    terminationHint:
      'Regístrela si ha desistido del contrato y el vehículo le ha sido devuelto (voluntariamente o a través de un tribunal y un agente judicial), o si usted y el comprador han acordado poner fin a la venta. Las facturas de los plazos y los recordatorios se detienen. Esta acción no se puede deshacer.',
    reasonRepossessed: 'El vendedor desistió del contrato y el vehículo fue devuelto',
    settlement:
      'RAHTIS no calcula ni realiza la liquidación. La liquidación final (lõpparveldus) según la cláusula 9.6 del contrato se realiza entre las partes; las controversias las resuelve un tribunal. El tratamiento del IVA en la devolución (factura rectificativa o reventa) se acuerda con un asesor contable. En un plazo de 5 días hábiles desde la devolución, el comprador solicita su baja en el registro de tráfico como usuario responsable.',
  },
  it: {
    intro:
      'Vendi il tuo veicolo a rate a un vettore verificato o acquistane uno a rate. RAHTIS prepara un contratto secondo la legge estone (vendita con riserva di proprietà, võlaõigusseadus § 233), il piano di pagamento e le fatture a nome del venditore; l’acquirente paga direttamente sul conto del venditore.',
    introSeller:
      'Vendi un veicolo a rate a un vettore verificato. Aggiungi il veicolo che vuoi vendere; ne verifichiamo i dati e, una volta approvato, puoi pubblicare un annuncio. RAHTIS prepara un contratto secondo la legge estone (vendita con riserva di proprietà, võlaõigusseadus § 233), il piano di pagamento e le fatture a nome del venditore; l’acquirente paga direttamente sul tuo conto.',
    notAllowed:
      'Ogni azienda estone verificata e registrata su RAHTIS può vendere veicoli a rate; l’acquirente è sempre un vettore estone verificato. La vendita è effettuata dall’utente principale dell’azienda.',
    contract: 'Contratto di vendita a rate (PDF, in estone)',
    nextSteps:
      'Prima della consegna: contratto firmato, prima fattura pagata, acquirente iscritto nel registro estone dei veicoli (liiklusregister, Transpordiamet) come utilizzatore responsabile (vastutav kasutaja) mentre il venditore resta proprietario – la domanda è presentata dal venditore con il consenso scritto dell’acquirente entro 5 giorni lavorativi dalla modifica; RC auto obbligatoria (liikluskindlustus) stipulata dall’acquirente dalla data di consegna e venditore indicato come beneficiario nella polizza kasko. Prima di trasportare merci per conto terzi, l’acquirente ottiene per il veicolo una copia della propria licenza di attività (tegevusloa ärakiri).',
    invoiceNote:
      'Le fatture sono inviate in PDF. Se l’acquirente è indicato nel registro delle imprese (äriregister) come destinatario di fatture elettroniche e chiede una fattura elettronica (e-arve), il venditore deve inviargli una fattura leggibile da macchina dal proprio software di contabilità: RAHTIS non produce fatture elettroniche.',
    thresholdsText:
      'La legge estone non fissa soglie predefinite; derivano dal contratto (punto 9.1). Il venditore può avviare la fine della vendita solo dopo che un pagamento è scaduto da almeno 14 giorni ed è scaduto almeno {tenth} (una rata) o {twentieth} (due o più); in questo contratto le rate scadute necessarie sono: {needed}. Il venditore deve poi concedere per iscritto un termine supplementare di almeno 14 giorni; solo dopo la sua scadenza può recedere dal contratto e chiedere la restituzione del veicolo.',
    thresholdTitle: 'Raggiunta la soglia del contratto: {plate}',
    threshold:
      'Le rate scadute raggiungono la soglia del punto 9.1 del contratto. Il passo successivo è un termine supplementare scritto di almeno 14 giorni per il pagamento (täiendav tähtaeg, VÕS § 114). Solo se trascorre senza pagamento puoi esigere l’intero residuo o recedere dal contratto e chiedere la restituzione del veicolo. Non puoi riprendere il veicolo di tua iniziativa: viene restituito volontariamente con un verbale di restituzione oppure tramite un tribunale e un ufficiale giudiziario (kohtutäitur). L’immobilizzatore non può essere usato per il recupero del credito.',
    checkRegister: 'L’acquirente è iscritto nel registro dei veicoli (Transpordiamet) come utilizzatore responsabile (vastutav kasutaja); il venditore resta il proprietario.',
    checkInsurance: 'L’RC auto obbligatoria (liikluskindlustus) stipulata dall’acquirente è in vigore dalla data di consegna e il venditore è indicato come beneficiario nella polizza kasko.',
    afterPaid:
      'La proprietà è passata all’acquirente il giorno dell’ultimo pagamento. Entro 5 giorni lavorativi le parti presentano a Transpordiamet una domanda congiunta per registrare l’acquirente come proprietario, oppure il venditore comunica il trasferimento e l’acquirente chiede la modifica.',
    terminationHint:
      'Registrala quando hai receduto dal contratto e il veicolo ti è stato restituito (volontariamente o tramite un tribunale e un ufficiale giudiziario), oppure quando tu e l’acquirente avete concordato di porre fine alla vendita. Le fatture delle rate e i solleciti si interrompono. L’operazione non può essere annullata.',
    reasonRepossessed: 'Il venditore ha receduto dal contratto e il veicolo è stato restituito',
    settlement:
      'RAHTIS non calcola né esegue la liquidazione. La liquidazione finale (lõpparveldus) di cui al punto 9.6 del contratto avviene tra le parti; una controversia è decisa da un tribunale. Il trattamento IVA alla restituzione (nota di credito o rivendita) si concorda con un commercialista. Entro 5 giorni lavorativi dalla restituzione, l’acquirente chiede la propria cancellazione dal registro dei veicoli come utilizzatore responsabile.',
  },
  pt: {
    intro:
      'Venda o seu próprio veículo a prestações a um transportador verificado ou compre um veículo a prestações. A RAHTIS prepara um contrato nos termos da lei estónia (venda com reserva de propriedade, võlaõigusseadus § 233), o plano de pagamentos e as faturas em nome do vendedor; o comprador paga diretamente na conta do vendedor.',
    introSeller:
      'Venda um veículo a prestações a um transportador verificado. Adicione o veículo que pretende vender; verificamos os seus dados e, depois de aprovado, pode publicar um anúncio. A RAHTIS prepara um contrato nos termos da lei estónia (venda com reserva de propriedade, võlaõigusseadus § 233), o plano de pagamentos e as faturas em nome do vendedor; o comprador paga diretamente na sua conta.',
    notAllowed:
      'Qualquer empresa estónia verificada e registada na RAHTIS pode vender veículos a prestações; o comprador é sempre um transportador estónio verificado. A venda é feita pelo utilizador principal da empresa.',
    contract: 'Contrato de venda a prestações (PDF, em estónio)',
    nextSteps:
      'Antes da entrega: contrato assinado, primeira fatura paga, comprador inscrito no registo estónio de veículos (liiklusregister, Transpordiamet) como utilizador responsável (vastutav kasutaja), mantendo-se o vendedor como proprietário – o pedido é feito pelo vendedor com o consentimento escrito do comprador no prazo de 5 dias úteis após a alteração; seguro obrigatório (liikluskindlustus) contratado pelo comprador a partir da data de entrega e vendedor indicado como beneficiário na apólice contra todos os riscos (kasko). Antes de transportar mercadorias por conta de outrem, o comprador obtém para o veículo uma cópia da sua licença de atividade (tegevusloa ärakiri).',
    invoiceNote:
      'As faturas são enviadas em PDF. Se o comprador constar do registo comercial (äriregister) como destinatário de faturas eletrónicas e pedir uma fatura eletrónica (e-arve), o vendedor tem de lhe enviar uma fatura legível por máquina a partir do seu próprio programa de contabilidade – a RAHTIS não produz faturas eletrónicas.',
    thresholdsText:
      'A lei estónia não fixa limites de incumprimento; estes resultam do contrato (cláusula 9.1). O vendedor só pode iniciar o fim da venda depois de um pagamento estar em atraso há pelo menos 14 dias e de estar em atraso pelo menos {tenth} (uma prestação) ou {twentieth} (duas ou mais) – neste negócio, prestações em atraso necessárias: {needed}. O vendedor tem depois de conceder por escrito um prazo adicional de pelo menos 14 dias; só após o seu decurso pode resolver o contrato e pedir a devolução do veículo.',
    thresholdTitle: 'Atingido o limite do contrato: {plate}',
    threshold:
      'As prestações em atraso atingem o limite da cláusula 9.1 do contrato. O passo seguinte é um prazo adicional de pagamento por escrito de pelo menos 14 dias (täiendav tähtaeg, VÕS § 114). Só se decorrer sem pagamento pode exigir a totalidade do restante ou resolver o contrato e pedir a devolução do veículo. Não pode levar o veículo por si: é devolvido voluntariamente mediante auto de devolução ou através de um tribunal e de um agente de execução (kohtutäitur). O imobilizador não é usado para cobrança de dívidas.',
    checkRegister: 'O comprador está inscrito no registo de veículos (Transpordiamet) como utilizador responsável (vastutav kasutaja); o vendedor continua a ser o proprietário.',
    checkInsurance: 'O seguro obrigatório (liikluskindlustus) contratado pelo comprador está em vigor a partir da data de entrega e o vendedor está indicado como beneficiário na apólice contra todos os riscos (kasko).',
    afterPaid:
      'A propriedade passou para o comprador no dia do último pagamento. No prazo de 5 dias úteis, as partes apresentam à Transpordiamet um pedido conjunto de registo do comprador como proprietário, ou o vendedor comunica a transmissão e o comprador pede a alteração.',
    terminationHint:
      'Registe-o quando tiver resolvido o contrato e o veículo lhe tiver sido devolvido (voluntariamente ou através de um tribunal e de um agente de execução), ou quando tiver acordado com o comprador pôr fim à venda. As faturas das prestações e os lembretes são interrompidos. Esta ação não pode ser anulada.',
    reasonRepossessed: 'O vendedor resolveu o contrato e o veículo foi devolvido',
    settlement:
      'A RAHTIS não calcula nem efetua a liquidação. A liquidação final (lõpparveldus) prevista na cláusula 9.6 do contrato é feita entre as partes; um litígio é decidido por um tribunal. O tratamento do IVA na devolução (nota de crédito ou revenda) é acordado com um contabilista. No prazo de 5 dias úteis após a devolução, o comprador pede a sua remoção do registo de veículos como utilizador responsável.',
  },
  el: {
    intro:
      'Πουλήστε το δικό σας όχημα με δόσεις σε επαληθευμένο μεταφορέα ή αγοράστε όχημα με δόσεις. Το RAHTIS συντάσσει σύμβαση σύμφωνα με το εσθονικό δίκαιο (πώληση με παρακράτηση κυριότητας, võlaõigusseadus § 233), το πρόγραμμα πληρωμών και τα τιμολόγια στο όνομα του πωλητή· ο αγοραστής πληρώνει απευθείας στον λογαριασμό του πωλητή.',
    introSeller:
      'Πουλήστε ένα όχημα με δόσεις σε επαληθευμένο μεταφορέα. Προσθέστε το όχημα που θέλετε να πουλήσετε· ελέγχουμε τα στοιχεία του και, μόλις εγκριθεί, μπορείτε να δημοσιεύσετε αγγελία. Το RAHTIS συντάσσει σύμβαση σύμφωνα με το εσθονικό δίκαιο (πώληση με παρακράτηση κυριότητας, võlaõigusseadus § 233), το πρόγραμμα πληρωμών και τα τιμολόγια στο όνομα του πωλητή· ο αγοραστής πληρώνει απευθείας στον λογαριασμό σας.',
    notAllowed:
      'Κάθε επαληθευμένη εσθονική εταιρεία εγγεγραμμένη στο RAHTIS μπορεί να πουλά οχήματα με δόσεις· αγοραστής είναι πάντα επαληθευμένος εσθονός μεταφορέας. Την πώληση πραγματοποιεί ο κύριος χρήστης της εταιρείας.',
    contract: 'Σύμβαση πώλησης με δόσεις (PDF, στα εσθονικά)',
    nextSteps:
      'Πριν από την παράδοση: υπογεγραμμένη σύμβαση, εξοφλημένο πρώτο τιμολόγιο, ο αγοραστής καταχωρισμένος στο εσθονικό μητρώο οχημάτων (liiklusregister, Transpordiamet) ως υπεύθυνος χρήστης (vastutav kasutaja) ενώ ο πωλητής παραμένει κύριος – την αίτηση υποβάλλει ο πωλητής με την έγγραφη συναίνεση του αγοραστή εντός 5 εργάσιμων ημερών από την αλλαγή· υποχρεωτική ασφάλιση (liikluskindlustus) που συνάπτει ο αγοραστής από την ημερομηνία παράδοσης και ο πωλητής ορισμένος ως δικαιούχος στο ασφαλιστήριο ιδίων ζημιών (kasko). Πριν μεταφέρει εμπορεύματα για λογαριασμό τρίτων, ο αγοραστής λαμβάνει για το όχημα αντίγραφο της άδειας δραστηριότητάς του (tegevusloa ärakiri).',
    invoiceNote:
      'Τα τιμολόγια αποστέλλονται σε PDF. Αν ο αγοραστής είναι καταχωρισμένος στο εμπορικό μητρώο (äriregister) ως παραλήπτης ηλεκτρονικών τιμολογίων και ζητήσει ηλεκτρονικό τιμολόγιο (e-arve), ο πωλητής πρέπει να του στείλει μηχαναγνώσιμο τιμολόγιο από το δικό του λογιστικό πρόγραμμα – το RAHTIS δεν παράγει ηλεκτρονικά τιμολόγια.',
    thresholdsText:
      'Το εσθονικό δίκαιο δεν ορίζει όρια υπερημερίας· προκύπτουν από τη σύμβαση (όρος 9.1). Ο πωλητής μπορεί να ξεκινήσει τη λήξη της πώλησης μόνο όταν μια πληρωμή καθυστερεί τουλάχιστον 14 ημέρες και είναι ληξιπρόθεσμο τουλάχιστον {tenth} (μία δόση) ή {twentieth} (δύο ή περισσότερες) – σε αυτή τη συμφωνία απαιτούνται ληξιπρόθεσμες δόσεις: {needed}. Ο πωλητής πρέπει στη συνέχεια να δώσει εγγράφως πρόσθετη προθεσμία τουλάχιστον 14 ημερών· μόνο μετά την παρέλευσή της μπορεί να υπαναχωρήσει από τη σύμβαση και να ζητήσει την επιστροφή του οχήματος.',
    thresholdTitle: 'Συμπληρώθηκε το όριο της σύμβασης: {plate}',
    threshold:
      'Οι ληξιπρόθεσμες δόσεις συμπληρώνουν το όριο του όρου 9.1 της σύμβασης. Το επόμενο βήμα είναι έγγραφη πρόσθετη προθεσμία πληρωμής τουλάχιστον 14 ημερών (täiendav tähtaeg, VÕS § 114). Μόνο αν παρέλθει άπρακτη μπορείτε να απαιτήσετε ολόκληρο το υπόλοιπο ή να υπαναχωρήσετε από τη σύμβαση και να ζητήσετε την επιστροφή του οχήματος. Δεν μπορείτε να πάρετε το όχημα μόνοι σας: επιστρέφεται οικειοθελώς με πρωτόκολλο επιστροφής ή μέσω δικαστηρίου και δικαστικού επιμελητή (kohtutäitur). Το immobiliser δεν χρησιμοποιείται για είσπραξη οφειλών.',
    checkRegister: 'Ο αγοραστής είναι καταχωρισμένος στο μητρώο οχημάτων (Transpordiamet) ως υπεύθυνος χρήστης (vastutav kasutaja)· ο πωλητής παραμένει κύριος.',
    checkInsurance: 'Η υποχρεωτική ασφάλιση (liikluskindlustus) που συνήψε ο αγοραστής ισχύει από την ημερομηνία παράδοσης και ο πωλητής αναγράφεται ως δικαιούχος στο ασφαλιστήριο ιδίων ζημιών (kasko).',
    afterPaid:
      'Η κυριότητα πέρασε στον αγοραστή την ημέρα της τελευταίας πληρωμής. Εντός 5 εργάσιμων ημερών τα μέρη υποβάλλουν κοινή αίτηση στην Transpordiamet για την καταχώριση του αγοραστή ως κυρίου, ή ο πωλητής δηλώνει τη μεταβίβαση και ο αγοραστής αιτείται την αλλαγή.',
    terminationHint:
      'Καταγράψτε τη λήξη όταν έχετε υπαναχωρήσει από τη σύμβαση και το όχημα σας έχει επιστραφεί (οικειοθελώς ή μέσω δικαστηρίου και δικαστικού επιμελητή), ή όταν έχετε συμφωνήσει με τον αγοραστή να λήξει η πώληση. Τα τιμολόγια δόσεων και οι υπενθυμίσεις σταματούν. Η ενέργεια δεν αναιρείται.',
    reasonRepossessed: 'Ο πωλητής υπαναχώρησε από τη σύμβαση και το όχημα επιστράφηκε',
    settlement:
      'Το RAHTIS δεν υπολογίζει ούτε διενεργεί την εκκαθάριση. Η τελική εκκαθάριση (lõpparveldus) κατά τον όρο 9.6 της σύμβασης γίνεται μεταξύ των μερών· μια διαφορά επιλύεται από δικαστήριο. Η μεταχείριση του ΦΠΑ κατά την επιστροφή (πιστωτικό τιμολόγιο ή μεταπώληση) συμφωνείται με λογιστή. Ο αγοραστής αιτείται τη διαγραφή του από το μητρώο οχημάτων ως υπεύθυνος χρήστης εντός 5 εργάσιμων ημερών από την επιστροφή.',
  },
  bg: {
    intro:
      'Продайте собственото си превозно средство на изплащане на проверен превозвач или купете такова на изплащане. RAHTIS изготвя договор по естонското право (продажба със запазване на собствеността, võlaõigusseadus § 233), погасителния план и фактурите от името на продавача; купувачът плаща директно по сметката на продавача.',
    introSeller:
      'Продайте превозно средство на изплащане на проверен превозвач. Добавете превозното средство, което искате да продадете; проверяваме данните му и след одобрение можете да публикувате обява. RAHTIS изготвя договор по естонското право (продажба със запазване на собствеността, võlaõigusseadus § 233), погасителния план и фактурите от името на продавача; купувачът плаща директно по Вашата сметка.',
    notAllowed:
      'Всяка проверена естонска фирма, регистрирана в RAHTIS, може да продава превозни средства на изплащане; купувачът винаги е проверен естонски превозвач. Продажбата се извършва от основния потребител на фирмата.',
    contract: 'Договор за продажба на изплащане (PDF, на естонски)',
    nextSteps:
      'Преди предаването: подписан договор, платена първа фактура, купувачът е вписан в естонския регистър на превозните средства (liiklusregister, Transpordiamet) като отговорен ползвател (vastutav kasutaja), а продавачът остава собственик – заявлението се подава от продавача с писменото съгласие на купувача в срок от 5 работни дни от промяната; задължителна застраховка „Гражданска отговорност“ (liikluskindlustus), сключена от купувача от датата на предаване, и продавачът е посочен като бенефициер в полицата „Каско“ (kasko). Преди да превозва товари срещу заплащане, купувачът получава за превозното средство копие от разрешението си за дейност (tegevusloa ärakiri).',
    invoiceNote:
      'Фактурите се изпращат в PDF. Ако купувачът е вписан в търговския регистър (äriregister) като получател на електронни фактури и поиска електронна фактура (e-arve), продавачът трябва да му изпрати машинночетима фактура от собствения си счетоводен софтуер – RAHTIS не издава електронни фактури.',
    thresholdsText:
      'Естонското право не определя прагове по подразбиране; те следват от договора (т. 9.1). Продавачът може да предприеме стъпки за прекратяване на продажбата само след като дадено плащане е просрочено поне 14 дни и е просрочено поне {tenth} (една вноска) или {twentieth} (две или повече) – в тази сделка са необходими просрочени вноски: {needed}. След това продавачът трябва писмено да даде допълнителен срок от поне 14 дни; едва след изтичането му може да развали договора и да поиска връщане на превозното средство.',
    thresholdTitle: 'Достигнат е прагът по договора: {plate}',
    threshold:
      'Просрочените вноски достигат прага по т. 9.1 от договора. Следващата стъпка е писмен допълнителен срок за плащане от поне 14 дни (täiendav tähtaeg, VÕS § 114). Едва ако срокът изтече без плащане, можете да поискате целия остатък или да развалите договора и да поискате връщане на превозното средство. Не можете да вземете превозното средство сами: то се връща доброволно с протокол за връщане или чрез съд и съдебен изпълнител (kohtutäitur). Имобилайзерът не се използва за събиране на вземания.',
    checkRegister: 'Купувачът е вписан в регистъра на превозните средства (Transpordiamet) като отговорен ползвател (vastutav kasutaja); продавачът остава собственик.',
    checkInsurance: 'Задължителната застраховка „Гражданска отговорност“ (liikluskindlustus), сключена от купувача, е в сила от датата на предаване, а продавачът е посочен като бенефициер в полицата „Каско“ (kasko).',
    afterPaid:
      'Собствеността премина към купувача в деня на последното плащане. В срок от 5 работни дни страните подават съвместно заявление в Transpordiamet за вписване на купувача като собственик, или продавачът съобщава за прехвърлянето, а купувачът заявява промяната.',
    terminationHint:
      'Отбележете прекратяването, когато сте развалили договора и превозното средство Ви е върнато (доброволно или чрез съд и съдебен изпълнител), или когато сте се договорили с купувача да прекратите продажбата. Фактурите за вноски и напомнянията спират. Действието е необратимо.',
    reasonRepossessed: 'Продавачът развали договора и превозното средство беше върнато',
    settlement:
      'RAHTIS не изчислява и не извършва уреждането на сметките. Окончателното уреждане (lõpparveldus) по т. 9.6 от договора се извършва между страните; спор се решава от съд. Третирането по ДДС при връщането (кредитно известие или препродажба) уточнете със счетоводител. В срок от 5 работни дни от връщането купувачът подава заявление за заличаването си от регистъра като отговорен ползвател.',
  },
  hr: {
    intro:
      'Prodajte vlastito vozilo na obroke provjerenom prijevozniku ili kupite vozilo na obroke. RAHTIS sastavlja ugovor prema estonskom pravu (prodaja s pridržajem prava vlasništva, võlaõigusseadus § 233), plan otplate i račune u ime prodavatelja; kupac plaća izravno na račun prodavatelja.',
    introSeller:
      'Prodajte vozilo na obroke provjerenom prijevozniku. Dodajte vozilo koje želite prodati; provjerit ćemo njegove podatke, a nakon odobrenja možete objaviti oglas. RAHTIS sastavlja ugovor prema estonskom pravu (prodaja s pridržajem prava vlasništva, võlaõigusseadus § 233), plan otplate i račune u ime prodavatelja; kupac plaća izravno na Vaš račun.',
    notAllowed:
      'Vozila na obroke može prodavati svaka provjerena estonska tvrtka registrirana u RAHTIS-u; kupac je uvijek provjereni estonski prijevoznik. Prodaju obavlja glavni korisnik tvrtke.',
    contract: 'Ugovor o prodaji na obroke (PDF, na estonskom)',
    nextSteps:
      'Prije predaje: potpisan ugovor, plaćen prvi račun, kupac upisan u estonski registar vozila (liiklusregister, Transpordiamet) kao odgovorni korisnik (vastutav kasutaja), dok prodavatelj ostaje vlasnik – zahtjev podnosi prodavatelj uz pisanu suglasnost kupca u roku od 5 radnih dana od promjene; obvezno osiguranje od automobilske odgovornosti (liikluskindlustus) koje kupac ugovara od datuma predaje, a prodavatelj je naveden kao korisnik osiguranja u polici kasko osiguranja (kasko). Prije prijevoza tereta za naknadu kupac za vozilo pribavlja preslik svoje licencije za obavljanje djelatnosti (tegevusloa ärakiri).',
    invoiceNote:
      'Računi se šalju u PDF-u. Ako je kupac u trgovačkom registru (äriregister) upisan kao primatelj e-računa i zatraži e-račun (e-arve), prodavatelj mu mora poslati strojno čitljiv račun iz vlastitog računovodstvenog programa – RAHTIS ne izrađuje e-račune.',
    thresholdsText:
      'Estonsko pravo ne propisuje zadane pragove; oni proizlaze iz ugovora (točka 9.1). Prodavatelj može poduzeti korake za završetak prodaje tek nakon što plaćanje kasni najmanje 14 dana i dospjelo je neplaćeno najmanje {tenth} (jedan obrok) ili {twentieth} (dva ili više) – u ovom poslu potrebno je dospjelih obroka: {needed}. Prodavatelj zatim mora pisano dati dodatni rok od najmanje 14 dana; tek nakon njegova isteka može odustati od ugovora i zatražiti povrat vozila.',
    thresholdTitle: 'Dosegnut je ugovorni prag: {plate}',
    threshold:
      'Dospjeli neplaćeni obroci dosežu prag iz točke 9.1 ugovora. Sljedeći je korak pisani dodatni rok za plaćanje od najmanje 14 dana (täiendav tähtaeg, VÕS § 114). Tek ako rok istekne bez plaćanja, možete zatražiti cijeli ostatak ili odustati od ugovora i zatražiti povrat vozila. Vozilo ne smijete sami uzeti: vraća se dobrovoljno uz zapisnik o povratu ili putem suda i sudskog ovršitelja (kohtutäitur). Imobilizator se ne koristi za naplatu potraživanja.',
    checkRegister: 'Kupac je upisan u registar vozila (Transpordiamet) kao odgovorni korisnik (vastutav kasutaja); prodavatelj ostaje vlasnik.',
    checkInsurance: 'Obvezno osiguranje od automobilske odgovornosti (liikluskindlustus) koje je ugovorio kupac na snazi je od datuma predaje, a prodavatelj je naveden kao korisnik osiguranja u polici kasko osiguranja (kasko).',
    afterPaid:
      'Vlasništvo je prešlo na kupca na dan zadnje uplate. U roku od 5 radnih dana strane podnose Transpordiametu zajednički zahtjev za upis kupca kao vlasnika, ili prodavatelj prijavljuje prijenos, a kupac podnosi zahtjev za promjenu.',
    terminationHint:
      'Zabilježite završetak kada ste odustali od ugovora i vozilo Vam je vraćeno (dobrovoljno ili putem suda i sudskog ovršitelja), ili kada ste se s kupcem dogovorili o završetku prodaje. Računi za obroke i podsjetnici se zaustavljaju. Radnja se ne može poništiti.',
    reasonRepossessed: 'Prodavatelj je odustao od ugovora i vozilo je vraćeno',
    settlement:
      'RAHTIS ne izračunava niti provodi obračun. Konačni obračun (lõpparveldus) prema točki 9.6 ugovora provodi se između strana; o sporu odlučuje sud. PDV tretman povrata (knjižno odobrenje ili ponovna prodaja) provjerite s računovođom. Kupac u roku od 5 radnih dana od povrata podnosi zahtjev za brisanje iz registra vozila kao odgovorni korisnik.',
  },
  sl: {
    intro:
      'Prodajte svoje vozilo na obroke preverjenemu prevozniku ali kupite vozilo na obroke. RAHTIS pripravi pogodbo po estonskem pravu (prodaja s pridržkom lastninske pravice, võlaõigusseadus § 233), načrt odplačevanja in račune v imenu prodajalca; kupec plačuje neposredno na račun prodajalca.',
    introSeller:
      'Prodajte vozilo na obroke preverjenemu prevozniku. Dodajte vozilo, ki ga želite prodati; preverimo njegove podatke, po odobritvi pa lahko objavite oglas. RAHTIS pripravi pogodbo po estonskem pravu (prodaja s pridržkom lastninske pravice, võlaõigusseadus § 233), načrt odplačevanja in račune v imenu prodajalca; kupec plačuje neposredno na vaš račun.',
    notAllowed:
      'Vozila na obroke lahko prodaja vsako preverjeno estonsko podjetje, registrirano v RAHTIS; kupec je vedno preverjen estonski prevoznik. Prodajo opravi glavni uporabnik podjetja.',
    contract: 'Pogodba o prodaji na obroke (PDF, v estonščini)',
    nextSteps:
      'Pred predajo: podpisana pogodba, plačan prvi račun, kupec vpisan v estonski register vozil (liiklusregister, Transpordiamet) kot odgovorni uporabnik (vastutav kasutaja), prodajalec pa ostane lastnik – vlogo vloži prodajalec s pisnim soglasjem kupca v 5 delovnih dneh od spremembe; obvezno avtomobilsko zavarovanje (liikluskindlustus), ki ga sklene kupec od datuma predaje, in prodajalec, naveden kot upravičenec na polici kasko zavarovanja (kasko). Pred prevozom blaga za plačilo kupec za vozilo pridobi izvod svoje licence za opravljanje dejavnosti (tegevusloa ärakiri).',
    invoiceNote:
      'Računi se pošiljajo v PDF. Če je kupec v poslovnem registru (äriregister) vpisan kot prejemnik e-računov in zahteva e-račun (e-arve), mu mora prodajalec poslati strojno berljiv račun iz svojega računovodskega programa – RAHTIS ne izdaja e-računov.',
    thresholdsText:
      'Estonsko pravo ne določa privzetih pragov; ti izhajajo iz pogodbe (točka 9.1). Prodajalec lahko postopek za konec prodaje začne šele, ko je plačilo v zamudi najmanj 14 dni in je zapadlo najmanj {tenth} (en obrok) ali {twentieth} (dva ali več) – v tem poslu je potrebnih zapadlih obrokov: {needed}. Prodajalec mora nato pisno določiti naknadni rok najmanj 14 dni; šele po njegovem izteku lahko odstopi od pogodbe in zahteva vrnitev vozila.',
    thresholdTitle: 'Dosežen pogodbeni prag: {plate}',
    threshold:
      'Zapadli obroki dosegajo prag iz točke 9.1 pogodbe. Naslednji korak je pisni naknadni rok za plačilo najmanj 14 dni (täiendav tähtaeg, VÕS § 114). Šele če izteče brez plačila, lahko zahtevate celoten preostanek ali odstopite od pogodbe in zahtevate vrnitev vozila. Vozila ne smete vzeti sami: vrne se prostovoljno z zapisnikom o vrnitvi ali prek sodišča in sodnega izvršitelja (kohtutäitur). Imobilizator se ne uporablja za izterjavo.',
    checkRegister: 'Kupec je vpisan v register vozil (Transpordiamet) kot odgovorni uporabnik (vastutav kasutaja); prodajalec ostane lastnik.',
    checkInsurance: 'Obvezno avtomobilsko zavarovanje (liikluskindlustus), ki ga je sklenil kupec, velja od datuma predaje, prodajalec pa je naveden kot upravičenec na polici kasko zavarovanja (kasko).',
    afterPaid:
      'Lastninska pravica je prešla na kupca na dan zadnjega plačila. V 5 delovnih dneh stranki pri Transpordiametu vložita skupno vlogo za vpis kupca kot lastnika ali pa prodajalec prijavi prenos, kupec pa zaprosi za spremembo.',
    terminationHint:
      'Konec prodaje zabeležite, ko ste odstopili od pogodbe in vam je bilo vozilo vrnjeno (prostovoljno ali prek sodišča in sodnega izvršitelja), ali ko ste se s kupcem dogovorili o koncu prodaje. Računi za obroke in opomini se ustavijo. Dejanja ni mogoče razveljaviti.',
    reasonRepossessed: 'Prodajalec je odstopil od pogodbe in vozilo je bilo vrnjeno',
    settlement:
      'RAHTIS poračuna ne izračuna niti ne izvede. Končni poračun (lõpparveldus) po točki 9.6 pogodbe opravita stranki med seboj; o sporu odloči sodišče. Obravnava DDV ob vrnitvi (dobropis ali ponovna prodaja) se dogovori z računovodjem. Kupec v 5 delovnih dneh od vrnitve zaprosi za izbris iz registra vozil kot odgovorni uporabnik.',
  },
  sk: {
    intro:
      'Predajte vlastné vozidlo na splátky overenému dopravcovi alebo si kúpte vozidlo na splátky. RAHTIS pripraví zmluvu podľa estónskeho práva (kúpa s výhradou vlastníckeho práva, võlaõigusseadus § 233), splátkový kalendár a faktúry v mene predávajúceho; kupujúci platí priamo na účet predávajúceho.',
    introSeller:
      'Predajte vozidlo na splátky overenému dopravcovi. Pridajte vozidlo, ktoré chcete predať; skontrolujeme jeho údaje a po schválení môžete zverejniť inzerát. RAHTIS pripraví zmluvu podľa estónskeho práva (kúpa s výhradou vlastníckeho práva, võlaõigusseadus § 233), splátkový kalendár a faktúry v mene predávajúceho; kupujúci platí priamo na váš účet.',
    notAllowed:
      'Vozidlá na splátky môže predávať každá overená estónska firma registrovaná v RAHTIS; kupujúcim je vždy overený estónsky dopravca. Predaj vykonáva hlavný používateľ firmy.',
    contract: 'Zmluva o predaji na splátky (PDF, v estónčine)',
    nextSteps:
      'Pred odovzdaním: podpísaná zmluva, zaplatená prvá faktúra, kupujúci zapísaný v estónskom registri vozidiel (liiklusregister, Transpordiamet) ako zodpovedný používateľ (vastutav kasutaja), pričom vlastníkom zostáva predávajúci – žiadosť podáva predávajúci s písomným súhlasom kupujúceho do 5 pracovných dní od zmeny; povinné zmluvné poistenie (liikluskindlustus) uzavreté kupujúcim odo dňa odovzdania a predávajúci uvedený ako oprávnená osoba v havarijnom poistení (kasko). Pred začatím prepravy tovaru za odplatu si kupujúci pre vozidlo zaobstará odpis licencie (tegevusloa ärakiri).',
    invoiceNote:
      'Faktúry sa zasielajú vo formáte PDF. Ak je kupujúci v obchodnom registri (äriregister) zapísaný ako príjemca elektronických faktúr a e-faktúru (e-arve) požaduje, predávajúci mu ju musí zaslať v strojovo čitateľnej podobe zo svojho účtovného programu – RAHTIS e-faktúry nevytvára.',
    thresholdsText:
      'Estónske právo nestanovuje žiadne predvolené limity; vyplývajú zo zmluvy (čl. 9.1). Predávajúci môže začať s ukončením predaja až potom, čo je platba v omeškaní najmenej 14 dní a v omeškaní je najmenej {tenth} (jedna splátka) alebo {twentieth} (dve a viac splátok) – v tomto obchode je potrebný počet splátok v omeškaní: {needed}. Predávajúci potom musí písomne poskytnúť dodatočnú lehotu najmenej 14 dní; až po jej uplynutí môže od zmluvy odstúpiť a požadovať vrátenie vozidla.',
    thresholdTitle: 'Dosiahnutý zmluvný limit: {plate}',
    threshold:
      'Splátky v omeškaní dosahujú limit podľa čl. 9.1 zmluvy. Ďalším krokom je písomná dodatočná lehota na zaplatenie v dĺžke najmenej 14 dní (täiendav tähtaeg, VÕS § 114). Až ak márne uplynie, môžete požadovať celý zvyšok kúpnej ceny alebo od zmluvy odstúpiť a požadovať vrátenie vozidla. Vozidlo si nesmiete vziať sami: vracia sa dobrovoľne na základe protokolu o vrátení alebo prostredníctvom súdu a súdneho exekútora (kohtutäitur). Imobilizér sa na vymáhanie platieb nepoužíva.',
    checkRegister: 'Kupujúci je zapísaný v registri vozidiel (Transpordiamet) ako zodpovedný používateľ (vastutav kasutaja); vlastníkom zostáva predávajúci.',
    checkInsurance: 'Povinné zmluvné poistenie (liikluskindlustus) uzavreté kupujúcim platí odo dňa odovzdania a predávajúci je uvedený ako oprávnená osoba v havarijnom poistení (kasko).',
    afterPaid:
      'Vlastnícke právo prešlo na kupujúceho dňom poslednej platby. Do 5 pracovných dní podajú strany v Transpordiamete spoločnú žiadosť o zápis kupujúceho ako vlastníka, alebo predávajúci oznámi prevod a kupujúci požiada o zápis zmeny.',
    terminationHint:
      'Zaznamenajte ukončenie, ak ste od zmluvy odstúpili a vozidlo vám bolo vrátené (dobrovoľne alebo prostredníctvom súdu a súdneho exekútora), alebo ak ste sa s kupujúcim dohodli na ukončení predaja. Faktúry za splátky a upomienky sa zastavia. Tento krok nie je možné vrátiť.',
    reasonRepossessed: 'Predávajúci odstúpil od zmluvy a vozidlo bolo vrátené',
    settlement:
      'RAHTIS vyúčtovanie nepočíta ani nevykonáva. Konečné vyúčtovanie (lõpparveldus) podľa čl. 9.6 zmluvy prebieha medzi stranami; spor rozhoduje súd. Ako naložiť s DPH pri vrátení vozidla (dobropis alebo ďalší predaj), dohodnite s účtovníkom. Kupujúci do 5 pracovných dní od vrátenia požiada o výmaz svojho zápisu ako zodpovedného používateľa z registra vozidiel.',
  },
  hu: {
    intro:
      'Adja el saját járművét részletre ellenőrzött fuvarozónak, vagy vásároljon járművet részletre. A RAHTIS elkészíti az észt jog szerinti szerződést (tulajdonjog-fenntartással történő adásvétel, võlaõigusseadus § 233), a fizetési ütemtervet és a számlákat az eladó nevében; a vevő közvetlenül az eladó számlájára fizet.',
    introSeller:
      'Adjon el járművet részletre ellenőrzött fuvarozónak. Adja hozzá az eladni kívánt járművet; ellenőrizzük az adatait, és jóváhagyás után közzéteheti a hirdetést. A RAHTIS elkészíti az észt jog szerinti szerződést (tulajdonjog-fenntartással történő adásvétel, võlaõigusseadus § 233), a fizetési ütemtervet és a számlákat az eladó nevében; a vevő közvetlenül az Ön számlájára fizet.',
    notAllowed:
      'Részletre bármely, a RAHTIS-ban regisztrált, ellenőrzött észt cég értékesíthet járművet; a vevő mindig ellenőrzött észt fuvarozó. Az eladást a cég fő felhasználója végzi.',
    contract: 'Részletvételi szerződés (PDF, észt nyelven)',
    nextSteps:
      'Az átadás előtt: aláírt szerződés, kifizetett első számla, a vevő felelős használóként (vastutav kasutaja) bejegyezve az észt járműnyilvántartásba (liiklusregister, Transpordiamet), miközben a tulajdonos az eladó marad – a kérelmet az eladó nyújtja be a vevő írásbeli hozzájárulásával a változástól számított 5 munkanapon belül; a vevő által az átadás napjától megkötött kötelező gépjármű-felelősségbiztosítás (liikluskindlustus), és az eladó kedvezményezettként szerepel a casco kötvényen (kasko). Díjazás ellenében végzett árufuvarozás előtt a vevő beszerzi a járműre a tevékenységi engedélye másolatát (tegevusloa ärakiri).',
    invoiceNote:
      'A számlákat PDF formátumban küldjük. Ha a vevő a cégnyilvántartásban (äriregister) e-számla-fogadóként szerepel, és e-számlát (e-arve) kér, az eladónak saját könyvelőprogramjából gépi feldolgozásra alkalmas számlát kell küldenie – a RAHTIS nem állít elő e-számlát.',
    thresholdsText:
      'Az észt jog nem határoz meg alapértelmezett határokat; ezek a szerződésből következnek (9.1. pont). Az eladó csak akkor kezdheti meg az adásvétel megszüntetését, ha egy fizetés legalább 14 napja késik, és legalább {tenth} (egy részlet) vagy {twentieth} (két vagy több részlet) lejárt – ebben az ügyletben ehhez szükséges lejárt részletek száma: {needed}. Az eladónak ezután írásban legalább 14 napos póthatáridőt kell adnia; csak ennek leteltével állhat el a szerződéstől, és kérheti a jármű visszaadását.',
    thresholdTitle: 'Elérte a szerződéses határt: {plate}',
    threshold:
      'A lejárt részletek elérik a szerződés 9.1. pontja szerinti határt. A következő lépés a fizetésre adott legalább 14 napos írásbeli póthatáridő (täiendav tähtaeg, VÕS § 114). Csak ha az fizetés nélkül telik el, követelheti a teljes fennmaradó összeget, vagy állhat el a szerződéstől és kérheti a jármű visszaadását. A járművet nem veheti el saját maga: visszaadási jegyzőkönyvvel önként adják vissza, vagy bíróság és végrehajtó (kohtutäitur) útján. Az indításgátló nem használható követelésbehajtásra.',
    checkRegister: 'A vevő felelős használóként (vastutav kasutaja) be van jegyezve a járműnyilvántartásba (Transpordiamet); a tulajdonos az eladó marad.',
    checkInsurance: 'A vevő által megkötött kötelező gépjármű-felelősségbiztosítás (liikluskindlustus) az átadás napjától hatályos, és az eladó kedvezményezettként szerepel a casco kötvényen (kasko).',
    afterPaid:
      'A tulajdonjog az utolsó fizetés napján átszállt a vevőre. 5 munkanapon belül a felek közös kérelmet nyújtanak be a Transpordiamethez a vevő tulajdonosként való bejegyzésére, vagy az eladó bejelenti az átruházást, a vevő pedig kéri a változás bejegyzését.',
    terminationHint:
      'Az adásvétel megszűnését akkor rögzítse, ha elállt a szerződéstől, és a járművet visszaadták Önnek (önként vagy bíróság és végrehajtó útján), vagy ha a vevővel megállapodtak az adásvétel megszüntetéséről. A részletszámlák és az emlékeztetők leállnak. A művelet nem vonható vissza.',
    reasonRepossessed: 'Az eladó elállt a szerződéstől, és a járművet visszaadták',
    settlement:
      'A RAHTIS az elszámolást nem számítja ki és nem végzi el. A szerződés 9.6. pontja szerinti végső elszámolás (lõpparveldus) a felek között történik; jogvita esetén a bíróság dönt. A visszaadáskori áfakezelést (jóváíró számla vagy továbbértékesítés) könyvelővel kell egyeztetni. A vevő a visszaadástól számított 5 munkanapon belül kéri felelős használóként való törlését a járműnyilvántartásból.',
  },
};
