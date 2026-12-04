/**
 * Открытая страница «Техника на продажу в рассрочку» (решение владельца
 * 23.11.2026): объявления видят все, без входа. Здесь адрес страницы, её
 * тексты на десяти языках и отбор объявлений по стране и классу машины.
 *
 * Слова — те же, что в калькуляторе (installmentI18n) и в разделе кабинета
 * (installments/i18n), их сверяли носители языка: «käsiraha», «kontantinsats»,
 * «sissemakse», «wpłata własna», «Anzahlung» и т. д. Кнопки «Hae mukaan» и
 * «Kirjaudu», строка «{months} kk · käsiraha {down}» и названия классов
 * машин берутся из уже существующих текстов, а не повторяются здесь.
 *
 * Обращение: немецкий — «Sie», шведский — «du», польский — «Ty». Финская
 * марка склоняется: RAHTIKSEEN, RAHTIKSEN, RAHTIKSESSA.
 *
 * Страница — для всех открытых стран (24.11.2026): о счетах сказано, что в
 * Польше и Румынии их выставляет сам продавец в KSeF / RO e-Factura, а
 * RAHTIS присылает уведомления о платеже (sellerInvoices.ts).
 *
 * Без зависимостей от приложения: модуль читают страницы и тесты.
 */
import type { Locale } from '../i18n/config.ts';

/** /fi/kalusto-osamaksulla; на остальных языках — /{язык}/equipment-for-sale. */
export function equipmentSalePath(locale: Locale | string): string {
  return locale === 'fi' ? '/kalusto-osamaksulla' : '/equipment-for-sale';
}

export type EquipmentSaleCopy = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  lede: string;
  /** Кнопка входа с возвратом в каталог кабинета. */
  ctaOffer: string;
  listTitle: string;
  filterCountry: string;
  filterClass: string;
  filterAll: string;
  /** Подпись цены: без НДС. */
  priceNote: string;
  emptyTitle: string;
  emptyText: string;
  emptyFiltered: string;
  showAll: string;
  howTitle: string;
  how: { title: string; text: string }[];
  calcLink: string;
  /** RAHTIS — не сторона сделки. */
  notParty: string;
  /** Сделка внутри одной страны; цены в валюте объявления. */
  sameCountry: string;
  finalTitle: string;
  finalText: string;
  /** Ссылка на эту страницу из подвала главной и из калькулятора. */
  linkLabel: string;
};

const fi: EquipmentSaleCopy = {
  metaTitle: 'Kuorma-autot ja kalusto osamaksulla – myytävät autot',
  metaDescription:
    'Tarkastettujen yritysten myymät kuorma-autot, vetoautot ja pakettiautot osamaksulla: hinta, käsiraha ja maksuaika. Tee tarjous kirjautumalla RAHTIKSEEN.',
  eyebrow: 'Kalusto osamaksulla',
  title: 'Myytävät autot osamaksulla',
  lede: 'Tarkastettujen yritysten myymät kuorma-autot, vetoautot, pakettiautot ja kippiautot. Hinta, käsiraha ja maksuerien määrä näkyvät heti – tarjouksen teet kirjautuneena.',
  ctaOffer: 'Kirjaudu ja tee tarjous',
  listTitle: 'Myynnissä nyt',
  filterCountry: 'Maa',
  filterClass: 'Autotyyppi',
  filterAll: 'Kaikki',
  priceNote: 'alv 0 %',
  emptyTitle: 'Myynnissä ei ole autoja juuri nyt',
  emptyText: 'Onko sinulla kuorma-auto tai muuta kalustoa myytävänä? Rekisteröidy, lisää auto ja julkaise ilmoitus – se näkyy tällä sivulla ja tarkastetuille kuljetusliikkeille.',
  emptyFiltered: 'Näillä valinnoilla ei löytynyt autoja.',
  showAll: 'Näytä kaikki',
  howTitle: 'Näin kauppa etenee',
  how: [
    {
      title: 'Myyjä julkaisee ilmoituksen',
      text: 'Jokainen RAHTIKSEEN rekisteröitynyt ja tarkastettu yritys voi myydä autonsa osamaksulla. Auton tiedot tarkastetaan ennen julkaisua.',
    },
    {
      title: 'Ostaja tekee tarjouksen',
      text: 'Ostajana on tarkastettu kuljetusliike, jolla on voimassa oleva liikennelupa ja vakuutus. Hinnasta, käsirahasta ja maksuajasta sovitaan palvelussa.',
    },
    {
      title: 'Sopimus, asiakirjat ja muistutukset',
      text: 'RAHTIS laatii sopimuksen, maksusuunnitelman ja laskut myyjän nimissä ja muistuttaa maksueristä. Ostaja maksaa suoraan myyjän tilille. Puolassa ja Romaniassa myyjä laatii laskut itse KSeF- tai RO e-Factura -järjestelmässä, ja RAHTIS lähettää maksuilmoitukset.',
    },
  ],
  calcLink: 'Laske kauppa osamaksulaskurilla',
  notParty: 'RAHTIS ei ole kaupan osapuoli: kauppa tehdään myyjän ja ostajan välillä, eikä RAHTIS vastaanota maksuja.',
  sameCountry: 'Kauppa tehdään aina saman maan yritysten kesken. Hinnat ovat ilmoituksen valuutassa ilman arvonlisäveroa.',
  finalTitle: 'Onko sinulla auto myytävänä?',
  finalText: 'Rekisteröidy, lisää auto ja julkaise ilmoitus. Sopimus, asiakirjat ja muistutukset hoituvat RAHTIKSESSA.',
  linkLabel: 'Myytävät autot osamaksulla',
};

const en: EquipmentSaleCopy = {
  metaTitle: 'Trucks and equipment for sale in instalments',
  metaDescription:
    'Trucks, tractor units and vans sold by verified companies in instalments: price, down payment and term. Sign in to RAHTIS to make an offer.',
  eyebrow: 'Equipment in instalments',
  title: 'Trucks for sale in instalments',
  lede: 'Trucks, tractor units, vans and tippers sold by verified companies. The price, down payment and number of instalments are shown up front – you make an offer once signed in.',
  ctaOffer: 'Sign in to make an offer',
  listTitle: 'For sale now',
  filterCountry: 'Country',
  filterClass: 'Vehicle type',
  filterAll: 'All',
  priceNote: 'excl. VAT',
  emptyTitle: 'No vehicles for sale right now',
  emptyText: 'Do you have a truck or other equipment to sell? Register, add the vehicle and publish a listing – it appears on this page and is shown to verified carriers.',
  emptyFiltered: 'No vehicles match these filters.',
  showAll: 'Show all',
  howTitle: 'How a sale works',
  how: [
    {
      title: 'The seller publishes a listing',
      text: 'Any verified company registered in RAHTIS can sell its vehicle in instalments. The vehicle details are checked before the listing goes live.',
    },
    {
      title: 'The buyer makes an offer',
      text: 'The buyer is a verified carrier with a valid operating licence and insurance. The price, down payment and term are agreed in the service.',
    },
    {
      title: 'Contract, documents and reminders',
      text: 'RAHTIS prepares the contract, the payment plan and the invoices in the seller’s name and sends reminders of the instalments. The buyer pays straight to the seller’s account. In Poland and Romania the seller issues the invoices in KSeF or RO e-Factura, and RAHTIS sends payment notices.',
    },
  ],
  calcLink: 'Work out a sale with the instalment calculator',
  notParty: 'RAHTIS is not a party to the sale: the sale is made between the seller and the buyer, and RAHTIS does not receive the payments.',
  sameCountry: 'A sale is always made between companies of the same country. Prices are in the currency of the listing, excluding VAT.',
  finalTitle: 'Do you have a vehicle to sell?',
  finalText: 'Register, add the vehicle and publish a listing. The contract, documents and reminders are handled in RAHTIS.',
  linkLabel: 'Trucks for sale in instalments',
};

