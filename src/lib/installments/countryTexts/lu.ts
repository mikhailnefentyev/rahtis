import type { Locale } from '../../i18n/config.ts';
import type { InstallmentLawCopy } from './types.ts';

/**
 * Люксембург — тексты кабинета на двенадцати языках (26.11.2026). Черновик
 * платформы по образцу be.ts; люксембургским юристом (avocat) и бухгалтером
 * (expert-comptable) НЕ проверен, носителями языков не вычитан.
 *   · сделка — vente à tempérament avec réserve de propriété; специального
 *     закона о рассрочке между компаниями нет, пороги — договорные (п. 9.1,
 *     как у Бельгии): два взноса и 10 % (5 %) цены с НДС или весь остаток,
 *     затем mise en demeure ≥ 15 дней (Code civil ст. 1139, 1146), потом
 *     exigibilité или résolution по clause résolutoire expresse (ст. 1184);
 *   · оговорка противопоставима массе при банкротстве, только если она
 *     письменная не позже передачи (Code de commerce ст. 567-1, закон
 *     31.03.2000 — номер статьи НЕ сверен) — отдельный пункт чек-листа;
 *     публичного реестра оговорок на машину нет (НЕ подтверждено);
 *   · машину регистрирует на себя покупатель в SNCA; документы, не нужные
 *     для регистрации и езды (certificat de conformité), хранит продавец до
 *     полной оплаты — порядок SNCA НЕ проверен;
 *   · забрать машину — только добровольно или через суд и huissier de justice;
 *   · счёт — PDF с согласия покупателя (п. 4.2), Peppol B2B не обязателен
 *     (законопроект 8815 о B2B e-invoicing с 2028 года не принят); НДС 17 %
 *     весь в первом счёте; ежемесячно — demande de paiement без НДС;
 *   · проценты за просрочку — законная ставка для коммерческих сделок
 *     (закон 18.04.2004) без числа, плюс 40 €;
 *   · НДС при возврате платформа не считает — «спросите expert-comptable».
 */
