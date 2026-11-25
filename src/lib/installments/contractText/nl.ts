/**
 * Договор Нидерландов: «Huurkoopovereenkomst bedrijfsvoertuig» (25.11.2026).
 *
 * Текст — шаблон docs/equipment-sale/countries/nl.md, раздел 5, версия 0.1
 * (черновик, нидерландским адвокатом и belastingadviseur не проверен — об этом
 * сторонам сказано в кабинете). Юридический текст перенесён дословно;
 * подставлены только данные сделки. Чего в RAHTIS нет (VIN, дата первой
 * регистрации, номер Eurovergunning, представитель, условия страховки, место
 * подписания), — строки для заполнения от руки; где шаблон даёт выбор,
 * который платформа не знает, — варианты с отметкой «( )».
 *
 * Даты — «дд.мм.гггг», как в договорах других стран (в NL чаще пишут
 * «дд-мм-гггг», но и точки понятны); суммы — «€ 12.345,67» (nl-NL).
 *
 * Решения:
 *   · только обычный НДС 21 %: варианты B–D п. 4.2 не печатаются;
 *   · п. 4.2 — PDF-счета с согласия покупателя (Wet OB art. 35b): так в
 *     шаблоне; статья 5 (оговорка о собственности) не может быть удалена
 *     (BW 7:86 lid 3 и 5) — она печатается всегда;
 *   · huurkoop — только если хоть один взнос позже трёх месяцев после
 *     передачи (7:84 lid 3 a). При сроке до трёх месяцев ссылки на титул 7.2B
 *     формально неверны; платформа об этом предупреждает в кабинете (текст
 *     страны), текст договора не меняет — решение 25.11.2026;
 *   · пороги п. 9.1 — договорные (по образцу 7:77): два месяца просрочки;
 *   · территория — страны ЕЭЗ и Швейцария; подсудность — по месту продавца.
 */
import type { ContractPdfInput } from '../ContractPdf.tsx';
import { BLANK, h, kv, li, LONG_BLANK, p, sub, type ContractBlock, type ContractDocument } from './blocks.ts';

/** Сумма в нидерландском виде «€ 12.345,67» — как её уже печатает nl-NL, без изменений. */
const eur = (money: string) => money.replace(/\s+/g, ' ').trim();
/** Число без знака евро — для таблиц с «€» в шапке. */
const bareEur = (money: string) => money.replace(/[\s  ]*€[\s  ]*/g, '').trim();
const DATE_BLANK = '__.__.____';

function party(label: string, x: ContractPdfInput['seller'], extra?: string): string[] {
  return [
    label,
    x.name,
    `Gevestigd te: ${x.address || LONG_BLANK}`,
    `KVK-nummer: ${x.businessId}`,
    `Btw-identificatienummer: ${BLANK}`,
    `Ondernemer voor de omzetbelasting: ${x.vatRegistered ? 'ja' : 'nee'}`,
    ...(extra ? [extra] : []),
    `Rechtsgeldig vertegenwoordigd door: ${LONG_BLANK}`,
    `Telefoon: ${x.phone || BLANK} · E-mail: ${x.email || BLANK}`,
  ];
}