const sv: EquipmentSaleCopy = {
  metaTitle: 'Lastbilar och fordon till salu på avbetalning',
  metaDescription:
    'Lastbilar, dragbilar och skåpbilar som kontrollerade företag säljer på avbetalning: pris, kontantinsats och löptid. Logga in i RAHTIS och lämna bud.',
  eyebrow: 'Fordon på avbetalning',
  title: 'Fordon till salu på avbetalning',
  lede: 'Lastbilar, dragbilar, skåpbilar och tippbilar som säljs av kontrollerade företag. Pris, kontantinsats och antal delbetalningar syns direkt – du lämnar bud när du är inloggad.',
  ctaOffer: 'Logga in och lämna bud',
  listTitle: 'Till salu nu',
  filterCountry: 'Land',
  filterClass: 'Fordonstyp',
  filterAll: 'Alla',
  priceNote: 'exkl. moms',
  emptyTitle: 'Inga fordon till salu just nu',
  emptyText: 'Har du en lastbil eller annat fordon att sälja? Registrera dig, lägg till fordonet och publicera en annons – den visas på den här sidan och för kontrollerade åkerier.',
  emptyFiltered: 'Inga fordon matchar dina val.',
  showAll: 'Visa alla',
  howTitle: 'Så går köpet till',
  how: [
    {
      title: 'Säljaren publicerar en annons',
      text: 'Alla kontrollerade företag som är registrerade i RAHTIS kan sälja sitt fordon på avbetalning. Fordonets uppgifter kontrolleras innan annonsen publiceras.',
    },
    {
      title: 'Köparen lämnar bud',
      text: 'Köparen är ett kontrollerat åkeri med giltigt trafiktillstånd och giltig försäkring. Pris, kontantinsats och löptid avtalas i tjänsten.',
    },
    {
      title: 'Avtal, dokument och påminnelser',
      text: 'RAHTIS upprättar avtalet, betalningsplanen och fakturorna i säljarens namn och påminner om delbetalningarna. Köparen betalar direkt till säljarens konto. I Polen och Rumänien utfärdar säljaren fakturorna själv i KSeF eller RO e-Factura, och RAHTIS skickar betalningsavier.',
    },
  ],
  calcLink: 'Räkna på köpet med avbetalningskalkylatorn',
  notParty: 'RAHTIS är inte part i köpet: köpet sker mellan säljaren och köparen, och RAHTIS tar inte emot betalningarna.',
  sameCountry: 'Köp sker alltid mellan företag i samma land. Priserna anges i annonsens valuta, exklusive moms.',
  finalTitle: 'Har du ett fordon att sälja?',
  finalText: 'Registrera dig, lägg till fordonet och publicera en annons. Avtal, dokument och påminnelser sköts i RAHTIS.',
  linkLabel: 'Fordon till salu på avbetalning',
};

const et: EquipmentSaleCopy = {
  metaTitle: 'Veokid ja sõidukid müügil järelmaksuga',
  metaDescription:
    'Kontrollitud ettevõtete müüdavad veokid, sadulveokid ja kaubikud järelmaksuga: hind, sissemakse ja periood. Pakkumise tegemiseks logi sisse.',
  eyebrow: 'Sõidukid järelmaksuga',
  title: 'Järelmaksuga müügil olevad sõidukid',
  lede: 'Kontrollitud ettevõtete müüdavad veokid, sadulveokid, kaubikud ja kallurid. Hind, sissemakse ja osamaksete arv on kohe näha – pakkumise saad teha pärast sisselogimist.',
  ctaOffer: 'Logi sisse ja tee pakkumine',
  listTitle: 'Praegu müügil',
  filterCountry: 'Riik',
  filterClass: 'Sõiduki tüüp',
  filterAll: 'Kõik',
  priceNote: 'käibemaksuta',
  emptyTitle: 'Praegu pole müügil ühtegi sõidukit',
  emptyText: 'Kas sul on veok või muu sõiduk müüa? Registreeru, lisa sõiduk ja avalda kuulutus – see ilmub sellel lehel ja on nähtav kontrollitud vedajatele.',
  emptyFiltered: 'Nende valikutega sõidukeid ei leitud.',
  showAll: 'Näita kõiki',
  howTitle: 'Kuidas tehing toimub',
  how: [
    {
      title: 'Müüja avaldab kuulutuse',
      text: 'Iga teenuses RAHTIS registreeritud ja kontrollitud ettevõte saab oma sõiduki järelmaksuga müüa. Sõiduki andmed kontrollitakse enne avaldamist.',
    },
    {
      title: 'Ostja teeb pakkumise',
      text: 'Ostja on kontrollitud vedaja, kellel on kehtiv tegevusluba ja kindlustus. Hinnas, sissemakses ja perioodis lepitakse kokku teenuses.',
    },
    {
      title: 'Leping, dokumendid ja meeldetuletused',
      text: 'RAHTIS koostab lepingu, maksegraafiku ja arved müüja nimel ning tuletab osamakseid meelde. Ostja maksab otse müüja kontole. Poolas ja Rumeenias koostab müüja arved ise süsteemis KSeF või RO e-Factura ning RAHTIS saadab makseteatised.',
    },
  ],
  calcLink: 'Arvuta tehing järelmaksukalkulaatoriga',
  notParty: 'RAHTIS ei ole tehingu pool: tehing sõlmitakse müüja ja ostja vahel ning RAHTIS makseid vastu ei võta.',
  sameCountry: 'Tehing sõlmitakse alati sama riigi ettevõtete vahel. Hinnad on kuulutuse vääringus, käibemaksuta.',
  finalTitle: 'Kas sul on sõiduk müüa?',
  finalText: 'Registreeru, lisa sõiduk ja avalda kuulutus. Lepingu, dokumendid ja meeldetuletused korraldab RAHTIS.',
  linkLabel: 'Järelmaksuga müügil olevad sõidukid',
};

const lv: EquipmentSaleCopy = {
  metaTitle: 'Kravas automašīnas un tehnika pārdošanā uz nomaksu',
  metaDescription:
    'Pārbaudītu uzņēmumu kravas automašīnas, vilcēji un furgoni uz nomaksu: cena, pirmā iemaksa un termiņš. Piedāvājumu iesniedziet, pieslēdzoties RAHTIS.',
  eyebrow: 'Tehnika uz nomaksu',
  title: 'Tehnika pārdošanā uz nomaksu',
  lede: 'Pārbaudītu uzņēmumu pārdotas kravas automašīnas, vilcēji, furgoni un pašizgāzēji. Cena, pirmā iemaksa un maksājumu skaits ir redzami uzreiz – piedāvājumu iesniedzat pēc pieslēgšanās.',
  ctaOffer: 'Pieslēgties un iesniegt piedāvājumu',
  listTitle: 'Pašlaik pārdošanā',
  filterCountry: 'Valsts',
  filterClass: 'Transportlīdzekļa veids',
  filterAll: 'Visi',
  priceNote: 'bez PVN',
  emptyTitle: 'Pašlaik pārdošanā nav nevienas automašīnas',
  emptyText: 'Vai jums ir kravas automašīna vai cita tehnika, ko pārdot? Reģistrējieties, pievienojiet automašīnu un publicējiet sludinājumu – tas būs redzams šajā lapā un pārbaudītiem pārvadātājiem.',
  emptyFiltered: 'Ar šiem filtriem nekas netika atrasts.',
  showAll: 'Rādīt visus',
  howTitle: 'Kā notiek darījums',
  how: [
    {
      title: 'Pārdevējs publicē sludinājumu',
      text: 'Ikviens pakalpojumā RAHTIS reģistrēts un pārbaudīts uzņēmums var pārdot savu automašīnu uz nomaksu. Automašīnas dati tiek pārbaudīti pirms publicēšanas.',
    },
    {
      title: 'Pircējs iesniedz piedāvājumu',
      text: 'Pircējs ir pārbaudīts pārvadātājs ar derīgu pārvadājumu licenci un apdrošināšanu. Par cenu, pirmo iemaksu un termiņu vienojas pakalpojumā.',
    },
    {
      title: 'Līgums, dokumenti un atgādinājumi',
      text: 'RAHTIS sagatavo līgumu, maksājumu grafiku un rēķinus pārdevēja vārdā un atgādina par maksājumiem. Pircējs maksā tieši uz pārdevēja kontu. Polijā un Rumānijā rēķinus pārdevējs izraksta pats sistēmā KSeF vai RO e-Factura, un RAHTIS sūta maksājuma paziņojumus.',
    },
  ],
  calcLink: 'Aprēķiniet darījumu ar nomaksas kalkulatoru',
  notParty: 'RAHTIS nav darījuma puse: darījumu noslēdz pārdevējs un pircējs, un RAHTIS maksājumus nesaņem.',
  sameCountry: 'Darījumu vienmēr noslēdz vienas valsts uzņēmumi. Cenas norādītas sludinājuma valūtā, bez PVN.',
  finalTitle: 'Vai jums ir automašīna, ko pārdot?',
  finalText: 'Reģistrējieties, pievienojiet automašīnu un publicējiet sludinājumu. Līgumu, dokumentus un atgādinājumus nodrošina RAHTIS.',
  linkLabel: 'Tehnika pārdošanā uz nomaksu',
};

