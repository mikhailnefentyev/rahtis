import type { Locale } from '../../i18n/config.ts';
import type { InstallmentLawCopy } from './types.ts';

/**
 * Латвия — тексты кабинета на десяти языках (23.11.2026). Источник фактов —
 * docs/equipment-sale/countries/lv.md:
 *   · специального закона нет: nomaksas pirkums, Civillikums 2069.–2071. p.;
 *   · порог — закон, императивно (2070. p.): два пропущенных срока платежа;
 *     ни дней, ни доли цены. Толкование не подтверждено практикой, поэтому
 *     везде осторожный вариант договора: оба платежа просрочены и не уплачены,
 *     затем письменное предупреждение на 14 дней. Одна просрочка, даже
 *     крупного последнего платежа, даёт только взыскание долга;
 *   · забрать машину самому нельзя (1732. p.): добровольно по акту либо суд
 *     и zvērināts tiesu izpildītājs;
 *   · расчёт при возврате обязателен (2070. p.): плата за пользование и
 *     убытки, все платежи покупателя засчитываются, излишек возвращается;
 *   · реестр — CSDD: продавец īpašnieks, покупатель turētājs, пять дней;
 *     OCTA — кто оформляет, решает договор (п. 7.1), по закону обязанность
 *     на собственнике;
 *   · с 01.01.2028 счёт между латвийскими компаниями — только
 *     структурированный электронный: платформа с этой даты шлёт уведомления.
 * Исследование не проверено латвийским адвокатом; тексты носителем языка не
 * вычитаны — вычитать до рекламы раздела.
 */
