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
      'Prodejte vlastní vozidlo na splátky ověřenému dopravci, nebo si vozidlo na splátky kupte. RAHTIS připraví kupní smlouvu s výhradou vlastnického práva podle lucemburského práva (vente à tempérament avec réserve de propriété) ve francouzštině, splátkový kalendář a faktury a platební výzvy jménem prodávajícího; kupující platí přímo na účet prodávajícího. Lucembursko nemá zvláštní zákon o prodeji na splátky mezi podnikateli: výchozí limity jsou smluvní podmínky.',
    introSeller:
      'Prodejte vozidlo na splátky ověřenému dopravci. Přidejte vozidlo, které chcete prodat; zkontrolujeme jeho údaje a po schválení můžete zveřejnit inzerát. RAHTIS připraví smlouvu podle lucemburského práva (réserve de propriété), splátkový kalendář a faktury jménem prodávajícího. Faktura v PDF je platná se souhlasem kupujícího (čl. 4.2 smlouvy). Výchozí limity jsou smluvní podmínky, nikoli zákon.',
    notAllowed:
      'Vozidla na splátky může prodávat každá ověřená lucemburská firma registrovaná v RAHTIS; kupujícím je vždy ověřený lucemburský dopravce s licencí Společenství (licence communautaire). Prodej provádí hlavní uživatel firmy.',
    contract: 'Kupní smlouva s výhradou vlastnického práva (PDF, ve francouzštině)',
    nextSteps:
      'Před předáním: smlouvu s ujednáním o výhradě vlastnického práva podepíší obě strany písemně před předáním (jinak ujednání nezavazuje konkurzní podstatu, obchodní zákoník – Code de commerce – čl. 567-1) a okamžik předání se zaznamená v předávacím protokolu (procès-verbal de livraison); první faktura je zaplacena (akontace a 17% DPH z celé kupní ceny); kupující zaregistruje vozidlo u SNCA na své jméno jako provozovatel (détenteur); povinné ručení kupujícího (RC) a havarijní pojištění s prodávajícím jako vlastníkem a oprávněnou osobou jsou platné; ve vozidle je uložena ověřená kopie licence Společenství (licence communautaire).',
    invoiceNote:
      'RAHTIS připraví fakturu na celou kupní cenu se 17% DPH (TVA) jménem prodávajícího. Faktura v PDF je platná pouze se souhlasem kupujícího, uděleným v čl. 4.2 smlouvy; elektronická fakturace přes Peppol mezi podnikateli zatím v Lucembursku povinná není. Měsíční doklady jsou platební výzvy (demande de paiement), nikoli faktury, a DPH neuvádějí; úrok je na samostatném řádku jako úvěr osvobozený od daně (zákon o DPH, čl. 44 – nepotvrzeno; ověřte u účetního). Úrok z prodlení běží bez upomínky ode dne následujícího po splatnosti v zákonné sazbě pro obchodní transakce (zákon z 18. dubna 2004) a k tomu paušálních 40 €.',
    thresholdsText:
      'Podle čl. 9.1 smlouvy (smluvní podmínka – lucemburské právo žádný limit nestanoví) může prodávající jednat, jen pokud jsou zcela nebo zčásti nezaplaceny alespoň dvě splátky (nemusí jít po sobě) a dlužná částka dosahuje alespoň {tenth} (10 % celkové ceny včetně DPH; 5 %, je-li doba splácení delší než tři roky), nebo pokud je nezaplacena poslední splátka či celý zbytek. V tomto obchodě je potřeba splátek v prodlení: {needed}. Prodávající pak musí zaslat písemnou výzvu (mise en demeure) s lhůtou k zaplacení alespoň 15 dnů.',
    thresholdTitle: 'Dosažen smluvní limit prodlení: {plate}',
    threshold:
      'Splátky v prodlení dosahují limitu podle čl. 9.1 smlouvy. Ten umožňuje pouze další krok: zaslat kupujícímu doporučeným dopisem nebo e-mailem s potvrzením o přijetí písemnou výzvu (mise en demeure, občanský zákoník čl. 1139 a 1146) s lhůtou k zaplacení alespoň 15 dnů a s upozorněním, že poté smlouvu ukončíte nebo budete požadovat celý zbytek. Teprve pokud lhůta marně uplyne, můžete požadovat zbytek, nebo smlouvu ukončit písemným oznámením podle výslovného rozvazovacího ujednání (clause résolutoire, občanský zákoník čl. 1184) a požadovat vrácení vozidla. Vozidlo se vrací jen dobrovolně, nebo na základě soudního rozhodnutí, které vykoná soudní exekutor (huissier de justice). Nepřebírejte vozidlo svépomocí a neblokujte ho na dálku.',
    checkBefore: [
      'Smlouvu s ujednáním o výhradě vlastnického práva (čl. 5.1) podepsaly obě strany písemně před předáním – ujednání sjednané později nezavazuje konkurzní podstatu kupujícího (Code de commerce čl. 567-1, zákon z 31. března 2000).',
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
};