const lt: EquipmentSaleCopy = {
  metaTitle: 'Sunkvežimiai ir technika parduodami išsimokėtinai',
  metaDescription:
    'Patikrintų įmonių išsimokėtinai parduodami sunkvežimiai, vilkikai ir furgonai: kaina, pradinė įmoka, terminas. Pasiūlymą pateikite prisijungę prie RAHTIS.',
  eyebrow: 'Technika išsimokėtinai',
  title: 'Išsimokėtinai parduodama technika',
  lede: 'Patikrintų įmonių parduodami sunkvežimiai, vilkikai, furgonai ir savivarčiai. Kaina, pradinė įmoka ir įmokų skaičius matomi iš karto – pasiūlymą pateikiate prisijungę.',
  ctaOffer: 'Prisijungti ir pateikti pasiūlymą',
  listTitle: 'Šiuo metu parduodama',
  filterCountry: 'Šalis',
  filterClass: 'Transporto priemonės tipas',
  filterAll: 'Visi',
  priceNote: 'be PVM',
  emptyTitle: 'Šiuo metu parduodamų transporto priemonių nėra',
  emptyText: 'Turite parduoti sunkvežimį ar kitą techniką? Pateikite paraišką, pridėkite transporto priemonę ir paskelbkite skelbimą – jis bus rodomas šiame puslapyje ir patikrintiems vežėjams.',
  emptyFiltered: 'Pagal šiuos filtrus transporto priemonių nerasta.',
  showAll: 'Rodyti visus',
  howTitle: 'Kaip vyksta sandoris',
  how: [
    {
      title: 'Pardavėjas paskelbia skelbimą',
      text: 'Kiekviena RAHTIS sistemoje užregistruota ir patikrinta įmonė gali parduoti savo transporto priemonę išsimokėtinai. Transporto priemonės duomenys patikrinami prieš paskelbiant skelbimą.',
    },
    {
      title: 'Pirkėjas pateikia pasiūlymą',
      text: 'Pirkėjas – patikrintas vežėjas, turintis galiojančią transporto licenciją ir draudimą. Dėl kainos, pradinės įmokos ir termino susitariama sistemoje.',
    },
    {
      title: 'Sutartis, dokumentai ir priminimai',
      text: 'RAHTIS parengia sutartį, mokėjimų grafiką ir sąskaitas pardavėjo vardu bei primena apie įmokas. Pirkėjas moka tiesiai į pardavėjo sąskaitą. Lenkijoje ir Rumunijoje sąskaitas faktūras pardavėjas išrašo pats sistemoje KSeF arba RO e-Factura, o RAHTIS siunčia mokėjimo pranešimus.',
    },
  ],
  calcLink: 'Apskaičiuokite sandorį išsimokėtinio pirkimo skaičiuokle',
  notParty: 'RAHTIS nėra sandorio šalis: sandorį sudaro pardavėjas ir pirkėjas, o RAHTIS mokėjimų nepriima.',
  sameCountry: 'Sandoris visada sudaromas tarp tos pačios šalies įmonių. Kainos nurodytos skelbimo valiuta, be PVM.',
  finalTitle: 'Norite parduoti transporto priemonę?',
  finalText: 'Pateikite paraišką, pridėkite transporto priemonę ir paskelbkite skelbimą. Sutartį, dokumentus ir priminimus parengia RAHTIS.',
  linkLabel: 'Išsimokėtinai parduodama technika',
};

const pl: EquipmentSaleCopy = {
  metaTitle: 'Ciężarówki i sprzęt na raty – oferty sprzedaży',
  metaDescription:
    'Ciężarówki, ciągniki siodłowe i furgony na raty od zweryfikowanych firm: cena, wpłata własna i okres spłaty. Zaloguj się do RAHTIS i złóż ofertę.',
  eyebrow: 'Sprzęt na raty',
  title: 'Pojazdy do kupienia na raty',
  lede: 'Ciężarówki, ciągniki siodłowe, furgony i wywrotki sprzedawane przez zweryfikowane firmy. Cenę, wpłatę własną i liczbę rat widzisz od razu – ofertę składasz po zalogowaniu.',
  ctaOffer: 'Zaloguj się i złóż ofertę',
  listTitle: 'Obecnie na sprzedaż',
  filterCountry: 'Kraj',
  filterClass: 'Rodzaj pojazdu',
  filterAll: 'Wszystkie',
  priceNote: 'netto',
  emptyTitle: 'Obecnie nie ma pojazdów na sprzedaż',
  emptyText: 'Masz ciężarówkę lub inny sprzęt na sprzedaż? Złóż wniosek, dodaj pojazd i opublikuj ogłoszenie – pojawi się na tej stronie i zobaczą je zweryfikowani przewoźnicy.',
  emptyFiltered: 'Brak pojazdów dla wybranych filtrów.',
  showAll: 'Pokaż wszystkie',
  howTitle: 'Jak przebiega sprzedaż',
  how: [
    {
      title: 'Sprzedawca publikuje ogłoszenie',
      text: 'Każda zweryfikowana firma zarejestrowana w serwisie RAHTIS może sprzedać swój pojazd na raty. Dane pojazdu są sprawdzane przed publikacją.',
    },
    {
      title: 'Kupujący składa ofertę',
      text: 'Kupującym jest zweryfikowany przewoźnik z ważną licencją transportową i ważnym ubezpieczeniem. Cenę, wpłatę własną i okres spłaty strony uzgadniają w serwisie.',
    },
    {
      title: 'Umowa, dokumenty i przypomnienia',
      text: 'RAHTIS przygotowuje umowę, harmonogram spłat i faktury w imieniu sprzedawcy oraz przypomina o ratach. Kupujący płaci bezpośrednio na konto sprzedawcy. W Polsce i Rumunii faktury wystawia sam sprzedawca w KSeF lub RO e-Factura, a RAHTIS wysyła informacje o płatności.',
    },
  ],
  calcLink: 'Policz sprzedaż w kalkulatorze rat',
  notParty: 'RAHTIS nie jest stroną transakcji: umowę zawierają sprzedawca i kupujący, a RAHTIS nie przyjmuje płatności.',
  sameCountry: 'Transakcja jest zawsze zawierana między firmami z tego samego kraju. Ceny podane są w walucie ogłoszenia, netto.',
  finalTitle: 'Masz pojazd na sprzedaż?',
  finalText: 'Złóż wniosek, dodaj pojazd i opublikuj ogłoszenie. Umowę, dokumenty i przypomnienia przygotuje RAHTIS.',
  linkLabel: 'Pojazdy do kupienia na raty',
};

const de: EquipmentSaleCopy = {
  metaTitle: 'Lkw und Fahrzeuge auf Raten kaufen – Angebote',
  metaDescription:
    'Lkw, Sattelzugmaschinen und Transporter von geprüften Unternehmen auf Raten: Preis, Anzahlung und Laufzeit. Bei RAHTIS anmelden und Angebot machen.',
  eyebrow: 'Fahrzeuge auf Raten',
  title: 'Fahrzeuge zum Verkauf auf Raten',
  lede: 'Lkw, Sattelzugmaschinen, Transporter und Kipper, die geprüfte Unternehmen verkaufen. Preis, Anzahlung und Anzahl der Raten sehen Sie sofort – ein Angebot machen Sie nach der Anmeldung.',
  ctaOffer: 'Anmelden und Angebot machen',
  listTitle: 'Aktuell zum Verkauf',
  filterCountry: 'Land',
  filterClass: 'Fahrzeugart',
  filterAll: 'Alle',
  priceNote: 'zzgl. USt.',
  emptyTitle: 'Derzeit stehen keine Fahrzeuge zum Verkauf',
  emptyText: 'Haben Sie einen Lkw oder ein anderes Fahrzeug zu verkaufen? Registrieren Sie sich, legen Sie das Fahrzeug an und veröffentlichen Sie eine Anzeige – sie erscheint auf dieser Seite und bei geprüften Transportunternehmen.',
  emptyFiltered: 'Für diese Auswahl wurden keine Fahrzeuge gefunden.',
  showAll: 'Alle anzeigen',
  howTitle: 'So läuft der Kauf ab',
  how: [
    {
      title: 'Der Verkäufer veröffentlicht eine Anzeige',
      text: 'Jedes geprüfte Unternehmen, das bei RAHTIS registriert ist, kann sein Fahrzeug auf Raten verkaufen. Die Fahrzeugdaten werden vor der Veröffentlichung geprüft.',
    },
    {
      title: 'Der Käufer macht ein Angebot',
      text: 'Käufer ist ein geprüftes Transportunternehmen mit gültiger Güterkraftverkehrserlaubnis und gültiger Versicherung. Preis, Anzahlung und Laufzeit werden direkt in RAHTIS vereinbart.',
    },
    {
      title: 'Vertrag, Dokumente und Erinnerungen',
      text: 'RAHTIS erstellt den Vertrag, den Zahlungsplan und die Rechnungen im Namen des Verkäufers und erinnert an die Raten. Der Käufer zahlt direkt auf das Konto des Verkäufers. In Polen und Rumänien stellt der Verkäufer die Rechnungen selbst in KSeF oder RO e-Factura aus, und RAHTIS versendet Zahlungsinformationen.',
    },
  ],
  calcLink: 'Kauf mit dem Ratenrechner durchrechnen',
  notParty: 'RAHTIS ist nicht Partei des Kaufvertrags: Der Kauf kommt zwischen Verkäufer und Käufer zustande, und RAHTIS nimmt keine Zahlungen entgegen.',
  sameCountry: 'Ein Kauf kommt immer zwischen Unternehmen desselben Landes zustande. Die Preise gelten in der Währung der Anzeige, zzgl. Umsatzsteuer.',
  finalTitle: 'Haben Sie ein Fahrzeug zu verkaufen?',
  finalText: 'Registrieren Sie sich, legen Sie das Fahrzeug an und veröffentlichen Sie eine Anzeige. Vertrag, Dokumente und Erinnerungen übernimmt RAHTIS.',
  linkLabel: 'Fahrzeuge zum Verkauf auf Raten',
};

