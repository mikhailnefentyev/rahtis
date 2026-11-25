/**
 * Договор Бельгии: «Koopovereenkomst op afbetaling met eigendomsvoorbehoud» /
 * «Contrat de vente à tempérament avec réserve de propriété» (25.11.2026).
 *
 * Текст — шаблоны docs/equipment-sale/countries/be.md, разделы 5 (нидерландский)
 * и 5bis (французский), версия 0.1 (черновик, бельгийским адвокатом и
 * бухгалтером не проверен — об этом сторонам сказано в кабинете). Юридический
 * текст перенесён дословно; подставлены только данные сделки. Чего в RAHTIS
 * нет (VIN, дата первой регистрации, RPR/RPM, Peppol-ID, номер и орган
 * лицензии, представитель, условия страховки, место подписания), — строки для
 * заполнения от руки; где шаблон даёт выбор, который платформа не знает (как
 * передаётся машина, как часто осмотр, факультативные пункты), — варианты с
 * отметкой «( )».
 *
 * Язык (решение 25.11.2026, be.md раздел 2: «язык выбирается по месту
 * нахождения сторон; если стороны из разных регионов — двуязычный
 * вариант»): регион стороны — по почтовому индексу в адресе
 * (1000–1299 — Брюссель, 1300–1499 и 4000–7999 — Валлония, остальное —
 * Фландрия; правило по индексу исследование не подтвердило — у границ есть
 * исключения). Обе стороны во Фландрии — нидерландский текст; обе в
 * Валлонии — французский; иначе (Брюссель, разные регионы, индекс не найден)
 * — оба текста подряд с оговоркой, что они равноценны. Числа в обоих —
 * «12.345,67» (nl-BE; во французском тексте Бельгии так тоже пишут).
 *
 * Решения:
 *   · только обычный НДС 21 %: кабинет других режимов не создаёт, варианты
 *     B–D п. 4.2 и примечание к ним не печатаются;
 *   · счета — только Peppol (п. 4.2): так в шаблоне, менять не пришлось;
 *     платформа даёт выгрузку UBL, отправляет продавец; номер счёта в п. 4.3 —
 *     номер первого счёта платформы, если он уже есть;
 *   · пороги п. 9.1 — договорные: 10 % цены с НДС, при сроке больше трёх лет
 *     — 5 % (rules.ts BE_PANDWET69, сумма — price.tenth);
 *   · территория — страны ЕЭЗ и Швейцария; подсудность — по месту продавца.
 */
import type { ContractPdfInput } from '../ContractPdf.tsx';
import { bare, BLANK, h, kv, li, LONG_BLANK, p, sub, type ContractBlock, type ContractDocument } from './blocks.ts';

type Region = 'VL' | 'WAL' | 'BXL' | null;

/** Регион по последнему четырёхзначному числу адреса (почтовый индекс стоит после номера дома). */
export function beRegion(address: string | null | undefined): Region {
  const all = [...String(address ?? '').matchAll(/\b([1-9]\d{3})\b/g)];
  if (all.length === 0) return null;
  const code = Number(all[all.length - 1][1]);
  if (code <= 1299) return 'BXL';
  if (code <= 1499 || (code >= 4000 && code <= 7999)) return 'WAL';
  return 'VL';
}

/** Языки договора: обе стороны во Фландрии — nl, обе в Валлонии — fr, иначе оба. */
export function beContractLanguages(d: Pick<ContractPdfInput, 'seller' | 'buyer'>): ('nl' | 'fr')[] {
  const a = beRegion(d.seller.address);
  const b = beRegion(d.buyer.address);
  if (a === 'VL' && b === 'VL') return ['nl'];
  if (a === 'WAL' && b === 'WAL') return ['fr'];
  return ['nl', 'fr'];
}

const eur = (money: string) => `${bare(money)} EUR`;
const DATE_BLANK = '__.__.____';

function regularLine(d: ContractPdfInput, lang: 'nl' | 'fr'): string | null {
  const n = d.months;
  const first = d.plan[0];
  const regular = d.plan.slice(0, -1);
  const equal = regular.every((x) => x.principal === first.principal);
  if (regular.length === 0) return null;
  if (lang === 'nl') {
    if (regular.length === 1) return `Termijn 1: ${eur(first.principal)}, betaalbaar op ${first.due}.`;
    return equal
      ? `Termijnen 1–${n - 1}: elk ${eur(first.principal)}, betaalbaar op de ${d.dueDay}e van elke maand, voor het eerst op ${first.due}.`
      : `Termijnen 1–${n - 1}: volgens het afbetalingsplan (bijlage 1), betaalbaar op de ${d.dueDay}e van elke maand, voor het eerst op ${first.due}.`;
  }
  if (regular.length === 1) return `Échéance 1 : ${eur(first.principal)}, payable le ${first.due}.`;
  return equal
    ? `Échéances 1 à ${n - 1} : chacune de ${eur(first.principal)}, payable le ${d.dueDay} de chaque mois, pour la première fois le ${first.due}.`
    : `Échéances 1 à ${n - 1} : selon le plan de paiement (annexe 1), payables le ${d.dueDay} de chaque mois, pour la première fois le ${first.due}.`;
}

function partyNl(label: string, x: ContractPdfInput['seller'], extra?: string): string[] {
  return [
    label,
    x.name,
    `Zetel: ${x.address || LONG_BLANK}`,
    `Ondernemingsnummer: ${x.businessId} · RPR ${BLANK}`,
    `Btw-nummer: BE ${x.businessId} · btw-plichtig: ${x.vatRegistered ? 'ja' : 'nee'}`,
    `Peppol-identificatie: ${BLANK}`,
    ...(extra ? [extra] : []),
    `Vertegenwoordigd door: ${LONG_BLANK}`,
    `Telefoon: ${x.phone || BLANK} · E-mail: ${x.email || BLANK}`,
  ];
}

function partyFr(label: string, x: ContractPdfInput['seller'], extra?: string): string[] {
  return [
    label,
    x.name,
    `Siège : ${x.address || LONG_BLANK}`,
    `Numéro d’entreprise : ${x.businessId} · RPM ${BLANK}`,
    `Numéro de TVA : BE ${x.businessId} · assujetti à la TVA : ${x.vatRegistered ? 'oui' : 'non'}`,
    `Identifiant Peppol : ${BLANK}`,
    ...(extra ? [extra] : []),
    `Représenté par : ${LONG_BLANK}`,
    `Téléphone : ${x.phone || BLANK} · E-mail : ${x.email || BLANK}`,
  ];
}