export const LU_TEXTS: Record<Locale, InstallmentLawCopy> = {
  fi: {
    intro:
      'Myy oma auto osamaksulla tarkastetulle kuljetusliikkeelle tai osta auto osamaksulla. RAHTIS laatii Luxemburgin lain mukaisen kauppasopimuksen omistuksenpidätysehdoin (vente à tempérament avec réserve de propriété) ranskaksi, maksusuunnitelman sekä laskut ja maksupyynnöt myyjän nimissä; ostaja maksaa suoraan myyjän tilille. Yritysten väliselle osamaksukaupalle Luxemburgissa ei ole erityislakia: viivästysrajat ovat sopimusehtoja.',
    introSeller:
      'Myy auto osamaksulla tarkastetulle kuljetusliikkeelle. Lisää myytävä auto, me tarkastamme sen tiedot, ja hyväksynnän jälkeen voit julkaista ilmoituksen. RAHTIS laatii Luxemburgin lain mukaisen sopimuksen (réserve de propriété), maksusuunnitelman ja laskut myyjän nimissä. PDF-lasku on pätevä ostajan suostumuksella (sopimuksen kohta 4.2). Viivästysrajat ovat sopimusehtoja, eivät lakia.',
    notAllowed:
      'Kalustoa voi myydä osamaksulla jokainen RAHTIKSEEN rekisteröitynyt ja tarkastettu luxemburgilainen yritys, ja ostajana on aina tarkastettu luxemburgilainen kuljetusliike, jolla on yhteisön liikennelupa (licence communautaire). Kaupan tekee yrityksen pääkäyttäjä.',
    contract: 'Kauppasopimus omistuksenpidätysehdoin (PDF, ranskaksi)',
    nextSteps:
      'Ennen luovutusta: sopimus omistuksenpidätysehtoineen on molempien kirjallisesti allekirjoittama ennen luovutusta (muuten ehto ei sido konkurssipesää, kauppalain – Code de commerce – 567-1 art.) ja luovutuksen kellonaika on merkitty luovutuspöytäkirjaan (procès-verbal de livraison); ensimmäinen lasku on maksettu (käsiraha ja koko kauppahinnan 17 %:n arvonlisävero); ostaja rekisteröi auton SNCA:ssa omiin nimiinsä haltijana (détenteur); ostajan pakollinen liikennevakuutus (RC) ja kasko, jossa myyjä on omistaja ja edunsaaja, ovat voimassa; autossa on oikeaksi todistettu jäljennös yhteisön liikenneluvasta (licence communautaire).',
    invoiceNote:
      'RAHTIS laatii laskun koko kauppahinnasta 17 %:n arvonlisäverolla (TVA) myyjän nimissä. PDF-lasku on pätevä vain ostajan suostumuksella, joka annetaan sopimuksen kohdassa 4.2; Peppol-verkkolasku ei ole Luxemburgissa yritysten välillä vielä pakollinen. Kuukausierien asiakirjat ovat maksupyyntöjä (demande de paiement), eivät laskuja, eivätkä ne näytä arvonlisäveroa; korko on omalla rivillään verottomana luottona (TVA-lain 44 art. – ei vahvistettu; tarkista kirjanpitäjältä). Viivästyskorko juoksee ilman muistutusta eräpäivää seuraavasta päivästä kaupallisten sopimusten lakisääteisellä korolla (laki 18.4.2004) sekä 40 € kiinteä korvaus.',
    thresholdsText:
      'Sopimuksen kohdan 9.1 mukaan (sopimusehto – Luxemburgin laki ei aseta rajaa) myyjä voi edetä vasta, kun vähintään kaksi erää (ei välttämättä peräkkäistä) on kokonaan tai osittain maksamatta ja viivästynyt määrä on vähintään {tenth} (10 % verollisesta kokonaishinnasta, yli kolmen vuoden sopimuksessa 5 %) tai viimeinen erä tai koko loppuosa on maksamatta. Tässä kaupassa se tarkoittaa {needed} erän viivästystä. Sen jälkeen myyjän on lähetettävä kirjallinen maksukehotus (mise en demeure), jossa maksuaikaa on vähintään 15 päivää.',
    thresholdTitle: 'Sopimuksen viivästysraja täyttyy: {plate}',
    threshold:
      'Myöhässä olevat erät täyttävät sopimuksen kohdan 9.1 rajan. Raja antaa oikeuden vain seuraavaan askeleeseen: lähetä ostajalle kirjattuna kirjeenä tai sähköpostilla vastaanottokuittauksin kirjallinen maksukehotus (mise en demeure, siviililain 1139 ja 1146 art.), jossa annat vähintään 15 päivää maksuaikaa ja ilmoitat, että sen jälkeen purat sopimuksen tai vaadit koko loppuosan. Vasta jos aika kuluu maksamatta, voit vaatia loppuosan heti tai purkaa sopimuksen kirjallisella ilmoituksella nimenomaisen purkuehdon nojalla (clause résolutoire, siviililain 1184 art.) ja vaatia auton takaisin. Auto palautetaan vain vapaaehtoisesti tai tuomioistuimen päätöksellä haastemiehen (huissier de justice) kautta. Älä ota autoa itse äläkä estä sen käyttöä etänä.',
    checkBefore: [
      'Sopimus omistuksenpidätysehtoineen (kohta 5.1) on molempien kirjallisesti allekirjoittama ennen luovutusta – vasta myöhemmin sovittu ehto ei sido ostajan konkurssipesää (Code de commerce 567-1 art., laki 31.3.2000).',
    ],
    checkRegister:
      'Auto on rekisteröity SNCA:ssa (Société nationale de circulation automobile) ostajan nimiin haltijana (détenteur) ostajan kilvillä. Myyjää ei merkitä rekisteriin; omistus perustuu sopimukseen. Myyjä säilyttää täyteen maksuun asti asiakirjat, joita ei tarvita rekisteröintiin ja ajoon (esim. vaatimustenmukaisuustodistus – menettely SNCA:ssa ei ole vahvistettu). Autossa ovat oikeaksi todistettu jäljennös yhteisön liikenneluvasta ja kopio sopimuksesta.',
    checkInsurance:
      'Ostaja on ottanut pakollisen liikennevakuutuksen (assurance RC, laki 16.4.2003) ja kaskon, jossa myyjä on omistaja ja edunsaaja; vakuutusyhtiö on vahvistanut kirjallisesti, että korvaukset maksetaan myyjälle ja että se ilmoittaa myyjälle maksamattomista vakuutusmaksuista.',
    rateHint:
      '0 = ei korkoa. Erikseen vuosikorkona sovittu ja omalla rivillään laskutettu korko on verotonta luottoa (TVA-lain 44 art. – ei vahvistettu; tarkista kirjanpitäjältäsi, expert-comptable). Hintaan sisällytetystä korosta menee 17 % arvonlisävero.',
    legalNoticeExtra:
      'Pohjan on laatinut alusta; luxemburgilainen asianajaja (avocat) ei ole tarkastanut sitä. Arvonlisävero takaisinotossa kuuluu myyjän kirjanpitäjälle (expert-comptable).',
    listingNote:
      'Luxemburg: RAHTIS ei laske arvonlisäveroa auton palautuksessa – kysy paikalliselta kirjanpitäjältä (expert-comptable). Sopimus omistuksenpidätysehtoineen on allekirjoitettava ennen luovutusta.',
    afterPaid:
      'Omistusoikeus siirtyi ostajalle automaattisesti, kun viimeinen maksu saapui myyjän tilille; myyjä vahvistaa sen kirjallisesti ja luovuttaa säilyttämänsä asiakirjat 7 päivässä. SNCA-rekisteröinti ei muutu – ostaja on jo haltija.',
    terminationHint:
      'Kirjaa kauppa päättyneeksi, kun olet purkanut sopimuksen ja auto on palautettu (vapaaehtoisesti tai haastemiehen kautta) tai kun olette sopineet kaupan päättämisestä. Ostaja voi vielä 15 päivän ajan palautuksesta pitää auton tai ostaa sen takaisin (kohta 9.7). Maksupyynnöt ja muistutukset loppuvat. Merkintää ei voi perua.',
    reasonRepossessed: 'Myyjä on ottanut auton takaisin sopimuksen purun jälkeen (revendication)',
    settlement:
      'RAHTIS ei laske tilitystä eikä arvonlisäveroa takaisinotossa. Kohdan 9.5 mukaan palautetun auton arvo (sovittu tai asiantuntijan määrittämä) vähennetään myyjän saatavasta; ylijäämä maksetaan ostajalle 15 päivässä. Arvonlisävero: myyjä antaa hyvityslaskun, ja molemmat oikaisevat veron ja vähennyksen – vahvista menettely paikalliselta kirjanpitäjältä (expert-comptable) ennen kuin toimit. Riidat ratkaisee tuomioistuin.',
  },
  en: {
    intro:
      'Sell your own truck in instalments to a verified carrier, or buy one in instalments. RAHTIS prepares a sale contract with retention of title under Luxembourg law (vente à tempérament avec réserve de propriété) in French, the payment plan and the invoices and payment requests in the seller’s name; the buyer pays straight to the seller’s account. Luxembourg has no special act for instalment sales between businesses: the default thresholds are contract terms.',
    introSeller:
      'Sell a truck in instalments to a verified carrier. Add the vehicle you want to sell; we check its details, and once it is approved you can publish a listing. RAHTIS prepares a contract under Luxembourg law (réserve de propriété), the payment plan and the invoices in the seller’s name. A PDF invoice is valid with the buyer’s consent (contract clause 4.2). The default thresholds are contract terms, not law.',
    notAllowed:
      'Any verified Luxembourg company registered in RAHTIS can sell equipment in instalments; the buyer is always a verified Luxembourg carrier holding a Community licence (licence communautaire). The sale is made by the company’s main user.',
    contract: 'Sale contract with retention of title (PDF, in French)',
    nextSteps:
      'Before handover: the contract with the retention-of-title clause is signed in writing by both parties before handover (otherwise the clause does not bind the bankruptcy estate, Commercial Code – Code de commerce – art. 567-1) and the time of handover is recorded in the delivery report (procès-verbal de livraison); the first invoice is paid (down payment and the 17 % VAT on the whole price); the buyer registers the vehicle with the SNCA in its own name as holder (détenteur); the buyer’s compulsory motor liability insurance (RC) and casco cover naming the seller as owner and beneficiary are in force; a certified copy of the Community licence (licence communautaire) is kept in the vehicle.',
    invoiceNote:
      'RAHTIS prepares the invoice for the whole price with 17 % VAT (TVA) in the seller’s name. A PDF invoice is valid only with the buyer’s consent, given in contract clause 4.2; Peppol e-invoicing between businesses is not yet mandatory in Luxembourg. Monthly documents are payment requests (demande de paiement), not invoices, and show no VAT; interest is on its own line as exempt credit (VAT Act art. 44 – not confirmed; check with an accountant). Late-payment interest runs without a reminder from the day after the due date at the statutory rate for commercial transactions (law of 18 April 2004) plus a flat €40.',
    thresholdsText:
      'Under clause 9.1 of the contract (a contract term – Luxembourg law sets no threshold) the seller may act only when at least two instalments (not necessarily consecutive) are wholly or partly unpaid and the arrears reach at least {tenth} (10 % of the total price including VAT; 5 % if the term exceeds three years), or the last instalment or the whole remainder is unpaid. In this deal: overdue instalments needed – {needed}. The seller must then send a written formal notice (mise en demeure) giving at least 15 days to pay.',
    thresholdTitle: 'Contract default threshold reached: {plate}',
    threshold:
      'The overdue instalments meet the threshold of clause 9.1 of the contract. It allows only the next step: send the buyer, by registered post or by e-mail with acknowledgement of receipt, a written formal notice (mise en demeure, Civil Code art. 1139 and 1146) giving at least 15 days to pay and stating that afterwards you will terminate the contract or call in the whole remainder. Only if the period expires unpaid may you call in the remainder or terminate the contract by written notice under the express termination clause (clause résolutoire, Civil Code art. 1184) and claim the vehicle back. The vehicle comes back only voluntarily or by court order carried out by a bailiff (huissier de justice). Do not take the vehicle yourself and do not block it remotely.',
    checkBefore: [
      'The contract with the retention-of-title clause (clause 5.1) was signed in writing by both parties before handover – a clause agreed later does not bind the buyer’s bankruptcy estate (Code de commerce art. 567-1, law of 31 March 2000).',
    ],
    checkRegister:
      'The vehicle is registered with the SNCA (Société nationale de circulation automobile) in the buyer’s name as holder (détenteur) with the buyer’s plates. The seller is not recorded; ownership rests on the contract. Until full payment the seller keeps the documents not needed for registration and driving (e.g. the certificate of conformity – the SNCA procedure is not confirmed). A certified copy of the Community licence and a copy of the contract are kept in the vehicle.',
    checkInsurance:
      'The buyer has taken out compulsory motor liability insurance (assurance RC, law of 16 April 2003) and casco cover naming the seller as owner and beneficiary; the insurer has confirmed in writing that indemnities are paid to the seller and that it will tell the seller about unpaid premiums.',
    rateHint:
      '0 = no interest. Interest agreed separately as an annual rate and invoiced on its own line is exempt credit (VAT Act art. 44 – not confirmed; check with your accountant, expert-comptable). Interest built into the price is subject to 17 % VAT.',
    legalNoticeExtra:
      'The template was drafted by the platform and has not been reviewed by a Luxembourg lawyer (avocat). The VAT on repossession is for the seller’s accountant (expert-comptable).',
    listingNote:
      'Luxembourg: RAHTIS does not calculate VAT on the return of the vehicle – ask a local accountant (expert-comptable). The contract with the retention-of-title clause must be signed before handover.',
    afterPaid:
      'Ownership passed to the buyer automatically when the last payment reached the seller’s account; within 7 days the seller confirms it in writing and hands over the documents it kept. The SNCA registration does not change – the buyer is already the holder.',
    terminationHint:
      'Record this after you have terminated the contract and the vehicle has been returned (voluntarily or through the bailiff), or when you and the buyer have agreed to end the sale. For 15 days after the return the buyer may still keep or buy back the vehicle (clause 9.7). Payment requests and reminders stop. This cannot be undone.',
    reasonRepossessed: 'The seller took the vehicle back after termination (revendication)',
    settlement:
      'RAHTIS does not calculate the settlement or the VAT on repossession. Under clause 9.5 the value of the returned vehicle (agreed or fixed by an expert) is set off against the seller’s claim; any surplus is paid to the buyer within 15 days. VAT: the seller issues a credit note and both parties correct VAT and deduction – have the procedure confirmed by a local accountant (expert-comptable) before you act. Disputes go to the courts.',
  },
  sv: {
    intro:
      'Sälj din egen bil på avbetalning till ett kontrollerat åkeri eller köp en bil på avbetalning. RAHTIS upprättar ett köpeavtal med äganderättsförbehåll enligt luxemburgsk lag (vente à tempérament avec réserve de propriété) på franska, en betalningsplan samt fakturor och betalningsbegäranden i säljarens namn; köparen betalar direkt till säljarens konto. Luxemburg har ingen särskild lag om avbetalningsköp mellan företag: gränserna för dröjsmål är avtalsvillkor.',
    introSeller:
      'Sälj en bil på avbetalning till ett kontrollerat åkeri. Lägg till bilen; vi kontrollerar uppgifterna, och när den har godkänts kan du publicera en annons. RAHTIS upprättar ett avtal enligt luxemburgsk lag (réserve de propriété), en betalningsplan och fakturor i säljarens namn. En PDF-faktura gäller med köparens samtycke (avtalets punkt 4.2). Gränserna för dröjsmål är avtalsvillkor, inte lag.',
    notAllowed:
      'Varje kontrollerat luxemburgskt företag som är registrerat i RAHTIS kan sälja utrustning på avbetalning; köparen är alltid ett kontrollerat luxemburgskt åkeri med gemenskapstillstånd (licence communautaire). Köpet görs av företagets huvudanvändare.',
    contract: 'Köpeavtal med äganderättsförbehåll (PDF, på franska)',
    nextSteps:
      'Före överlämnandet: avtalet med äganderättsförbehållet är skriftligt undertecknat av båda före överlämnandet (annars binder förbehållet inte konkursboet, handelsbalken – Code de commerce – art. 567-1) och klockslaget antecknas i leveransprotokollet (procès-verbal de livraison); första fakturan är betald (kontantinsats och 17 % moms på hela priset); köparen registrerar bilen hos SNCA i eget namn som innehavare (détenteur); köparens obligatoriska trafikförsäkring (RC) och vagnskadeförsäkring (casco) med säljaren som ägare och förmånstagare gäller; en bestyrkt kopia av gemenskapstillståndet finns i bilen.',
    invoiceNote:
      'RAHTIS upprättar fakturan på hela priset med 17 % moms (TVA) i säljarens namn. En PDF-faktura gäller bara med köparens samtycke, som ges i avtalets punkt 4.2; e-faktura via Peppol mellan företag är ännu inte obligatorisk i Luxemburg. Månadsdokumenten är betalningsbegäranden (demande de paiement), inte fakturor, och visar ingen moms; räntan står på egen rad som momsfri kredit (momslagen art. 44 – inte bekräftat; kontrollera med redovisare). Dröjsmålsränta löper utan påminnelse från dagen efter förfallodagen med den lagstadgade räntan för handelstransaktioner (lagen av 18.4.2004) plus fast 40 €.',
    thresholdsText:
      'Enligt avtalets punkt 9.1 (ett avtalsvillkor – luxemburgsk lag har ingen gräns) får säljaren agera först när minst två delbetalningar (inte nödvändigtvis i följd) helt eller delvis är obetalda och det förfallna uppgår till minst {tenth} (10 % av totalpriset inklusive moms; 5 % om avtalstiden är över tre år), eller när sista delbetalningen eller hela resten är obetald. I detta köp: antal försenade delbetalningar som krävs – {needed}. Därefter måste säljaren skicka en skriftlig betalningsuppmaning (mise en demeure) med minst 15 dagars frist.',
    thresholdTitle: 'Avtalets gräns för dröjsmål är nådd: {plate}',
    threshold:
      'De försenade delbetalningarna når gränsen i avtalets punkt 9.1. Den ger bara rätt till nästa steg: skicka köparen med rekommenderat brev eller e-post med mottagningsbevis en skriftlig betalningsuppmaning (mise en demeure, civillagen art. 1139 och 1146) med minst 15 dagars frist och meddela att du därefter häver avtalet eller kräver hela resten. Först om fristen löper ut utan betalning får du kräva resten genast eller häva avtalet genom skriftligt meddelande enligt den uttryckliga hävningsklausulen (clause résolutoire, civillagen art. 1184) och kräva tillbaka bilen. Bilen kommer tillbaka bara frivilligt eller genom domstolsbeslut som verkställs av en stämningsman (huissier de justice). Ta inte bilen själv och spärra den inte på distans.',
    checkBefore: [
      'Avtalet med äganderättsförbehållet (punkt 5.1) är skriftligt undertecknat av båda före överlämnandet – ett förbehåll som avtalas senare binder inte köparens konkursbo (Code de commerce art. 567-1, lagen av 31.3.2000).',
    ],
    checkRegister:
      'Bilen är registrerad hos SNCA (Société nationale de circulation automobile) i köparens namn som innehavare (détenteur) med köparens skyltar. Säljaren förs inte in; äganderätten bygger på avtalet. Till full betalning behåller säljaren de handlingar som inte behövs för registrering och körning (t.ex. intyget om överensstämmelse – förfarandet hos SNCA är inte bekräftat). En bestyrkt kopia av gemenskapstillståndet och en kopia av avtalet finns i bilen.',
    checkInsurance:
      'Köparen har tecknat obligatorisk trafikförsäkring (assurance RC, lagen av 16.4.2003) och vagnskadeförsäkring (casco) med säljaren som ägare och förmånstagare; försäkringsbolaget har skriftligen bekräftat att ersättningar betalas till säljaren och att säljaren informeras om obetalda premier.',
    rateHint:
      '0 = ingen ränta. Ränta som avtalats separat som årsränta och faktureras på egen rad är momsfri kredit (momslagen art. 44 – inte bekräftat; kontrollera med din redovisare, expert-comptable). Ränta som ingår i priset beläggs med 17 % moms.',
    legalNoticeExtra:
      'Mallen är upprättad av plattformen och har inte granskats av en luxemburgsk advokat (avocat). Momsen vid återtagande är en fråga för säljarens redovisare (expert-comptable).',
    listingNote:
      'Luxemburg: RAHTIS räknar inte ut momsen när bilen lämnas tillbaka – fråga en lokal redovisare (expert-comptable). Avtalet med äganderättsförbehållet ska undertecknas före överlämnandet.',
    afterPaid:
      'Äganderätten gick automatiskt över till köparen när den sista betalningen kom in på säljarens konto; inom 7 dagar bekräftar säljaren det skriftligen och lämnar över de handlingar den behållit. Registreringen hos SNCA ändras inte – köparen är redan innehavare.',
    terminationHint:
      'Registrera detta när du har hävt avtalet och bilen har lämnats tillbaka (frivilligt eller genom stämningsmannen), eller när ni har kommit överens om att avsluta köpet. I 15 dagar efter återlämnandet kan köparen ännu behålla eller köpa tillbaka bilen (punkt 9.7). Betalningsbegäranden och påminnelser upphör. Det kan inte ångras.',
    reasonRepossessed: 'Säljaren har tagit tillbaka bilen efter hävning (revendication)',
    settlement:
      'RAHTIS räknar inte ut avräkningen eller momsen vid återtagande. Enligt punkt 9.5 avräknas den återlämnade bilens värde (avtalat eller fastställt av en expert) mot säljarens fordran; ett överskott betalas till köparen inom 15 dagar. Moms: säljaren utfärdar en kreditnota och båda rättar moms och avdrag – låt en lokal redovisare (expert-comptable) bekräfta förfarandet innan du agerar. Tvister avgörs av domstol.',
  },
  et: {
    intro:
      'Müü oma auto järelmaksuga kontrollitud vedajale või osta auto järelmaksuga. RAHTIS koostab Luksemburgi õiguse järgi omandireservatsiooniga müügilepingu (vente à tempérament avec réserve de propriété) prantsuse keeles, maksegraafiku ning arved ja maksenõuded müüja nimel; ostja maksab otse müüja kontole. Luksemburgis ei ole ettevõtetevahelise järelmaksu kohta eriseadust: viivituse piirid on lepingutingimused.',
    introSeller:
      'Müü auto järelmaksuga kontrollitud vedajale. Lisa müüdav auto, me kontrollime selle andmed ja pärast kinnitamist saad kuulutuse avaldada. RAHTIS koostab Luksemburgi õiguse järgi lepingu (réserve de propriété), maksegraafiku ja arved müüja nimel. PDF-arve kehtib ostja nõusolekul (lepingu punkt 4.2). Viivituse piirid on lepingutingimused, mitte seadus.',
    notAllowed:
      'Järelmaksuga saab tehnikat müüa iga RAHTISes registreeritud ja kontrollitud Luksemburgi ettevõte; ostja on alati kontrollitud Luksemburgi vedaja, kellel on ühenduse tegevusluba (licence communautaire). Tehingu teeb ettevõtte peakasutaja.',
    contract: 'Omandireservatsiooniga müügileping (PDF, prantsuse keeles)',
    nextSteps:
      'Enne üleandmist: omandireservatsiooniga leping on mõlema poolt kirjalikult allkirjastatud enne üleandmist (muidu ei kehti tingimus pankrotivara suhtes, äriseadustik – Code de commerce – art 567-1) ja üleandmise kellaaeg on märgitud üleandmisprotokolli (procès-verbal de livraison); esimene arve on tasutud (sissemakse ja kogu hinna 17% käibemaks); ostja registreerib auto SNCA-s enda nimele valdajana (détenteur); ostja kohustuslik liikluskindlustus (RC) ja kasko, kus müüja on omanik ja soodustatud isik, kehtivad; autos on ühenduse tegevusloa (licence communautaire) kinnitatud koopia.',
    invoiceNote:
      'RAHTIS koostab arve kogu hinnale 17% käibemaksuga (TVA) müüja nimel. PDF-arve kehtib ainult ostja nõusolekul, mis antakse lepingu punktis 4.2; Peppoli e-arve ei ole Luksemburgis ettevõtete vahel veel kohustuslik. Igakuised dokumendid on maksenõuded (demande de paiement), mitte arved, ja neil ei ole käibemaksu; intress on eraldi real maksuvaba krediidina (käibemaksuseaduse art 44 – kinnitamata; küsi raamatupidajalt). Viivis jookseb ilma meeldetuletuseta maksetähtpäevale järgnevast päevast äritehingute seadusjärgse määraga (18.04.2004 seadus) ning lisaks 40 € kindel hüvitis.',
    thresholdsText:
      'Lepingu punkti 9.1 järgi (lepingutingimus – Luksemburgi seadus piiri ei sea) võib müüja tegutseda alles siis, kui vähemalt kaks osamakset (mitte tingimata järjestikust) on täielikult või osaliselt tasumata ja võlgnevus on vähemalt {tenth} (10% käibemaksuga koguhinnast, üle kolmeaastase lepingu puhul 5%) või kui viimane osamakse või kogu jääk on tasumata. Selles tehingus: nõutav hilinenud osamaksete arv – {needed}. Seejärel peab müüja saatma kirjaliku maksenõude (mise en demeure) vähemalt 15-päevase tähtajaga.',
    thresholdTitle: 'Lepingu viivituse piir on täitunud: {plate}',
    threshold:
      'Hilinenud osamaksed täidavad lepingu punkti 9.1 piiri. See annab õiguse ainult järgmiseks sammuks: saada ostjale tähtkirja või vastuvõtukinnitusega e-kirjaga kirjalik maksenõue (mise en demeure, tsiviilseadustiku art 1139 ja 1146), anna vähemalt 15 päeva maksmiseks ja teata, et pärast seda ütled lepingu üles või nõuad kogu jäägi. Alles siis, kui tähtaeg möödub tasumata, võid nõuda jääki kohe või lõpetada lepingu kirjaliku teatega sõnaselge lõpetamistingimuse alusel (clause résolutoire, tsiviilseadustiku art 1184) ja nõuda auto tagastamist. Auto tagastatakse ainult vabatahtlikult või kohtu otsusel kohtutäituri (huissier de justice) kaudu. Ära võta autot ise ega blokeeri seda kaugelt.',
    checkBefore: [
      'Omandireservatsiooniga leping (punkt 5.1) on mõlema poolt kirjalikult allkirjastatud enne üleandmist – hiljem kokku lepitud tingimus ei kehti ostja pankrotivara suhtes (Code de commerce art 567-1, 31.03.2000 seadus).',
    ],
    checkRegister:
      'Auto on registreeritud SNCA-s (Société nationale de circulation automobile) ostja nimele valdajana (détenteur) ostja numbrimärkidega. Müüjat registrisse ei kanta; omand põhineb lepingul. Kuni täieliku tasumiseni hoiab müüja dokumente, mida registreerimiseks ja sõitmiseks vaja ei ole (nt vastavustunnistus – SNCA kord kinnitamata). Autos on ühenduse tegevusloa kinnitatud koopia ja lepingu koopia.',
    checkInsurance:
      'Ostja on sõlminud kohustusliku liikluskindlustuse (assurance RC, 16.04.2003 seadus) ja kasko, kus müüja on omanik ja soodustatud isik; kindlustusandja on kirjalikult kinnitanud, et hüvitised makstakse müüjale ja et ta teavitab müüjat tasumata maksetest.',
    rateHint:
      '0 = intressi ei ole. Eraldi aastaintressina kokku lepitud ja eraldi real arveldatav intress on maksuvaba krediit (käibemaksuseaduse art 44 – kinnitamata; küsi oma raamatupidajalt, expert-comptable). Hinda arvestatud intressilt tuleb 17% käibemaks.',
    legalNoticeExtra:
      'Põhja on koostanud platvorm ja Luksemburgi advokaat (avocat) ei ole seda üle vaadanud. Käibemaks tagasivõtmisel on müüja raamatupidaja (expert-comptable) küsimus.',
    listingNote:
      'Luksemburg: RAHTIS ei arvuta käibemaksu auto tagastamisel – küsi kohalikult raamatupidajalt (expert-comptable). Omandireservatsiooniga leping tuleb allkirjastada enne üleandmist.',
    afterPaid:
      'Omand läks ostjale automaatselt üle, kui viimane makse laekus müüja kontole; 7 päeva jooksul kinnitab müüja seda kirjalikult ja annab üle enda hoitud dokumendid. SNCA registreering ei muutu – ostja on juba valdaja.',
    terminationHint:
      'Märgi tehing lõppenuks, kui oled lepingu lõpetanud ja auto on tagastatud (vabatahtlikult või kohtutäituri kaudu) või kui olete tehingu lõpetamises kokku leppinud. Veel 15 päeva pärast tagastamist võib ostja auto endale jätta või tagasi osta (punkt 9.7). Maksenõuded ja meeldetuletused lõpevad. Märget ei saa tagasi võtta.',
    reasonRepossessed: 'Müüja võttis auto pärast lepingu lõpetamist tagasi (revendication)',
    settlement:
      'RAHTIS ei arvuta lõpparveldust ega käibemaksu tagasivõtmisel. Punkti 9.5 järgi tasaarvestatakse tagastatud auto väärtus (kokku lepitud või eksperdi määratud) müüja nõudega; ülejääk makstakse ostjale 15 päeva jooksul. Käibemaks: müüja väljastab kreeditarve ja mõlemad korrigeerivad maksu ja mahaarvamist – lase kohalikul raamatupidajal (expert-comptable) kord enne tegutsemist kinnitada. Vaidlused lahendab kohus.',
  },
  lv: {
    intro:
      'Pārdod savu auto uz nomaksu pārbaudītam pārvadātājam vai pērc auto uz nomaksu. RAHTIS sagatavo pirkuma līgumu ar īpašuma tiesību atrunu saskaņā ar Luksemburgas tiesībām (vente à tempérament avec réserve de propriété) franču valodā, maksājumu grafiku, kā arī rēķinus un maksājuma pieprasījumus pārdevēja vārdā; pircējs maksā tieši uz pārdevēja kontu. Luksemburgā nav īpaša likuma par nomaksas pirkumu starp uzņēmumiem: kavējuma sliekšņi ir līguma noteikumi.',
    introSeller:
      'Pārdod auto uz nomaksu pārbaudītam pārvadātājam. Pievieno pārdodamo auto, mēs pārbaudām tā datus, un pēc apstiprināšanas vari publicēt sludinājumu. RAHTIS sagatavo līgumu saskaņā ar Luksemburgas tiesībām (réserve de propriété), maksājumu grafiku un rēķinus pārdevēja vārdā. PDF rēķins ir derīgs ar pircēja piekrišanu (līguma 4.2. punkts). Kavējuma sliekšņi ir līguma noteikumi, nevis likums.',
    notAllowed:
      'Tehniku uz nomaksu var pārdot katrs RAHTIS reģistrēts un pārbaudīts Luksemburgas uzņēmums; pircējs vienmēr ir pārbaudīts Luksemburgas pārvadātājs ar Kopienas atļauju (licence communautaire). Darījumu slēdz uzņēmuma galvenais lietotājs.',
    contract: 'Pirkuma līgums ar īpašuma tiesību atrunu (PDF, franču valodā)',
    nextSteps:
      'Pirms nodošanas: līgumu ar īpašuma tiesību atrunu abas puses ir rakstiski parakstījušas pirms nodošanas (citādi atruna nav saistoša maksātnespējas masai, Komerckodeksa – Code de commerce – 567-1. pants) un nodošanas laiks ir ierakstīts nodošanas aktā (procès-verbal de livraison); pirmais rēķins ir samaksāts (pirmā iemaksa un visas cenas 17 % PVN); pircējs reģistrē auto SNCA uz sava vārda kā turētājs (détenteur); pircēja obligātā civiltiesiskās atbildības apdrošināšana (RC) un KASKO, kurā pārdevējs ir īpašnieks un labuma guvējs, ir spēkā; auto atrodas apliecināta Kopienas atļaujas (licence communautaire) kopija.',
    invoiceNote:
      'RAHTIS sagatavo rēķinu par visu cenu ar 17 % PVN (TVA) pārdevēja vārdā. PDF rēķins ir derīgs tikai ar pircēja piekrišanu, kas dota līguma 4.2. punktā; Peppol e-rēķins starp uzņēmumiem Luksemburgā vēl nav obligāts. Ikmēneša dokumenti ir maksājuma pieprasījumi (demande de paiement), nevis rēķini, un tajos nav PVN; procenti ir atsevišķā rindā kā no PVN atbrīvots kredīts (PVN likuma 44. pants – nav apstiprināts; jautā grāmatvedim). Nokavējuma procenti tek bez atgādinājuma no nākamās dienas pēc termiņa pēc komercdarījumu likumiskās likmes (2004. gada 18. aprīļa likums), un papildus 40 € fiksēta kompensācija.',
    thresholdsText:
      'Saskaņā ar līguma 9.1. punktu (līguma noteikums – Luksemburgas likums slieksni nenosaka) pārdevējs var rīkoties tikai tad, ja vismaz divi maksājumi (ne obligāti pēc kārtas) pilnībā vai daļēji nav samaksāti un kavētā summa ir vismaz {tenth} (10 % no kopējās cenas ar PVN, ja līgums ilgāks par trim gadiem – 5 %), vai ja nav samaksāts pēdējais maksājums vai viss atlikums. Šajā darījumā: nepieciešamais kavēto maksājumu skaits – {needed}. Pēc tam pārdevējam jānosūta rakstisks brīdinājums (mise en demeure) ar vismaz 15 dienu termiņu.',
    thresholdTitle: 'Līguma kavējuma slieksnis sasniegts: {plate}',
    threshold:
      'Kavētie maksājumi sasniedz līguma 9.1. punkta slieksni. Tas dod tiesības tikai uz nākamo soli: nosūti pircējam ierakstītā vēstulē vai e-pastā ar saņemšanas apstiprinājumu rakstisku brīdinājumu (mise en demeure, Civilkodeksa 1139. un 1146. pants), dodot vismaz 15 dienas samaksai un paziņojot, ka pēc tam atcelsi līgumu vai prasīsi visu atlikumu. Tikai ja termiņš paiet bez samaksas, vari prasīt atlikumu nekavējoties vai atcelt līgumu ar rakstisku paziņojumu saskaņā ar skaidri izteikto atcelšanas klauzulu (clause résolutoire, Civilkodeksa 1184. pants) un prasīt auto atdošanu. Auto atgriežas tikai brīvprātīgi vai ar tiesas nolēmumu ar tiesu izpildītāja (huissier de justice) starpniecību. Neņem auto pats un nebloķē to attālināti.',
    checkBefore: [
      'Līgumu ar īpašuma tiesību atrunu (5.1. punkts) abas puses ir rakstiski parakstījušas pirms nodošanas – vēlāk nolīgta atruna nav saistoša pircēja maksātnespējas masai (Code de commerce 567-1. pants, 2000. gada 31. marta likums).',
    ],
    checkRegister:
      'Auto ir reģistrēts SNCA (Société nationale de circulation automobile) uz pircēja vārda kā turētājs (détenteur) ar pircēja numura zīmēm. Pārdevējs reģistrā netiek ierakstīts; īpašums balstās uz līgumu. Līdz pilnai samaksai pārdevējs glabā dokumentus, kas nav vajadzīgi reģistrācijai un braukšanai (piem., atbilstības sertifikātu – SNCA kārtība nav apstiprināta). Auto atrodas apliecināta Kopienas atļaujas kopija un līguma kopija.',
    checkInsurance:
      'Pircējs ir noslēdzis obligāto civiltiesiskās atbildības apdrošināšanu (assurance RC, 2003. gada 16. aprīļa likums) un KASKO, kurā pārdevējs ir īpašnieks un labuma guvējs; apdrošinātājs ir rakstiski apstiprinājis, ka atlīdzības izmaksā pārdevējam un ka tas informēs pārdevēju par nesamaksātām prēmijām.',
    rateHint:
      '0 = bez procentiem. Atsevišķi kā gada procentu likme nolīgti un atsevišķā rindā rēķinā norādīti procenti ir no PVN atbrīvots kredīts (PVN likuma 44. pants – nav apstiprināts; jautā savam grāmatvedim, expert-comptable). Cenā iekļautiem procentiem piemēro 17 % PVN.',
    legalNoticeExtra:
      'Veidni sagatavojusi platforma, un Luksemburgas advokāts (avocat) to nav pārbaudījis. PVN atpakaļņemšanas gadījumā ir pārdevēja grāmatveža (expert-comptable) jautājums.',
    listingNote:
      'Luksemburga: RAHTIS neaprēķina PVN, kad auto tiek atdots atpakaļ – jautā vietējam grāmatvedim (expert-comptable). Līgums ar īpašuma tiesību atrunu jāparaksta pirms nodošanas.',
    afterPaid:
      'Īpašuma tiesības pārgāja pircējam automātiski, kad pēdējais maksājums ienāca pārdevēja kontā; 7 dienu laikā pārdevējs to rakstiski apstiprina un nodod glabātos dokumentus. SNCA reģistrācija nemainās – pircējs jau ir turētājs.',
    terminationHint:
      'Atzīmē darījumu kā izbeigtu, kad esi atcēlis līgumu un auto ir atdots (brīvprātīgi vai ar tiesu izpildītāja starpniecību) vai kad esat vienojušies izbeigt darījumu. Vēl 15 dienas pēc atdošanas pircējs var paturēt auto vai atpirkt to (9.7. punkts). Maksājuma pieprasījumi un atgādinājumi beidzas. Atzīmi nevar atsaukt.',
    reasonRepossessed: 'Pārdevējs pēc līguma atcelšanas paņēma auto atpakaļ (revendication)',
    settlement:
      'RAHTIS neaprēķina norēķinu un PVN atpakaļņemšanas gadījumā. Saskaņā ar 9.5. punktu atdotā auto vērtību (nolīgtu vai eksperta noteiktu) ieskaita pārdevēja prasījumā; pārpalikumu izmaksā pircējam 15 dienu laikā. PVN: pārdevējs izraksta kredītrēķinu, un abi koriģē nodokli un atskaitījumu – pirms rīkojies, lūdz vietējo grāmatvedi (expert-comptable) apstiprināt kārtību. Strīdus izšķir tiesa.',
  },
  lt: {
    intro:
      'Parduokite savo automobilį išsimokėtinai patikrintam vežėjui arba pirkite automobilį išsimokėtinai. RAHTIS parengia pirkimo–pardavimo sutartį su nuosavybės teisės išlaikymu pagal Liuksemburgo teisę (vente à tempérament avec réserve de propriété) prancūzų kalba, mokėjimų grafiką, sąskaitas ir mokėjimo prašymus pardavėjo vardu; pirkėjas moka tiesiai į pardavėjo sąskaitą. Liuksemburge nėra specialaus įstatymo dėl įmonių tarpusavio pirkimo išsimokėtinai: vėlavimo ribos yra sutarties sąlygos.',
    introSeller:
      'Parduokite automobilį išsimokėtinai patikrintam vežėjui. Pridėkite parduodamą automobilį, mes patikrinsime jo duomenis, o patvirtinus galėsite paskelbti skelbimą. RAHTIS parengia sutartį pagal Liuksemburgo teisę (réserve de propriété), mokėjimų grafiką ir sąskaitas pardavėjo vardu. PDF sąskaita galioja pirkėjui sutikus (sutarties 4.2 punktas). Vėlavimo ribos yra sutarties sąlygos, ne įstatymas.',
    notAllowed:
      'Techniką išsimokėtinai gali parduoti kiekviena RAHTIS užsiregistravusi ir patikrinta Liuksemburgo įmonė; pirkėjas visada yra patikrintas Liuksemburgo vežėjas, turintis Bendrijos licenciją (licence communautaire). Sandorį sudaro įmonės pagrindinis naudotojas.',
    contract: 'Pirkimo–pardavimo sutartis su nuosavybės teisės išlaikymu (PDF, prancūzų kalba)',
    nextSteps:
      'Prieš perdavimą: sutartį su nuosavybės teisės išlaikymo sąlyga abi šalys raštu pasirašė prieš perdavimą (kitaip sąlyga neprivaloma bankroto masei, Komercinio kodekso – Code de commerce – 567-1 str.), o perdavimo laikas įrašytas perdavimo akte (procès-verbal de livraison); pirmoji sąskaita apmokėta (pradinė įmoka ir visos kainos 17 % PVM); pirkėjas registruoja automobilį SNCA savo vardu kaip valdytojas (détenteur); galioja pirkėjo privalomasis civilinės atsakomybės draudimas (RC) ir KASKO, kuriame pardavėjas nurodytas kaip savininkas ir naudos gavėjas; automobilyje yra patvirtinta Bendrijos licencijos (licence communautaire) kopija.',
    invoiceNote:
      'RAHTIS parengia sąskaitą visai kainai su 17 % PVM (TVA) pardavėjo vardu. PDF sąskaita galioja tik pirkėjui sutikus, o sutikimas duodamas sutarties 4.2 punkte; Peppol e. sąskaitos tarp įmonių Liuksemburge dar nėra privalomos. Mėnesiniai dokumentai yra mokėjimo prašymai (demande de paiement), ne sąskaitos, ir juose nėra PVM; palūkanos nurodomos atskiroje eilutėje kaip PVM neapmokestinamas kreditas (PVM įstatymo 44 str. – nepatvirtinta; pasitarkite su buhalteriu). Delspinigiai skaičiuojami be priminimo nuo kitos dienos po termino pagal įstatyminę komercinių sandorių palūkanų normą (2004 m. balandžio 18 d. įstatymas) ir papildomai fiksuota 40 € kompensacija.',
    thresholdsText:
      'Pagal sutarties 9.1 punktą (sutarties sąlyga – Liuksemburgo įstatymas ribos nenustato) pardavėjas gali veikti tik tada, kai bent dvi įmokos (nebūtinai iš eilės) visiškai ar iš dalies nesumokėtos ir pradelsta suma siekia bent {tenth} (10 % visos kainos su PVM, jei sutartis ilgesnė nei treji metai – 5 %), arba nesumokėta paskutinė įmoka ar visas likutis. Šiame sandoryje: reikiamas pradelstų įmokų skaičius – {needed}. Po to pardavėjas turi išsiųsti rašytinį įspėjimą (mise en demeure) su ne trumpesniu kaip 15 dienų terminu.',
    thresholdTitle: 'Pasiekta sutarties vėlavimo riba: {plate}',
    threshold:
      'Pradelstos įmokos atitinka sutarties 9.1 punkto ribą. Ji suteikia teisę tik į kitą žingsnį: išsiųskite pirkėjui registruotu laišku arba el. paštu su gavimo patvirtinimu rašytinį įspėjimą (mise en demeure, Civilinio kodekso 1139 ir 1146 str.), suteikdami bent 15 dienų sumokėti ir pranešdami, kad po to nutrauksite sutartį arba pareikalausite viso likučio. Tik jei terminas praeina nesumokėjus, galite reikalauti likučio iš karto arba nutraukti sutartį rašytiniu pranešimu pagal aiškią nutraukimo sąlygą (clause résolutoire, Civilinio kodekso 1184 str.) ir reikalauti grąžinti automobilį. Automobilis grąžinamas tik savanoriškai arba teismo sprendimu per antstolį (huissier de justice). Nepaimkite automobilio patys ir neblokuokite jo nuotoliniu būdu.',
    checkBefore: [
      'Sutartį su nuosavybės teisės išlaikymo sąlyga (5.1 punktas) abi šalys raštu pasirašė prieš perdavimą – vėliau sutarta sąlyga neprivaloma pirkėjo bankroto masei (Code de commerce 567-1 str., 2000 m. kovo 31 d. įstatymas).',
    ],
    checkRegister:
      'Automobilis įregistruotas SNCA (Société nationale de circulation automobile) pirkėjo vardu kaip valdytojo (détenteur) su pirkėjo numeriais. Pardavėjas į registrą neįrašomas; nuosavybė grindžiama sutartimi. Iki visiško apmokėjimo pardavėjas saugo dokumentus, kurių nereikia registracijai ir važiavimui (pvz., atitikties sertifikatą – SNCA tvarka nepatvirtinta). Automobilyje yra patvirtinta Bendrijos licencijos kopija ir sutarties kopija.',
    checkInsurance:
      'Pirkėjas sudarė privalomąjį civilinės atsakomybės draudimą (assurance RC, 2003 m. balandžio 16 d. įstatymas) ir KASKO, kuriame pardavėjas nurodytas kaip savininkas ir naudos gavėjas; draudikas raštu patvirtino, kad išmokos mokamos pardavėjui ir kad jis informuos pardavėją apie nesumokėtas įmokas.',
    rateHint:
      '0 = be palūkanų. Atskirai kaip metinės palūkanos sutartos ir atskiroje eilutėje nurodomos palūkanos yra PVM neapmokestinamas kreditas (PVM įstatymo 44 str. – nepatvirtinta; pasitarkite su savo buhalteriu, expert-comptable). Į kainą įskaičiuotoms palūkanoms taikomas 17 % PVM.',
    legalNoticeExtra:
      'Šabloną parengė platforma, Liuksemburgo advokatas (avocat) jo nepatikrino. PVM grąžinant automobilį – pardavėjo buhalterio (expert-comptable) klausimas.',
    listingNote:
      'Liuksemburgas: RAHTIS neskaičiuoja PVM, kai automobilis grąžinamas – klauskite vietinio buhalterio (expert-comptable). Sutartį su nuosavybės teisės išlaikymo sąlyga būtina pasirašyti prieš perdavimą.',
    afterPaid:
      'Nuosavybės teisė perėjo pirkėjui automatiškai, kai paskutinis mokėjimas pasiekė pardavėjo sąskaitą; per 7 dienas pardavėjas tai patvirtina raštu ir perduoda saugotus dokumentus. SNCA registracija nesikeičia – pirkėjas jau yra valdytojas.',
    terminationHint:
      'Pažymėkite sandorį kaip pasibaigusį, kai nutraukėte sutartį ir automobilis grąžintas (savanoriškai arba per antstolį) arba kai susitarėte sandorį nutraukti. Dar 15 dienų po grąžinimo pirkėjas gali pasilikti automobilį arba jį išpirkti (9.7 punktas). Mokėjimo prašymai ir priminimai nebesiunčiami. Žymos atšaukti negalima.',
    reasonRepossessed: 'Pardavėjas susigrąžino automobilį nutraukus sutartį (revendication)',
    settlement:
      'RAHTIS neskaičiuoja atsiskaitymo ir PVM grąžinant automobilį. Pagal 9.5 punktą grąžinto automobilio vertė (sutarta arba eksperto nustatyta) įskaitoma į pardavėjo reikalavimą; perviršis sumokamas pirkėjui per 15 dienų. PVM: pardavėjas išrašo kreditinę sąskaitą, o abi šalys koreguoja mokestį ir atskaitą – prieš veikdami tvarką patvirtinkite su vietiniu buhalteriu (expert-comptable). Ginčus sprendžia teismas.',
  },
  pl: {
    intro:
      'Sprzedaj własny pojazd na raty zweryfikowanemu przewoźnikowi albo kup pojazd na raty. RAHTIS przygotowuje umowę sprzedaży z zastrzeżeniem prawa własności według prawa luksemburskiego (vente à tempérament avec réserve de propriété) w języku francuskim, harmonogram spłat oraz faktury i wezwania do zapłaty w imieniu sprzedawcy; kupujący płaci bezpośrednio na konto sprzedawcy. W Luksemburgu nie ma szczególnej ustawy o sprzedaży na raty między przedsiębiorcami: progi zwłoki są warunkami umowy.',
    introSeller:
      'Sprzedaj pojazd na raty zweryfikowanemu przewoźnikowi. Dodaj pojazd, sprawdzimy jego dane, a po zatwierdzeniu możesz opublikować ogłoszenie. RAHTIS przygotowuje umowę według prawa luksemburskiego (réserve de propriété), harmonogram i faktury w imieniu sprzedawcy. Faktura PDF jest ważna za zgodą kupującego (pkt 4.2 umowy). Progi zwłoki są warunkami umowy, nie ustawy.',
    notAllowed:
      'Sprzęt na raty może sprzedawać każda zarejestrowana w RAHTIS i zweryfikowana firma luksemburska; kupującym jest zawsze zweryfikowany luksemburski przewoźnik z licencją wspólnotową (licence communautaire). Transakcję zawiera główny użytkownik firmy.',
    contract: 'Umowa sprzedaży z zastrzeżeniem prawa własności (PDF, po francusku)',
    nextSteps:
      'Przed wydaniem: umowa z zastrzeżeniem prawa własności jest podpisana pisemnie przez obie strony przed wydaniem (inaczej zastrzeżenie nie jest skuteczne wobec masy upadłości, Kodeks handlowy – Code de commerce – art. 567-1), a godzina wydania jest wpisana do protokołu wydania (procès-verbal de livraison); pierwsza faktura jest opłacona (wpłata początkowa i 17% VAT od całej ceny); kupujący rejestruje pojazd w SNCA na siebie jako posiadacz (détenteur); obowiązkowe ubezpieczenie OC (RC) i autocasco kupującego, ze sprzedawcą jako właścicielem i uprawnionym, są w mocy; w pojeździe jest uwierzytelniony wypis licencji wspólnotowej (licence communautaire).',
    invoiceNote:
      'RAHTIS przygotowuje fakturę na całą cenę z 17% VAT (TVA) w imieniu sprzedawcy. Faktura PDF jest ważna tylko za zgodą kupującego, udzieloną w pkt 4.2 umowy; e-faktura Peppol między firmami nie jest jeszcze w Luksemburgu obowiązkowa. Dokumenty miesięczne to wezwania do zapłaty (demande de paiement), nie faktury, i nie zawierają VAT; odsetki są w osobnej pozycji jako kredyt zwolniony z VAT (ustawa o VAT, art. 44 – niepotwierdzone; sprawdź u księgowego). Odsetki za opóźnienie naliczane są bez wezwania od dnia po terminie według ustawowej stopy dla transakcji handlowych (ustawa z 18.04.2004) plus stała rekompensata 40 €.',
    thresholdsText:
      'Zgodnie z pkt 9.1 umowy (warunek umowny – prawo luksemburskie nie ustala progu) sprzedawca może działać dopiero, gdy co najmniej dwie raty (niekoniecznie kolejne) są w całości lub części niezapłacone, a zaległość wynosi co najmniej {tenth} (10% ceny całkowitej z VAT; 5% przy umowie dłuższej niż trzy lata), albo gdy niezapłacona jest ostatnia rata lub cała reszta. W tej transakcji: wymagana liczba zaległych rat – {needed}. Następnie sprzedawca musi wysłać pisemne wezwanie (mise en demeure) z terminem co najmniej 15 dni.',
    thresholdTitle: 'Próg zwłoki z umowy osiągnięty: {plate}',
    threshold:
      'Zaległe raty spełniają próg z pkt 9.1 umowy. Daje on prawo tylko do następnego kroku: wyślij kupującemu listem poleconym lub e-mailem z potwierdzeniem odbioru pisemne wezwanie (mise en demeure, Kodeks cywilny art. 1139 i 1146) z terminem co najmniej 15 dni na zapłatę i informacją, że potem rozwiążesz umowę albo zażądasz całej reszty. Dopiero gdy termin minie bez zapłaty, możesz zażądać reszty od razu albo rozwiązać umowę pisemnym oświadczeniem na podstawie wyraźnej klauzuli rozwiązującej (clause résolutoire, Kodeks cywilny art. 1184) i żądać zwrotu pojazdu. Pojazd wraca tylko dobrowolnie albo na podstawie orzeczenia sądu przez komornika (huissier de justice). Nie zabieraj pojazdu sam i nie blokuj go zdalnie.',
    checkBefore: [
      'Umowa z zastrzeżeniem prawa własności (pkt 5.1) została podpisana pisemnie przez obie strony przed wydaniem – zastrzeżenie uzgodnione później nie jest skuteczne wobec masy upadłości kupującego (Code de commerce art. 567-1, ustawa z 31.03.2000).',
    ],
    checkRegister:
      'Pojazd jest zarejestrowany w SNCA (Société nationale de circulation automobile) na kupującego jako posiadacza (détenteur) z tablicami kupującego. Sprzedawca nie jest wpisywany; własność wynika z umowy. Do pełnej zapłaty sprzedawca przechowuje dokumenty niepotrzebne do rejestracji i jazdy (np. świadectwo zgodności – procedura SNCA niepotwierdzona). W pojeździe są uwierzytelniony wypis licencji wspólnotowej i kopia umowy.',
    checkInsurance:
      'Kupujący zawarł obowiązkowe ubezpieczenie OC (assurance RC, ustawa z 16.04.2003) i autocasco ze sprzedawcą jako właścicielem i uprawnionym; ubezpieczyciel potwierdził pisemnie, że odszkodowania są wypłacane sprzedawcy i że poinformuje sprzedawcę o niezapłaconych składkach.',
    rateHint:
      '0 = bez odsetek. Odsetki uzgodnione osobno jako stopa roczna i fakturowane w osobnej pozycji to kredyt zwolniony z VAT (ustawa o VAT, art. 44 – niepotwierdzone; sprawdź u swojego księgowego, expert-comptable). Od odsetek wliczonych w cenę należy się 17% VAT.',
    legalNoticeExtra:
      'Wzór przygotowała platforma; luksemburski adwokat (avocat) go nie sprawdził. VAT przy odebraniu pojazdu to sprawa księgowego sprzedawcy (expert-comptable).',
    listingNote:
      'Luksemburg: RAHTIS nie oblicza VAT przy zwrocie pojazdu – zapytaj lokalnego księgowego (expert-comptable). Umowę z zastrzeżeniem prawa własności trzeba podpisać przed wydaniem.',
    afterPaid:
      'Własność przeszła na kupującego automatycznie, gdy ostatnia wpłata wpłynęła na konto sprzedawcy; w ciągu 7 dni sprzedawca potwierdza to pisemnie i wydaje przechowywane dokumenty. Rejestracja w SNCA się nie zmienia – kupujący już jest posiadaczem.',
    terminationHint:
      'Oznacz transakcję jako zakończoną, gdy rozwiązałeś umowę i pojazd został zwrócony (dobrowolnie lub przez komornika) albo gdy strony uzgodniły zakończenie transakcji. Przez 15 dni od zwrotu kupujący może jeszcze zatrzymać lub odkupić pojazd (pkt 9.7). Wezwania do zapłaty i przypomnienia ustają. Tego nie można cofnąć.',
    reasonRepossessed: 'Sprzedawca odebrał pojazd po rozwiązaniu umowy (revendication)',
    settlement:
      'RAHTIS nie oblicza rozliczenia ani VAT przy odebraniu pojazdu. Zgodnie z pkt 9.5 wartość zwróconego pojazdu (uzgodniona lub ustalona przez biegłego) zalicza się na należność sprzedawcy; nadwyżkę wypłaca się kupującemu w ciągu 15 dni. VAT: sprzedawca wystawia notę kredytową (fakturę korygującą), a obie strony korygują podatek i odliczenie – przed działaniem potwierdź procedurę u lokalnego księgowego (expert-comptable). Spory rozstrzyga sąd.',
  },
  de: {
    intro:
      'Verkaufen Sie Ihr eigenes Fahrzeug in Raten an einen geprüften Transportunternehmer oder kaufen Sie eines in Raten. RAHTIS erstellt einen Kaufvertrag mit Eigentumsvorbehalt nach luxemburgischem Recht (vente à tempérament avec réserve de propriété) in französischer Sprache, den Zahlungsplan sowie Rechnungen und Zahlungsaufforderungen im Namen des Verkäufers; der Käufer zahlt direkt auf das Konto des Verkäufers. Für Ratenkäufe zwischen Unternehmen gibt es in Luxemburg kein Sondergesetz: die Verzugsschwellen sind Vertragsbedingungen.',
    introSeller:
      'Verkaufen Sie ein Fahrzeug in Raten an einen geprüften Transportunternehmer. Fügen Sie das Fahrzeug hinzu; wir prüfen die Angaben, und nach der Freigabe können Sie ein Inserat veröffentlichen. RAHTIS erstellt einen Vertrag nach luxemburgischem Recht (réserve de propriété), den Zahlungsplan und die Rechnungen im Namen des Verkäufers. Eine PDF-Rechnung gilt mit Zustimmung des Käufers (Ziffer 4.2 des Vertrags). Die Verzugsschwellen sind Vertragsbedingungen, kein Gesetz.',
    notAllowed:
      'Jedes in RAHTIS registrierte und geprüfte luxemburgische Unternehmen kann Fahrzeuge in Raten verkaufen; Käufer ist immer ein geprüfter luxemburgischer Transportunternehmer mit Gemeinschaftslizenz (licence communautaire). Den Kauf schließt der Hauptnutzer des Unternehmens ab.',
    contract: 'Kaufvertrag mit Eigentumsvorbehalt (PDF, auf Französisch)',
    nextSteps:
      'Vor der Übergabe: der Vertrag mit Eigentumsvorbehalt ist vor der Übergabe von beiden schriftlich unterzeichnet (sonst wirkt der Vorbehalt nicht gegenüber der Insolvenzmasse, Handelsgesetzbuch – Code de commerce – Art. 567-1) und die Uhrzeit der Übergabe steht im Übergabeprotokoll (procès-verbal de livraison); die erste Rechnung ist bezahlt (Anzahlung und 17 % MwSt. auf den ganzen Preis); der Käufer lässt das Fahrzeug bei der SNCA auf sich als Halter (détenteur) zulassen; die Pflicht-Haftpflichtversicherung (RC) und eine Kaskoversicherung des Käufers mit dem Verkäufer als Eigentümer und Begünstigtem bestehen; eine beglaubigte Kopie der Gemeinschaftslizenz (licence communautaire) ist im Fahrzeug.',
    invoiceNote:
      'RAHTIS erstellt die Rechnung über den ganzen Preis mit 17 % MwSt. (TVA) im Namen des Verkäufers. Eine PDF-Rechnung gilt nur mit Zustimmung des Käufers, die in Ziffer 4.2 des Vertrags erteilt wird; Peppol-E-Rechnungen zwischen Unternehmen sind in Luxemburg noch nicht Pflicht. Die monatlichen Dokumente sind Zahlungsaufforderungen (demande de paiement), keine Rechnungen, und weisen keine MwSt. aus; Zinsen stehen in einer eigenen Zeile als steuerfreie Kreditgewährung (MwSt.-Gesetz Art. 44 – nicht bestätigt; mit dem Steuerberater klären). Verzugszinsen laufen ohne Mahnung ab dem Tag nach Fälligkeit zum gesetzlichen Zinssatz für Handelsgeschäfte (Gesetz vom 18.04.2004) zuzüglich einer Pauschale von 40 €.',
    thresholdsText:
      'Nach Ziffer 9.1 des Vertrags (eine Vertragsbedingung – das luxemburgische Recht setzt keine Schwelle) darf der Verkäufer erst handeln, wenn mindestens zwei Raten (nicht unbedingt aufeinanderfolgend) ganz oder teilweise unbezahlt sind und der Rückstand mindestens {tenth} beträgt (10 % des Gesamtpreises inkl. MwSt.; 5 % bei einer Laufzeit über drei Jahre) oder die letzte Rate bzw. der ganze Rest unbezahlt ist. In diesem Kauf: erforderliche Zahl rückständiger Raten – {needed}. Danach muss der Verkäufer eine schriftliche Mahnung (mise en demeure) mit einer Frist von mindestens 15 Tagen senden.',
    thresholdTitle: 'Verzugsschwelle des Vertrags erreicht: {plate}',
    threshold:
      'Die rückständigen Raten erreichen die Schwelle der Ziffer 9.1 des Vertrags. Sie erlaubt nur den nächsten Schritt: senden Sie dem Käufer per Einschreiben oder per E-Mail mit Empfangsbestätigung eine schriftliche Mahnung (mise en demeure, Code civil Art. 1139 und 1146) mit mindestens 15 Tagen Zahlungsfrist und dem Hinweis, dass Sie danach den Vertrag auflösen oder den ganzen Rest fällig stellen. Erst wenn die Frist ohne Zahlung abläuft, dürfen Sie den Rest sofort verlangen oder den Vertrag durch schriftliche Erklärung aufgrund der ausdrücklichen Auflösungsklausel (clause résolutoire, Code civil Art. 1184) auflösen und das Fahrzeug herausverlangen. Das Fahrzeug kommt nur freiwillig oder aufgrund einer Gerichtsentscheidung durch einen Gerichtsvollzieher (huissier de justice) zurück. Nehmen Sie das Fahrzeug nicht selbst und sperren Sie es nicht aus der Ferne.',
    checkBefore: [
      'Der Vertrag mit Eigentumsvorbehalt (Ziffer 5.1) wurde vor der Übergabe von beiden schriftlich unterzeichnet – ein später vereinbarter Vorbehalt wirkt nicht gegenüber der Insolvenzmasse des Käufers (Code de commerce Art. 567-1, Gesetz vom 31.03.2000).',
    ],
    checkRegister:
      'Das Fahrzeug ist bei der SNCA (Société nationale de circulation automobile) auf den Käufer als Halter (détenteur) mit dessen Kennzeichen zugelassen. Der Verkäufer wird nicht eingetragen; das Eigentum beruht auf dem Vertrag. Bis zur vollständigen Zahlung verwahrt der Verkäufer die Unterlagen, die für Zulassung und Fahrt nicht nötig sind (z. B. die Konformitätsbescheinigung – das Verfahren der SNCA ist nicht bestätigt). Im Fahrzeug liegen eine beglaubigte Kopie der Gemeinschaftslizenz und eine Kopie des Vertrags.',
    checkInsurance:
      'Der Käufer hat die Pflicht-Haftpflichtversicherung (assurance RC, Gesetz vom 16.04.2003) und eine Kaskoversicherung mit dem Verkäufer als Eigentümer und Begünstigtem abgeschlossen; der Versicherer hat schriftlich bestätigt, dass Entschädigungen an den Verkäufer gezahlt werden und dass er den Verkäufer über unbezahlte Prämien informiert.',
    rateHint:
      '0 = keine Zinsen. Gesondert als Jahreszins vereinbarte und in eigener Zeile berechnete Zinsen sind steuerfreie Kreditgewährung (MwSt.-Gesetz Art. 44 – nicht bestätigt; mit Ihrem Steuerberater, expert-comptable, klären). Im Preis enthaltene Zinsen unterliegen 17 % MwSt.',
    legalNoticeExtra:
      'Die Vorlage hat die Plattform erstellt; ein luxemburgischer Rechtsanwalt (avocat) hat sie nicht geprüft. Die MwSt. bei der Rücknahme ist Sache des Steuerberaters des Verkäufers (expert-comptable).',
    listingNote:
      'Luxemburg: RAHTIS berechnet die MwSt. bei der Rückgabe des Fahrzeugs nicht – fragen Sie einen örtlichen Steuerberater (expert-comptable). Der Vertrag mit Eigentumsvorbehalt muss vor der Übergabe unterzeichnet sein.',
    afterPaid:
      'Das Eigentum ist automatisch auf den Käufer übergegangen, als die letzte Zahlung auf dem Konto des Verkäufers einging; binnen 7 Tagen bestätigt der Verkäufer dies schriftlich und übergibt die verwahrten Unterlagen. Die Zulassung bei der SNCA ändert sich nicht – der Käufer ist bereits Halter.',
    terminationHint:
      'Tragen Sie dies ein, wenn Sie den Vertrag aufgelöst haben und das Fahrzeug zurückgegeben wurde (freiwillig oder durch den Gerichtsvollzieher) oder wenn Sie und der Käufer die Beendigung vereinbart haben. Noch 15 Tage nach der Rückgabe kann der Käufer das Fahrzeug behalten oder zurückkaufen (Ziffer 9.7). Zahlungsaufforderungen und Erinnerungen enden. Das kann nicht rückgängig gemacht werden.',
    reasonRepossessed: 'Der Verkäufer hat das Fahrzeug nach der Auflösung zurückgenommen (revendication)',
    settlement:
      'RAHTIS berechnet weder die Abrechnung noch die MwSt. bei der Rücknahme. Nach Ziffer 9.5 wird der Wert des zurückgegebenen Fahrzeugs (vereinbart oder durch einen Sachverständigen festgestellt) mit der Forderung des Verkäufers verrechnet; ein Überschuss wird dem Käufer binnen 15 Tagen gezahlt. MwSt.: der Verkäufer stellt eine Gutschrift (note de crédit) aus, und beide berichtigen Steuer und Vorsteuerabzug – lassen Sie das Vorgehen von einem örtlichen Steuerberater (expert-comptable) bestätigen, bevor Sie handeln. Streitigkeiten entscheiden die Gerichte.',
  },
  nl: {
    intro:
      'Verkoop uw eigen voertuig op afbetaling aan een gecontroleerde vervoerder of koop er een op afbetaling. RAHTIS stelt een koopovereenkomst met eigendomsvoorbehoud naar Luxemburgs recht op (vente à tempérament avec réserve de propriété) in het Frans, het afbetalingsplan en de facturen en betalingsverzoeken op naam van de verkoper; de koper betaalt rechtstreeks op de rekening van de verkoper. Luxemburg heeft geen bijzondere wet voor koop op afbetaling tussen ondernemingen: de drempels zijn contractvoorwaarden.',
    introSeller:
      'Verkoop een voertuig op afbetaling aan een gecontroleerde vervoerder. Voeg het voertuig toe; wij controleren de gegevens, en na goedkeuring kunt u een advertentie publiceren. RAHTIS stelt een overeenkomst naar Luxemburgs recht op (réserve de propriété), het afbetalingsplan en de facturen op naam van de verkoper. Een pdf-factuur is geldig met toestemming van de koper (punt 4.2 van de overeenkomst). De drempels zijn contractvoorwaarden, geen wet.',
    notAllowed:
      'Elke in RAHTIS geregistreerde en gecontroleerde Luxemburgse onderneming kan materieel op afbetaling verkopen; de koper is altijd een gecontroleerde Luxemburgse vervoerder met een communautaire vergunning (licence communautaire). De koop wordt gesloten door de hoofdgebruiker van de onderneming.',
    contract: 'Koopovereenkomst met eigendomsvoorbehoud (pdf, in het Frans)',
    nextSteps:
      'Vóór de levering: de overeenkomst met eigendomsvoorbehoud is vóór de levering door beide partijen schriftelijk ondertekend (anders is het voorbehoud niet tegenwerpelijk aan de faillissementsboedel, Wetboek van koophandel – Code de commerce – art. 567-1) en het tijdstip van levering staat in het leveringsprotocol (procès-verbal de livraison); de eerste factuur is betaald (voorschot en 17 % btw over de hele prijs); de koper laat het voertuig bij de SNCA op zijn naam inschrijven als houder (détenteur); de verplichte aansprakelijkheidsverzekering (RC) en een cascoverzekering van de koper met de verkoper als eigenaar en begunstigde lopen; een gewaarmerkt afschrift van de communautaire vergunning (licence communautaire) ligt in het voertuig.',
    invoiceNote:
      'RAHTIS stelt de factuur over de hele prijs met 17 % btw (TVA) op naam van de verkoper op. Een pdf-factuur is alleen geldig met toestemming van de koper, gegeven in punt 4.2 van de overeenkomst; Peppol-e-facturatie tussen ondernemingen is in Luxemburg nog niet verplicht. De maandelijkse documenten zijn betalingsverzoeken (demande de paiement), geen facturen, en vermelden geen btw; interest staat op een eigen regel als vrijgestelde kredietverlening (btw-wet art. 44 – niet bevestigd; vraag het uw boekhouder). Verwijlinterest loopt zonder aanmaning vanaf de dag na de vervaldag tegen de wettelijke rentevoet voor handelstransacties (wet van 18.04.2004), plus een vaste vergoeding van 40 €.',
    thresholdsText:
      'Volgens punt 9.1 van de overeenkomst (een contractvoorwaarde – het Luxemburgse recht stelt geen drempel) mag de verkoper pas optreden als minstens twee termijnen (niet noodzakelijk opeenvolgend) geheel of gedeeltelijk onbetaald zijn en de achterstal minstens {tenth} bedraagt (10 % van de totale prijs incl. btw; 5 % bij een looptijd van meer dan drie jaar), of als de laatste termijn of het volledige saldo onbetaald is. In deze koop: vereist aantal achterstallige termijnen – {needed}. Daarna moet de verkoper een schriftelijke ingebrekestelling (mise en demeure) sturen met een termijn van minstens 15 dagen.',
    thresholdTitle: 'Drempel van de overeenkomst bereikt: {plate}',
    threshold:
      'De achterstallige termijnen bereiken de drempel van punt 9.1 van de overeenkomst. Die geeft alleen recht op de volgende stap: stuur de koper per aangetekende brief of per e-mail met ontvangstbevestiging een schriftelijke ingebrekestelling (mise en demeure, Burgerlijk Wetboek art. 1139 en 1146) met minstens 15 dagen om te betalen en de mededeling dat u daarna de overeenkomst ontbindt of het volledige saldo opeist. Pas als de termijn onbetaald verstrijkt, mag u het saldo meteen opeisen of de overeenkomst bij schriftelijke kennisgeving ontbinden op grond van het uitdrukkelijk ontbindend beding (clause résolutoire, Burgerlijk Wetboek art. 1184) en het voertuig terugvorderen. Het voertuig komt alleen vrijwillig terug of op grond van een rechterlijke beslissing via een gerechtsdeurwaarder (huissier de justice). Neem het voertuig niet zelf en blokkeer het niet op afstand.',
    checkBefore: [
      'De overeenkomst met eigendomsvoorbehoud (punt 5.1) is vóór de levering door beide partijen schriftelijk ondertekend – een later overeengekomen voorbehoud is niet tegenwerpelijk aan de faillissementsboedel van de koper (Code de commerce art. 567-1, wet van 31.03.2000).',
    ],
    checkRegister:
      'Het voertuig is bij de SNCA (Société nationale de circulation automobile) ingeschreven op naam van de koper als houder (détenteur) met de nummerplaten van de koper. De verkoper wordt niet ingeschreven; de eigendom berust op de overeenkomst. Tot de volledige betaling bewaart de verkoper de documenten die niet nodig zijn voor inschrijving en gebruik (bv. het gelijkvormigheidsattest – de werkwijze van de SNCA is niet bevestigd). In het voertuig liggen een gewaarmerkt afschrift van de communautaire vergunning en een kopie van de overeenkomst.',
    checkInsurance:
      'De koper heeft de verplichte aansprakelijkheidsverzekering (assurance RC, wet van 16.04.2003) en een cascoverzekering met de verkoper als eigenaar en begunstigde gesloten; de verzekeraar heeft schriftelijk bevestigd dat vergoedingen aan de verkoper worden betaald en dat hij de verkoper inlicht over onbetaalde premies.',
    rateHint:
      '0 = geen interest. Afzonderlijk als jaarrente overeengekomen en op een eigen regel gefactureerde interest is vrijgestelde kredietverlening (btw-wet art. 44 – niet bevestigd; vraag het uw boekhouder, expert-comptable). Interest die in de prijs is begrepen, is onderworpen aan 17 % btw.',
    legalNoticeExtra:
      'Het model is opgesteld door het platform en niet nagekeken door een Luxemburgse advocaat (avocat). De btw bij terugname is een zaak voor de boekhouder van de verkoper (expert-comptable).',
    listingNote:
      'Luxemburg: RAHTIS berekent de btw bij teruggave van het voertuig niet – vraag een lokale boekhouder (expert-comptable). De overeenkomst met eigendomsvoorbehoud moet vóór de levering worden ondertekend.',
    afterPaid:
      'De eigendom is automatisch op de koper overgegaan toen de laatste betaling op de rekening van de verkoper binnenkwam; binnen 7 dagen bevestigt de verkoper dit schriftelijk en geeft hij de bewaarde documenten af. De inschrijving bij de SNCA verandert niet – de koper is al houder.',
    terminationHint:
      'Registreer dit nadat u de overeenkomst hebt ontbonden en het voertuig is teruggegeven (vrijwillig of via de gerechtsdeurwaarder), of wanneer u en de koper hebben afgesproken de koop te beëindigen. Gedurende 15 dagen na de teruggave kan de koper het voertuig nog behouden of terugkopen (punt 9.7). Betalingsverzoeken en herinneringen stoppen. Dit kan niet ongedaan worden gemaakt.',
    reasonRepossessed: 'De verkoper heeft het voertuig na de ontbinding teruggenomen (revendication)',
    settlement:
      'RAHTIS berekent de afrekening en de btw bij terugname niet. Volgens punt 9.5 wordt de waarde van het teruggegeven voertuig (overeengekomen of door een deskundige vastgesteld) verrekend met de vordering van de verkoper; een overschot wordt binnen 15 dagen aan de koper betaald. Btw: de verkoper reikt een creditnota uit en beide partijen herzien btw en aftrek – laat de werkwijze bevestigen door een lokale boekhouder (expert-comptable) voordat u handelt. Geschillen worden door de rechter beslecht.',
  },
  fr: {
    intro:
      'Vendez votre propre véhicule à tempérament à un transporteur vérifié, ou achetez-en un à tempérament. RAHTIS établit un contrat de vente à tempérament avec réserve de propriété de droit luxembourgeois en français, le plan de paiement ainsi que les factures et demandes de paiement au nom du vendeur ; l’acheteur paie directement sur le compte du vendeur. Le Luxembourg n’a pas de loi spéciale pour la vente à tempérament entre entreprises : les seuils de défaut sont des clauses du contrat.',
    introSeller:
      'Vendez un véhicule à tempérament à un transporteur vérifié. Ajoutez le véhicule ; nous vérifions ses données et, après validation, vous pouvez publier une annonce. RAHTIS établit un contrat de droit luxembourgeois (réserve de propriété), le plan de paiement et les factures au nom du vendeur. Une facture PDF est valable avec l’accord de l’acheteur (point 4.2 du contrat). Les seuils de défaut sont des clauses du contrat, pas la loi.',
    notAllowed:
      'Toute entreprise luxembourgeoise inscrite et vérifiée dans RAHTIS peut vendre du matériel à tempérament ; l’acheteur est toujours un transporteur luxembourgeois vérifié titulaire d’une licence communautaire. La vente est conclue par l’utilisateur principal de l’entreprise.',
    contract: 'Contrat de vente à tempérament avec réserve de propriété (PDF, en français)',
    nextSteps:
      'Avant la livraison : le contrat avec la clause de réserve de propriété est signé par écrit par les deux parties avant la livraison (à défaut, la clause n’est pas opposable à la masse de la faillite, article 567-1 du Code de commerce) et l’heure de la livraison figure au procès-verbal de livraison ; la première facture est payée (acompte et TVA de 17 % sur la totalité du prix) ; l’acheteur fait immatriculer le véhicule à la SNCA à son nom en qualité de détenteur ; l’assurance RC obligatoire et une assurance casco de l’acheteur désignant le vendeur comme propriétaire et bénéficiaire sont en vigueur ; une copie certifiée conforme de la licence communautaire se trouve à bord du véhicule.',
    invoiceNote:
      'RAHTIS établit la facture sur la totalité du prix avec une TVA de 17 % au nom du vendeur. Une facture PDF n’est valable qu’avec l’accord de l’acheteur, donné au point 4.2 du contrat ; la facturation électronique Peppol entre entreprises n’est pas encore obligatoire au Luxembourg. Les documents mensuels sont des demandes de paiement, et non des factures, et ne mentionnent pas de TVA ; les intérêts figurent sur une ligne distincte en tant qu’octroi de crédit exonéré (loi TVA, art. 44 – non confirmé ; vérifiez auprès de votre expert-comptable). Les intérêts de retard courent sans mise en demeure dès le lendemain de l’échéance au taux légal applicable aux transactions commerciales (loi du 18 avril 2004), plus une indemnité forfaitaire de 40 €.',
    thresholdsText:
      'Selon le point 9.1 du contrat (une clause contractuelle – la loi luxembourgeoise ne fixe pas de seuil), le vendeur ne peut agir que si au moins deux échéances (consécutives ou non) sont impayées en tout ou en partie et que l’arriéré atteint au moins {tenth} (10 % du prix total TVA comprise ; 5 % si la durée dépasse trois ans), ou si la dernière échéance ou la totalité du solde est impayée. Dans cette vente : nombre d’échéances en retard requis – {needed}. Le vendeur doit ensuite envoyer une mise en demeure écrite accordant un délai d’au moins 15 jours.',
    thresholdTitle: 'Seuil de défaut du contrat atteint : {plate}',
    threshold:
      'Les échéances en retard atteignent le seuil du point 9.1 du contrat. Ce seuil ne permet que l’étape suivante : envoyez à l’acheteur, par lettre recommandée ou par e-mail avec accusé de réception, une mise en demeure écrite (articles 1139 et 1146 du Code civil) lui accordant au moins 15 jours pour payer et indiquant qu’ensuite vous résoudrez le contrat ou exigerez la totalité du solde. Ce n’est que si le délai expire sans paiement que vous pouvez exiger le solde immédiatement ou résoudre le contrat par notification écrite en vertu de la clause résolutoire expresse (article 1184 du Code civil) et revendiquer le véhicule. Le véhicule ne revient que volontairement ou sur décision de justice exécutée par un huissier de justice. Ne reprenez pas le véhicule vous-même et ne le bloquez pas à distance.',
    checkBefore: [
      'Le contrat avec la clause de réserve de propriété (point 5.1) a été signé par écrit par les deux parties avant la livraison – une clause convenue plus tard n’est pas opposable à la masse de la faillite de l’acheteur (article 567-1 du Code de commerce, loi du 31 mars 2000).',
    ],
    checkRegister:
      'Le véhicule est immatriculé à la SNCA (Société nationale de circulation automobile) au nom de l’acheteur en qualité de détenteur, avec les plaques de l’acheteur. Le vendeur n’est pas inscrit ; la propriété repose sur le contrat. Jusqu’au paiement intégral, le vendeur conserve les documents qui ne sont pas nécessaires à l’immatriculation et à la circulation (p. ex. le certificat de conformité – la procédure de la SNCA n’est pas confirmée). Une copie certifiée conforme de la licence communautaire et une copie du contrat se trouvent à bord.',
    checkInsurance:
      'L’acheteur a souscrit l’assurance RC obligatoire (loi du 16 avril 2003) et une assurance casco désignant le vendeur comme propriétaire et bénéficiaire ; l’assureur a confirmé par écrit que les indemnités sont versées au vendeur et qu’il informe le vendeur des primes impayées.',
    rateHint:
      '0 = pas d’intérêts. Les intérêts convenus séparément comme taux annuel et facturés sur une ligne distincte constituent un octroi de crédit exonéré (loi TVA, art. 44 – non confirmé ; vérifiez auprès de votre expert-comptable). Des intérêts inclus dans le prix sont soumis à la TVA de 17 %.',
    legalNoticeExtra:
      'Le modèle a été rédigé par la plateforme et n’a pas été relu par un avocat luxembourgeois. La TVA en cas de reprise relève de l’expert-comptable du vendeur.',
    listingNote:
      'Luxembourg : RAHTIS ne calcule pas la TVA lors de la restitution du véhicule – demandez à un expert-comptable local. Le contrat avec réserve de propriété doit être signé avant la livraison.',
    afterPaid:
      'La propriété a été transférée automatiquement à l’acheteur à la réception du dernier paiement sur le compte du vendeur ; dans les 7 jours, le vendeur le confirme par écrit et remet les documents qu’il conservait. L’immatriculation à la SNCA ne change pas – l’acheteur est déjà détenteur.',
    terminationHint:
      'Enregistrez-le après avoir résolu le contrat et une fois le véhicule restitué (volontairement ou par huissier de justice), ou lorsque vous êtes convenus avec l’acheteur de mettre fin à la vente. Pendant 15 jours après la restitution, l’acheteur peut encore conserver ou racheter le véhicule (point 9.7). Les demandes de paiement et les rappels s’arrêtent. Cette action est irréversible.',
    reasonRepossessed: 'Le vendeur a repris le véhicule après la résolution (revendication)',
    settlement:
      'RAHTIS ne calcule ni le décompte ni la TVA en cas de reprise. Selon le point 9.5, la valeur du véhicule restitué (convenue ou fixée par un expert) est imputée sur la créance du vendeur ; l’excédent est versé à l’acheteur dans les 15 jours. TVA : le vendeur émet une note de crédit et les deux parties régularisent la TVA et la déduction – faites confirmer la procédure par un expert-comptable local avant d’agir. Les litiges sont tranchés par les tribunaux.',
  },
  ru: {
    intro:
      'Продайте свою машину в рассрочку проверенному перевозчику или купите машину в рассрочку. RAHTIS готовит договор купли-продажи с оговоркой о сохранении права собственности по праву Люксембурга (vente à tempérament avec réserve de propriété) на французском языке, график платежей, а также счета и платёжные требования от имени продавца; покупатель платит прямо на счёт продавца. Специального закона о рассрочке между компаниями в Люксембурге нет: пороги просрочки — условия договора.',
    introSeller:
      'Продайте машину в рассрочку проверенному перевозчику. Добавьте машину, мы проверим её данные, и после одобрения вы сможете опубликовать объявление. RAHTIS готовит договор по праву Люксембурга (réserve de propriété), график и счета от имени продавца. Счёт в PDF действителен с согласия покупателя (п. 4.2 договора). Пороги просрочки — условия договора, а не закон.',
    notAllowed:
      'Продавать технику в рассрочку может любая зарегистрированная в RAHTIS и проверенная люксембургская компания; покупатель — всегда проверенный люксембургский перевозчик с лицензией Сообщества (licence communautaire). Сделку оформляет главный пользователь компании.',
    contract: 'Договор купли-продажи с сохранением права собственности (PDF, на французском)',
    nextSteps:
      'До передачи: договор с оговоркой о сохранении права собственности подписан обеими сторонами письменно до передачи (иначе оговорка не действует против конкурсной массы, Торговый кодекс — Code de commerce — ст. 567-1), а время передачи записано в акте передачи (procès-verbal de livraison); первый счёт оплачен (первый взнос и НДС 17 % со всей цены); покупатель регистрирует машину в SNCA на себя как держатель (détenteur); действуют обязательное страхование ответственности покупателя (RC) и каско, где продавец указан собственником и выгодоприобретателем; в машине — заверенная копия лицензии Сообщества (licence communautaire).',
    invoiceNote:
      'RAHTIS готовит счёт на всю цену с НДС 17 % (TVA) от имени продавца. Счёт в PDF действителен только с согласия покупателя, которое дано в п. 4.2 договора; Peppol между компаниями в Люксембурге пока не обязателен. Ежемесячные документы — платёжные требования (demande de paiement), а не счета, НДС в них нет; проценты — отдельной строкой как кредит без НДС (закон о НДС, ст. 44 — не подтверждено; уточните у бухгалтера). Проценты за просрочку начисляются без напоминания со дня после срока по законной ставке для коммерческих сделок (закон от 18.04.2004) плюс фиксированные 40 €.',
    thresholdsText:
      'По п. 9.1 договора (условие договора — закон Люксембурга порога не задаёт) продавец может действовать, только когда не уплачены полностью или частично минимум два взноса (не обязательно подряд) и просрочка составляет не меньше {tenth} (10 % общей цены с НДС; 5 % при сроке больше трёх лет), либо не уплачен последний взнос или весь остаток. В этой сделке: нужно просроченных взносов — {needed}. Затем продавец должен направить письменное требование (mise en demeure) со сроком не меньше 15 дней.',
    thresholdTitle: 'Порог просрочки по договору достигнут: {plate}',
    threshold:
      'Просроченные взносы достигли порога п. 9.1 договора. Он даёт право только на следующий шаг: направьте покупателю заказным письмом или по e-mail с подтверждением получения письменное требование (mise en demeure, Гражданский кодекс ст. 1139 и 1146) со сроком оплаты не меньше 15 дней и предупреждением, что после этого вы расторгнете договор или потребуете весь остаток. Только если срок истечёт без оплаты, можно потребовать остаток сразу или расторгнуть договор письменным уведомлением по прямо оговорённому условию о расторжении (clause résolutoire, Гражданский кодекс ст. 1184) и истребовать машину. Машина возвращается только добровольно или по решению суда через судебного исполнителя (huissier de justice). Не забирайте машину сами и не блокируйте её удалённо.',
    checkBefore: [
      'Договор с оговоркой о сохранении права собственности (п. 5.1) подписан обеими сторонами письменно до передачи — оговорка, согласованная позже, не действует против конкурсной массы покупателя (Code de commerce ст. 567-1, закон от 31.03.2000).',
    ],
    checkRegister:
      'Машина зарегистрирована в SNCA (Société nationale de circulation automobile) на покупателя как держателя (détenteur) с номерами покупателя. Продавец в реестр не вносится; собственность основана на договоре. До полной оплаты продавец хранит документы, не нужные для регистрации и езды (например, сертификат соответствия — порядок SNCA не подтверждён). В машине — заверенная копия лицензии Сообщества и копия договора.',
    checkInsurance:
      'Покупатель оформил обязательное страхование ответственности (assurance RC, закон от 16.04.2003) и каско, где продавец указан собственником и выгодоприобретателем; страховщик письменно подтвердил, что возмещение выплачивается продавцу и что он сообщит продавцу о неуплате взносов.',
    rateHint:
      '0 = без процентов. Проценты, согласованные отдельно как годовая ставка и выставляемые отдельной строкой, — кредит без НДС (закон о НДС, ст. 44 — не подтверждено; уточните у своего бухгалтера, expert-comptable). С процентов, включённых в цену, — НДС 17 %.',
    legalNoticeExtra:
      'Шаблон подготовлен платформой и люксембургским адвокатом (avocat) не проверен. НДС при возврате машины — вопрос бухгалтера продавца (expert-comptable).',
    listingNote:
      'Люксембург: RAHTIS не считает НДС при возврате машины — спросите местного бухгалтера (expert-comptable). Договор с оговоркой о собственности нужно подписать до передачи.',
    afterPaid:
      'Право собственности перешло к покупателю автоматически, когда последний платёж поступил на счёт продавца; в течение 7 дней продавец подтверждает это письменно и передаёт хранившиеся у него документы. Регистрация в SNCA не меняется — покупатель уже держатель.',
    terminationHint:
      'Отметьте это, когда вы расторгли договор и машина возвращена (добровольно или через судебного исполнителя) или когда вы с покупателем договорились прекратить сделку. Ещё 15 дней после возврата покупатель может оставить машину себе или выкупить её (п. 9.7). Платёжные требования и напоминания прекращаются. Отменить отметку нельзя.',
    reasonRepossessed: 'Продавец вернул машину после расторжения договора (revendication)',
    settlement:
      'RAHTIS не рассчитывает взаиморасчёт и НДС при возврате. По п. 9.5 стоимость возвращённой машины (согласованная или определённая экспертом) засчитывается в требование продавца; излишек выплачивается покупателю в течение 15 дней. НДС: продавец выставляет кредит-ноту, обе стороны корректируют налог и вычет — подтвердите порядок у местного бухгалтера (expert-comptable), прежде чем действовать. Споры решает суд.',
  },
  ro: {
    intro:
      'Vindeți propriul vehicul în rate unui transportator verificat sau cumpărați unul în rate. RAHTIS întocmește un contract de vânzare cu rezerva dreptului de proprietate după dreptul luxemburghez (vente à tempérament avec réserve de propriété) în limba franceză, graficul de plăți, precum și facturile și cererile de plată în numele vânzătorului; cumpărătorul plătește direct în contul vânzătorului. Luxemburgul nu are o lege specială pentru vânzarea în rate între firme: pragurile de întârziere sunt clauze contractuale.',
    introSeller:
      'Vindeți un vehicul în rate unui transportator verificat. Adăugați vehiculul; verificăm datele, iar după aprobare puteți publica anunțul. RAHTIS întocmește un contract după dreptul luxemburghez (réserve de propriété), graficul și facturile în numele vânzătorului. Factura PDF este valabilă cu acordul cumpărătorului (pct. 4.2 din contract). Pragurile de întârziere sunt clauze contractuale, nu lege.',
    notAllowed:
      'Orice firmă luxemburgheză înregistrată și verificată în RAHTIS poate vinde echipamente în rate; cumpărătorul este întotdeauna un transportator luxemburghez verificat, titular al unei licențe comunitare (licence communautaire). Vânzarea o încheie utilizatorul principal al firmei.',
    contract: 'Contract de vânzare cu rezerva dreptului de proprietate (PDF, în franceză)',
    nextSteps:
      'Înainte de predare: contractul cu clauza de rezervă a proprietății este semnat în scris de ambele părți înainte de predare (altfel clauza nu este opozabilă masei falimentului, Codul comercial – Code de commerce – art. 567-1), iar ora predării este trecută în procesul-verbal de predare (procès-verbal de livraison); prima factură este plătită (avansul și TVA de 17 % pe întregul preț); cumpărătorul înmatriculează vehiculul la SNCA pe numele său ca deținător (détenteur); asigurarea obligatorie de răspundere civilă (RC) și asigurarea casco a cumpărătorului, cu vânzătorul ca proprietar și beneficiar, sunt în vigoare; o copie certificată a licenței comunitare (licence communautaire) se află în vehicul.',
    invoiceNote:
      'RAHTIS întocmește factura pentru întregul preț cu TVA de 17 % (TVA) în numele vânzătorului. Factura PDF este valabilă numai cu acordul cumpărătorului, dat la pct. 4.2 din contract; facturarea electronică Peppol între firme nu este încă obligatorie în Luxemburg. Documentele lunare sunt cereri de plată (demande de paiement), nu facturi, și nu conțin TVA; dobânda apare pe un rând separat ca credit scutit de TVA (legea TVA, art. 44 – neconfirmat; verificați cu contabilul). Dobânda penalizatoare curge fără somație din ziua următoare scadenței, la rata legală pentru tranzacții comerciale (legea din 18.04.2004), plus o indemnizație fixă de 40 €.',
    thresholdsText:
      'Potrivit pct. 9.1 din contract (o clauză contractuală – legea luxemburgheză nu fixează un prag), vânzătorul poate acționa doar când cel puțin două rate (nu neapărat consecutive) sunt neplătite integral sau parțial și restanța atinge cel puțin {tenth} (10 % din prețul total cu TVA; 5 % dacă durata depășește trei ani), ori când ultima rată sau întregul rest este neplătit. În această vânzare: număr necesar de rate restante – {needed}. Apoi vânzătorul trebuie să trimită o punere în întârziere scrisă (mise en demeure) cu un termen de cel puțin 15 zile.',
    thresholdTitle: 'Pragul de întârziere din contract a fost atins: {plate}',
    threshold:
      'Ratele restante ating pragul de la pct. 9.1 din contract. El permite doar pasul următor: trimiteți cumpărătorului, prin scrisoare recomandată sau e-mail cu confirmare de primire, o punere în întârziere scrisă (mise en demeure, Codul civil art. 1139 și 1146), cu cel puțin 15 zile pentru plată și precizarea că apoi veți rezolvi contractul sau veți cere întregul rest. Doar dacă termenul expiră fără plată puteți cere restul imediat sau rezolvi contractul prin notificare scrisă în temeiul pactului comisoriu expres (clause résolutoire, Codul civil art. 1184) și revendica vehiculul. Vehiculul revine doar de bunăvoie sau prin hotărâre judecătorească executată de un executor judecătoresc (huissier de justice). Nu luați vehiculul singuri și nu îl blocați de la distanță.',
    checkBefore: [
      'Contractul cu clauza de rezervă a proprietății (pct. 5.1) a fost semnat în scris de ambele părți înainte de predare – o clauză convenită ulterior nu este opozabilă masei falimentului cumpărătorului (Code de commerce art. 567-1, legea din 31.03.2000).',
    ],
    checkRegister:
      'Vehiculul este înmatriculat la SNCA (Société nationale de circulation automobile) pe numele cumpărătorului ca deținător (détenteur), cu numerele cumpărătorului. Vânzătorul nu este înscris; proprietatea se întemeiază pe contract. Până la plata integrală, vânzătorul păstrează documentele care nu sunt necesare înmatriculării și circulației (de ex. certificatul de conformitate – procedura SNCA neconfirmată). În vehicul se află o copie certificată a licenței comunitare și o copie a contractului.',
    checkInsurance:
      'Cumpărătorul a încheiat asigurarea obligatorie de răspundere civilă (assurance RC, legea din 16.04.2003) și o asigurare casco cu vânzătorul ca proprietar și beneficiar; asigurătorul a confirmat în scris că despăgubirile se plătesc vânzătorului și că îl va informa pe vânzător despre primele neplătite.',
    rateHint:
      '0 = fără dobândă. Dobânda convenită separat ca rată anuală și facturată pe un rând separat este credit scutit de TVA (legea TVA, art. 44 – neconfirmat; verificați cu contabilul dvs., expert-comptable). Dobânda inclusă în preț este supusă TVA de 17 %.',
    legalNoticeExtra:
      'Modelul a fost întocmit de platformă și nu a fost verificat de un avocat luxemburghez (avocat). TVA la reluarea vehiculului este o chestiune pentru contabilul vânzătorului (expert-comptable).',
    listingNote:
      'Luxemburg: RAHTIS nu calculează TVA la restituirea vehiculului – întrebați un contabil local (expert-comptable). Contractul cu rezerva proprietății trebuie semnat înainte de predare.',
    afterPaid:
      'Proprietatea a trecut automat la cumpărător când ultima plată a intrat în contul vânzătorului; în 7 zile vânzătorul confirmă în scris și predă documentele pe care le-a păstrat. Înmatricularea la SNCA nu se schimbă – cumpărătorul este deja deținător.',
    terminationHint:
      'Marcați vânzarea ca încheiată după ce ați rezolvit contractul și vehiculul a fost restituit (de bunăvoie sau prin executor judecătoresc) ori când ați convenit cu cumpărătorul încetarea vânzării. Timp de 15 zile de la restituire, cumpărătorul mai poate păstra sau răscumpăra vehiculul (pct. 9.7). Cererile de plată și mementourile încetează. Acțiunea nu poate fi anulată.',
    reasonRepossessed: 'Vânzătorul a reluat vehiculul după rezoluțiune (revendication)',
    settlement:
      'RAHTIS nu calculează decontul și nici TVA la reluarea vehiculului. Potrivit pct. 9.5, valoarea vehiculului restituit (convenită sau stabilită de un expert) se impută asupra creanței vânzătorului; surplusul se plătește cumpărătorului în 15 zile. TVA: vânzătorul emite o notă de credit, iar ambele părți regularizează taxa și deducerea – confirmați procedura cu un contabil local (expert-comptable) înainte de a acționa. Litigiile sunt soluționate de instanțe.',
  },
  cs: {
    intro:
      'Prodejte vlastní vozidlo na splátky ověřenému dopravci, nebo si vozidlo na splátky kupte. RAHTIS připraví kupní smlouvu s výhradou vlastnického práva podle lucemburského práva (vente à tempérament avec réserve de propriété) ve francouzštině, splátkový kalendář a faktury a platební výzvy jménem prodávajícího; kupující platí přímo na účet prodávajícího. Lucembursko nemá zvláštní zákon o prodeji na splátky mezi podnikateli: výchozí limity jsou smluvní ujednání.',
    introSeller:
      'Prodejte vozidlo na splátky ověřenému dopravci. Přidejte vozidlo, které chcete prodat; zkontrolujeme jeho údaje a po schválení můžete zveřejnit inzerát. RAHTIS připraví smlouvu podle lucemburského práva (réserve de propriété), splátkový kalendář a faktury jménem prodávajícího. Faktura v PDF je platná se souhlasem kupujícího (čl. 4.2 smlouvy). Výchozí limity jsou smluvní ujednání, nikoli zákon.',
    notAllowed:
      'Vozidla na splátky může prodávat každá ověřená lucemburská firma registrovaná v RAHTIS; kupujícím je vždy ověřený lucemburský dopravce s licencí Společenství (licence communautaire). Prodej provádí hlavní uživatel firmy.',
    contract: 'Kupní smlouva s výhradou vlastnického práva (PDF, ve francouzštině)',
    nextSteps:
      'Před předáním: smlouvu s ujednáním o výhradě vlastnického práva podepíší obě strany písemně před předáním (jinak ujednání nezavazuje konkursní podstatu, obchodní zákoník – Code de commerce – čl. 567-1) a okamžik předání se zaznamená v předávacím protokolu (procès-verbal de livraison); první faktura je zaplacena (akontace a 17% DPH z celé kupní ceny); kupující zaregistruje vozidlo u SNCA na své jméno jako provozovatel (détenteur); povinné ručení kupujícího (RC) a havarijní pojištění s prodávajícím jako vlastníkem a oprávněnou osobou jsou platné; ve vozidle je uložena ověřená kopie licence Společenství (licence communautaire).',
    invoiceNote:
      'RAHTIS připraví fakturu na celou kupní cenu se 17% DPH (TVA) jménem prodávajícího. Faktura v PDF je platná pouze se souhlasem kupujícího, uděleným v čl. 4.2 smlouvy; elektronická fakturace přes Peppol mezi podnikateli zatím v Lucembursku povinná není. Měsíční doklady jsou platební výzvy (demande de paiement), nikoli faktury, a DPH neuvádějí; úrok je na samostatném řádku jako úvěr osvobozený od daně (zákon o DPH, čl. 44 – nepotvrzeno; ověřte u účetního). Úrok z prodlení běží bez upomínky ode dne následujícího po splatnosti v zákonné sazbě pro obchodní transakce (zákon z 18. dubna 2004) a k tomu paušálních 40 €.',
    thresholdsText:
      'Podle čl. 9.1 smlouvy (smluvní ujednání – lucemburské právo žádný limit nestanoví) může prodávající jednat, jen pokud jsou zcela nebo zčásti nezaplaceny alespoň dvě splátky (nemusí jít po sobě) a dlužná částka dosahuje alespoň {tenth} (10 % celkové ceny včetně DPH; 5 %, je-li doba splácení delší než tři roky), nebo pokud je nezaplacena poslední splátka či celý zbytek. V tomto obchodě je potřeba splátek v prodlení: {needed}. Prodávající pak musí zaslat písemnou výzvu (mise en demeure) se lhůtou k zaplacení alespoň 15 dnů.',
    thresholdTitle: 'Dosažen smluvní limit prodlení: {plate}',
    threshold:
      'Splátky v prodlení dosahují limitu podle čl. 9.1 smlouvy. Ten umožňuje pouze další krok: zaslat kupujícímu doporučeným dopisem nebo e-mailem s potvrzením o přijetí písemnou výzvu (mise en demeure, občanský zákoník čl. 1139 a 1146) se lhůtou k zaplacení alespoň 15 dnů a s upozorněním, že poté smlouvu ukončíte nebo budete požadovat celý zbytek. Teprve pokud lhůta marně uplyne, můžete požadovat zbytek, nebo smlouvu ukončit písemným oznámením podle výslovného rozvazovacího ujednání (clause résolutoire, občanský zákoník čl. 1184) a požadovat vrácení vozidla. Vozidlo se vrací jen dobrovolně, nebo na základě soudního rozhodnutí, které vykoná soudní exekutor (huissier de justice). Nepřebírejte vozidlo svépomocí a neblokujte ho na dálku.',
    checkBefore: [
      'Smlouvu s ujednáním o výhradě vlastnického práva (čl. 5.1) podepsaly obě strany písemně před předáním – ujednání sjednané později nezavazuje konkursní podstatu kupujícího (Code de commerce čl. 567-1, zákon z 31. března 2000).',
    ],
    checkRegister:
      'Vozidlo je registrováno u SNCA (Société nationale de circulation automobile) na jméno kupujícího jako provozovatele (détenteur) s registračními značkami kupujícího. Prodávající se nezapisuje; vlastnictví vyplývá ze smlouvy. Do úplného zaplacení si prodávající ponechá doklady, které nejsou potřeba k registraci a provozu (např. prohlášení o shodě – postup SNCA není potvrzen). Ve vozidle je uložena ověřená kopie licence Společenství a kopie smlouvy.',
    checkInsurance:
      'Kupující uzavřel povinné ručení (assurance RC, zákon z 16. dubna 2003) a havarijní pojištění s prodávajícím jako vlastníkem a oprávněnou osobou; pojistitel písemně potvrdil, že pojistné plnění vyplácí prodávajícímu a že ho bude informovat o nezaplaceném pojistném.',
    rateHint:
      '0 = bez úroku. Úrok sjednaný zvlášť jako roční sazba a fakturovaný na samostatném řádku je úvěr osvobozený od daně (zákon o DPH, čl. 44 – nepotvrzeno; ověřte u svého účetního, expert-comptable). Úrok zahrnutý do ceny podléhá 17% DPH.',
    legalNoticeExtra:
      'Vzor připravila platforma a lucemburský advokát (avocat) ho nekontroloval. DPH při odebrání vozidla je věcí účetního prodávajícího (expert-comptable).',
    listingNote:
      'Lucembursko: RAHTIS nepočítá DPH při vrácení vozidla – obraťte se na místního účetního (expert-comptable). Smlouvu s ujednáním o výhradě vlastnického práva je nutné podepsat před předáním.',
    afterPaid:
      'Vlastnické právo přešlo na kupujícího automaticky ve chvíli, kdy poslední platba dorazila na účet prodávajícího; do 7 dnů to prodávající písemně potvrdí a předá doklady, které si ponechal. Registrace u SNCA se nemění – kupující je již provozovatelem.',
    terminationHint:
      'Zaznamenejte ukončení poté, co jste smlouvu ukončili a vozidlo vám bylo vráceno (dobrovolně nebo prostřednictvím soudního exekutora), nebo pokud jste se s kupujícím dohodli na ukončení prodeje. Ještě 15 dnů po vrácení si kupující může vozidlo ponechat nebo ho vykoupit zpět (čl. 9.7). Platební výzvy a upomínky se zastaví. Tento krok nelze vrátit.',
    reasonRepossessed: 'Prodávající vzal vozidlo po ukončení smlouvy zpět (revendication)',
    settlement:
      'RAHTIS nepočítá vypořádání ani DPH při odebrání vozidla. Podle čl. 9.5 se hodnota vráceného vozidla (dohodnutá nebo stanovená znalcem) započte proti pohledávce prodávajícího; případný přebytek se kupujícímu vyplatí do 15 dnů. DPH: prodávající vystaví dobropis a obě strany opraví DPH a odpočet – postup si před dalším krokem nechte potvrdit místním účetním (expert-comptable). Spory rozhodují soudy.',
  },
  es: {
    intro:
      'Venda su propio vehículo a plazos a un transportista verificado o compre uno a plazos. RAHTIS prepara un contrato de compraventa con reserva de dominio conforme a la ley luxemburguesa (vente à tempérament avec réserve de propriété) en francés, el plan de pagos y las facturas y solicitudes de pago en nombre del vendedor; el comprador paga directamente en la cuenta del vendedor. Luxemburgo no tiene una ley especial para la venta a plazos entre empresas: los límites por defecto son condiciones contractuales.',
    introSeller:
      'Venda un vehículo a plazos a un transportista verificado. Añada el vehículo que desea vender; comprobamos sus datos y, una vez aprobado, puede publicar un anuncio. RAHTIS prepara un contrato conforme a la ley luxemburguesa (réserve de propriété), el plan de pagos y las facturas en nombre del vendedor. Una factura en PDF es válida con el consentimiento del comprador (cláusula 4.2 del contrato). Los límites por defecto son condiciones contractuales, no legales.',
    notAllowed:
      'Cualquier empresa luxemburguesa verificada y registrada en RAHTIS puede vender vehículos a plazos; el comprador es siempre un transportista luxemburgués verificado con licencia comunitaria (licence communautaire). La venta la realiza el usuario principal de la empresa.',
    contract: 'Contrato de compraventa con reserva de dominio (PDF, en francés)',
    nextSteps:
      'Antes de la entrega: el contrato con la cláusula de reserva de dominio está firmado por escrito por ambas partes antes de la entrega (de lo contrario la cláusula no vincula a la masa de la quiebra, Código de Comercio – Code de commerce – art. 567-1) y el momento de la entrega consta en el acta de entrega (procès-verbal de livraison); la primera factura está pagada (entrada y el 17 % de IVA de todo el precio); el comprador matricula el vehículo en la SNCA a su propio nombre como titular (détenteur); están vigentes el seguro obligatorio de responsabilidad civil del comprador (RC) y un seguro a todo riesgo (casco) que designa al vendedor como propietario y beneficiario; en el vehículo se lleva una copia compulsada de la licencia comunitaria (licence communautaire).',
    invoiceNote:
      'RAHTIS prepara la factura de todo el precio con un 17 % de IVA (TVA) en nombre del vendedor. Una factura en PDF solo es válida con el consentimiento del comprador, otorgado en la cláusula 4.2 del contrato; la facturación electrónica Peppol entre empresas aún no es obligatoria en Luxemburgo. Los documentos mensuales son solicitudes de pago (demande de paiement), no facturas, y no muestran IVA; los intereses figuran en una línea propia como crédito exento (ley del IVA, art. 44; no confirmado; consúltelo con un asesor contable). Los intereses de demora corren sin requerimiento desde el día siguiente al vencimiento al tipo legal de las operaciones comerciales (ley de 18 de abril de 2004) más una cantidad fija de 40 €.',
    thresholdsText:
      'Según la cláusula 9.1 del contrato (una condición contractual: la ley luxemburguesa no fija límite), el vendedor solo puede actuar cuando al menos dos plazos (no necesariamente consecutivos) están total o parcialmente impagados y los atrasos alcanzan al menos {tenth} (el 10 % del precio total con IVA; el 5 % si la duración supera tres años), o cuando está impagado el último plazo o la totalidad del importe pendiente. En esta operación, los plazos vencidos necesarios son: {needed}. El vendedor debe entonces enviar un requerimiento formal escrito (mise en demeure) con al menos 15 días para pagar.',
    thresholdTitle: 'Alcanzado el límite de impago del contrato: {plate}',
    threshold:
      'Los plazos vencidos alcanzan el límite de la cláusula 9.1 del contrato. Esto solo permite dar el paso siguiente: enviar al comprador, por correo certificado o por correo electrónico con acuse de recibo, un requerimiento formal escrito (mise en demeure, Código Civil, arts. 1139 y 1146) con al menos 15 días para pagar, indicando que después resolverá el contrato o exigirá la totalidad del importe pendiente. Solo si el plazo vence sin pago puede exigir el importe pendiente o resolver el contrato mediante notificación escrita en virtud de la cláusula resolutoria expresa (clause résolutoire, Código Civil, art. 1184) y reclamar el vehículo. El vehículo solo se devuelve voluntariamente o por orden judicial ejecutada por un agente judicial (huissier de justice). No recupere el vehículo por su cuenta ni lo bloquee a distancia.',
    checkBefore: [
      'El contrato con la cláusula de reserva de dominio (cláusula 5.1) se firmó por escrito por ambas partes antes de la entrega; una cláusula pactada después no vincula a la masa de la quiebra del comprador (Code de commerce, art. 567-1, ley de 31 de marzo de 2000).',
    ],
    checkRegister:
      'El vehículo está matriculado en la SNCA (Société nationale de circulation automobile) a nombre del comprador como titular (détenteur) con sus placas. El vendedor no figura; la propiedad se basa en el contrato. Hasta el pago total, el vendedor conserva los documentos que no son necesarios para la matriculación y la circulación (p. ej., el certificado de conformidad; el procedimiento de la SNCA no está confirmado). En el vehículo se llevan una copia compulsada de la licencia comunitaria y una copia del contrato.',
    checkInsurance:
      'El comprador ha contratado el seguro obligatorio de responsabilidad civil (assurance RC, ley de 16 de abril de 2003) y un seguro a todo riesgo (casco) que designa al vendedor como propietario y beneficiario; la aseguradora ha confirmado por escrito que las indemnizaciones se pagan al vendedor y que le informará de las primas impagadas.',
    rateHint:
      '0 = sin intereses. Los intereses pactados por separado como tipo anual y facturados en una línea propia son crédito exento (ley del IVA, art. 44; no confirmado; consúltelo con su asesor contable, expert-comptable). Los intereses incluidos en el precio tributan al 17 % de IVA.',
    legalNoticeExtra:
      'La plantilla la redactó la plataforma y no ha sido revisada por un abogado luxemburgués (avocat). El IVA en la recuperación corresponde al asesor contable del vendedor (expert-comptable).',
    listingNote:
      'Luxemburgo: RAHTIS no calcula el IVA en la devolución del vehículo: consulte a un asesor contable local (expert-comptable). El contrato con la cláusula de reserva de dominio debe firmarse antes de la entrega.',
    afterPaid:
      'La propiedad pasó automáticamente al comprador cuando el último pago llegó a la cuenta del vendedor; en un plazo de 7 días, el vendedor lo confirma por escrito y entrega los documentos que conservaba. La matriculación en la SNCA no cambia: el comprador ya es el titular.',
    terminationHint:
      'Regístrela después de haber resuelto el contrato y de que el vehículo haya sido devuelto (voluntariamente o a través del agente judicial), o si usted y el comprador han acordado poner fin a la venta. Durante 15 días tras la devolución, el comprador aún puede conservar o recomprar el vehículo (cláusula 9.7). Las solicitudes de pago y los recordatorios se detienen. Esta acción no se puede deshacer.',
    reasonRepossessed: 'El vendedor recuperó el vehículo tras la resolución (revendication)',
    settlement:
      'RAHTIS no calcula la liquidación ni el IVA en la recuperación. Según la cláusula 9.5, el valor del vehículo devuelto (acordado o fijado por un perito) se compensa con el crédito del vendedor; cualquier excedente se paga al comprador en un plazo de 15 días. IVA: el vendedor emite una factura rectificativa y ambas partes corrigen el IVA y la deducción; haga confirmar el procedimiento por un asesor contable local (expert-comptable) antes de actuar. Las controversias se someten a los tribunales.',
  },
  it: {
    intro:
      'Vendi il tuo veicolo a rate a un vettore verificato o acquistane uno a rate. RAHTIS prepara un contratto di vendita con riserva di proprietà secondo la legge lussemburghese (vente à tempérament avec réserve de propriété) in francese, il piano di pagamento e le fatture e richieste di pagamento a nome del venditore; l’acquirente paga direttamente sul conto del venditore. Il Lussemburgo non ha una legge speciale sulla vendita a rate tra imprese: le soglie predefinite sono clausole contrattuali.',
    introSeller:
      'Vendi un veicolo a rate a un vettore verificato. Aggiungi il veicolo che vuoi vendere; ne verifichiamo i dati e, una volta approvato, puoi pubblicare un annuncio. RAHTIS prepara un contratto secondo la legge lussemburghese (réserve de propriété), il piano di pagamento e le fatture a nome del venditore. Una fattura PDF è valida con il consenso dell’acquirente (punto 4.2 del contratto). Le soglie predefinite sono clausole contrattuali, non di legge.',
    notAllowed:
      'Ogni azienda lussemburghese verificata e registrata su RAHTIS può vendere veicoli a rate; l’acquirente è sempre un vettore lussemburghese verificato titolare di una licenza comunitaria (licence communautaire). La vendita è effettuata dall’utente principale dell’azienda.',
    contract: 'Contratto di vendita con riserva di proprietà (PDF, in francese)',
    nextSteps:
      'Prima della consegna: il contratto con la clausola di riserva di proprietà è firmato per iscritto da entrambe le parti prima della consegna (altrimenti la clausola non è opponibile alla massa fallimentare, Codice di commercio – Code de commerce – art. 567-1) e il momento della consegna è riportato nel verbale di consegna (procès-verbal de livraison); la prima fattura è pagata (anticipo e IVA al 17 % sull’intero prezzo); l’acquirente immatricola il veicolo presso la SNCA a proprio nome come detentore (détenteur); sono in vigore l’RC auto obbligatoria dell’acquirente (RC) e una polizza casco che indica il venditore come proprietario e beneficiario; nel veicolo è conservata una copia autenticata della licenza comunitaria (licence communautaire).',
    invoiceNote:
      'RAHTIS prepara la fattura per l’intero prezzo con IVA al 17 % (TVA) a nome del venditore. Una fattura PDF è valida solo con il consenso dell’acquirente, dato al punto 4.2 del contratto; la fatturazione elettronica Peppol tra imprese non è ancora obbligatoria in Lussemburgo. I documenti mensili sono richieste di pagamento (demande de paiement), non fatture, e non mostrano IVA; gli interessi sono su una riga propria come credito esente (legge IVA art. 44 – non confermato; verifica con un commercialista). Gli interessi di mora decorrono senza sollecito dal giorno successivo alla scadenza al tasso legale per le transazioni commerciali (legge del 18 aprile 2004) più un forfait di 40 €.',
    thresholdsText:
      'Secondo il punto 9.1 del contratto (una clausola contrattuale – la legge lussemburghese non fissa soglie) il venditore può agire solo quando almeno due rate (non necessariamente consecutive) sono in tutto o in parte non pagate e gli arretrati raggiungono almeno {tenth} (il 10 % del prezzo totale IVA inclusa; il 5 % se la durata supera tre anni), oppure non è pagata l’ultima rata o l’intero residuo. In questo contratto le rate scadute necessarie sono: {needed}. Il venditore deve poi inviare una messa in mora scritta (mise en demeure) con almeno 15 giorni per pagare.',
    thresholdTitle: 'Raggiunta la soglia di inadempimento del contratto: {plate}',
    threshold:
      'Le rate scadute raggiungono la soglia del punto 9.1 del contratto. Ciò consente solo il passo successivo: invia all’acquirente, per raccomandata o per e-mail con avviso di ricevimento, una messa in mora scritta (mise en demeure, Codice civile artt. 1139 e 1146) con almeno 15 giorni per pagare, dichiarando che in seguito risolverai il contratto o esigerai l’intero residuo. Solo se il termine scade senza pagamento puoi esigere il residuo o risolvere il contratto con comunicazione scritta in base alla clausola risolutiva espressa (clause résolutoire, Codice civile art. 1184) e rivendicare il veicolo. Il veicolo viene restituito solo volontariamente o con un provvedimento del giudice eseguito da un ufficiale giudiziario (huissier de justice). Non riprendere il veicolo di tua iniziativa e non bloccarlo a distanza.',
    checkBefore: [
      'Il contratto con la clausola di riserva di proprietà (punto 5.1) è stato firmato per iscritto da entrambe le parti prima della consegna – una clausola pattuita dopo non è opponibile alla massa fallimentare dell’acquirente (Code de commerce art. 567-1, legge del 31 marzo 2000).',
    ],
    checkRegister:
      'Il veicolo è immatricolato presso la SNCA (Société nationale de circulation automobile) a nome dell’acquirente come detentore (détenteur) con le sue targhe. Il venditore non è registrato; la proprietà si fonda sul contratto. Fino al pagamento completo il venditore conserva i documenti non necessari per l’immatricolazione e la circolazione (ad es. il certificato di conformità – la procedura della SNCA non è confermata). Nel veicolo sono conservate una copia autenticata della licenza comunitaria e una copia del contratto.',
    checkInsurance:
      'L’acquirente ha stipulato l’RC auto obbligatoria (assurance RC, legge del 16 aprile 2003) e una polizza casco che indica il venditore come proprietario e beneficiario; l’assicuratore ha confermato per iscritto che gli indennizzi sono pagati al venditore e che lo informerà dei premi non pagati.',
    rateHint:
      '0 = senza interessi. Gli interessi pattuiti separatamente come tasso annuo e fatturati su una riga propria sono credito esente (legge IVA art. 44 – non confermato; verifica con il tuo commercialista, expert-comptable). Gli interessi inclusi nel prezzo sono soggetti a IVA al 17 %.',
    legalNoticeExtra:
      'Il modello è stato redatto dalla piattaforma e non è stato esaminato da un avvocato lussemburghese (avocat). L’IVA sulla ripresa spetta al commercialista del venditore (expert-comptable).',
    listingNote:
      'Lussemburgo: RAHTIS non calcola l’IVA sulla restituzione del veicolo – chiedi a un commercialista locale (expert-comptable). Il contratto con la clausola di riserva di proprietà deve essere firmato prima della consegna.',
    afterPaid:
      'La proprietà è passata automaticamente all’acquirente quando l’ultimo pagamento è arrivato sul conto del venditore; entro 7 giorni il venditore lo conferma per iscritto e consegna i documenti che aveva trattenuto. L’immatricolazione presso la SNCA non cambia – l’acquirente è già il detentore.',
    terminationHint:
      'Registrala dopo aver risolto il contratto e dopo che il veicolo è stato restituito (volontariamente o tramite l’ufficiale giudiziario), oppure quando tu e l’acquirente avete concordato di porre fine alla vendita. Per 15 giorni dopo la restituzione l’acquirente può ancora tenere o riacquistare il veicolo (punto 9.7). Le richieste di pagamento e i solleciti si interrompono. L’operazione non può essere annullata.',
    reasonRepossessed: 'Il venditore ha ripreso il veicolo dopo la risoluzione (revendication)',
    settlement:
      'RAHTIS non calcola la liquidazione né l’IVA sulla ripresa. Secondo il punto 9.5 il valore del veicolo restituito (concordato o fissato da un perito) è compensato con il credito del venditore; l’eventuale eccedenza è pagata all’acquirente entro 15 giorni. IVA: il venditore emette una nota di credito ed entrambe le parti rettificano IVA e detrazione – fai confermare la procedura da un commercialista locale (expert-comptable) prima di agire. Le controversie vanno ai tribunali.',
  },
  pt: {
    intro:
      'Venda o seu próprio veículo a prestações a um transportador verificado ou compre um veículo a prestações. A RAHTIS prepara um contrato de compra e venda com reserva de propriedade nos termos da lei luxemburguesa (vente à tempérament avec réserve de propriété) em francês, o plano de pagamentos e as faturas e pedidos de pagamento em nome do vendedor; o comprador paga diretamente na conta do vendedor. O Luxemburgo não tem lei especial para vendas a prestações entre empresas: os limites de incumprimento são cláusulas contratuais.',
    introSeller:
      'Venda um veículo a prestações a um transportador verificado. Adicione o veículo que pretende vender; verificamos os seus dados e, depois de aprovado, pode publicar um anúncio. A RAHTIS prepara um contrato nos termos da lei luxemburguesa (réserve de propriété), o plano de pagamentos e as faturas em nome do vendedor. Uma fatura em PDF é válida com o consentimento do comprador (cláusula 4.2 do contrato). Os limites de incumprimento são cláusulas contratuais, não legais.',
    notAllowed:
      'Qualquer empresa luxemburguesa verificada e registada na RAHTIS pode vender veículos a prestações; o comprador é sempre um transportador luxemburguês verificado com licença comunitária (licence communautaire). A venda é feita pelo utilizador principal da empresa.',
    contract: 'Contrato de compra e venda com reserva de propriedade (PDF, em francês)',
    nextSteps:
      'Antes da entrega: o contrato com a cláusula de reserva de propriedade é assinado por escrito por ambas as partes antes da entrega (caso contrário a cláusula não vincula a massa falida, Código Comercial – Code de commerce – art. 567-1) e o momento da entrega consta do auto de entrega (procès-verbal de livraison); a primeira fatura está paga (entrada e IVA de 17 % sobre o preço total); o comprador matricula o veículo na SNCA em seu próprio nome como detentor (détenteur); estão em vigor o seguro obrigatório de responsabilidade civil do comprador (RC) e um seguro contra todos os riscos que indica o vendedor como proprietário e beneficiário; é mantida no veículo uma cópia autenticada da licença comunitária (licence communautaire).',
    invoiceNote:
      'A RAHTIS prepara a fatura do preço total com IVA de 17 % (TVA) em nome do vendedor. Uma fatura em PDF só é válida com o consentimento do comprador, dado na cláusula 4.2 do contrato; a faturação eletrónica Peppol entre empresas ainda não é obrigatória no Luxemburgo. Os documentos mensais são pedidos de pagamento (demande de paiement), não faturas, e não mostram IVA; os juros aparecem numa linha própria como crédito isento (lei do IVA, art. 44 – não confirmado; confirme com um contabilista). Os juros de mora correm sem interpelação a partir do dia seguinte ao vencimento à taxa legal das transações comerciais (lei de 18 de abril de 2004) mais um montante fixo de 40 €.',
    thresholdsText:
      'Segundo a cláusula 9.1 do contrato (uma cláusula contratual – a lei luxemburguesa não fixa limite), o vendedor só pode agir quando pelo menos duas prestações (não necessariamente consecutivas) estiverem total ou parcialmente por pagar e os atrasos atingirem pelo menos {tenth} (10 % do preço total com IVA; 5 % se o prazo for superior a três anos), ou quando estiver por pagar a última prestação ou a totalidade do restante. Neste negócio, prestações em atraso necessárias: {needed}. O vendedor tem depois de enviar uma interpelação formal escrita (mise en demeure) com pelo menos 15 dias para pagar.',
    thresholdTitle: 'Atingido o limite de incumprimento do contrato: {plate}',
    threshold:
      'As prestações em atraso atingem o limite da cláusula 9.1 do contrato. Permite apenas o passo seguinte: enviar ao comprador, por carta registada ou por e-mail com aviso de receção, uma interpelação formal escrita (mise en demeure, Código Civil, art. 1139 e 1146) com pelo menos 15 dias para pagar, declarando que depois resolverá o contrato ou exigirá a totalidade do restante. Só se o prazo terminar sem pagamento pode exigir o restante ou resolver o contrato por notificação escrita ao abrigo da cláusula resolutiva expressa (clause résolutoire, Código Civil, art. 1184) e reivindicar o veículo. O veículo só regressa voluntariamente ou por decisão judicial executada por um agente de execução (huissier de justice). Não leve o veículo por si nem o bloqueie à distância.',
    checkBefore: [
      'O contrato com a cláusula de reserva de propriedade (cláusula 5.1) foi assinado por escrito por ambas as partes antes da entrega – uma cláusula acordada depois não vincula a massa falida do comprador (Code de commerce, art. 567-1, lei de 31 de março de 2000).',
    ],
    checkRegister:
      'O veículo está matriculado na SNCA (Société nationale de circulation automobile) em nome do comprador como detentor (détenteur) com as matrículas do comprador. O vendedor não fica registado; a propriedade assenta no contrato. Até ao pagamento total, o vendedor guarda os documentos que não são necessários para a matrícula e a circulação (por exemplo, o certificado de conformidade – o procedimento da SNCA não está confirmado). São mantidas no veículo uma cópia autenticada da licença comunitária e uma cópia do contrato.',
    checkInsurance:
      'O comprador contratou o seguro obrigatório de responsabilidade civil (assurance RC, lei de 16 de abril de 2003) e um seguro contra todos os riscos que indica o vendedor como proprietário e beneficiário; a seguradora confirmou por escrito que as indemnizações são pagas ao vendedor e que o informará de prémios em falta.',
    rateHint:
      '0 = sem juros. Os juros acordados separadamente como taxa anual e faturados numa linha própria são crédito isento (lei do IVA, art. 44 – não confirmado; confirme com o seu contabilista, expert-comptable). Os juros incluídos no preço estão sujeitos a IVA de 17 %.',
    legalNoticeExtra:
      'O modelo foi redigido pela plataforma e não foi revisto por um advogado luxemburguês (avocat). O IVA na recuperação cabe ao contabilista do vendedor (expert-comptable).',
    listingNote:
      'Luxemburgo: a RAHTIS não calcula o IVA na devolução do veículo – consulte um contabilista local (expert-comptable). O contrato com a cláusula de reserva de propriedade tem de ser assinado antes da entrega.',
    afterPaid:
      'A propriedade passou automaticamente para o comprador quando o último pagamento chegou à conta do vendedor; no prazo de 7 dias, o vendedor confirma-o por escrito e entrega os documentos que guardou. A matrícula na SNCA não muda – o comprador já é o detentor.',
    terminationHint:
      'Registe-o depois de ter resolvido o contrato e de o veículo ter sido devolvido (voluntariamente ou através do agente de execução), ou quando tiver acordado com o comprador pôr fim à venda. Durante 15 dias após a devolução, o comprador pode ainda ficar com o veículo ou recomprá-lo (cláusula 9.7). Os pedidos de pagamento e os lembretes são interrompidos. Esta ação não pode ser anulada.',
    reasonRepossessed: 'O vendedor recuperou o veículo após a resolução (revendication)',
    settlement:
      'A RAHTIS não calcula a liquidação nem o IVA na recuperação. Segundo a cláusula 9.5, o valor do veículo devolvido (acordado ou fixado por um perito) é compensado com o crédito do vendedor; qualquer excedente é pago ao comprador no prazo de 15 dias. IVA: o vendedor emite uma nota de crédito e ambas as partes regularizam o IVA e a dedução – peça a um contabilista local (expert-comptable) que confirme o procedimento antes de agir. Os litígios seguem para os tribunais.',
  },
  el: {
    intro:
      'Πουλήστε το δικό σας όχημα με δόσεις σε επαληθευμένο μεταφορέα ή αγοράστε όχημα με δόσεις. Το RAHTIS συντάσσει σύμβαση πώλησης με παρακράτηση κυριότητας σύμφωνα με το λουξεμβουργιανό δίκαιο (vente à tempérament avec réserve de propriété) στα γαλλικά, το πρόγραμμα πληρωμών και τα τιμολόγια και αιτήματα πληρωμής στο όνομα του πωλητή· ο αγοραστής πληρώνει απευθείας στον λογαριασμό του πωλητή. Το Λουξεμβούργο δεν έχει ειδικό νόμο για πωλήσεις με δόσεις μεταξύ επιχειρήσεων: τα όρια υπερημερίας είναι συμβατικοί όροι.',
    introSeller:
      'Πουλήστε ένα όχημα με δόσεις σε επαληθευμένο μεταφορέα. Προσθέστε το όχημα που θέλετε να πουλήσετε· ελέγχουμε τα στοιχεία του και, μόλις εγκριθεί, μπορείτε να δημοσιεύσετε αγγελία. Το RAHTIS συντάσσει σύμβαση σύμφωνα με το λουξεμβουργιανό δίκαιο (réserve de propriété), το πρόγραμμα πληρωμών και τα τιμολόγια στο όνομα του πωλητή. Ένα τιμολόγιο PDF είναι έγκυρο με τη συναίνεση του αγοραστή (όρος 4.2 της σύμβασης). Τα όρια υπερημερίας είναι συμβατικοί όροι, όχι νόμος.',
    notAllowed:
      'Κάθε επαληθευμένη λουξεμβουργιανή εταιρεία εγγεγραμμένη στο RAHTIS μπορεί να πουλά οχήματα με δόσεις· αγοραστής είναι πάντα επαληθευμένος λουξεμβουργιανός μεταφορέας με κοινοτική άδεια (licence communautaire). Την πώληση πραγματοποιεί ο κύριος χρήστης της εταιρείας.',
    contract: 'Σύμβαση πώλησης με παρακράτηση κυριότητας (PDF, στα γαλλικά)',
    nextSteps:
      'Πριν από την παράδοση: η σύμβαση με τον όρο παρακράτησης κυριότητας έχει υπογραφεί εγγράφως και από τα δύο μέρη πριν από την παράδοση (διαφορετικά ο όρος δεν δεσμεύει την πτωχευτική περιουσία, Εμπορικός Κώδικας – Code de commerce – άρθρο 567-1) και ο χρόνος παράδοσης καταγράφεται στο πρωτόκολλο παράδοσης (procès-verbal de livraison)· το πρώτο τιμολόγιο έχει πληρωθεί (προκαταβολή και ΦΠΑ 17 % επί ολόκληρης της τιμής)· ο αγοραστής ταξινομεί το όχημα στη SNCA στο δικό του όνομα ως κάτοχος (détenteur)· ισχύουν η υποχρεωτική ασφάλιση αστικής ευθύνης του αγοραστή (RC) και ασφάλιση ιδίων ζημιών (casco) που ορίζει τον πωλητή ως κύριο και δικαιούχο· στο όχημα φυλάσσεται επικυρωμένο αντίγραφο της κοινοτικής άδειας (licence communautaire).',
    invoiceNote:
      'Το RAHTIS συντάσσει το τιμολόγιο για ολόκληρη την τιμή με ΦΠΑ 17 % (TVA) στο όνομα του πωλητή. Ένα τιμολόγιο PDF είναι έγκυρο μόνο με τη συναίνεση του αγοραστή, που δίνεται στον όρο 4.2 της σύμβασης· η ηλεκτρονική τιμολόγηση Peppol μεταξύ επιχειρήσεων δεν είναι ακόμη υποχρεωτική στο Λουξεμβούργο. Τα μηνιαία έγγραφα είναι αιτήματα πληρωμής (demande de paiement), όχι τιμολόγια, και δεν εμφανίζουν ΦΠΑ· ο τόκος βρίσκεται σε δική του γραμμή ως απαλλασσόμενη πίστωση (νόμος για τον ΦΠΑ άρθρο 44 – δεν έχει επιβεβαιωθεί· ελέγξτε με λογιστή). Οι τόκοι υπερημερίας τρέχουν χωρίς όχληση από την επομένη της λήξης με το νόμιμο επιτόκιο των εμπορικών συναλλαγών (νόμος της 18ης Απριλίου 2004) συν κατ’ αποκοπή ποσό 40 €.',
    thresholdsText:
      'Σύμφωνα με τον όρο 9.1 της σύμβασης (συμβατικός όρος – το λουξεμβουργιανό δίκαιο δεν ορίζει όριο) ο πωλητής μπορεί να ενεργήσει μόνο όταν τουλάχιστον δύο δόσεις (όχι απαραίτητα διαδοχικές) είναι ολικά ή μερικά απλήρωτες και οι καθυστερήσεις φτάνουν τουλάχιστον {tenth} (10 % της συνολικής τιμής με ΦΠΑ· 5 % αν η διάρκεια υπερβαίνει τα τρία χρόνια), ή όταν είναι απλήρωτη η τελευταία δόση ή ολόκληρο το υπόλοιπο. Σε αυτή τη συμφωνία απαιτούνται ληξιπρόθεσμες δόσεις: {needed}. Ο πωλητής πρέπει στη συνέχεια να στείλει έγγραφη επίσημη όχληση (mise en demeure) με προθεσμία πληρωμής τουλάχιστον 15 ημερών.',
    thresholdTitle: 'Συμπληρώθηκε το όριο υπερημερίας της σύμβασης: {plate}',
    threshold:
      'Οι ληξιπρόθεσμες δόσεις συμπληρώνουν το όριο του όρου 9.1 της σύμβασης. Επιτρέπει μόνο το επόμενο βήμα: στείλτε στον αγοραστή, με συστημένη επιστολή ή με e-mail με απόδειξη παραλαβής, έγγραφη επίσημη όχληση (mise en demeure, Αστικός Κώδικας άρθρα 1139 και 1146) με προθεσμία πληρωμής τουλάχιστον 15 ημερών, δηλώνοντας ότι στη συνέχεια θα καταγγείλετε τη σύμβαση ή θα απαιτήσετε ολόκληρο το υπόλοιπο. Μόνο αν η προθεσμία λήξει άπρακτη μπορείτε να απαιτήσετε το υπόλοιπο ή να καταγγείλετε τη σύμβαση με έγγραφη δήλωση βάσει του ρητού διαλυτικού όρου (clause résolutoire, Αστικός Κώδικας άρθρο 1184) και να διεκδικήσετε το όχημα. Το όχημα επιστρέφει μόνο οικειοθελώς ή με δικαστική απόφαση που εκτελεί δικαστικός επιμελητής (huissier de justice). Μην πάρετε το όχημα μόνοι σας και μην το μπλοκάρετε εξ αποστάσεως.',
    checkBefore: [
      'Η σύμβαση με τον όρο παρακράτησης κυριότητας (όρος 5.1) υπογράφηκε εγγράφως και από τα δύο μέρη πριν από την παράδοση – όρος που συμφωνείται αργότερα δεν δεσμεύει την πτωχευτική περιουσία του αγοραστή (Code de commerce άρθρο 567-1, νόμος της 31ης Μαρτίου 2000).',
    ],
    checkRegister:
      'Το όχημα είναι ταξινομημένο στη SNCA (Société nationale de circulation automobile) στο όνομα του αγοραστή ως κατόχου (détenteur) με τις πινακίδες του αγοραστή. Ο πωλητής δεν καταγράφεται· η κυριότητα στηρίζεται στη σύμβαση. Έως την πλήρη εξόφληση ο πωλητής κρατά τα έγγραφα που δεν χρειάζονται για την ταξινόμηση και την κυκλοφορία (π.χ. το πιστοποιητικό συμμόρφωσης – η διαδικασία της SNCA δεν έχει επιβεβαιωθεί). Στο όχημα φυλάσσονται επικυρωμένο αντίγραφο της κοινοτικής άδειας και αντίγραφο της σύμβασης.',
    checkInsurance:
      'Ο αγοραστής έχει συνάψει υποχρεωτική ασφάλιση αστικής ευθύνης (assurance RC, νόμος της 16ης Απριλίου 2003) και ασφάλιση ιδίων ζημιών (casco) που ορίζει τον πωλητή ως κύριο και δικαιούχο· ο ασφαλιστής έχει επιβεβαιώσει εγγράφως ότι οι αποζημιώσεις καταβάλλονται στον πωλητή και ότι θα τον ενημερώνει για απλήρωτα ασφάλιστρα.',
    rateHint:
      '0 = χωρίς τόκο. Ο τόκος που συμφωνείται χωριστά ως ετήσιο επιτόκιο και τιμολογείται σε δική του γραμμή είναι απαλλασσόμενη πίστωση (νόμος για τον ΦΠΑ άρθρο 44 – δεν έχει επιβεβαιωθεί· ελέγξτε με τον λογιστή σας, expert-comptable). Ο τόκος που ενσωματώνεται στην τιμή υπόκειται σε ΦΠΑ 17 %.',
    legalNoticeExtra:
      'Το υπόδειγμα συντάχθηκε από την πλατφόρμα και δεν έχει ελεγχθεί από λουξεμβουργιανό δικηγόρο (avocat). Ο ΦΠΑ κατά την ανάκτηση αφορά τον λογιστή του πωλητή (expert-comptable).',
    listingNote:
      'Λουξεμβούργο: το RAHTIS δεν υπολογίζει τον ΦΠΑ κατά την επιστροφή του οχήματος – ρωτήστε τοπικό λογιστή (expert-comptable). Η σύμβαση με τον όρο παρακράτησης κυριότητας πρέπει να υπογραφεί πριν από την παράδοση.',
    afterPaid:
      'Η κυριότητα πέρασε αυτόματα στον αγοραστή όταν η τελευταία πληρωμή έφτασε στον λογαριασμό του πωλητή· εντός 7 ημερών ο πωλητής το επιβεβαιώνει εγγράφως και παραδίδει τα έγγραφα που κρατούσε. Η ταξινόμηση στη SNCA δεν αλλάζει – ο αγοραστής είναι ήδη ο κάτοχος.',
    terminationHint:
      'Καταγράψτε τη λήξη αφού καταγγείλετε τη σύμβαση και το όχημα επιστραφεί (οικειοθελώς ή μέσω δικαστικού επιμελητή), ή όταν έχετε συμφωνήσει με τον αγοραστή να λήξει η πώληση. Για 15 ημέρες μετά την επιστροφή ο αγοραστής μπορεί ακόμη να κρατήσει ή να επαναγοράσει το όχημα (όρος 9.7). Τα αιτήματα πληρωμής και οι υπενθυμίσεις σταματούν. Η ενέργεια δεν αναιρείται.',
    reasonRepossessed: 'Ο πωλητής πήρε πίσω το όχημα μετά την καταγγελία (revendication)',
    settlement:
      'Το RAHTIS δεν υπολογίζει την εκκαθάριση ούτε τον ΦΠΑ κατά την ανάκτηση. Σύμφωνα με τον όρο 9.5, η αξία του επιστραφέντος οχήματος (συμφωνημένη ή οριζόμενη από πραγματογνώμονα) συμψηφίζεται με την απαίτηση του πωλητή· τυχόν πλεόνασμα καταβάλλεται στον αγοραστή εντός 15 ημερών. ΦΠΑ: ο πωλητής εκδίδει πιστωτικό τιμολόγιο και τα δύο μέρη διορθώνουν ΦΠΑ και έκπτωση – ζητήστε από τοπικό λογιστή (expert-comptable) να επιβεβαιώσει τη διαδικασία πριν ενεργήσετε. Οι διαφορές εκδικάζονται από τα δικαστήρια.',
  },
  bg: {
    intro:
      'Продайте собственото си превозно средство на изплащане на проверен превозвач или купете такова на изплащане. RAHTIS изготвя договор за продажба със запазване на собствеността по люксембургското право (vente à tempérament avec réserve de propriété) на френски, погасителния план и фактурите и исканията за плащане от името на продавача; купувачът плаща директно по сметката на продавача. Люксембург няма специален закон за продажбите на изплащане между предприятия: праговете по подразбиране са договорни условия.',
    introSeller:
      'Продайте превозно средство на изплащане на проверен превозвач. Добавете превозното средство, което искате да продадете; проверяваме данните му и след одобрение можете да публикувате обява. RAHTIS изготвя договор по люксембургското право (réserve de propriété), погасителния план и фактурите от името на продавача. PDF фактура е валидна със съгласието на купувача (т. 4.2 от договора). Праговете по подразбиране са договорни условия, а не закон.',
    notAllowed:
      'Всяка проверена люксембургска фирма, регистрирана в RAHTIS, може да продава превозни средства на изплащане; купувачът винаги е проверен люксембургски превозвач с лиценз на Общността (licence communautaire). Продажбата се извършва от основния потребител на фирмата.',
    contract: 'Договор за продажба със запазване на собствеността (PDF, на френски)',
    nextSteps:
      'Преди предаването: договорът с клаузата за запазване на собствеността е подписан писмено от двете страни преди предаването (иначе клаузата не може да се противопостави на масата на несъстоятелността, Търговски кодекс – Code de commerce – чл. 567-1), а моментът на предаване е записан в протокола за доставка (procès-verbal de livraison); първата фактура е платена (първоначална вноска и 17 % ДДС върху цялата цена); купувачът регистрира превозното средство в SNCA на свое име като държател (détenteur); в сила са задължителната застраховка „Гражданска отговорност“ на купувача (RC) и застраховка casco, посочваща продавача като собственик и бенефициер; в превозното средство се държи заверено копие от лиценза на Общността (licence communautaire).',
    invoiceNote:
      'RAHTIS изготвя фактурата за цялата цена със 17 % ДДС (TVA) от името на продавача. PDF фактура е валидна само със съгласието на купувача, дадено в т. 4.2 от договора; електронното фактуриране чрез Peppol между предприятия все още не е задължително в Люксембург. Месечните документи са искания за плащане (demande de paiement), а не фактури, и не показват ДДС; лихвата е на отделен ред като освободено от ДДС кредитиране (закон за ДДС чл. 44 – не е потвърдено; проверете със счетоводител). Лихвата за забава тече без покана от деня след падежа по законовия процент за търговски сделки (закон от 18 април 2004 г.) плюс фиксирана сума от 40 €.',
    thresholdsText:
      'Съгласно т. 9.1 от договора (договорно условие – люксембургското право не определя праг) продавачът може да действа само когато поне две вноски (не непременно последователни) са изцяло или частично неплатени и просрочието достига поне {tenth} (10 % от общата цена с ДДС; 5 %, ако срокът надхвърля три години), или е неплатена последната вноска или целият остатък. В тази сделка са необходими просрочени вноски: {needed}. След това продавачът трябва да изпрати писмена официална покана (mise en demeure) с поне 15 дни за плащане.',
    thresholdTitle: 'Достигнат е прагът на неизпълнение по договора: {plate}',
    threshold:
      'Просрочените вноски достигат прага по т. 9.1 от договора. Той позволява само следващата стъпка: изпратете на купувача с препоръчано писмо или с имейл с потвърждение за получаване писмена официална покана (mise en demeure, Граждански кодекс чл. 1139 и 1146) с поне 15 дни за плащане, като заявите, че след изтичането му ще прекратите договора или ще поискате целия остатък. Едва ако срокът изтече без плащане, можете да поискате остатъка или да прекратите договора с писмено уведомление въз основа на изричната прекратителна клауза (clause résolutoire, Граждански кодекс чл. 1184) и да поискате превозното средство обратно. Превозното средство се връща само доброволно или по съдебен акт, изпълнен от съдебен изпълнител (huissier de justice). Не вземайте превозното средство сами и не го блокирайте дистанционно.',
    checkBefore: [
      'Договорът с клаузата за запазване на собствеността (т. 5.1) е подписан писмено от двете страни преди предаването – клауза, уговорена по-късно, не може да се противопостави на масата на несъстоятелността на купувача (Code de commerce чл. 567-1, закон от 31 март 2000 г.).',
    ],
    checkRegister:
      'Превозното средство е регистрирано в SNCA (Société nationale de circulation automobile) на името на купувача като държател (détenteur) с регистрационните номера на купувача. Продавачът не се вписва; собствеността се основава на договора. До пълното плащане продавачът държи документите, които не са необходими за регистрацията и движението (напр. сертификата за съответствие – процедурата на SNCA не е потвърдена). В превозното средство се държат заверено копие от лиценза на Общността и копие от договора.',
    checkInsurance:
      'Купувачът е сключил задължителна застраховка „Гражданска отговорност“ (assurance RC, закон от 16 април 2003 г.) и застраховка casco, посочваща продавача като собственик и бенефициер; застрахователят е потвърдил писмено, че обезщетенията се изплащат на продавача и че ще го уведомява за неплатени премии.',
    rateHint:
      '0 = без лихва. Лихвата, уговорена отделно като годишен процент и фактурирана на отделен ред, е освободено от ДДС кредитиране (закон за ДДС чл. 44 – не е потвърдено; проверете със счетоводителя си, expert-comptable). Лихвата, включена в цената, се облага със 17 % ДДС.',
    legalNoticeExtra:
      'Образецът е изготвен от платформата и не е проверен от люксембургски адвокат (avocat). ДДС при връщането е въпрос на счетоводителя на продавача (expert-comptable).',
    listingNote:
      'Люксембург: RAHTIS не изчислява ДДС при връщане на превозното средство – попитайте местен счетоводител (expert-comptable). Договорът с клаузата за запазване на собствеността трябва да бъде подписан преди предаването.',
    afterPaid:
      'Собствеността премина автоматично към купувача, когато последното плащане е постъпило по сметката на продавача; в срок от 7 дни продавачът го потвърждава писмено и предава задържаните документи. Регистрацията в SNCA не се променя – купувачът вече е държател.',
    terminationHint:
      'Отбележете прекратяването, след като сте прекратили договора и превозното средство е върнато (доброволно или чрез съдебен изпълнител), или когато сте се договорили с купувача да прекратите продажбата. В продължение на 15 дни след връщането купувачът все още може да запази или да откупи превозното средство (т. 9.7). Исканията за плащане и напомнянията спират. Действието е необратимо.',
    reasonRepossessed: 'Продавачът си върна превозното средство след прекратяването (revendication)',
    settlement:
      'RAHTIS не изчислява уреждането на сметките, нито ДДС при връщането. Съгласно т. 9.5 стойността на върнатото превозно средство (договорена или определена от експерт) се прихваща срещу вземането на продавача; евентуалният излишък се изплаща на купувача в срок от 15 дни. ДДС: продавачът издава кредитно известие и двете страни коригират ДДС и данъчния кредит – поискайте от местен счетоводител (expert-comptable) да потвърди процедурата, преди да действате. Споровете се решават от съдилищата.',
  },
  hr: {
    intro:
      'Prodajte vlastito vozilo na obroke provjerenom prijevozniku ili kupite vozilo na obroke. RAHTIS sastavlja kupoprodajni ugovor s pridržajem prava vlasništva prema luksemburškom pravu (vente à tempérament avec réserve de propriété) na francuskom, plan otplate te račune i zahtjeve za plaćanje u ime prodavatelja; kupac plaća izravno na račun prodavatelja. Luksemburg nema poseban zakon o prodaji na obroke između poduzetnika: zadani pragovi su ugovorni uvjeti.',
    introSeller:
      'Prodajte vozilo na obroke provjerenom prijevozniku. Dodajte vozilo koje želite prodati; provjerit ćemo njegove podatke, a nakon odobrenja možete objaviti oglas. RAHTIS sastavlja ugovor prema luksemburškom pravu (réserve de propriété), plan otplate i račune u ime prodavatelja. Račun u PDF-u valjan je uz suglasnost kupca (točka 4.2 ugovora). Zadani pragovi su ugovorni uvjeti, a ne zakon.',
    notAllowed:
      'Vozila na obroke može prodavati svaka provjerena luksemburška tvrtka registrirana u RAHTIS-u; kupac je uvijek provjereni luksemburški prijevoznik s licencijom Zajednice (licence communautaire). Prodaju obavlja glavni korisnik tvrtke.',
    contract: 'Kupoprodajni ugovor s pridržajem prava vlasništva (PDF, na francuskom)',
    nextSteps:
      'Prije predaje: ugovor s odredbom o pridržaju prava vlasništva pisano su potpisale obje strane prije predaje (inače odredba ne djeluje prema stečajnoj masi, Trgovački zakonik – Code de commerce – čl. 567-1), a trenutak predaje zabilježen je u zapisniku o isporuci (procès-verbal de livraison); prvi račun je plaćen (učešće i 17 % PDV-a na cijelu cijenu); kupac registrira vozilo u SNCA-u na svoje ime kao imatelj (détenteur); na snazi su kupčevo obvezno osiguranje od automobilske odgovornosti (RC) i casco osiguranje u kojem je prodavatelj naveden kao vlasnik i korisnik osiguranja; u vozilu se drži ovjereni preslik licencije Zajednice (licence communautaire).',
    invoiceNote:
      'RAHTIS sastavlja račun za cijelu cijenu sa 17 % PDV-a (TVA) u ime prodavatelja. Račun u PDF-u valjan je samo uz suglasnost kupca, danu u točki 4.2 ugovora; Peppol e-fakturiranje između poduzetnika u Luksemburgu još nije obvezno. Mjesečni dokumenti su zahtjevi za plaćanje (demande de paiement), a ne računi, i ne iskazuju PDV; kamata je u zasebnoj stavci kao kreditiranje oslobođeno PDV-a (Zakon o PDV-u čl. 44 – nije potvrđeno; provjerite s računovođom). Zatezne kamate teku bez opomene od dana nakon dospijeća po zakonskoj stopi za trgovačke transakcije (zakon od 18. travnja 2004.) plus paušalni iznos od 40 €.',
    thresholdsText:
      'Prema točki 9.1 ugovora (ugovorni uvjet – luksemburško pravo ne propisuje prag) prodavatelj može djelovati samo kada su najmanje dva obroka (ne nužno uzastopna) u cijelosti ili djelomično neplaćena, a zaostatak doseže najmanje {tenth} (10 % ukupne cijene s PDV-om; 5 % ako trajanje prelazi tri godine), ili je neplaćen zadnji obrok ili cijeli ostatak. U ovom poslu potrebno je dospjelih obroka: {needed}. Prodavatelj zatim mora poslati pisanu službenu opomenu (mise en demeure) s najmanje 15 dana za plaćanje.',
    thresholdTitle: 'Dosegnut je ugovorni prag zakašnjenja: {plate}',
    threshold:
      'Dospjeli neplaćeni obroci dosežu prag iz točke 9.1 ugovora. On dopušta samo sljedeći korak: kupcu preporučenom poštom ili e-poštom s potvrdom primitka pošaljite pisanu službenu opomenu (mise en demeure, Građanski zakonik čl. 1139 i 1146) s najmanje 15 dana za plaćanje, uz navod da ćete nakon isteka roka raskinuti ugovor ili zatražiti cijeli ostatak. Tek ako rok istekne bez plaćanja, možete zatražiti ostatak ili raskinuti ugovor pisanom obaviješću na temelju izričite raskidne odredbe (clause résolutoire, Građanski zakonik čl. 1184) i zatražiti vozilo natrag. Vozilo se vraća samo dobrovoljno ili na temelju sudske odluke koju provodi sudski ovršitelj (huissier de justice). Ne uzimajte vozilo sami i ne blokirajte ga na daljinu.',
    checkBefore: [
      'Ugovor s odredbom o pridržaju prava vlasništva (točka 5.1) pisano su potpisale obje strane prije predaje – odredba ugovorena kasnije ne djeluje prema kupčevoj stečajnoj masi (Code de commerce čl. 567-1, zakon od 31. ožujka 2000.).',
    ],
    checkRegister:
      'Vozilo je registrirano u SNCA-u (Société nationale de circulation automobile) na ime kupca kao imatelja (détenteur) s kupčevim registarskim pločicama. Prodavatelj nije upisan; vlasništvo se temelji na ugovoru. Do potpune otplate prodavatelj zadržava dokumente koji nisu potrebni za registraciju i vožnju (npr. potvrdu o sukladnosti – postupak SNCA-e nije potvrđen). U vozilu se drže ovjereni preslik licencije Zajednice i primjerak ugovora.',
    checkInsurance:
      'Kupac je ugovorio obvezno osiguranje od automobilske odgovornosti (assurance RC, zakon od 16. travnja 2003.) i casco osiguranje u kojem je prodavatelj naveden kao vlasnik i korisnik osiguranja; osiguratelj je pisano potvrdio da se naknade isplaćuju prodavatelju i da će ga obavještavati o neplaćenim premijama.',
    rateHint:
      '0 = bez kamata. Kamata ugovorena odvojeno kao godišnja stopa i fakturirana u zasebnoj stavci kreditiranje je oslobođeno PDV-a (Zakon o PDV-u čl. 44 – nije potvrđeno; provjerite sa svojim računovođom, expert-comptable). Kamata uključena u cijenu podliježe PDV-u od 17 %.',
    legalNoticeExtra:
      'Predložak je sastavila platforma i nije ga pregledao luksemburški odvjetnik (avocat). PDV pri povratu vozila pitanje je za računovođu prodavatelja (expert-comptable).',
    listingNote:
      'Luksemburg: RAHTIS ne izračunava PDV pri povratu vozila – obratite se lokalnom računovođi (expert-comptable). Ugovor s odredbom o pridržaju prava vlasništva mora se potpisati prije predaje.',
    afterPaid:
      'Vlasništvo je automatski prešlo na kupca kada je zadnja uplata stigla na račun prodavatelja; u roku od 7 dana prodavatelj to pisano potvrđuje i predaje dokumente koje je zadržao. Registracija u SNCA-u se ne mijenja – kupac je već imatelj.',
    terminationHint:
      'Zabilježite završetak nakon što ste raskinuli ugovor i vozilo je vraćeno (dobrovoljno ili putem sudskog ovršitelja), ili kada ste se s kupcem dogovorili o završetku prodaje. Tijekom 15 dana nakon povrata kupac još može zadržati ili otkupiti vozilo (točka 9.7). Zahtjevi za plaćanje i podsjetnici se zaustavljaju. Radnja se ne može poništiti.',
    reasonRepossessed: 'Prodavatelj je preuzeo vozilo natrag nakon raskida (revendication)',
    settlement:
      'RAHTIS ne izračunava obračun ni PDV pri povratu vozila. Prema točki 9.5 vrijednost vraćenog vozila (dogovorena ili utvrđena od vještaka) prebija se s potraživanjem prodavatelja; eventualni višak isplaćuje se kupcu u roku od 15 dana. PDV: prodavatelj izdaje knjižno odobrenje, a obje strane ispravljaju PDV i pretporez – prije nego što poduzmete korake, neka postupak potvrdi lokalni računovođa (expert-comptable). O sporovima odlučuju sudovi.',
  },
  sl: {
    intro:
      'Prodajte svoje vozilo na obroke preverjenemu prevozniku ali kupite vozilo na obroke. RAHTIS pripravi prodajno pogodbo s pridržkom lastninske pravice po luksemburškem pravu (vente à tempérament avec réserve de propriété) v francoščini, načrt odplačevanja ter račune in plačilne pozive v imenu prodajalca; kupec plačuje neposredno na račun prodajalca. Luksemburg nima posebnega zakona o prodaji na obroke med podjetji: privzeti pragovi so pogodbeni pogoji.',
    introSeller:
      'Prodajte vozilo na obroke preverjenemu prevozniku. Dodajte vozilo, ki ga želite prodati; preverimo njegove podatke, po odobritvi pa lahko objavite oglas. RAHTIS pripravi pogodbo po luksemburškem pravu (réserve de propriété), načrt odplačevanja in račune v imenu prodajalca. Račun v PDF je veljaven s soglasjem kupca (točka 4.2 pogodbe). Privzeti pragovi so pogodbeni pogoji, ne zakon.',
    notAllowed:
      'Vozila na obroke lahko prodaja vsako preverjeno luksemburško podjetje, registrirano v RAHTIS; kupec je vedno preverjen luksemburški prevoznik z licenco Skupnosti (licence communautaire). Prodajo opravi glavni uporabnik podjetja.',
    contract: 'Prodajna pogodba s pridržkom lastninske pravice (PDF, v francoščini)',
    nextSteps:
      'Pred predajo: pogodbo z določilom o pridržku lastninske pravice sta pred predajo pisno podpisali obe stranki (sicer določilo ne zavezuje stečajne mase, Trgovinski zakonik – Code de commerce – čl. 567-1), čas predaje pa je zabeležen v zapisniku o dobavi (procès-verbal de livraison); prvi račun je plačan (polog in 17 % DDV od celotne cene); kupec registrira vozilo pri SNCA na svoje ime kot imetnik (détenteur); veljata kupčevo obvezno avtomobilsko zavarovanje (RC) in zavarovanje casco, v katerem je prodajalec naveden kot lastnik in upravičenec; v vozilu se hrani overjena kopija licence Skupnosti (licence communautaire).',
    invoiceNote:
      'RAHTIS pripravi račun za celotno ceno s 17 % DDV (TVA) v imenu prodajalca. Račun v PDF je veljaven le s soglasjem kupca, danim v točki 4.2 pogodbe; e-računi Peppol med podjetji v Luksemburgu še niso obvezni. Mesečni dokumenti so plačilni pozivi (demande de paiement), ne računi, in ne izkazujejo DDV; obresti so v ločeni postavki kot oproščen kredit (zakon o DDV čl. 44 – ni potrjeno; preverite pri računovodji). Zamudne obresti tečejo brez opomina od dne po zapadlosti po zakonski obrestni meri za poslovne transakcije (zakon z dne 18. aprila 2004) in pavšalni znesek 40 €.',
    thresholdsText:
      'Po točki 9.1 pogodbe (pogodbeni pogoj – luksemburško pravo praga ne določa) lahko prodajalec ukrepa le, ko sta najmanj dva obroka (ne nujno zaporedna) v celoti ali delno neplačana, zaostanek pa doseže najmanj {tenth} (10 % celotne cene z DDV; 5 %, če doba odplačevanja presega tri leta), ali ko je neplačan zadnji obrok ali celoten preostanek. V tem poslu je potrebnih zapadlih obrokov: {needed}. Prodajalec mora nato poslati pisni uradni opomin (mise en demeure) z rokom za plačilo najmanj 15 dni.',
    thresholdTitle: 'Dosežen pogodbeni prag zamude: {plate}',
    threshold:
      'Zapadli obroki dosegajo prag iz točke 9.1 pogodbe. Ta dovoljuje le naslednji korak: kupcu s priporočeno pošto ali po e-pošti s potrdilom o prejemu pošljite pisni uradni opomin (mise en demeure, Civilni zakonik čl. 1139 in 1146) z rokom za plačilo najmanj 15 dni in navedite, da boste nato odpovedali pogodbo ali zahtevali celoten preostanek. Šele če rok izteče brez plačila, lahko zahtevate preostanek ali pogodbo odpoveste s pisnim obvestilom na podlagi izrecnega razveznega določila (clause résolutoire, Civilni zakonik čl. 1184) in zahtevate vozilo nazaj. Vozilo se vrne le prostovoljno ali na podlagi sodne odločbe, ki jo izvrši sodni izvršitelj (huissier de justice). Vozila ne vzemite sami in ga ne blokirajte na daljavo.',
    checkBefore: [
      'Pogodbo z določilom o pridržku lastninske pravice (točka 5.1) sta pred predajo pisno podpisali obe stranki – določilo, dogovorjeno pozneje, ne zavezuje kupčeve stečajne mase (Code de commerce čl. 567-1, zakon z dne 31. marca 2000).',
    ],
    checkRegister:
      'Vozilo je pri SNCA (Société nationale de circulation automobile) registrirano na ime kupca kot imetnika (détenteur) s kupčevimi tablicami. Prodajalec ni vpisan; lastninska pravica temelji na pogodbi. Do plačila celotne kupnine prodajalec hrani dokumente, ki niso potrebni za registracijo in vožnjo (npr. potrdilo o skladnosti – postopek SNCA ni potrjen). V vozilu se hranita overjena kopija licence Skupnosti in izvod pogodbe.',
    checkInsurance:
      'Kupec je sklenil obvezno avtomobilsko zavarovanje (assurance RC, zakon z dne 16. aprila 2003) in zavarovanje casco, v katerem je prodajalec naveden kot lastnik in upravičenec; zavarovalnica je pisno potrdila, da se odškodnine izplačujejo prodajalcu in da ga bo obveščala o neplačanih premijah.',
    rateHint:
      '0 = brez obresti. Obresti, dogovorjene ločeno kot letna obrestna mera in zaračunane v ločeni postavki, so oproščen kredit (zakon o DDV čl. 44 – ni potrjeno; preverite pri svojem računovodji, expert-comptable). Obresti, vključene v ceno, so obdavčene s 17 % DDV.',
    legalNoticeExtra:
      'Predlogo je pripravila platforma in je ni pregledal luksemburški odvetnik (avocat). DDV ob odvzemu je stvar prodajalčevega računovodje (expert-comptable).',
    listingNote:
      'Luksemburg: RAHTIS ne izračuna DDV ob vrnitvi vozila – vprašajte lokalnega računovodjo (expert-comptable). Pogodba z določilom o pridržku lastninske pravice mora biti podpisana pred predajo.',
    afterPaid:
      'Lastninska pravica je samodejno prešla na kupca, ko je zadnje plačilo prispelo na račun prodajalca; v 7 dneh prodajalec to pisno potrdi in izroči dokumente, ki jih je hranil. Registracija pri SNCA se ne spremeni – kupec je že imetnik.',
    terminationHint:
      'Konec prodaje zabeležite, ko ste pogodbo odpovedali in je bilo vozilo vrnjeno (prostovoljno ali prek sodnega izvršitelja), ali ko ste se s kupcem dogovorili o koncu prodaje. Še 15 dni po vrnitvi lahko kupec vozilo obdrži ali odkupi (točka 9.7). Plačilni pozivi in opomini se ustavijo. Dejanja ni mogoče razveljaviti.',
    reasonRepossessed: 'Prodajalec je vozilo po odpovedi vzel nazaj (revendication)',
    settlement:
      'RAHTIS ne izračuna ne poračuna ne DDV ob odvzemu. Po točki 9.5 se vrednost vrnjenega vozila (dogovorjena ali jo določi izvedenec) pobota s terjatvijo prodajalca; morebitni presežek se kupcu izplača v 15 dneh. DDV: prodajalec izda dobropis, obe stranki pa popravita DDV in odbitek – preden ukrepate, naj postopek potrdi lokalni računovodja (expert-comptable). Spori gredo pred sodišča.',
  },
  sk: {
    intro:
      'Predajte vlastné vozidlo na splátky overenému dopravcovi alebo si kúpte vozidlo na splátky. RAHTIS pripraví kúpnu zmluvu s výhradou vlastníckeho práva podľa luxemburského práva (vente à tempérament avec réserve de propriété) vo francúzštine, splátkový kalendár a faktúry a platobné výzvy v mene predávajúceho; kupujúci platí priamo na účet predávajúceho. Luxembursko nemá osobitný zákon o predaji na splátky medzi podnikateľmi: predvolené limity sú zmluvné podmienky.',
    introSeller:
      'Predajte vozidlo na splátky overenému dopravcovi. Pridajte vozidlo, ktoré chcete predať; skontrolujeme jeho údaje a po schválení môžete zverejniť inzerát. RAHTIS pripraví zmluvu podľa luxemburského práva (réserve de propriété), splátkový kalendár a faktúry v mene predávajúceho. Faktúra v PDF je platná so súhlasom kupujúceho (čl. 4.2 zmluvy). Predvolené limity sú zmluvné podmienky, nie zákon.',
    notAllowed:
      'Vozidlá na splátky môže predávať každá overená luxemburská firma registrovaná v RAHTIS; kupujúcim je vždy overený luxemburský dopravca s licenciou Spoločenstva (licence communautaire). Predaj vykonáva hlavný používateľ firmy.',
    contract: 'Kúpna zmluva s výhradou vlastníckeho práva (PDF, vo francúzštine)',
    nextSteps:
      'Pred odovzdaním: zmluvu s doložkou o výhrade vlastníckeho práva písomne podpísali obe strany pred odovzdaním (inak doložka nezaväzuje konkurznú podstatu, Obchodný zákonník – Code de commerce – čl. 567-1) a čas odovzdania je zaznamenaný v protokole o dodaní (procès-verbal de livraison); prvá faktúra je zaplatená (akontácia a 17 % DPH z celej ceny); kupujúci zaeviduje vozidlo v SNCA na svoje meno ako držiteľ (détenteur); platí PZP kupujúceho (RC) a havarijné poistenie casco s predávajúcim ako vlastníkom a oprávnenou osobou; vo vozidle sa vozí overená kópia licencie Spoločenstva (licence communautaire).',
    invoiceNote:
      'RAHTIS pripraví faktúru na celú cenu so 17 % DPH (TVA) v mene predávajúceho. Faktúra v PDF je platná iba so súhlasom kupujúceho, ktorý je daný v čl. 4.2 zmluvy; elektronická fakturácia Peppol medzi podnikateľmi zatiaľ v Luxembursku nie je povinná. Mesačné doklady sú platobné výzvy (demande de paiement), nie faktúry, a neuvádzajú DPH; úrok je v samostatnom riadku ako úver oslobodený od DPH (zákon o DPH čl. 44 – nepotvrdené; overte si to u účtovníka). Úroky z omeškania plynú bez upomienky odo dňa nasledujúceho po splatnosti v zákonnej sadzbe pre obchodné transakcie (zákon z 18. apríla 2004) plus paušálna suma 40 €.',
    thresholdsText:
      'Podľa čl. 9.1 zmluvy (zmluvná podmienka – luxemburské právo limit nestanovuje) môže predávajúci konať iba vtedy, ak sú najmenej dve splátky (nie nevyhnutne po sebe idúce) úplne alebo čiastočne nezaplatené a nedoplatok dosiahne najmenej {tenth} (10 % celkovej ceny s DPH; 5 %, ak doba presahuje tri roky), alebo ak je nezaplatená posledná splátka alebo celý zvyšok. V tomto obchode je potrebný počet splátok v omeškaní: {needed}. Predávajúci potom musí poslať písomnú formálnu výzvu (mise en demeure) s lehotou najmenej 15 dní na zaplatenie.',
    thresholdTitle: 'Dosiahnutý zmluvný limit omeškania: {plate}',
    threshold:
      'Splátky v omeškaní dosahujú limit podľa čl. 9.1 zmluvy. Ten umožňuje iba ďalší krok: pošlite kupujúcemu doporučenou poštou alebo e-mailom s potvrdením o doručení písomnú formálnu výzvu (mise en demeure, Občiansky zákonník čl. 1139 a 1146) s lehotou najmenej 15 dní na zaplatenie a uveďte, že potom zmluvu vypoviete alebo budete požadovať celý zvyšok. Až ak lehota márne uplynie, môžete požadovať zvyšok alebo zmluvu písomne vypovedať na základe výslovnej rozväzovacej doložky (clause résolutoire, Občiansky zákonník čl. 1184) a požadovať vozidlo späť. Vozidlo sa vráti iba dobrovoľne alebo na základe súdneho rozhodnutia, ktoré vykoná súdny exekútor (huissier de justice). Neberte si vozidlo sami ani ho na diaľku neblokujte.',
    checkBefore: [
      'Zmluvu s doložkou o výhrade vlastníckeho práva (čl. 5.1) písomne podpísali obe strany pred odovzdaním – doložka dohodnutá neskôr nezaväzuje konkurznú podstatu kupujúceho (Code de commerce čl. 567-1, zákon z 31. marca 2000).',
    ],
    checkRegister:
      'Vozidlo je zaevidované v SNCA (Société nationale de circulation automobile) na meno kupujúceho ako držiteľa (détenteur) s evidenčnými číslami kupujúceho. Predávajúci zapísaný nie je; vlastníctvo vyplýva zo zmluvy. Do úplného zaplatenia si predávajúci ponechá doklady, ktoré nie sú potrebné na evidenciu a jazdu (napr. osvedčenie o zhode – postup SNCA nie je potvrdený). Vo vozidle sa vozí overená kópia licencie Spoločenstva a kópia zmluvy.',
    checkInsurance:
      'Kupujúci uzavrel povinné zmluvné poistenie (assurance RC, zákon zo 16. apríla 2003) a havarijné poistenie casco s predávajúcim ako vlastníkom a oprávnenou osobou; poisťovňa písomne potvrdila, že plnenia sa vyplácajú predávajúcemu a že ho bude informovať o nezaplatenom poistnom.',
    rateHint:
      '0 = bez úroku. Úrok dohodnutý oddelene ako ročná sadzba a fakturovaný v samostatnom riadku je úver oslobodený od DPH (zákon o DPH čl. 44 – nepotvrdené; overte si to u svojho účtovníka, expert-comptable). Úrok zahrnutý v cene podlieha 17 % DPH.',
    legalNoticeExtra:
      'Šablónu vypracovala platforma a neskontroloval ju luxemburský advokát (avocat). DPH pri odobratí je vecou účtovníka predávajúceho (expert-comptable).',
    listingNote:
      'Luxembursko: RAHTIS nepočíta DPH pri vrátení vozidla – opýtajte sa miestneho účtovníka (expert-comptable). Zmluva s doložkou o výhrade vlastníckeho práva musí byť podpísaná pred odovzdaním.',
    afterPaid:
      'Vlastnícke právo prešlo na kupujúceho automaticky, keď posledná platba dorazila na účet predávajúceho; do 7 dní to predávajúci písomne potvrdí a odovzdá doklady, ktoré si ponechal. Evidencia v SNCA sa nemení – kupujúci je už držiteľom.',
    terminationHint:
      'Zaznamenajte ukončenie po tom, čo ste zmluvu vypovedali a vozidlo bolo vrátené (dobrovoľne alebo prostredníctvom súdneho exekútora), alebo ak ste sa s kupujúcim dohodli na ukončení predaja. Ešte 15 dní po vrátení si kupujúci môže vozidlo ponechať alebo ho spätne kúpiť (čl. 9.7). Platobné výzvy a upomienky sa zastavia. Tento krok nie je možné vrátiť.',
    reasonRepossessed: 'Predávajúci si po výpovedi vzal vozidlo späť (revendication)',
    settlement:
      'RAHTIS nepočíta vyúčtovanie ani DPH pri odobratí. Podľa čl. 9.5 sa hodnota vráteného vozidla (dohodnutá alebo určená znalcom) započíta proti pohľadávke predávajúceho; prípadný prebytok sa kupujúcemu vyplatí do 15 dní. DPH: predávajúci vystaví dobropis a obe strany opravia DPH a odpočet – skôr ako budete konať, dajte si postup potvrdiť miestnym účtovníkom (expert-comptable). Spory rozhodujú súdy.',
  },
  hu: {
    intro:
      'Adja el saját járművét részletre ellenőrzött fuvarozónak, vagy vásároljon járművet részletre. A RAHTIS elkészíti a luxemburgi jog szerinti, tulajdonjog-fenntartásos adásvételi szerződést (vente à tempérament avec réserve de propriété) francia nyelven, a fizetési ütemtervet, valamint a számlákat és fizetési felszólításokat az eladó nevében; a vevő közvetlenül az eladó számlájára fizet. Luxemburgban nincs külön törvény a vállalkozások közötti részletvételről: az alapértelmezett határok szerződéses feltételek.',
    introSeller:
      'Adjon el járművet részletre ellenőrzött fuvarozónak. Adja hozzá az eladni kívánt járművet; ellenőrizzük az adatait, és jóváhagyás után közzéteheti a hirdetést. A RAHTIS elkészíti a luxemburgi jog szerinti szerződést (réserve de propriété), a fizetési ütemtervet és a számlákat az eladó nevében. A PDF-számla a vevő hozzájárulásával érvényes (a szerződés 4.2. pontja). Az alapértelmezett határok szerződéses feltételek, nem jogszabályi előírások.',
    notAllowed:
      'Részletre bármely, a RAHTIS-ban regisztrált, ellenőrzött luxemburgi cég értékesíthet járművet; a vevő mindig közösségi engedéllyel (licence communautaire) rendelkező, ellenőrzött luxemburgi fuvarozó. Az eladást a cég fő felhasználója végzi.',
    contract: 'Adásvételi szerződés tulajdonjog-fenntartással (PDF, francia nyelven)',
    nextSteps:
      'Az átadás előtt: a tulajdonjog-fenntartási kikötést tartalmazó szerződést mindkét fél az átadás előtt írásban aláírta (különben a kikötés nem köti a csődvagyont, Kereskedelmi Törvénykönyv – Code de commerce – 567-1. cikk), és az átadás időpontját a szállítási jegyzőkönyv (procès-verbal de livraison) rögzíti; az első számla ki van fizetve (előleg és a teljes vételár 17%-os áfája); a vevő az SNCA-nál saját nevére, üzembentartóként (détenteur) helyezi forgalomba a járművet; hatályos a vevő kötelező gépjármű-felelősségbiztosítása (RC) és egy casco, amely az eladót tulajdonosként és kedvezményezettként tünteti fel; a járműben tartják a közösségi engedély (licence communautaire) hitelesített másolatát.',
    invoiceNote:
      'A RAHTIS az eladó nevében elkészíti a teljes vételárra szóló, 17%-os áfát (TVA) tartalmazó számlát. A PDF-számla csak a vevő hozzájárulásával érvényes, amelyet a szerződés 4.2. pontja tartalmaz; a vállalkozások közötti Peppol e-számlázás Luxemburgban még nem kötelező. A havi dokumentumok fizetési felszólítások (demande de paiement), nem számlák, és nem tüntetnek fel áfát; a kamat külön tételként, mentes hitelként szerepel (áfatörvény 44. cikk – nem megerősített; egyeztessen könyvelővel). A késedelmi kamat felszólítás nélkül, az esedékességet követő naptól a kereskedelmi ügyletekre vonatkozó törvényes kamatlábbal fut (2004. április 18-i törvény), plusz 40 € átalány.',
    thresholdsText:
      'A szerződés 9.1. pontja (szerződéses feltétel – a luxemburgi jog nem határoz meg határt) szerint az eladó csak akkor léphet, ha legalább két (nem feltétlenül egymást követő) részlet részben vagy egészben kifizetetlen, és a hátralék eléri legalább a(z) {tenth} összeget (az áfás teljes vételár 10%-a; 5%, ha a futamidő három évnél hosszabb), vagy ha az utolsó részlet vagy a teljes fennmaradó összeg kifizetetlen. Ebben az ügyletben ehhez szükséges lejárt részletek száma: {needed}. Az eladónak ezután legalább 15 napos fizetési határidőt tartalmazó írásbeli hivatalos felszólítást (mise en demeure) kell küldenie.',
    thresholdTitle: 'Elérte a szerződéses késedelmi határt: {plate}',
    threshold:
      'A lejárt részletek elérik a szerződés 9.1. pontja szerinti határt. Ez csak a következő lépést teszi lehetővé: küldjön a vevőnek ajánlott levélben vagy átvételi visszaigazolással kért e-mailben írásbeli hivatalos felszólítást (mise en demeure, Ptk. 1139. és 1146. cikk) legalább 15 napos fizetési határidővel, közölve, hogy ezt követően felmondja a szerződést vagy követeli a teljes fennmaradó összeget. Csak ha a határidő fizetés nélkül telik el, követelheti a fennmaradó összeget, vagy mondhatja fel a szerződést írásbeli értesítéssel a kifejezett bontó kikötés (clause résolutoire, Ptk. 1184. cikk) alapján, és követelheti vissza a járművet. A jármű csak önként vagy végrehajtó (huissier de justice) által végrehajtott bírósági határozattal kerül vissza. Ne vigye el saját maga a járművet, és ne tiltsa le távolról.',
    checkBefore: [
      'A tulajdonjog-fenntartási kikötést (5.1. pont) tartalmazó szerződést mindkét fél az átadás előtt írásban aláírta – a később kikötött záradék nem köti a vevő csődvagyonát (Code de commerce 567-1. cikk, 2000. március 31-i törvény).',
    ],
    checkRegister:
      'A jármű az SNCA-nál (Société nationale de circulation automobile) a vevő nevére, üzembentartóként (détenteur), a vevő rendszámával van forgalomba helyezve. Az eladót nem jegyzik be; a tulajdonjog a szerződésen alapul. A teljes kifizetésig az eladó megtartja a forgalomba helyezéshez és a közlekedéshez nem szükséges okmányokat (pl. a megfelelőségi tanúsítványt – az SNCA eljárása nem megerősített). A járműben tartják a közösségi engedély hitelesített másolatát és a szerződés egy példányát.',
    checkInsurance:
      'A vevő megkötötte a kötelező gépjármű-felelősségbiztosítást (assurance RC, 2003. április 16-i törvény) és egy cascót, amely az eladót tulajdonosként és kedvezményezettként tünteti fel; a biztosító írásban megerősítette, hogy a kártérítést az eladónak fizeti, és értesíti az eladót a díjtartozásokról.',
    rateHint:
      '0 = kamatmentes. A külön, éves kamatlábként kikötött és külön tételként számlázott kamat mentes hitel (áfatörvény 44. cikk – nem megerősített; egyeztessen könyvelőjével, expert-comptable). A vételárba épített kamatra 17%-os áfa vonatkozik.',
    legalNoticeExtra:
      'A mintát a platform készítette, és luxemburgi ügyvéd (avocat) nem vizsgálta át. A visszavételkori áfa az eladó könyvelőjének (expert-comptable) feladata.',
    listingNote:
      'Luxemburg: a RAHTIS nem számítja ki a jármű visszaadásakor felmerülő áfát – kérdezzen helyi könyvelőt (expert-comptable). A tulajdonjog-fenntartási kikötést tartalmazó szerződést az átadás előtt alá kell írni.',
    afterPaid:
      'A tulajdonjog automatikusan átszállt a vevőre, amikor az utolsó fizetés beérkezett az eladó számlájára; az eladó 7 napon belül ezt írásban megerősíti, és átadja a nála maradt okmányokat. Az SNCA-nál a forgalomba helyezés nem változik – a vevő már az üzembentartó.',
    terminationHint:
      'Az adásvétel megszűnését akkor rögzítse, miután felmondta a szerződést, és a járművet visszaadták (önként vagy a végrehajtó útján), vagy ha a vevővel megállapodtak az adásvétel megszüntetéséről. A visszaadást követő 15 napig a vevő még megtarthatja vagy visszavásárolhatja a járművet (9.7. pont). A fizetési felszólítások és az emlékeztetők leállnak. A művelet nem vonható vissza.',
    reasonRepossessed: 'Az eladó a felmondás után visszavette a járművet (revendication)',
    settlement:
      'A RAHTIS nem számítja ki sem az elszámolást, sem a visszavételkori áfát. A 9.5. pont szerint a visszaadott jármű (megállapodott vagy szakértő által megállapított) értékét beszámítják az eladó követelésébe; az esetleges többletet 15 napon belül kifizetik a vevőnek. Áfa: az eladó jóváíró számlát állít ki, és mindkét fél helyesbíti az áfát és a levonást – mielőtt lépne, erősíttesse meg az eljárást helyi könyvelővel (expert-comptable). A jogvitákban a bíróságok döntenek.',
  },
};