const ru: EquipmentSaleCopy = {
  metaTitle: 'Грузовики и техника в рассрочку — объявления',
  metaDescription:
    'Грузовики, тягачи и фургоны, которые проверенные компании продают в рассрочку: цена, первоначальный взнос и срок. Войдите в RAHTIS и сделайте предложение.',
  eyebrow: 'Техника в рассрочку',
  title: 'Техника на продажу в рассрочку',
  lede: 'Грузовики, тягачи, фургоны и самосвалы, которые продают проверенные компании. Цена, первоначальный взнос и число платежей видны сразу — предложение вы делаете после входа.',
  ctaOffer: 'Войти и сделать предложение',
  listTitle: 'Сейчас в продаже',
  filterCountry: 'Страна',
  filterClass: 'Тип машины',
  filterAll: 'Все',
  priceNote: 'без НДС',
  emptyTitle: 'Сейчас машин в продаже нет',
  emptyText: 'Продаёте грузовик или другую технику? Подайте заявку, добавьте машину и опубликуйте объявление — оно появится на этой странице и у проверенных перевозчиков.',
  emptyFiltered: 'По выбранным фильтрам машин не найдено.',
  showAll: 'Показать все',
  howTitle: 'Как проходит сделка',
  how: [
    {
      title: 'Продавец публикует объявление',
      text: 'Продать машину в рассрочку может любая проверенная компания, зарегистрированная в RAHTIS. Данные машины проверяются до публикации.',
    },
    {
      title: 'Покупатель делает предложение',
      text: 'Покупатель — проверенный перевозчик с действующей лицензией на перевозки и страховкой. О цене, первоначальном взносе и сроке стороны договариваются в сервисе.',
    },
    {
      title: 'Договор, документы и напоминания',
      text: 'RAHTIS готовит договор, график платежей и счета от имени продавца и напоминает о платежах. Покупатель платит напрямую на счёт продавца. В Польше и Румынии счета продавец выставляет сам в KSeF или RO e-Factura, а RAHTIS присылает уведомления о платеже.',
    },
  ],
  calcLink: 'Посчитать сделку в калькуляторе рассрочки',
  notParty: 'RAHTIS не является стороной сделки: её заключают продавец и покупатель, и RAHTIS не принимает платежи.',
  sameCountry: 'Сделка всегда заключается между компаниями одной страны. Цены указаны в валюте объявления, без НДС.',
  finalTitle: 'Есть машина на продажу?',
  finalText: 'Подайте заявку, добавьте машину и опубликуйте объявление. Договор, документы и напоминания RAHTIS берёт на себя.',
  linkLabel: 'Техника на продажу в рассрочку',
};

const ro: EquipmentSaleCopy = {
  metaTitle: 'Camioane și vehicule de vânzare cu plata în rate',
  metaDescription:
    'Camioane, capete tractor și furgonete vândute în rate de firme verificate: preț, avans și durată. Autentificați-vă în RAHTIS pentru a face o ofertă.',
  eyebrow: 'Vehicule în rate',
  title: 'Vehicule de vânzare cu plata în rate',
  lede: 'Camioane, capete tractor, furgonete și basculante vândute de firme verificate. Prețul, avansul și numărul de rate se văd de la început – oferta o faceți după autentificare.',
  ctaOffer: 'Autentificați-vă și faceți o ofertă',
  listTitle: 'De vânzare acum',
  filterCountry: 'Țara',
  filterClass: 'Tipul vehiculului',
  filterAll: 'Toate',
  priceNote: 'fără TVA',
  emptyTitle: 'Momentan nu sunt vehicule de vânzare',
  emptyText: 'Aveți un camion sau alt vehicul de vânzare? Înscrieți-vă, adăugați vehiculul și publicați un anunț – acesta apare pe această pagină și la transportatorii verificați.',
  emptyFiltered: 'Niciun vehicul nu corespunde filtrelor alese.',
  showAll: 'Afișați toate',
  howTitle: 'Cum decurge vânzarea',
  how: [
    {
      title: 'Vânzătorul publică un anunț',
      text: 'Orice firmă verificată și înregistrată în RAHTIS își poate vinde vehiculul cu plata în rate. Datele vehiculului sunt verificate înainte de publicare.',
    },
    {
      title: 'Cumpărătorul face o ofertă',
      text: 'Cumpărătorul este un transportator verificat, cu licență de transport și asigurare valabile. Prețul, avansul și durata se stabilesc direct în RAHTIS.',
    },
    {
      title: 'Contract, documente și notificări',
      text: 'RAHTIS întocmește contractul, graficul de plăți și facturile în numele vânzătorului și trimite mementouri pentru rate. Cumpărătorul plătește direct în contul vânzătorului. În Polonia și România vânzătorul emite singur facturile în KSeF sau RO e-Factura, iar RAHTIS trimite notificări de plată.',
    },
  ],
  calcLink: 'Calculați vânzarea cu calculatorul de rate',
  notParty: 'RAHTIS nu este parte la vânzare: vânzarea se încheie între vânzător și cumpărător, iar RAHTIS nu încasează plățile.',
  sameCountry: 'Vânzarea se încheie întotdeauna între firme din aceeași țară. Prețurile sunt în moneda anunțului, fără TVA.',
  finalTitle: 'Aveți un vehicul de vânzare?',
  finalText: 'Înscrieți-vă, adăugați vehiculul și publicați un anunț. Contractul, documentele și notificările sunt gestionate în RAHTIS.',
  linkLabel: 'Vehicule de vânzare cu plata în rate',
};

/* Нидерландский (на «je») и французский (на «vous»), 25.11.2026: перевод с английского. */
const nl: EquipmentSaleCopy = {
  metaTitle: 'Vrachtwagens en materieel te koop op afbetaling',
  metaDescription:
    'Vrachtwagens, trekkers en bestelwagens van geverifieerde bedrijven op afbetaling: prijs, aanbetaling en looptijd. Log in bij RAHTIS om een bod te doen.',
  eyebrow: 'Materieel op afbetaling',
  title: 'Vrachtwagens te koop op afbetaling',
  lede: 'Vrachtwagens, trekkers, bestelwagens en kippers, verkocht door geverifieerde bedrijven. Prijs, aanbetaling en aantal termijnen zie je meteen – een bod doe je zodra je bent ingelogd.',
  ctaOffer: 'Log in en doe een bod',
  listTitle: 'Nu te koop',
  filterCountry: 'Land',
  filterClass: 'Type voertuig',
  filterAll: 'Alle',
  priceNote: 'excl. btw',
  emptyTitle: 'Op dit moment geen voertuigen te koop',
  emptyText: 'Heb je een vrachtwagen of ander materieel te koop? Meld je aan, voeg het voertuig toe en publiceer een advertentie – die verschijnt op deze pagina en wordt getoond aan geverifieerde vervoerders.',
  emptyFiltered: 'Geen voertuigen gevonden met deze filters.',
  showAll: 'Alles tonen',
  howTitle: 'Zo verloopt een verkoop',
  how: [
    {
      title: 'De verkoper publiceert een advertentie',
      text: 'Elk geverifieerd bedrijf dat bij RAHTIS is geregistreerd, kan zijn voertuig op afbetaling verkopen. De voertuiggegevens worden gecontroleerd voordat de advertentie online gaat.',
    },
    {
      title: 'De koper doet een bod',
      text: 'De koper is een geverifieerde vervoerder met een geldige vervoersvergunning en verzekering. Prijs, aanbetaling en looptijd worden in RAHTIS afgesproken.',
    },
    {
      title: 'Contract, documenten en herinneringen',
      text: 'RAHTIS stelt het contract, het betalingsschema en de facturen op in naam van de verkoper en stuurt herinneringen voor de termijnen. De koper betaalt rechtstreeks op de rekening van de verkoper. In Polen en Roemenië maakt de verkoper de facturen zelf op in KSeF of RO e-Factura, en stuurt RAHTIS betalingsberichten.',
    },
  ],
  calcLink: 'Reken een verkoop door met de afbetalingscalculator',
  notParty: 'RAHTIS is geen partij bij de verkoop: de verkoop wordt gesloten tussen verkoper en koper, en RAHTIS ontvangt geen betalingen.',
  sameCountry: 'Een verkoop wordt altijd gesloten tussen bedrijven uit hetzelfde land. Prijzen zijn in de valuta van de advertentie, exclusief btw.',
  finalTitle: 'Heb je een voertuig te koop?',
  finalText: 'Meld je aan, voeg het voertuig toe en publiceer een advertentie. Contract, documenten en herinneringen regel je in RAHTIS.',
  linkLabel: 'Vrachtwagens te koop op afbetaling',
};