function textNl(d: ContractPdfInput, both: boolean): { main: ContractBlock[]; annexes: ContractBlock[] } {
  const n = d.months;
  const last = d.plan[d.plan.length - 1];
  const interestTotal = d.price.interestTotal ? eur(d.price.interestTotal) : null;
  const pct = n > 36 ? 5 : 10;
  const line = regularLine(d, 'nl');
  const main: ContractBlock[] = [
    { kind: 'title', text: 'KOOPOVEREENKOMST OP AFBETALING MET EIGENDOMSVOORBEHOUD' },
    { kind: 'notice', text: 'DE EIGENDOM VAN HET VERKOCHTE VOERTUIG GAAT PAS OVER OP DE KOPER NA VOLLEDIGE BETALING VAN DE KOOPPRIJS.' },
    { kind: 'meta', text: `Overeenkomst nr. ${d.number} · Datum ${d.date}` },
    ...(both
      ? [p('Deze overeenkomst is opgesteld in het Nederlands en in het Frans; beide teksten zijn gelijkwaardig en worden samen ondertekend.')]
      : []),

    h('1. Partijen'),
    {
      kind: 'parties',
      left: partyNl('Verkoper', d.seller),
      right: partyNl('Koper', d.buyer, `( ) communautaire ( ) nationale vergunning voor goederenvervoer over de weg nr. ${BLANK}, afgegeven door ${BLANK}`),
    },
    p('De verkoper verleent het betalingsuitstel zelf; geen derde neemt deel aan de financiering.'),
    p('De koper verklaart dat hij deze overeenkomst sluit als onderneming, voor doeleinden die binnen zijn beroeps- of bedrijfsactiviteit vallen, en niet als consument.'),

    h('2. Voorwerp van de koop'),
    kv('Voertuig', d.vehicle.make),
    kv('Inschrijvingsnummer (kentekenplaat) van de verkoper', d.vehicle.plate),
    kv('Chassisnummer (VIN)', LONG_BLANK),
    kv('Datum eerste inschrijving', DATE_BLANK),
    kv('Kilometerstand bij het sluiten van de overeenkomst', d.vehicle.odometer),
    kv('Toebehoren', `( ) geen toebehoren  ( ) ${LONG_BLANK}`),
    kv('Rechten van derden', `( ) geen  ( ) gegevens: ${BLANK}`),
    p('2.1 De verkoper verklaart dat hij eigenaar is van het voertuig en de toebehoren, dat daarop geen eigendomsvoorbehoud, pandrecht, leasing- of huurrecht of ander recht van een derde rust dat hierboven niet vermeld is, en dat hij gerechtigd is het voertuig onder de voorwaarden van deze overeenkomst te verkopen. De verkoper legt de koper vóór de ondertekening het inschrijvingsbewijs en het gelijkvormigheidsattest voor, alsook een uittreksel uit het Nationaal Pandregister waaruit blijkt dat op zijn naam geen pand op het voertuig is geregistreerd.'),
    p('2.2 Het voertuig is gebruikt en wordt verkocht in de staat beschreven in het leveringsprotocol (bijlage 2). De koper meldt een gebrek schriftelijk aan de verkoper binnen een redelijke termijn nadat hij het heeft ontdekt of had moeten ontdekken.'),

    h('3. Levering'),
    p(`3.1 Wijze van levering: ( ) afhaling bij de verkoper  ( ) levering door de verkoper op het adres ${BLANK}. Leveringsdatum: ${d.handover}.`),
    p('3.2 Het voertuig wordt pas geleverd wanneer'),
    li('1. deze overeenkomst door beide partijen is ondertekend;'),
    li('2. het vóór de levering verschuldigde bedrag (punt 4.2) op de rekening van de verkoper is ontvangen;'),
    li('3. de koper het bewijs heeft voorgelegd van de verzekering burgerrechtelijke aansprakelijkheid motorrijtuigen bedoeld in punt 7.1, die ingaat op de leveringsdatum, en het bewijs bedoeld in punt 7.2; en'),
    li('4. de inschrijving van het voertuig op naam van de koper als gebruiker bij de Directie Inschrijvingen Voertuigen (DIV) overeenkomstig punt 5.3 is verkregen of voor de leveringsdatum vaststaat.'),
    p('3.3 Bij de levering onderzoeken de partijen samen het voertuig en ondertekenen zij het leveringsprotocol (bijlage 2), waarin datum en uur van de levering worden vermeld. Het risico gaat bij de levering over op de koper.'),

    h('4. Prijs en betaling'),
    sub('4.1 Prijs (EUR)'),
    kv('Prijs van het voertuig (exclusief btw)', bare(d.price.net)),
    kv('Toebehoren, afzonderlijk vermeld en geprijsd (exclusief btw)', '–'),
    kv(`Btw ${d.vatPercent} % op ${bare(d.price.net)}`, bare(d.price.vat)),
    kv('Contante prijs (inclusief btw)', bare(d.price.gross), true),
    kv('Voorschot, betaalbaar vóór de levering (omvat de volledige btw van de koop)', bare(d.price.downGross)),
    kv('Saldo van de koopprijs (zonder btw)', bare(d.price.rest)),
    kv('Kredietkosten: afzonderlijk te betalen interest (punt 4.4)', interestTotal ?? 'geen interest'),
    kv(`Totale afbetalingsprijs (voorschot en termijnen 1–${n} samen; zonder de afzonderlijk te betalen interest)`, bare(d.price.gross), true),
    p('In deze overeenkomst zijn de contante prijs en de totale afbetalingsprijs bedragen inclusief btw. Omdat de interest afzonderlijk wordt betaald, zijn beide bedragen gelijk.'),

    sub('4.2 Factuur en btw'),
    p('De verkoper reikt voor de levering van het voertuig één factuur uit voor de volledige koopprijs, met afzonderlijke vermelding van de btw. Het voorschot, dat de volledige btw van de koop omvat, is vóór de levering betaalbaar. De levering wordt verricht op het ogenblik dat het voertuig ter beschikking van de koper wordt gesteld; de btw wordt opeisbaar overeenkomstig het Btw-Wetboek, voor een vóór de levering ontvangen voorschot op het ogenblik van de ontvangst ervan.'),
    p('De facturen en creditnota’s worden uitgereikt als gestructureerde elektronische factuur via het Peppol-netwerk, overeenkomstig de verplichting die sinds 1 januari 2026 tussen Belgische btw-plichtigen geldt. De koper zorgt ervoor dat hij via de in punt 1 vermelde Peppol-identificatie kan ontvangen. Een PDF-weergave is slechts een kopie en geen factuur.'),

    sub('4.3 Termijnen'),
    p(`Looptijd ${n} maanden. Aantal termijnen ${n}.`),
    ...(line ? [p(line)] : []),
    p(`Laatste termijn ${n}: ${eur(last.principal)}, betaalbaar op ${last.due}.`),
    p(`De termijnen bevatten geen btw, omdat de volledige btw van de koop werd aangerekend op factuur nr. ${d.firstInvoiceNumber ?? BLANK}. De betalingsverzoeken voor de afzonderlijke termijnen zijn geen facturen en vermelden geen btw.`),
    p('Afbetalingsplan: bijlage 1.'),
    p('De betaling in termijnen is uitdrukkelijk overeengekomen (artikel 4, § 3, van de wet van 2 augustus 2002).'),

    sub('4.4 Interest'),
    p(
      d.ratePercent
        ? `De partijen komen, afzonderlijk van de levering van het voertuig, een kredietverlening door de verkoper overeen: op het saldo van de koopprijs is vanaf de leveringsdatum een vaste interest van ${d.ratePercent} procent per jaar verschuldigd. De interest wordt berekend op het telkens openstaande saldo volgens het werkelijke aantal dagen (werkelijke dagen / 365) en wordt bij elke termijn afzonderlijk aangerekend en betaald. Bij betaling volgens het afbetalingsplan bedraagt de interest in totaal ${interestTotal ?? BLANK} (bijlage 1). De kredietverlening is vrijgesteld van btw (artikel 44, § 3, 5°, van het Btw-Wetboek).`
        : 'Op het saldo van de koopprijs wordt geen interest aangerekend.',
    ),
    p('De koper is geen andere interest, kosten of vergoedingen verschuldigd dan die in deze overeenkomst vermeld.'),

    sub('4.5 Verwijlinterest'),
    p('De vervaldagen zijn kalenderdata. Bij niet-betaling op de vervaldag is de koper van rechtswege en zonder ingebrekestelling verwijlinterest verschuldigd vanaf de dag na de vervaldag tegen de rentevoet bepaald in artikel 5 van de wet van 2 augustus 2002 betreffende de bestrijding van de betalingsachterstand bij handelstransacties. Is de interest bedoeld in punt 4.4 hoger, dan blijft die tijdens de achterstand verschuldigd. Vervallen interest brengt slechts interest op onder de voorwaarden van artikel 5.207 van het Burgerlijk Wetboek.'),

    sub('4.6 Vervroegde betaling'),
    p('De termijn is in het voordeel van de koper bepaald (artikel 5.153 van het Burgerlijk Wetboek). De koper mag het saldo te allen tijde geheel of gedeeltelijk vervroegd betalen. De interest bedoeld in punt 4.4 is enkel verschuldigd tot de dag van ontvangst van de betaling. Er is geen wederbeleggingsvergoeding verschuldigd. Een gedeeltelijke vervroegde betaling wordt aangerekend op de laatst vervallende termijnen, tenzij de koper anders bepaalt.'),

    sub('4.7 Andere kosten'),
    p('Bij laattijdige betaling is de koper de forfaitaire vergoeding van 40 euro bedoeld in artikel 6 van de wet van 2 augustus 2002 verschuldigd, onverminderd een redelijke schadeloosstelling voor hogere invorderingskosten. De koper draagt ook de noodzakelijke kosten van terugname, vervoer, expertise en verkoop van het voertuig in het geval van punt 9. De kosten van de inschrijving bij de DIV en van de kentekenplaat van de koper zijn ten laste van de koper. Er worden geen andere kosten aangerekend.'),

    sub('4.8 Toerekening van betalingen'),
    p('Betalingen van de koper worden uitsluitend aangerekend op schulden uit deze overeenkomst: eerst op vervallen kosten, dan op vervallen interest en vervolgens op de termijnen, te beginnen met de oudste (artikelen 5.208 tot 5.210 van het Burgerlijk Wetboek).'),

    h('5. Eigendomsvoorbehoud, inschrijving en gebruik'),
    p('5.1 De verkoper behoudt zich de eigendom van het voertuig en de toebehoren voor tot de volledige betaling van de totale afbetalingsprijs en van de interest bedoeld in punt 4.4 (artikel 69 van Boek III, Titel XVII, van het Burgerlijk Wetboek). De eigendomsoverdracht is niet afhankelijk van de betaling van andere schulden dan die uit deze overeenkomst. Dit beding is schriftelijk opgesteld vóór de levering van het voertuig.'),
    p('5.2 De verkoper is gerechtigd het eigendomsvoorbehoud te laten registreren in het Nationaal Pandregister (artikel 29, § 2, van Boek III, Titel XVII, van het Burgerlijk Wetboek). Deze overeenkomst geldt als schriftelijke kennisgeving van die registratie aan de koper; de verkoper bezorgt de koper bovendien het registratienummer. De verkoper hernieuwt de registratie vóór het verstrijken van tien jaar indien de overeenkomst langer loopt, en laat ze verwijderen binnen vijftien dagen na volledige betaling (artikel 36, § 1).'),
    p('5.3 Het voertuig wordt bij de DIV ingeschreven op naam van de koper als gebruiker, met een kentekenplaat van de koper (artikel 10 van het koninklijk besluit van 20 juli 2001 betreffende de inschrijving van voertuigen). De verkoper stemt daarmee in en verzoekt zelf niet om inschrijving op zijn naam. De verkoper neemt zijn kentekenplaat van het voertuig af en handelt daarmee overeenkomstig artikel 35 van dat besluit. De inschrijving op naam van de koper bewijst geen eigendom. De verkeersbelasting is ten laste van de koper.'),
    p('5.4 Vóór hij het voertuig voor vervoer van goederen tegen vergoeding gebruikt, laat de koper het inschrijvingsnummer opnemen in het eRegister van wegvervoersondernemingen en beschikt hij over een voor eensluidend gewaarmerkt afschrift van zijn vergunning voor dat voertuig (artikelen 20 en 21 van het koninklijk besluit van 22 mei 2014 betreffende het goederenvervoer over de weg). Een kopie van deze overeenkomst bevindt zich aan boord van het voertuig. Het voertuig staat uitsluitend ter beschikking van de koper.'),
    p('5.5 Met de ontvangst van de laatste verschuldigde betaling op de rekening van de verkoper gaat de eigendom zonder verdere verklaring over op de koper. De verkoper bevestigt de eigendomsoverdracht schriftelijk binnen zeven dagen.'),
    p('5.6 Zolang de eigendom niet is overgegaan, mag de koper zonder voorafgaande schriftelijke toestemming van de verkoper niet'),
    li('1. het voertuig verkopen, ruilen, schenken of er op een andere wijze over beschikken;'),
    li('2. het voertuig in pand geven of het in een pandovereenkomst opnemen;'),
    li('3. het voertuig verhuren, uitlenen of op een andere wijze aan een derde in bezit of gebruik geven;'),
    li('4. het voertuig in een andere staat laten inschrijven of de inschrijving in België laten schrappen;'),
    li('5. wijzigingen aan het voertuig aanbrengen die een nieuwe technische keuring of goedkeuring vereisen;'),
    li('6. het voertuig of zijn toebehoren met andere goederen verbinden, of toebehoren verwijderen om ze over te dragen.'),
    p('Het besturen van het voertuig in het eigen vervoer van de koper door zijn werknemers of door uitzendkrachten is geen terbeschikkingstelling in de zin van nummer 3.'),
    p('5.7 De koper mag het voertuig gebruiken in zijn eigen vervoer in het contractgebied: de staten van de EER en Zwitserland. Gebruik buiten het contractgebied vereist de voorafgaande schriftelijke toestemming van de verkoper.'),
    p('5.8 Bij beslag of een andere maatregel van een derde op het voertuig wijst de koper op de eigendom van de verkoper en verwittigt hij de verkoper onmiddellijk schriftelijk, met afschrift van de stukken. Hetzelfde geldt bij een verzoek tot faillissement of tot gerechtelijke reorganisatie van de koper.'),

    h('6. Onderhoud en keuring'),
    p(`6.1 Het periodieke onderhoud is niet in de koopprijs begrepen. ( ) De partijen sluiten een afzonderlijke onderhoudsovereenkomst (bijlage 4), volgens welke de verkoper het voertuig tweemaal per jaar onderhoudt. Het onderhoud omvat de vervanging van motor- en versnellingsbakolie en filters en het uitlezen van foutcodes. De prijs bedraagt ${BLANK} euro exclusief btw per beurt en wordt na het onderhoud met btw gefactureerd.`),
    p('6.2 De koper draagt alle andere kosten van gebruik en onderhoud van het voertuig, zoals herstellingen, banden, ruiten, remmen, brandstof, AdBlue, tol en reiniging.'),
    p('6.3 De koper houdt het voertuig in goede staat, gebruikt het overeenkomstig zijn bestemming en meldt de verkoper onverwijld schade en gebreken die de waarde van het voertuig aanzienlijk kunnen verminderen.'),
    p('6.4 De koper laat de wettelijk verplichte periodieke technische keuring tijdig uitvoeren en bezorgt de verkoper het keuringsbewijs via de dienst RAHTIS of op een andere schriftelijke wijze.'),
    p('6.5 Inspectierecht van de verkoper: de verkoper mag het voertuig om de ( ) twee ( ) drie maanden na afspraak op de bedrijfszetel van de koper inspecteren. Van de inspectie wordt een verslag opgemaakt.'),

    h('7. Verzekeringen'),
    p('7.1 Het voertuig moet gedurende de volledige looptijd verzekerd zijn overeenkomstig de wet van 21 november 1989 betreffende de verplichte aansprakelijkheidsverzekering inzake motorrijtuigen. De koper sluit en betaalt deze verzekering. Zolang zij loopt, is de verplichting van de verkoper als eigenaar geschorst (artikel 2, § 1, van die wet). De koper meldt de verkoper onmiddellijk elke schorsing, opzegging of beëindiging.'),
    p(`7.2 De koper sluit op zijn kosten een omniumverzekering die ten minste aanrijdings-, brand-, diefstal- en vandalismeschade dekt, met een vrijstelling van ten hoogste ${BLANK} euro, en houdt ze in stand tot de eigendomsoverdracht. De verkoper wordt in de polis als eigenaar en begunstigde van de vergoedingen voor het voertuig vermeld. De koper bezorgt de verkoper vóór de levering een schriftelijke bevestiging van de verzekeraar dat de vergoedingen aan de verkoper worden betaald en dat de verzekeraar de verkoper inlicht over niet-betaling van de premie en beëindiging van de overeenkomst.`),
    p('7.3 Verlies, tenietgaan of beschadiging van het voertuig doet de betalingsverplichting van de koper niet vervallen. Een aan de verkoper betaalde verzekeringsvergoeding wordt als vervroegde betaling volgens punt 4.6 aangerekend op de schulden uit deze overeenkomst en enkel daarvoor gebruikt. Het overschot wordt onverwijld aan de koper betaald.'),

    h('8. Plaatsbepaling'),
    p('8.1 Tijdens de looptijd bevindt zich in het voertuig een door de verkoper ingebouwd of goedgekeurd plaatsbepalingstoestel. De koper mag het toestel niet verwijderen of de werking ervan verhinderen.'),
    p('8.2 De verkoper ziet enkel de kilometerstand en of het voertuig zich in het contractgebied (punt 5.7) bevindt. De precieze locatie wordt de verkoper enkel getoond wanneer'),
    li('1. klacht werd ingediend wegens diefstal of verduistering van het voertuig;'),
    li('2. het voertuig zich zonder toestemming van de verkoper meer dan 24 uur buiten het contractgebied heeft bevonden; of'),
    li('3. de voorwaarden van punt 9.1 vervuld zijn of de overeenkomst ontbonden is.'),
    p('8.3 De verkoper is verwerkingsverantwoordelijke voor de plaatsbepalingsgegevens. De gegevens worden verwerkt ter bescherming van de eigendom van de verkoper, op grond van zijn gerechtvaardigd belang (artikel 6, lid 1, f), van Verordening (EU) 2016/679). De verkoper gebruikt de gegevens niet om de arbeidstijd, de rijstijl of andere prestaties of gedragingen van de bestuurders te controleren. Elke raadpleging van de precieze locatie wordt met haar reden vastgelegd en binnen 3 dagen aan de koper meegedeeld, tenzij de mededeling het onderzoek naar een misdrijf in gevaar zou brengen. Precieze locatiegegevens worden na 30 dagen gewist of, als zij op grond van punt 8.2 werden geraadpleegd, zodra de zaak is afgehandeld.'),
    p('8.4 De verkoper stelt voor de bestuurders de informatie bedoeld in artikel 14 van Verordening (EU) 2016/679 op; de koper bezorgt ze aan zijn bestuurders vóór de levering. De koper is als werkgever verantwoordelijk voor de naleving van de regels inzake de bescherming van de persoonlijke levenssfeer van werknemers en voor de eventueel vereiste informatie en raadpleging van de werknemersvertegenwoordiging.'),
    p('8.5 ( ) In het voertuig kan een startonderbreker op afstand worden ingebouwd. Hij mag enkel bij een geparkeerd voertuig worden geactiveerd, en enkel wanneer (a) de politie daarom verzoekt of ermee instemt na een klacht wegens diefstal van het voertuig, of (b) de koper er op dat ogenblik schriftelijk mee instemt. De startonderbreker wordt niet gebruikt om betalingen af te dwingen of om het voertuig terug te nemen; de terugname gebeurt uitsluitend volgens punt 9.'),

    h('9. Wanprestatie, ontbinding en terugname'),
    p('9.1 Wegens betalingsachterstand kan de verkoper slechts volgens punt 9.2 handelen wanneer'),
    li(`1. de koper ten minste twee termijnen geheel of gedeeltelijk niet heeft betaald en het achterstallige bedrag ten minste ${pct} procent van de totale afbetalingsprijs bedraagt, of de koper de laatste termijn of het volledige saldo niet heeft betaald; en`),
    li('2. de verkoper de koper per aangetekende zending of per e-mail met ontvangstbevestiging in gebreke heeft gesteld, hem een termijn van ten minste vijftien dagen heeft gegeven om het achterstallige bedrag te betalen en heeft meegedeeld dat hij na het verstrijken van die termijn de overeenkomst zal ontbinden of het volledige saldo opeisbaar zal stellen, en die termijn verstreken is zonder volledige betaling.'),
    p(`${pct} procent van de totale afbetalingsprijs van deze overeenkomst bedraagt ${eur(d.price.tenth)}.`),
    p('9.2 Zijn de voorwaarden van punt 9.1 vervuld, dan kan de verkoper, naar zijn keuze en door schriftelijke kennisgeving,'),
    li('1. het volledige openstaande saldo onmiddellijk opeisbaar stellen; voor de periode na de opeisbaarstelling is geen interest volgens punt 4.4 verschuldigd, maar enkel verwijlinterest volgens punt 4.5; of'),
    li('2. de overeenkomst zonder voorafgaande tussenkomst van de rechter ontbinden (artikel 5.92 van het Burgerlijk Wetboek), met vermelding van de tekortkomingen, en het voertuig terugvorderen (artikel 69 van Boek III, Titel XVII, van het Burgerlijk Wetboek).'),
    p('9.3 De verkoper kan de overeenkomst op dezelfde wijze ontbinden wanneer de koper een van de volgende verplichtingen ernstig schendt en de schending niet herstelt binnen vijftien dagen na een schriftelijke ingebrekestelling, tenzij de schending naar haar aard niet kan worden hersteld:'),
    li('1. de verboden van punt 5.6;'),
    li('2. de verplichtingen inzake inschrijving en vergunning van de punten 5.3 en 5.4;'),
    li('3. de verplichting de verzekeringen van de punten 7.1 en 7.2 in stand te houden, ongeacht de reden waarom de dekking eindigt of het voertuig niet meer dekt;'),
    li('4. de periodieke technische keuring (punt 6.4);'),
    li('5. het verbod het plaatsbepalingstoestel te verwijderen of de werking ervan te verhinderen (punt 8.1);'),
    li('6. de meldingsplicht van punt 5.8.'),
    p('9.4 Na de ontbinding geeft de koper het voertuig met toebehoren, sleutels, inschrijvingsbewijs, gelijkvormigheidsattest en onderhoudsdocumenten onverwijld terug aan de verkoper, en laat hij de inschrijving op zijn naam schrappen. De verkoper mag het voertuig niet zonder of tegen de wil van de koper in bezit nemen. Geeft de koper het voertuig niet vrijwillig terug, dan vordert de verkoper de teruggave in rechte, in voorkomend geval in kort geding of door middel van een beslag tot terugvordering; de tenuitvoerlegging gebeurt door een gerechtsdeurwaarder.'),
    p('9.5 Na de teruggave rekenen de partijen als volgt af. De waarde van het voertuig op het ogenblik van de teruggave wordt, bij gebrek aan schriftelijk akkoord van de partijen, vastgesteld door een door beide partijen aangewezen deskundige of, bij gebrek aan akkoord over de deskundige, door een deskundige aangewezen door de voorzitter van de ondernemingsrechtbank van de zetel van de verkoper, als de normale verkoopwaarde exclusief btw; daarbij wordt ook rekening gehouden met de contante prijs vermeld in deze overeenkomst, de duur van het gebruik en de staat van onderhoud. De verkoper heeft recht op de tot de ontbinding vervallen en onbetaalde termijnen, het nog niet vervallen saldo van de koopprijs, de tot de teruggave verschuldigde interest volgens de punten 4.4 en 4.5 en de kosten volgens punt 4.7. De vastgestelde waarde van het voertuig wordt daarmee verrekend. Is de waarde hoger dan de vordering van de verkoper, dan betaalt de verkoper het verschil aan de koper binnen vijftien dagen na de vaststelling van de waarde (artikel 72 van Boek III, Titel XVII, van het Burgerlijk Wetboek). Is de waarde lager, dan is de koper het verschil verschuldigd als schadevergoeding, en niet meer dan dat verschil. De koper kan bewijzen dat de schade van de verkoper lager is.'),
    p('9.6 De btw-behandeling van de ontbinding volgt het Btw-Wetboek. De verkoper reikt via Peppol een creditnota uit voor de factuur bedoeld in punt 4.2, voor zover de levering ongedaan wordt gemaakt, en de partijen herzien de btw en de aftrek voor het tijdvak van de teruggave. In de afrekening volgens punt 9.5 wordt de btw die de koper heeft betaald en die de verkoper ingevolge de creditnota terugkrijgt, aan de koper gecrediteerd.'),
    p('9.7 De koper kan de ontbinding voorkomen door binnen de termijn van punt 9.1 het achterstallige bedrag met verwijlinterest en kosten te betalen. Na de ontbinding kan de koper het voertuig behouden of terugkopen tot vijftien dagen na de teruggave door het volledige bedrag dat de verkoper volgens punt 9.5 toekomt in één keer te betalen; in dat geval wordt de overeenkomst geacht te zijn voortgezet en uitgevoerd.'),
    p('9.8 Bij faillissement van de koper stelt de verkoper de vordering tot terugvordering in vóór de neerlegging van het eerste proces-verbaal van verificatie van de schuldvorderingen (artikel XX.194 van het Wetboek van economisch recht). Er bestaat geen overheidsinstantie die de afrekening tussen de partijen verricht; geschillen worden door de rechter beslecht.'),
    p('9.9 Eindigt de koop doordat de verkoper het voertuig terugneemt of doordat de partijen de overeenkomst in onderling akkoord beëindigen, dan vermeldt de verkoper dit onverwijld in de dienst RAHTIS. Vanaf die vermelding worden via de dienst geen betalingsverzoeken en geen betalingsherinneringen meer opgesteld. De vermelding wijzigt de rechten en plichten van de partijen niet; de afrekening volgens punt 9.5 gebeurt tussen de partijen.'),

    h('10. Gegevensdeling in de dienst RAHTIS'),
    p('10.1 De partijen komen overeen dat de verkoper in de dienst RAHTIS tijdens de looptijd de kilometerstand, de onderhouds-, gebreken-, inspectie- en keuringsgegevens van het voertuig, de betalingstoestand en de locatie binnen de grenzen van punt 8 te zien krijgt. Gegevens over vervoersopdrachten en opbrengsten van het voertuig worden de verkoper enkel als maandoverzicht getoond en enkel als de koper dit in de dienst afzonderlijk heeft goedgekeurd.'),
    p('10.2 Aivomaa Oy (RAHTIS) is geen partij bij deze overeenkomst. Zij stelt de partijen enkel de berekening, de contract- en factuurdocumenten, betalingsherinneringen en meldingen ter beschikking. Zij verleent geen financiering, geeft geen borgtocht of waarborg, ontvangt geen betalingen, int geen schuldvorderingen en is niet aansprakelijk voor de verbintenissen van de partijen. Facturen die via de dienst worden opgesteld, worden uitgereikt in naam en voor rekening van de verkoper. Aivomaa Oy verstrekt geen juridisch of fiscaal advies. Zij verwerkt persoonsgegevens voor rekening van de partijen volgens de gebruiksvoorwaarden van de dienst en de verwerkersovereenkomst.'),

    h('11. Slotbepalingen'),
    p('11.1 De verkoper kan zijn schuldvorderingen uit deze overeenkomst samen met het eigendomsvoorbehoud overdragen aan een kredietinstelling of financieringsonderneming. De overdracht wordt de koper schriftelijk ter kennis gebracht; na die kennisgeving kan de koper enkel nog bevrijdend betalen aan de overnemer.'),
    p('11.2 Kennisgevingen volgens deze overeenkomst gebeuren schriftelijk aan de e-mailadressen vermeld in punt 1, behalve wanneer deze overeenkomst een aangetekende zending vereist. Een kennisgeving per e-mail wordt geacht ontvangen te zijn op de werkdag na de verzending. Elke partij meldt een wijziging van haar adres of e-mailadres onverwijld.'),
    p('11.3 Op deze overeenkomst is het Belgische recht van toepassing.'),
    p('11.4 Geschillen behoren tot de uitsluitende bevoegdheid van de ondernemingsrechtbank van de zetel van de verkoper. Dit belet de verkoper niet om voorlopige of bewarende maatregelen te vorderen bij de rechter van de plaats waar het voertuig zich bevindt.'),
    p('11.5 Wijzigingen van deze overeenkomst gebeuren schriftelijk.'),
    p('11.6 Is een bepaling van deze overeenkomst ongeldig, dan blijven de overige bepalingen gelden.'),
    p('11.7 De overeenkomst wordt vóór de levering van het voertuig ondertekend, hetzij met de hand in twee gelijkluidende exemplaren, waarvan elke partij er één ontvangt, hetzij door beide partijen met een gekwalificeerde elektronische handtekening, in welk geval elke partij het ondertekende elektronische document ontvangt.'),

    h('12. Handtekeningen'),
    p(`Plaats en datum: ${LONG_BLANK}`),
    { kind: 'sign', left: [`Verkoper: ${d.seller.name}`, 'naam, hoedanigheid'], right: [`Koper: ${d.buyer.name}`, 'naam, hoedanigheid'] },
    p('Bijlagen: 1. Afbetalingsplan · 2. Leveringsprotocol · 3. Factuur volgens punt 4.2 · 4. Onderhoudsovereenkomst · 5. Privacy-informatie voor de bestuurders'),
  ];

  const annexes: ContractBlock[] = [
    { kind: 'annex', text: 'Bijlage 1 – Afbetalingsplan' },
    { kind: 'meta', text: `Overeenkomst nr. ${d.number} · Voertuig ${d.vehicle.make}, VIN ${LONG_BLANK}` },
    {
      kind: 'table',
      head: ['Nr.', 'Vervaldag', 'Termijn (kapitaal) EUR', 'Interest EUR (vrijgesteld, art. 44, § 3, 5°, Btw-Wetboek)', 'Te betalen EUR', 'Saldo na betaling EUR'],
      rows: [
        ['Voorschot', 'vóór de levering', bare(d.price.downGross), '–', bare(d.price.downGross), bare(d.price.rest)],
        ...d.plan.map((r) => [String(r.n), r.due, bare(r.principal), bare(r.interest), bare(r.total), bare(r.balance)]),
      ],
      foot: ['Totaal', '', bare(d.price.gross), bare(d.planTotals.interest), bare(d.planTotals.all), ''],
    },
    p(`De interest is berekend voor betaling volgens plan (jaarinterest ${d.ratePercent ?? '0'} %, werkelijke dagen / 365, vanaf de levering op ${d.handover}). Bij vervroegde of laattijdige betaling wijzigt hij volgens de punten 4.4 tot 4.6.`),
    p(`Drempel volgens punt 9.1: ${pct} % van de totale afbetalingsprijs = ${eur(d.price.tenth)}.`),

    { kind: 'annex', text: 'Bijlage 2 – Leveringsprotocol' },
    { kind: 'meta', text: `Overeenkomst nr. ${d.number} · Verkoper ${d.seller.name} · Koper ${d.buyer.name}` },
    kv('Voertuig', d.vehicle.make),
    kv('VIN', LONG_BLANK),
    kv('Inschrijvingsnummer van de koper', BLANK),
    kv('Kilometerstand bij de levering', `${BLANK} km`),
    kv('Draaiuren (indien van toepassing)', BLANK),
    kv('Volgende periodieke technische keuring', DATE_BLANK),
    kv('Brandstof / AdBlue', `${BLANK} / ${BLANK}`),
    kv('Banden (profieldiepte per as)', LONG_BLANK),
    kv('Overhandigde toebehoren', LONG_BLANK),
    kv('Aantal sleutels', BLANK),
    kv('Overhandigde documenten', `inschrijvingsbewijs, gelijkvormigheidsattest, onderhoudsboekje, ${BLANK}`),
    kv('Registratie eigendomsvoorbehoud in het Nationaal Pandregister', `( ) nr. ${BLANK} van ${DATE_BLANK}  ( ) niet geregistreerd`),
    kv('Vastgestelde gebreken en schade', `${LONG_BLANK}, foto’s nr. ${BLANK}`),
    kv('Plaatsbepalingstoestel ingebouwd en getest', '( ) ja  ( ) nee'),
    p(`Het voertuig werd aan de koper geleverd op ${DATE_BLANK} om __.__ uur, nadat koopovereenkomst nr. ${d.number} door beide partijen was ondertekend en het vóór de levering verschuldigde bedrag was betaald. De koper bevestigt dat hij weet dat het voertuig tot de volledige betaling eigendom van de verkoper blijft.`),
    p(`Plaats, datum: ${LONG_BLANK}`),
    { kind: 'sign', left: [`Verkoper: ${d.seller.name}`, ''], right: [`Koper: ${d.buyer.name}`, ''] },
  ];
  return { main, annexes };
}