export const LV_TEXTS: Record<Locale, InstallmentLawCopy> = {
  fi: {
    intro:
      'Myy oma auto osamaksulla tarkastetulle kuljetusliikkeelle tai osta auto osamaksulla. RAHTIS laatii Latvian lain mukaisen osamaksusopimuksen (nomaksas pirkums, Civillikums 2069–2071 §), maksusuunnitelman ja laskut myyjän nimissä; ostaja maksaa suoraan myyjän tilille.',
    introSeller:
      'Myy auto osamaksulla tarkastetulle kuljetusliikkeelle. Lisää myytävä auto, me tarkastamme sen tiedot, ja hyväksynnän jälkeen voit julkaista myynti-ilmoituksen. RAHTIS laatii Latvian lain mukaisen osamaksusopimuksen (nomaksas pirkums, Civillikums 2069–2071 §), maksusuunnitelman ja laskut myyjän nimissä; ostaja maksaa suoraan tilillesi.',
    notAllowed:
      'Kalustoa voi myydä osamaksulla jokainen RAHTIKSEEN rekisteröitynyt ja tarkastettu latvialainen yritys, ja ostajana on aina tarkastettu latvialainen kuljetusliike. Kaupan tekee yrityksen pääkäyttäjä.',
    contract: 'Osamaksusopimus (PDF, latviaksi)',
    nextSteps:
      'Ennen luovutusta: sopimus allekirjoitettu, ensimmäinen lasku maksettu, ostaja rekisteröity CSDD:ssä haltijaksi (turētājs) ja myyjä edelleen omistajana (īpašnieks) – hakemuksen tekee myyjä, ja ostaja on paikalla tai antaa kirjallisen valtakirjan (muutos rekisteröidään viiden päivän kuluessa); pakollinen liikennevakuutus (OCTA) on voimassa luovutuspäivästä (sopimuksen kohta 7.1 kertoo, kumpi sen ottaa; lain mukaan velvollisuus on omistajalla, jos vakuutusta ei ole), ja KASKO-vakuutuksessa korvauksen saajaksi on merkitty myyjä. Ennen kaupallisia kuljetuksia ostaja hankkii autolle yhteisön liikenneluvan jäljennöksen tai lisenssikortin (licences kartīte).',
    invoiceNote:
      'Laskut lähetetään PDF-muodossa; tämä käy niin kauan kuin ostaja hyväksyy sähköisen laskun. 1.1.2028 alkaen latvialaisten yritysten välisten laskujen on oltava rakenteisia verkkolaskuja: siitä päivästä RAHTIS lähettää vain maksuilmoituksia, ja laskut myyjä laatii omassa taloushallinto-ohjelmassaan.',
    thresholdsText:
      'Latvian lain (Civillikums 2070 §) mukaan myyjä voi vaatia sopimuksen purkamista ja auton palauttamista vasta, kun kaksi maksuerän eräpäivää on jäänyt väliin ja molemmat erät ovat edelleen maksamatta; sopimus edellyttää sen jälkeen kirjallista varoitusta ja vähintään 14 päivän maksuaikaa. Yhden erän viivästys – myös suuren viimeisen erän – antaa oikeuden vain periä erääntynyt määrä.',
    thresholdTitle: 'Kaksi erää myöhässä: {plate}',
    threshold:
      'Kaksi maksuerän eräpäivää on jäänyt väliin, ja molemmat erät ovat maksamatta (Civillikums 2070 §, sopimuksen kohta 9.1). Seuraava vaihe on kirjallinen varoitus, jossa ostajalle annetaan vähintään 14 päivää maksaa. Vasta sen jälkeen voit vaatia sopimuksen purkamista ja auton palauttamista. Autoa ei saa ottaa itse: se luovutetaan vapaaehtoisesti luovutuspöytäkirjalla tai tuomioistuimen ja ulosottomiehen (zvērināts tiesu izpildītājs) kautta. Käynnistyksenestoa ei käytetä perintään.',
    checkRegister: 'Ostaja on rekisteröity CSDD:ssä haltijaksi (turētājs), myyjä on edelleen omistaja (īpašnieks).',
    checkInsurance: 'Pakollinen liikennevakuutus (OCTA) on voimassa luovutuspäivästä, ja KASKO-vakuutuksessa korvauksen saajaksi on merkitty myyjä.',
    afterPaid:
      'Omistusoikeus siirtyi ostajalle viimeisen maksun päivänä. Myyjä antaa viiden päivän kuluessa ostajalle kirjallisen vahvistuksen ja tekee tarvittavat toimet, jotta CSDD rekisteröi omistajanvaihdoksen.',
    terminationHint:
      'Kirjaa kauppa päättyneeksi, kun sopimus on purettu ja auto on luovutettu sinulle takaisin (vapaaehtoisesti tai tuomioistuimen ja ulosottomiehen kautta) tai kun olette sopineet ostajan kanssa kaupan purkamisesta. Maksuerien laskutus ja muistutukset loppuvat. Merkintää ei voi perua.',
    reasonRepossessed: 'Sopimus on purettu ja auto on palautettu myyjälle',
    settlement:
      'RAHTIS ei laske eikä toimita tilitystä. Civillikums 2070 §:n mukainen keskinäinen tilitys (savstarpējais norēķins) on pakollinen: myyjälle kuuluu korvaus käytöstä ja vahingoista, kaikki ostajan maksut luetaan hyväksi ja ylijäämä palautetaan ostajalle. Osapuolet tekevät tilityksen keskenään; riidan ratkaisee tuomioistuin. Palautuksen arvonlisäveroasiakirjat laaditaan kirjanpitäjän kanssa. Palautuksen jälkeen myyjä hakee CSDD:ltä haltijamerkinnän poistamista.',
  },
  en: {
    intro:
      'Sell your own truck in instalments to a verified carrier, or buy one in instalments. RAHTIS prepares an instalment purchase contract under Latvian law (nomaksas pirkums, Civillikums 2069.–2071. p.), the payment plan and the invoices in the seller’s name; the buyer pays straight to the seller’s account.',
    introSeller:
      'Sell a truck in instalments to a verified carrier. Add the vehicle you want to sell; we check its details, and once it is approved you can publish a listing. RAHTIS prepares an instalment purchase contract under Latvian law (nomaksas pirkums, Civillikums 2069.–2071. p.), the payment plan and the invoices in the seller’s name; the buyer pays straight to your account.',
    notAllowed:
      'Any verified Latvian company registered in RAHTIS can sell equipment in instalments; the buyer is always a verified Latvian carrier. The sale is made by the company’s main user.',
    contract: 'Instalment purchase contract (PDF, in Latvian)',
    nextSteps:
      'Before handover: contract signed, first invoice paid, the buyer registered with CSDD as holder (turētājs) while the seller stays the owner (īpašnieks) – the seller applies, and the buyer attends or gives a written power of attorney (the change is registered within 5 days); compulsory motor insurance (OCTA) in force from the handover date (clause 7.1 of the contract says who takes it out; by law the duty stays with the owner if there is no policy), and the seller named as recipient of the indemnity on the KASKO policy. Before commercial carriage the buyer obtains a copy of the Community licence or a licence card (licences kartīte) for the vehicle.',
    invoiceNote:
      'Invoices are sent as PDF; this works as long as the buyer accepts electronic invoices. From 1 January 2028 invoices between Latvian companies must be structured e-invoices: from that date RAHTIS sends payment notices only, and the seller issues the invoices from its own accounting system.',
    thresholdsText:
      'Under Latvian law (Civillikums 2070. p.) the seller may ask to cancel the contract and get the truck back only when two instalment dates have been missed and both instalments are still unpaid; the contract then requires a written warning with at least 14 days to pay. One missed instalment – even a large final one – gives only the right to recover the overdue amount.',
    thresholdTitle: 'Two instalments overdue: {plate}',
    threshold:
      'Two instalment dates have been missed and both instalments are unpaid (Civillikums 2070. p., clause 9.1 of the contract). The next step is a written warning giving the buyer at least 14 days to pay. Only after that may you ask to cancel the contract and get the vehicle back. You may not take the vehicle yourself: it is handed back voluntarily under a handover record, or through a court and a sworn bailiff (zvērināts tiesu izpildītājs). The immobiliser is not used for debt collection.',
    checkRegister: 'The buyer is registered with CSDD as holder (turētājs); the seller remains the owner (īpašnieks).',
    checkInsurance: 'Compulsory motor insurance (OCTA) is in force from the handover date, and the seller is named as recipient of the indemnity on the KASKO policy.',
    afterPaid:
      'Ownership passed to the buyer on the day of the last payment. Within 5 days the seller gives the buyer a written confirmation and does what is needed for CSDD to register the change of owner.',
    terminationHint:
      'Record this when the contract has been cancelled and the vehicle handed back to you (voluntarily or through a court and a sworn bailiff), or when you and the buyer have agreed to end the sale. Instalment invoices and reminders stop. This cannot be undone.',
    reasonRepossessed: 'The contract was cancelled and the vehicle handed back to the seller',
    settlement:
      'RAHTIS does not calculate or carry out the settlement. The mutual settlement (savstarpējais norēķins) under Civillikums 2070. p. is mandatory: the seller is due compensation for use and for damage, all the buyer’s payments are counted, and any surplus is returned to the buyer. The parties make it between themselves; a dispute is decided by a court. VAT documents for the return are prepared with an accountant. After the return the seller applies to CSDD to remove the holder entry.',
  },
  sv: {
    intro:
      'Sälj din egen bil på avbetalning till ett kontrollerat åkeri eller köp en bil på avbetalning. RAHTIS upprättar ett avbetalningsavtal enligt lettisk lag (nomaksas pirkums, Civillikums 2069–2071 §), en betalningsplan och fakturor i säljarens namn; köparen betalar direkt till säljarens konto.',
    introSeller:
      'Sälj en bil på avbetalning till ett kontrollerat åkeri. Lägg till bilen du vill sälja; vi kontrollerar uppgifterna, och när den har godkänts kan du publicera en annons. RAHTIS upprättar ett avbetalningsavtal enligt lettisk lag (nomaksas pirkums, Civillikums 2069–2071 §), en betalningsplan och fakturor i säljarens namn; köparen betalar direkt till ditt konto.',
    notAllowed:
      'Varje kontrollerat lettiskt företag som är registrerat i RAHTIS kan sälja fordon på avbetalning; köparen är alltid ett kontrollerat lettiskt åkeri. Köpet görs av företagets huvudanvändare.',
    contract: 'Avbetalningsavtal (PDF, på lettiska)',
    nextSteps:
      'Före överlämnandet: avtalet undertecknat, första fakturan betald, köparen registrerad hos CSDD som brukare (turētājs) och säljaren kvar som ägare (īpašnieks) – säljaren ansöker, och köparen är närvarande eller ger en skriftlig fullmakt (ändringen registreras inom 5 dagar); obligatorisk trafikförsäkring (OCTA) gäller från överlämnandedagen (avtalets punkt 7.1 anger vem som tecknar den; enligt lag ligger skyldigheten på ägaren om försäkring saknas), och säljaren står som ersättningsmottagare i KASKO-försäkringen. Före yrkesmässiga transporter skaffar köparen en kopia av gemenskapstillståndet eller ett licenskort (licences kartīte) för bilen.',
    invoiceNote:
      'Fakturorna skickas som PDF; det fungerar så länge köparen godtar elektroniska fakturor. Från den 1 januari 2028 måste fakturor mellan lettiska företag vara strukturerade e-fakturor: från den dagen skickar RAHTIS bara betalningsaviseringar, och säljaren utfärdar fakturorna i sitt eget ekonomisystem.',
    thresholdsText:
      'Enligt lettisk lag (Civillikums 2070 §) får säljaren begära att avtalet hävs och att bilen lämnas tillbaka först när två förfallodagar har missats och båda delbetalningarna fortfarande är obetalda; avtalet kräver därefter en skriftlig varning med minst 14 dagar att betala. En missad delbetalning – även en stor sista – ger bara rätt att driva in det förfallna beloppet.',
    thresholdTitle: 'Två delbetalningar försenade: {plate}',
    threshold:
      'Två förfallodagar har missats och båda delbetalningarna är obetalda (Civillikums 2070 §, avtalets punkt 9.1). Nästa steg är en skriftlig varning som ger köparen minst 14 dagar att betala. Först därefter får du begära att avtalet hävs och att fordonet lämnas tillbaka. Du får inte själv ta fordonet: det lämnas tillbaka frivilligt med ett överlämnandeprotokoll eller via domstol och exekutor (zvērināts tiesu izpildītājs). Startspärr används inte för indrivning.',
    checkRegister: 'Köparen är registrerad hos CSDD som brukare (turētājs); säljaren är fortfarande ägare (īpašnieks).',
    checkInsurance: 'Obligatorisk trafikförsäkring (OCTA) gäller från överlämnandedagen, och säljaren står som ersättningsmottagare i KASKO-försäkringen.',
    afterPaid:
      'Äganderätten övergick till köparen den dag den sista betalningen kom in. Inom 5 dagar ger säljaren köparen en skriftlig bekräftelse och gör det som behövs för att CSDD ska registrera ägarbytet.',
    terminationHint:
      'Registrera detta när avtalet har hävts och fordonet har lämnats tillbaka till dig (frivilligt eller via domstol och exekutor), eller när du och köparen har kommit överens om att avsluta köpet. Fakturor för delbetalningar och påminnelser upphör. Det går inte att ångra.',
    reasonRepossessed: 'Avtalet har hävts och fordonet har lämnats tillbaka till säljaren',
    settlement:
      'RAHTIS beräknar eller genomför inte avräkningen. Den ömsesidiga avräkningen (savstarpējais norēķins) enligt Civillikums 2070 § är tvingande: säljaren har rätt till ersättning för nyttjandet och för skada, alla köparens betalningar räknas av och ett överskott betalas tillbaka till köparen. Parterna gör avräkningen sinsemellan; en tvist avgörs av domstol. Momsdokumenten vid återlämnandet upprättas tillsammans med en redovisare. Efter återlämnandet ansöker säljaren hos CSDD om att brukaren stryks.',
  },
  et: {
    intro:
      'Müüge oma veok järelmaksuga kontrollitud veoettevõtjale või ostke veok järelmaksuga. RAHTIS koostab Läti õiguse kohase järelmaksuga ostu lepingu (nomaksas pirkums, Civillikums 2069.–2071. p.), maksegraafiku ja arved müüja nimel; ostja tasub otse müüja kontole.',
    introSeller:
      'Müüge veok järelmaksuga kontrollitud veoettevõtjale. Lisage müüdav veok; kontrollime selle andmed ja pärast heakskiitmist saate avaldada müügikuulutuse. RAHTIS koostab Läti õiguse kohase järelmaksuga ostu lepingu (nomaksas pirkums, Civillikums 2069.–2071. p.), maksegraafiku ja arved müüja nimel; ostja tasub otse teie kontole.',
    notAllowed:
      'Järelmaksuga saab tehnikat müüa iga RAHTISes registreeritud ja kontrollitud Läti ettevõte; ostja on alati kontrollitud Läti veoettevõtja. Tehingu teeb ettevõtte peakasutaja.',
    contract: 'Järelmaksuga ostu leping (PDF, läti keeles)',
    nextSteps:
      'Enne üleandmist: leping allkirjastatud, esimene arve tasutud, ostja registreeritud CSDD-s valdajana (turētājs) ja müüja jätkuvalt omanikuna (īpašnieks) – taotluse esitab müüja, ostja on kohal või annab kirjaliku volikirja (muudatus registreeritakse 5 päeva jooksul); kohustuslik liikluskindlustus (OCTA) kehtib üleandmise päevast (lepingu punkt 7.1 ütleb, kes selle sõlmib; seaduse järgi lasub kohustus omanikul, kui poliisi ei ole) ja KASKO-kindlustuses on hüvitise saajaks märgitud müüja. Enne tasulisi vedusid hangib ostja sõidukile ühenduse tegevusloa koopia või litsentsikaardi (licences kartīte).',
    invoiceNote:
      'Arved saadetakse PDF-vormingus; see sobib seni, kuni ostja elektroonilist arvet aktsepteerib. Alates 1. jaanuarist 2028 peavad Läti ettevõtete vahelised arved olema struktureeritud e-arved: sellest päevast saadab RAHTIS ainult makseteatisi ja arved koostab müüja oma raamatupidamissüsteemis.',
    thresholdsText:
      'Läti seaduse (Civillikums 2070. p.) järgi võib müüja nõuda lepingu tühistamist ja veoki tagastamist alles siis, kui kaks maksetähtpäeva on mööda lastud ja mõlemad maksed on endiselt tasumata; leping nõuab seejärel kirjalikku hoiatust vähemalt 14-päevase tähtajaga. Ühe makse hilinemine – ka suure viimase makse – annab õiguse üksnes võlg sisse nõuda.',
    thresholdTitle: 'Kaks makset on hilinenud: {plate}',
    threshold:
      'Kaks maksetähtpäeva on mööda lastud ja mõlemad maksed on tasumata (Civillikums 2070. p., lepingu punkt 9.1). Järgmine samm on kirjalik hoiatus, millega antakse ostjale tasumiseks vähemalt 14 päeva. Alles pärast seda võite nõuda lepingu tühistamist ja sõiduki tagastamist. Sõidukit ei tohi ise ära võtta: see antakse tagasi vabatahtlikult akti alusel või kohtu ja kohtutäituri (zvērināts tiesu izpildītājs) kaudu. Käivitustõket võla sissenõudmiseks ei kasutata.',
    checkRegister: 'Ostja on registreeritud CSDD-s valdajana (turētājs), müüja on jätkuvalt omanik (īpašnieks).',
    checkInsurance: 'Kohustuslik liikluskindlustus (OCTA) kehtib üleandmise päevast ja KASKO-kindlustuses on hüvitise saajaks märgitud müüja.',
    afterPaid:
      'Omand läks ostjale üle viimase makse laekumise päeval. Müüja annab ostjale 5 päeva jooksul kirjaliku kinnituse ja teeb vajalikud toimingud, et CSDD registreeriks omanikuvahetuse.',
    terminationHint:
      'Märkige tehing lõppenuks, kui leping on tühistatud ja sõiduk on teile tagasi antud (vabatahtlikult või kohtu ja kohtutäituri kaudu) või kui olete ostjaga kokku leppinud tehingu lõpetamises. Maksete arved ja meeldetuletused lõpevad. Märget ei saa tagasi võtta.',
    reasonRepossessed: 'Leping on tühistatud ja sõiduk on müüjale tagasi antud',
    settlement:
      'RAHTIS arveldust ei arvuta ega tee. Civillikums 2070. p. kohane vastastikune arveldus (savstarpējais norēķins) on kohustuslik: müüjal on õigus tasule kasutamise eest ja kahju hüvitamisele, kõik ostja maksed arvestatakse ja ülejääk tagastatakse ostjale. Pooled teevad arvelduse omavahel; vaidluse lahendab kohus. Tagastamise käibemaksudokumendid koostatakse koos raamatupidajaga. Pärast tagastamist taotleb müüja CSDD-lt valdaja kande kustutamist.',
  },
  lv: {
    intro:
      'Pārdodiet savu automašīnu uz nomaksu pārbaudītam pārvadātājam vai iegādājieties automašīnu uz nomaksu. RAHTIS sagatavo nomaksas pirkuma līgumu saskaņā ar Latvijas tiesībām (Civillikuma 2069.–2071. pants), maksājumu grafiku un rēķinus pārdevēja vārdā; pircējs maksā tieši uz pārdevēja kontu.',
    introSeller:
      'Pārdodiet automašīnu uz nomaksu pārbaudītam pārvadātājam. Pievienojiet pārdodamo automašīnu; mēs pārbaudīsim tās datus, un pēc apstiprināšanas varēsiet publicēt sludinājumu. RAHTIS sagatavo nomaksas pirkuma līgumu saskaņā ar Latvijas tiesībām (Civillikuma 2069.–2071. pants), maksājumu grafiku un rēķinus pārdevēja vārdā; pircējs maksā tieši uz jūsu kontu.',
    notAllowed:
      'Tehniku uz nomaksu var pārdot jebkurš RAHTIS reģistrēts un pārbaudīts Latvijas uzņēmums; pircējs vienmēr ir pārbaudīts Latvijas pārvadātājs. Darījumu noformē uzņēmuma galvenais lietotājs.',
    contract: 'Nomaksas pirkuma līgums (PDF)',
    nextSteps:
      'Pirms nodošanas: līgums parakstīts, pirmais rēķins samaksāts, pircējs CSDD reģistrēts kā turētājs, bet pārdevējs joprojām ir īpašnieks – iesniegumu iesniedz pārdevējs, pircējs ierodas klātienē vai izsniedz rakstveida pilnvaru (izmaiņas reģistrē 5 dienu laikā); OCTA ir spēkā no nodošanas dienas (līguma 7.1. punkts nosaka, kurš to noslēdz; saskaņā ar likumu pienākums paliek īpašniekam, ja polises nav), un KASKO polisē pārdevējs norādīts kā apdrošināšanas atlīdzības saņēmējs. Pirms komercpārvadājumiem pircējs saņem automašīnai Eiropas Kopienas atļaujas kopiju vai licences kartīti.',
    invoiceNote:
      'Rēķinus nosūta PDF formātā; tas ir derīgi, kamēr pircējs pieņem elektroniskus rēķinus. No 2028. gada 1. janvāra rēķiniem starp Latvijas uzņēmumiem jābūt strukturētiem elektroniskiem rēķiniem: no šīs dienas RAHTIS nosūta tikai maksājuma paziņojumus, bet rēķinus pārdevējs izraksta savā grāmatvedības sistēmā.',
    thresholdsText:
      'Saskaņā ar Civillikuma 2070. pantu pārdevējs var prasīt līguma atcelšanu un automašīnas atdošanu tikai tad, ja palaisti garām divi maksājumu termiņi un abi maksājumi joprojām nav samaksāti; pēc tam līgums prasa rakstveida brīdinājumu ar vismaz 14 dienu termiņu samaksai. Viena maksājuma kavējums – arī liela pēdējā maksājuma – dod tikai tiesības piedzīt nokavēto summu.',
    thresholdTitle: 'Nokavēti divi maksājumi: {plate}',
    threshold:
      'Palaisti garām divi maksājumu termiņi, un abi maksājumi nav samaksāti (Civillikuma 2070. pants, līguma 9.1. punkts). Nākamais solis ir rakstveida brīdinājums, kurā pircējam dod vismaz 14 dienas samaksai. Tikai pēc tam varat prasīt līguma atcelšanu un transportlīdzekļa atdošanu. Transportlīdzekli nedrīkst pārņemt patvaļīgi: to nodod labprātīgi ar pieņemšanas–nodošanas aktu vai ar tiesas un zvērināta tiesu izpildītāja starpniecību. Iedarbināšanas bloķēšanu parāda piedziņai neizmanto.',
    checkRegister: 'Pircējs CSDD ir reģistrēts kā turētājs; pārdevējs joprojām ir īpašnieks.',
    checkInsurance: 'OCTA ir spēkā no nodošanas dienas, un KASKO polisē pārdevējs norādīts kā apdrošināšanas atlīdzības saņēmējs.',
    afterPaid:
      'Īpašuma tiesības pārgāja pircējam pēdējā maksājuma saņemšanas dienā. Pārdevējs 5 dienu laikā izsniedz pircējam rakstveida apliecinājumu un veic nepieciešamās darbības, lai CSDD reģistrētu īpašnieka maiņu.',
    terminationHint:
      'Reģistrējiet pirkuma izbeigšanos, kad līgums ir atcelts un transportlīdzeklis jums ir atdots (labprātīgi vai ar tiesas un zvērināta tiesu izpildītāja starpniecību) vai kad esat ar pircēju vienojušies par līguma atcelšanu. Maksājumu rēķini un atgādinājumi tiek pārtraukti. Atzīmi nevar atsaukt.',
    reasonRepossessed: 'Līgums ir atcelts, un transportlīdzeklis atdots pārdevējam',
    settlement:
      'RAHTIS neaprēķina un neveic norēķinu. Savstarpējais norēķins saskaņā ar Civillikuma 2070. pantu ir obligāts: pārdevējam pienākas atlīdzība par lietošanu un zaudējumiem, visi pircēja maksājumi tiek ieskaitīti, un pārpalikumu atmaksā pircējam. Puses to veic savā starpā; strīdu izšķir tiesa. PVN dokumentus, atdodot transportlīdzekli, sagatavo kopā ar grāmatvedi. Pēc atdošanas pārdevējs iesniedz CSDD iesniegumu par turētāja dzēšanu.',
  },
  lt: {
    intro:
      'Parduokite savo sunkvežimį išsimokėtinai patikrintam vežėjui arba pirkite sunkvežimį išsimokėtinai. RAHTIS parengia pirkimo išsimokėtinai sutartį pagal Latvijos teisę (nomaksas pirkums, Civillikums 2069–2071 str.), mokėjimų grafiką ir sąskaitas pardavėjo vardu; pirkėjas moka tiesiai į pardavėjo sąskaitą.',
    introSeller:
      'Parduokite sunkvežimį išsimokėtinai patikrintam vežėjui. Pridėkite parduodamą sunkvežimį; patikrinsime jo duomenis, o jį patvirtinus galėsite paskelbti skelbimą. RAHTIS parengia pirkimo išsimokėtinai sutartį pagal Latvijos teisę (nomaksas pirkums, Civillikums 2069–2071 str.), mokėjimų grafiką ir sąskaitas pardavėjo vardu; pirkėjas moka tiesiai į jūsų sąskaitą.',
    notAllowed:
      'Techniką išsimokėtinai gali parduoti kiekviena RAHTIS užregistruota ir patikrinta Latvijos įmonė; pirkėjas visada yra patikrintas Latvijos vežėjas. Sandorį sudaro pagrindinis įmonės naudotojas.',
    contract: 'Pirkimo išsimokėtinai sutartis (PDF, latvių kalba)',
    nextSteps:
      'Iki perdavimo: sutartis pasirašyta, pirmoji sąskaita apmokėta, pirkėjas įregistruotas CSDD kaip valdytojas (turētājs), o pardavėjas lieka savininku (īpašnieks) – prašymą pateikia pardavėjas, pirkėjas atvyksta arba duoda rašytinį įgaliojimą (pakeitimas įregistruojamas per 5 dienas); privalomasis draudimas (OCTA) galioja nuo perdavimo dienos (sutarties 7.1 punkte nurodyta, kas jį sudaro; pagal įstatymą pareiga lieka savininkui, jei poliso nėra), o KASKO draudime pardavėjas nurodytas išmokos gavėju. Prieš komercinius vežimus pirkėjas gauna sunkvežimiui Bendrijos licencijos kopiją arba licencijos kortelę (licences kartīte).',
    invoiceNote:
      'Sąskaitos siunčiamos PDF formatu; tai tinka tol, kol pirkėjas priima elektronines sąskaitas. Nuo 2028 m. sausio 1 d. sąskaitos tarp Latvijos įmonių turi būti struktūrizuotos e. sąskaitos: nuo tos dienos RAHTIS siunčia tik mokėjimo pranešimus, o sąskaitas pardavėjas išrašo savo apskaitos sistemoje.',
    thresholdsText:
      'Pagal Latvijos įstatymą (Civillikums 2070 str.) pardavėjas gali reikalauti nutraukti sutartį ir grąžinti sunkvežimį tik tada, kai praleisti du įmokų terminai ir abi įmokos vis dar nesumokėtos; tada sutartis reikalauja rašytinio įspėjimo su bent 14 dienų terminu sumokėti. Viena praleista įmoka – net ir didelė paskutinė – suteikia tik teisę išieškoti pradelstą sumą.',
    thresholdTitle: 'Vėluoja dvi įmokos: {plate}',
    threshold:
      'Praleisti du įmokų terminai ir abi įmokos nesumokėtos (Civillikums 2070 str., sutarties 9.1 punktas). Kitas žingsnis – rašytinis įspėjimas, kuriuo pirkėjui duodama bent 14 dienų sumokėti. Tik po to galite reikalauti nutraukti sutartį ir grąžinti transporto priemonę. Pasiimti transporto priemonės patys negalite: ji grąžinama savanoriškai pagal perdavimo aktą arba per teismą ir prisiekusįjį antstolį (zvērināts tiesu izpildītājs). Užvedimo blokavimas skolai išieškoti nenaudojamas.',
    checkRegister: 'Pirkėjas įregistruotas CSDD kaip valdytojas (turētājs); pardavėjas lieka savininku (īpašnieks).',
    checkInsurance: 'Privalomasis draudimas (OCTA) galioja nuo perdavimo dienos, o KASKO draudime pardavėjas nurodytas išmokos gavėju.',
    afterPaid:
      'Nuosavybės teisė perėjo pirkėjui paskutinio mokėjimo gavimo dieną. Per 5 dienas pardavėjas išduoda pirkėjui rašytinį patvirtinimą ir atlieka veiksmus, reikalingus, kad CSDD įregistruotų savininko pasikeitimą.',
    terminationHint:
      'Pažymėkite sandorio pabaigą, kai sutartis nutraukta ir transporto priemonė jums grąžinta (savanoriškai arba per teismą ir antstolį) arba kai su pirkėju susitarėte nutraukti sandorį. Įmokų sąskaitos ir priminimai nebesiunčiami. Žymos atšaukti negalima.',
    reasonRepossessed: 'Sutartis nutraukta, transporto priemonė grąžinta pardavėjui',
    settlement:
      'RAHTIS atsiskaitymo neskaičiuoja ir neatlieka. Tarpusavio atsiskaitymas (savstarpējais norēķins) pagal Civillikums 2070 str. yra privalomas: pardavėjui priklauso atlyginimas už naudojimąsi ir nuostolius, visi pirkėjo mokėjimai įskaitomi, o perviršis grąžinamas pirkėjui. Šalys atsiskaito tarpusavyje; ginčą sprendžia teismas. PVM dokumentai grąžinant rengiami su buhalteriu. Po grąžinimo pardavėjas pateikia CSDD prašymą išbraukti valdytoją.',
  },
  pl: {
    intro:
      'Sprzedaj własny pojazd na raty sprawdzonemu przewoźnikowi albo kup pojazd na raty. RAHTIS przygotowuje umowę sprzedaży na raty według prawa łotewskiego (nomaksas pirkums, Civillikums art. 2069–2071), harmonogram płatności i faktury w imieniu sprzedawcy; kupujący płaci bezpośrednio na rachunek sprzedawcy.',
    introSeller:
      'Sprzedaj pojazd na raty sprawdzonemu przewoźnikowi. Dodaj pojazd, który chcesz sprzedać; sprawdzimy jego dane, a po zatwierdzeniu możesz opublikować ogłoszenie. RAHTIS przygotowuje umowę sprzedaży na raty według prawa łotewskiego (nomaksas pirkums, Civillikums art. 2069–2071), harmonogram płatności i faktury w imieniu sprzedawcy; kupujący płaci bezpośrednio na Twój rachunek.',
    notAllowed:
      'Sprzęt na raty może sprzedać każda sprawdzona łotewska firma zarejestrowana w RAHTIS; kupującym jest zawsze sprawdzony łotewski przewoźnik. Transakcję zawiera główny użytkownik firmy.',
    contract: 'Umowa sprzedaży na raty (PDF, po łotewsku)',
    nextSteps:
      'Przed wydaniem: umowa podpisana, pierwsza faktura zapłacona, kupujący zarejestrowany w CSDD jako posiadacz (turētājs), a sprzedawca pozostaje właścicielem (īpašnieks) – wniosek składa sprzedawca, kupujący stawia się osobiście albo udziela pisemnego pełnomocnictwa (zmianę rejestruje się w ciągu 5 dni); obowiązkowe ubezpieczenie OC (OCTA) obowiązuje od dnia wydania (pkt 7.1 umowy określa, kto je zawiera; zgodnie z ustawą obowiązek spoczywa na właścicielu, jeśli polisy nie ma), a w polisie KASKO sprzedawca jest wskazany jako odbiorca odszkodowania. Przed przewozami zarobkowymi kupujący uzyskuje dla pojazdu wypis z licencji wspólnotowej albo kartę licencyjną (licences kartīte).',
    invoiceNote:
      'Faktury są wysyłane w formacie PDF; jest to możliwe, dopóki kupujący akceptuje faktury elektroniczne. Od 1 stycznia 2028 r. faktury między łotewskimi firmami muszą być ustrukturyzowanymi e-fakturami: od tego dnia RAHTIS wysyła tylko zawiadomienia o płatności, a faktury sprzedawca wystawia we własnym systemie księgowym.',
    thresholdsText:
      'Według prawa łotewskiego (Civillikums art. 2070) sprzedawca może żądać rozwiązania umowy i zwrotu pojazdu dopiero wtedy, gdy minęły dwa terminy płatności rat i obie raty nadal nie są zapłacone; umowa wymaga następnie pisemnego ostrzeżenia z terminem co najmniej 14 dni na zapłatę. Jedna zaległa rata – nawet duża ostatnia – daje tylko prawo dochodzenia zaległej kwoty.',
    thresholdTitle: 'Dwie raty zaległe: {plate}',
    threshold:
      'Minęły dwa terminy płatności rat i obie raty nie są zapłacone (Civillikums art. 2070, pkt 9.1 umowy). Kolejny krok to pisemne ostrzeżenie dające kupującemu co najmniej 14 dni na zapłatę. Dopiero potem możesz żądać rozwiązania umowy i zwrotu pojazdu. Pojazdu nie wolno zabrać samodzielnie: jest on wydawany dobrowolnie na podstawie protokołu zdawczo-odbiorczego albo przez sąd i komornika (zvērināts tiesu izpildītājs). Blokady rozruchu nie stosuje się do windykacji.',
    checkRegister: 'Kupujący jest zarejestrowany w CSDD jako posiadacz (turētājs); sprzedawca pozostaje właścicielem (īpašnieks).',
    checkInsurance: 'Obowiązkowe ubezpieczenie OC (OCTA) obowiązuje od dnia wydania, a w polisie KASKO sprzedawca jest wskazany jako odbiorca odszkodowania.',
    afterPaid:
      'Własność przeszła na kupującego w dniu wpływu ostatniej płatności. W ciągu 5 dni sprzedawca wydaje kupującemu pisemne potwierdzenie i podejmuje czynności potrzebne do zarejestrowania zmiany właściciela w CSDD.',
    terminationHint:
      'Odnotuj zakończenie, gdy umowa została rozwiązana, a pojazd został Ci zwrócony (dobrowolnie albo przez sąd i komornika), albo gdy uzgodniłeś z kupującym zakończenie sprzedaży. Faktury za raty i przypomnienia przestają być wysyłane. Tej operacji nie można cofnąć.',
    reasonRepossessed: 'Umowa została rozwiązana, pojazd zwrócono sprzedawcy',
    settlement:
      'RAHTIS nie oblicza ani nie przeprowadza rozliczenia. Wzajemne rozliczenie (savstarpējais norēķins) według Civillikums art. 2070 jest obowiązkowe: sprzedawcy należy się wynagrodzenie za korzystanie i odszkodowanie, wszystkie wpłaty kupującego są zaliczane, a nadwyżka jest zwracana kupującemu. Strony rozliczają się między sobą; spór rozstrzyga sąd. Dokumenty VAT przy zwrocie przygotowuje się z księgowym. Po zwrocie sprzedawca składa w CSDD wniosek o wykreślenie posiadacza.',
  },
  de: {
    intro:
      'Verkaufen Sie Ihren eigenen Lkw auf Raten an ein geprüftes Transportunternehmen oder kaufen Sie einen Lkw auf Raten. RAHTIS erstellt einen Abzahlungskaufvertrag nach lettischem Recht (nomaksas pirkums, Civillikums Art. 2069–2071), den Zahlungsplan und die Rechnungen im Namen des Verkäufers; der Käufer zahlt direkt auf das Konto des Verkäufers.',
    introSeller:
      'Verkaufen Sie einen Lkw auf Raten an ein geprüftes Transportunternehmen. Fügen Sie das Fahrzeug hinzu, das Sie verkaufen möchten; wir prüfen die Angaben, und nach der Freigabe können Sie ein Angebot veröffentlichen. RAHTIS erstellt einen Abzahlungskaufvertrag nach lettischem Recht (nomaksas pirkums, Civillikums Art. 2069–2071), den Zahlungsplan und die Rechnungen im Namen des Verkäufers; der Käufer zahlt direkt auf Ihr Konto.',
    notAllowed:
      'Fahrzeuge auf Raten verkaufen kann jedes geprüfte lettische Unternehmen, das bei RAHTIS registriert ist; Käufer ist immer ein geprüftes lettisches Transportunternehmen. Den Kauf schließt der Hauptnutzer des Unternehmens ab.',
    contract: 'Ratenkaufvertrag (PDF, auf Lettisch)',
    nextSteps:
      'Vor der Übergabe: Vertrag unterzeichnet, erste Rechnung bezahlt, der Käufer bei der CSDD als Halter (turētājs) eingetragen, der Verkäufer bleibt Eigentümer (īpašnieks) – den Antrag stellt der Verkäufer, der Käufer erscheint persönlich oder erteilt eine schriftliche Vollmacht (die Änderung wird innerhalb von 5 Tagen eingetragen); die Kfz-Haftpflichtversicherung (OCTA) gilt ab dem Übergabetag (Ziffer 7.1 des Vertrags regelt, wer sie abschließt; nach dem Gesetz bleibt die Pflicht beim Eigentümer, wenn keine Police besteht), und in der KASKO-Police ist der Verkäufer als Empfänger der Entschädigung eingetragen. Vor gewerblichen Beförderungen beschafft der Käufer für das Fahrzeug eine Kopie der Gemeinschaftslizenz oder eine Lizenzkarte (licences kartīte).',
    invoiceNote:
      'Rechnungen werden als PDF versandt; das ist möglich, solange der Käufer elektronische Rechnungen akzeptiert. Ab dem 1. Januar 2028 müssen Rechnungen zwischen lettischen Unternehmen strukturierte E-Rechnungen sein: Ab diesem Tag versendet RAHTIS nur noch Zahlungsmitteilungen, und die Rechnungen stellt der Verkäufer in seinem eigenen Buchhaltungssystem aus.',
    thresholdsText:
      'Nach lettischem Recht (Civillikums Art. 2070) kann der Verkäufer die Aufhebung des Vertrags und die Rückgabe des Lkw erst verlangen, wenn zwei Ratentermine versäumt wurden und beide Raten noch unbezahlt sind; der Vertrag verlangt danach eine schriftliche Mahnung mit einer Zahlungsfrist von mindestens 14 Tagen. Eine einzelne versäumte Rate – auch eine hohe Schlussrate – gibt nur das Recht, den fälligen Betrag einzufordern.',
    thresholdTitle: 'Zwei Raten überfällig: {plate}',
    threshold:
      'Zwei Ratentermine wurden versäumt, und beide Raten sind unbezahlt (Civillikums Art. 2070, Ziffer 9.1 des Vertrags). Der nächste Schritt ist eine schriftliche Mahnung, die dem Käufer mindestens 14 Tage zur Zahlung gibt. Erst danach können Sie die Aufhebung des Vertrags und die Rückgabe des Fahrzeugs verlangen. Sie dürfen das Fahrzeug nicht selbst an sich nehmen: Es wird freiwillig mit einem Übergabeprotokoll zurückgegeben oder über Gericht und vereidigten Gerichtsvollzieher (zvērināts tiesu izpildītājs). Eine Wegfahrsperre wird nicht zur Eintreibung von Forderungen eingesetzt.',
    checkRegister: 'Der Käufer ist bei der CSDD als Halter (turētājs) eingetragen; der Verkäufer bleibt Eigentümer (īpašnieks).',
    checkInsurance: 'Die Kfz-Haftpflichtversicherung (OCTA) gilt ab dem Übergabetag, und in der KASKO-Police ist der Verkäufer als Empfänger der Entschädigung eingetragen.',
    afterPaid:
      'Das Eigentum ist am Tag des Eingangs der letzten Zahlung auf den Käufer übergegangen. Innerhalb von 5 Tagen stellt der Verkäufer dem Käufer eine schriftliche Bestätigung aus und unternimmt das Erforderliche, damit die CSDD den Eigentümerwechsel einträgt.',
    terminationHint:
      'Erfassen Sie dies, wenn der Vertrag aufgehoben und das Fahrzeug an Sie zurückgegeben wurde (freiwillig oder über Gericht und Gerichtsvollzieher) oder wenn Sie mit dem Käufer die Beendigung des Kaufs vereinbart haben. Ratenrechnungen und Erinnerungen enden. Der Eintrag kann nicht rückgängig gemacht werden.',
    reasonRepossessed: 'Der Vertrag wurde aufgehoben, das Fahrzeug an den Verkäufer zurückgegeben',
    settlement:
      'RAHTIS berechnet die Abrechnung nicht und führt sie nicht durch. Die gegenseitige Abrechnung (savstarpējais norēķins) nach Civillikums Art. 2070 ist zwingend: Dem Verkäufer stehen eine Nutzungsentschädigung und Schadensersatz zu, alle Zahlungen des Käufers werden angerechnet, ein Überschuss wird dem Käufer erstattet. Die Parteien rechnen untereinander ab; über einen Streit entscheidet ein Gericht. Die Umsatzsteuerbelege zur Rückgabe werden mit dem Buchhalter erstellt. Nach der Rückgabe beantragt der Verkäufer bei der CSDD die Löschung des Halters.',
  },
  ru: {
    intro:
      'Продайте свою машину в рассрочку проверенному перевозчику или купите машину в рассрочку. RAHTIS готовит договор покупки в рассрочку по латвийскому праву (nomaksas pirkums, Civillikums, ст. 2069–2071), график платежей и счета от имени продавца; покупатель платит напрямую на счёт продавца.',
    introSeller:
      'Продайте машину в рассрочку проверенному перевозчику. Добавьте машину, которую хотите продать: мы проверим её данные, и после одобрения вы сможете опубликовать объявление. RAHTIS готовит договор покупки в рассрочку по латвийскому праву (nomaksas pirkums, Civillikums, ст. 2069–2071), график платежей и счета от имени продавца; покупатель платит напрямую на ваш счёт.',
    notAllowed:
      'Продать технику в рассрочку может любая проверенная латвийская компания, зарегистрированная в RAHTIS; покупатель — всегда проверенный латвийский перевозчик. Сделку оформляет главный пользователь компании.',
    contract: 'Договор покупки в рассрочку (PDF, на латышском)',
    nextSteps:
      'До передачи: договор подписан, первый счёт оплачен, покупатель записан в CSDD держателем (turētājs), а продавец остаётся собственником (īpašnieks) — заявление подаёт продавец, покупатель приходит лично или выдаёт письменную доверенность (изменение регистрируют в течение 5 дней); обязательная страховка (OCTA) действует с даты передачи (кто её оформляет, сказано в п. 7.1 договора; по закону обязанность остаётся на собственнике, если полиса нет), а в полисе KASKO продавец указан получателем возмещения. До коммерческих перевозок покупатель получает на машину копию лицензии Сообщества или карточку лицензии (licences kartīte).',
    invoiceNote:
      'Счета отправляются в PDF; это допустимо, пока покупатель принимает электронные счета. С 1 января 2028 года счета между латвийскими компаниями должны быть структурированными электронными: с этого дня RAHTIS отправляет только платёжные уведомления, а счета продавец выписывает в своей бухгалтерской программе.',
    thresholdsText:
      'По латвийскому закону (Civillikums, ст. 2070) продавец может требовать отмены договора и возврата машины, только когда пропущены два срока платежа и оба платежа всё ещё не уплачены; после этого договор требует письменного предупреждения со сроком не короче 14 дней. Одна просрочка — даже крупного последнего платежа — даёт только право взыскать просроченную сумму.',
    thresholdTitle: 'Просрочены два платежа: {plate}',
    threshold:
      'Пропущены два срока платежа, и оба платежа не уплачены (Civillikums, ст. 2070; п. 9.1 договора). Следующий шаг — письменное предупреждение, в котором покупателю даётся не меньше 14 дней на оплату. Только после этого вы можете требовать отмены договора и возврата машины. Забирать машину самому нельзя: её передают добровольно по акту приёма-передачи либо через суд и присяжного судебного исполнителя (zvērināts tiesu izpildītājs). Блокировка запуска двигателя для взыскания не применяется.',
    checkRegister: 'Покупатель записан в CSDD держателем (turētājs), продавец остаётся собственником (īpašnieks).',
    checkInsurance: 'Обязательная страховка (OCTA) действует с даты передачи, а в полисе KASKO продавец указан получателем возмещения.',
    afterPaid:
      'Право собственности перешло к покупателю в день поступления последнего платежа. В течение 5 дней продавец выдаёт покупателю письменное подтверждение и делает всё необходимое, чтобы CSDD зарегистрировала смену собственника.',
    terminationHint:
      'Отметьте прекращение сделки, когда договор отменён и машина вам возвращена (добровольно либо через суд и судебного исполнителя) или когда вы договорились с покупателем прекратить продажу. Счета на платежи и напоминания прекратятся. Отменить отметку нельзя.',
    reasonRepossessed: 'Договор отменён, машина возвращена продавцу',
    settlement:
      'RAHTIS не считает и не проводит взаиморасчёт. Взаиморасчёт (savstarpējais norēķins) по ст. 2070 Civillikums обязателен: продавцу причитается плата за пользование и возмещение убытков, все платежи покупателя засчитываются, а излишек возвращается покупателю. Стороны проводят его между собой; спор решает суд. Документы по НДС при возврате готовят с бухгалтером. После возврата продавец подаёт в CSDD заявление об удалении записи держателя.',
  },
  ro: {
    intro:
      'Vindeți propriul camion cu plata în rate unui transportator verificat sau cumpărați un camion în rate. RAHTIS întocmește un contract de vânzare în rate conform dreptului leton (nomaksas pirkums, Civillikums art. 2069–2071), graficul de plăți și facturile în numele vânzătorului; cumpărătorul plătește direct în contul vânzătorului.',
    introSeller:
      'Vindeți un camion cu plata în rate unui transportator verificat. Adăugați vehiculul pe care doriți să îl vindeți; îi verificăm datele, iar după aprobare puteți publica un anunț. RAHTIS întocmește un contract de vânzare în rate conform dreptului leton (nomaksas pirkums, Civillikums art. 2069–2071), graficul de plăți și facturile în numele vânzătorului; cumpărătorul plătește direct în contul dumneavoastră.',
    notAllowed:
      'Orice firmă letonă verificată, înregistrată în RAHTIS, poate vinde echipamente în rate; cumpărătorul este întotdeauna un transportator leton verificat. Vânzarea o încheie utilizatorul principal al firmei.',
    contract: 'Contract de vânzare în rate (PDF, în letonă)',
    nextSteps:
      'Înainte de predare: contractul semnat, prima factură plătită, cumpărătorul înregistrat la CSDD ca deținător (turētājs), vânzătorul rămânând proprietar (īpašnieks) – cererea o depune vânzătorul, iar cumpărătorul se prezintă personal sau dă o procură scrisă (modificarea se înregistrează în 5 zile); asigurarea obligatorie de răspundere civilă auto (OCTA) este valabilă de la data predării (punctul 7.1 din contract arată cine o încheie; potrivit legii, obligația rămâne proprietarului dacă nu există poliță), iar în polița KASKO vânzătorul este trecut ca beneficiar al despăgubirii. Înainte de transporturile comerciale, cumpărătorul obține pentru vehicul copia licenței comunitare sau un card de licență (licences kartīte).',
    invoiceNote:
      'Facturile se trimit în format PDF; acest lucru este posibil cât timp cumpărătorul acceptă facturi electronice. De la 1 ianuarie 2028, facturile dintre firmele letone trebuie să fie facturi electronice structurate: din acea zi RAHTIS trimite doar înștiințări de plată, iar facturile le emite vânzătorul în propriul sistem de contabilitate.',
    thresholdsText:
      'Potrivit legii letone (Civillikums art. 2070), vânzătorul poate cere desființarea contractului și restituirea camionului numai după ce au fost ratate două termene de plată și ambele rate sunt încă neplătite; contractul cere apoi un avertisment scris cu un termen de cel puțin 14 zile pentru plată. O singură rată restantă – chiar și o rată finală mare – dă doar dreptul de a recupera suma restantă.',
    thresholdTitle: 'Două rate restante: {plate}',
    threshold:
      'Au fost ratate două termene de plată și ambele rate sunt neplătite (Civillikums art. 2070, punctul 9.1 din contract). Pasul următor este un avertisment scris care îi dă cumpărătorului cel puțin 14 zile pentru plată. Numai după aceea puteți cere desființarea contractului și restituirea vehiculului. Nu puteți lua singur vehiculul: acesta se predă de bunăvoie, pe bază de proces-verbal de predare-primire, sau prin instanță și executor judecătoresc (zvērināts tiesu izpildītājs). Imobilizatorul nu se folosește pentru recuperarea datoriilor.',
    checkRegister: 'Cumpărătorul este înregistrat la CSDD ca deținător (turētājs); vânzătorul rămâne proprietar (īpašnieks).',
    checkInsurance: 'Asigurarea obligatorie de răspundere civilă auto (OCTA) este valabilă de la data predării, iar în polița KASKO vânzătorul este trecut ca beneficiar al despăgubirii.',
    afterPaid:
      'Proprietatea a trecut la cumpărător în ziua încasării ultimei plăți. În 5 zile vânzătorul îi dă cumpărătorului o confirmare scrisă și face demersurile necesare pentru ca CSDD să înregistreze schimbarea proprietarului.',
    terminationHint:
      'Înregistrați încetarea după ce contractul a fost desființat și vehiculul v-a fost restituit (de bunăvoie sau prin instanță și executor judecătoresc) ori după ce ați convenit cu cumpărătorul încetarea vânzării. Facturile pentru rate și notificările se opresc. Înregistrarea nu poate fi anulată.',
    reasonRepossessed: 'Contractul a fost desființat, iar vehiculul a fost restituit vânzătorului',
    settlement:
      'RAHTIS nu calculează și nu efectuează decontarea. Decontarea reciprocă (savstarpējais norēķins) potrivit Civillikums art. 2070 este obligatorie: vânzătorului i se cuvin o despăgubire pentru folosință și daune, toate plățile cumpărătorului se iau în calcul, iar surplusul se restituie cumpărătorului. Părțile o fac între ele; litigiul îl soluționează instanța. Documentele de TVA la restituire se întocmesc cu contabilul. După restituire, vânzătorul depune la CSDD cererea de radiere a deținătorului.',
  },
  nl: {
    intro:
      'Verkoop je eigen vrachtwagen op afbetaling aan een geverifieerde vervoerder, of koop er een op afbetaling. RAHTIS stelt een overeenkomst van koop op afbetaling naar Lets recht op (nomaksas pirkums, Civillikums 2069.–2071. p.), het betalingsschema en de facturen op naam van de verkoper; de koper betaalt rechtstreeks op de rekening van de verkoper.',
    introSeller:
      'Verkoop een vrachtwagen op afbetaling aan een geverifieerde vervoerder. Voeg het voertuig toe dat je wilt verkopen; wij controleren de gegevens, en na goedkeuring kun je een advertentie publiceren. RAHTIS stelt een overeenkomst van koop op afbetaling naar Lets recht op (nomaksas pirkums, Civillikums 2069.–2071. p.), het betalingsschema en de facturen op naam van de verkoper; de koper betaalt rechtstreeks op jouw rekening.',
    notAllowed:
      'Elk geverifieerd Lets bedrijf dat in RAHTIS is geregistreerd, kan materieel op afbetaling verkopen; de koper is altijd een geverifieerde Letse vervoerder. De verkoop wordt gedaan door de hoofdgebruiker van het bedrijf.',
    contract: 'Overeenkomst van koop op afbetaling (pdf, in het Lets)',
    nextSteps:
      'Vóór de overdracht: overeenkomst ondertekend, eerste factuur betaald, de koper bij CSDD ingeschreven als houder (turētājs) terwijl de verkoper eigenaar (īpašnieks) blijft – de verkoper dient de aanvraag in, en de koper is aanwezig of geeft een schriftelijke volmacht (de wijziging wordt binnen 5 dagen ingeschreven); de verplichte motorrijtuigenverzekering (OCTA) van kracht vanaf de dag van overdracht (artikel 7.1 van de overeenkomst bepaalt wie ze afsluit; is er geen polis, dan blijft de plicht wettelijk bij de eigenaar), en de verkoper vermeld als ontvanger van de schadevergoeding op de KASKO-polis. Vóór beroepsvervoer verkrijgt de koper een kopie van de communautaire vergunning of een vergunningskaart (licences kartīte) voor het voertuig.',
    invoiceNote:
      'Facturen worden als pdf verstuurd; dit werkt zolang de koper elektronische facturen aanvaardt. Vanaf 1 januari 2028 moeten facturen tussen Letse bedrijven gestructureerde e-facturen zijn: vanaf die datum stuurt RAHTIS alleen betalingsberichten, en maakt de verkoper de facturen op in zijn eigen boekhoudsysteem.',
    thresholdsText:
      'Volgens het Letse recht (Civillikums 2070. p.) mag de verkoper pas vragen de overeenkomst te ontbinden en de vrachtwagen terug te krijgen als twee termijndata zijn gemist en beide termijnen nog onbetaald zijn; de overeenkomst vereist dan een schriftelijke waarschuwing met ten minste 14 dagen om te betalen. Eén gemiste termijn – ook een grote slottermijn – geeft alleen het recht het achterstallige bedrag te innen.',
    thresholdTitle: 'Twee termijnen achterstallig: {plate}',
    threshold:
      'Twee termijndata zijn gemist en beide termijnen zijn onbetaald (Civillikums 2070. p., artikel 9.1 van de overeenkomst). De volgende stap is een schriftelijke waarschuwing die de koper ten minste 14 dagen geeft om te betalen. Pas daarna mag je vragen de overeenkomst te ontbinden en het voertuig terug te krijgen. Je mag het voertuig niet zelf meenemen: het wordt vrijwillig teruggegeven met een overdrachtsprotocol, of via de rechter en een beëdigde gerechtsdeurwaarder (zvērināts tiesu izpildītājs). De startonderbreker wordt niet gebruikt voor het innen van schulden.',
    checkRegister: 'De koper is bij CSDD ingeschreven als houder (turētājs); de verkoper blijft eigenaar (īpašnieks).',
    checkInsurance: 'De verplichte motorrijtuigenverzekering (OCTA) is vanaf de dag van overdracht van kracht, en de verkoper staat vermeld als ontvanger van de schadevergoeding op de KASKO-polis.',
    afterPaid:
      'De eigendom ging over op de koper op de dag van de laatste betaling. Binnen 5 dagen geeft de verkoper de koper een schriftelijke bevestiging en doet hij wat nodig is zodat CSDD de wijziging van eigenaar kan inschrijven.',
    terminationHint:
      'Leg dit vast wanneer de overeenkomst is ontbonden en het voertuig aan je is teruggegeven (vrijwillig of via de rechter en een beëdigde gerechtsdeurwaarder), of wanneer jij en de koper hebben afgesproken de verkoop te beëindigen. Termijnfacturen en herinneringen stoppen. Dit kan niet ongedaan worden gemaakt.',
    reasonRepossessed: 'De overeenkomst is ontbonden en het voertuig is aan de verkoper teruggegeven',
    settlement:
      'RAHTIS berekent de afrekening niet en voert die ook niet uit. De onderlinge afrekening (savstarpējais norēķins) volgens Civillikums 2070. p. is verplicht: de verkoper heeft recht op een vergoeding voor het gebruik en voor schade, alle betalingen van de koper worden meegeteld en een eventueel overschot wordt aan de koper terugbetaald. De partijen maken de afrekening onderling; over een geschil beslist de rechter. De btw-documenten voor de teruggave worden met een boekhouder opgesteld. Na de teruggave vraagt de verkoper CSDD de inschrijving van de houder te schrappen.',
  },
  fr: {
    intro:
      'Vendez votre propre camion à tempérament à un transporteur vérifié, ou achetez-en un à tempérament. RAHTIS établit un contrat de vente à tempérament de droit letton (nomaksas pirkums, Civillikums 2069.–2071. p.), l’échéancier et les factures au nom du vendeur ; l’acheteur paie directement sur le compte du vendeur.',
    introSeller:
      'Vendez un camion à tempérament à un transporteur vérifié. Ajoutez le véhicule que vous souhaitez vendre ; nous vérifions ses données et, une fois qu’il est validé, vous pouvez publier une annonce. RAHTIS établit un contrat de vente à tempérament de droit letton (nomaksas pirkums, Civillikums 2069.–2071. p.), l’échéancier et les factures au nom du vendeur ; l’acheteur paie directement sur votre compte.',
    notAllowed:
      'Toute entreprise lettone vérifiée inscrite sur RAHTIS peut vendre du matériel à tempérament ; l’acheteur est toujours un transporteur letton vérifié. La vente est réalisée par l’utilisateur principal de l’entreprise.',
    contract: 'Contrat de vente à tempérament (PDF, en letton)',
    nextSteps:
      'Avant la remise : contrat signé, première facture payée, l’acheteur inscrit auprès de la CSDD comme détenteur (turētājs), le vendeur restant propriétaire (īpašnieks) – le vendeur dépose la demande, et l’acheteur se présente ou donne une procuration écrite (le changement est enregistré dans les 5 jours) ; l’assurance automobile obligatoire (OCTA) en vigueur à compter de la date de remise (l’article 7.1 du contrat précise qui la souscrit ; en l’absence de police, l’obligation reste légalement au propriétaire), et le vendeur désigné comme bénéficiaire de l’indemnité sur la police KASKO. Avant tout transport commercial, l’acheteur obtient une copie de la licence communautaire ou une carte de licence (licences kartīte) pour le véhicule.',
    invoiceNote:
      'Les factures sont envoyées en PDF ; cela fonctionne tant que l’acheteur accepte les factures électroniques. À partir du 1er janvier 2028, les factures entre entreprises lettones doivent être des factures électroniques structurées : à partir de cette date, RAHTIS n’envoie que des avis de paiement, et le vendeur émet les factures depuis son propre système comptable.',
    thresholdsText:
      'Selon le droit letton (Civillikums 2070. p.), le vendeur ne peut demander la résolution du contrat et la restitution du camion que lorsque deux dates d’échéance ont été manquées et que les deux échéances restent impayées ; le contrat exige alors un avertissement écrit accordant au moins 14 jours pour payer. Une seule échéance manquée – même une dernière échéance importante – ne donne que le droit de recouvrer le montant en retard.',
    thresholdTitle: 'Deux échéances en retard : {plate}',
    threshold:
      'Deux dates d’échéance ont été manquées et les deux échéances sont impayées (Civillikums 2070. p., article 9.1 du contrat). L’étape suivante est un avertissement écrit accordant à l’acheteur au moins 14 jours pour payer. Ce n’est qu’ensuite que vous pouvez demander la résolution du contrat et la restitution du véhicule. Vous ne pouvez pas reprendre le véhicule vous-même : il est restitué volontairement avec un procès-verbal de remise, ou par voie judiciaire et par un huissier de justice assermenté (zvērināts tiesu izpildītājs). L’antidémarrage n’est pas utilisé pour le recouvrement des dettes.',
    checkRegister: 'L’acheteur est inscrit auprès de la CSDD comme détenteur (turētājs) ; le vendeur reste propriétaire (īpašnieks).',
    checkInsurance: 'L’assurance automobile obligatoire (OCTA) est en vigueur à compter de la date de remise, et le vendeur est désigné comme bénéficiaire de l’indemnité sur la police KASKO.',
    afterPaid:
      'La propriété est passée à l’acheteur le jour du dernier paiement. Dans les 5 jours, le vendeur remet à l’acheteur une confirmation écrite et fait le nécessaire pour que la CSDD enregistre le changement de propriétaire.',
    terminationHint:
      'Enregistrez ceci lorsque le contrat a été résolu et que le véhicule vous a été restitué (volontairement ou par voie judiciaire et par un huissier de justice assermenté), ou lorsque l’acheteur et vous avez convenu de mettre fin à la vente. Les factures d’échéances et les relances s’arrêtent. Cette action est irréversible.',
    reasonRepossessed: 'Le contrat a été résolu et le véhicule restitué au vendeur',
    settlement:
      'RAHTIS ne calcule ni n’effectue le décompte. Le décompte réciproque (savstarpējais norēķins) prévu par le Civillikums 2070. p. est obligatoire : le vendeur a droit à une indemnité pour l’usage et pour les dommages, tous les paiements de l’acheteur sont pris en compte et tout excédent est restitué à l’acheteur. Les parties l’établissent entre elles ; un litige est tranché par un tribunal. Les documents de TVA relatifs à la restitution sont préparés avec un comptable. Après la restitution, le vendeur demande à la CSDD de radier l’inscription du détenteur.',
  },
  cs: {
    intro:
      'Prodejte vlastní vozidlo na splátky ověřenému dopravci, nebo si vozidlo na splátky kupte. RAHTIS připraví smlouvu o koupi na splátky podle lotyšského práva (nomaksas pirkums, Civillikums 2069.–2071. p.), splátkový kalendář a faktury jménem prodávajícího; kupující platí přímo na účet prodávajícího.',
    introSeller:
      'Prodejte vozidlo na splátky ověřenému dopravci. Přidejte vozidlo, které chcete prodat; zkontrolujeme jeho údaje a po schválení můžete zveřejnit inzerát. RAHTIS připraví smlouvu o koupi na splátky podle lotyšského práva (nomaksas pirkums, Civillikums 2069.–2071. p.), splátkový kalendář a faktury jménem prodávajícího; kupující platí přímo na váš účet.',
    notAllowed:
      'Vozidla na splátky může prodávat každá ověřená lotyšská firma registrovaná v RAHTIS; kupujícím je vždy ověřený lotyšský dopravce. Prodej provádí hlavní uživatel firmy.',
    contract: 'Smlouva o koupi na splátky (PDF, v lotyštině)',
    nextSteps:
      'Před předáním: podepsaná smlouva, zaplacená první faktura, kupující zapsaný u CSDD jako provozovatel (turētājs), zatímco vlastníkem (īpašnieks) zůstává prodávající – žádost podává prodávající a kupující se dostaví osobně nebo udělí písemnou plnou moc (změna se zapíše do 5 dnů); povinné ručení (OCTA) platné ode dne předání (kdo ho uzavírá, určuje čl. 7.1 smlouvy; bez pojistné smlouvy zůstává povinnost ze zákona na vlastníkovi) a prodávající uvedený v pojistné smlouvě KASKO jako příjemce pojistného plnění. Před zahájením komerční přepravy si kupující pro vozidlo opatří kopii licence Společenství nebo licenční kartu (licences kartīte).',
    invoiceNote:
      'Faktury se zasílají v PDF; to funguje, dokud kupující elektronické faktury přijímá. Od 1. ledna 2028 musí být faktury mezi lotyšskými firmami strukturované elektronické faktury: od tohoto data RAHTIS zasílá pouze platební oznámení a faktury vystavuje prodávající ze svého účetního systému.',
    thresholdsText:
      'Podle lotyšského práva (Civillikums 2070. p.) může prodávající žádat zrušení smlouvy a vrácení vozidla, jen pokud uplynuly dva termíny splátek a obě splátky jsou stále nezaplaceny; smlouva pak vyžaduje písemné upozornění se lhůtou k zaplacení alespoň 14 dnů. Jedna zmeškaná splátka – i vysoká poslední – dává pouze právo vymáhat dlužnou částku.',
    thresholdTitle: 'Dvě splátky v prodlení: {plate}',
    threshold:
      'Uplynuly dva termíny splátek a obě splátky jsou nezaplaceny (Civillikums 2070. p., čl. 9.1 smlouvy). Dalším krokem je písemné upozornění, které kupujícímu dává alespoň 14 dnů na zaplacení. Teprve poté můžete žádat zrušení smlouvy a vrácení vozidla. Vozidlo si nesmíte vzít svépomocí: vrací se dobrovolně podle předávacího protokolu, nebo prostřednictvím soudu a soudního exekutora (zvērināts tiesu izpildītājs). Imobilizér se k vymáhání plateb nepoužívá.',
    checkRegister: 'Kupující je u CSDD zapsán jako provozovatel (turētājs); vlastníkem (īpašnieks) zůstává prodávající.',
    checkInsurance: 'Povinné ručení (OCTA) platí ode dne předání a prodávající je v pojistné smlouvě KASKO uveden jako příjemce pojistného plnění.',
    afterPaid:
      'Vlastnické právo přešlo na kupujícího dnem poslední platby. Do 5 dnů vydá prodávající kupujícímu písemné potvrzení a učiní vše potřebné, aby CSDD zapsal změnu vlastníka.',
    terminationHint:
      'Zaznamenejte ukončení, pokud byla smlouva zrušena a vozidlo vám bylo vráceno (dobrovolně nebo prostřednictvím soudu a soudního exekutora), nebo pokud jste se s kupujícím dohodli na ukončení prodeje. Faktury za splátky a upomínky se zastaví. Tento krok nelze vrátit.',
    reasonRepossessed: 'Smlouva byla zrušena a vozidlo vráceno prodávajícímu',
    settlement:
      'RAHTIS vypořádání nepočítá ani neprovádí. Vzájemné vypořádání (savstarpējais norēķins) podle Civillikums 2070. p. je povinné: prodávajícímu náleží náhrada za užívání a za škody, započítávají se všechny platby kupujícího a případný přebytek se kupujícímu vrací. Strany ho provádějí mezi sebou; spor rozhoduje soud. Doklady k DPH při vrácení se připravují s účetním. Po vrácení podá prodávající u CSDD žádost o výmaz zápisu provozovatele.',
  },
  es: {
    intro:
      'Venda su propio vehículo a plazos a un transportista verificado o compre uno a plazos. RAHTIS prepara un contrato de compraventa a plazos conforme a la ley letona (nomaksas pirkums, Civillikums 2069.–2071. p.), el plan de pagos y las facturas en nombre del vendedor; el comprador paga directamente en la cuenta del vendedor.',
    introSeller:
      'Venda un vehículo a plazos a un transportista verificado. Añada el vehículo que desea vender; comprobamos sus datos y, una vez aprobado, puede publicar un anuncio. RAHTIS prepara un contrato de compraventa a plazos conforme a la ley letona (nomaksas pirkums, Civillikums 2069.–2071. p.), el plan de pagos y las facturas en nombre del vendedor; el comprador paga directamente en su cuenta.',
    notAllowed:
      'Cualquier empresa letona verificada y registrada en RAHTIS puede vender vehículos a plazos; el comprador es siempre un transportista letón verificado. La venta la realiza el usuario principal de la empresa.',
    contract: 'Contrato de compraventa a plazos (PDF, en letón)',
    nextSteps:
      'Antes de la entrega: contrato firmado, primera factura pagada, comprador inscrito en la CSDD como poseedor (turētājs) mientras el vendedor sigue siendo el propietario (īpašnieks); la solicitud la presenta el vendedor y el comprador comparece o otorga un poder por escrito (el cambio se inscribe en un plazo de 5 días); seguro obligatorio (OCTA) vigente desde la fecha de entrega (la cláusula 7.1 del contrato indica quién lo contrata; por ley la obligación sigue siendo del propietario si no hay póliza) y el vendedor designado como perceptor de la indemnización en la póliza KASKO. Antes del transporte comercial, el comprador obtiene para el vehículo una copia de la licencia comunitaria o una tarjeta de licencia (licences kartīte).',
    invoiceNote:
      'Las facturas se envían en PDF; esto funciona mientras el comprador acepte facturas electrónicas. A partir del 1 de enero de 2028, las facturas entre empresas letonas deben ser facturas electrónicas estructuradas: desde esa fecha RAHTIS solo envía avisos de pago y el vendedor emite las facturas desde su propio sistema contable.',
    thresholdsText:
      'Según la ley letona (Civillikums 2070. p.), el vendedor solo puede solicitar la resolución del contrato y la devolución del vehículo cuando se han incumplido dos fechas de pago y ambos plazos siguen sin pagar; el contrato exige entonces un requerimiento escrito con al menos 14 días para pagar. Un solo plazo impagado, aunque sea un último plazo elevado, solo da derecho a reclamar el importe vencido.',
    thresholdTitle: 'Dos plazos vencidos: {plate}',
    threshold:
      'Se han incumplido dos fechas de pago y ambos plazos están sin pagar (Civillikums 2070. p., cláusula 9.1 del contrato). El siguiente paso es un requerimiento escrito que conceda al comprador al menos 14 días para pagar. Solo después puede solicitar la resolución del contrato y la devolución del vehículo. No puede recuperar el vehículo por su cuenta: se devuelve voluntariamente con un acta de entrega o a través de un tribunal y un agente judicial jurado (zvērināts tiesu izpildītājs). El inmovilizador no puede utilizarse para cobrar deudas.',
    checkRegister: 'El comprador está inscrito en la CSDD como poseedor (turētājs); el vendedor sigue siendo el propietario (īpašnieks).',
    checkInsurance: 'El seguro obligatorio (OCTA) está vigente desde la fecha de entrega y el vendedor figura como perceptor de la indemnización en la póliza KASKO.',
    afterPaid:
      'La propiedad pasó al comprador el día del último pago. En un plazo de 5 días, el vendedor entrega al comprador una confirmación escrita y hace lo necesario para que la CSDD inscriba el cambio de propietario.',
    terminationHint:
      'Regístrela si el contrato se ha resuelto y el vehículo le ha sido devuelto (voluntariamente o a través de un tribunal y un agente judicial jurado), o si usted y el comprador han acordado poner fin a la venta. Las facturas de los plazos y los recordatorios se detienen. Esta acción no se puede deshacer.',
    reasonRepossessed: 'El contrato se resolvió y el vehículo se devolvió al vendedor',
    settlement:
      'RAHTIS no calcula ni realiza la liquidación. La liquidación recíproca (savstarpējais norēķins) según Civillikums 2070. p. es obligatoria: al vendedor le corresponde una compensación por el uso y los daños, se computan todos los pagos del comprador y cualquier excedente se devuelve al comprador. Las partes la realizan entre sí; las controversias las resuelve un tribunal. Los documentos de IVA de la devolución se preparan con un asesor contable. Tras la devolución, el vendedor solicita a la CSDD la baja de la inscripción del poseedor.',
  },
  it: {
    intro:
      'Vendi il tuo veicolo a rate a un vettore verificato o acquistane uno a rate. RAHTIS prepara un contratto di acquisto a rate secondo la legge lettone (nomaksas pirkums, Civillikums 2069.–2071. p.), il piano di pagamento e le fatture a nome del venditore; l’acquirente paga direttamente sul conto del venditore.',
    introSeller:
      'Vendi un veicolo a rate a un vettore verificato. Aggiungi il veicolo che vuoi vendere; ne verifichiamo i dati e, una volta approvato, puoi pubblicare un annuncio. RAHTIS prepara un contratto di acquisto a rate secondo la legge lettone (nomaksas pirkums, Civillikums 2069.–2071. p.), il piano di pagamento e le fatture a nome del venditore; l’acquirente paga direttamente sul tuo conto.',
    notAllowed:
      'Ogni azienda lettone verificata e registrata su RAHTIS può vendere veicoli a rate; l’acquirente è sempre un vettore lettone verificato. La vendita è effettuata dall’utente principale dell’azienda.',
    contract: 'Contratto di acquisto a rate (PDF, in lettone)',
    nextSteps:
      'Prima della consegna: contratto firmato, prima fattura pagata, acquirente registrato presso la CSDD come detentore (turētājs) mentre il venditore resta proprietario (īpašnieks) – la domanda è presentata dal venditore e l’acquirente è presente o rilascia una procura scritta (la modifica è registrata entro 5 giorni); RC auto obbligatoria (OCTA) in vigore dalla data di consegna (il punto 7.1 del contratto indica chi la stipula; per legge l’obbligo resta al proprietario se non c’è polizza) e venditore indicato come beneficiario dell’indennizzo nella polizza KASKO. Prima del trasporto commerciale, l’acquirente ottiene per il veicolo una copia della licenza comunitaria o una carta di licenza (licences kartīte).',
    invoiceNote:
      'Le fatture sono inviate in PDF; ciò funziona finché l’acquirente accetta fatture elettroniche. Dal 1° gennaio 2028 le fatture tra aziende lettoni devono essere fatture elettroniche strutturate: da quella data RAHTIS invia solo avvisi di pagamento e il venditore emette le fatture dal proprio sistema contabile.',
    thresholdsText:
      'Secondo la legge lettone (Civillikums 2070. p.) il venditore può chiedere lo scioglimento del contratto e la restituzione del veicolo solo quando l’acquirente ha saltato due scadenze ed entrambe le rate sono ancora insolute; il contratto richiede poi una diffida scritta con almeno 14 giorni per pagare. Una sola rata non pagata, anche un’ultima rata elevata, dà solo il diritto di recuperare l’importo scaduto.',
    thresholdTitle: 'Due rate scadute: {plate}',
    threshold:
      'L’acquirente ha saltato due scadenze ed entrambe le rate sono ancora insolute (Civillikums 2070. p., punto 9.1 del contratto). Il passo successivo è una diffida scritta che conceda all’acquirente almeno 14 giorni per pagare. Solo dopo puoi chiedere lo scioglimento del contratto e la restituzione del veicolo. Non puoi riprendere il veicolo di tua iniziativa: viene restituito volontariamente con un verbale di consegna oppure tramite un tribunale e un ufficiale giudiziario giurato (zvērināts tiesu izpildītājs). L’immobilizzatore non può essere usato per il recupero del credito.',
    checkRegister: 'L’acquirente è registrato presso la CSDD come detentore (turētājs); il venditore resta il proprietario (īpašnieks).',
    checkInsurance: 'L’RC auto obbligatoria (OCTA) è in vigore dalla data di consegna e il venditore è indicato come beneficiario dell’indennizzo nella polizza KASKO.',
    afterPaid:
      'La proprietà è passata all’acquirente il giorno dell’ultimo pagamento. Entro 5 giorni il venditore consegna all’acquirente una conferma scritta e fa quanto necessario perché la CSDD registri il cambio di proprietario.',
    terminationHint:
      'Registrala quando il contratto è stato sciolto e il veicolo ti è stato restituito (volontariamente o tramite un tribunale e un ufficiale giudiziario giurato), oppure quando tu e l’acquirente avete concordato di porre fine alla vendita. Le fatture delle rate e i solleciti si interrompono. L’operazione non può essere annullata.',
    reasonRepossessed: 'Il contratto è stato sciolto e il veicolo restituito al venditore',
    settlement:
      'RAHTIS non calcola né esegue la liquidazione. La liquidazione reciproca (savstarpējais norēķins) ai sensi di Civillikums 2070. p. è obbligatoria: al venditore spetta un compenso per l’uso e per i danni, si computano tutti i pagamenti dell’acquirente e l’eventuale eccedenza è restituita all’acquirente. Le parti la effettuano tra loro; una controversia è decisa da un tribunale. I documenti IVA per la restituzione si preparano con un commercialista. Dopo la restituzione il venditore chiede alla CSDD di cancellare l’iscrizione del detentore.',
  },
  pt: {
    intro:
      'Venda o seu próprio veículo a prestações a um transportador verificado ou compre um veículo a prestações. A RAHTIS prepara um contrato de compra a prestações nos termos da lei letã (nomaksas pirkums, Civillikums 2069.–2071. p.), o plano de pagamentos e as faturas em nome do vendedor; o comprador paga diretamente na conta do vendedor.',
    introSeller:
      'Venda um veículo a prestações a um transportador verificado. Adicione o veículo que pretende vender; verificamos os seus dados e, depois de aprovado, pode publicar um anúncio. A RAHTIS prepara um contrato de compra a prestações nos termos da lei letã (nomaksas pirkums, Civillikums 2069.–2071. p.), o plano de pagamentos e as faturas em nome do vendedor; o comprador paga diretamente na sua conta.',
    notAllowed:
      'Qualquer empresa letã verificada e registada na RAHTIS pode vender veículos a prestações; o comprador é sempre um transportador letão verificado. A venda é feita pelo utilizador principal da empresa.',
    contract: 'Contrato de compra a prestações (PDF, em letão)',
    nextSteps:
      'Antes da entrega: contrato assinado, primeira fatura paga, comprador registado na CSDD como detentor (turētājs), mantendo-se o vendedor como proprietário (īpašnieks) – o pedido é feito pelo vendedor e o comprador comparece ou dá uma procuração escrita (a alteração é registada no prazo de 5 dias); seguro obrigatório (OCTA) em vigor a partir da data de entrega (a cláusula 7.1 do contrato indica quem o contrata; por lei a obrigação continua a ser do proprietário se não houver apólice) e vendedor indicado como beneficiário da indemnização na apólice KASKO. Antes do transporte comercial, o comprador obtém para o veículo uma cópia da licença comunitária ou um cartão de licença (licences kartīte).',
    invoiceNote:
      'As faturas são enviadas em PDF; isto funciona enquanto o comprador aceitar faturas eletrónicas. A partir de 1 de janeiro de 2028, as faturas entre empresas letãs têm de ser faturas eletrónicas estruturadas: a partir dessa data a RAHTIS envia apenas avisos de pagamento e o vendedor emite as faturas a partir do seu próprio sistema de contabilidade.',
    thresholdsText:
      'Segundo a lei letã (Civillikums 2070. p.), o vendedor só pode pedir a resolução do contrato e a devolução do veículo quando tiverem falhado duas datas de pagamento e ambas as prestações continuarem por pagar; o contrato exige então uma interpelação escrita com pelo menos 14 dias para pagar. Uma única prestação em falta – mesmo uma última prestação elevada – dá apenas o direito de cobrar o montante em atraso.',
    thresholdTitle: 'Duas prestações em atraso: {plate}',
    threshold:
      'Falharam duas datas de pagamento e ambas as prestações estão por pagar (Civillikums 2070. p., cláusula 9.1 do contrato). O passo seguinte é uma interpelação escrita que conceda ao comprador pelo menos 14 dias para pagar. Só depois pode pedir a resolução do contrato e a devolução do veículo. Não pode levar o veículo por si: é devolvido voluntariamente mediante auto de entrega ou através de um tribunal e de um agente de execução ajuramentado (zvērināts tiesu izpildītājs). O imobilizador não é usado para cobrança de dívidas.',
    checkRegister: 'O comprador está registado na CSDD como detentor (turētājs); o vendedor continua a ser o proprietário (īpašnieks).',
    checkInsurance: 'O seguro obrigatório (OCTA) está em vigor a partir da data de entrega e o vendedor está indicado como beneficiário da indemnização na apólice KASKO.',
    afterPaid:
      'A propriedade passou para o comprador no dia do último pagamento. No prazo de 5 dias, o vendedor entrega ao comprador uma confirmação escrita e faz o necessário para que a CSDD registe a mudança de proprietário.',
    terminationHint:
      'Registe-o quando o contrato tiver sido resolvido e o veículo lhe tiver sido devolvido (voluntariamente ou através de um tribunal e de um agente de execução ajuramentado), ou quando tiver acordado com o comprador pôr fim à venda. As faturas das prestações e os lembretes são interrompidos. Esta ação não pode ser anulada.',
    reasonRepossessed: 'O contrato foi resolvido e o veículo devolvido ao vendedor',
    settlement:
      'A RAHTIS não calcula nem efetua a liquidação. A liquidação recíproca (savstarpējais norēķins) prevista em Civillikums 2070. p. é obrigatória: o vendedor tem direito a compensação pelo uso e pelos danos, contam-se todos os pagamentos do comprador e qualquer excedente é devolvido ao comprador. As partes fazem-na entre si; um litígio é decidido por um tribunal. Os documentos de IVA da devolução são preparados com um contabilista. Após a devolução, o vendedor pede à CSDD a remoção do registo do detentor.',
  },
  el: {
    intro:
      'Πουλήστε το δικό σας όχημα με δόσεις σε επαληθευμένο μεταφορέα ή αγοράστε όχημα με δόσεις. Το RAHTIS συντάσσει σύμβαση αγοράς με δόσεις σύμφωνα με το λετονικό δίκαιο (nomaksas pirkums, Civillikums 2069.–2071. p.), το πρόγραμμα πληρωμών και τα τιμολόγια στο όνομα του πωλητή· ο αγοραστής πληρώνει απευθείας στον λογαριασμό του πωλητή.',
    introSeller:
      'Πουλήστε ένα όχημα με δόσεις σε επαληθευμένο μεταφορέα. Προσθέστε το όχημα που θέλετε να πουλήσετε· ελέγχουμε τα στοιχεία του και, μόλις εγκριθεί, μπορείτε να δημοσιεύσετε αγγελία. Το RAHTIS συντάσσει σύμβαση αγοράς με δόσεις σύμφωνα με το λετονικό δίκαιο (nomaksas pirkums, Civillikums 2069.–2071. p.), το πρόγραμμα πληρωμών και τα τιμολόγια στο όνομα του πωλητή· ο αγοραστής πληρώνει απευθείας στον λογαριασμό σας.',
    notAllowed:
      'Κάθε επαληθευμένη λετονική εταιρεία εγγεγραμμένη στο RAHTIS μπορεί να πουλά οχήματα με δόσεις· αγοραστής είναι πάντα επαληθευμένος λετονός μεταφορέας. Την πώληση πραγματοποιεί ο κύριος χρήστης της εταιρείας.',
    contract: 'Σύμβαση αγοράς με δόσεις (PDF, στα λετονικά)',
    nextSteps:
      'Πριν από την παράδοση: υπογεγραμμένη σύμβαση, εξοφλημένο πρώτο τιμολόγιο, ο αγοραστής καταχωρισμένος στη CSDD ως κάτοχος (turētājs) ενώ ο πωλητής παραμένει κύριος (īpašnieks) – την αίτηση υποβάλλει ο πωλητής και ο αγοραστής παρίσταται ή δίνει έγγραφη εξουσιοδότηση (η αλλαγή καταχωρίζεται εντός 5 ημερών)· υποχρεωτική ασφάλιση (OCTA) σε ισχύ από την ημερομηνία παράδοσης (ο όρος 7.1 της σύμβασης ορίζει ποιος τη συνάπτει· κατά τον νόμο η υποχρέωση παραμένει στον κύριο αν δεν υπάρχει ασφαλιστήριο) και ο πωλητής ορισμένος ως δικαιούχος της αποζημίωσης στο ασφαλιστήριο KASKO. Πριν από τις εμπορικές μεταφορές, ο αγοραστής λαμβάνει για το όχημα αντίγραφο της κοινοτικής άδειας ή κάρτα άδειας (licences kartīte).',
    invoiceNote:
      'Τα τιμολόγια αποστέλλονται σε PDF· αυτό λειτουργεί όσο ο αγοραστής δέχεται ηλεκτρονικά τιμολόγια. Από 1 Ιανουαρίου 2028 τα τιμολόγια μεταξύ λετονικών εταιρειών πρέπει να είναι δομημένα ηλεκτρονικά τιμολόγια: από την ημερομηνία αυτή το RAHTIS στέλνει μόνο ειδοποιήσεις πληρωμής και ο πωλητής εκδίδει τα τιμολόγια από το δικό του λογιστικό σύστημα.',
    thresholdsText:
      'Σύμφωνα με το λετονικό δίκαιο (Civillikums 2070. p.) ο πωλητής μπορεί να ζητήσει τη λύση της σύμβασης και την επιστροφή του οχήματος μόνο όταν δεν τηρήθηκαν δύο ημερομηνίες πληρωμής και αμφότερες οι δόσεις παραμένουν απλήρωτες· η σύμβαση απαιτεί τότε έγγραφη όχληση με προθεσμία πληρωμής τουλάχιστον 14 ημερών. Μία μόνο απλήρωτη δόση – ακόμη και μεγάλη τελευταία δόση – δίνει μόνο το δικαίωμα είσπραξης του ληξιπρόθεσμου ποσού.',
    thresholdTitle: 'Δύο ληξιπρόθεσμες δόσεις: {plate}',
    threshold:
      'Δεν τηρήθηκαν δύο ημερομηνίες πληρωμής και αμφότερες οι δόσεις είναι απλήρωτες (Civillikums 2070. p., όρος 9.1 της σύμβασης). Το επόμενο βήμα είναι έγγραφη όχληση που δίνει στον αγοραστή τουλάχιστον 14 ημέρες για πληρωμή. Μόνο μετά μπορείτε να ζητήσετε τη λύση της σύμβασης και την επιστροφή του οχήματος. Δεν μπορείτε να πάρετε το όχημα μόνοι σας: επιστρέφεται οικειοθελώς με πρωτόκολλο παράδοσης ή μέσω δικαστηρίου και ορκωτού δικαστικού επιμελητή (zvērināts tiesu izpildītājs). Το immobiliser δεν χρησιμοποιείται για είσπραξη οφειλών.',
    checkRegister: 'Ο αγοραστής είναι καταχωρισμένος στη CSDD ως κάτοχος (turētājs)· ο πωλητής παραμένει κύριος (īpašnieks).',
    checkInsurance: 'Η υποχρεωτική ασφάλιση (OCTA) ισχύει από την ημερομηνία παράδοσης και ο πωλητής αναγράφεται ως δικαιούχος της αποζημίωσης στο ασφαλιστήριο KASKO.',
    afterPaid:
      'Η κυριότητα πέρασε στον αγοραστή την ημέρα της τελευταίας πληρωμής. Εντός 5 ημερών ο πωλητής δίνει στον αγοραστή έγγραφη επιβεβαίωση και κάνει ό,τι χρειάζεται ώστε η CSDD να καταχωρίσει την αλλαγή κυρίου.',
    terminationHint:
      'Καταγράψτε τη λήξη όταν η σύμβαση έχει λυθεί και το όχημα σας έχει επιστραφεί (οικειοθελώς ή μέσω δικαστηρίου και ορκωτού δικαστικού επιμελητή), ή όταν έχετε συμφωνήσει με τον αγοραστή να λήξει η πώληση. Τα τιμολόγια δόσεων και οι υπενθυμίσεις σταματούν. Η ενέργεια δεν αναιρείται.',
    reasonRepossessed: 'Η σύμβαση λύθηκε και το όχημα επιστράφηκε στον πωλητή',
    settlement:
      'Το RAHTIS δεν υπολογίζει ούτε διενεργεί την εκκαθάριση. Η αμοιβαία εκκαθάριση (savstarpējais norēķins) κατά Civillikums 2070. p. είναι υποχρεωτική: ο πωλητής δικαιούται αποζημίωση για τη χρήση και τις ζημίες, συνυπολογίζονται όλες οι πληρωμές του αγοραστή και τυχόν πλεόνασμα επιστρέφεται στον αγοραστή. Τα μέρη τη διενεργούν μεταξύ τους· μια διαφορά επιλύεται από δικαστήριο. Τα έγγραφα ΦΠΑ για την επιστροφή συντάσσονται με λογιστή. Μετά την επιστροφή ο πωλητής ζητά από τη CSDD τη διαγραφή της καταχώρισης του κατόχου.',
  },
  bg: {
    intro:
      'Продайте собственото си превозно средство на изплащане на проверен превозвач или купете такова на изплащане. RAHTIS изготвя договор за покупка на изплащане по латвийското право (nomaksas pirkums, Civillikums 2069.–2071. p.), погасителния план и фактурите от името на продавача; купувачът плаща директно по сметката на продавача.',
    introSeller:
      'Продайте превозно средство на изплащане на проверен превозвач. Добавете превозното средство, което искате да продадете; проверяваме данните му и след одобрение можете да публикувате обява. RAHTIS изготвя договор за покупка на изплащане по латвийското право (nomaksas pirkums, Civillikums 2069.–2071. p.), погасителния план и фактурите от името на продавача; купувачът плаща директно по Вашата сметка.',
    notAllowed:
      'Всяка проверена латвийска фирма, регистрирана в RAHTIS, може да продава превозни средства на изплащане; купувачът винаги е проверен латвийски превозвач. Продажбата се извършва от основния потребител на фирмата.',
    contract: 'Договор за покупка на изплащане (PDF, на латвийски)',
    nextSteps:
      'Преди предаването: подписан договор, платена първа фактура, купувачът е регистриран в CSDD като държател (turētājs), а продавачът остава собственик (īpašnieks) – заявлението се подава от продавача, а купувачът присъства или дава писмено пълномощно (промяната се регистрира в срок от 5 дни); задължителна застраховка „Гражданска отговорност“ (OCTA) в сила от датата на предаване (т. 7.1 от договора определя кой я сключва; по закон задължението остава за собственика, ако няма полица) и продавачът е посочен като получател на обезщетението в полицата KASKO. Преди търговски превоз купувачът получава за превозното средство копие от лиценза на Общността или лицензионна карта (licences kartīte).',
    invoiceNote:
      'Фактурите се изпращат в PDF; това е възможно, докато купувачът приема електронни фактури. От 1 януари 2028 г. фактурите между латвийски фирми трябва да бъдат структурирани електронни фактури: от тази дата RAHTIS изпраща само уведомления за плащане, а продавачът издава фактурите от собствената си счетоводна система.',
    thresholdsText:
      'Съгласно латвийското право (Civillikums 2070. p.) продавачът може да поиска разваляне на договора и връщане на превозното средство само когато са пропуснати две дати на плащане и двете вноски все още са неплатени; тогава договорът изисква писмено предупреждение с поне 14 дни за плащане. Една пропусната вноска – дори голяма последна вноска – дава право единствено да се търси просрочената сума.',
    thresholdTitle: 'Две просрочени вноски: {plate}',
    threshold:
      'Пропуснати са две дати на плащане и двете вноски са неплатени (Civillikums 2070. p., т. 9.1 от договора). Следващата стъпка е писмено предупреждение, което дава на купувача поне 14 дни за плащане. Едва след това можете да поискате разваляне на договора и връщане на превозното средство. Не можете да вземете превозното средство сами: то се връща доброволно с приемо-предавателен протокол или чрез съд и заклет съдебен изпълнител (zvērināts tiesu izpildītājs). Имобилайзерът не се използва за събиране на вземания.',
    checkRegister: 'Купувачът е регистриран в CSDD като държател (turētājs); продавачът остава собственик (īpašnieks).',
    checkInsurance: 'Задължителната застраховка „Гражданска отговорност“ (OCTA) е в сила от датата на предаване, а продавачът е посочен като получател на обезщетението в полицата KASKO.',
    afterPaid:
      'Собствеността премина към купувача в деня на последното плащане. В срок от 5 дни продавачът дава на купувача писмено потвърждение и прави необходимото, за да регистрира CSDD смяната на собственика.',
    terminationHint:
      'Отбележете прекратяването, когато договорът е развален и превозното средство Ви е върнато (доброволно или чрез съд и заклет съдебен изпълнител), или когато сте се договорили с купувача да прекратите продажбата. Фактурите за вноски и напомнянията спират. Действието е необратимо.',
    reasonRepossessed: 'Договорът беше развален и превозното средство върнато на продавача',
    settlement:
      'RAHTIS не изчислява и не извършва уреждането на сметките. Взаимното уреждане (savstarpējais norēķins) по Civillikums 2070. p. е задължително: на продавача се дължи обезщетение за ползването и за щетите, всички плащания на купувача се зачитат, а евентуалният излишък се връща на купувача. Страните го извършват помежду си; спор се решава от съд. Документите по ДДС за връщането се изготвят със счетоводител. След връщането продавачът подава заявление в CSDD за заличаване на вписването на държателя.',
  },
  hr: {
    intro:
      'Prodajte vlastito vozilo na obroke provjerenom prijevozniku ili kupite vozilo na obroke. RAHTIS sastavlja ugovor o kupnji na obroke prema latvijskom pravu (nomaksas pirkums, Civillikums 2069.–2071. p.), plan otplate i račune u ime prodavatelja; kupac plaća izravno na račun prodavatelja.',
    introSeller:
      'Prodajte vozilo na obroke provjerenom prijevozniku. Dodajte vozilo koje želite prodati; provjerit ćemo njegove podatke, a nakon odobrenja možete objaviti oglas. RAHTIS sastavlja ugovor o kupnji na obroke prema latvijskom pravu (nomaksas pirkums, Civillikums 2069.–2071. p.), plan otplate i račune u ime prodavatelja; kupac plaća izravno na Vaš račun.',
    notAllowed:
      'Vozila na obroke može prodavati svaka provjerena latvijska tvrtka registrirana u RAHTIS-u; kupac je uvijek provjereni latvijski prijevoznik. Prodaju obavlja glavni korisnik tvrtke.',
    contract: 'Ugovor o kupnji na obroke (PDF, na latvijskom)',
    nextSteps:
      'Prije predaje: potpisan ugovor, plaćen prvi račun, kupac upisan u CSDD kao imatelj (turētājs), dok prodavatelj ostaje vlasnik (īpašnieks) – zahtjev podnosi prodavatelj, a kupac je prisutan ili daje pisanu punomoć (promjena se upisuje u roku od 5 dana); obvezno osiguranje od automobilske odgovornosti (OCTA) na snazi od datuma predaje (točka 7.1 ugovora određuje tko ga ugovara; po zakonu obveza ostaje na vlasniku ako police nema) a prodavatelj je naveden kao primatelj naknade u polici KASKO. Prije komercijalnog prijevoza kupac za vozilo pribavlja preslik licencije Zajednice ili karticu licencije (licences kartīte).',
    invoiceNote:
      'Računi se šalju u PDF-u; to je moguće dok kupac prihvaća elektroničke račune. Od 1. siječnja 2028. računi između latvijskih tvrtki moraju biti strukturirani e-računi: od tog datuma RAHTIS šalje samo obavijesti o plaćanju, a prodavatelj izdaje račune iz vlastitog računovodstvenog sustava.',
    thresholdsText:
      'Prema latvijskom pravu (Civillikums 2070. p.) prodavatelj može zatražiti raskid ugovora i povrat vozila samo kada su propuštena dva datuma plaćanja i oba obroka su i dalje neplaćena; ugovor tada zahtijeva pisanu opomenu s najmanje 14 dana za plaćanje. Jedan propušteni obrok – čak i visok zadnji obrok – daje samo pravo na naplatu dospjelog iznosa.',
    thresholdTitle: 'Dva obroka dospjela i neplaćena: {plate}',
    threshold:
      'Propuštena su dva datuma plaćanja i oba obroka su neplaćena (Civillikums 2070. p., točka 9.1 ugovora). Sljedeći je korak pisana opomena kojom se kupcu daje najmanje 14 dana za plaćanje. Tek nakon toga možete zatražiti raskid ugovora i povrat vozila. Vozilo ne smijete sami uzeti: vraća se dobrovoljno uz zapisnik o primopredaji ili putem suda i prisegnutog sudskog ovršitelja (zvērināts tiesu izpildītājs). Imobilizator se ne koristi za naplatu potraživanja.',
    checkRegister: 'Kupac je upisan u CSDD kao imatelj (turētājs); prodavatelj ostaje vlasnik (īpašnieks).',
    checkInsurance: 'Obvezno osiguranje od automobilske odgovornosti (OCTA) na snazi je od datuma predaje, a prodavatelj je naveden kao primatelj naknade u polici KASKO.',
    afterPaid:
      'Vlasništvo je prešlo na kupca na dan zadnje uplate. U roku od 5 dana prodavatelj kupcu daje pisanu potvrdu i čini sve potrebno da CSDD upiše promjenu vlasnika.',
    terminationHint:
      'Zabilježite završetak kada je ugovor raskinut i vozilo Vam je vraćeno (dobrovoljno ili putem suda i prisegnutog sudskog ovršitelja), ili kada ste se s kupcem dogovorili o završetku prodaje. Računi za obroke i podsjetnici se zaustavljaju. Radnja se ne može poništiti.',
    reasonRepossessed: 'Ugovor je raskinut i vozilo je vraćeno prodavatelju',
    settlement:
      'RAHTIS ne izračunava niti provodi obračun. Međusobni obračun (savstarpējais norēķins) prema Civillikums 2070. p. je obvezan: prodavatelju pripada naknada za korištenje i štetu, uračunavaju se sva plaćanja kupca, a eventualni višak vraća se kupcu. Strane ga provode međusobno; o sporu odlučuje sud. Dokumenti za PDV pri povratu pripremaju se s računovođom. Nakon povrata prodavatelj podnosi CSDD-u zahtjev za brisanje upisa imatelja.',
  },
  sl: {
    intro:
      'Prodajte svoje vozilo na obroke preverjenemu prevozniku ali kupite vozilo na obroke. RAHTIS pripravi pogodbo o nakupu na obroke po latvijskem pravu (nomaksas pirkums, Civillikums 2069.–2071. p.), načrt odplačevanja in račune v imenu prodajalca; kupec plačuje neposredno na račun prodajalca.',
    introSeller:
      'Prodajte vozilo na obroke preverjenemu prevozniku. Dodajte vozilo, ki ga želite prodati; preverimo njegove podatke, po odobritvi pa lahko objavite oglas. RAHTIS pripravi pogodbo o nakupu na obroke po latvijskem pravu (nomaksas pirkums, Civillikums 2069.–2071. p.), načrt odplačevanja in račune v imenu prodajalca; kupec plačuje neposredno na vaš račun.',
    notAllowed:
      'Vozila na obroke lahko prodaja vsako preverjeno latvijsko podjetje, registrirano v RAHTIS; kupec je vedno preverjen latvijski prevoznik. Prodajo opravi glavni uporabnik podjetja.',
    contract: 'Pogodba o nakupu na obroke (PDF, v latvijščini)',
    nextSteps:
      'Pred predajo: podpisana pogodba, plačan prvi račun, kupec vpisan pri CSDD kot imetnik (turētājs), prodajalec pa ostane lastnik (īpašnieks) – vlogo vloži prodajalec, kupec pa je navzoč ali da pisno pooblastilo (sprememba se vpiše v 5 dneh); obvezno avtomobilsko zavarovanje (OCTA) velja od datuma predaje (točka 7.1 pogodbe določa, kdo ga sklene; po zakonu obveznost ostane lastniku, če police ni) in prodajalec je naveden kot prejemnik odškodnine na polici KASKO. Pred komercialnim prevozom kupec za vozilo pridobi izvod licence Skupnosti ali kartico licence (licences kartīte).',
    invoiceNote:
      'Računi se pošiljajo v PDF; to deluje, dokler kupec sprejema elektronske račune. Od 1. januarja 2028 morajo biti računi med latvijskimi podjetji strukturirani e-računi: od tega datuma RAHTIS pošilja le obvestila o plačilu, prodajalec pa račune izdaja iz svojega računovodskega sistema.',
    thresholdsText:
      'Po latvijskem pravu (Civillikums 2070. p.) lahko prodajalec zahteva razvezo pogodbe in vrnitev vozila le, ko sta zamujena dva datuma plačila in sta oba obroka še neplačana; pogodba nato zahteva pisni opomin z rokom za plačilo najmanj 14 dni. En zamujen obrok – tudi visok zadnji obrok – daje le pravico do izterjave zapadlega zneska.',
    thresholdTitle: 'Dva obroka zapadla: {plate}',
    threshold:
      'Zamujena sta dva datuma plačila in oba obroka sta neplačana (Civillikums 2070. p., točka 9.1 pogodbe). Naslednji korak je pisni opomin, ki kupcu da najmanj 14 dni za plačilo. Šele nato lahko zahtevate razvezo pogodbe in vrnitev vozila. Vozila ne smete vzeti sami: vrne se prostovoljno s primopredajnim zapisnikom ali prek sodišča in zapriseženega sodnega izvršitelja (zvērināts tiesu izpildītājs). Imobilizator se ne uporablja za izterjavo.',
    checkRegister: 'Kupec je pri CSDD vpisan kot imetnik (turētājs); prodajalec ostane lastnik (īpašnieks).',
    checkInsurance: 'Obvezno avtomobilsko zavarovanje (OCTA) velja od datuma predaje, prodajalec pa je naveden kot prejemnik odškodnine na polici KASKO.',
    afterPaid:
      'Lastninska pravica je prešla na kupca na dan zadnjega plačila. V 5 dneh prodajalec kupcu izroči pisno potrdilo in stori vse potrebno, da CSDD vpiše spremembo lastnika.',
    terminationHint:
      'Konec prodaje zabeležite, ko je pogodba razvezana in vam je bilo vozilo vrnjeno (prostovoljno ali prek sodišča in zapriseženega sodnega izvršitelja), ali ko ste se s kupcem dogovorili o koncu prodaje. Računi za obroke in opomini se ustavijo. Dejanja ni mogoče razveljaviti.',
    reasonRepossessed: 'Pogodba je bila razvezana in vozilo vrnjeno prodajalcu',
    settlement:
      'RAHTIS poračuna ne izračuna niti ne izvede. Medsebojni poračun (savstarpējais norēķins) po Civillikums 2070. p. je obvezen: prodajalcu pripada nadomestilo za uporabo in škodo, upoštevajo se vsa plačila kupca, morebitni presežek pa se vrne kupcu. Stranki ga opravita med seboj; o sporu odloči sodišče. Dokumente DDV za vrnitev pripravite z računovodjem. Po vrnitvi prodajalec pri CSDD zaprosi za izbris vpisa imetnika.',
  },
  sk: {
    intro:
      'Predajte vlastné vozidlo na splátky overenému dopravcovi alebo si kúpte vozidlo na splátky. RAHTIS pripraví zmluvu o kúpe na splátky podľa lotyšského práva (nomaksas pirkums, Civillikums 2069.–2071. p.), splátkový kalendár a faktúry v mene predávajúceho; kupujúci platí priamo na účet predávajúceho.',
    introSeller:
      'Predajte vozidlo na splátky overenému dopravcovi. Pridajte vozidlo, ktoré chcete predať; skontrolujeme jeho údaje a po schválení môžete zverejniť inzerát. RAHTIS pripraví zmluvu o kúpe na splátky podľa lotyšského práva (nomaksas pirkums, Civillikums 2069.–2071. p.), splátkový kalendár a faktúry v mene predávajúceho; kupujúci platí priamo na váš účet.',
    notAllowed:
      'Vozidlá na splátky môže predávať každá overená lotyšská firma registrovaná v RAHTIS; kupujúcim je vždy overený lotyšský dopravca. Predaj vykonáva hlavný používateľ firmy.',
    contract: 'Zmluva o kúpe na splátky (PDF, v lotyštine)',
    nextSteps:
      'Pred odovzdaním: podpísaná zmluva, zaplatená prvá faktúra, kupujúci zapísaný v CSDD ako držiteľ (turētājs), pričom vlastníkom (īpašnieks) zostáva predávajúci – žiadosť podáva predávajúci a kupujúci je prítomný alebo udelí písomné splnomocnenie (zmena sa zapíše do 5 dní); povinné zmluvné poistenie (OCTA) platné odo dňa odovzdania (čl. 7.1 zmluvy určuje, kto ho uzatvára; zo zákona zostáva povinnosť na vlastníkovi, ak poistka neexistuje) a predávajúci uvedený ako príjemca poistného plnenia v poistke KASKO. Pred komerčnou prepravou si kupujúci pre vozidlo zaobstará kópiu licencie Spoločenstva alebo licenčnú kartu (licences kartīte).',
    invoiceNote:
      'Faktúry sa zasielajú vo formáte PDF; funguje to, kým kupujúci prijíma elektronické faktúry. Od 1. januára 2028 musia byť faktúry medzi lotyšskými firmami štruktúrované e-faktúry: od tohto dátumu RAHTIS posiela iba platobné oznámenia a predávajúci vystavuje faktúry zo svojho účtovného systému.',
    thresholdsText:
      'Podľa lotyšského práva (Civillikums 2070. p.) môže predávajúci požadovať zrušenie zmluvy a vrátenie vozidla iba vtedy, ak boli zmeškané dva termíny platby a obe splátky sú stále nezaplatené; zmluva potom vyžaduje písomnú výzvu s lehotou najmenej 14 dní na zaplatenie. Jedna zmeškaná splátka – aj vysoká posledná splátka – dáva iba právo vymáhať dlžnú sumu.',
    thresholdTitle: 'Dve splátky po splatnosti: {plate}',
    threshold:
      'Boli zmeškané dva termíny platby a obe splátky sú nezaplatené (Civillikums 2070. p., čl. 9.1 zmluvy). Ďalším krokom je písomná výzva, ktorá dá kupujúcemu najmenej 14 dní na zaplatenie. Až potom môžete požadovať zrušenie zmluvy a vrátenie vozidla. Vozidlo si nesmiete vziať sami: vracia sa dobrovoľne na základe odovzdávacieho protokolu alebo prostredníctvom súdu a prísažného súdneho exekútora (zvērināts tiesu izpildītājs). Imobilizér sa na vymáhanie platieb nepoužíva.',
    checkRegister: 'Kupujúci je zapísaný v CSDD ako držiteľ (turētājs); vlastníkom (īpašnieks) zostáva predávajúci.',
    checkInsurance: 'Povinné zmluvné poistenie (OCTA) platí odo dňa odovzdania a predávajúci je uvedený ako príjemca poistného plnenia v poistke KASKO.',
    afterPaid:
      'Vlastnícke právo prešlo na kupujúceho dňom poslednej platby. Do 5 dní dá predávajúci kupujúcemu písomné potvrdenie a urobí všetko potrebné, aby CSDD zapísala zmenu vlastníka.',
    terminationHint:
      'Zaznamenajte ukončenie, ak bola zmluva zrušená a vozidlo vám bolo vrátené (dobrovoľne alebo prostredníctvom súdu a prísažného súdneho exekútora), alebo ak ste sa s kupujúcim dohodli na ukončení predaja. Faktúry za splátky a upomienky sa zastavia. Tento krok nie je možné vrátiť.',
    reasonRepossessed: 'Zmluva bola zrušená a vozidlo bolo vrátené predávajúcemu',
    settlement:
      'RAHTIS vyúčtovanie nepočíta ani nevykonáva. Vzájomné vyúčtovanie (savstarpējais norēķins) podľa Civillikums 2070. p. je povinné: predávajúcemu patrí náhrada za užívanie a za škodu, započítavajú sa všetky platby kupujúceho a prípadný prebytok sa vracia kupujúcemu. Strany ho vykonajú medzi sebou; spor rozhoduje súd. Doklady k DPH pri vrátení sa pripravujú s účtovníkom. Po vrátení predávajúci požiada CSDD o výmaz zápisu držiteľa.',
  },
  hu: {
    intro:
      'Adja el saját járművét részletre ellenőrzött fuvarozónak, vagy vásároljon járművet részletre. A RAHTIS elkészíti a lett jog szerinti részletvételi szerződést (nomaksas pirkums, Civillikums 2069.–2071. p.), a fizetési ütemtervet és a számlákat az eladó nevében; a vevő közvetlenül az eladó számlájára fizet.',
    introSeller:
      'Adjon el járművet részletre ellenőrzött fuvarozónak. Adja hozzá az eladni kívánt járművet; ellenőrizzük az adatait, és jóváhagyás után közzéteheti a hirdetést. A RAHTIS elkészíti a lett jog szerinti részletvételi szerződést (nomaksas pirkums, Civillikums 2069.–2071. p.), a fizetési ütemtervet és a számlákat az eladó nevében; a vevő közvetlenül az Ön számlájára fizet.',
    notAllowed:
      'Részletre bármely, a RAHTIS-ban regisztrált, ellenőrzött lett cég értékesíthet járművet; a vevő mindig ellenőrzött lett fuvarozó. Az eladást a cég fő felhasználója végzi.',
    contract: 'Részletvételi szerződés (PDF, lett nyelven)',
    nextSteps:
      'Az átadás előtt: aláírt szerződés, kifizetett első számla, a vevő üzembentartóként (turētājs) bejegyezve a CSDD-nél, miközben a tulajdonos (īpašnieks) az eladó marad – a kérelmet az eladó nyújtja be, a vevő pedig jelen van vagy írásbeli meghatalmazást ad (a változást 5 napon belül bejegyzik); a kötelező gépjármű-felelősségbiztosítás (OCTA) az átadás napjától hatályos (a szerződés 7.1. pontja határozza meg, ki köti meg; jogszabály szerint kötvény hiányában a kötelezettség a tulajdonosé marad), és az eladó a kártérítés kedvezményezettjeként szerepel a KASKO kötvényen. Kereskedelmi fuvarozás előtt a vevő beszerzi a járműre a közösségi engedély másolatát vagy engedélykártyát (licences kartīte).',
    invoiceNote:
      'A számlákat PDF formátumban küldjük; ez addig működik, amíg a vevő elfogadja az elektronikus számlát. 2028. január 1-jétől a lett cégek közötti számláknak strukturált e-számlának kell lenniük: ettől az időponttól a RAHTIS csak fizetési értesítőket küld, a számlákat pedig az eladó saját könyvelési rendszeréből állítja ki.',
    thresholdsText:
      'A lett jog (Civillikums 2070. p.) szerint az eladó csak akkor kérheti a szerződés felbontását és a jármű visszaadását, ha a vevő két fizetési határidőt elmulasztott, és mindkét részlet továbbra is kifizetetlen; a szerződés ekkor legalább 14 napos fizetési határidőt tartalmazó írásbeli felszólítást ír elő. Egyetlen elmulasztott részlet – még egy nagy összegű utolsó részlet is – csak a lejárt összeg behajtására jogosít.',
    thresholdTitle: 'Két részlet lejárt: {plate}',
    threshold:
      'A vevő két fizetési határidőt elmulasztott, és mindkét részlet kifizetetlen (Civillikums 2070. p., a szerződés 9.1. pontja). A következő lépés egy írásbeli felszólítás, amely legalább 14 napot ad a vevőnek a fizetésre. Csak ezután kérheti a szerződés felbontását és a jármű visszaadását. A járművet nem veheti el saját maga: átadás-átvételi jegyzőkönyvvel önként adják vissza, vagy bíróság és felesküdött végrehajtó (zvērināts tiesu izpildītājs) útján. Az indításgátló nem használható követelésbehajtásra.',
    checkRegister: 'A vevő üzembentartóként (turētājs) be van jegyezve a CSDD-nél; a tulajdonos (īpašnieks) az eladó marad.',
    checkInsurance: 'A kötelező gépjármű-felelősségbiztosítás (OCTA) az átadás napjától hatályos, és az eladó a kártérítés kedvezményezettjeként szerepel a KASKO kötvényen.',
    afterPaid:
      'A tulajdonjog az utolsó fizetés napján átszállt a vevőre. Az eladó 5 napon belül írásbeli megerősítést ad a vevőnek, és megtesz mindent, ami szükséges ahhoz, hogy a CSDD bejegyezze a tulajdonosváltozást.',
    terminationHint:
      'Az adásvétel megszűnését akkor rögzítse, ha a szerződést felbontották, és a járművet visszaadták Önnek (önként vagy bíróság és felesküdött végrehajtó útján), vagy ha a vevővel megállapodtak az adásvétel megszüntetéséről. A részletszámlák és az emlékeztetők leállnak. A művelet nem vonható vissza.',
    reasonRepossessed: 'A szerződést felbontották, és a járművet visszaadták az eladónak',
    settlement:
      'A RAHTIS az elszámolást nem számítja ki és nem végzi el. A Civillikums 2070. p. szerinti kölcsönös elszámolás (savstarpējais norēķins) kötelező: az eladót megilleti a használatért és a károkért járó kártalanítás, a vevő minden befizetését beszámítják, a többletet pedig visszafizetik a vevőnek. A felek egymás között végzik el; jogvita esetén a bíróság dönt. A visszaadás áfadokumentumait könyvelővel kell elkészíteni. A visszaadás után az eladó kéri a CSDD-től az üzembentartói bejegyzés törlését.',
  },
};