const fr: EquipmentSaleCopy = {
  metaTitle: 'Camions et véhicules à vendre à tempérament',
  metaDescription:
    'Camions, tracteurs et fourgons vendus à tempérament par des entreprises vérifiées : prix, acompte et durée. Connectez-vous à RAHTIS pour faire une offre.',
  eyebrow: 'Véhicules à tempérament',
  title: 'Camions à vendre à tempérament',
  lede: 'Camions, tracteurs, fourgons et camions-bennes vendus par des entreprises vérifiées. Le prix, l’acompte et le nombre d’échéances s’affichent d’emblée – vous faites une offre une fois connecté.',
  ctaOffer: 'Se connecter pour faire une offre',
  listTitle: 'En vente actuellement',
  filterCountry: 'Pays',
  filterClass: 'Type de véhicule',
  filterAll: 'Tous',
  priceNote: 'HT',
  emptyTitle: 'Aucun véhicule en vente pour le moment',
  emptyText: 'Vous avez un camion ou un autre véhicule à vendre ? Inscrivez-vous, ajoutez le véhicule et publiez une annonce – elle apparaît sur cette page et auprès des transporteurs vérifiés.',
  emptyFiltered: 'Aucun véhicule ne correspond à ces filtres.',
  showAll: 'Tout afficher',
  howTitle: 'Le déroulement d’une vente',
  how: [
    {
      title: 'Le vendeur publie une annonce',
      text: 'Toute entreprise vérifiée inscrite sur RAHTIS peut vendre son véhicule à tempérament. Les données du véhicule sont contrôlées avant la mise en ligne de l’annonce.',
    },
    {
      title: 'L’acheteur fait une offre',
      text: 'L’acheteur est un transporteur vérifié, titulaire d’une licence de transport et d’une assurance valides. Le prix, l’acompte et la durée sont convenus directement dans RAHTIS.',
    },
    {
      title: 'Contrat, documents et rappels',
      text: 'RAHTIS établit le contrat, l’échéancier et les factures au nom du vendeur et envoie des rappels d’échéance. L’acheteur paie directement sur le compte du vendeur. En Pologne et en Roumanie, le vendeur émet lui-même les factures dans KSeF ou RO e-Factura, et RAHTIS envoie les avis de paiement.',
    },
  ],
  calcLink: 'Simuler une vente avec le calculateur de paiement échelonné',
  notParty: 'RAHTIS n’est pas partie à la vente : la vente est conclue entre le vendeur et l’acheteur, et RAHTIS ne perçoit pas les paiements.',
  sameCountry: 'Une vente est toujours conclue entre entreprises d’un même pays. Les prix sont exprimés dans la devise de l’annonce, hors TVA.',
  finalTitle: 'Vous avez un véhicule à vendre ?',
  finalText: 'Inscrivez-vous, ajoutez le véhicule et publiez une annonce. Contrat, documents et rappels sont gérés dans RAHTIS.',
  linkLabel: 'Camions à vendre à tempérament',
};

const cs: EquipmentSaleCopy = {
  metaTitle: 'Nákladní vozidla a technika na splátky',
  metaDescription:
    'Nákladní vozidla, tahače a dodávky na splátky od ověřených firem: cena, akontace a doba splácení. Nabídku podáte po přihlášení do RAHTIS.',
  eyebrow: 'Technika na splátky',
  title: 'Prodej nákladních vozidel na splátky',
  lede: 'Nákladní vozidla, tahače, dodávky a sklápěče od ověřených firem. Cenu, akontaci a počet splátek vidíte hned – nabídku podáte po přihlášení.',
  ctaOffer: 'Přihlásit se a podat nabídku',
  listTitle: 'Právě v prodeji',
  filterCountry: 'Země',
  filterClass: 'Typ vozidla',
  filterAll: 'Vše',
  priceNote: 'bez DPH',
  emptyTitle: 'Momentálně nejsou v prodeji žádná vozidla',
  emptyText: 'Máte na prodej nákladní vozidlo nebo jinou techniku? Zaregistrujte se, přidejte vozidlo a zveřejněte inzerát – objeví se na této stránce a uvidí ho ověření dopravci.',
  emptyFiltered: 'Těmto filtrům neodpovídá žádné vozidlo.',
  showAll: 'Zobrazit vše',
  howTitle: 'Jak prodej probíhá',
  how: [
    {
      title: 'Prodávající zveřejní inzerát',
      text: 'Každá ověřená firma registrovaná v RAHTIS může prodat své vozidlo na splátky. Údaje o vozidle se před zveřejněním inzerátu kontrolují.',
    },
    {
      title: 'Kupující podá nabídku',
      text: 'Kupujícím je ověřený dopravce s platnou licencí k podnikání v silniční dopravě a pojištěním. Cena, akontace a doba splácení se domlouvají přímo ve službě.',
    },
    {
      title: 'Smlouva, doklady a upomínky',
      text: 'RAHTIS připraví smlouvu, splátkový kalendář a faktury jménem prodávajícího a posílá upomínky splátek. Kupující platí přímo na účet prodávajícího. V Polsku a Rumunsku vystavuje faktury sám prodávající v systému KSeF nebo RO e-Factura a RAHTIS posílá upozornění na platby.',
    },
  ],
  calcLink: 'Spočítejte si prodej ve splátkové kalkulačce',
  notParty: 'RAHTIS není smluvní stranou: prodej se uzavírá mezi prodávajícím a kupujícím a RAHTIS žádné platby nepřijímá.',
  sameCountry: 'Prodej se vždy uzavírá mezi firmami ze stejné země. Ceny jsou uvedeny v měně inzerátu bez DPH.',
  finalTitle: 'Máte vozidlo na prodej?',
  finalText: 'Zaregistrujte se, přidejte vozidlo a zveřejněte inzerát. Smlouvu, doklady a upomínky vyřídíte v RAHTIS.',
  linkLabel: 'Nákladní vozidla na splátky',
};

const es: EquipmentSaleCopy = {
  metaTitle: 'Camiones y maquinaria en venta a plazos',
  metaDescription:
    'Camiones, cabezas tractoras y furgonetas a plazos de empresas verificadas: precio, entrada y plazo. Inicie sesión en RAHTIS para hacer una oferta.',
  eyebrow: 'Maquinaria a plazos',
  title: 'Camiones en venta a plazos',
  lede: 'Camiones, cabezas tractoras, furgonetas y volquetes de empresas verificadas. El precio, la entrada y el número de plazos se ven desde el principio; la oferta se hace tras iniciar sesión.',
  ctaOffer: 'Iniciar sesión y hacer una oferta',
  listTitle: 'En venta ahora',
  filterCountry: 'País',
  filterClass: 'Tipo de vehículo',
  filterAll: 'Todos',
  priceNote: 'sin IVA',
  emptyTitle: 'Ahora mismo no hay vehículos en venta',
  emptyText: '¿Tiene un camión u otra maquinaria para vender? Regístrese, añada el vehículo y publique un anuncio: aparecerá en esta página y lo verán transportistas verificados.',
  emptyFiltered: 'Ningún vehículo coincide con estos filtros.',
  showAll: 'Mostrar todos',
  howTitle: 'Cómo funciona una venta',
  how: [
    {
      title: 'El vendedor publica un anuncio',
      text: 'Cualquier empresa verificada registrada en RAHTIS puede vender su vehículo a plazos. Los datos del vehículo se comprueban antes de publicar el anuncio.',
    },
    {
      title: 'El comprador hace una oferta',
      text: 'El comprador es un transportista verificado con autorización de transporte y seguro vigentes. El precio, la entrada y el plazo se acuerdan en la plataforma.',
    },
    {
      title: 'Contrato, documentos y recordatorios',
      text: 'RAHTIS prepara el contrato, el calendario de pagos y las facturas a nombre del vendedor y envía recordatorios de los plazos. El comprador paga directamente en la cuenta del vendedor. En Polonia y Rumanía el vendedor emite las facturas en KSeF o RO e-Factura, y RAHTIS envía avisos de pago.',
    },
  ],
  calcLink: 'Calcule la venta con la calculadora de plazos',
  notParty: 'RAHTIS no es parte en la venta: esta se realiza entre el vendedor y el comprador, y RAHTIS no recibe los pagos.',
  sameCountry: 'La venta se realiza siempre entre empresas del mismo país. Los precios están en la moneda del anuncio, sin IVA.',
  finalTitle: '¿Tiene un vehículo para vender?',
  finalText: 'Regístrese, añada el vehículo y publique un anuncio. El contrato, los documentos y los recordatorios se gestionan en RAHTIS.',
  linkLabel: 'Camiones en venta a plazos',
};