function textFr(d: ContractPdfInput, both: boolean): { main: ContractBlock[]; annexes: ContractBlock[] } {
  const n = d.months;
  const last = d.plan[d.plan.length - 1];
  const interestTotal = d.price.interestTotal ? eur(d.price.interestTotal) : null;
  const pct = n > 36 ? 5 : 10;
  const line = regularLine(d, 'fr');
  const main: ContractBlock[] = [
    { kind: 'title', text: 'CONTRAT DE VENTE À TEMPÉRAMENT AVEC RÉSERVE DE PROPRIÉTÉ' },
    { kind: 'notice', text: 'LA PROPRIÉTÉ DU VÉHICULE VENDU N’EST TRANSFÉRÉE À L’ACHETEUR QU’APRÈS LE PAIEMENT INTÉGRAL DU PRIX.' },
    { kind: 'meta', text: `Contrat n° ${d.number} · Date ${d.date}` },
    ...(both ? [p('Le présent contrat est établi en néerlandais et en français ; les deux textes font également foi et sont signés ensemble.')] : []),

    h('1. Parties'),
    {
      kind: 'parties',
      left: partyFr('Vendeur', d.seller),
      right: partyFr('Acheteur', d.buyer, `Licence ( ) communautaire ( ) nationale de transport de marchandises par route n° ${BLANK}, délivrée par ${BLANK}`),
    },
    p('Le vendeur accorde lui-même le délai de paiement ; aucun tiers ne participe au financement.'),
    p('L’acheteur déclare conclure le présent contrat en qualité d’entreprise, à des fins qui entrent dans le cadre de son activité professionnelle, et non en qualité de consommateur.'),

    h('2. Objet de la vente'),
    kv('Véhicule', d.vehicle.make),
    kv('Numéro d’immatriculation (plaque) du vendeur', d.vehicle.plate),
    kv('Numéro de châssis (VIN)', LONG_BLANK),
    kv('Date de première immatriculation', DATE_BLANK),
    kv('Kilométrage à la conclusion du contrat', d.vehicle.odometer),
    kv('Accessoires', `( ) aucun accessoire  ( ) ${LONG_BLANK}`),
    kv('Droits de tiers', `( ) aucun  ( ) précisions : ${BLANK}`),
    p('2.1 Le vendeur déclare être propriétaire du véhicule et des accessoires, qu’aucune réserve de propriété, aucun gage, aucun droit de leasing ou de location ni aucun autre droit d’un tiers non mentionné ci-dessus ne les grève, et qu’il a le droit de vendre le véhicule aux conditions du présent contrat. Avant la signature, le vendeur présente à l’acheteur le certificat d’immatriculation et le certificat de conformité, ainsi qu’un extrait du Registre national des gages dont il ressort qu’aucun gage n’est enregistré à son nom sur le véhicule.'),
    p('2.2 Le véhicule est d’occasion et est vendu dans l’état décrit au procès-verbal de livraison (annexe 2). L’acheteur dénonce un vice par écrit au vendeur dans un délai raisonnable après l’avoir découvert ou aurait dû le découvrir.'),

    h('3. Livraison'),
    p(`3.1 Mode de livraison : ( ) enlèvement chez le vendeur  ( ) livraison par le vendeur à l’adresse ${BLANK}. Date de livraison : ${d.handover}.`),
    p('3.2 Le véhicule n’est livré que lorsque'),
    li('1. le présent contrat est signé par les deux parties ;'),
    li('2. le montant exigible avant la livraison (point 4.2) a été reçu sur le compte du vendeur ;'),
    li('3. l’acheteur a produit la preuve de l’assurance de la responsabilité civile en matière de véhicules automoteurs visée au point 7.1, prenant cours à la date de livraison, et la preuve visée au point 7.2 ; et'),
    li('4. l’immatriculation du véhicule au nom de l’acheteur en qualité d’utilisateur auprès de la Direction Immatriculation des Véhicules (DIV) conformément au point 5.3 est obtenue ou acquise pour la date de livraison.'),
    p('3.3 Lors de la livraison, les parties examinent ensemble le véhicule et signent le procès-verbal de livraison (annexe 2), qui mentionne la date et l’heure de la livraison. Les risques sont transférés à l’acheteur lors de la livraison.'),

    h('4. Prix et paiement'),
    sub('4.1 Prix (EUR)'),
    kv('Prix du véhicule (hors TVA)', bare(d.price.net)),
    kv('Accessoires, détaillés et chiffrés séparément (hors TVA)', '–'),
    kv(`TVA ${d.vatPercent} % sur ${bare(d.price.net)}`, bare(d.price.vat)),
    kv('Prix au comptant (TVA comprise)', bare(d.price.gross), true),
    kv('Acompte, payable avant la livraison (comprend la totalité de la TVA de la vente)', bare(d.price.downGross)),
    kv('Solde du prix (sans TVA)', bare(d.price.rest)),
    kv('Coût du crédit : intérêts payables séparément (point 4.4)', interestTotal ?? 'pas d’intérêts'),
    kv(`Prix total à tempérament (acompte et échéances 1 à ${n} ; hors intérêts payables séparément)`, bare(d.price.gross), true),
    p('Dans le présent contrat, le prix au comptant et le prix total à tempérament s’entendent TVA comprise. Les intérêts étant payés séparément, ces deux montants sont égaux.'),

    sub('4.2 Facture et TVA'),
    p('Le vendeur émet pour la livraison du véhicule une facture unique portant sur la totalité du prix, avec mention distincte de la TVA. L’acompte, qui comprend la totalité de la TVA de la vente, est exigible avant la livraison. La livraison est effectuée au moment où le véhicule est mis à la disposition de l’acheteur ; la TVA devient exigible conformément au Code de la TVA, et, pour un acompte encaissé avant la livraison, au moment de son encaissement.'),
    p('Les factures et notes de crédit sont émises sous forme de factures électroniques structurées via le réseau Peppol, conformément à l’obligation applicable entre assujettis belges depuis le 1er janvier 2026. L’acheteur veille à pouvoir les recevoir via l’identifiant Peppol mentionné au point 1. Une représentation PDF n’est qu’une copie et ne constitue pas une facture.'),

    sub('4.3 Échéances'),
    p(`Durée ${n} mois. Nombre d’échéances ${n}.`),
    ...(line ? [p(line)] : []),
    p(`Dernière échéance ${n} : ${eur(last.principal)}, payable le ${last.due}.`),
    p(`Les échéances ne comprennent pas de TVA, la totalité de la TVA de la vente ayant été portée en compte sur la facture n° ${d.firstInvoiceNumber ?? BLANK}. Les demandes de paiement relatives aux échéances ne sont pas des factures et ne mentionnent pas de TVA.`),
    p('Plan de paiement : annexe 1.'),
    p('Le paiement par échéances est expressément convenu (article 4, § 3, de la loi du 2 août 2002).'),

    sub('4.4 Intérêts'),
    p(
      d.ratePercent
        ? `Les parties conviennent, séparément de la livraison du véhicule, d’un octroi de crédit par le vendeur : le solde du prix porte, à compter de la date de livraison, un intérêt fixe de ${d.ratePercent} pour cent l’an. L’intérêt est calculé sur le solde restant dû selon le nombre réel de jours (jours réels / 365) et est porté en compte et payé séparément avec chaque échéance. En cas de paiement conforme au plan, les intérêts s’élèvent au total à ${interestTotal ?? BLANK} (annexe 1). L’octroi de crédit est exempté de TVA (article 44, § 3, 5°, du Code de la TVA).`
        : 'Le solde du prix ne porte pas intérêt.',
    ),
    p('L’acheteur n’est redevable d’aucun intérêt, frais ou rémunération autres que ceux mentionnés dans le présent contrat.'),

    sub('4.5 Intérêts de retard'),
    p('Les échéances sont fixées à des dates du calendrier. À défaut de paiement à l’échéance, l’acheteur est redevable de plein droit et sans mise en demeure, à compter du jour suivant l’échéance, d’intérêts de retard au taux fixé par l’article 5 de la loi du 2 août 2002 concernant la lutte contre le retard de paiement dans les transactions commerciales. Si l’intérêt visé au point 4.4 est plus élevé, il reste dû pendant le retard. Les intérêts échus ne produisent eux-mêmes intérêt qu’aux conditions de l’article 5.207 du Code civil.'),

    sub('4.6 Paiement anticipé'),
    p('Le terme est stipulé en faveur de l’acheteur (article 5.153 du Code civil). L’acheteur peut à tout moment payer anticipativement tout ou partie du solde. L’intérêt visé au point 4.4 n’est dû que jusqu’au jour de la réception du paiement. Aucune indemnité de remploi n’est due. Un paiement anticipé partiel est imputé sur les dernières échéances, sauf indication contraire de l’acheteur.'),

    sub('4.7 Autres frais'),
    p('En cas de retard de paiement, l’acheteur est redevable de l’indemnité forfaitaire de 40 euros visée à l’article 6 de la loi du 2 août 2002, sans préjudice d’un dédommagement raisonnable pour des frais de recouvrement plus élevés. L’acheteur supporte également les frais nécessaires de reprise, de transport, d’expertise et de vente du véhicule dans le cas visé au point 9. Les frais d’immatriculation auprès de la DIV et de la plaque de l’acheteur sont à charge de l’acheteur. Aucun autre frais n’est porté en compte.'),

    sub('4.8 Imputation des paiements'),
    p('Les paiements de l’acheteur sont imputés exclusivement sur les dettes nées du présent contrat : d’abord sur les frais échus, ensuite sur les intérêts échus, puis sur les échéances, en commençant par la plus ancienne (articles 5.208 à 5.210 du Code civil).'),

    h('5. Réserve de propriété, immatriculation et utilisation'),
    p('5.1 Le vendeur se réserve la propriété du véhicule et des accessoires jusqu’au paiement intégral du prix total à tempérament et des intérêts visés au point 4.4 (article 69 du Livre III, Titre XVII, du Code civil). Le transfert de propriété ne dépend pas du paiement d’autres dettes que celles nées du présent contrat. La présente clause est établie par écrit avant la livraison du véhicule.'),
    p('5.2 Le vendeur a le droit de faire enregistrer la réserve de propriété dans le Registre national des gages (article 29, § 2, du Livre III, Titre XVII, du Code civil). Le présent contrat vaut information écrite de cet enregistrement à l’acheteur ; le vendeur communique en outre à l’acheteur le numéro d’enregistrement. Le vendeur renouvelle l’enregistrement avant l’expiration du délai de dix ans si le contrat dure plus longtemps et le fait radier dans les quinze jours du paiement intégral (article 36, § 1er).'),
    p('5.3 Le véhicule est immatriculé auprès de la DIV au nom de l’acheteur en qualité d’utilisateur, avec une plaque de l’acheteur (article 10 de l’arrêté royal du 20 juillet 2001 relatif à l’immatriculation des véhicules). Le vendeur y consent et ne demande pas lui-même l’immatriculation à son nom. Le vendeur retire sa plaque du véhicule et en dispose conformément à l’article 35 dudit arrêté. L’immatriculation au nom de l’acheteur ne prouve pas sa propriété. La taxe de circulation est à charge de l’acheteur.'),
    p('5.4 Avant d’utiliser le véhicule pour le transport de marchandises par route pour compte d’autrui, l’acheteur fait inscrire le numéro d’immatriculation dans l’eRegistre des entreprises de transport par route et dispose d’une copie certifiée conforme de sa licence pour ce véhicule (articles 20 et 21 de l’arrêté royal du 22 mai 2014 relatif au transport de marchandises par route). Une copie du présent contrat se trouve à bord du véhicule. Le véhicule est exclusivement à la disposition de l’acheteur.'),
    p('5.5 Dès la réception du dernier paiement dû sur le compte du vendeur, la propriété est transférée à l’acheteur sans autre déclaration. Le vendeur confirme le transfert de propriété par écrit dans les sept jours.'),
    p('5.6 Tant que la propriété n’est pas transférée, l’acheteur ne peut, sans l’accord écrit préalable du vendeur,'),
    li('1. vendre, échanger, donner le véhicule ou en disposer de quelque autre manière ;'),
    li('2. donner le véhicule en gage ou l’inclure dans une convention de gage ;'),
    li('3. louer, prêter le véhicule ou en céder de toute autre manière la possession ou l’usage à un tiers ;'),
    li('4. faire immatriculer le véhicule dans un autre État ou faire radier son immatriculation en Belgique ;'),
    li('5. apporter au véhicule des modifications nécessitant un nouveau contrôle technique ou une nouvelle réception ;'),
    li('6. unir le véhicule ou ses accessoires à d’autres biens, ou en retirer des accessoires pour les céder.'),
    p('La conduite du véhicule dans le cadre du transport propre de l’acheteur par ses travailleurs ou par des intérimaires ne constitue pas une cession au sens du 3.'),
    p('5.7 L’acheteur peut utiliser le véhicule pour ses propres transports dans la zone contractuelle : les États de l’EEE et la Suisse. Toute utilisation hors de la zone contractuelle requiert l’accord écrit préalable du vendeur.'),
    p('5.8 En cas de saisie ou d’autre mesure d’un tiers sur le véhicule, l’acheteur signale la propriété du vendeur et avertit immédiatement le vendeur par écrit, copie des pièces à l’appui. Il en va de même en cas de demande de faillite ou de réorganisation judiciaire de l’acheteur.'),

    h('6. Entretien et contrôle technique'),
    p(`6.1 L’entretien périodique n’est pas compris dans le prix. ( ) Les parties concluent un contrat d’entretien distinct (annexe 4), selon lequel le vendeur entretient le véhicule deux fois par an. L’entretien comprend le remplacement des huiles et filtres du moteur et de la boîte de vitesses ainsi que la lecture des codes d’erreur. Le prix s’élève à ${BLANK} euros hors TVA par intervention et est facturé TVA comprise après l’entretien.`),
    p('6.2 L’acheteur supporte tous les autres frais d’utilisation et d’entretien du véhicule, tels que réparations, pneus, vitrages, freins, carburant, AdBlue, péages et nettoyage.'),
    p('6.3 L’acheteur maintient le véhicule en bon état, l’utilise conformément à sa destination et signale sans délai au vendeur les dommages et défauts susceptibles d’en diminuer sensiblement la valeur.'),
    p('6.4 L’acheteur fait effectuer en temps utile le contrôle technique périodique légalement obligatoire et transmet le certificat de contrôle au vendeur via le service RAHTIS ou par tout autre écrit.'),
    p('6.5 Droit d’inspection du vendeur : le vendeur peut inspecter le véhicule tous les ( ) deux ( ) trois mois, sur rendez-vous, au siège de l’acheteur. L’inspection fait l’objet d’un procès-verbal.'),

    h('7. Assurances'),
    p('7.1 Le véhicule doit être assuré pendant toute la durée du contrat conformément à la loi du 21 novembre 1989 relative à l’assurance obligatoire de la responsabilité en matière de véhicules automoteurs. L’acheteur souscrit et paie cette assurance. Tant qu’elle est en cours, l’obligation du vendeur en qualité de propriétaire est suspendue (article 2, § 1er, de ladite loi). L’acheteur signale immédiatement au vendeur toute suspension, résiliation ou fin de l’assurance.'),
    p(`7.2 L’acheteur souscrit à ses frais une assurance omnium couvrant au moins les dégâts par collision, incendie, vol et vandalisme, avec une franchise de ${BLANK} euros au maximum, et la maintient jusqu’au transfert de propriété. Le vendeur est mentionné dans la police en qualité de propriétaire et de bénéficiaire des indemnités relatives au véhicule. Avant la livraison, l’acheteur remet au vendeur une confirmation écrite de l’assureur selon laquelle les indemnités sont versées au vendeur et l’assureur informe le vendeur du non-paiement de la prime et de la fin du contrat.`),
    p('7.3 La perte, la destruction ou l’endommagement du véhicule ne libèrent pas l’acheteur de son obligation de paiement. Une indemnité d’assurance versée au vendeur est imputée, comme un paiement anticipé au sens du point 4.6, sur les dettes nées du présent contrat et n’est affectée qu’à celles-ci. L’excédent est versé sans délai à l’acheteur.'),

    h('8. Géolocalisation'),
    p('8.1 Pendant la durée du contrat, le véhicule est équipé d’un dispositif de géolocalisation installé ou agréé par le vendeur. L’acheteur ne peut ni retirer ce dispositif ni en empêcher le fonctionnement.'),
    p('8.2 Le vendeur ne voit que le kilométrage et l’indication de la présence du véhicule dans la zone contractuelle (point 5.7). La position précise n’est affichée au vendeur que si'),
    li('1. une plainte a été déposée pour vol ou détournement du véhicule ;'),
    li('2. le véhicule s’est trouvé hors de la zone contractuelle pendant plus de 24 heures sans l’accord du vendeur ; ou'),
    li('3. les conditions du point 9.1 sont réunies ou le contrat est résolu.'),
    p('8.3 Le vendeur est responsable du traitement des données de géolocalisation. Les données sont traitées pour protéger la propriété du vendeur, sur la base de son intérêt légitime (article 6, paragraphe 1, f), du Règlement (UE) 2016/679). Le vendeur n’utilise pas ces données pour contrôler le temps de travail, la conduite ou les autres prestations ou comportements des conducteurs. Chaque consultation de la position précise est enregistrée avec son motif et communiquée à l’acheteur dans les 3 jours, sauf si cette communication compromet la recherche d’une infraction. Les données de position précise sont effacées après 30 jours ou, si elles ont été consultées sur la base du point 8.2, dès que l’affaire est clôturée.'),
    p('8.4 Le vendeur établit pour les conducteurs l’information visée à l’article 14 du Règlement (UE) 2016/679 ; l’acheteur la remet à ses conducteurs avant la livraison. L’acheteur est responsable, en qualité d’employeur, du respect des règles relatives à la protection de la vie privée des travailleurs et de l’information et de la consultation éventuellement requises des représentants des travailleurs.'),
    p('8.5 ( ) Le véhicule peut être équipé d’un dispositif d’immobilisation à distance. Il ne peut être activé que lorsque le véhicule est à l’arrêt et uniquement si (a) la police le demande ou y consent après une plainte pour vol du véhicule, ou (b) l’acheteur y consent par écrit à ce moment. Le dispositif n’est pas utilisé pour obtenir un paiement ni pour reprendre le véhicule ; la reprise a lieu exclusivement conformément au point 9.'),

    h('9. Inexécution, résolution et reprise'),
    p('9.1 En raison d’un retard de paiement, le vendeur ne peut agir conformément au point 9.2 que si'),
    li(`1. l’acheteur n’a pas payé, en tout ou en partie, au moins deux échéances et que le montant arriéré atteint au moins ${pct} pour cent du prix total à tempérament, ou que l’acheteur n’a pas payé la dernière échéance ou la totalité du solde ; et`),
    li('2. le vendeur a mis l’acheteur en demeure par envoi recommandé ou par e-mail avec accusé de réception, lui a accordé un délai d’au moins quinze jours pour payer le montant arriéré et l’a informé qu’à l’expiration de ce délai il résoudra le contrat ou rendra exigible la totalité du solde, et que ce délai a expiré sans paiement intégral.'),
    p(`${pct} pour cent du prix total à tempérament du présent contrat représentent ${eur(d.price.tenth)}.`),
    p('9.2 Si les conditions du point 9.1 sont réunies, le vendeur peut, à son choix et par notification écrite,'),
    li('1. rendre immédiatement exigible la totalité du solde restant dû ; pour la période postérieure à l’exigibilité, aucun intérêt n’est dû au titre du point 4.4, mais uniquement des intérêts de retard au titre du point 4.5 ; ou'),
    li('2. résoudre le contrat sans intervention préalable du juge (article 5.92 du Code civil), en indiquant les manquements, et revendiquer le véhicule (article 69 du Livre III, Titre XVII, du Code civil).'),
    p('9.3 Le vendeur peut résoudre le contrat de la même manière si l’acheteur manque gravement à l’une des obligations suivantes et ne remédie pas au manquement dans les quinze jours d’une mise en demeure écrite, sauf si le manquement, par sa nature, ne peut être réparé :'),
    li('1. les interdictions du point 5.6 ;'),
    li('2. les obligations d’immatriculation et de licence des points 5.3 et 5.4 ;'),
    li('3. l’obligation de maintenir les assurances des points 7.1 et 7.2, quelle que soit la raison pour laquelle la couverture prend fin ou ne couvre plus le véhicule ;'),
    li('4. le contrôle technique périodique (point 6.4) ;'),
    li('5. l’interdiction de retirer le dispositif de géolocalisation ou d’en empêcher le fonctionnement (point 8.1) ;'),
    li('6. l’obligation d’information du point 5.8.'),
    p('9.4 Après la résolution, l’acheteur restitue sans délai au vendeur le véhicule avec ses accessoires, ses clés, le certificat d’immatriculation, le certificat de conformité et les documents d’entretien, et fait radier l’immatriculation à son nom. Le vendeur ne peut prendre possession du véhicule sans l’accord ou contre la volonté de l’acheteur. Si l’acheteur ne restitue pas volontairement le véhicule, le vendeur en poursuit la restitution en justice, le cas échéant en référé ou au moyen d’une saisie-revendication ; l’exécution est confiée à un huissier de justice.'),
    p('9.5 Après la restitution, les parties établissent le décompte suivant. La valeur du véhicule au moment de la restitution est fixée, à défaut d’accord écrit des parties, par un expert désigné par les deux parties ou, à défaut d’accord sur l’expert, par un expert désigné par le président du tribunal de l’entreprise du siège du vendeur, en tant que valeur vénale normale hors TVA ; il est également tenu compte du prix au comptant mentionné dans le présent contrat, de la durée d’utilisation et de l’état d’entretien. Le vendeur a droit aux échéances échues et impayées jusqu’à la résolution, au solde non encore échu du prix, aux intérêts dus jusqu’à la restitution selon les points 4.4 et 4.5 et aux frais visés au point 4.7. La valeur fixée du véhicule est imputée sur ces montants. Si la valeur dépasse la créance du vendeur, celui-ci paie la différence à l’acheteur dans les quinze jours de la fixation de la valeur (article 72 du Livre III, Titre XVII, du Code civil). Si la valeur est inférieure, l’acheteur doit la différence à titre de dommages et intérêts, et pas davantage. L’acheteur peut prouver que le dommage du vendeur est moindre.'),
    p('9.6 Le traitement de la résolution en matière de TVA suit le Code de la TVA. Le vendeur émet via Peppol une note de crédit relative à la facture visée au point 4.2, dans la mesure où la livraison est anéantie, et les parties régularisent la TVA et la déduction pour la période de la restitution. Dans le décompte visé au point 9.5, la TVA payée par l’acheteur et récupérée par le vendeur à la suite de la note de crédit est portée au crédit de l’acheteur.'),
    p('9.7 L’acheteur peut éviter la résolution en payant, dans le délai du point 9.1, le montant arriéré avec les intérêts de retard et les frais. Après la résolution, l’acheteur peut conserver ou racheter le véhicule jusqu’à quinze jours après la restitution en payant en une fois la totalité du montant revenant au vendeur selon le point 9.5 ; dans ce cas, le contrat est réputé poursuivi et exécuté.'),
    p('9.8 En cas de faillite de l’acheteur, le vendeur introduit l’action en revendication avant le dépôt du premier procès-verbal de vérification des créances (article XX.194 du Code de droit économique). Aucune autorité publique n’établit le décompte entre les parties ; les litiges sont tranchés par le juge.'),
    p('9.9 Si la vente prend fin par la reprise du véhicule par le vendeur ou par une résiliation d’un commun accord, le vendeur l’indique sans délai dans le service RAHTIS. À partir de cette indication, aucune demande de paiement ni aucun rappel de paiement n’est plus établi via le service. Cette indication ne modifie pas les droits et obligations des parties ; le décompte selon le point 9.5 est établi entre les parties.'),

    h('10. Partage de données dans le service RAHTIS'),
    p('10.1 Les parties conviennent que, pendant la durée du contrat, le service RAHTIS affiche au vendeur le kilométrage, les données d’entretien, de défauts, d’inspection et de contrôle technique du véhicule, l’état des paiements et la position dans les limites du point 8. Les données relatives aux missions de transport et aux recettes du véhicule ne sont affichées au vendeur que sous forme de synthèse mensuelle et uniquement si l’acheteur l’a spécialement autorisé dans le service.'),
    p('10.2 Aivomaa Oy (RAHTIS) n’est pas partie au présent contrat. Elle met uniquement à la disposition des parties le calcul, les documents contractuels et de facturation, les rappels de paiement et les notifications. Elle n’accorde aucun financement, ne donne aucun cautionnement ni aucune garantie, ne reçoit aucun paiement, ne recouvre aucune créance et n’est pas responsable des obligations des parties. Les factures établies via le service sont émises au nom et pour le compte du vendeur. Aivomaa Oy ne fournit aucun conseil juridique ou fiscal. Elle traite des données à caractère personnel pour le compte des parties conformément aux conditions d’utilisation du service et au contrat de sous-traitance.'),

    h('11. Dispositions finales'),
    p('11.1 Le vendeur peut céder ses créances nées du présent contrat, avec la réserve de propriété, à un établissement de crédit ou à une entreprise de financement. La cession est notifiée par écrit à l’acheteur ; après cette notification, l’acheteur ne peut plus payer valablement qu’au cessionnaire.'),
    p('11.2 Les notifications prévues par le présent contrat sont faites par écrit aux adresses e-mail mentionnées au point 1, sauf lorsque le présent contrat exige un envoi recommandé. Une notification par e-mail est réputée reçue le jour ouvrable suivant son envoi. Chaque partie communique sans délai toute modification de son adresse ou de son adresse e-mail.'),
    p('11.3 Le présent contrat est régi par le droit belge.'),
    p('11.4 Les litiges relèvent de la compétence exclusive du tribunal de l’entreprise du siège du vendeur. Le vendeur peut néanmoins demander des mesures provisoires ou conservatoires au juge du lieu où se trouve le véhicule.'),
    p('11.5 Toute modification du présent contrat est faite par écrit.'),
    p('11.6 Si une disposition du présent contrat est nulle, les autres dispositions restent applicables.'),
    p('11.7 Le contrat est signé avant la livraison du véhicule, soit à la main en deux exemplaires originaux, chaque partie recevant le sien, soit par les deux parties au moyen d’une signature électronique qualifiée, auquel cas chaque partie reçoit le document électronique signé.'),

    h('12. Signatures'),
    p(`Lieu et date : ${LONG_BLANK}`),
    { kind: 'sign', left: [`Vendeur : ${d.seller.name}`, 'nom, qualité'], right: [`Acheteur : ${d.buyer.name}`, 'nom, qualité'] },
    p('Annexes : 1. Plan de paiement · 2. Procès-verbal de livraison · 3. Facture visée au point 4.2 · 4. Contrat d’entretien · 5. Information sur la protection des données pour les conducteurs'),
  ];

  const annexes: ContractBlock[] = [
    { kind: 'annex', text: 'Annexe 1 – Plan de paiement' },
    { kind: 'meta', text: `Contrat n° ${d.number} · Véhicule ${d.vehicle.make}, VIN ${LONG_BLANK}` },
    {
      kind: 'table',
      head: ['N°', 'Échéance', 'Échéance (capital) EUR', 'Intérêts EUR (exemptés, art. 44, § 3, 5°, Code de la TVA)', 'À payer EUR', 'Solde après paiement EUR'],
      rows: [
        ['Acompte', 'avant la livraison', bare(d.price.downGross), '–', bare(d.price.downGross), bare(d.price.rest)],
        ...d.plan.map((r) => [String(r.n), r.due, bare(r.principal), bare(r.interest), bare(r.total), bare(r.balance)]),
      ],
      foot: ['Total', '', bare(d.price.gross), bare(d.planTotals.interest), bare(d.planTotals.all), ''],
    },
    p(`Les intérêts sont calculés pour un paiement conforme au plan (taux annuel ${d.ratePercent ?? '0'} %, jours réels / 365, à compter de la livraison le ${d.handover}). En cas de paiement anticipé ou tardif, ils varient conformément aux points 4.4 à 4.6.`),
    p(`Seuil du point 9.1 : ${pct} % du prix total à tempérament = ${eur(d.price.tenth)}.`),

    { kind: 'annex', text: 'Annexe 2 – Procès-verbal de livraison' },
    { kind: 'meta', text: `Contrat n° ${d.number} · Vendeur ${d.seller.name} · Acheteur ${d.buyer.name}` },
    kv('Véhicule', d.vehicle.make),
    kv('VIN', LONG_BLANK),
    kv('Numéro d’immatriculation de l’acheteur', BLANK),
    kv('Kilométrage à la livraison', `${BLANK} km`),
    kv('Heures de fonctionnement (le cas échéant)', BLANK),
    kv('Prochain contrôle technique périodique', DATE_BLANK),
    kv('Carburant / AdBlue', `${BLANK} / ${BLANK}`),
    kv('Pneus (profondeur de sculpture par essieu)', LONG_BLANK),
    kv('Accessoires remis', LONG_BLANK),
    kv('Nombre de clés', BLANK),
    kv('Documents remis', `certificat d’immatriculation, certificat de conformité, carnet d’entretien, ${BLANK}`),
    kv('Enregistrement de la réserve de propriété au Registre national des gages', `( ) n° ${BLANK} du ${DATE_BLANK}  ( ) non enregistrée`),
    kv('Défauts et dommages constatés', `${LONG_BLANK}, photos n° ${BLANK}`),
    kv('Dispositif de géolocalisation installé et testé', '( ) oui  ( ) non'),
    p(`Le véhicule a été livré à l’acheteur le ${DATE_BLANK} à __.__ heures, après la signature du contrat de vente n° ${d.number} par les deux parties et le paiement du montant exigible avant la livraison. L’acheteur confirme savoir que le véhicule reste la propriété du vendeur jusqu’au paiement intégral.`),
    p(`Lieu, date : ${LONG_BLANK}`),
    { kind: 'sign', left: [`Vendeur : ${d.seller.name}`, ''], right: [`Acheteur : ${d.buyer.name}`, ''] },
  ];
  return { main, annexes };
}

export function beContractText(d: ContractPdfInput): ContractDocument {
  const langs = beContractLanguages(d);
  const both = langs.length === 2;
  const pages: ContractBlock[][] = [];
  for (const l of langs) {
    const t = l === 'nl' ? textNl(d, both) : textFr(d, both);
    pages.push(t.main, t.annexes);
  }
  const fr = langs.length === 1 && langs[0] === 'fr';
  return {
    title: fr ? `Contrat de vente à tempérament ${d.number}` : `Koopovereenkomst op afbetaling ${d.number}`,
    author: d.seller.name,
    footer: fr
      ? `Contrat ${d.number} · établi dans le service RAHTIS ; Aivomaa Oy n’est pas partie au contrat`
      : both
        ? `Overeenkomst / Contrat ${d.number} · RAHTIS; Aivomaa Oy is geen partij / n’est pas partie`
        : `Overeenkomst ${d.number} · opgesteld in de dienst RAHTIS; Aivomaa Oy is geen partij bij de overeenkomst`,
    pages,
  };
}