export function nlContractText(d: ContractPdfInput): ContractDocument {
  const n = d.months;
  const first = d.plan[0];
  const last = d.plan[d.plan.length - 1];
  const regular = d.plan.slice(0, -1);
  const equal = regular.every((x) => x.principal === first.principal);
  const interestTotal = d.price.interestTotal ? eur(d.price.interestTotal) : null;

  const regularLine =
    regular.length === 0
      ? null
      : regular.length === 1
        ? `Termijn 1: ${eur(first.principal)}, te voldoen op ${first.due}.`
        : equal
          ? `Termijnen 1–${n - 1}: elk ${eur(first.principal)}, te voldoen op de ${d.dueDay}e van iedere maand, voor het eerst op ${first.due}.`
          : `Termijnen 1–${n - 1}: volgens het afbetalingsplan (bijlage 1), te voldoen op de ${d.dueDay}e van iedere maand, voor het eerst op ${first.due}.`;

  const main: ContractBlock[] = [
    { kind: 'title', text: 'HUURKOOPOVEREENKOMST BEDRIJFSVOERTUIG' },
    { kind: 'notice', text: 'DE EIGENDOM VAN HET VOERTUIG GAAT PAS OP DE KOPER OVER WANNEER DE KOOPPRIJS VOLLEDIG IS BETAALD.' },
    { kind: 'meta', text: `Overeenkomst nr. ${d.number} · Datum ${d.date}` },

    h('1. Partijen'),
    {
      kind: 'parties',
      left: party('Verkoper', d.seller),
      right: party('Koper', d.buyer, `Recht op aftrek van voorbelasting: ( ) ja ( ) nee · Eurovergunning nr. ${BLANK}`),
    },
    p('Hierna: „Verkoper” en „Koper”, gezamenlijk: „Partijen”.'),
    p('Verkoper is kredietgever in de zin van artikel 7:84 van het Burgerlijk Wetboek (BW); een derde is bij de financiering niet betrokken.'),
    p('Koper verklaart deze overeenkomst aan te gaan in de uitoefening van zijn beroep of bedrijf.'),
    p('Partijen komen als volgt overeen:'),

    h('2. Het voertuig'),
    kv('Voertuig', d.vehicle.make),
    kv('Kenteken', d.vehicle.plate),
    kv('Voertuigidentificatienummer (VIN)', LONG_BLANK),
    kv('Datum eerste toelating', DATE_BLANK),
    kv('Kilometerstand bij het sluiten van de overeenkomst', d.vehicle.odometer),
    kv('Toebehoren', `( ) geen toebehoren  ( ) ${LONG_BLANK}`),
    kv('Rechten van derden', `( ) geen  ( ) omschrijving: ${BLANK}`),
    p('2.1 Verkoper verklaart dat hij eigenaar is van het voertuig en de toebehoren, dat daarop geen eigendomsvoorbehoud, pandrecht, beslag of ander recht van een derde rust dat hiervoor niet is vermeld, en dat hij bevoegd is het voertuig op de voorwaarden van deze overeenkomst te verkopen. Verkoper legt vóór ondertekening de kentekencard en een actueel uittreksel uit het kentekenregister aan Koper over.'),
    p('2.2 Het voertuig is gebruikt en wordt verkocht in de staat die is beschreven in het afleveringsrapport (bijlage 2). Koper dient Verkoper binnen bekwame tijd nadat hij een gebrek heeft ontdekt of redelijkerwijs had behoren te ontdekken, schriftelijk daarvan kennis te geven (artikel 7:23 BW).'),

    h('3. Aflevering'),
    p(`3.1 Wijze van aflevering: ( ) afhalen bij Verkoper  ( ) bezorging door Verkoper op het adres ${BLANK}. Datum van aflevering: ${d.handover}.`),
    p('3.2 Het voertuig wordt pas afgeleverd wanneer'),
    li('1. deze overeenkomst door beide Partijen is ondertekend;'),
    li('2. de eerste factuur (artikel 4.2) is bijgeschreven op de rekening van Verkoper;'),
    li('3. Koper heeft aangetoond dat met ingang van de dag van aflevering een WA-verzekering als bedoeld in artikel 7.1 en een cascoverzekering als bedoeld in artikel 7.2 van kracht zijn; en'),
    li('4. de kentekencard en de tenaamstellingscode tegen ondertekening van het afleveringsrapport aan Koper worden overhandigd, zodat Koper het voertuig overeenkomstig artikel 5.2 op zijn naam kan laten stellen.'),
    p('3.3 Bij aflevering inspecteren Partijen het voertuig gezamenlijk en ondertekenen zij het afleveringsrapport (bijlage 2), waarin datum en tijdstip van aflevering worden vermeld. Het voertuig is vanaf de aflevering voor risico van Koper.'),

    h('4. Prijs en betaling'),
    sub('4.1 Prijs (€)'),
    kv('Koopprijs voertuig (exclusief btw)', bareEur(d.price.net)),
    kv('Toebehoren, gespecificeerd en geprijsd (exclusief btw)', '–'),
    kv(`Omzetbelasting ${d.vatPercent}% over ${bareEur(d.price.net)}`, bareEur(d.price.vat)),
    kv('Contante prijs (inclusief btw)', bareEur(d.price.gross), true),
    kv('Aanbetaling, verschuldigd vóór aflevering (omvat de volledige btw van de koop)', bareEur(d.price.downGross)),
    kv('Kredietsom: restant koopprijs (exclusief btw; artikel 7:84 lid 3 onder e BW)', bareEur(d.price.rest)),
    kv('Kredietvergoeding: afzonderlijk verschuldigde rente (artikel 4.4)', interestTotal ?? 'geen rente'),
    kv(`Totale koopprijs (aanbetaling en termijnen 1–${n} tezamen; exclusief de afzonderlijk verschuldigde rente)`, bareEur(d.price.gross), true),
    p('In deze overeenkomst zijn de contante prijs en de totale koopprijs bedragen inclusief omzetbelasting. Omdat de rente afzonderlijk wordt betaald, zijn de contante prijs en de totale koopprijs gelijk.'),

    sub('4.2 Factuur en omzetbelasting'),
    p('Verkoper reikt ter zake van de levering van het voertuig één factuur uit over de volledige koopprijs met afzonderlijke vermelding van de omzetbelasting. De aanbetaling, die de volledige omzetbelasting van de koop omvat, is verschuldigd vóór aflevering. De afgifte van het voertuig op grond van deze huurkoopovereenkomst is een levering in de zin van artikel 3, eerste lid, onderdeel b, van de Wet op de omzetbelasting 1968; de omzetbelasting over de volledige koopprijs wordt verschuldigd overeenkomstig artikel 13 van die wet.'),
    p('Koper aanvaardt dat facturen en termijnnota’s elektronisch in pdf-formaat worden uitgereikt (artikel 35b, eerste lid, Wet op de omzetbelasting 1968). Zodra elektronische facturering in een gestructureerd formaat wettelijk verplicht wordt, worden facturen in dat formaat uitgereikt; Koper draagt zorg voor de ontvangst daarvan.'),

    sub('4.3 Termijnen'),
    p(`Looptijd ${n} maanden. Aantal termijnen ${n}.`),
    ...(regularLine ? [p(regularLine)] : []),
    p(`Slottermijn ${n}: ${eur(last.principal)}, te voldoen op ${last.due}.`),
    p(`De termijnen omvatten geen omzetbelasting, omdat de volledige omzetbelasting van de koop in rekening is gebracht op factuur nr. ${d.firstInvoiceNumber ?? BLANK}. Termijnnota’s zijn geen facturen in de zin van artikel 35a van de Wet op de omzetbelasting 1968 en vermelden geen omzetbelasting.`),
    p('Plan van regelmatige afbetaling: bijlage 1 (artikel 7:86 lid 3 BW).'),
    p('Partijen komen uitdrukkelijk overeen dat de kredietsom in de hiervoor vermelde termijnen wordt voldaan; de vervaldagen gelden als de overeengekomen uiterste dagen van betaling.'),

    sub('4.4 Rente (kredietvergoeding)'),
    p(
      d.ratePercent
        ? `Naast de levering van het voertuig verleent Verkoper Koper krediet. Over de telkens openstaande kredietsom is vanaf de dag van aflevering een vaste rente van ${d.ratePercent}% per jaar verschuldigd. De rente wordt per dag berekend (werkelijk aantal dagen / 365), afzonderlijk bij iedere termijn in rekening gebracht en tegelijk met die termijn voldaan. Bij betaling volgens het afbetalingsplan bedraagt de rente in totaal ${interestTotal ?? BLANK} (bijlage 1). De kredietverlening is vrijgesteld van omzetbelasting op grond van artikel 11, eerste lid, onderdeel j, onder 1°, van de Wet op de omzetbelasting 1968.`
        : 'Over de kredietsom is geen rente verschuldigd.',
    ),
    p('Koper is geen andere rente, kosten of vergoedingen verschuldigd dan in deze overeenkomst vermeld.'),

    sub('4.5 Verzuim en wettelijke handelsrente'),
    p('De vervaldagen zijn fatale termijnen: Koper is zonder ingebrekestelling in verzuim wanneer hij niet uiterlijk op de vervaldag betaalt (artikel 6:83 onder a BW). Over het achterstallige bedrag is Koper vanaf de dag na de vervaldag tot de dag van volledige betaling de wettelijke handelsrente verschuldigd (artikelen 6:119a en 6:120 lid 2 BW). Is de rente volgens artikel 4.4 hoger, dan loopt die rente tijdens het verzuim door.'),

    sub('4.6 Vervroegde aflossing'),
    p('Koper is te allen tijde bevoegd de kredietsom geheel of gedeeltelijk vervroegd af te lossen. Rente volgens artikel 4.4 is slechts verschuldigd tot de dag van ontvangst van de betaling. Een vergoeding voor vervroegde aflossing is niet verschuldigd. Een gedeeltelijke vervroegde aflossing wordt in mindering gebracht op de laatst vervallende termijnen, tenzij Koper anders aangeeft.'),

    sub('4.7 Overige kosten'),
    p('Bij verzuim is Koper een vergoeding voor buitengerechtelijke incassokosten verschuldigd van ten minste € 40 (artikel 6:96 lid 4 BW), en voor het overige de redelijke kosten ter verkrijging van voldoening buiten rechte. Koper draagt daarnaast de noodzakelijke kosten van terugneming, vervoer, taxatie en verkoop van het voertuig in de gevallen van artikel 9. De kosten van de tenaamstelling draagt Koper. Andere kosten worden niet in rekening gebracht.'),

    sub('4.8 Toerekening van betalingen'),
    p('Betalingen van Koper worden uitsluitend toegerekend op vorderingen uit deze overeenkomst, en wel eerst op de kosten, vervolgens op de vervallen rente en ten slotte op de termijnen, te beginnen met de oudste (artikel 6:44 BW).'),

    h('5. Eigendomsvoorbehoud, tenaamstelling en gebruik'),
    p('5.1 Verkoper behoudt zich de eigendom van het voertuig en de toebehoren voor totdat de totale koopprijs en de rente volgens artikel 4.4 volledig zijn voldaan (artikel 3:92 BW; huurkoop in de zin van artikel 7:84 lid 3 onder b BW). Het voertuig wordt Koper in de macht gesteld (artikel 7:9 lid 3 BW). De eigendom gaat van rechtswege op Koper over op de dag waarop de laatste verschuldigde betaling op de rekening van Verkoper is bijgeschreven. De eigendomsovergang is niet afhankelijk van de voldoening van andere vorderingen dan die uit deze overeenkomst.'),
    p('5.2 Koper wordt houder van het voertuig in de zin van artikel 1, eerste lid, onderdeel p, onder 1°, van de Wegenverkeerswet 1994. Verkoper overhandigt Koper bij aflevering de kentekencard en de tenaamstellingscode (artikel 26, eerste lid, Kentekenreglement). Koper verzoekt de Dienst Wegverkeer (RDW) uiterlijk binnen een week na aflevering om tenaamstelling op zijn naam (artikel 26, tweede lid, Kentekenreglement) en zendt Verkoper binnen die termijn een bewijs daarvan. Partijen erkennen dat de tenaamstelling op naam van Koper geen bewijs van eigendom is. De motorrijtuigenbelasting en alle overige lasten van het voertuig komen voor rekening van Koper.'),
    p('5.3 Koper draagt er zorg voor dat het voertuig vóór het eerste gebruik in het beroepsgoederenvervoer is opgenomen in het voertuigregister van de NIWO en dat zich in het voertuig een gewaarmerkte kopie (vergunningbewijs) van zijn Eurovergunning bevindt (artikel 2.5 Wet wegvervoer goederen). Het voertuig staat uitsluitend ter beschikking van Koper.'),
    p('5.4 Zolang de eigendom niet is overgegaan, is het Koper zonder voorafgaande schriftelijke toestemming van Verkoper niet toegestaan'),
    li('1. het voertuig te verkopen, te ruilen, te schenken of anderszins te vervreemden;'),
    li('2. het voertuig te verpanden of anderszins te bezwaren;'),
    li('3. het voertuig te verhuren, uit te lenen of anderszins het gebruik of de macht daarover aan een derde af te staan (artikel 7:87 lid 3 BW);'),
    li('4. het voertuig in een andere staat te laten registreren of het kenteken te laten schorsen of de tenaamstelling te laten vervallen;'),
    li('5. de inrichting of gedaante van het voertuig te veranderen (artikel 7:87 lid 3 BW), waaronder wijzigingen die een nieuwe keuring vereisen;'),
    li('6. het voertuig of de toebehoren met andere zaken te verbinden of toebehoren te verwijderen om deze aan een ander over te dragen;'),
    li('7. de kentekencard of de tenaamstellingscode aan een derde af te geven of mee te delen.'),
    p('Het besturen van het voertuig in het eigen vervoer van Koper door werknemers van Koper of door aan hem ter beschikking gestelde chauffeurs geldt niet als afstaan van het gebruik in de zin van onderdeel 3.'),
    p('5.5 Koper mag het voertuig in zijn eigen vervoer gebruiken binnen het overeengekomen gebied: de lidstaten van de EER en Zwitserland. Gebruik buiten dat gebied vereist voorafgaande schriftelijke toestemming van Verkoper.'),
    p('5.6 Wordt beslag gelegd op het voertuig, wordt het in beslag genomen of maakt een derde anderszins aanspraak op het voertuig, dan wijst Koper op de eigendom van Verkoper en stelt hij Verkoper onverwijld schriftelijk in kennis onder toezending van de stukken. Hetzelfde geldt bij een aanvraag tot faillietverklaring of surseance van betaling van Koper. De kosten van noodzakelijk verweer van Verkoper komen voor rekening van Koper, voor zover zij niet op de derde worden verhaald.'),

    h('6. Onderhoud en keuringen'),
    p(`6.1 Onderhoud is niet in de koopprijs begrepen. ( ) Partijen sluiten een afzonderlijke onderhoudsovereenkomst (bijlage 4), op grond waarvan Verkoper het voertuig tweemaal per jaar onderhoudt. Het onderhoud omvat het verversen van motor- en versnellingsbakolie met filters en het uitlezen van foutcodes. De prijs bedraagt € ${BLANK} (exclusief btw) per beurt en wordt na uitvoering vermeerderd met btw gefactureerd.`),
    p('6.2 Alle overige kosten van gebruik en onderhoud van het voertuig, waaronder reparaties, banden, ruiten, remmen, brandstof, AdBlue, tol en reiniging, komen voor rekening van Koper.'),
    p('6.3 Koper houdt het voertuig in goede staat, gebruikt het overeenkomstig zijn bestemming (artikel 7:87 lid 2 BW) en meldt Verkoper onverwijld schade en gebreken die de waarde van het voertuig aanmerkelijk kunnen verminderen.'),
    p('6.4 Koper laat de wettelijk voorgeschreven periodieke keuringen (APK) tijdig uitvoeren en zendt Verkoper het keuringsrapport via de dienst RAHTIS of anderszins schriftelijk toe.'),
    p('6.5 Inspectierecht van Verkoper: Verkoper is bevoegd het voertuig om de ( ) twee ( ) drie maanden op een vooraf afgesproken tijdstip op het bedrijfsadres van Koper te inspecteren. Van de inspectie wordt een rapport opgemaakt.'),

    h('7. Verzekeringen'),
    p('7.1 Koper sluit als houder van het voertuig een verzekering tegen wettelijke aansprakelijkheid als bedoeld in de Wet aansprakelijkheidsverzekering motorrijtuigen (WA-verzekering) en houdt deze gedurende de gehele looptijd van deze overeenkomst in stand (artikel 2, eerste en tweede lid onder a, WAM).'),
    p(`7.2 Koper sluit voor zijn rekening een cascoverzekering die ten minste aanrijdings-, brand-, diefstal- en vandalismeschade dekt, met een eigen risico van ten hoogste € ${BLANK}, en houdt deze in stand tot de eigendom is overgegaan. In de polis wordt Verkoper als eigenaar en begunstigde vermeld. Koper overhandigt Verkoper vóór aflevering een schriftelijke bevestiging van de verzekeraar dat uitkeringen voor het voertuig aan Verkoper worden gedaan en dat de verzekeraar Verkoper informeert over premieachterstand en beëindiging van de verzekering.`),
    p('7.3 Tenietgaan, verlies of beschadiging van het voertuig laat de betalingsverplichting van Koper onverlet. Een aan Verkoper betaalde verzekeringsuitkering wordt als vervroegde aflossing volgens artikel 4.6 op de vorderingen uit deze overeenkomst in mindering gebracht en uitsluitend daarvoor gebruikt. Een overschot wordt onverwijld aan Koper uitbetaald.'),

    h('8. Plaatsbepaling'),
    p('8.1 Gedurende de looptijd is in het voertuig een door Verkoper ingebouwd of goedgekeurd volgsysteem aanwezig. Koper verwijdert het systeem niet en belemmert de werking ervan niet.'),
    p('8.2 Verkoper ziet uitsluitend de kilometerstand en of het voertuig zich binnen het overeengekomen gebied (artikel 5.5) bevindt. De precieze locatie wordt aan Verkoper slechts getoond indien'),
    li('1. aangifte is gedaan van diefstal of verduistering van het voertuig;'),
    li('2. het voertuig zich zonder toestemming van Verkoper langer dan 24 uur buiten het overeengekomen gebied heeft bevonden; of'),
    li('3. de voorwaarden van artikel 9.1 zijn vervuld of de overeenkomst is ontbonden.'),
    p('8.3 Verkoper is verwerkingsverantwoordelijke voor de locatiegegevens. De gegevens worden verwerkt ter bescherming van de eigendom van Verkoper op grond van diens gerechtvaardigd belang (artikel 6, eerste lid, onder f, van Verordening (EU) 2016/679). Verkoper gebruikt de locatiegegevens niet om arbeidstijd, rijgedrag of andere prestaties of gedragingen van chauffeurs te controleren. Iedere raadpleging van de precieze locatie wordt met de reden vastgelegd en binnen 3 dagen aan Koper meegedeeld, tenzij de mededeling de opsporing van een strafbaar feit zou belemmeren. Precieze locatiegegevens worden na 30 dagen verwijderd of, indien zij op grond van artikel 8.2 zijn geraadpleegd, zodra de zaak is afgehandeld.'),
    p('8.4 Verkoper stelt voor de chauffeurs de informatie op als bedoeld in artikel 14 van Verordening (EU) 2016/679; Koper verstrekt deze vóór aflevering aan zijn chauffeurs. Koper is als werkgever verantwoordelijk voor de naleving van de regels inzake de bescherming van persoonsgegevens van werknemers en, voor zover vereist, voor het verkrijgen van instemming van de ondernemingsraad.'),
    p('8.5 ( ) In het voertuig kan een op afstand bedienbare startonderbreker worden ingebouwd. Deze mag uitsluitend worden geactiveerd terwijl het voertuig stilstaat en alleen indien (a) de politie daarom verzoekt of daarmee instemt na aangifte van diefstal van het voertuig, of (b) Koper daarmee op dat moment schriftelijk instemt. De startonderbreker wordt niet gebruikt om betaling af te dwingen of het voertuig terug te nemen; terugneming geschiedt uitsluitend volgens artikel 9.'),

    h('9. Betalingsachterstand, tekortkoming en terugneming'),
    p('9.1 Wegens een betalingsachterstand kan Verkoper slechts gebruikmaken van de bevoegdheden van artikel 9.2 indien'),
    li('1. Koper ten minste twee maanden achterstallig is in de betaling van een vervallen termijnbedrag, dan wel in verzuim is met de slottermijn of met het gehele nog verschuldigde restant; en'),
    li('2. Verkoper Koper schriftelijk in gebreke heeft gesteld onder vermelding van het achterstallige bedrag en een termijn van ten minste veertien dagen om dit te voldoen, met de mededeling dat hij na het verstrijken van die termijn de overeenkomst zal ontbinden of het gehele restant zal opeisen, en Koper binnen die termijn niet volledig heeft betaald.'),
    p('9.2 Indien de voorwaarden van artikel 9.1 zijn vervuld, kan Verkoper bij schriftelijke verklaring naar zijn keuze'),
    li('1. het gehele nog openstaande restant van de kredietsom onmiddellijk opeisen; over de periode na opeising is geen rente volgens artikel 4.4 verschuldigd, maar wettelijke handelsrente volgens artikel 4.5; of'),
    li('2. de overeenkomst ontbinden (artikel 6:265 en 6:267 BW) en afgifte van het voertuig vorderen (artikel 7:90 BW).'),
    p('9.3 Verkoper kan de overeenkomst eveneens ontbinden indien Koper een van de volgende verplichtingen wezenlijk niet nakomt en de tekortkoming niet binnen 14 dagen na een schriftelijke ingebrekestelling van Verkoper herstelt, tenzij herstel naar de aard van de tekortkoming niet mogelijk is:'),
    li('1. de verboden van artikel 5.4;'),
    li('2. de verplichtingen tot tenaamstelling en vergunningsregistratie van artikel 5.2 en 5.3;'),
    li('3. de verplichting de verzekeringen volgens de artikelen 7.1 en 7.2 in stand te houden, ongeacht de reden waarom de dekking is geëindigd of het voertuig niet meer dekt;'),
    li('4. de verplichting tot tijdige periodieke keuring (artikel 6.4);'),
    li('5. het verbod het volgsysteem te verwijderen of de werking ervan te belemmeren (artikel 8.1);'),
    li('6. de meldingsplicht van artikel 5.6.'),
    p('9.4 Na ontbinding geeft Koper het voertuig met toebehoren, sleutels, kentekencard, tenaamstellingscode en onderhoudsdocumenten onverwijld af aan Verkoper. Afgifte ingevolge de schriftelijke verklaring van Verkoper heeft de gevolgen van artikel 7:90 BW. Verkoper is niet bevoegd het voertuig zonder of tegen de wil van Koper tot zich te nemen. Geeft Koper het voertuig niet vrijwillig af, dan vordert Verkoper afgifte in rechte, zo nodig bij voorraad (artikel 7:91 BW) of in kort geding; de tenuitvoerlegging geschiedt door een gerechtsdeurwaarder (artikel 491 Wetboek van Burgerlijke Rechtsvordering). Na terugneming verzoekt Verkoper binnen een week om tenaamstelling op zijn naam.'),
    p('9.5 Na afgifte van het voertuig vindt tussen Partijen volledige verrekening plaats (artikel 7:92 BW). De waarde van het voertuig op het moment van afgifte wordt bepaald door een door Partijen gezamenlijk aangewezen onafhankelijke taxateur, tenzij Partijen schriftelijk een waarde overeenkomen; daarbij wordt mede rekening gehouden met de in deze overeenkomst vermelde contante prijs, de gebruiksduur en de staat van onderhoud. Ten gunste van Verkoper komen: de tot de ontbinding vervallen en onbetaalde termijnen, het nog niet vervallen restant van de kredietsom, de tot de afgifte verschuldigde rente volgens de artikelen 4.4 en 4.5, de kosten volgens artikel 4.7 en de schade die Verkoper door de ontbinding lijdt (artikel 6:277 BW). Daarop wordt de vastgestelde waarde van het voertuig in mindering gebracht. Is de waarde hoger dan de vordering van Verkoper, dan betaalt Verkoper het verschil binnen veertien dagen na de vaststelling aan Koper; Koper is bevoegd het voertuig onder zich te houden totdat dit bedrag is betaald of daarvoor zekerheid is gesteld (artikel 7:94 BW). Is de waarde lager, dan betaalt Koper het verschil. Iedere Partij behoudt de bevoegdheid de waarde van het voertuig door de rechter te laten vaststellen (artikel 7:92 lid 2 BW). Niets in deze overeenkomst strekt ertoe ten nadele van Koper af te wijken van artikel 7:92 BW.'),
    p('9.6 De gevolgen van de ontbinding voor de omzetbelasting worden bepaald overeenkomstig artikel 29 van de Wet op de omzetbelasting 1968. Verkoper reikt voor zover de maatstaf van heffing wordt verlaagd een creditnota uit met verwijzing naar de factuur van artikel 4.2; Koper corrigeert de in aftrek gebrachte omzetbelasting overeenkomstig het zevende lid van dat artikel. In de verrekening volgens artikel 9.5 wordt de omzetbelasting die Verkoper op grond van de creditnota terugontvangt, aan Koper gecrediteerd.'),
    p('9.7 Koper kan de ontbinding voorkomen door binnen de termijn van artikel 9.1 het achterstallige bedrag met rente en kosten te voldoen. Heeft Koper het voertuig na ontbinding afgegeven en voldoet hij binnen veertien dagen na de afgifte het totale op dat moment opeisbare achterstallige bedrag, dan geeft Verkoper het voertuig terug en wordt de ontbinding ongedaan gemaakt; bij herhaalde afgifte geldt dit slechts na betaling van tevens het restant van de kredietsom en de verschuldigde rente (artikel 7:95 BW).'),
    p('9.8 Geschillen over afgifte en verrekening worden beslecht door de bevoegde rechter. Er bestaat geen overheidsinstantie die de verrekening tussen Partijen vaststelt.'),
    p('9.9 Eindigt de koop doordat Verkoper het voertuig heeft teruggenomen of doordat Partijen de overeenkomst in onderling overleg hebben beëindigd, dan legt Verkoper dit onverwijld vast in de dienst RAHTIS. Vanaf die vastlegging worden via de dienst geen termijnnota’s en geen betalingsherinneringen meer opgesteld. De vastlegging laat de rechten en verplichtingen van Partijen onverlet; de verrekening volgens artikel 9.5 vindt tussen Partijen plaats.'),

    h('10. Gegevensdeling in de dienst RAHTIS'),
    p('10.1 Partijen komen overeen dat aan Verkoper in de dienst RAHTIS gedurende de looptijd de kilometerstand, de onderhouds-, gebreken-, inspectie- en keuringsgegevens van het voertuig, de betalingsstand en de locatie binnen de grenzen van artikel 8 worden getoond. Gegevens over vervoersopdrachten en opbrengsten van het voertuig worden aan Verkoper uitsluitend als maandoverzicht getoond en alleen indien Koper daarvoor in de dienst afzonderlijk toestemming heeft gegeven.'),
    p('10.2 Aivomaa Oy (RAHTIS) is geen partij bij deze overeenkomst. Zij stelt Partijen uitsluitend de berekening, de contract- en factuurdocumenten, betalingsherinneringen en meldingen ter beschikking. Zij verleent geen krediet of financiering, stelt zich niet borg en geeft geen garantie, ontvangt geen betalingen, int geen vorderingen en is niet aansprakelijk voor de verplichtingen van Partijen. Voor zover via de dienst facturen worden opgemaakt, geschiedt dit in naam en voor rekening van Verkoper (artikel 34c, eerste lid, Wet op de omzetbelasting 1968). Aivomaa Oy verstrekt geen juridisch of fiscaal advies. Zij verwerkt persoonsgegevens ten behoeve van Partijen overeenkomstig de gebruiksvoorwaarden van de dienst en de verwerkersovereenkomst.'),

    h('11. Slotbepalingen'),
    p('11.1 Verkoper kan zijn vorderingen uit deze overeenkomst, met de voorbehouden eigendom, overdragen aan een financiële instelling (artikel 7:88 lid 3 BW). De overdracht wordt Koper schriftelijk meegedeeld; na de mededeling kan Koper slechts bevrijdend betalen aan de nieuwe schuldeiser.'),
    p('11.2 Verklaringen en mededelingen op grond van deze overeenkomst geschieden schriftelijk of per e-mail aan de in artikel 1 vermelde e-mailadressen. Partijen delen wijzigingen van adres en e-mailadres onverwijld aan elkaar mee.'),
    p('11.3 Op deze overeenkomst is Nederlands recht van toepassing, in het bijzonder titel 7.2B van het Burgerlijk Wetboek.'),
    p('11.4 Geschillen worden in eerste aanleg beslecht door de bevoegde rechter in het arrondissement waar Verkoper is gevestigd, onverminderd artikel 108 lid 2 Wetboek van Burgerlijke Rechtsvordering en onverminderd de bevoegdheid van Verkoper een voorziening bij voorraad te vragen bij de voorzieningenrechter in het arrondissement waar het voertuig zich bevindt.'),
    p('11.5 Wijzigingen van deze overeenkomst zijn slechts geldig indien zij schriftelijk zijn overeengekomen.'),
    p('11.6 Indien een bepaling van deze overeenkomst nietig is of wordt vernietigd, blijven de overige bepalingen van kracht; Partijen vervangen de bepaling door een geldige bepaling die zoveel mogelijk aansluit bij doel en strekking van de oorspronkelijke bepaling.'),
    p('11.7 Deze overeenkomst wordt vóór de aflevering van het voertuig ondertekend, hetzij eigenhandig in twee gelijkluidende exemplaren, waarvan iedere Partij er één ontvangt, hetzij door beide Partijen met een gekwalificeerde elektronische handtekening, in welk geval iedere Partij het ondertekende elektronische document ontvangt (artikel 7:86 lid 1 en 2 BW).'),

    h('12. Ondertekening'),
    p(`Plaats en datum: ${LONG_BLANK}`),
    { kind: 'sign', left: [`Verkoper: ${d.seller.name}`, 'naam, functie'], right: [`Koper: ${d.buyer.name}`, 'naam, functie'] },
    p('Bijlagen: 1. Afbetalingsplan · 2. Afleveringsrapport · 3. Factuur volgens artikel 4.2 · 4. Onderhoudsovereenkomst · 5. Privacyinformatie voor chauffeurs'),
  ];

  const annexes: ContractBlock[] = [
    { kind: 'annex', text: 'Bijlage 1 – Afbetalingsplan' },
    { kind: 'meta', text: `Overeenkomst nr. ${d.number} · Voertuig ${d.vehicle.make}, VIN ${LONG_BLANK}` },
    {
      kind: 'table',
      head: ['Nr.', 'Vervaldag', 'Termijn (aflossing) €', 'Rente € (vrijgesteld van btw, art. 11 lid 1 onderdeel j 1° Wet OB 1968)', 'Te betalen €', 'Restant kredietsom na betaling €'],
      rows: [
        ['Aanbetaling', 'vóór aflevering', bareEur(d.price.downGross), '–', bareEur(d.price.downGross), bareEur(d.price.rest)],
        ...d.plan.map((r) => [String(r.n), r.due, bareEur(r.principal), bareEur(r.interest), bareEur(r.total), bareEur(r.balance)]),
      ],
      foot: ['Totaal', '', bareEur(d.price.gross), bareEur(d.planTotals.interest), bareEur(d.planTotals.all), ''],
    },
    p(`De rente is berekend bij betaling volgens plan (rente ${d.ratePercent ?? '0'}% per jaar, werkelijk aantal dagen / 365, vanaf aflevering op ${d.handover}). Bij vervroegde of late betaling wijzigt de rente volgens de artikelen 4.4 tot en met 4.6.`),
    p('Drempel artikel 9.1: een termijnbedrag ten minste twee maanden achterstallig en een ingebrekestelling met een termijn van veertien dagen.'),

    { kind: 'annex', text: 'Bijlage 2 – Afleveringsrapport' },
    { kind: 'meta', text: `Overeenkomst nr. ${d.number} · Verkoper ${d.seller.name} · Koper ${d.buyer.name}` },
    kv('Voertuig', d.vehicle.make),
    kv('Kenteken', d.vehicle.plate),
    kv('VIN', LONG_BLANK),
    kv('Kilometerstand bij aflevering', `${BLANK} km`),
    kv('Draaiuren (indien van toepassing)', BLANK),
    kv('Vervaldatum APK', DATE_BLANK),
    kv('Brandstof / AdBlue', `${BLANK} / ${BLANK}`),
    kv('Banden (profieldiepte per as)', LONG_BLANK),
    kv('Overhandigde toebehoren', LONG_BLANK),
    kv('Aantal sleutels', BLANK),
    kv('Overhandigde documenten', `kentekencard, tenaamstellingscode, onderhoudsboekje, ${BLANK}`),
    kv('Geconstateerde gebreken en schade', `${LONG_BLANK}, foto’s nr. ${BLANK}`),
    kv('Volgsysteem ingebouwd en getest', '( ) ja  ( ) nee'),
    p(`Het voertuig is op ${DATE_BLANK} om __.__ uur aan Koper afgeleverd, nadat huurkoopovereenkomst nr. ${d.number} door beide Partijen was ondertekend en de vóór aflevering verschuldigde aanbetaling was voldaan. Koper bevestigt ermee bekend te zijn dat het voertuig eigendom van Verkoper blijft totdat de koopprijs volledig is betaald, en dat de tenaamstelling op zijn naam geen eigendom bewijst.`),
    p(`Plaats, datum: ${LONG_BLANK}`),
    { kind: 'sign', left: [`Verkoper: ${d.seller.name}`, ''], right: [`Koper: ${d.buyer.name}`, ''] },
  ];

  return {
    title: `Huurkoopovereenkomst ${d.number}`,
    author: d.seller.name,
    footer: `Overeenkomst ${d.number} · opgesteld in de dienst RAHTIS; Aivomaa Oy is geen partij bij de overeenkomst`,
    pages: [main, annexes],
  };
}