const it: EquipmentSaleCopy = {
  metaTitle: 'Camion e mezzi in vendita a rate',
  metaDescription:
    'Camion, trattori stradali e furgoni venduti a rate da aziende verificate: prezzo, anticipo e durata. Accedi a RAHTIS per fare un’offerta.',
  eyebrow: 'Mezzi a rate',
  title: 'Camion in vendita a rate',
  lede: 'Camion, trattori stradali, furgoni e ribaltabili venduti da aziende verificate. Prezzo, anticipo e numero di rate li vedi subito – l’offerta la fai dopo l’accesso.',
  ctaOffer: 'Accedi per fare un’offerta',
  listTitle: 'In vendita ora',
  filterCountry: 'Paese',
  filterClass: 'Tipo di veicolo',
  filterAll: 'Tutti',
  priceNote: 'IVA esclusa',
  emptyTitle: 'Al momento non ci sono veicoli in vendita',
  emptyText: 'Hai un camion o un altro mezzo da vendere? Registrati, aggiungi il veicolo e pubblica un annuncio – comparirà su questa pagina e lo vedranno i vettori verificati.',
  emptyFiltered: 'Nessun veicolo corrisponde a questi filtri.',
  showAll: 'Mostra tutti',
  howTitle: 'Come funziona la vendita',
  how: [
    {
      title: 'Il venditore pubblica un annuncio',
      text: 'Qualsiasi azienda verificata registrata su RAHTIS può vendere il proprio veicolo a rate. I dati del veicolo vengono controllati prima che l’annuncio vada online.',
    },
    {
      title: 'L’acquirente fa un’offerta',
      text: 'L’acquirente è un vettore verificato con licenza di trasporto e assicurazione valide. Prezzo, anticipo e durata si concordano direttamente sul servizio.',
    },
    {
      title: 'Contratto, documenti e promemoria',
      text: 'RAHTIS prepara il contratto, il piano di pagamento e le fatture a nome del venditore e invia i promemoria delle rate. L’acquirente paga direttamente sul conto del venditore. In Polonia e Romania il venditore emette le fatture in KSeF o RO e-Factura, e RAHTIS invia gli avvisi di pagamento.',
    },
  ],
  calcLink: 'Simula una vendita con il calcolatore delle rate',
  notParty: 'RAHTIS non è parte della vendita: la vendita avviene tra venditore e acquirente, e RAHTIS non riceve i pagamenti.',
  sameCountry: 'La vendita avviene sempre tra aziende dello stesso paese. I prezzi sono nella valuta dell’annuncio, IVA esclusa.',
  finalTitle: 'Hai un veicolo da vendere?',
  finalText: 'Registrati, aggiungi il veicolo e pubblica un annuncio. Contratto, documenti e promemoria li gestisci su RAHTIS.',
  linkLabel: 'Camion in vendita a rate',
};

const pt: EquipmentSaleCopy = {
  metaTitle: 'Camiões e equipamento à venda a prestações',
  metaDescription:
    'Camiões, tratores e carrinhas a prestações de empresas verificadas: preço, entrada e prazo. Inicie sessão no RAHTIS para fazer uma proposta.',
  eyebrow: 'Equipamento a prestações',
  title: 'Camiões à venda a prestações',
  lede: 'Camiões, tratores, carrinhas e basculantes vendidos por empresas verificadas. O preço, a entrada e o número de prestações são mostrados logo à partida – a proposta faz-se depois de iniciar sessão.',
  ctaOffer: 'Iniciar sessão para fazer uma proposta',
  listTitle: 'À venda agora',
  filterCountry: 'País',
  filterClass: 'Tipo de veículo',
  filterAll: 'Todos',
  priceNote: 'sem IVA',
  emptyTitle: 'De momento não há veículos à venda',
  emptyText: 'Tem um camião ou outro equipamento para vender? Registe-se, adicione o veículo e publique um anúncio – aparece nesta página e é mostrado a transportadores verificados.',
  emptyFiltered: 'Nenhum veículo corresponde a estes filtros.',
  showAll: 'Mostrar todos',
  howTitle: 'Como funciona uma venda',
  how: [
    {
      title: 'O vendedor publica um anúncio',
      text: 'Qualquer empresa verificada registada no RAHTIS pode vender o seu veículo a prestações. Os dados do veículo são verificados antes de o anúncio ser publicado.',
    },
    {
      title: 'O comprador faz uma proposta',
      text: 'O comprador é um transportador verificado com licença de transporte e seguro válidos. O preço, a entrada e o prazo acordam-se na própria plataforma.',
    },
    {
      title: 'Contrato, documentos e lembretes',
      text: 'O RAHTIS prepara o contrato, o plano de pagamentos e as faturas em nome do vendedor e envia lembretes das prestações. O comprador paga diretamente para a conta do vendedor. Na Polónia e na Roménia, o vendedor emite as faturas no KSeF ou no RO e-Factura, e o RAHTIS envia avisos de pagamento.',
    },
  ],
  calcLink: 'Simule uma venda com a calculadora de prestações',
  notParty: 'O RAHTIS não é parte na venda: a venda é feita entre o vendedor e o comprador, e o RAHTIS não recebe os pagamentos.',
  sameCountry: 'Uma venda é sempre feita entre empresas do mesmo país. Os preços estão na moeda do anúncio, sem IVA.',
  finalTitle: 'Tem um veículo para vender?',
  finalText: 'Registe-se, adicione o veículo e publique um anúncio. O contrato, os documentos e os lembretes são tratados no RAHTIS.',
  linkLabel: 'Camiões à venda a prestações',
};

const el: EquipmentSaleCopy = {
  metaTitle: 'Φορτηγά και εξοπλισμός προς πώληση με δόσεις',
  metaDescription:
    'Φορτηγά, τράκτορες και βαν από επαληθευμένες εταιρείες με δόσεις: τιμή, προκαταβολή και διάρκεια. Συνδεθείτε στο RAHTIS για να κάνετε προσφορά.',
  eyebrow: 'Εξοπλισμός με δόσεις',
  title: 'Φορτηγά προς πώληση με δόσεις',
  lede: 'Φορτηγά, τράκτορες, βαν και ανατρεπόμενα από επαληθευμένες εταιρείες. Η τιμή, η προκαταβολή και ο αριθμός των δόσεων φαίνονται από την αρχή – την προσφορά την κάνετε αφού συνδεθείτε.',
  ctaOffer: 'Συνδεθείτε για να κάνετε προσφορά',
  listTitle: 'Προς πώληση τώρα',
  filterCountry: 'Χώρα',
  filterClass: 'Τύπος οχήματος',
  filterAll: 'Όλα',
  priceNote: 'χωρίς ΦΠΑ',
  emptyTitle: 'Αυτή τη στιγμή δεν υπάρχουν οχήματα προς πώληση',
  emptyText: 'Έχετε φορτηγό ή άλλο εξοπλισμό προς πώληση; Εγγραφείτε, προσθέστε το όχημα και δημοσιεύστε αγγελία – θα εμφανιστεί σε αυτή τη σελίδα και θα τη βλέπουν επαληθευμένοι μεταφορείς.',
  emptyFiltered: 'Κανένα όχημα δεν ταιριάζει με αυτά τα φίλτρα.',
  showAll: 'Εμφάνιση όλων',
  howTitle: 'Πώς γίνεται μια πώληση',
  how: [
    {
      title: 'Ο πωλητής δημοσιεύει αγγελία',
      text: 'Κάθε επαληθευμένη εταιρεία εγγεγραμμένη στο RAHTIS μπορεί να πουλήσει το όχημά της με δόσεις. Τα στοιχεία του οχήματος ελέγχονται πριν δημοσιευτεί η αγγελία.',
    },
    {
      title: 'Ο αγοραστής κάνει προσφορά',
      text: 'Αγοραστής είναι επαληθευμένος μεταφορέας με ισχύουσα άδεια μεταφορέα και ασφάλιση. Η τιμή, η προκαταβολή και η διάρκεια συμφωνούνται μέσα στην υπηρεσία.',
    },
    {
      title: 'Σύμβαση, έγγραφα και υπενθυμίσεις',
      text: 'Το RAHTIS ετοιμάζει τη σύμβαση, το πρόγραμμα πληρωμών και τα τιμολόγια στο όνομα του πωλητή και στέλνει υπενθυμίσεις για τις δόσεις. Ο αγοραστής πληρώνει απευθείας στον λογαριασμό του πωλητή. Στην Πολωνία και τη Ρουμανία ο πωλητής εκδίδει τα τιμολόγια στο KSeF ή στο RO e-Factura, και το RAHTIS στέλνει ειδοποιήσεις πληρωμής.',
    },
  ],
  calcLink: 'Κάντε τους υπολογισμούς σας με τον υπολογιστή δόσεων',
  notParty: 'Το RAHTIS δεν είναι μέρος της πώλησης: η πώληση γίνεται μεταξύ πωλητή και αγοραστή, και το RAHTIS δεν εισπράττει τις πληρωμές.',
  sameCountry: 'Η πώληση γίνεται πάντα μεταξύ εταιρειών της ίδιας χώρας. Οι τιμές είναι στο νόμισμα της αγγελίας, χωρίς ΦΠΑ.',
  finalTitle: 'Έχετε όχημα προς πώληση;',
  finalText: 'Εγγραφείτε, προσθέστε το όχημα και δημοσιεύστε αγγελία. Η σύμβαση, τα έγγραφα και οι υπενθυμίσεις διεκπεραιώνονται μέσω του RAHTIS.',
  linkLabel: 'Φορτηγά προς πώληση με δόσεις',
};

const bg: EquipmentSaleCopy = {
  metaTitle: 'Камиони и техника за продажба на изплащане',
  metaDescription:
    'Камиони, влекачи и бусове на изплащане от проверени фирми: цена, първоначална вноска и срок. Влезте в RAHTIS, за да направите оферта.',
  eyebrow: 'Техника на изплащане',
  title: 'Камиони за продажба на изплащане',
  lede: 'Камиони, влекачи, бусове и самосвали от проверени фирми. Цената, първоначалната вноска и броят на вноските се виждат веднага – оферта правите, след като влезете.',
  ctaOffer: 'Влезте и направете оферта',
  listTitle: 'В продажба сега',
  filterCountry: 'Държава',
  filterClass: 'Вид превозно средство',
  filterAll: 'Всички',
  priceNote: 'без ДДС',
  emptyTitle: 'В момента няма превозни средства за продажба',
  emptyText: 'Имате ли камион или друга техника за продажба? Регистрирайте се, добавете превозното средство и публикувайте обява – тя се появява на тази страница и се показва на проверени превозвачи.',
  emptyFiltered: 'Няма превозни средства, отговарящи на тези филтри.',
  showAll: 'Покажи всички',
  howTitle: 'Как протича продажбата',
  how: [
    {
      title: 'Продавачът публикува обява',
      text: 'Всяка проверена фирма, регистрирана в RAHTIS, може да продаде превозното си средство на изплащане. Данните за превозното средство се проверяват, преди обявата да бъде публикувана.',
    },
    {
      title: 'Купувачът прави оферта',
      text: 'Купувачът е проверен превозвач с валиден лиценз за превоз и застраховка. Цената, първоначалната вноска и срокът се договарят в платформата.',
    },
    {
      title: 'Договор, документи и напомняния',
      text: 'RAHTIS изготвя договора, погасителния план и фактурите от името на продавача и изпраща напомняния за вноските. Купувачът плаща директно по сметката на продавача. В Полша и Румъния продавачът сам издава фактурите в KSeF или RO e-Factura, а RAHTIS изпраща известия за плащане.',
    },
  ],
  calcLink: 'Изчислете продажбата с калкулатора за изплащане',
  notParty: 'RAHTIS не е страна по продажбата: сделката се сключва между продавача и купувача и RAHTIS не получава плащанията.',
  sameCountry: 'Продажбата винаги се сключва между фирми от една и съща държава. Цените са във валутата на обявата, без ДДС.',
  finalTitle: 'Имате ли превозно средство за продажба?',
  finalText: 'Регистрирайте се, добавете превозното средство и публикувайте обява. Договорът, документите и напомнянията се уреждат в RAHTIS.',
  linkLabel: 'Камиони за продажба на изплащане',
};

const hr: EquipmentSaleCopy = {
  metaTitle: 'Kamioni i oprema na prodaju na obroke',
  metaDescription:
    'Kamioni, tegljači i kombiji na obroke od provjerenih tvrtki: cijena, učešće i rok otplate. Prijavite se u RAHTIS i pošaljite ponudu.',
  eyebrow: 'Oprema na obroke',
  title: 'Kamioni na prodaju na obroke',
  lede: 'Kamioni, tegljači, kombiji i kiperi od provjerenih tvrtki. Cijena, učešće i broj obroka vidljivi su odmah – ponudu šaljete nakon prijave.',
  ctaOffer: 'Prijavite se i pošaljite ponudu',
  listTitle: 'Trenutačno u prodaji',
  filterCountry: 'Zemlja',
  filterClass: 'Vrsta vozila',
  filterAll: 'Sve',
  priceNote: 'bez PDV-a',
  emptyTitle: 'Trenutačno nema vozila u prodaji',
  emptyText: 'Imate li kamion ili drugu opremu za prodaju? Registrirajte se, dodajte vozilo i objavite oglas – pojavit će se na ovoj stranici i prikazati provjerenim prijevoznicima.',
  emptyFiltered: 'Nijedno vozilo ne odgovara ovim filtrima.',
  showAll: 'Prikaži sve',
  howTitle: 'Kako teče prodaja',
  how: [
    {
      title: 'Prodavatelj objavljuje oglas',
      text: 'Svaka provjerena tvrtka registrirana u RAHTIS-u može prodati svoje vozilo na obroke. Podaci o vozilu provjeravaju se prije objave oglasa.',
    },
    {
      title: 'Kupac šalje ponudu',
      text: 'Kupac je provjereni prijevoznik s važećom licencijom za prijevoz i osiguranjem. Cijena, učešće i rok otplate dogovaraju se na platformi.',
    },
    {
      title: 'Ugovor, dokumenti i podsjetnici',
      text: 'RAHTIS priprema ugovor, plan otplate i račune u ime prodavatelja te šalje podsjetnike na obroke. Kupac plaća izravno na račun prodavatelja. U Poljskoj i Rumunjskoj prodavatelj sam izdaje račune u sustavu KSeF ili RO e-Factura, a RAHTIS šalje obavijesti o plaćanju.',
    },
  ],
  calcLink: 'Izračunajte prodaju kalkulatorom obroka',
  notParty: 'RAHTIS nije strana u prodaji: prodaja se sklapa između prodavatelja i kupca, a RAHTIS ne prima uplate.',
  sameCountry: 'Prodaja se uvijek sklapa između tvrtki iz iste zemlje. Cijene su u valuti oglasa, bez PDV-a.',
  finalTitle: 'Imate li vozilo za prodaju?',
  finalText: 'Registrirajte se, dodajte vozilo i objavite oglas. Ugovor, dokumente i podsjetnike rješavate u RAHTIS-u.',
  linkLabel: 'Kamioni na prodaju na obroke',
};

const sl: EquipmentSaleCopy = {
  metaTitle: 'Prodaja tovornjakov in opreme na obroke',
  metaDescription:
    'Tovornjaki, vlačilci in kombiji na obroke od preverjenih podjetij: cena, polog in doba odplačila. Prijavite se v RAHTIS in oddajte ponudbo.',
  eyebrow: 'Oprema na obroke',
  title: 'Tovornjaki naprodaj na obroke',
  lede: 'Tovornjaki, vlačilci, kombiji in prekucniki od preverjenih podjetij. Cena, polog in število obrokov so vidni takoj – ponudbo oddate po prijavi.',
  ctaOffer: 'Prijavi se in oddaj ponudbo',
  listTitle: 'Trenutno v prodaji',
  filterCountry: 'Država',
  filterClass: 'Vrsta vozila',
  filterAll: 'Vse',
  priceNote: 'brez DDV',
  emptyTitle: 'Trenutno ni vozil v prodaji',
  emptyText: 'Imate tovornjak ali drugo opremo za prodajo? Registrirajte se, dodajte vozilo in objavite oglas – prikazal se bo na tej strani in bo viden preverjenim prevoznikom.',
  emptyFiltered: 'Tem filtrom ne ustreza nobeno vozilo.',
  showAll: 'Prikaži vse',
  howTitle: 'Kako poteka prodaja',
  how: [
    {
      title: 'Prodajalec objavi oglas',
      text: 'Vsako preverjeno podjetje, registrirano v RAHTIS, lahko svoje vozilo proda na obroke. Podatke o vozilu preverimo, preden je oglas objavljen.',
    },
    {
      title: 'Kupec odda ponudbo',
      text: 'Kupec je preverjen prevoznik z veljavno licenco za prevoz in zavarovanjem. Cena, polog in doba odplačila se dogovorijo v RAHTIS.',
    },
    {
      title: 'Pogodba, dokumenti in opomniki',
      text: 'RAHTIS pripravi pogodbo, načrt odplačevanja in račune v imenu prodajalca ter pošilja opomnike za obroke. Kupec plačuje neposredno na račun prodajalca. Na Poljskem in v Romuniji račune izda prodajalec sam v sistemu KSeF ali RO e-Factura, RAHTIS pa pošilja obvestila o plačilih.',
    },
  ],
  calcLink: 'Izračunajte prodajo na obroke s kalkulatorjem',
  notParty: 'RAHTIS ni stranka pri prodaji: prodaja se sklene med prodajalcem in kupcem, RAHTIS pa plačil ne prejema.',
  sameCountry: 'Prodaja se vedno sklene med podjetji iz iste države. Cene so v valuti oglasa, brez DDV.',
  finalTitle: 'Imate vozilo za prodajo?',
  finalText: 'Registrirajte se, dodajte vozilo in objavite oglas. Za pogodbo, dokumente in opomnike poskrbi RAHTIS.',
  linkLabel: 'Tovornjaki naprodaj na obroke',
};

const sk: EquipmentSaleCopy = {
  metaTitle: 'Nákladné vozidlá a technika na splátky',
  metaDescription:
    'Nákladné vozidlá, ťahače a dodávky na splátky od overených firiem: cena, akontácia a doba splácania. Ponuku podáte po prihlásení do RAHTIS.',
  eyebrow: 'Technika na splátky',
  title: 'Predaj nákladných vozidiel na splátky',
  lede: 'Nákladné vozidlá, ťahače, dodávky a sklápače od overených firiem. Cenu, akontáciu a počet splátok vidíte hneď – ponuku podáte po prihlásení.',
  ctaOffer: 'Prihlásiť sa a podať ponuku',
  listTitle: 'Práve v predaji',
  filterCountry: 'Krajina',
  filterClass: 'Typ vozidla',
  filterAll: 'Všetko',
  priceNote: 'bez DPH',
  emptyTitle: 'Momentálne nie sú v predaji žiadne vozidlá',
  emptyText: 'Máte na predaj nákladné vozidlo alebo inú techniku? Zaregistrujte sa, pridajte vozidlo a zverejnite inzerát – objaví sa na tejto stránke a uvidia ho overení dopravcovia.',
  emptyFiltered: 'Týmto filtrom nezodpovedá žiadne vozidlo.',
  showAll: 'Zobraziť všetko',
  howTitle: 'Ako predaj prebieha',
  how: [
    {
      title: 'Predávajúci zverejní inzerát',
      text: 'Každá overená firma registrovaná v RAHTIS môže predať svoje vozidlo na splátky. Údaje o vozidle sa pred zverejnením inzerátu kontrolujú.',
    },
    {
      title: 'Kupujúci podá ponuku',
      text: 'Kupujúcim je overený dopravca s platnou licenciou na prevádzkovanie dopravy a poistením. Cena, akontácia a doba splácania sa dohadujú priamo v službe.',
    },
    {
      title: 'Zmluva, doklady a upomienky',
      text: 'RAHTIS pripraví zmluvu, splátkový kalendár a faktúry v mene predávajúceho a posiela upomienky splátok. Kupujúci platí priamo na účet predávajúceho. V Poľsku a Rumunsku vystavuje faktúry sám predávajúci v systéme KSeF alebo RO e-Factura a RAHTIS posiela upozornenia na platby.',
    },
  ],
  calcLink: 'Vypočítajte si predaj v splátkovej kalkulačke',
  notParty: 'RAHTIS nie je zmluvnou stranou: predaj sa uzatvára medzi predávajúcim a kupujúcim a RAHTIS žiadne platby neprijíma.',
  sameCountry: 'Predaj sa vždy uzatvára medzi firmami z tej istej krajiny. Ceny sú uvedené v mene inzerátu bez DPH.',
  finalTitle: 'Máte vozidlo na predaj?',
  finalText: 'Zaregistrujte sa, pridajte vozidlo a zverejnite inzerát. Zmluvu, doklady a upomienky vybavíte v RAHTIS.',
  linkLabel: 'Nákladné vozidlá na splátky',
};

const hu: EquipmentSaleCopy = {
  metaTitle: 'Eladó teherautók és járművek részletre',
  metaDescription:
    'Teherautók, nyerges vontatók és furgonok részletre, ellenőrzött cégektől: ár, előleg és futamidő. Ajánlatot a RAHTIS-ba bejelentkezve tehet.',
  eyebrow: 'Járművek részletre',
  title: 'Eladó teherautók részletfizetéssel',
  lede: 'Teherautók, nyerges vontatók, furgonok és billencsek ellenőrzött cégektől. Az ár, az előleg és a részletek száma azonnal látható – ajánlatot bejelentkezés után tehet.',
  ctaOffer: 'Bejelentkezés és ajánlattétel',
  listTitle: 'Most eladó',
  filterCountry: 'Ország',
  filterClass: 'Járműtípus',
  filterAll: 'Összes',
  priceNote: 'áfa nélkül',
  emptyTitle: 'Jelenleg nincs eladó jármű',
  emptyText: 'Van eladó teherautója vagy más járműve? Regisztráljon, vegye fel a járművet, és tegye közzé a hirdetést – megjelenik ezen az oldalon, és ellenőrzött fuvarozók látják.',
  emptyFiltered: 'A szűrőknek egyetlen jármű sem felel meg.',
  showAll: 'Összes mutatása',
  howTitle: 'Így zajlik az eladás',
  how: [
    {
      title: 'Az eladó közzéteszi a hirdetést',
      text: 'Bármely, a RAHTIS-ban regisztrált ellenőrzött cég részletre eladhatja a járművét. A jármű adatait a hirdetés megjelenése előtt ellenőrizzük.',
    },
    {
      title: 'A vevő ajánlatot tesz',
      text: 'A vevő ellenőrzött fuvarozó érvényes közúti árufuvarozói engedéllyel és biztosítással. Az árat, az előleget és a futamidőt a RAHTIS-ban egyeztetik.',
    },
    {
      title: 'Szerződés, dokumentumok és emlékeztetők',
      text: 'A RAHTIS elkészíti a szerződést, a törlesztési tervet és a számlákat az eladó nevében, és emlékeztetőt küld a részletek esedékességéről. A vevő közvetlenül az eladó számlájára fizet. Lengyelországban és Romániában a számlákat maga az eladó állítja ki a KSeF vagy a RO e-Factura rendszerben, a RAHTIS pedig fizetési értesítőket küld.',
    },
  ],
  calcLink: 'Számolja ki az eladást a részletfizetési kalkulátorral',
  notParty: 'A RAHTIS nem fél az ügyletben: az adásvétel az eladó és a vevő között jön létre, a kifizetések pedig nem a RAHTIS-hoz érkeznek.',
  sameCountry: 'Az adásvétel mindig azonos országban bejegyzett cégek között jön létre. Az árak a hirdetés pénznemében, áfa nélkül értendők.',
  finalTitle: 'Van eladó járműve?',
  finalText: 'Regisztráljon, vegye fel a járművet, és tegye közzé a hirdetést. A szerződést, a dokumentumokat és az emlékeztetőket a RAHTIS-ban intézheti.',
  linkLabel: 'Eladó teherautók részletre',
};

export const EQUIPMENT_SALE: Record<Locale, EquipmentSaleCopy> = { fi, en, sv, et, lv, lt, pl, de, ru, ro, nl, fr, cs, es, it, pt, el, bg, hr, sl, sk, hu };

export function equipmentSaleCopy(locale: Locale | string): EquipmentSaleCopy {
  return EQUIPMENT_SALE[locale as Locale] ?? en;
}

// ── Объявления и отбор ───────────────────────────────────────────────

/** Строка public.public_equipment_listings(): только безопасные поля, без продавца и номера машины. */
export type PublicListing = {
  make: string;
  vehicle_class: string;
  odometer_km: number | null;
  price_cents: number;
  currency: string;
  down_payment_cents: number;
  months: number;
  country: string;
  published_on: string | null;
};

export type PublicListingFilter = { country: string | null; vehicleClass: string | null };

/**
 * Отбор из строки запроса (?country=FI&class=TRACTOR). Значение принимается,
 * только если оно есть среди объявлений: чужая строка в адресе не попадает
 * ни в ссылки, ни в разметку страницы.
 */
export function parseListingFilter(
  rows: readonly PublicListing[],
  query: { country?: string | string[]; class?: string | string[] },
): PublicListingFilter {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
  const country = one(query.country).toUpperCase();
  const vehicleClass = one(query.class).toUpperCase();
  return {
    country: rows.some((r) => r.country === country) ? country : null,
    vehicleClass: rows.some((r) => r.vehicle_class === vehicleClass) ? vehicleClass : null,
  };
}

export function filterListings(rows: readonly PublicListing[], filter: PublicListingFilter): PublicListing[] {
  return rows.filter(
    (r) => (!filter.country || r.country === filter.country) && (!filter.vehicleClass || r.vehicle_class === filter.vehicleClass),
  );
}

/** Значения для ссылок отбора — те, что есть среди объявлений, по алфавиту. */
export function listingFacets(rows: readonly PublicListing[]): { countries: string[]; classes: string[] } {
  return {
    countries: [...new Set(rows.map((r) => r.country))].sort(),
    classes: [...new Set(rows.map((r) => r.vehicle_class))].sort(),
  };
}

/** Строка запроса для ссылки отбора; пустой отбор — без строки запроса. */
export function listingQuery(filter: PublicListingFilter): string {
  const params = new URLSearchParams();
  if (filter.country) params.set('country', filter.country);
  if (filter.vehicleClass) params.set('class', filter.vehicleClass);
  const query = params.toString();
  return query ? `?${query}` : '';
}

/**
 * Ответ базы → строки для страницы. Всё, что не похоже на объявление,
 * отбрасывается: страница не должна падать ни от пустого ответа, ни от
 * ответа другой формы (функции ещё нет — до миграции 20261128100000).
 */
export function cleanListings(data: unknown): PublicListing[] {
  if (!Array.isArray(data)) return [];
  const rows: PublicListing[] = [];
  for (const raw of data) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.make !== 'string' || typeof r.vehicle_class !== 'string') continue;
    if (typeof r.price_cents !== 'number' || !(r.price_cents > 0) || typeof r.months !== 'number') continue;
    if (typeof r.country !== 'string' || !/^[A-Z]{2}$/.test(r.country)) continue;
    rows.push({
      make: r.make.trim().slice(0, 80),
      vehicle_class: r.vehicle_class,
      odometer_km: typeof r.odometer_km === 'number' ? r.odometer_km : null,
      price_cents: r.price_cents,
      currency: typeof r.currency === 'string' && /^[A-Z]{3}$/.test(r.currency) ? r.currency : 'EUR',
      down_payment_cents: typeof r.down_payment_cents === 'number' ? r.down_payment_cents : 0,
      months: r.months,
      country: r.country,
      published_on: typeof r.published_on === 'string' ? r.published_on : null,
    });
  }
  return rows;
}
