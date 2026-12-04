import type { Locale } from "@/lib/i18n/config";
import type { LandingCopy } from "./types";

/**
 * Витрина «Perävaunun vaihto satamissa» — для перевозчиков на смене
 * полуприцепов (irtoperät) между портами и клиентами (11.11.2026).
 *
 * Порты — ровно те, что есть в справочнике площадок (src/lib/routing/places.ts).
 * Убрали порт оттуда — уберите и здесь. Отдельного фильтра «рейсы в
 * портах» на бирже нет: биржа показывает рейсы там, где машины, с
 * сортировкой по порожнему пробегу, — так и написано.
 *
 * Цены — метками {price}, {from}, {discount} из config.ts (fillPrices).
 * Ссылка отслеживания — только для своих клиентов перевозчика: у рейсов
 * с биржи её нет.
 */
const fi: LandingCopy = {
  metaTitle: "Perävaunun vaihto satamissa: keikat, kuskit, kalusto",
  metaDescription:
    "Irtoperien vaihtoon: satamien keikat tarjouspöydältä, omat asiakkaat, kuljettajan sovellus 24 kielellä ja rahtikirjat. Ensimmäinen auto maksutta.",
  eyebrow: "Perävaunun vaihto satamissa",
  title: "Irtoperät satamasta asiakkaalle ilman paperisotaa",
  lede: "Ota vaihtokeikat tarjouspöydältä satamista kuten Vuosaari, Muuga, Kapellskär, Travemünde ja Gdynia, aja omien asiakkaiden keikat ja pidä autot, kuskit ja paperit samassa paikassa. Keikoista ei peritä prosenttia.",
  ctaApply: "Hae mukaan",
  ctaSignIn: "Kirjaudu",
  dayTitle: "Näin vaihto kulkee",
  day: [
    {
      title: "Keikka sisään",
      text: "Tarjouspöydältä autojesi läheltä, omalta asiakkaalta tai tilaussähköpostista. Sähköpostin tilaus menee luonnoksena sille autolle, jonka rekisterinumero tilauksessa mainitaan.",
    },
    {
      title: "Kuskille",
      text: "Pysähdykset järjestyksessä kuljettajan sovelluksessa, perävaunun rekisterinumero mukana. Keikan viestit käännetään kuskin kielelle.",
    },
    {
      title: "Nouto satamasta",
      text: "Kuski kuittaa saapumisen, kuvaa perävaunun ja skannaa rahtikirjan. Sovellus toimii myös ilman verkkoa satama-alueella.",
    },
    {
      title: "Toimitus",
      text: "Saapuminen, purku, allekirjoitus ja tarvittaessa vauriokuvat. Oma asiakkaasi seuraa keikkaa seurantalinkistä.",
    },
    {
      title: "Keikka kiinni",
      text: "Työaika ja arvioitu palkka kuskille, tulot ja kulut auton kannattavuuteen. Viikkoraportti keikoista, ansioista ja papereista.",
    },
  ],
  featuresTitle: "Mitä saat",
  features: [
    {
      title: "Keikat satamista",
      text: "Tarjouspöytä näyttää avoimet keikat siellä, missä autosi ovat, tyhjien kilometrien mukaan. Satamia on koko toiminta-alueella, esimerkiksi Vuosaari ja Turku, Muuga ja Paldiski, Riika, Klaipėda, Kapellskär ja Göteborg, Oslo, Kööpenhamina, Gdynia, Travemünde ja Rostock.",
    },
    {
      title: "Omat asiakkaat",
      text: "Lisää asiakkaan keikka omalle autolle tai anna asiakkaan tilata suoraan autollesi. Tilaussähköpostista tulee luonnos tilauksessa mainitulle autolle. Koko hinta on sinun.",
    },
    {
      title: "Kuljettajan sovellus 24 kielellä",
      text: "Suomi, englanti, ruotsi, norja, tanska, viro, latvia, liettua, puola, venäjä, romania, saksa, hollanti, ranska, tšekki, espanja, italia, portugali, kreikka, bulgaria, kroatia, sloveeni, slovakki ja unkari. Pysähdykset, saapuminen, kuvat, allekirjoitus ja rahtikirjaskanneri – myös ilman verkkoa.",
    },
    {
      title: "Perävaunut ja yhdistelmät",
      text: "Vetoautot, puoliperävaunut ja konttialustat. Yhdistelmän suurin sallittu massa maittain ja kantavuus lasketaan omista autoistasi, ja keikka tarkistetaan yhdistelmää vasten.",
    },
    {
      title: "GPS ja polttoaine",
      text: "Sijainti omasta seurantajärjestelmästä, integraatiot pilottikäytössä: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara tai Webfleet; ABAX tulossa. Polttoaine tankkauskortin raportista, kuskin merkinnöistä ja GPS:stä.",
    },
    {
      title: "Työaika, palkka ja kannattavuus",
      text: "Vuorot ja tauot sovelluksesta, palkka-arvio kilometreiltä, tunneilta, TES:n taulukoilla tai sovittuna nettopalkkana. Auton kannattavuus: tulot miinus polttoaine, palkat ja kiinteät kulut.",
    },
  ],
  priceTitle: "Hinta",
  priceText:
    "Ensimmäinen auto maksutta, jokainen seuraava käytössä oleva auto {price} (alv 0 %) kuukaudessa. Ei prosenttia tarjouspöydän eikä omien asiakkaiden keikoista. Ensimmäinen kuukausi ilmaiseksi.",
  faqTitle: "Kysyttyä",
  faq: [
    {
      q: "Mitkä satamat RAHTIS tuntee?",
      a: "Kaikissa yhdessätoista maassa. Esimerkiksi Suomessa Helsingin Vuosaari, Hanko, Turku ja HaminaKotka, Virossa Muuga ja Paldiski, Latviassa Riika ja Ventspils, Liettuassa Klaipėda, Ruotsissa Kapellskär, Tukholma ja Göteborg, Norjassa Oslo, Tanskassa Kööpenhamina ja Esbjerg, Puolassa Gdynia ja Świnoujście, Saksassa Travemünde, Rostock, Kiel ja Hampurin konttiterminaalit, Belgiassa Antwerpen ja Zeebrugge sekä Alankomaissa Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden ja Amsterdam.",
    },
    {
      q: "Otetaanko keikoista prosenttia?",
      a: "Ei. Ei tarjouspöydän keikoista eikä omien asiakkaiden keikoista. Sopimus tehdään suoraan rahdinantajan kanssa, ja hän maksaa sinulle.",
    },
    {
      q: "Millä kielellä kuski käyttää sovellusta?",
      a: "Omallaan: sovellus toimii 24 kielellä, ja keikan viestit käännetään automaattisesti kuskin kielelle.",
    },
    {
      q: "Toimiiko sovellus satamassa ilman verkkoa?",
      a: "Toimii. Saapuminen, pysähdykset, kuvat ja allekirjoitus tallentuvat puhelimeen ja lähtevät, kun yhteys palaa. Rahtikirjan skannaus muutetaan PDF:ksi puhelimessa.",
    },
    {
      q: "Voiko asiakas tilata suoraan autolleni?",
      a: "Voi. Yrityksellä on oma sähköpostiosoite tilauksille: asiakkaan tilausviestistä (teksti, PDF tai kuva) tulee luonnos tilauksessa mainitulle autolle. Myöhempi viesti samalla tilausnumerolla näkyy muutoksena, jonka hyväksyt tai hylkäät.",
    },
    {
      q: "Mitä se maksaa?",
      a: "Ensimmäinen auto on maksuton. Jokaisesta seuraavasta käytössä olevasta autosta {price} (alv 0 %) kuukaudessa. {from} autosta alkaen hinta tarjouksen mukaan. Vuoden etukäteen maksaen −{discount} %. Ensimmäinen kuukausi on ilmainen.",
    },
  ],
  finalTitle: "Ota ensimmäinen vaihtokeikka",
  finalText:
    "Lisää auto ja kuski ja katso satamien keikat. Ensimmäinen kuukausi on ilmainen.",
  teaserEyebrow: "Perävaunun vaihto",
  teaserTitle: "Irtoperät satamissa",
  teaserText:
    "Vaihtokeikat satamista tarjouspöydältä, omat asiakkaat, kuljettajan sovellus 24 kielellä rahtikirjaskannerilla, yhdistelmät ja työajat. Ei prosenttia keikoista.",
  teaserCta: "Lue lisää",
  footerLink: "Perävaunun vaihto satamissa",
  serviceType: "Kuljetusliikkeen työalusta perävaunujen vaihtoon",
  features_ld: [
    "Keikat satamista ja alueelta tarjouspöydältä",
    "Omien asiakkaiden keikat ja seurantalinkki asiakkaalle",
    "Tilausluonnos sähköpostista rekisterinumeron mukaiselle autolle",
    "Kuljettajan sovellus 24 kielellä: pysähdykset, kuvat, allekirjoitus, rahtikirjaskanneri, toimii ilman verkkoa",
    "Perävaunut, yhdistelmät ja suurimmat sallitut massat maittain",
    "GPS- ja polttoaineintegraatiot",
    "Työaika, palkka ja auton kannattavuus",
  ],
};

const en: LandingCopy = {
  metaTitle: "Trailer swaps in ports: jobs, drivers, fleet",
  metaDescription:
    "For trailer-swap carriers: port jobs from the load board, your own customers, a driver app in 24 languages, CMR notes and combinations. First truck free.",
  eyebrow: "Trailer swaps in ports",
  title: "Trailers from port to customer, without the paperwork",
  lede: "Take swap jobs from the load board in ports such as Vuosaari, Muuga, Kapellskär, Travemünde and Gdynia, run your own customers’ jobs and keep trucks, drivers and papers in one place. No percentage on any job.",
  ctaApply: "Join RAHTIS",
  ctaSignIn: "Sign in",
  dayTitle: "How a swap works",
  day: [
    {
      title: "Job in",
      text: "From the load board near your trucks, from your own customer or from an order e-mail. An e-mailed order becomes a draft for the truck whose registration plate is named in it.",
    },
    {
      title: "To the driver",
      text: "Stops in order in the driver app, with the trailer’s registration plate. Messages on the job are translated into the driver’s language.",
    },
    {
      title: "Pick-up in the port",
      text: "The driver marks arrival, photographs the trailer and scans the consignment note. The app also works without a connection in the port area.",
    },
    {
      title: "Delivery",
      text: "Arrival, unloading, signature and damage photos when needed. Your own customer follows the job from a tracking link.",
    },
    {
      title: "Job closed",
      text: "Working time and estimated pay for the driver, revenue and costs into the truck’s profitability. A weekly report of jobs, earnings and documents.",
    },
  ],
  featuresTitle: "What you get",
  features: [
    {
      title: "Jobs in the ports",
      text: "The load board shows open jobs where your trucks are, by empty kilometres. Ports across the whole operating area, for example Vuosaari and Turku, Muuga and Paldiski, Riga, Klaipėda, Kapellskär and Gothenburg, Oslo, Copenhagen, Gdynia, Travemünde and Rostock.",
    },
    {
      title: "Your own customers",
      text: "Add a customer’s job to your own truck, or let the customer order straight to it. An order e-mail becomes a draft for the truck named in the order. The whole price is yours.",
    },
    {
      title: "Driver app in 24 languages",
      text: "Finnish, English, Swedish, Norwegian, Danish, Estonian, Latvian, Lithuanian, Polish, Russian, Romanian, German, Dutch, French, Czech, Spanish, Italian, Portuguese, Greek, Bulgarian, Croatian, Slovenian, Slovak and Hungarian. Stops, arrival, photos, signature and a CMR scanner – also offline.",
    },
    {
      title: "Trailers and combinations",
      text: "Tractor units, semi-trailers and container chassis. The combination’s maximum weight by country and the payload are worked out from your own vehicles, and each job is checked against the combination.",
    },
    {
      title: "GPS and fuel",
      text: "Position from your own tracking system, integrations in pilot use: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara or Webfleet; ABAX coming soon. Fuel from the fuel card report, driver entries and GPS.",
    },
    {
      title: "Working time, pay and profit",
      text: "Shifts and breaks from the app; a pay estimate per kilometre, per hour, with the Finnish collective agreement tables or as an agreed net pay. Profit per truck: revenue minus fuel, pay and fixed costs.",
    },
  ],
  priceTitle: "Price",
  priceText:
    "First truck free, each further truck in use {price} (excl. VAT) a month. No percentage on load-board jobs or on your own customers’ jobs. First month free.",
  faqTitle: "FAQ",
  faq: [
    {
      q: "Which ports does RAHTIS know?",
      a: "In all eleven countries. For example in Finland Helsinki Vuosaari, Hanko, Turku and HaminaKotka; in Estonia Muuga and Paldiski; in Latvia Riga and Ventspils; in Lithuania Klaipėda; in Sweden Kapellskär, Stockholm and Gothenburg; in Norway Oslo; in Denmark Copenhagen and Esbjerg; in Poland Gdynia and Świnoujście; in Germany Travemünde, Rostock, Kiel and the Hamburg container terminals; in Belgium Antwerp and Zeebrugge; and in the Netherlands Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden and Amsterdam.",
    },
    {
      q: "Do you take a percentage of jobs?",
      a: "No. Neither on load-board jobs nor on your own customers’ jobs. The agreement is made directly with the shipper, who pays you.",
    },
    {
      q: "What language does the driver use?",
      a: "Their own: the app works in 24 languages, and messages on the job are translated into the driver’s language automatically.",
    },
    {
      q: "Does the app work in the port without a connection?",
      a: "Yes. Arrival, stops, photos and signature are saved on the phone and sent when the connection returns. The consignment note scan is turned into a PDF on the phone.",
    },
    {
      q: "Can a customer order straight to my truck?",
      a: "Yes. Your company has its own e-mail address for orders: a customer’s order e-mail (text, PDF or photo) becomes a draft for the truck named in the order. A later e-mail with the same order number shows up as a change you accept or reject.",
    },
    {
      q: "What does it cost?",
      a: "The first truck is free. Each further truck in use costs {price} (excl. VAT) a month. From {from} trucks the price is on request. {discount}% off when you pay a year in advance. The first month is free.",
    },
  ],
  finalTitle: "Take your first swap",
  finalText:
    "Add a truck and a driver and see the jobs in the ports. The first month is free.",
  teaserEyebrow: "Trailer swaps",
  teaserTitle: "Trailer swaps in ports",
  teaserText:
    "Port swap jobs from the load board, your own customers, a driver app in 24 languages with a CMR scanner, combinations and working time. No percentage on jobs.",
  teaserCta: "Read more",
  footerLink: "Trailer swaps in ports",
  serviceType: "Carrier platform for trailer swaps",
  features_ld: [
    "Load-board jobs in ports and near your trucks",
    "Own customers’ jobs and a tracking link for the customer",
    "Order draft from e-mail for the truck named by its registration plate",
    "Driver app in 24 languages: stops, photos, signature, CMR scanner, works offline",
    "Trailers, combinations and maximum weights by country",
    "GPS and fuel integrations",
    "Working time, driver pay and profit per truck",
  ],
};

const sv: LandingCopy = {
  metaTitle: "Trailerbyten i hamnar: uppdrag, förare, fordon",
  metaDescription:
    "För trailerbyten: hamnuppdrag från lastbörsen, egna kunder, förarapp på 24 språk och fraktsedlar. Första bilen gratis.",
  eyebrow: "Trailerbyten i hamnar",
  title: "Trailrar från hamn till kund utan pappersexercis",
  lede: "Ta trailerbyten från lastbörsen i hamnar som Nordsjö (Vuosaari), Muuga, Kapellskär, Travemünde och Gdynia, kör dina egna kunders uppdrag och håll bilar, förare och papper på ett ställe. Ingen procentavgift på uppdragen.",
  ctaApply: "Ansök nu",
  ctaSignIn: "Logga in",
  dayTitle: "Så går ett trailerbyte till",
  day: [
    {
      title: "Uppdraget kommer in",
      text: "Från lastbörsen nära dina bilar, från din egen kund eller från ett ordermejl. En order via e-post blir ett utkast för den bil vars registreringsnummer nämns i ordern.",
    },
    {
      title: "Till föraren",
      text: "Stoppen i rätt ordning i förarappen, med trailerns registreringsnummer. Meddelanden i uppdraget översätts till förarens språk.",
    },
    {
      title: "Hämtning i hamnen",
      text: "Föraren kvitterar ankomsten, fotograferar trailern och skannar fraktsedeln. Appen fungerar även utan nät i hamnområdet.",
    },
    {
      title: "Leverans",
      text: "Ankomst, lossning, signatur och vid behov skadefoton. Din egen kund följer uppdraget via en spårningslänk.",
    },
    {
      title: "Uppdraget avslutat",
      text: "Arbetstid och beräknad lön för föraren, intäkter och kostnader till bilens lönsamhet. Veckorapport över uppdrag, förtjänst och dokument.",
    },
  ],
  featuresTitle: "Det här får du",
  features: [
    {
      title: "Uppdrag i hamnarna",
      text: "Lastbörsen visar öppna uppdrag där dina bilar finns, sorterade efter tomkörda kilometer. Hamnar i hela verksamhetsområdet, till exempel Nordsjö och Åbo, Muuga och Paldiski, Riga, Klaipėda, Kapellskär och Göteborg, Oslo, Köpenhamn, Gdynia, Travemünde och Rostock.",
    },
    {
      title: "Egna kunder",
      text: "Lägg in kundens uppdrag på din egen bil eller låt kunden beställa direkt till den. Ett ordermejl blir ett utkast för den bil som nämns i ordern. Hela priset är ditt.",
    },
    {
      title: "Förarapp på 24 språk",
      text: "Finska, engelska, svenska, norska, danska, estniska, lettiska, litauiska, polska, ryska, rumänska, tyska, nederländska, franska, tjeckiska, spanska, italienska, portugisiska, grekiska, bulgariska, kroatiska, slovenska, slovakiska och ungerska. Stopp, ankomst, foton, signatur och fraktsedelsskanner – även utan nät.",
    },
    {
      title: "Trailrar och ekipage",
      text: "Dragbilar, semitrailrar och containerchassin. Ekipagets högsta tillåtna bruttovikt per land och lastförmågan räknas ut från dina egna fordon, och varje uppdrag kontrolleras mot ekipaget.",
    },
    {
      title: "GPS och bränsle",
      text: "Position från ditt eget spårningssystem, integrationerna i pilotdrift: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara eller Webfleet; ABAX kommer snart. Bränsle från tankkortsrapporten, förarens anteckningar och GPS.",
    },
    {
      title: "Arbetstid, lön och lönsamhet",
      text: "Pass och raster från appen; en löneuppskattning per kilometer, per timme, med tabellerna i det finska kollektivavtalet eller som avtalad nettolön. Bilens lönsamhet: intäkter minus bränsle, löner och fasta kostnader.",
    },
  ],
  priceTitle: "Pris",
  priceText:
    "Första bilen gratis, varje ytterligare bil i bruk {price} (exkl. moms) i månaden. Ingen procentavgift på uppdrag från lastbörsen eller från egna kunder. Första månaden gratis.",
  faqTitle: "Vanliga frågor",
  faq: [
    {
      q: "Vilka hamnar känner RAHTIS till?",
      a: "I alla elva länder. Till exempel i Finland Helsingfors Nordsjö (Vuosaari), Hangö, Åbo och HaminaKotka, i Estland Muuga och Paldiski, i Lettland Riga och Ventspils, i Litauen Klaipėda, i Sverige Kapellskär, Stockholm och Göteborg, i Norge Oslo, i Danmark Köpenhamn och Esbjerg, i Polen Gdynia och Świnoujście, i Tyskland Travemünde, Rostock, Kiel och containerterminalerna i Hamburg, i Belgien Antwerpen och Zeebrugge samt i Nederländerna Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden och Amsterdam.",
    },
    {
      q: "Tar ni procent på uppdragen?",
      a: "Nej. Varken på uppdrag från lastbörsen eller på egna kunders uppdrag. Avtalet sluts direkt med uppdragsgivaren, som betalar dig.",
    },
    {
      q: "Vilket språk använder föraren i appen?",
      a: "Sitt eget: appen finns på 24 språk, och meddelanden i uppdraget översätts automatiskt till förarens språk.",
    },
    {
      q: "Fungerar appen i hamnen utan nät?",
      a: "Ja. Ankomst, stopp, foton och signatur sparas i mobilen och skickas när anslutningen är tillbaka. Den skannade fraktsedeln görs om till PDF i mobilen.",
    },
    {
      q: "Kan en kund beställa direkt till min bil?",
      a: "Ja. Företaget har en egen e-postadress för order: kundens ordermejl (text, PDF eller bild) blir ett utkast för den bil som nämns i ordern. Ett senare mejl med samma ordernummer visas som en ändring som du godkänner eller avvisar.",
    },
    {
      q: "Vad kostar det?",
      a: "Första bilen är gratis. Varje ytterligare bil i bruk kostar {price} (exkl. moms) i månaden. Från {from} bilar pris på begäran. Betala ett år i förväg: −{discount} %. Första månaden är gratis.",
    },
  ],
  finalTitle: "Ta ditt första trailerbyte",
  finalText:
    "Lägg till en bil och en förare och se uppdragen i hamnarna. Första månaden är gratis.",
  teaserEyebrow: "Trailerbyten",
  teaserTitle: "Trailerbyten i hamnar",
  teaserText:
    "Trailerbyten i hamnar från lastbörsen, egna kunder, förarapp på 24 språk med fraktsedelsskanner, ekipage och arbetstid. Ingen procentavgift på uppdragen.",
  teaserCta: "Läs mer",
  footerLink: "Trailerbyten i hamnar",
  serviceType: "Driftplattform för åkerier med trailerbyten",
  features_ld: [
    "Uppdrag i hamnar och i området från lastbörsen",
    "Egna kunders uppdrag och spårningslänk till kunden",
    "Orderutkast från e-post till bilen med angivet registreringsnummer",
    "Förarapp på 24 språk: stopp, foton, signatur, fraktsedelsskanner, fungerar utan nät",
    "Trailrar, ekipage och högsta tillåtna bruttovikt per land",
    "GPS- och bränsleintegrationer",
    "Arbetstid, lön och bilens lönsamhet",
  ],
};

const et: LandingCopy = {
  metaTitle: "Haagisevahetus sadamates: veod, juhid, autopark",
  metaDescription:
    "Haagisevahetuseks: sadamavedud veobörsilt, omad kliendid, juhi rakendus 24 keeles ja veoselehed. Esimene auto tasuta.",
  eyebrow: "Haagisevahetus sadamates",
  title: "Haagised sadamast kliendini ilma paberimajanduseta",
  lede: "Võta veobörsilt haagisevahetusi sellistest sadamatest nagu Vuosaari, Muuga, Kapellskär, Travemünde ja Gdynia, sõida oma klientide vedusid ning hoia autod, juhid ja paberid ühes kohas. Vedudelt protsenti ei võeta.",
  ctaApply: "Liitu",
  ctaSignIn: "Logi sisse",
  dayTitle: "Nii vahetus kulgeb",
  day: [
    {
      title: "Vedu sisse",
      text: "Veobörsilt sinu autode lähedalt, oma kliendilt või tellimuse e-kirjast. E-kirjaga tulnud tellimus läheb mustandina sellele autole, mille registreerimisnumber tellimuses on nimetatud.",
    },
    {
      title: "Juhile",
      text: "Peatused järjekorras juhi rakenduses, haagise registreerimisnumber kaasas. Veo sõnumid tõlgitakse juhi keelde.",
    },
    {
      title: "Pealevõtmine sadamast",
      text: "Juht märgib saabumise, pildistab haagise ja skannib veoselehe. Rakendus töötab sadama alal ka ilma võrguta.",
    },
    {
      title: "Kohaletoimetamine",
      text: "Saabumine, mahalaadimine, allkiri ja vajaduse korral kahjustuste fotod. Sinu oma klient jälgib vedu jälgimislingi kaudu.",
    },
    {
      title: "Vedu suletud",
      text: "Tööaeg ja hinnanguline palk juhile, tulud ja kulud auto tasuvusse. Nädalaaruanne vedudest, teenistusest ja paberitest.",
    },
  ],
  featuresTitle: "Mida sa saad",
  features: [
    {
      title: "Veod sadamatest",
      text: "Veobörs näitab avatud vedusid seal, kus sinu autod on, tühisõidu kilomeetrite järgi. Sadamaid on kogu tegevuspiirkonnas, näiteks Vuosaari ja Turu, Muuga ja Paldiski, Riia, Klaipėda, Kapellskär ja Göteborg, Oslo, Kopenhaagen, Gdynia, Travemünde ja Rostock.",
    },
    {
      title: "Omad kliendid",
      text: "Lisa kliendi vedu oma autole või lase kliendil tellida otse sinu autole. Tellimuse e-kirjast saab mustand tellimuses nimetatud autole. Kogu hind jääb sulle.",
    },
    {
      title: "Juhi rakendus 24 keeles",
      text: "Soome, inglise, rootsi, norra, taani, eesti, läti, leedu, poola, vene, rumeenia, saksa, hollandi, prantsuse, tšehhi, hispaania, itaalia, portugali, kreeka, bulgaaria, horvaadi, sloveeni, slovaki ja ungari keel. Peatused, saabumine, fotod, allkiri ja veoselehe skanner – ka ilma võrguta.",
    },
    {
      title: "Haagised ja autorongid",
      text: "Sadulveokid, poolhaagised ja konteinerišassiid. Autorongi suurim lubatud täismass riigiti ja kandevõime arvutatakse sinu oma autode põhjal ning vedu kontrollitakse autorongi järgi.",
    },
    {
      title: "GPS ja kütus",
      text: "Asukoht sinu oma jälgimissüsteemist, liidestused on pilootkasutuses: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara või Webfleet; ABAX tulekul. Kütus kütusekaardi aruandest, juhi märgetest ja GPS-ist.",
    },
    {
      title: "Tööaeg, palk ja tasuvus",
      text: "Vahetused ja pausid rakendusest; palgahinnang kilomeetrite või tundide järgi, Soome kollektiivlepingu (TES) tabelitega või kokkulepitud netopalgana. Auto tasuvus: tulud miinus kütus, palgad ja püsikulud.",
    },
  ],
  priceTitle: "Hind",
  priceText:
    "Esimene auto tasuta, iga järgmine kasutuses olev auto {price} (km-ta) kuus. Veobörsi ega oma klientide vedudelt protsenti ei võeta. Esimene kuu tasuta.",
  faqTitle: "Korduma kippuvad küsimused",
  faq: [
    {
      q: "Milliseid sadamaid RAHTIS tunneb?",
      a: "Kõigis üheteistkümnes riigis. Näiteks Soomes Helsingi Vuosaari, Hanko, Turu ja HaminaKotka, Eestis Muuga ja Paldiski, Lätis Riia ja Ventspils, Leedus Klaipėda, Rootsis Kapellskär, Stockholm ja Göteborg, Norras Oslo, Taanis Kopenhaagen ja Esbjerg, Poolas Gdynia ja Świnoujście, Saksamaal Travemünde, Rostock, Kiel ja Hamburgi konteinerterminalid, Belgias Antwerpen ja Zeebrugge ning Madalmaades Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden ja Amsterdam.",
    },
    {
      q: "Kas vedudelt võetakse protsenti?",
      a: "Ei. Ei veobörsi ega oma klientide vedudelt. Leping sõlmitakse otse tellijaga ja tema maksab sulle.",
    },
    {
      q: "Mis keeles juht rakendust kasutab?",
      a: "Oma keeles: rakendus töötab 24 keeles ja veo sõnumid tõlgitakse automaatselt juhi keelde.",
    },
    {
      q: "Kas rakendus töötab sadamas ilma võrguta?",
      a: "Töötab. Saabumine, peatused, fotod ja allkiri salvestuvad telefoni ja lähevad teele, kui ühendus taastub. Veoselehe skann muudetakse telefonis PDF-iks.",
    },
    {
      q: "Kas klient saab tellida otse minu autole?",
      a: "Saab. Ettevõttel on tellimuste jaoks oma e-posti aadress: kliendi tellimuskirjast (tekst, PDF või foto) saab mustand tellimuses nimetatud autole. Hilisem kiri sama tellimuse numbriga kuvatakse muudatusena, mille kinnitad või lükkad tagasi.",
    },
    {
      q: "Mis see maksab?",
      a: "Esimene auto on tasuta. Iga järgmine kasutuses olev auto maksab {price} (km-ta) kuus. Alates {from} autost hind päringu alusel. Aasta ette makstes −{discount} %. Esimene kuu on tasuta.",
    },
  ],
  finalTitle: "Võta esimene haagisevahetus",
  finalText:
    "Lisa auto ja juht ning vaata sadamate vedusid. Esimene kuu on tasuta.",
  teaserEyebrow: "Haagisevahetus",
  teaserTitle: "Haagised sadamates",
  teaserText:
    "Haagisevahetused sadamatest veobörsilt, omad kliendid, juhi rakendus 24 keeles koos veoselehe skanneriga, autorongid ja tööajad. Vedudelt protsenti ei võeta.",
  teaserCta: "Loe edasi",
  footerLink: "Haagisevahetus sadamates",
  serviceType: "Vedaja tööplatvorm haagisevahetuseks",
  features_ld: [
    "Veod sadamatest ja piirkonnast veobörsilt",
    "Oma klientide veod ja jälgimislink kliendile",
    "Tellimuse mustand e-kirjast registreerimisnumbri järgi valitud autole",
    "Juhi rakendus 24 keeles: peatused, fotod, allkiri, veoselehe skanner, töötab ilma võrguta",
    "Haagised, autorongid ja suurimad lubatud täismassid riigiti",
    "GPS- ja kütuseliidesed",
    "Tööaeg, palk ja auto tasuvus",
  ],
};

const lv: LandingCopy = {
  metaTitle: "Piekabju maiņa ostās: reisi, vadītāji, autoparks",
  metaDescription:
    "Piekabju maiņai: ostu reisi no kravu biržas, savi klienti, vadītāja lietotne 24 valodās un CMR pavadzīmes. Pirmais auto bez maksas.",
  eyebrow: "Piekabju maiņa ostās",
  title: "Puspiekabes no ostas līdz klientam bez papīru kalniem",
  lede: "Ņemiet maiņas reisus no kravu biržas tādās ostās kā Vuosāri, Mūga, Kapelšēra, Travemünde un Gdiņa, veiciet savu klientu reisus un turiet auto, vadītājus un dokumentus vienuviet. Nekādu procentu no reisiem.",
  ctaApply: "Pieteikties",
  ctaSignIn: "Pieslēgties",
  dayTitle: "Kā notiek maiņa",
  day: [
    {
      title: "Reiss ienāk",
      text: "No kravu biržas jūsu auto tuvumā, no sava klienta vai no pasūtījuma e-pasta. E-pasta pasūtījums nonāk kā melnraksts tam auto, kura reģistrācijas numurs norādīts pasūtījumā.",
    },
    {
      title: "Vadītājam",
      text: "Pieturas secībā vadītāja lietotnē, līdzi puspiekabes reģistrācijas numurs. Reisa ziņas tiek tulkotas vadītāja valodā.",
    },
    {
      title: "Saņemšana ostā",
      text: "Vadītājs atzīmē ierašanos, nofotografē puspiekabi un ieskenē CMR pavadzīmi. Lietotne ostas teritorijā strādā arī bez interneta.",
    },
    {
      title: "Piegāde",
      text: "Ierašanās, izkraušana, paraksts un vajadzības gadījumā bojājumu foto. Jūsu klients seko reisam pa izsekošanas saiti.",
    },
    {
      title: "Reiss slēgts",
      text: "Darba laiks un aptuvenā alga vadītājam, ieņēmumi un izdevumi – auto rentabilitātē. Nedēļas atskaite par reisiem, ieņēmumiem un dokumentiem.",
    },
  ],
  featuresTitle: "Ko jūs iegūstat",
  features: [
    {
      title: "Reisi no ostām",
      text: "Kravu birža rāda atvērtos reisus tur, kur atrodas jūsu auto, pēc tukšbrauciena kilometriem. Ostas visā darbības teritorijā, piemēram, Vuosāri un Turku, Mūga un Paldiski, Rīga, Klaipēda, Kapelšēra un Gēteborga, Oslo, Kopenhāgena, Gdiņa, Travemünde un Rostoka.",
    },
    {
      title: "Savi klienti",
      text: "Pievienojiet klienta reisu savam auto vai ļaujiet klientam pasūtīt tieši jūsu auto. No pasūtījuma e-pasta top melnraksts pasūtījumā norādītajam auto. Visa cena ir jūsu.",
    },
    {
      title: "Vadītāja lietotne 24 valodās",
      text: "Somu, angļu, zviedru, norvēģu, dāņu, igauņu, latviešu, lietuviešu, poļu, krievu, rumāņu, vācu, nīderlandiešu, franču, čehu, spāņu, itāļu, portugāļu, grieķu, bulgāru, horvātu, slovēņu, slovāku un ungāru. Pieturas, ierašanās, foto, paraksts un CMR skeneris – arī bez interneta.",
    },
    {
      title: "Puspiekabes un sastāvi",
      text: "Vilcēji, puspiekabes un konteineru šasijas. Sastāva maksimālo pieļaujamo masu pa valstīm un kravnesību aprēķina no jūsu pašu auto, un katru reisu pārbauda pret sastāvu.",
    },
    {
      title: "GPS un degviela",
      text: "Atrašanās vieta no jūsu monitoringa sistēmas, integrācijas pilota režīmā: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara vai Webfleet; ABAX drīzumā. Degviela no degvielas kartes atskaites, vadītāja ierakstiem un GPS.",
    },
    {
      title: "Darba laiks, alga un rentabilitāte",
      text: "Maiņas un pārtraukumi no lietotnes, algas aplēse par kilometriem, stundām, pēc Somijas darba koplīguma (TES) tabulām vai kā norunāta neto alga. Auto rentabilitāte: ieņēmumi mīnus degviela, algas un pastāvīgās izmaksas.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Pirmais auto bez maksas, katrs nākamais lietošanā esošais auto {price} (bez PVN) mēnesī. Nekādu procentu ne no kravu biržas, ne no savu klientu reisiem. Pirmais mēnesis bez maksas.",
  faqTitle: "Biežāk uzdotie jautājumi",
  faq: [
    {
      q: "Kuras ostas RAHTIS pazīst?",
      a: "Visās vienpadsmit valstīs. Piemēram, Somijā Helsinku Vuosāri, Hanko, Turku un HaminaKotka, Igaunijā Mūga un Paldiski, Latvijā Rīga un Ventspils, Lietuvā Klaipēda, Zviedrijā Kapelšēra, Stokholma un Gēteborga, Norvēģijā Oslo, Dānijā Kopenhāgena un Esbjerga, Polijā Gdiņa un Świnoujście, Vācijā Travemünde, Rostoka, Ķīle un Hamburgas konteineru termināļi, Beļģijā Antverpene un Zeebrugge, bet Nīderlandē Roterdama (Maasvlakte, Europoort), Hoek van Holland, IJmuiden un Amsterdama.",
    },
    {
      q: "Vai no reisiem tiek ņemti procenti?",
      a: "Nē. Ne no kravu biržas reisiem, ne no savu klientu reisiem. Līgumu slēdzat tieši ar pasūtītāju, un viņš maksā jums.",
    },
    {
      q: "Kādā valodā vadītājs lieto lietotni?",
      a: "Savā: lietotne darbojas 24 valodās, un reisa ziņas automātiski tiek tulkotas vadītāja valodā.",
    },
    {
      q: "Vai lietotne ostā strādā bez interneta?",
      a: "Strādā. Ierašanās, pieturas, foto un paraksts saglabājas telefonā un aiziet, kad savienojums atjaunojas. CMR pavadzīmes skenējums telefonā tiek pārvērsts PDF formātā.",
    },
    {
      q: "Vai klients var pasūtīt tieši manam auto?",
      a: "Var. Uzņēmumam ir sava e-pasta adrese pasūtījumiem: no klienta pasūtījuma vēstules (teksts, PDF vai foto) top melnraksts pasūtījumā norādītajam auto. Vēlāka vēstule ar to pašu pasūtījuma numuru parādās kā izmaiņas, ko apstiprināt vai noraidāt.",
    },
    {
      q: "Cik tas maksā?",
      a: "Pirmais auto ir bez maksas. Katrs nākamais lietošanā esošais auto maksā {price} (bez PVN) mēnesī. No {from} automašīnām – cena pēc pieprasījuma. Samaksājot gadu uz priekšu −{discount} %. Pirmais mēnesis ir bez maksas.",
    },
  ],
  finalTitle: "Paņemiet pirmo maiņas reisu",
  finalText:
    "Pievienojiet auto un vadītāju un apskatiet ostu reisus. Pirmais mēnesis ir bez maksas.",
  teaserEyebrow: "Piekabju maiņa",
  teaserTitle: "Puspiekabes ostās",
  teaserText:
    "Maiņas reisi no ostām kravu biržā, savi klienti, vadītāja lietotne 24 valodās ar CMR skeneri, sastāvi un darba laiks. Nekādu procentu no reisiem.",
  teaserCta: "Lasīt vairāk",
  footerLink: "Piekabju maiņa ostās",
  serviceType: "Pārvadātāja darba platforma piekabju maiņai",
  features_ld: [
    "Reisi no ostām un apkārtnes kravu biržā",
    "Savu klientu reisi un izsekošanas saite klientam",
    "Pasūtījuma melnraksts no e-pasta auto ar norādīto reģistrācijas numuru",
    "Vadītāja lietotne 24 valodās: pieturas, foto, paraksts, CMR skeneris, strādā bez interneta",
    "Puspiekabes, sastāvi un maksimālās pieļaujamās masas pa valstīm",
    "GPS un degvielas integrācijas",
    "Darba laiks, alga un auto rentabilitāte",
  ],
};

const lt: LandingCopy = {
  metaTitle: "Priekabų keitimas uostuose: reisai, vairuotojai, parkas",
  metaDescription:
    "Priekabų keitimui: uostų reisai iš krovinių biržos, savi klientai, vairuotojo programėlė 24 kalbomis ir CMR važtaraščiai. Pirmas sunkvežimis nemokamai.",
  eyebrow: "Priekabų keitimas uostuose",
  title: "Puspriekabės iš uosto klientui be popierių kalnų",
  lede: "Imkite keitimo reisus iš krovinių biržos tokiuose uostuose kaip Vuosaris, Mūga, Kapelšeras, Travemiundė ir Gdynė, vykdykite savo klientų reisus ir laikykite sunkvežimius, vairuotojus ir dokumentus vienoje vietoje. Jokių procentų nuo reisų.",
  ctaApply: "Pateikti paraišką",
  ctaSignIn: "Prisijungti",
  dayTitle: "Kaip vyksta keitimas",
  day: [
    {
      title: "Reisas gautas",
      text: "Iš krovinių biržos netoli jūsų sunkvežimių, iš savo kliento ar iš užsakymo laiško. El. paštu gautas užsakymas tampa juodraščiu tam sunkvežimiui, kurio valstybinis numeris nurodytas užsakyme.",
    },
    {
      title: "Vairuotojui",
      text: "Sustojimai eilės tvarka vairuotojo programėlėje, kartu su puspriekabės valstybiniu numeriu. Reiso žinutės verčiamos į vairuotojo kalbą.",
    },
    {
      title: "Paėmimas uoste",
      text: "Vairuotojas pažymi atvykimą, nufotografuoja puspriekabę ir nuskenuoja CMR važtaraštį. Programėlė uosto teritorijoje veikia ir be ryšio.",
    },
    {
      title: "Pristatymas",
      text: "Atvykimas, iškrovimas, parašas ir, jei reikia, pažeidimų nuotraukos. Jūsų klientas seka reisą per sekimo nuorodą.",
    },
    {
      title: "Reisas uždarytas",
      text: "Darbo laikas ir apytikslis atlyginimas vairuotojui, pajamos ir išlaidos – į sunkvežimio pelningumą. Savaitės ataskaita apie reisus, uždarbį ir dokumentus.",
    },
  ],
  featuresTitle: "Ką gaunate",
  features: [
    {
      title: "Reisai iš uostų",
      text: "Krovinių birža rodo atvirus reisus ten, kur yra jūsų sunkvežimiai, pagal tuščią ridą. Uostai visoje veiklos teritorijoje, pavyzdžiui, Vuosaris ir Turku, Mūga ir Paldiskis, Ryga, Klaipėda, Kapelšeras ir Geteborgas, Oslas, Kopenhaga, Gdynė, Travemiundė ir Rostokas.",
    },
    {
      title: "Savi klientai",
      text: "Įtraukite kliento reisą savo sunkvežimiui arba leiskite klientui užsakyti tiesiai jūsų sunkvežimiui. Iš užsakymo laiško sukuriamas juodraštis užsakyme nurodytam sunkvežimiui. Visa kaina – jūsų.",
    },
    {
      title: "Vairuotojo programėlė 24 kalbomis",
      text: "Suomių, anglų, švedų, norvegų, danų, estų, latvių, lietuvių, lenkų, rusų, rumunų, vokiečių, nyderlandų, prancūzų, čekų, ispanų, italų, portugalų, graikų, bulgarų, kroatų, slovėnų, slovakų ir vengrų. Sustojimai, atvykimas, nuotraukos, parašas ir CMR skeneris – ir be ryšio.",
    },
    {
      title: "Puspriekabės ir junginiai",
      text: "Vilkikai, puspriekabės ir konteinerių platformos. Junginio didžiausia leidžiamoji masė pagal šalį ir keliamoji galia apskaičiuojamos iš jūsų pačių transporto priemonių, o kiekvienas reisas tikrinamas pagal junginį.",
    },
    {
      title: "GPS ir kuras",
      text: "Vieta iš jūsų sekimo sistemos, integracijos veikia bandomuoju režimu: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara ar Webfleet; ABAX netrukus. Kuras iš kuro kortelės ataskaitos, vairuotojo įrašų ir GPS.",
    },
    {
      title: "Darbo laikas, atlyginimas ir pelningumas",
      text: "Pamainos ir pertraukos iš programėlės, apytikslis atlyginimas už kilometrus, valandas, pagal Suomijos kolektyvinės sutarties (TES) lenteles arba sutartas grynasis atlyginimas. Sunkvežimio pelningumas: pajamos minus kuras, atlyginimai ir pastovios išlaidos.",
    },
  ],
  priceTitle: "Kaina",
  priceText:
    "Pirmas sunkvežimis nemokamai, už kiekvieną kitą naudojamą – {price} (be PVM) per mėnesį. Jokių procentų nei nuo krovinių biržos, nei nuo savų klientų reisų. Pirmas mėnuo nemokamai.",
  faqTitle: "Dažni klausimai",
  faq: [
    {
      q: "Kokius uostus žino RAHTIS?",
      a: "Visose vienuolikoje šalių. Pavyzdžiui, Suomijoje Helsinkio Vuosaris, Hanko, Turku ir HaminaKotka, Estijoje Mūga ir Paldiskis, Latvijoje Ryga ir Ventspilis, Lietuvoje Klaipėda, Švedijoje Kapelšeras, Stokholmas ir Geteborgas, Norvegijoje Oslas, Danijoje Kopenhaga ir Esbjergas, Lenkijoje Gdynė ir Svinouiscis, Vokietijoje Travemiundė, Rostokas, Kylis ir Hamburgo konteinerių terminalai, Belgijoje Antverpenas ir Zebriugė, o Nyderlanduose Roterdamas (Maasvlakte, Europoort), Hoek van Holland, IJmuiden ir Amsterdamas.",
    },
    {
      q: "Ar imami procentai nuo reisų?",
      a: "Ne. Nei nuo krovinių biržos reisų, nei nuo savų klientų reisų. Sutartis sudaroma tiesiogiai su užsakovu, ir jis moka jums.",
    },
    {
      q: "Kokia kalba vairuotojas naudoja programėlę?",
      a: "Savo: programėlė veikia 24 kalbomis, o reiso žinutės automatiškai verčiamos į vairuotojo kalbą.",
    },
    {
      q: "Ar programėlė uoste veikia be ryšio?",
      a: "Veikia. Atvykimas, sustojimai, nuotraukos ir parašas išsaugomi telefone ir išsiunčiami, kai ryšys grįžta. Nuskenuotas CMR važtaraštis telefone paverčiamas PDF.",
    },
    {
      q: "Ar klientas gali užsakyti tiesiai mano sunkvežimiui?",
      a: "Gali. Įmonė turi savo el. pašto adresą užsakymams: iš kliento užsakymo laiško (tekstas, PDF ar nuotrauka) sukuriamas juodraštis užsakyme nurodytam sunkvežimiui. Vėlesnis laiškas su tuo pačiu užsakymo numeriu rodomas kaip pakeitimas, kurį patvirtinate arba atmetate.",
    },
    {
      q: "Kiek tai kainuoja?",
      a: "Pirmas sunkvežimis nemokamas. Kiekvienas kitas naudojamas sunkvežimis kainuoja {price} (be PVM) per mėnesį. Nuo {from} sunkvežimių – kaina pagal užklausą. Sumokėjus metams iš anksto −{discount} %. Pirmas mėnuo nemokamas.",
    },
  ],
  finalTitle: "Paimkite pirmą keitimo reisą",
  finalText:
    "Pridėkite sunkvežimį ir vairuotoją ir peržiūrėkite uostų reisus. Pirmas mėnuo nemokamas.",
  teaserEyebrow: "Priekabų keitimas",
  teaserTitle: "Puspriekabės uostuose",
  teaserText:
    "Keitimo reisai iš uostų krovinių biržoje, savi klientai, vairuotojo programėlė 24 kalbomis su CMR skeneriu, junginiai ir darbo laikas. Jokių procentų nuo reisų.",
  teaserCta: "Skaityti daugiau",
  footerLink: "Priekabų keitimas uostuose",
  serviceType: "Vežėjo darbo platforma priekabų keitimui",
  features_ld: [
    "Reisai iš uostų ir apylinkių krovinių biržoje",
    "Savų klientų reisai ir sekimo nuoroda klientui",
    "Užsakymo juodraštis iš el. laiško sunkvežimiui pagal valstybinį numerį",
    "Vairuotojo programėlė 24 kalbomis: sustojimai, nuotraukos, parašas, CMR skeneris, veikia be ryšio",
    "Puspriekabės, junginiai ir didžiausios leidžiamosios masės pagal šalį",
    "GPS ir kuro integracijos",
    "Darbo laikas, vairuotojo atlyginimas ir sunkvežimio pelningumas",
  ],
};

const pl: LandingCopy = {
  metaTitle: "Wymiana naczep w portach: zlecenia, kierowcy, flota",
  metaDescription:
    "Do wymian naczep: zlecenia z portów z giełdy ładunków, własni klienci, aplikacja kierowcy w 24 językach i listy przewozowe. Pierwszy pojazd gratis.",
  eyebrow: "Wymiana naczep w portach",
  title: "Naczepy z portu do klienta bez papierologii",
  lede: "Bierz z giełdy ładunków zlecenia wymiany naczep w portach takich jak Vuosaari, Muuga, Kapellskär, Travemünde i Gdynia, obsługuj zlecenia własnych klientów i trzymaj pojazdy, kierowców i dokumenty w jednym miejscu. Bez prowizji od przewozów.",
  ctaApply: "Dołącz",
  ctaSignIn: "Zaloguj się",
  dayTitle: "Tak przebiega wymiana",
  day: [
    {
      title: "Zlecenie wpływa",
      text: "Z giełdy ładunków blisko Twoich pojazdów, od własnego klienta albo z e-maila ze zleceniem. Zlecenie z e-maila trafia jako szkic do pojazdu, którego numer rejestracyjny podano w zleceniu.",
    },
    {
      title: "Do kierowcy",
      text: "Punkty trasy po kolei w aplikacji kierowcy, razem z numerem rejestracyjnym naczepy. Wiadomości dotyczące przewozu są tłumaczone na język kierowcy.",
    },
    {
      title: "Odbiór w porcie",
      text: "Kierowca potwierdza przyjazd, robi zdjęcie naczepy i skanuje list przewozowy. Aplikacja działa także bez zasięgu na terenie portu.",
    },
    {
      title: "Dostawa",
      text: "Przyjazd, rozładunek, podpis i w razie potrzeby zdjęcia uszkodzeń. Twój klient śledzi przewóz przez link do śledzenia.",
    },
    {
      title: "Przewóz zamknięty",
      text: "Czas pracy i szacunkowe wynagrodzenie kierowcy, przychody i koszty w rentowności pojazdu. Raport tygodniowy z przewozów, zarobków i dokumentów.",
    },
  ],
  featuresTitle: "Co dostajesz",
  features: [
    {
      title: "Zlecenia z portów",
      text: "Giełda ładunków pokazuje otwarte zlecenia tam, gdzie są Twoje pojazdy, według pustych kilometrów. Porty na całym obszarze działania, np. Vuosaari i Turku, Muuga i Paldiski, Ryga, Kłajpeda, Kapellskär i Göteborg, Oslo, Kopenhaga, Gdynia, Travemünde i Rostock.",
    },
    {
      title: "Własni klienci",
      text: "Dodaj zlecenie klienta do własnego pojazdu albo pozwól klientowi zamawiać bezpośrednio do Twojego pojazdu. Z e-maila ze zleceniem powstaje szkic dla pojazdu wskazanego w zleceniu. Cała cena jest Twoja.",
    },
    {
      title: "Aplikacja kierowcy w 24 językach",
      text: "Fiński, angielski, szwedzki, norweski, duński, estoński, łotewski, litewski, polski, rosyjski, rumuński, niemiecki, niderlandzki, francuski, czeski, hiszpański, włoski, portugalski, grecki, bułgarski, chorwacki, słoweński, słowacki i węgierski. Punkty trasy, przyjazd, zdjęcia, podpis i skaner listów przewozowych – także bez zasięgu.",
    },
    {
      title: "Naczepy i zestawy",
      text: "Ciągniki siodłowe, naczepy i podwozia kontenerowe. Dopuszczalna masa całkowita zestawu według kraju i ładowność liczą się z Twoich własnych pojazdów, a każde zlecenie jest sprawdzane pod kątem zestawu.",
    },
    {
      title: "GPS i paliwo",
      text: "Pozycja z Twojego systemu śledzenia, integracje w fazie pilotażowej: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara lub Webfleet; ABAX wkrótce. Paliwo z raportu karty paliwowej, wpisów kierowcy i GPS.",
    },
    {
      title: "Czas pracy, wynagrodzenie i rentowność",
      text: "Zmiany i przerwy z aplikacji, szacunkowe wynagrodzenie od kilometra, od godziny, według tabel fińskiego układu zbiorowego (TES) albo jako uzgodniona stawka netto. Rentowność pojazdu: przychody minus paliwo, wynagrodzenia i koszty stałe.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Pierwszy pojazd gratis, za każdy kolejny pojazd w użyciu {price} netto (bez VAT) miesięcznie. Bez prowizji od zleceń z giełdy ani od zleceń własnych klientów. Pierwszy miesiąc za darmo.",
  faqTitle: "Częste pytania",
  faq: [
    {
      q: "Jakie porty zna RAHTIS?",
      a: "We wszystkich jedenastu krajach. Na przykład w Finlandii Vuosaari w Helsinkach, Hanko, Turku i HaminaKotka, w Estonii Muuga i Paldiski, na Łotwie Ryga i Windawa, na Litwie Kłajpeda, w Szwecji Kapellskär, Sztokholm i Göteborg, w Norwegii Oslo, w Danii Kopenhaga i Esbjerg, w Polsce Gdynia i Świnoujście, w Niemczech Travemünde, Rostock, Kilonia i terminale kontenerowe w Hamburgu, w Belgii Antwerpia i Zeebrugge, a w Holandii Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden i Amsterdam.",
    },
    {
      q: "Czy pobieracie procent od przewozów?",
      a: "Nie. Ani od zleceń z giełdy, ani od zleceń własnych klientów. Umowę zawierasz bezpośrednio ze zleceniodawcą, który płaci Tobie.",
    },
    {
      q: "W jakim języku kierowca korzysta z aplikacji?",
      a: "We własnym: aplikacja działa w 24 językach, a wiadomości dotyczące przewozu są automatycznie tłumaczone na język kierowcy.",
    },
    {
      q: "Czy aplikacja działa w porcie bez zasięgu?",
      a: "Tak. Przyjazd, punkty trasy, zdjęcia i podpis zapisują się w telefonie i wysyłają, gdy połączenie wróci. Skan listu przewozowego jest zamieniany na PDF w telefonie.",
    },
    {
      q: "Czy klient może zamawiać bezpośrednio do mojego pojazdu?",
      a: "Tak. Firma ma własny adres e-mail na zlecenia: z e-maila klienta ze zleceniem (tekst, PDF lub zdjęcie) powstaje szkic dla pojazdu wskazanego w zleceniu. Późniejsza wiadomość z tym samym numerem zlecenia pojawia się jako zmiana, którą akceptujesz lub odrzucasz.",
    },
    {
      q: "Ile to kosztuje?",
      a: "Pierwszy pojazd jest bezpłatny. Każdy kolejny pojazd w użyciu kosztuje {price} netto (bez VAT) miesięcznie. Od {from} pojazdów cena na zapytanie. Płacąc za rok z góry −{discount} %. Pierwszy miesiąc jest darmowy.",
    },
  ],
  finalTitle: "Weź pierwsze zlecenie wymiany",
  finalText:
    "Dodaj pojazd i kierowcę i zobacz zlecenia w portach. Pierwszy miesiąc jest darmowy.",
  teaserEyebrow: "Wymiana naczep",
  teaserTitle: "Naczepy w portach",
  teaserText:
    "Zlecenia wymiany naczep w portach z giełdy ładunków, własni klienci, aplikacja kierowcy w 24 językach ze skanerem listów przewozowych, zestawy i czas pracy. Bez prowizji od przewozów.",
  teaserCta: "Czytaj więcej",
  footerLink: "Wymiana naczep w portach",
  serviceType: "Platforma dla przewoźników do wymiany naczep",
  features_ld: [
    "Zlecenia z portów i z okolicy z giełdy ładunków",
    "Zlecenia własnych klientów i link do śledzenia dla klienta",
    "Szkic zlecenia z e-maila dla pojazdu według numeru rejestracyjnego",
    "Aplikacja kierowcy w 24 językach: punkty trasy, zdjęcia, podpis, skaner listów przewozowych, działa bez zasięgu",
    "Naczepy, zestawy i dopuszczalne masy całkowite według kraju",
    "Integracje GPS i paliwowe",
    "Czas pracy, wynagrodzenie i rentowność pojazdu",
  ],
};

const de: LandingCopy = {
  metaTitle: "Trailertausch in Häfen: Aufträge, Fahrer, Fuhrpark",
  metaDescription:
    "Für den Trailertausch: Hafenaufträge aus der Frachtenbörse, eigene Kunden, Fahrer-App in 24 Sprachen und Frachtbriefe. Erster Lkw kostenlos.",
  eyebrow: "Trailertausch in Häfen",
  title: "Auflieger vom Hafen zum Kunden – ohne Papierkram",
  lede: "Übernehmen Sie Tauschaufträge aus der Frachtenbörse in Häfen wie Vuosaari, Muuga, Kapellskär, Travemünde und Gdynia, fahren Sie die Aufträge Ihrer eigenen Kunden und behalten Sie Lkw, Fahrer und Papiere an einem Ort. Keine Prozente auf Aufträge.",
  ctaApply: "Jetzt registrieren",
  ctaSignIn: "Anmelden",
  dayTitle: "So läuft ein Tausch",
  day: [
    {
      title: "Auftrag kommt rein",
      text: "Aus der Frachtenbörse in der Nähe Ihrer Lkw, von Ihrem eigenen Kunden oder per Auftrags-E-Mail. Ein Auftrag per E-Mail wird zum Entwurf für den Lkw, dessen Kennzeichen im Auftrag steht.",
    },
    {
      title: "Zum Fahrer",
      text: "Stopps in der richtigen Reihenfolge in der Fahrer-App, mit dem Kennzeichen des Aufliegers. Nachrichten zum Auftrag werden in die Sprache des Fahrers übersetzt.",
    },
    {
      title: "Abholung im Hafen",
      text: "Der Fahrer bestätigt die Ankunft, fotografiert den Auflieger und scannt den Frachtbrief. Die App funktioniert im Hafengelände auch ohne Netz.",
    },
    {
      title: "Zustellung",
      text: "Ankunft, Entladung, Unterschrift und bei Bedarf Schadensfotos. Ihr eigener Kunde verfolgt den Auftrag über einen Tracking-Link.",
    },
    {
      title: "Auftrag abgeschlossen",
      text: "Arbeitszeit und voraussichtlicher Lohn für den Fahrer, Erlöse und Kosten in die Rentabilität des Lkw. Ein Wochenbericht über Aufträge, Verdienst und Papiere.",
    },
  ],
  featuresTitle: "Was Sie bekommen",
  features: [
    {
      title: "Aufträge in den Häfen",
      text: "Die Frachtenbörse zeigt offene Aufträge dort, wo Ihre Lkw sind, sortiert nach Leerkilometern. Häfen im gesamten Einsatzgebiet, zum Beispiel Vuosaari und Turku, Muuga und Paldiski, Riga, Klaipėda, Kapellskär und Göteborg, Oslo, Kopenhagen, Gdynia, Travemünde und Rostock.",
    },
    {
      title: "Eigene Kunden",
      text: "Legen Sie den Auftrag eines Kunden für Ihren eigenen Lkw an oder lassen Sie den Kunden direkt bei Ihrem Lkw bestellen. Aus einer Auftrags-E-Mail wird ein Entwurf für den im Auftrag genannten Lkw. Der volle Preis gehört Ihnen.",
    },
    {
      title: "Fahrer-App in 24 Sprachen",
      text: "Finnisch, Englisch, Schwedisch, Norwegisch, Dänisch, Estnisch, Lettisch, Litauisch, Polnisch, Russisch, Rumänisch, Deutsch, Niederländisch, Französisch, Tschechisch, Spanisch, Italienisch, Portugiesisch, Griechisch, Bulgarisch, Kroatisch, Slowenisch, Slowakisch und Ungarisch. Stopps, Ankunft, Fotos, Unterschrift und Frachtbrief-Scanner – auch offline.",
    },
    {
      title: "Auflieger und Kombinationen",
      text: "Sattelzugmaschinen, Sattelauflieger und Containerchassis. Das zulässige Gesamtgewicht der Kombination je Land und die Nutzlast werden aus Ihren eigenen Fahrzeugen berechnet, und jeder Auftrag wird gegen die Kombination geprüft.",
    },
    {
      title: "GPS und Kraftstoff",
      text: "Position aus Ihrem eigenen Telematiksystem, Integrationen im Pilotbetrieb: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara oder Webfleet; ABAX folgt in Kürze. Kraftstoff aus dem Tankkartenbericht, den Einträgen des Fahrers und GPS.",
    },
    {
      title: "Arbeitszeit, Lohn und Rentabilität",
      text: "Schichten und Pausen aus der App, Lohnschätzung nach Kilometern, nach Stunden, mit den Tabellen des finnischen Tarifvertrags oder als vereinbarter Nettolohn. Rentabilität je Lkw: Erlöse minus Kraftstoff, Löhne und Fixkosten.",
    },
  ],
  priceTitle: "Preis",
  priceText:
    "Erster Lkw kostenlos, jeder weitere genutzte Lkw {price} (zzgl. MwSt.) im Monat. Keine Prozente auf Aufträge aus der Frachtenbörse oder von eigenen Kunden. Erster Monat kostenlos.",
  faqTitle: "Häufige Fragen",
  faq: [
    {
      q: "Welche Häfen kennt RAHTIS?",
      a: "In allen elf Ländern. Zum Beispiel in Finnland Helsinki-Vuosaari, Hanko, Turku und HaminaKotka, in Estland Muuga und Paldiski, in Lettland Riga und Ventspils, in Litauen Klaipėda, in Schweden Kapellskär, Stockholm und Göteborg, in Norwegen Oslo, in Dänemark Kopenhagen und Esbjerg, in Polen Gdynia und Świnoujście, in Deutschland Travemünde, Rostock, Kiel und die Hamburger Containerterminals, in Belgien Antwerpen und Zeebrügge sowie in den Niederlanden Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden und Amsterdam.",
    },
    {
      q: "Nehmen Sie Prozente auf Aufträge?",
      a: "Nein. Weder auf Aufträge aus der Frachtenbörse noch auf Aufträge Ihrer eigenen Kunden. Der Vertrag kommt direkt mit dem Auftraggeber zustande, und er bezahlt Sie.",
    },
    {
      q: "In welcher Sprache nutzt der Fahrer die App?",
      a: "In seiner eigenen: Die App gibt es in 24 Sprachen, und Nachrichten zum Auftrag werden automatisch in die Sprache des Fahrers übersetzt.",
    },
    {
      q: "Funktioniert die App im Hafen ohne Netz?",
      a: "Ja. Ankunft, Stopps, Fotos und Unterschrift werden auf dem Handy gespeichert und gesendet, sobald die Verbindung wieder da ist. Der gescannte Frachtbrief wird auf dem Handy in ein PDF umgewandelt.",
    },
    {
      q: "Kann ein Kunde direkt bei meinem Lkw bestellen?",
      a: "Ja. Ihr Unternehmen hat eine eigene E-Mail-Adresse für Aufträge: Aus der Auftrags-E-Mail des Kunden (Text, PDF oder Foto) wird ein Entwurf für den im Auftrag genannten Lkw. Eine spätere E-Mail mit derselben Auftragsnummer erscheint als Änderung, die Sie annehmen oder ablehnen.",
    },
    {
      q: "Was kostet das?",
      a: "Der erste Lkw ist kostenlos. Jeder weitere genutzte Lkw kostet {price} (zzgl. MwSt.) im Monat. Ab {from} Lkw Preis auf Anfrage. Ein Jahr im Voraus: −{discount} %. Der erste Monat ist kostenlos.",
    },
  ],
  finalTitle: "Übernehmen Sie Ihren ersten Trailertausch",
  finalText:
    "Fügen Sie einen Lkw und einen Fahrer hinzu und sehen Sie die Aufträge in den Häfen. Der erste Monat ist kostenlos.",
  teaserEyebrow: "Trailertausch",
  teaserTitle: "Trailertausch in Häfen",
  teaserText:
    "Tauschaufträge in Häfen aus der Frachtenbörse, eigene Kunden, Fahrer-App in 24 Sprachen mit Frachtbrief-Scanner, Kombinationen und Arbeitszeiten. Keine Prozente auf Aufträge.",
  teaserCta: "Mehr erfahren",
  footerLink: "Trailertausch in Häfen",
  serviceType: "Arbeitsplattform für Transportunternehmen im Trailertausch",
  features_ld: [
    "Aufträge in Häfen und in der Umgebung aus der Frachtenbörse",
    "Aufträge eigener Kunden und Tracking-Link für den Kunden",
    "Auftragsentwurf aus E-Mail für den Lkw mit dem genannten Kennzeichen",
    "Fahrer-App in 24 Sprachen: Stopps, Fotos, Unterschrift, Frachtbrief-Scanner, funktioniert offline",
    "Auflieger, Kombinationen und zulässige Gesamtgewichte je Land",
    "GPS- und Kraftstoff-Integrationen",
    "Arbeitszeit, Fahrerlohn und Rentabilität je Lkw",
  ],
};

const ru: LandingCopy = {
  metaTitle: "Перецепка полуприцепов в портах: рейсы, водители, парк",
  metaDescription:
    "Для перецепки полуприцепов: рейсы из портов с биржи грузов, свои клиенты, приложение водителя на 24 языках и накладные CMR. Первая машина бесплатно.",
  eyebrow: "Перецепка полуприцепов в портах",
  title: "Полуприцепы из порта к клиенту без бумажной волокиты",
  lede: "Берите с биржи рейсы на перецепку в портах Вуосаари, Мууга, Капелльшер, Травемюнде, Гдыня и других, возите заказы своих клиентов и держите машины, водителей и документы в одном месте. Никаких процентов с рейсов.",
  ctaApply: "Подключиться",
  ctaSignIn: "Войти",
  dayTitle: "Как проходит перецепка",
  day: [
    {
      title: "Рейс поступает",
      text: "С биржи — рядом с вашими машинами, от своего клиента или из письма с заказом. Заказ из письма приходит черновиком на ту машину, госномер которой указан в заказе.",
    },
    {
      title: "Водителю",
      text: "Точки по порядку в приложении водителя, вместе с госномером полуприцепа. Сообщения по рейсу переводятся на язык водителя.",
    },
    {
      title: "Забор в порту",
      text: "Водитель отмечает прибытие, фотографирует полуприцеп и сканирует накладную. Приложение работает и без сети на территории порта.",
    },
    {
      title: "Доставка",
      text: "Прибытие, выгрузка, подпись и при необходимости фото повреждений. Ваш клиент следит за рейсом по ссылке отслеживания.",
    },
    {
      title: "Рейс закрыт",
      text: "Рабочее время и расчётная зарплата водителя, доходы и расходы — в рентабельность машины. Недельный отчёт по рейсам, заработку и документам.",
    },
  ],
  featuresTitle: "Что вы получаете",
  features: [
    {
      title: "Рейсы из портов",
      text: "Биржа показывает открытые рейсы там, где ваши машины, с учётом порожнего пробега. Порты по всему региону работы, например Вуосаари и Турку, Мууга и Палдиски, Рига, Клайпеда, Капелльшер и Гётеборг, Осло, Копенгаген, Гдыня, Травемюнде и Росток.",
    },
    {
      title: "Свои клиенты",
      text: "Добавьте рейс клиента на свою машину или дайте клиенту заказывать напрямую на вашу машину. Письмо с заказом превращается в черновик для машины, указанной в заказе. Вся цена — ваша.",
    },
    {
      title: "Приложение водителя на 24 языках",
      text: "Финский, английский, шведский, норвежский, датский, эстонский, латышский, литовский, польский, русский, румынский, немецкий, нидерландский, французский, чешский, испанский, итальянский, португальский, греческий, болгарский, хорватский, словенский, словацкий и венгерский. Точки маршрута, прибытие, фото, подпись и сканер накладных — и без сети.",
    },
    {
      title: "Полуприцепы и сцепки",
      text: "Тягачи, полуприцепы и контейнерные шасси. Максимальная разрешённая масса сцепки по странам и грузоподъёмность рассчитываются по вашим машинам, и каждый рейс проверяется на соответствие сцепке.",
    },
    {
      title: "GPS и топливо",
      text: "Местоположение из вашей системы мониторинга, интеграции в пилотном режиме: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara или Webfleet; ABAX — скоро. Топливо — из отчёта по топливной карте, записей водителя и GPS.",
    },
    {
      title: "Рабочее время, зарплата и рентабельность",
      text: "Смены и перерывы из приложения, ориентировочная зарплата за километры, за часы, по тарифным таблицам финского коллективного договора (TES) или как оговорённая сумма на руки. Рентабельность машины: доходы минус топливо, зарплаты и постоянные расходы.",
    },
  ],
  priceTitle: "Цена",
  priceText:
    "Первая машина бесплатно, каждая следующая используемая машина — {price} (без НДС) в месяц. Никаких процентов ни с рейсов с биржи, ни с рейсов своих клиентов. Первый месяц бесплатно.",
  faqTitle: "Вопросы и ответы",
  faq: [
    {
      q: "Какие порты знает RAHTIS?",
      a: "Во всех одиннадцати странах. Например, в Финляндии Вуосаари в Хельсинки, Ханко, Турку и ХаминаКотка, в Эстонии Мууга и Палдиски, в Латвии Рига и Вентспилс, в Литве Клайпеда, в Швеции Капелльшер, Стокгольм и Гётеборг, в Норвегии Осло, в Дании Копенгаген и Эсбьерг, в Польше Гдыня и Свиноуйсьце, в Германии Травемюнде, Росток, Киль и контейнерные терминалы Гамбурга, в Бельгии Антверпен и Зебрюгге, в Нидерландах Роттердам (Маасвлакте, Европорт), Хук-ван-Холланд, Эймёйден и Амстердам.",
    },
    {
      q: "Берёте ли вы процент с рейсов?",
      a: "Нет. Ни с рейсов с биржи, ни с рейсов своих клиентов. Договор заключается напрямую с заказчиком, и он платит вам.",
    },
    {
      q: "На каком языке водитель работает в приложении?",
      a: "На своём: приложение работает на 24 языках, а сообщения по рейсу автоматически переводятся на язык водителя.",
    },
    {
      q: "Работает ли приложение в порту без сети?",
      a: "Работает. Прибытие, точки маршрута, фото и подпись сохраняются в телефоне и уходят, когда связь появится. Скан накладной превращается в PDF прямо в телефоне.",
    },
    {
      q: "Может ли клиент заказывать напрямую на мою машину?",
      a: "Да. У компании есть свой адрес почты для заказов: письмо клиента с заказом (текст, PDF или фото) превращается в черновик для машины, указанной в заказе. Следующее письмо с тем же номером заказа показывается как изменение, которое вы принимаете или отклоняете.",
    },
    {
      q: "Сколько это стоит?",
      a: "Первая машина бесплатно. Каждая следующая используемая машина — {price} (без НДС) в месяц. От {from} машин — цена по запросу. При оплате года вперёд −{discount} %. Первый месяц бесплатно.",
    },
  ],
  finalTitle: "Возьмите первый рейс на перецепку",
  finalText:
    "Добавьте машину и водителя и посмотрите рейсы в портах. Первый месяц бесплатно.",
  teaserEyebrow: "Перецепка полуприцепов",
  teaserTitle: "Полуприцепы в портах",
  teaserText:
    "Рейсы на перецепку в портах с биржи, свои клиенты, приложение водителя на 24 языках со сканером накладных, сцепки и рабочее время. Никаких процентов с рейсов.",
  teaserCta: "Подробнее",
  footerLink: "Перецепка полуприцепов в портах",
  serviceType: "Рабочая платформа перевозчика для перецепки полуприцепов",
  features_ld: [
    "Рейсы с биржи в портах и рядом с вашими машинами",
    "Рейсы своих клиентов и ссылка отслеживания для клиента",
    "Черновик заказа из письма для машины по госномеру",
    "Приложение водителя на 24 языках: точки маршрута, фото, подпись, сканер накладных, работает без сети",
    "Полуприцепы, сцепки и максимальные разрешённые массы по странам",
    "Интеграции GPS и топлива",
    "Рабочее время, зарплата и рентабельность машины",
  ],
};

/* Остальные языки — перевод с финского (смысл) и английского (помощь). */
const ro: LandingCopy = {
  metaTitle: "Schimb de semiremorci în porturi: comenzi, șoferi, flotă",
  metaDescription:
    "Pentru transportatorii care fac schimb de semiremorci: comenzi în porturi de pe bursa de transport, clienți proprii, aplicație pentru șoferi în 24 de limbi, CMR și ansambluri. Primul camion este gratuit.",
  eyebrow: "Schimb de semiremorci în porturi",
  title: "Semiremorci din port la client, fără hârtii",
  lede: "Preluați de pe bursa de transport comenzi de schimb de semiremorci în porturi precum Vuosaari, Muuga, Kapellskär, Travemünde și Gdynia, gestionați comenzile clienților proprii și țineți camioanele, șoferii și documentele într-un singur loc. Fără procent din nicio comandă.",
  ctaApply: "Înscrieți-vă în RAHTIS",
  ctaSignIn: "Conectați-vă",
  dayTitle: "Cum decurge un schimb",
  day: [
    {
      title: "Comanda intră",
      text: "De pe bursa de transport, în apropierea camioanelor dumneavoastră, de la un client propriu sau dintr-un e-mail cu comanda. O comandă primită pe e-mail devine ciornă pentru camionul al cărui număr de înmatriculare apare în ea.",
    },
    {
      title: "La șofer",
      text: "Punctele de oprire, în ordine, în aplicația pentru șoferi, cu numărul de înmatriculare al semiremorcii. Mesajele din comandă sunt traduse în limba șoferului.",
    },
    {
      title: "Preluare în port",
      text: "Șoferul marchează sosirea, fotografiază semiremorca și scanează scrisoarea de trăsură. Aplicația funcționează și fără conexiune în zona portului.",
    },
    {
      title: "Livrare",
      text: "Sosire, descărcare, semnătură și, la nevoie, fotografii ale daunelor. Clientul propriu urmărește comanda printr-un link de urmărire.",
    },
    {
      title: "Comandă încheiată",
      text: "Timpul de lucru și salariul estimat pentru șofer, veniturile și costurile în profitabilitatea camionului. Un raport săptămânal cu comenzile, câștigurile și documentele.",
    },
  ],
  featuresTitle: "Ce primiți",
  features: [
    {
      title: "Comenzi în porturi",
      text: "Bursa de transport afișează comenzile disponibile acolo unde se află camioanele dumneavoastră, ordonate după kilometrii parcurși în gol. Porturi din toată zona de operare, de exemplu Vuosaari și Turku, Muuga și Paldiski, Riga, Klaipėda, Kapellskär și Göteborg, Oslo, Copenhaga, Gdynia, Travemünde și Rostock.",
    },
    {
      title: "Clienții proprii",
      text: "Adăugați comanda unui client la propriul camion sau lăsați clientul să comande direct către acesta. Un e-mail cu comanda devine ciornă pentru camionul menționat în comandă. Întregul preț rămâne la dumneavoastră.",
    },
    {
      title: "Aplicație pentru șoferi în 24 de limbi",
      text: "Finlandeză, engleză, suedeză, norvegiană, daneză, estonă, letonă, lituaniană, poloneză, rusă, română, germană, neerlandeză, franceză, cehă, spaniolă, italiană, portugheză, greacă, bulgară, croată, slovenă, slovacă și maghiară. Puncte de oprire, sosire, fotografii, semnătură și scaner CMR – și fără conexiune.",
    },
    {
      title: "Semiremorci și ansambluri",
      text: "Capete tractor, semiremorci și șasiuri portcontainer. Masa maximă a ansamblului pe țară și sarcina utilă se calculează pe baza vehiculelor proprii, iar fiecare comandă este verificată în raport cu ansamblul.",
    },
    {
      title: "GPS și combustibil",
      text: "Poziția din propriul sistem de monitorizare, integrări în utilizare pilot: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara sau Webfleet; ABAX în curând. Combustibilul din raportul cardului de combustibil, din înregistrările șoferului și din GPS.",
    },
    {
      title: "Timp de lucru, salariu și profit",
      text: "Ture și pauze din aplicație; o estimare a salariului pe kilometru, pe oră, cu tabelele contractului colectiv de muncă finlandez sau ca salariu net convenit. Profit pe camion: venituri minus combustibil, salarii și costuri fixe.",
    },
  ],
  priceTitle: "Preț",
  priceText:
    "Primul camion este gratuit, fiecare camion utilizat în plus costă {price} (fără TVA) pe lună. Fără procent din comenzile de pe bursă sau din comenzile clienților proprii. Prima lună este gratuită.",
  faqTitle: "Întrebări frecvente",
  faq: [
    {
      q: "Ce porturi cunoaște RAHTIS?",
      a: "În toate cele unsprezece țări. De exemplu, în Finlanda: Helsinki Vuosaari, Hanko, Turku și HaminaKotka; în Estonia: Muuga și Paldiski; în Letonia: Riga și Ventspils; în Lituania: Klaipėda; în Suedia: Kapellskär, Stockholm și Göteborg; în Norvegia: Oslo; în Danemarca: Copenhaga și Esbjerg; în Polonia: Gdynia și Świnoujście; în Germania: Travemünde, Rostock, Kiel și terminalele de containere din Hamburg; în Belgia: Anvers și Zeebrugge; iar în Țările de Jos: Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden și Amsterdam.",
    },
    {
      q: "Percepeți un procent din comenzi?",
      a: "Nu. Nici din comenzile de pe bursă, nici din comenzile clienților proprii. Contractul se încheie direct cu expeditorul, care vă plătește pe dumneavoastră.",
    },
    {
      q: "În ce limbă lucrează șoferul?",
      a: "În limba sa: aplicația funcționează în 24 de limbi, iar mesajele din comandă sunt traduse automat în limba șoferului.",
    },
    {
      q: "Funcționează aplicația în port fără conexiune?",
      a: "Da. Sosirea, punctele de oprire, fotografiile și semnătura se salvează pe telefon și se trimit când revine conexiunea. Scanarea scrisorii de trăsură este transformată în PDF pe telefon.",
    },
    {
      q: "Poate un client să comande direct către camionul meu?",
      a: "Da. Firma dumneavoastră are o adresă de e-mail proprie pentru comenzi: e-mailul cu comanda clientului (text, PDF sau fotografie) devine ciornă pentru camionul menționat în comandă. Un e-mail ulterior cu același număr de comandă apare ca modificare, pe care o acceptați sau o respingeți.",
    },
    {
      q: "Cât costă?",
      a: "Primul camion este gratuit. Fiecare camion utilizat în plus costă {price} (fără TVA) pe lună. De la {from} camioane, prețul se stabilește la cerere. Reducere de {discount}% la plata anticipată pe un an. Prima lună este gratuită.",
    },
  ],
  finalTitle: "Faceți primul schimb",
  finalText:
    "Adăugați un camion și un șofer și vedeți comenzile din porturi. Prima lună este gratuită.",
  teaserEyebrow: "Schimb de semiremorci",
  teaserTitle: "Schimb de semiremorci în porturi",
  teaserText:
    "Comenzi de schimb în porturi de pe bursa de transport, clienți proprii, aplicație pentru șoferi în 24 de limbi cu scaner CMR, ansambluri și timp de lucru. Fără procent din comenzi.",
  teaserCta: "Aflați mai multe",
  footerLink: "Schimb de semiremorci în porturi",
  serviceType: "Platformă pentru transportatorii care fac schimb de semiremorci",
  features_ld: [
    "Comenzi de pe bursa de transport în porturi și în apropierea camioanelor dumneavoastră",
    "Comenzi ale clienților proprii și link de urmărire pentru client",
    "Ciornă de comandă din e-mail pentru camionul identificat după numărul de înmatriculare",
    "Aplicație pentru șoferi în 24 de limbi: puncte de oprire, fotografii, semnătură, scaner CMR, funcționează fără conexiune",
    "Semiremorci, ansambluri și mase maxime pe țări",
    "Integrări GPS și de combustibil",
    "Timp de lucru, salariul șoferului și profit pe camion",
  ],
};

/** Нидерландский (25.11.2026): перевод с английского, обращение на «je». */
const nl: LandingCopy = {
  metaTitle: "Trailerwissels in havens: ritten, chauffeurs, wagenpark",
  metaDescription:
    "Voor vervoerders met trailerwissels: havenritten van de vrachtbeurs, je eigen klanten, een chauffeursapp in 24 talen, CMR-vrachtbrieven en combinaties. Eerste truck gratis.",
  eyebrow: "Trailerwissels in havens",
  title: "Opleggers van haven naar klant, zonder papierwerk",
  lede: "Pak wisselritten van de vrachtbeurs in havens zoals Vuosaari, Muuga, Kapellskär, Travemünde en Gdynia, rijd de ritten van je eigen klanten en houd trucks, chauffeurs en papieren op één plek. Geen percentage op welke rit dan ook.",
  ctaApply: "Meld je aan",
  ctaSignIn: "Inloggen",
  dayTitle: "Zo verloopt een wissel",
  day: [
    {
      title: "Rit binnen",
      text: "Van de vrachtbeurs in de buurt van je trucks, van je eigen klant of uit een ordermail. Een gemailde order wordt een concept voor de truck waarvan het kenteken erin staat.",
    },
    {
      title: "Naar de chauffeur",
      text: "Stops in volgorde in de chauffeursapp, met het kenteken van de oplegger. Berichten over de rit worden vertaald in de taal van de chauffeur.",
    },
    {
      title: "Ophalen in de haven",
      text: "De chauffeur meldt aankomst, fotografeert de oplegger en scant de vrachtbrief. De app werkt ook zonder verbinding op het haventerrein.",
    },
    {
      title: "Aflevering",
      text: "Aankomst, lossen, handtekening en zo nodig schadefoto’s. Je eigen klant volgt de rit via een volglink.",
    },
    {
      title: "Rit afgerond",
      text: "Arbeidstijd en geschat loon voor de chauffeur, omzet en kosten in de winstgevendheid van de truck. Een weekrapport van ritten, verdiensten en documenten.",
    },
  ],
  featuresTitle: "Wat je krijgt",
  features: [
    {
      title: "Ritten in de havens",
      text: "De vrachtbeurs toont open ritten waar je trucks zijn, gesorteerd op lege kilometers. Havens in het hele werkgebied, bijvoorbeeld Vuosaari en Turku, Muuga en Paldiski, Riga, Klaipėda, Kapellskär en Göteborg, Oslo, Kopenhagen, Gdynia, Travemünde en Rostock.",
    },
    {
      title: "Je eigen klanten",
      text: "Zet de rit van een klant op je eigen truck, of laat de klant er rechtstreeks bij bestellen. Een ordermail wordt een concept voor de truck die in de order staat. De hele prijs is voor jou.",
    },
    {
      title: "Chauffeursapp in 24 talen",
      text: "Fins, Engels, Zweeds, Noors, Deens, Ests, Lets, Litouws, Pools, Russisch, Roemeens, Duits, Nederlands, Frans, Tsjechisch, Spaans, Italiaans, Portugees, Grieks, Bulgaars, Kroatisch, Sloveens, Slowaaks en Hongaars. Stops, aankomst, foto’s, handtekening en een CMR-scanner – ook offline.",
    },
    {
      title: "Opleggers en combinaties",
      text: "Trekkers, opleggers en containerchassis. Het maximale gewicht van de combinatie per land en het laadvermogen worden berekend uit je eigen voertuigen, en elke rit wordt gecontroleerd tegen de combinatie.",
    },
    {
      title: "GPS en brandstof",
      text: "Positie uit je eigen volgsysteem, integraties in pilotgebruik: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara of Webfleet; ABAX volgt binnenkort. Brandstof uit het tankpasrapport, invoer van de chauffeur en GPS.",
    },
    {
      title: "Arbeidstijd, loon en winst",
      text: "Diensten en pauzes uit de app; een loonraming per kilometer, per uur, met de tabellen van de Finse cao of als afgesproken nettoloon. Winst per truck: omzet min brandstof, loon en vaste kosten.",
    },
  ],
  priceTitle: "Prijs",
  priceText:
    "Eerste truck gratis, elke volgende truck in gebruik {price} (excl. btw) per maand. Geen percentage op ritten van de vrachtbeurs of van je eigen klanten. Eerste maand gratis.",
  faqTitle: "Veelgestelde vragen",
  faq: [
    {
      q: "Welke havens kent RAHTIS?",
      a: "In alle elf landen. Bijvoorbeeld in Finland Helsinki Vuosaari, Hanko, Turku en HaminaKotka; in Estland Muuga en Paldiski; in Letland Riga en Ventspils; in Litouwen Klaipėda; in Zweden Kapellskär, Stockholm en Göteborg; in Noorwegen Oslo; in Denemarken Kopenhagen en Esbjerg; in Polen Gdynia en Świnoujście; in Duitsland Travemünde, Rostock, Kiel en de containerterminals van Hamburg; in België Antwerpen en Zeebrugge; en in Nederland Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden en Amsterdam.",
    },
    {
      q: "Nemen jullie een percentage van de ritten?",
      a: "Nee. Niet op ritten van de vrachtbeurs en niet op ritten van je eigen klanten. De overeenkomst sluit je rechtstreeks met de verlader, die jou betaalt.",
    },
    {
      q: "In welke taal werkt de chauffeur?",
      a: "In zijn eigen taal: de app werkt in 24 talen, en berichten over de rit worden automatisch vertaald in de taal van de chauffeur.",
    },
    {
      q: "Werkt de app in de haven zonder verbinding?",
      a: "Ja. Aankomst, stops, foto’s en handtekening worden op de telefoon opgeslagen en verstuurd zodra er weer verbinding is. De scan van de vrachtbrief wordt op de telefoon omgezet in een pdf.",
    },
    {
      q: "Kan een klant rechtstreeks bij mijn truck bestellen?",
      a: "Ja. Je bedrijf heeft een eigen e-mailadres voor orders: de ordermail van een klant (tekst, pdf of foto) wordt een concept voor de truck die in de order staat. Een latere mail met hetzelfde ordernummer verschijnt als wijziging die je accepteert of afwijst.",
    },
    {
      q: "Wat kost het?",
      a: "De eerste truck is gratis. Elke volgende truck in gebruik kost {price} (excl. btw) per maand. Vanaf {from} trucks prijs op aanvraag. {discount}% korting als je een jaar vooruit betaalt. De eerste maand is gratis.",
    },
  ],
  finalTitle: "Pak je eerste wissel",
  finalText:
    "Voeg een truck en een chauffeur toe en bekijk de ritten in de havens. De eerste maand is gratis.",
  teaserEyebrow: "Trailerwissels",
  teaserTitle: "Trailerwissels in havens",
  teaserText:
    "Wisselritten in havens van de vrachtbeurs, je eigen klanten, een chauffeursapp in 24 talen met CMR-scanner, combinaties en arbeidstijd. Geen percentage op ritten.",
  teaserCta: "Lees meer",
  footerLink: "Trailerwissels in havens",
  serviceType: "Platform voor vervoerders met trailerwissels",
  features_ld: [
    "Ritten van de vrachtbeurs in havens en in de buurt van je trucks",
    "Ritten van eigen klanten en een volglink voor de klant",
    "Orderconcept uit e-mail voor de truck met het genoemde kenteken",
    "Chauffeursapp in 24 talen: stops, foto’s, handtekening, CMR-scanner, werkt offline",
    "Opleggers, combinaties en maximale gewichten per land",
    "GPS- en brandstofintegraties",
    "Arbeidstijd, chauffeursloon en winst per truck",
  ],
};

/** Французский (25.11.2026): перевод с английского, обращение на «vous». */
const fr: LandingCopy = {
  metaTitle: "Échanges de remorques dans les ports : courses, chauffeurs, flotte",
  metaDescription:
    "Pour les transporteurs d’échanges de remorques : courses portuaires sur la bourse de fret, vos propres clients, une application chauffeur en 24 langues, lettres de voiture CMR et ensembles. Premier camion gratuit.",
  eyebrow: "Échanges de remorques dans les ports",
  title: "Des remorques du port au client, sans paperasse",
  lede: "Prenez des courses d’échange sur la bourse de fret dans des ports comme Vuosaari, Muuga, Kapellskär, Travemünde et Gdynia, réalisez les courses de vos propres clients et gardez camions, chauffeurs et documents au même endroit. Aucun pourcentage sur aucune course.",
  ctaApply: "Rejoindre RAHTIS",
  ctaSignIn: "Se connecter",
  dayTitle: "Le déroulement d’un échange",
  day: [
    {
      title: "La course arrive",
      text: "Depuis la bourse de fret près de vos camions, de votre propre client ou d’un e-mail de commande. Une commande reçue par e-mail devient un brouillon pour le camion dont l’immatriculation y figure.",
    },
    {
      title: "Au chauffeur",
      text: "Les arrêts dans l’ordre dans l’application chauffeur, avec l’immatriculation de la remorque. Les messages de la course sont traduits dans la langue du chauffeur.",
    },
    {
      title: "Enlèvement au port",
      text: "Le chauffeur signale son arrivée, photographie la remorque et scanne la lettre de voiture. L’application fonctionne aussi sans connexion dans la zone portuaire.",
    },
    {
      title: "Livraison",
      text: "Arrivée, déchargement, signature et, si nécessaire, photos des dommages. Votre client suit la course grâce à un lien de suivi.",
    },
    {
      title: "Course clôturée",
      text: "Temps de travail et salaire estimé du chauffeur, recettes et coûts intégrés à la rentabilité du camion. Un rapport hebdomadaire des courses, des gains et des documents.",
    },
  ],
  featuresTitle: "Ce que vous obtenez",
  features: [
    {
      title: "Des courses dans les ports",
      text: "La bourse de fret affiche les courses ouvertes là où se trouvent vos camions, triées par kilomètres à vide. Des ports dans toute la zone d’activité, par exemple Vuosaari et Turku, Muuga et Paldiski, Riga, Klaipėda, Kapellskär et Göteborg, Oslo, Copenhague, Gdynia, Travemünde et Rostock.",
    },
    {
      title: "Vos propres clients",
      text: "Affectez la course d’un client à votre propre camion, ou laissez le client commander directement pour ce camion. Un e-mail de commande devient un brouillon pour le camion indiqué dans la commande. Le prix entier vous revient.",
    },
    {
      title: "Application chauffeur en 24 langues",
      text: "Finnois, anglais, suédois, norvégien, danois, estonien, letton, lituanien, polonais, russe, roumain, allemand, néerlandais, français, tchèque, espagnol, italien, portugais, grec, bulgare, croate, slovène, slovaque et hongrois. Arrêts, arrivée, photos, signature et scanner CMR – même hors ligne.",
    },
    {
      title: "Remorques et ensembles",
      text: "Tracteurs, semi-remorques et châssis porte-conteneurs. Le poids maximal de l’ensemble par pays et la charge utile sont calculés à partir de vos propres véhicules, et chaque course est contrôlée par rapport à l’ensemble.",
    },
    {
      title: "GPS et carburant",
      text: "Position depuis votre propre système de géolocalisation, intégrations en phase pilote : Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara ou Webfleet ; ABAX bientôt. Carburant à partir du relevé de carte carburant, des saisies du chauffeur et du GPS.",
    },
    {
      title: "Temps de travail, salaire et rentabilité",
      text: "Services et pauses depuis l’application ; une estimation de salaire au kilomètre, à l’heure, selon les grilles de la convention collective finlandaise ou en salaire net convenu. Rentabilité par camion : recettes moins carburant, salaires et coûts fixes.",
    },
  ],
  priceTitle: "Prix",
  priceText:
    "Premier camion gratuit, chaque camion supplémentaire en service {price} (HT) par mois. Aucun pourcentage sur les courses de la bourse ni sur celles de vos propres clients. Premier mois gratuit.",
  faqTitle: "Questions fréquentes",
  faq: [
    {
      q: "Quels ports RAHTIS connaît-il ?",
      a: "Dans les onze pays. Par exemple en Finlande Helsinki Vuosaari, Hanko, Turku et HaminaKotka ; en Estonie Muuga et Paldiski ; en Lettonie Riga et Ventspils ; en Lituanie Klaipėda ; en Suède Kapellskär, Stockholm et Göteborg ; en Norvège Oslo ; au Danemark Copenhague et Esbjerg ; en Pologne Gdynia et Świnoujście ; en Allemagne Travemünde, Rostock, Kiel et les terminaux à conteneurs de Hambourg ; en Belgique Anvers et Zeebrugge ; et aux Pays-Bas Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden et Amsterdam.",
    },
    {
      q: "Prenez-vous un pourcentage sur les courses ?",
      a: "Non. Ni sur les courses de la bourse, ni sur celles de vos propres clients. Le contrat est conclu directement avec le chargeur, qui vous paie.",
    },
    {
      q: "Dans quelle langue le chauffeur travaille-t-il ?",
      a: "Dans la sienne : l’application fonctionne en 24 langues, et les messages de la course sont traduits automatiquement dans la langue du chauffeur.",
    },
    {
      q: "L’application fonctionne-t-elle au port sans connexion ?",
      a: "Oui. Arrivée, arrêts, photos et signature sont enregistrés sur le téléphone et envoyés dès que la connexion revient. Le scan de la lettre de voiture est converti en PDF sur le téléphone.",
    },
    {
      q: "Un client peut-il commander directement pour mon camion ?",
      a: "Oui. Votre entreprise dispose de sa propre adresse e-mail pour les commandes : l’e-mail de commande d’un client (texte, PDF ou photo) devient un brouillon pour le camion indiqué dans la commande. Un e-mail ultérieur portant le même numéro de commande apparaît comme une modification, que vous acceptez ou refusez.",
    },
    {
      q: "Combien ça coûte ?",
      a: "Le premier camion est gratuit. Chaque camion supplémentaire en service coûte {price} (HT) par mois. À partir de {from} camions, prix sur demande. {discount} % de remise si vous payez un an d’avance. Le premier mois est gratuit.",
    },
  ],
  finalTitle: "Faites votre premier échange",
  finalText:
    "Ajoutez un camion et un chauffeur, et découvrez les courses dans les ports. Le premier mois est gratuit.",
  teaserEyebrow: "Échanges de remorques",
  teaserTitle: "Échanges de remorques dans les ports",
  teaserText:
    "Courses d’échange dans les ports sur la bourse de fret, vos propres clients, une application chauffeur en 24 langues avec scanner CMR, ensembles et temps de travail. Aucun pourcentage sur les courses.",
  teaserCta: "En savoir plus",
  footerLink: "Échanges de remorques dans les ports",
  serviceType: "Plateforme pour les transporteurs d’échanges de remorques",
  features_ld: [
    "Courses de la bourse de fret dans les ports et près de vos camions",
    "Courses de vos propres clients et lien de suivi pour le client",
    "Brouillon de commande à partir d’un e-mail pour le camion identifié par son immatriculation",
    "Application chauffeur en 24 langues : arrêts, photos, signature, scanner CMR, fonctionne hors ligne",
    "Remorques, ensembles et poids maximaux par pays",
    "Intégrations GPS et carburant",
    "Temps de travail, salaire du chauffeur et rentabilité par camion",
  ],
};

const cs: LandingCopy = {
  metaTitle: "Výměny návěsů v přístavech: jízdy, řidiči, vozy",
  metaDescription:
    "Pro dopravce s výměnami návěsů: přístavní jízdy z burzy, vlastní zákazníci, aplikace pro řidiče ve 24 jazycích, CMR a soupravy. První vozidlo zdarma.",
  eyebrow: "Výměny návěsů v přístavech",
  title: "Návěsy z přístavu k zákazníkovi, bez papírování",
  lede: "Berte výměny návěsů z burzy nákladů v přístavech jako Vuosaari, Muuga, Kapellskär, Travemünde nebo Gdyně, jezděte pro své vlastní zákazníky a mějte kamiony, řidiče i doklady na jednom místě. Žádná procenta z žádné jízdy.",
  ctaApply: "Připojit se k RAHTIS",
  ctaSignIn: "Přihlásit se",
  dayTitle: "Jak probíhá výměna",
  day: [
    {
      title: "Přijetí jízdy",
      text: "Z burzy nákladů poblíž vašich kamionů, od vlastního zákazníka nebo z e-mailu s objednávkou. Z objednávky e-mailem vznikne koncept pro kamion, jehož registrační značka je v ní uvedena.",
    },
    {
      title: "Předání řidiči",
      text: "Zastávky popořadě v aplikaci pro řidiče, včetně registrační značky návěsu. Zprávy k jízdě se překládají do jazyka řidiče.",
    },
    {
      title: "Vyzvednutí v přístavu",
      text: "Řidič označí příjezd, vyfotí návěs a naskenuje nákladní list. Aplikace funguje i bez připojení v areálu přístavu.",
    },
    {
      title: "Doručení",
      text: "Příjezd, vykládka, podpis a v případě potřeby fotky poškození. Váš vlastní zákazník sleduje jízdu přes odkaz pro sledování.",
    },
    {
      title: "Uzavření jízdy",
      text: "Pracovní doba a odhad mzdy pro řidiče, tržby a náklady do ziskovosti kamionu. Týdenní report jízd, výdělků a dokladů.",
    },
  ],
  featuresTitle: "Co získáte",
  features: [
    {
      title: "Jízdy v přístavech",
      text: "Burza nákladů ukazuje volné jízdy tam, kde jsou vaše kamiony, seřazené podle prázdných kilometrů. Přístavy v celé oblasti působnosti, například Vuosaari a Turku, Muuga a Paldiski, Riga, Klaipėda, Kapellskär a Göteborg, Oslo, Kodaň, Gdyně, Travemünde a Rostock.",
    },
    {
      title: "Vaši vlastní zákazníci",
      text: "Přidejte jízdu zákazníka svému kamionu, nebo nechte zákazníka objednávat přímo u něj. E-mail s objednávkou se změní v koncept pro kamion uvedený v objednávce. Celá cena je vaše.",
    },
    {
      title: "Aplikace pro řidiče ve 24 jazycích",
      text: "Finština, angličtina, švédština, norština, dánština, estonština, lotyština, litevština, polština, ruština, rumunština, němčina, nizozemština, francouzština, čeština, španělština, italština, portugalština, řečtina, bulharština, chorvatština, slovinština, slovenština a maďarština. Zastávky, příjezd, fotky, podpis a skener CMR – i offline.",
    },
    {
      title: "Návěsy a soupravy",
      text: "Tahače, návěsy a kontejnerové podvozky. Maximální hmotnost soupravy podle země a užitečné zatížení se počítají z vašich vlastních vozidel a každá jízda se se soupravou porovná.",
    },
    {
      title: "GPS a palivo",
      text: "Poloha z vašeho vlastního sledovacího systému, integrace v pilotním provozu: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara nebo Webfleet; ABAX připravujeme. Palivo z výpisu palivové karty, záznamů řidiče a GPS.",
    },
    {
      title: "Pracovní doba, mzda a zisk",
      text: "Směny a přestávky z aplikace; odhad mzdy za kilometr, za hodinu, podle tabulek finské kolektivní smlouvy nebo jako dohodnutá čistá mzda. Zisk na kamion: tržby minus palivo, mzdy a fixní náklady.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "První vozidlo zdarma, každé další používané vozidlo {price} (bez DPH) měsíčně. Žádná procenta z jízd z burzy ani z jízd pro vlastní zákazníky. První měsíc zdarma.",
  faqTitle: "Časté dotazy",
  faq: [
    {
      q: "Které přístavy RAHTIS zná?",
      a: "Ve všech jedenácti zemích. Například ve Finsku Helsinky Vuosaari, Hanko, Turku a HaminaKotka; v Estonsku Muuga a Paldiski; v Lotyšsku Riga a Ventspils; v Litvě Klaipėda; ve Švédsku Kapellskär, Stockholm a Göteborg; v Norsku Oslo; v Dánsku Kodaň a Esbjerg; v Polsku Gdyně a Svinoústí; v Německu Travemünde, Rostock, Kiel a kontejnerové terminály v Hamburku; v Belgii Antverpy a Zeebrugge; a v Nizozemsku Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden a Amsterdam.",
    },
    {
      q: "Berete procenta z jízd?",
      a: "Ne. Ani z jízd z burzy nákladů, ani z jízd pro vlastní zákazníky. Smlouvu uzavíráte přímo s objednatelem, který platí vám.",
    },
    {
      q: "V jakém jazyce řidič pracuje?",
      a: "Ve svém vlastním: aplikace funguje ve 24 jazycích a zprávy k jízdě se do jazyka řidiče překládají automaticky.",
    },
    {
      q: "Funguje aplikace v přístavu i bez připojení?",
      a: "Ano. Příjezd, zastávky, fotky a podpis se uloží v telefonu a odešlou se, jakmile se připojení obnoví. Sken nákladního listu se převede do PDF přímo v telefonu.",
    },
    {
      q: "Může zákazník objednávat přímo u mého kamionu?",
      a: "Ano. Vaše firma má vlastní e-mailovou adresu pro objednávky: e-mail zákazníka s objednávkou (text, PDF nebo fotka) se změní v koncept pro kamion uvedený v objednávce. Pozdější e-mail se stejným číslem objednávky se zobrazí jako změna, kterou přijmete nebo odmítnete.",
    },
    {
      q: "Kolik to stojí?",
      a: "První vozidlo je zdarma. Každé další používané vozidlo stojí {price} (bez DPH) měsíčně. Od {from} vozidel je cena na dotaz. Sleva {discount} % při platbě na rok předem. První měsíc je zdarma.",
    },
  ],
  finalTitle: "Vezměte svou první výměnu",
  finalText:
    "Přidejte kamion a řidiče a podívejte se na jízdy v přístavech. První měsíc je zdarma.",
  teaserEyebrow: "Výměny návěsů",
  teaserTitle: "Výměny návěsů v přístavech",
  teaserText:
    "Přístavní výměny z burzy nákladů, vlastní zákazníci, aplikace pro řidiče ve 24 jazycích se skenerem CMR, soupravy a pracovní doba. Žádná procenta z jízd.",
  teaserCta: "Více informací",
  footerLink: "Výměny návěsů v přístavech",
  serviceType: "Platforma pro dopravce s výměnami návěsů",
  features_ld: [
    "Jízdy z burzy nákladů v přístavech a poblíž vašich kamionů",
    "Jízdy vlastních zákazníků a odkaz pro sledování pro zákazníka",
    "Koncept zakázky z e-mailu pro kamion určený registrační značkou",
    "Aplikace pro řidiče ve 24 jazycích: zastávky, fotky, podpis, skener CMR, funguje offline",
    "Návěsy, soupravy a maximální hmotnosti podle země",
    "Integrace GPS a paliva",
    "Pracovní doba, mzda řidiče a zisk na kamion",
  ],
};

const es: LandingCopy = {
  metaTitle: "Intercambio de semirremolques en puertos: servicios, conductores, flota",
  metaDescription:
    "Para transportistas de intercambio de semirremolques: servicios portuarios de la bolsa de cargas, sus propios clientes, app del conductor en 24 idiomas, CMR y conjuntos. Primer camión gratis.",
  eyebrow: "Intercambio de semirremolques en puertos",
  title: "Semirremolques del puerto al cliente, sin papeleo",
  lede: "Tome servicios de intercambio de la bolsa de cargas en puertos como Vuosaari, Muuga, Kapellskär, Travemünde y Gdynia, realice los servicios de sus propios clientes y tenga camiones, conductores y documentos en un solo lugar. Sin comisión en ningún servicio.",
  ctaApply: "Únase a RAHTIS",
  ctaSignIn: "Iniciar sesión",
  dayTitle: "Cómo funciona un intercambio",
  day: [
    {
      title: "Entrada del servicio",
      text: "Desde la bolsa de cargas cerca de sus camiones, de su propio cliente o de un correo de pedido. Un pedido por correo se convierte en un borrador para el camión cuya matrícula figura en él.",
    },
    {
      title: "Al conductor",
      text: "Paradas en orden en la app del conductor, con la matrícula del semirremolque. Los mensajes del servicio se traducen al idioma del conductor.",
    },
    {
      title: "Recogida en el puerto",
      text: "El conductor marca la llegada, fotografía el semirremolque y escanea la carta de porte. La app también funciona sin conexión en la zona portuaria.",
    },
    {
      title: "Entrega",
      text: "Llegada, descarga, firma y fotos de daños cuando hace falta. Su propio cliente sigue el servicio con un enlace de seguimiento.",
    },
    {
      title: "Servicio cerrado",
      text: "Tiempo de trabajo y salario estimado para el conductor, ingresos y costes en la rentabilidad del camión. Informe semanal de servicios, ganancias y documentos.",
    },
  ],
  featuresTitle: "Qué obtiene",
  features: [
    {
      title: "Servicios en los puertos",
      text: "La bolsa de cargas muestra los servicios abiertos donde están sus camiones, según los kilómetros en vacío. Puertos en toda la zona de operación, por ejemplo Vuosaari y Turku, Muuga y Paldiski, Riga, Klaipėda, Kapellskär y Gotemburgo, Oslo, Copenhague, Gdynia, Travemünde y Rostock.",
    },
    {
      title: "Sus propios clientes",
      text: "Añada el servicio de un cliente a su propio camión o deje que el cliente pida directamente a él. Un correo de pedido se convierte en un borrador para el camión indicado en el pedido. El precio íntegro es suyo.",
    },
    {
      title: "App del conductor en 24 idiomas",
      text: "Finés, inglés, sueco, noruego, danés, estonio, letón, lituano, polaco, ruso, rumano, alemán, neerlandés, francés, checo, español, italiano, portugués, griego, búlgaro, croata, esloveno, eslovaco y húngaro. Paradas, llegada, fotos, firma y escáner de CMR, también sin conexión.",
    },
    {
      title: "Semirremolques y conjuntos",
      text: "Cabezas tractoras, semirremolques y chasis portacontenedores. La masa máxima del conjunto por país y la carga útil se calculan a partir de sus propios vehículos, y cada servicio se comprueba frente al conjunto.",
    },
    {
      title: "GPS y combustible",
      text: "Posición desde su propio sistema de localización, integraciones en uso piloto: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara o Webfleet; ABAX próximamente. Combustible del informe de la tarjeta de combustible, de las anotaciones del conductor y del GPS.",
    },
    {
      title: "Tiempo de trabajo, salario y rentabilidad",
      text: "Turnos y pausas desde la app; estimación del salario por kilómetro, por hora, con las tablas del convenio colectivo finlandés o como salario neto pactado. Rentabilidad por camión: ingresos menos combustible, salarios y costes fijos.",
    },
  ],
  priceTitle: "Precio",
  priceText:
    "Primer camión gratis, cada camión adicional en uso {price} (IVA no incluido) al mes. Sin comisión en los servicios de la bolsa de cargas ni en los de sus propios clientes. Primer mes gratis.",
  faqTitle: "Preguntas frecuentes",
  faq: [
    {
      q: "¿Qué puertos conoce RAHTIS?",
      a: "En los once países. Por ejemplo, en Finlandia Helsinki Vuosaari, Hanko, Turku y HaminaKotka; en Estonia Muuga y Paldiski; en Letonia Riga y Ventspils; en Lituania Klaipėda; en Suecia Kapellskär, Estocolmo y Gotemburgo; en Noruega Oslo; en Dinamarca Copenhague y Esbjerg; en Polonia Gdynia y Świnoujście; en Alemania Travemünde, Rostock, Kiel y las terminales de contenedores de Hamburgo; en Bélgica Amberes y Zeebrugge; y en los Países Bajos Róterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden y Ámsterdam.",
    },
    {
      q: "¿Cobran una comisión por los servicios?",
      a: "No. Ni en los servicios de la bolsa de cargas ni en los de sus propios clientes. El acuerdo se hace directamente con el cargador, que le paga a usted.",
    },
    {
      q: "¿En qué idioma trabaja el conductor?",
      a: "En el suyo: la app funciona en 24 idiomas y los mensajes del servicio se traducen automáticamente al idioma del conductor.",
    },
    {
      q: "¿Funciona la app en el puerto sin conexión?",
      a: "Sí. La llegada, las paradas, las fotos y la firma se guardan en el teléfono y se envían cuando vuelve la conexión. El escaneo de la carta de porte se convierte en PDF en el propio teléfono.",
    },
    {
      q: "¿Puede un cliente pedir directamente a mi camión?",
      a: "Sí. Su empresa tiene su propia dirección de correo para pedidos: el correo de pedido de un cliente (texto, PDF o foto) se convierte en un borrador para el camión indicado en el pedido. Un correo posterior con el mismo número de pedido aparece como un cambio que usted acepta o rechaza.",
    },
    {
      q: "¿Cuánto cuesta?",
      a: "El primer camión es gratis. Cada camión adicional en uso cuesta {price} (IVA no incluido) al mes. A partir de {from} camiones, precio bajo consulta. {discount} % de descuento si paga un año por adelantado. El primer mes es gratis.",
    },
  ],
  finalTitle: "Haga su primer intercambio",
  finalText:
    "Añada un camión y un conductor y vea los servicios en los puertos. El primer mes es gratis.",
  teaserEyebrow: "Intercambio de semirremolques",
  teaserTitle: "Intercambio de semirremolques en puertos",
  teaserText:
    "Servicios de intercambio en puertos desde la bolsa de cargas, sus propios clientes, app del conductor en 24 idiomas con escáner de CMR, conjuntos y tiempo de trabajo. Sin comisión en los servicios.",
  teaserCta: "Más información",
  footerLink: "Intercambio de semirremolques en puertos",
  serviceType: "Plataforma para transportistas de intercambio de semirremolques",
  features_ld: [
    "Servicios de la bolsa de cargas en puertos y cerca de sus camiones",
    "Servicios de sus propios clientes y enlace de seguimiento para el cliente",
    "Borrador de pedido desde el correo para el camión indicado por su matrícula",
    "App del conductor en 24 idiomas: paradas, fotos, firma, escáner de CMR, funciona sin conexión",
    "Semirremolques, conjuntos y masas máximas por país",
    "Integraciones de GPS y combustible",
    "Tiempo de trabajo, salario del conductor y rentabilidad por camión",
  ],
};

const it: LandingCopy = {
  metaTitle: "Cambio semirimorchi nei porti: viaggi, autisti, flotta",
  metaDescription:
    "Per i vettori del cambio semirimorchi: viaggi portuali dalla borsa carichi, i vostri clienti, app autista in 24 lingue, CMR e complessi veicolari. Primo camion gratis.",
  eyebrow: "Cambio semirimorchi nei porti",
  title: "Semirimorchi dal porto al cliente, senza scartoffie",
  lede: "Prendete viaggi di cambio dalla borsa carichi in porti come Vuosaari, Muuga, Kapellskär, Travemünde e Gdynia, svolgete i viaggi dei vostri clienti e tenete camion, autisti e documenti in un unico posto. Nessuna percentuale su alcun viaggio.",
  ctaApply: "Unitevi a RAHTIS",
  ctaSignIn: "Accedi",
  dayTitle: "Come funziona un cambio",
  day: [
    {
      title: "Arriva il viaggio",
      text: "Dalla borsa carichi vicino ai vostri camion, da un vostro cliente o da un’e-mail d’ordine. Un ordine via e-mail diventa una bozza per il camion la cui targa è indicata nell’ordine.",
    },
    {
      title: "All’autista",
      text: "Fermate in ordine nell’app autista, con la targa del semirimorchio. I messaggi sul viaggio vengono tradotti nella lingua dell’autista.",
    },
    {
      title: "Ritiro in porto",
      text: "L’autista segnala l’arrivo, fotografa il semirimorchio e scansiona la lettera di vettura. L’app funziona anche senza connessione nell’area portuale.",
    },
    {
      title: "Consegna",
      text: "Arrivo, scarico, firma e, se serve, foto dei danni. Il vostro cliente segue il viaggio tramite un link di tracciamento.",
    },
    {
      title: "Viaggio chiuso",
      text: "Orario di lavoro e retribuzione stimata per l’autista, ricavi e costi nella redditività del camion. Report settimanale di viaggi, guadagni e documenti.",
    },
  ],
  featuresTitle: "Cosa ottenete",
  features: [
    {
      title: "Viaggi nei porti",
      text: "La borsa carichi mostra i viaggi aperti dove si trovano i vostri camion, in base ai chilometri a vuoto. Porti in tutta l’area operativa, ad esempio Vuosaari e Turku, Muuga e Paldiski, Riga, Klaipėda, Kapellskär e Göteborg, Oslo, Copenaghen, Gdynia, Travemünde e Rostock.",
    },
    {
      title: "I vostri clienti",
      text: "Assegnate il viaggio di un cliente al vostro camion, oppure lasciate che il cliente ordini direttamente a quel camion. Un’e-mail d’ordine diventa una bozza per il camion indicato nell’ordine. L’intero prezzo è vostro.",
    },
    {
      title: "App autista in 24 lingue",
      text: "Finlandese, inglese, svedese, norvegese, danese, estone, lettone, lituano, polacco, russo, rumeno, tedesco, olandese, francese, ceco, spagnolo, italiano, portoghese, greco, bulgaro, croato, sloveno, slovacco e ungherese. Fermate, arrivo, foto, firma e scanner CMR, anche offline.",
    },
    {
      title: "Semirimorchi e complessi veicolari",
      text: "Trattori stradali, semirimorchi e telai portacontainer. La massa massima del complesso per paese e la portata utile vengono calcolate dai vostri veicoli, e ogni viaggio viene verificato rispetto al complesso.",
    },
    {
      title: "GPS e carburante",
      text: "Posizione dal vostro sistema di localizzazione, integrazioni in uso pilota: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara o Webfleet; ABAX in arrivo. Carburante dal report della carta carburante, dalle registrazioni dell’autista e dal GPS.",
    },
    {
      title: "Orario di lavoro, retribuzione e redditività",
      text: "Turni e pause dall’app; stima della retribuzione a chilometro, a ora, con le tabelle del contratto collettivo finlandese o come netto concordato. Redditività per camion: ricavi meno carburante, retribuzioni e costi fissi.",
    },
  ],
  priceTitle: "Prezzo",
  priceText:
    "Primo camion gratis, ogni ulteriore camion in uso {price} (IVA esclusa) al mese. Nessuna percentuale sui viaggi della borsa carichi né su quelli dei vostri clienti. Primo mese gratis.",
  faqTitle: "Domande frequenti",
  faq: [
    {
      q: "Quali porti conosce RAHTIS?",
      a: "In tutti gli undici paesi. Ad esempio in Finlandia Helsinki Vuosaari, Hanko, Turku e HaminaKotka; in Estonia Muuga e Paldiski; in Lettonia Riga e Ventspils; in Lituania Klaipėda; in Svezia Kapellskär, Stoccolma e Göteborg; in Norvegia Oslo; in Danimarca Copenaghen ed Esbjerg; in Polonia Gdynia e Świnoujście; in Germania Travemünde, Rostock, Kiel e i terminal container di Amburgo; in Belgio Anversa e Zeebrugge; e nei Paesi Bassi Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden e Amsterdam.",
    },
    {
      q: "Prendete una percentuale sui viaggi?",
      a: "No. Né sui viaggi della borsa carichi né su quelli dei vostri clienti. L’accordo si stipula direttamente con il committente, che paga voi.",
    },
    {
      q: "In che lingua lavora l’autista?",
      a: "Nella propria: l’app funziona in 24 lingue e i messaggi sul viaggio vengono tradotti automaticamente nella lingua dell’autista.",
    },
    {
      q: "L’app funziona in porto senza connessione?",
      a: "Sì. Arrivo, fermate, foto e firma vengono salvati sul telefono e inviati quando la connessione torna. La scansione della lettera di vettura viene convertita in PDF sul telefono.",
    },
    {
      q: "Un cliente può ordinare direttamente al mio camion?",
      a: "Sì. La vostra azienda ha un proprio indirizzo e-mail per gli ordini: l’e-mail d’ordine di un cliente (testo, PDF o foto) diventa una bozza per il camion indicato nell’ordine. Un’e-mail successiva con lo stesso numero d’ordine appare come una modifica che accettate o rifiutate.",
    },
    {
      q: "Quanto costa?",
      a: "Il primo camion è gratis. Ogni ulteriore camion in uso costa {price} (IVA esclusa) al mese. Da {from} camion il prezzo è su richiesta. Sconto del {discount}% pagando un anno in anticipo. Il primo mese è gratis.",
    },
  ],
  finalTitle: "Fate il vostro primo cambio",
  finalText:
    "Aggiungete un camion e un autista e guardate i viaggi nei porti. Il primo mese è gratis.",
  teaserEyebrow: "Cambio semirimorchi",
  teaserTitle: "Cambio semirimorchi nei porti",
  teaserText:
    "Viaggi di cambio nei porti dalla borsa carichi, i vostri clienti, app autista in 24 lingue con scanner CMR, complessi veicolari e orario di lavoro. Nessuna percentuale sui viaggi.",
  teaserCta: "Scopri di più",
  footerLink: "Cambio semirimorchi nei porti",
  serviceType: "Piattaforma per vettori del cambio semirimorchi",
  features_ld: [
    "Viaggi dalla borsa carichi nei porti e vicino ai vostri camion",
    "Viaggi dei vostri clienti e link di tracciamento per il cliente",
    "Bozza d’ordine dall’e-mail per il camion indicato dalla targa",
    "App autista in 24 lingue: fermate, foto, firma, scanner CMR, funziona offline",
    "Semirimorchi, complessi veicolari e masse massime per paese",
    "Integrazioni GPS e carburante",
    "Orario di lavoro, retribuzione dell’autista e redditività per camion",
  ],
};

const pt: LandingCopy = {
  metaTitle: "Troca de semirreboques nos portos: serviços, motoristas, frota",
  metaDescription:
    "Para transportadores de troca de semirreboques: serviços portuários da bolsa de cargas, os seus próprios clientes, app do motorista em 24 línguas, CMR e conjuntos. Primeiro camião grátis.",
  eyebrow: "Troca de semirreboques nos portos",
  title: "Semirreboques do porto ao cliente, sem papelada",
  lede: "Aceite serviços de troca da bolsa de cargas em portos como Vuosaari, Muuga, Kapellskär, Travemünde e Gdynia, faça os serviços dos seus próprios clientes e tenha camiões, motoristas e documentos num só lugar. Sem percentagem sobre nenhum serviço.",
  ctaApply: "Adira ao RAHTIS",
  ctaSignIn: "Iniciar sessão",
  dayTitle: "Como funciona uma troca",
  day: [
    {
      title: "Entrada do serviço",
      text: "Da bolsa de cargas perto dos seus camiões, de um cliente seu ou de um e-mail de encomenda. Uma encomenda por e-mail passa a rascunho para o camião cuja matrícula nela é indicada.",
    },
    {
      title: "Para o motorista",
      text: "Paragens por ordem na app do motorista, com a matrícula do semirreboque. As mensagens do serviço são traduzidas para a língua do motorista.",
    },
    {
      title: "Recolha no porto",
      text: "O motorista regista a chegada, fotografa o semirreboque e digitaliza a guia de transporte. A app também funciona sem ligação na zona portuária.",
    },
    {
      title: "Entrega",
      text: "Chegada, descarga, assinatura e fotos de danos quando necessário. O seu cliente acompanha o serviço através de um link de seguimento.",
    },
    {
      title: "Serviço fechado",
      text: "Tempo de trabalho e salário estimado para o motorista, receitas e custos na rentabilidade do camião. Relatório semanal de serviços, ganhos e documentos.",
    },
  ],
  featuresTitle: "O que obtém",
  features: [
    {
      title: "Serviços nos portos",
      text: "A bolsa de cargas mostra os serviços em aberto onde estão os seus camiões, segundo os quilómetros em vazio. Portos em toda a área de operação, por exemplo Vuosaari e Turku, Muuga e Paldiski, Riga, Klaipėda, Kapellskär e Gotemburgo, Oslo, Copenhaga, Gdynia, Travemünde e Rostock.",
    },
    {
      title: "Os seus próprios clientes",
      text: "Atribua o serviço de um cliente ao seu camião ou deixe o cliente encomendar diretamente a esse camião. Um e-mail de encomenda passa a rascunho para o camião indicado na encomenda. O preço inteiro é seu.",
    },
    {
      title: "App do motorista em 24 línguas",
      text: "Finlandês, inglês, sueco, norueguês, dinamarquês, estónio, letão, lituano, polaco, russo, romeno, alemão, neerlandês, francês, checo, espanhol, italiano, português, grego, búlgaro, croata, esloveno, eslovaco e húngaro. Paragens, chegada, fotos, assinatura e digitalizador de CMR, também sem ligação.",
    },
    {
      title: "Semirreboques e conjuntos",
      text: "Tratores, semirreboques e chassis porta-contentores. O peso bruto máximo do conjunto por país e a carga útil são calculados a partir dos seus próprios veículos, e cada serviço é verificado face ao conjunto.",
    },
    {
      title: "GPS e combustível",
      text: "Posição a partir do seu próprio sistema de localização, integrações em utilização piloto: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara ou Webfleet; ABAX em breve. Combustível do relatório do cartão de combustível, dos registos do motorista e do GPS.",
    },
    {
      title: "Tempo de trabalho, salário e rentabilidade",
      text: "Turnos e pausas a partir da app; estimativa do salário por quilómetro, por hora, com as tabelas da convenção coletiva finlandesa ou como salário líquido acordado. Rentabilidade por camião: receitas menos combustível, salários e custos fixos.",
    },
  ],
  priceTitle: "Preço",
  priceText:
    "Primeiro camião grátis, cada camião adicional em uso {price} (s/ IVA) por mês. Sem percentagem sobre os serviços da bolsa de cargas nem sobre os dos seus próprios clientes. Primeiro mês grátis.",
  faqTitle: "Perguntas frequentes",
  faq: [
    {
      q: "Que portos conhece o RAHTIS?",
      a: "Em todos os onze países. Por exemplo, na Finlândia Helsínquia Vuosaari, Hanko, Turku e HaminaKotka; na Estónia Muuga e Paldiski; na Letónia Riga e Ventspils; na Lituânia Klaipėda; na Suécia Kapellskär, Estocolmo e Gotemburgo; na Noruega Oslo; na Dinamarca Copenhaga e Esbjerg; na Polónia Gdynia e Świnoujście; na Alemanha Travemünde, Rostock, Kiel e os terminais de contentores de Hamburgo; na Bélgica Antuérpia e Zeebrugge; e nos Países Baixos Roterdão (Maasvlakte, Europoort), Hoek van Holland, IJmuiden e Amesterdão.",
    },
    {
      q: "Cobram uma percentagem sobre os serviços?",
      a: "Não. Nem sobre os serviços da bolsa de cargas nem sobre os dos seus próprios clientes. O acordo é feito diretamente com o expedidor, que lhe paga a si.",
    },
    {
      q: "Em que língua trabalha o motorista?",
      a: "Na sua: a app funciona em 24 línguas e as mensagens do serviço são traduzidas automaticamente para a língua do motorista.",
    },
    {
      q: "A app funciona no porto sem ligação?",
      a: "Sim. A chegada, as paragens, as fotos e a assinatura ficam guardadas no telemóvel e são enviadas quando a ligação volta. A digitalização da guia de transporte é convertida em PDF no próprio telemóvel.",
    },
    {
      q: "Um cliente pode encomendar diretamente ao meu camião?",
      a: "Sim. A sua empresa tem um endereço de e-mail próprio para encomendas: o e-mail de encomenda de um cliente (texto, PDF ou foto) passa a rascunho para o camião indicado na encomenda. Um e-mail posterior com o mesmo número de encomenda aparece como uma alteração que aceita ou rejeita.",
    },
    {
      q: "Quanto custa?",
      a: "O primeiro camião é grátis. Cada camião adicional em uso custa {price} (s/ IVA) por mês. A partir de {from} camiões, preço sob consulta. {discount}% de desconto pagando um ano adiantado. O primeiro mês é grátis.",
    },
  ],
  finalTitle: "Faça a sua primeira troca",
  finalText:
    "Adicione um camião e um motorista e veja os serviços nos portos. O primeiro mês é grátis.",
  teaserEyebrow: "Troca de semirreboques",
  teaserTitle: "Troca de semirreboques nos portos",
  teaserText:
    "Serviços de troca nos portos da bolsa de cargas, os seus próprios clientes, app do motorista em 24 línguas com digitalizador de CMR, conjuntos e tempo de trabalho. Sem percentagem sobre os serviços.",
  teaserCta: "Saber mais",
  footerLink: "Troca de semirreboques nos portos",
  serviceType: "Plataforma para transportadores de troca de semirreboques",
  features_ld: [
    "Serviços da bolsa de cargas nos portos e perto dos seus camiões",
    "Serviços dos seus próprios clientes e link de seguimento para o cliente",
    "Rascunho de encomenda a partir do e-mail para o camião indicado pela matrícula",
    "App do motorista em 24 línguas: paragens, fotos, assinatura, digitalizador de CMR, funciona sem ligação",
    "Semirreboques, conjuntos e pesos máximos por país",
    "Integrações de GPS e combustível",
    "Tempo de trabalho, salário do motorista e rentabilidade por camião",
  ],
};

const el: LandingCopy = {
  metaTitle: "Αλλαγή ημιρυμουλκούμενων στα λιμάνια: δρομολόγια, οδηγοί, στόλος",
  metaDescription:
    "Για μεταφορείς με αλλαγές ημιρυμουλκούμενων: λιμενικά δρομολόγια από το χρηματιστήριο φορτίων, οι δικοί σας πελάτες, εφαρμογή οδηγού σε 24 γλώσσες, CMR και συνδυασμοί οχημάτων. Το πρώτο φορτηγό δωρεάν.",
  eyebrow: "Αλλαγή ημιρυμουλκούμενων στα λιμάνια",
  title: "Ημιρυμουλκούμενα από το λιμάνι στον πελάτη, χωρίς γραφειοκρατία",
  lede: "Αναλάβετε δρομολόγια αλλαγής από το χρηματιστήριο φορτίων σε λιμάνια όπως Vuosaari, Muuga, Kapellskär, Travemünde και Gdynia, εκτελέστε τα δρομολόγια των δικών σας πελατών και κρατήστε φορτηγά, οδηγούς και έγγραφα σε ένα σημείο. Καμία προμήθεια σε κανένα δρομολόγιο.",
  ctaApply: "Εγγραφείτε στο RAHTIS",
  ctaSignIn: "Σύνδεση",
  dayTitle: "Πώς γίνεται μια αλλαγή",
  day: [
    {
      title: "Νέο δρομολόγιο",
      text: "Από το χρηματιστήριο φορτίων κοντά στα φορτηγά σας, από δικό σας πελάτη ή από email παραγγελίας. Μια παραγγελία μέσω email γίνεται πρόχειρο για το φορτηγό του οποίου η πινακίδα αναφέρεται σε αυτήν.",
    },
    {
      title: "Στον οδηγό",
      text: "Στάσεις με τη σειρά στην εφαρμογή οδηγού, μαζί με την πινακίδα του ημιρυμουλκούμενου. Τα μηνύματα του δρομολογίου μεταφράζονται στη γλώσσα του οδηγού.",
    },
    {
      title: "Παραλαβή στο λιμάνι",
      text: "Ο οδηγός δηλώνει την άφιξη, φωτογραφίζει το ημιρυμουλκούμενο και σαρώνει τη φορτωτική. Η εφαρμογή λειτουργεί και χωρίς σύνδεση στον χώρο του λιμανιού.",
    },
    {
      title: "Παράδοση",
      text: "Άφιξη, εκφόρτωση, υπογραφή και, αν χρειαστεί, φωτογραφίες ζημιών. Ο δικός σας πελάτης παρακολουθεί το δρομολόγιο από έναν σύνδεσμο εντοπισμού.",
    },
    {
      title: "Κλείσιμο δρομολογίου",
      text: "Χρόνος εργασίας και εκτιμώμενη αμοιβή για τον οδηγό, έσοδα και κόστη στην κερδοφορία του φορτηγού. Εβδομαδιαία αναφορά δρομολογίων, κερδών και εγγράφων.",
    },
  ],
  featuresTitle: "Τι κερδίζετε",
  features: [
    {
      title: "Δρομολόγια στα λιμάνια",
      text: "Το χρηματιστήριο φορτίων δείχνει τα ανοιχτά δρομολόγια εκεί όπου βρίσκονται τα φορτηγά σας, με βάση τα κενά χιλιόμετρα. Λιμάνια σε όλη την περιοχή δραστηριότητας, για παράδειγμα Vuosaari και Turku, Muuga και Paldiski, Ρίγα, Klaipėda, Kapellskär και Γκέτεμποργκ, Όσλο, Κοπεγχάγη, Gdynia, Travemünde και Rostock.",
    },
    {
      title: "Οι δικοί σας πελάτες",
      text: "Προσθέστε το δρομολόγιο ενός πελάτη στο δικό σας φορτηγό ή αφήστε τον πελάτη να παραγγέλνει απευθείας σε αυτό. Ένα email παραγγελίας γίνεται πρόχειρο για το φορτηγό που αναφέρεται στην παραγγελία. Ολόκληρη η τιμή είναι δική σας.",
    },
    {
      title: "Εφαρμογή οδηγού σε 24 γλώσσες",
      text: "Φινλανδικά, αγγλικά, σουηδικά, νορβηγικά, δανικά, εσθονικά, λετονικά, λιθουανικά, πολωνικά, ρωσικά, ρουμανικά, γερμανικά, ολλανδικά, γαλλικά, τσεχικά, ισπανικά, ιταλικά, πορτογαλικά, ελληνικά, βουλγαρικά, κροατικά, σλοβενικά, σλοβακικά και ουγγρικά. Στάσεις, άφιξη, φωτογραφίες, υπογραφή και σαρωτής CMR, και χωρίς σύνδεση.",
    },
    {
      title: "Ημιρυμουλκούμενα και συνδυασμοί",
      text: "Τράκτορες, ημιρυμουλκούμενα και πλαίσια μεταφοράς εμπορευματοκιβωτίων. Το μέγιστο βάρος του συνδυασμού ανά χώρα και το ωφέλιμο φορτίο υπολογίζονται από τα δικά σας οχήματα, και κάθε δρομολόγιο ελέγχεται με βάση τον συνδυασμό.",
    },
    {
      title: "GPS και καύσιμα",
      text: "Θέση από το δικό σας σύστημα εντοπισμού, ενσωματώσεις σε πιλοτική χρήση: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara ή Webfleet· το ABAX έρχεται σύντομα. Καύσιμα από την αναφορά της κάρτας καυσίμων, τις καταχωρίσεις του οδηγού και το GPS.",
    },
    {
      title: "Χρόνος εργασίας, αμοιβή και κέρδος",
      text: "Βάρδιες και διαλείμματα από την εφαρμογή· εκτίμηση αμοιβής ανά χιλιόμετρο, ανά ώρα, με τους πίνακες της φινλανδικής συλλογικής σύμβασης ή ως συμφωνημένη καθαρή αμοιβή. Κέρδος ανά φορτηγό: έσοδα μείον καύσιμα, αμοιβές και πάγια κόστη.",
    },
  ],
  priceTitle: "Τιμή",
  priceText:
    "Το πρώτο φορτηγό δωρεάν, κάθε επιπλέον φορτηγό σε χρήση {price} (χωρίς ΦΠΑ) τον μήνα. Καμία προμήθεια στα δρομολόγια του χρηματιστηρίου φορτίων ούτε στα δρομολόγια των δικών σας πελατών. Ο πρώτος μήνας δωρεάν.",
  faqTitle: "Συχνές ερωτήσεις",
  faq: [
    {
      q: "Ποια λιμάνια γνωρίζει το RAHTIS;",
      a: "Και στις έντεκα χώρες. Για παράδειγμα, στη Φινλανδία Ελσίνκι Vuosaari, Hanko, Turku και HaminaKotka· στην Εσθονία Muuga και Paldiski· στη Λετονία Ρίγα και Ventspils· στη Λιθουανία Klaipėda· στη Σουηδία Kapellskär, Στοκχόλμη και Γκέτεμποργκ· στη Νορβηγία Όσλο· στη Δανία Κοπεγχάγη και Esbjerg· στην Πολωνία Gdynia και Świnoujście· στη Γερμανία Travemünde, Rostock, Κίελο και οι τερματικοί σταθμοί εμπορευματοκιβωτίων του Αμβούργου· στο Βέλγιο Αμβέρσα και Zeebrugge· και στις Κάτω Χώρες Ρότερνταμ (Maasvlakte, Europoort), Hoek van Holland, IJmuiden και Άμστερνταμ.",
    },
    {
      q: "Παίρνετε προμήθεια από τα δρομολόγια;",
      a: "Όχι. Ούτε από τα δρομολόγια του χρηματιστηρίου φορτίων ούτε από τα δρομολόγια των δικών σας πελατών. Η συμφωνία γίνεται απευθείας με τον αποστολέα, ο οποίος πληρώνει εσάς.",
    },
    {
      q: "Σε ποια γλώσσα δουλεύει ο οδηγός;",
      a: "Στη δική του: η εφαρμογή λειτουργεί σε 24 γλώσσες και τα μηνύματα του δρομολογίου μεταφράζονται αυτόματα στη γλώσσα του οδηγού.",
    },
    {
      q: "Λειτουργεί η εφαρμογή στο λιμάνι χωρίς σύνδεση;",
      a: "Ναι. Η άφιξη, οι στάσεις, οι φωτογραφίες και η υπογραφή αποθηκεύονται στο τηλέφωνο και αποστέλλονται όταν επανέλθει η σύνδεση. Η σάρωση της φορτωτικής μετατρέπεται σε PDF στο τηλέφωνο.",
    },
    {
      q: "Μπορεί ένας πελάτης να παραγγέλνει απευθείας στο φορτηγό μου;",
      a: "Ναι. Η εταιρεία σας έχει δική της διεύθυνση email για παραγγελίες: το email παραγγελίας ενός πελάτη (κείμενο, PDF ή φωτογραφία) γίνεται πρόχειρο για το φορτηγό που αναφέρεται στην παραγγελία. Ένα μεταγενέστερο email με τον ίδιο αριθμό παραγγελίας εμφανίζεται ως αλλαγή που αποδέχεστε ή απορρίπτετε.",
    },
    {
      q: "Πόσο κοστίζει;",
      a: "Το πρώτο φορτηγό είναι δωρεάν. Κάθε επιπλέον φορτηγό σε χρήση κοστίζει {price} (χωρίς ΦΠΑ) τον μήνα. Από {from} φορτηγά και πάνω η τιμή δίνεται κατόπιν αιτήματος. Έκπτωση {discount}% αν πληρώσετε έναν χρόνο προκαταβολικά. Ο πρώτος μήνας είναι δωρεάν.",
    },
  ],
  finalTitle: "Κάντε την πρώτη σας αλλαγή",
  finalText:
    "Προσθέστε ένα φορτηγό και έναν οδηγό και δείτε τα δρομολόγια στα λιμάνια. Ο πρώτος μήνας είναι δωρεάν.",
  teaserEyebrow: "Αλλαγή ημιρυμουλκούμενων",
  teaserTitle: "Αλλαγή ημιρυμουλκούμενων στα λιμάνια",
  teaserText:
    "Λιμενικά δρομολόγια αλλαγής από το χρηματιστήριο φορτίων, οι δικοί σας πελάτες, εφαρμογή οδηγού σε 24 γλώσσες με σαρωτή CMR, συνδυασμοί οχημάτων και χρόνος εργασίας. Καμία προμήθεια στα δρομολόγια.",
  teaserCta: "Μάθετε περισσότερα",
  footerLink: "Αλλαγή ημιρυμουλκούμενων στα λιμάνια",
  serviceType: "Πλατφόρμα για μεταφορείς με αλλαγές ημιρυμουλκούμενων",
  features_ld: [
    "Δρομολόγια από το χρηματιστήριο φορτίων στα λιμάνια και κοντά στα φορτηγά σας",
    "Δρομολόγια των δικών σας πελατών και σύνδεσμος εντοπισμού για τον πελάτη",
    "Πρόχειρη παραγγελία από email για το φορτηγό που ορίζεται από την πινακίδα του",
    "Εφαρμογή οδηγού σε 24 γλώσσες: στάσεις, φωτογραφίες, υπογραφή, σαρωτής CMR, λειτουργεί χωρίς σύνδεση",
    "Ημιρυμουλκούμενα, συνδυασμοί οχημάτων και μέγιστα βάρη ανά χώρα",
    "Ενσωματώσεις GPS και καυσίμων",
    "Χρόνος εργασίας, αμοιβή οδηγού και κέρδος ανά φορτηγό",
  ],
};

const bg: LandingCopy = {
  metaTitle: "Смяна на полуремаркета в пристанища: курсове, шофьори, автопарк",
  metaDescription:
    "За превозвачи със смяна на полуремаркета: пристанищни курсове от борсата за товари, собствени клиенти, приложение за шофьора на 24 езика, CMR и композиции. Първият камион е безплатен.",
  eyebrow: "Смяна на полуремаркета в пристанища",
  title: "Полуремаркета от пристанището до клиента, без бумащина",
  lede: "Поемайте курсове за смяна от борсата за товари в пристанища като Вуосаари, Муга, Капелшер, Травемюнде и Гдиня, изпълнявайте курсовете на собствените си клиенти и дръжте камиони, шофьори и документи на едно място. Без процент от който и да е курс.",
  ctaApply: "Присъединете се към RAHTIS",
  ctaSignIn: "Вход",
  dayTitle: "Как протича една смяна",
  day: [
    {
      title: "Нов курс",
      text: "От борсата за товари близо до вашите камиони, от собствен клиент или от имейл с поръчка. Поръчка по имейл става чернова за камиона, чийто регистрационен номер е посочен в нея.",
    },
    {
      title: "Към шофьора",
      text: "Спирките по ред в приложението за шофьора, с регистрационния номер на полуремаркето. Съобщенията по курса се превеждат на езика на шофьора.",
    },
    {
      title: "Вземане от пристанището",
      text: "Шофьорът отбелязва пристигането, снима полуремаркето и сканира товарителницата. Приложението работи и без връзка в района на пристанището.",
    },
    {
      title: "Доставка",
      text: "Пристигане, разтоварване, подпис и при нужда снимки на щети. Вашият собствен клиент следи курса чрез линк за проследяване.",
    },
    {
      title: "Приключен курс",
      text: "Работно време и прогнозно възнаграждение за шофьора, приходи и разходи в рентабилността на камиона. Седмичен отчет за курсове, приходи и документи.",
    },
  ],
  featuresTitle: "Какво получавате",
  features: [
    {
      title: "Курсове в пристанищата",
      text: "Борсата за товари показва отворените курсове там, където са вашите камиони, според празните километри. Пристанища в цялата зона на работа, например Вуосаари и Турку, Муга и Палдиски, Рига, Клайпеда, Капелшер и Гьотеборг, Осло, Копенхаген, Гдиня, Травемюнде и Росток.",
    },
    {
      title: "Вашите собствени клиенти",
      text: "Добавете курс на клиент към своя камион или оставете клиента да поръчва директно към него. Имейл с поръчка става чернова за камиона, посочен в поръчката. Цялата цена е ваша.",
    },
    {
      title: "Приложение за шофьора на 24 езика",
      text: "Фински, английски, шведски, норвежки, датски, естонски, латвийски, литовски, полски, руски, румънски, немски, нидерландски, френски, чешки, испански, италиански, португалски, гръцки, български, хърватски, словенски, словашки и унгарски. Спирки, пристигане, снимки, подпис и скенер за CMR – и без връзка.",
    },
    {
      title: "Полуремаркета и композиции",
      text: "Влекачи, полуремаркета и шасита за контейнери. Максималната маса на композицията по държави и полезният товар се изчисляват от собствените ви превозни средства, а всеки курс се проверява спрямо композицията.",
    },
    {
      title: "GPS и гориво",
      text: "Местоположение от собствената ви система за проследяване, интеграции в пилотна употреба: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara или Webfleet; ABAX предстои. Гориво от отчета на горивната карта, записите на шофьора и GPS.",
    },
    {
      title: "Работно време, възнаграждение и печалба",
      text: "Смени и почивки от приложението; прогноза за възнаграждението на километър, на час, по таблиците на финландския колективен трудов договор или като договорено нетно възнаграждение. Печалба на камион: приходи минус гориво, възнаграждения и постоянни разходи.",
    },
  ],
  priceTitle: "Цена",
  priceText:
    "Първият камион е безплатен, всеки следващ използван камион – {price} (без ДДС) на месец. Без процент от курсовете от борсата и от курсовете на собствените ви клиенти. Първият месец е безплатен.",
  faqTitle: "Често задавани въпроси",
  faq: [
    {
      q: "Кои пристанища познава RAHTIS?",
      a: "Във всичките единадесет държави. Например във Финландия Хелзинки Вуосаари, Ханко, Турку и ХаминаКотка; в Естония Муга и Палдиски; в Латвия Рига и Вентспилс; в Литва Клайпеда; в Швеция Капелшер, Стокхолм и Гьотеборг; в Норвегия Осло; в Дания Копенхаген и Есбиерг; в Полша Гдиня и Швиноуйшче; в Германия Травемюнде, Росток, Кил и контейнерните терминали в Хамбург; в Белгия Антверпен и Зеебрюге; и в Нидерландия Ротердам (Маасвлакте, Европорт), Хук ван Холанд, Еймойден и Амстердам.",
    },
    {
      q: "Взимате ли процент от курсовете?",
      a: "Не. Нито от курсовете от борсата за товари, нито от курсовете на собствените ви клиенти. Договорът се сключва директно с товародателя, който плаща на вас.",
    },
    {
      q: "На какъв език работи шофьорът?",
      a: "На своя: приложението работи на 24 езика, а съобщенията по курса се превеждат автоматично на езика на шофьора.",
    },
    {
      q: "Работи ли приложението в пристанището без връзка?",
      a: "Да. Пристигането, спирките, снимките и подписът се запазват в телефона и се изпращат, когато връзката се възстанови. Сканираната товарителница се превръща в PDF още в телефона.",
    },
    {
      q: "Може ли клиент да поръчва директно към моя камион?",
      a: "Да. Фирмата ви има собствен имейл адрес за поръчки: имейлът с поръчка от клиент (текст, PDF или снимка) става чернова за камиона, посочен в поръчката. По-късен имейл със същия номер на поръчката се показва като промяна, която приемате или отхвърляте.",
    },
    {
      q: "Колко струва?",
      a: "Първият камион е безплатен. Всеки следващ използван камион струва {price} (без ДДС) на месец. От {from} камиона нагоре цената е по запитване. {discount}% отстъпка при плащане за година напред. Първият месец е безплатен.",
    },
  ],
  finalTitle: "Направете първата си смяна",
  finalText:
    "Добавете камион и шофьор и вижте курсовете в пристанищата. Първият месец е безплатен.",
  teaserEyebrow: "Смяна на полуремаркета",
  teaserTitle: "Смяна на полуремаркета в пристанища",
  teaserText:
    "Пристанищни курсове за смяна от борсата за товари, собствени клиенти, приложение за шофьора на 24 езика със скенер за CMR, композиции и работно време. Без процент от курсовете.",
  teaserCta: "Научете повече",
  footerLink: "Смяна на полуремаркета в пристанища",
  serviceType: "Платформа за превозвачи със смяна на полуремаркета",
  features_ld: [
    "Курсове от борсата за товари в пристанищата и близо до вашите камиони",
    "Курсове на собствени клиенти и линк за проследяване за клиента",
    "Чернова на поръчка от имейл за камиона, посочен с регистрационния му номер",
    "Приложение за шофьора на 24 езика: спирки, снимки, подпис, скенер за CMR, работи без връзка",
    "Полуремаркета, композиции и максимални маси по държави",
    "Интеграции за GPS и гориво",
    "Работно време, възнаграждение на шофьора и печалба на камион",
  ],
};

const hr: LandingCopy = {
  metaTitle: "Zamjena poluprikolica u lukama: vožnje, vozači, vozni park",
  metaDescription:
    "Za prijevoznike koji mijenjaju poluprikolice: lučke vožnje s burze tereta, vlastiti klijenti, aplikacija za vozače na 24 jezika, CMR i skupovi vozila. Prvi kamion besplatno.",
  eyebrow: "Zamjena poluprikolica u lukama",
  title: "Poluprikolice iz luke do klijenta, bez papirologije",
  lede: "Preuzimajte vožnje zamjene s burze tereta u lukama kao što su Vuosaari, Muuga, Kapellskär, Travemünde i Gdynia, vozite za vlastite klijente i držite kamione, vozače i dokumente na jednom mjestu. Bez postotka na bilo koju vožnju.",
  ctaApply: "Pridružite se RAHTIS-u",
  ctaSignIn: "Prijava",
  dayTitle: "Kako teče zamjena",
  day: [
    {
      title: "Nova vožnja",
      text: "S burze tereta u blizini vaših kamiona, od vlastitog klijenta ili iz e-maila s narudžbom. Narudžba e-mailom postaje nacrt za kamion čija je registarska oznaka u njoj navedena.",
    },
    {
      title: "Vozaču",
      text: "Stajališta redom u aplikaciji za vozače, s registarskom oznakom poluprikolice. Poruke o vožnji prevode se na jezik vozača.",
    },
    {
      title: "Preuzimanje u luci",
      text: "Vozač označi dolazak, fotografira poluprikolicu i skenira tovarni list. Aplikacija radi i bez veze na području luke.",
    },
    {
      title: "Isporuka",
      text: "Dolazak, istovar, potpis i po potrebi fotografije oštećenja. Vaš vlastiti klijent prati vožnju putem poveznice za praćenje.",
    },
    {
      title: "Zatvorena vožnja",
      text: "Radno vrijeme i procijenjena plaća za vozača, prihodi i troškovi u profitabilnost kamiona. Tjedni izvještaj o vožnjama, zaradi i dokumentima.",
    },
  ],
  featuresTitle: "Što dobivate",
  features: [
    {
      title: "Vožnje u lukama",
      text: "Burza tereta prikazuje otvorene vožnje ondje gdje su vaši kamioni, prema praznim kilometrima. Luke na cijelom području poslovanja, na primjer Vuosaari i Turku, Muuga i Paldiski, Riga, Klaipėda, Kapellskär i Göteborg, Oslo, Kopenhagen, Gdynia, Travemünde i Rostock.",
    },
    {
      title: "Vaši vlastiti klijenti",
      text: "Dodijelite vožnju klijenta svom kamionu ili neka klijent naručuje izravno na njega. E-mail s narudžbom postaje nacrt za kamion naveden u narudžbi. Cijela cijena je vaša.",
    },
    {
      title: "Aplikacija za vozače na 24 jezika",
      text: "Finski, engleski, švedski, norveški, danski, estonski, latvijski, litavski, poljski, ruski, rumunjski, njemački, nizozemski, francuski, češki, španjolski, talijanski, portugalski, grčki, bugarski, hrvatski, slovenski, slovački i mađarski. Stajališta, dolazak, fotografije, potpis i skener CMR-a – i bez veze.",
    },
    {
      title: "Poluprikolice i skupovi vozila",
      text: "Tegljači, poluprikolice i kontejnerske šasije. Najveća masa skupa vozila po zemlji i nosivost izračunavaju se iz vaših vlastitih vozila, a svaka se vožnja provjerava prema skupu vozila.",
    },
    {
      title: "GPS i gorivo",
      text: "Položaj iz vašeg vlastitog sustava praćenja, integracije u pilot-upotrebi: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara ili Webfleet; ABAX uskoro. Gorivo iz izvještaja kartice za gorivo, unosa vozača i GPS-a.",
    },
    {
      title: "Radno vrijeme, plaća i dobit",
      text: "Smjene i stanke iz aplikacije; procjena plaće po kilometru, po satu, prema tablicama finskog kolektivnog ugovora ili kao dogovorena neto plaća. Dobit po kamionu: prihodi umanjeni za gorivo, plaće i fiksne troškove.",
    },
  ],
  priceTitle: "Cijena",
  priceText:
    "Prvi kamion besplatno, svaki daljnji kamion u upotrebi {price} (bez PDV-a) mjesečno. Bez postotka na vožnje s burze tereta i na vožnje vlastitih klijenata. Prvi mjesec besplatno.",
  faqTitle: "Česta pitanja",
  faq: [
    {
      q: "Koje luke RAHTIS poznaje?",
      a: "U svih jedanaest zemalja. Na primjer u Finskoj Helsinki Vuosaari, Hanko, Turku i HaminaKotka; u Estoniji Muuga i Paldiski; u Latviji Riga i Ventspils; u Litvi Klaipėda; u Švedskoj Kapellskär, Stockholm i Göteborg; u Norveškoj Oslo; u Danskoj Kopenhagen i Esbjerg; u Poljskoj Gdynia i Świnoujście; u Njemačkoj Travemünde, Rostock, Kiel i kontejnerski terminali u Hamburgu; u Belgiji Antwerpen i Zeebrugge; te u Nizozemskoj Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden i Amsterdam.",
    },
    {
      q: "Uzimate li postotak od vožnji?",
      a: "Ne. Ni od vožnji s burze tereta ni od vožnji vlastitih klijenata. Ugovor se sklapa izravno s naručiteljem prijevoza, koji plaća vama.",
    },
    {
      q: "Na kojem jeziku vozač radi?",
      a: "Na svojem: aplikacija radi na 24 jezika, a poruke o vožnji automatski se prevode na jezik vozača.",
    },
    {
      q: "Radi li aplikacija u luci bez veze?",
      a: "Da. Dolazak, stajališta, fotografije i potpis spremaju se na telefon i šalju kada se veza vrati. Skenirani tovarni list pretvara se u PDF na samom telefonu.",
    },
    {
      q: "Može li klijent naručivati izravno na moj kamion?",
      a: "Da. Vaša tvrtka ima vlastitu e-mail adresu za narudžbe: klijentov e-mail s narudžbom (tekst, PDF ili fotografija) postaje nacrt za kamion naveden u narudžbi. Kasniji e-mail s istim brojem narudžbe prikazuje se kao izmjena koju prihvaćate ili odbijate.",
    },
    {
      q: "Koliko košta?",
      a: "Prvi kamion je besplatan. Svaki daljnji kamion u upotrebi stoji {price} (bez PDV-a) mjesečno. Od {from} kamiona cijena je na upit. Popust od {discount} % uz plaćanje godinu dana unaprijed. Prvi mjesec je besplatan.",
    },
  ],
  finalTitle: "Odradite svoju prvu zamjenu",
  finalText:
    "Dodajte kamion i vozača i pogledajte vožnje u lukama. Prvi mjesec je besplatan.",
  teaserEyebrow: "Zamjena poluprikolica",
  teaserTitle: "Zamjena poluprikolica u lukama",
  teaserText:
    "Lučke vožnje zamjene s burze tereta, vlastiti klijenti, aplikacija za vozače na 24 jezika sa skenerom CMR-a, skupovi vozila i radno vrijeme. Bez postotka na vožnje.",
  teaserCta: "Saznajte više",
  footerLink: "Zamjena poluprikolica u lukama",
  serviceType: "Platforma za prijevoznike koji mijenjaju poluprikolice",
  features_ld: [
    "Vožnje s burze tereta u lukama i u blizini vaših kamiona",
    "Vožnje vlastitih klijenata i poveznica za praćenje za klijenta",
    "Nacrt narudžbe iz e-maila za kamion određen registarskom oznakom",
    "Aplikacija za vozače na 24 jezika: stajališta, fotografije, potpis, skener CMR-a, radi bez veze",
    "Poluprikolice, skupovi vozila i najveće mase po zemlji",
    "Integracije GPS-a i goriva",
    "Radno vrijeme, plaća vozača i dobit po kamionu",
  ],
};

const sl: LandingCopy = {
  metaTitle: "Menjava polpriklopnikov v pristaniščih: prevozi, vozniki, vozni park",
  metaDescription:
    "Za prevoznike, ki menjajo polpriklopnike: pristaniški prevozi z borze tovorov, lastne stranke, aplikacija za voznike v 24 jezikih, CMR in skupine vozil. Prvo vozilo brezplačno.",
  eyebrow: "Menjava polpriklopnikov v pristaniščih",
  title: "Polpriklopniki iz pristanišča do stranke, brez papirologije",
  lede: "Prevzemajte prevoze za menjavo z borze tovorov v pristaniščih, kot so Vuosaari, Muuga, Kapellskär, Travemünde in Gdynia, opravljajte prevoze za lastne stranke ter imejte tovornjake, voznike in dokumente na enem mestu. Brez provizije na kateri koli prevoz.",
  ctaApply: "Pridružite se RAHTIS",
  ctaSignIn: "Prijava",
  dayTitle: "Kako poteka menjava",
  day: [
    {
      title: "Nov prevoz",
      text: "Z borze tovorov blizu vaših tovornjakov, od lastne stranke ali iz e-pošte z naročilom. Naročilo po e-pošti postane osnutek za tovornjak, katerega registrska številka je navedena v njem.",
    },
    {
      title: "Vozniku",
      text: "Postanki po vrsti v aplikaciji za voznike, z registrsko številko polpriklopnika. Sporočila o prevozu se prevedejo v jezik voznika.",
    },
    {
      title: "Prevzem v pristanišču",
      text: "Voznik označi prihod, fotografira polpriklopnik in optično prebere tovorni list. Aplikacija deluje tudi brez povezave na območju pristanišča.",
    },
    {
      title: "Dostava",
      text: "Prihod, razkladanje, podpis in po potrebi fotografije poškodb. Vaša lastna stranka spremlja prevoz prek povezave za sledenje.",
    },
    {
      title: "Zaključen prevoz",
      text: "Delovni čas in ocenjena plača za voznika, prihodki in stroški v donosnost tovornjaka. Tedensko poročilo o prevozih, zaslužku in dokumentih.",
    },
  ],
  featuresTitle: "Kaj dobite",
  features: [
    {
      title: "Prevozi v pristaniščih",
      text: "Borza tovorov prikazuje odprte prevoze tam, kjer so vaši tovornjaki, glede na prazne kilometre. Pristanišča na celotnem območju delovanja, na primer Vuosaari in Turku, Muuga in Paldiski, Riga, Klaipėda, Kapellskär in Göteborg, Oslo, København, Gdynia, Travemünde in Rostock.",
    },
    {
      title: "Vaše lastne stranke",
      text: "Dodelite prevoz stranke svojemu tovornjaku ali pustite stranki, da naroča neposredno nanj. E-pošta z naročilom postane osnutek za tovornjak, naveden v naročilu. Celotna cena je vaša.",
    },
    {
      title: "Aplikacija za voznike v 24 jezikih",
      text: "Finščina, angleščina, švedščina, norveščina, danščina, estonščina, latvijščina, litovščina, poljščina, ruščina, romunščina, nemščina, nizozemščina, francoščina, češčina, španščina, italijanščina, portugalščina, grščina, bolgarščina, hrvaščina, slovenščina, slovaščina in madžarščina. Postanki, prihod, fotografije, podpis in optični bralnik CMR – tudi brez povezave.",
    },
    {
      title: "Polpriklopniki in skupine vozil",
      text: "Vlačilci, polpriklopniki in podvozja za zabojnike. Največja masa skupine vozil po državah in nosilnost se izračunata iz vaših lastnih vozil, vsak prevoz pa se preveri glede na skupino vozil.",
    },
    {
      title: "GPS in gorivo",
      text: "Položaj iz vašega lastnega sistema za sledenje, integracije v pilotni uporabi: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara ali Webfleet; ABAX kmalu. Gorivo iz poročila plačilne kartice za gorivo, vnosov voznika in GPS.",
    },
    {
      title: "Delovni čas, plača in dobiček",
      text: "Izmene in odmori iz aplikacije; ocena plače na kilometer, na uro, po tabelah finske kolektivne pogodbe ali kot dogovorjena neto plača. Dobiček na tovornjak: prihodki minus gorivo, plače in fiksni stroški.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Prvo vozilo brezplačno, vsako nadaljnje vozilo v uporabi {price} (brez DDV) na mesec. Brez provizije na prevoze z borze tovorov ali na prevoze lastnih strank. Prvi mesec brezplačno.",
  faqTitle: "Pogosta vprašanja",
  faq: [
    {
      q: "Katera pristanišča pozna RAHTIS?",
      a: "V vseh enajstih državah. Na primer na Finskem Helsinki Vuosaari, Hanko, Turku in HaminaKotka; v Estoniji Muuga in Paldiski; v Latviji Riga in Ventspils; v Litvi Klaipėda; na Švedskem Kapellskär, Stockholm in Göteborg; na Norveškem Oslo; na Danskem København in Esbjerg; na Poljskem Gdynia in Świnoujście; v Nemčiji Travemünde, Rostock, Kiel in kontejnerski terminali v Hamburgu; v Belgiji Antwerpen in Zeebrugge; ter na Nizozemskem Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden in Amsterdam.",
    },
    {
      q: "Ali zaračunavate provizijo od prevozov?",
      a: "Ne. Niti od prevozov z borze tovorov niti od prevozov lastnih strank. Pogodbo sklenete neposredno z naročnikom prevoza, ki plača vam.",
    },
    {
      q: "V katerem jeziku dela voznik?",
      a: "V svojem: aplikacija deluje v 24 jezikih, sporočila o prevozu pa se samodejno prevedejo v jezik voznika.",
    },
    {
      q: "Ali aplikacija v pristanišču deluje brez povezave?",
      a: "Da. Prihod, postanki, fotografije in podpis se shranijo v telefon in pošljejo, ko se povezava vzpostavi. Optično prebrani tovorni list se v PDF pretvori kar v telefonu.",
    },
    {
      q: "Ali lahko stranka naroča neposredno na moj tovornjak?",
      a: "Da. Vaše podjetje ima lasten e-poštni naslov za naročila: strankino e-sporočilo z naročilom (besedilo, PDF ali fotografija) postane osnutek za tovornjak, naveden v naročilu. Poznejše e-sporočilo z isto številko naročila se prikaže kot sprememba, ki jo sprejmete ali zavrnete.",
    },
    {
      q: "Koliko stane?",
      a: "Prvo vozilo je brezplačno. Vsako nadaljnje vozilo v uporabi stane {price} (brez DDV) na mesec. Od {from} vozil naprej je cena po dogovoru. {discount} % popusta ob plačilu za leto vnaprej. Prvi mesec je brezplačen.",
    },
  ],
  finalTitle: "Opravite svojo prvo menjavo",
  finalText:
    "Dodajte tovornjak in voznika ter si oglejte prevoze v pristaniščih. Prvi mesec je brezplačen.",
  teaserEyebrow: "Menjava polpriklopnikov",
  teaserTitle: "Menjava polpriklopnikov v pristaniščih",
  teaserText:
    "Pristaniški prevozi za menjavo z borze tovorov, lastne stranke, aplikacija za voznike v 24 jezikih z optičnim bralnikom CMR, skupine vozil in delovni čas. Brez provizije na prevoze.",
  teaserCta: "Več o tem",
  footerLink: "Menjava polpriklopnikov v pristaniščih",
  serviceType: "Platforma za prevoznike, ki menjajo polpriklopnike",
  features_ld: [
    "Prevozi z borze tovorov v pristaniščih in blizu vaših tovornjakov",
    "Prevozi lastnih strank in povezava za sledenje za stranko",
    "Osnutek naročila iz e-pošte za tovornjak, določen z registrsko številko",
    "Aplikacija za voznike v 24 jezikih: postanki, fotografije, podpis, optični bralnik CMR, deluje brez povezave",
    "Polpriklopniki, skupine vozil in največje mase po državah",
    "Integracije GPS in goriva",
    "Delovni čas, plača voznika in dobiček na tovornjak",
  ],
};

const sk: LandingCopy = {
  metaTitle: "Výmeny návesov v prístavoch: jazdy, vodiči, vozový park",
  metaDescription:
    "Pre dopravcov s výmenami návesov: prístavné jazdy z burzy nákladov, vlastní zákazníci, aplikácia pre vodičov v 24 jazykoch, CMR a jazdné súpravy. Prvé vozidlo zadarmo.",
  eyebrow: "Výmeny návesov v prístavoch",
  title: "Návesy z prístavu k zákazníkovi, bez papierovania",
  lede: "Berte výmeny návesov z burzy nákladov v prístavoch ako Vuosaari, Muuga, Kapellskär, Travemünde alebo Gdyňa, jazdite pre svojich vlastných zákazníkov a majte kamióny, vodičov aj doklady na jednom mieste. Žiadne percentá z žiadnej jazdy.",
  ctaApply: "Pridajte sa k RAHTIS",
  ctaSignIn: "Prihlásiť sa",
  dayTitle: "Ako prebieha výmena",
  day: [
    {
      title: "Prijatie jazdy",
      text: "Z burzy nákladov blízko vašich kamiónov, od vlastného zákazníka alebo z e-mailu s objednávkou. Z objednávky e-mailom vznikne koncept pre kamión, ktorého evidenčné číslo je v nej uvedené.",
    },
    {
      title: "Odovzdanie vodičovi",
      text: "Zastávky v poradí v aplikácii pre vodičov, vrátane evidenčného čísla návesu. Správy k jazde sa prekladajú do jazyka vodiča.",
    },
    {
      title: "Vyzdvihnutie v prístave",
      text: "Vodič označí príchod, odfotí náves a naskenuje nákladný list. Aplikácia funguje aj bez pripojenia v areáli prístavu.",
    },
    {
      title: "Doručenie",
      text: "Príchod, vykládka, podpis a v prípade potreby fotky poškodenia. Váš vlastný zákazník sleduje jazdu cez odkaz na sledovanie.",
    },
    {
      title: "Uzavretie jazdy",
      text: "Pracovný čas a odhad mzdy pre vodiča, tržby a náklady do ziskovosti kamióna. Týždenný report jázd, zárobkov a dokladov.",
    },
  ],
  featuresTitle: "Čo získate",
  features: [
    {
      title: "Jazdy v prístavoch",
      text: "Burza nákladov ukazuje voľné jazdy tam, kde sú vaše kamióny, zoradené podľa prázdnych kilometrov. Prístavy v celej oblasti pôsobnosti, napríklad Vuosaari a Turku, Muuga a Paldiski, Riga, Klaipėda, Kapellskär a Göteborg, Oslo, Kodaň, Gdyňa, Travemünde a Rostock.",
    },
    {
      title: "Vaši vlastní zákazníci",
      text: "Pridajte jazdu zákazníka svojmu kamiónu, alebo nechajte zákazníka objednávať priamo u neho. E-mail s objednávkou sa zmení na koncept pre kamión uvedený v objednávke. Celá cena je vaša.",
    },
    {
      title: "Aplikácia pre vodičov v 24 jazykoch",
      text: "Fínčina, angličtina, švédčina, nórčina, dánčina, estónčina, lotyština, litovčina, poľština, ruština, rumunčina, nemčina, holandčina, francúzština, čeština, španielčina, taliančina, portugalčina, gréčtina, bulharčina, chorvátčina, slovinčina, slovenčina a maďarčina. Zastávky, príchod, fotky, podpis a skener CMR – aj offline.",
    },
    {
      title: "Návesy a jazdné súpravy",
      text: "Ťahače, návesy a kontajnerové podvozky. Maximálna hmotnosť súpravy podľa krajiny a užitočné zaťaženie sa počítajú z vašich vlastných vozidiel a každá jazda sa so súpravou porovná.",
    },
    {
      title: "GPS a palivo",
      text: "Poloha z vášho vlastného sledovacieho systému, integrácie v pilotnej prevádzke: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara alebo Webfleet; ABAX pripravujeme. Palivo z výpisu palivovej karty, záznamov vodiča a GPS.",
    },
    {
      title: "Pracovný čas, mzda a zisk",
      text: "Zmeny a prestávky z aplikácie; odhad mzdy za kilometer, za hodinu, podľa tabuliek fínskej kolektívnej zmluvy alebo ako dohodnutá čistá mzda. Zisk na kamión: tržby mínus palivo, mzdy a fixné náklady.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Prvé vozidlo zadarmo, každé ďalšie používané vozidlo {price} (bez DPH) mesačne. Žiadne percentá z jázd z burzy ani z jázd pre vlastných zákazníkov. Prvý mesiac zadarmo.",
  faqTitle: "Časté otázky",
  faq: [
    {
      q: "Ktoré prístavy RAHTIS pozná?",
      a: "Vo všetkých jedenástich krajinách. Napríklad vo Fínsku Helsinki Vuosaari, Hanko, Turku a HaminaKotka; v Estónsku Muuga a Paldiski; v Lotyšsku Riga a Ventspils; v Litve Klaipėda; vo Švédsku Kapellskär, Štokholm a Göteborg; v Nórsku Oslo; v Dánsku Kodaň a Esbjerg; v Poľsku Gdyňa a Svinoústie; v Nemecku Travemünde, Rostock, Kiel a kontajnerové terminály v Hamburgu; v Belgicku Antverpy a Zeebrugge; a v Holandsku Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden a Amsterdam.",
    },
    {
      q: "Beriete percentá z jázd?",
      a: "Nie. Ani z jázd z burzy nákladov, ani z jázd pre vlastných zákazníkov. Zmluvu uzatvárate priamo s objednávateľom, ktorý platí vám.",
    },
    {
      q: "V akom jazyku vodič pracuje?",
      a: "Vo svojom vlastnom: aplikácia funguje v 24 jazykoch a správy k jazde sa do jazyka vodiča prekladajú automaticky.",
    },
    {
      q: "Funguje aplikácia v prístave aj bez pripojenia?",
      a: "Áno. Príchod, zastávky, fotky a podpis sa uložia v telefóne a odošlú sa, keď sa pripojenie obnoví. Sken nákladného listu sa prevedie do PDF priamo v telefóne.",
    },
    {
      q: "Môže zákazník objednávať priamo u môjho kamióna?",
      a: "Áno. Vaša firma má vlastnú e-mailovú adresu na objednávky: e-mail zákazníka s objednávkou (text, PDF alebo fotka) sa zmení na koncept pre kamión uvedený v objednávke. Neskorší e-mail s rovnakým číslom objednávky sa zobrazí ako zmena, ktorú prijmete alebo odmietnete.",
    },
    {
      q: "Koľko to stojí?",
      a: "Prvé vozidlo je zadarmo. Každé ďalšie používané vozidlo stojí {price} (bez DPH) mesačne. Od {from} vozidiel je cena na dopyt. Zľava {discount} % pri platbe na rok vopred. Prvý mesiac je zadarmo.",
    },
  ],
  finalTitle: "Urobte svoju prvú výmenu",
  finalText:
    "Pridajte kamión a vodiča a pozrite si jazdy v prístavoch. Prvý mesiac je zadarmo.",
  teaserEyebrow: "Výmeny návesov",
  teaserTitle: "Výmeny návesov v prístavoch",
  teaserText:
    "Prístavné výmeny z burzy nákladov, vlastní zákazníci, aplikácia pre vodičov v 24 jazykoch so skenerom CMR, jazdné súpravy a pracovný čas. Žiadne percentá z jázd.",
  teaserCta: "Viac informácií",
  footerLink: "Výmeny návesov v prístavoch",
  serviceType: "Platforma pre dopravcov s výmenami návesov",
  features_ld: [
    "Jazdy z burzy nákladov v prístavoch a blízko vašich kamiónov",
    "Jazdy vlastných zákazníkov a odkaz na sledovanie pre zákazníka",
    "Koncept objednávky z e-mailu pre kamión určený evidenčným číslom",
    "Aplikácia pre vodičov v 24 jazykoch: zastávky, fotky, podpis, skener CMR, funguje offline",
    "Návesy, jazdné súpravy a maximálne hmotnosti podľa krajiny",
    "Integrácie GPS a paliva",
    "Pracovný čas, mzda vodiča a zisk na kamión",
  ],
};

const hu: LandingCopy = {
  metaTitle: "Félpótkocsi-csere kikötőkben: fuvarok, sofőrök, flotta",
  metaDescription:
    "Félpótkocsi-cserével foglalkozó fuvarozóknak: kikötői fuvarok a fuvarbörzéről, saját ügyfelek, sofőralkalmazás 24 nyelven, CMR és járműszerelvények. Az első kamion ingyenes.",
  eyebrow: "Félpótkocsi-csere kikötőkben",
  title: "Félpótkocsik a kikötőből az ügyfélhez, papírmunka nélkül",
  lede: "Vállaljon cserefuvarokat a fuvarbörzéről olyan kikötőkben, mint Vuosaari, Muuga, Kapellskär, Travemünde és Gdynia, teljesítse saját ügyfelei fuvarjait, és tartsa egy helyen a kamionokat, a sofőröket és a papírokat. Egyetlen fuvar után sincs jutalék.",
  ctaApply: "Csatlakozzon a RAHTIS-hoz",
  ctaSignIn: "Bejelentkezés",
  dayTitle: "Így zajlik egy csere",
  day: [
    {
      title: "Beérkező fuvar",
      text: "A fuvarbörzéről a kamionjai közeléből, saját ügyféltől vagy megrendelő e-mailből. Az e-mailben érkező megrendelésből piszkozat lesz arra a kamionra, amelynek rendszáma szerepel benne.",
    },
    {
      title: "A sofőrnek",
      text: "A megállók sorrendben a sofőralkalmazásban, a félpótkocsi rendszámával együtt. A fuvarhoz tartozó üzeneteket a rendszer a sofőr nyelvére fordítja.",
    },
    {
      title: "Felvétel a kikötőben",
      text: "A sofőr jelzi az érkezést, lefényképezi a félpótkocsit és beszkenneli a fuvarlevelet. Az alkalmazás a kikötő területén kapcsolat nélkül is működik.",
    },
    {
      title: "Kiszállítás",
      text: "Érkezés, lerakodás, aláírás és szükség esetén fotók a sérülésekről. Saját ügyfele követési linken követi a fuvart.",
    },
    {
      title: "Lezárt fuvar",
      text: "Munkaidő és becsült bér a sofőrnek, bevételek és költségek a kamion jövedelmezőségébe. Heti jelentés a fuvarokról, a bevételekről és a dokumentumokról.",
    },
  ],
  featuresTitle: "Amit kap",
  features: [
    {
      title: "Fuvarok a kikötőkben",
      text: "A fuvarbörze ott mutatja a nyitott fuvarokat, ahol a kamionjai vannak, az üres kilométerek szerint. Kikötők a teljes működési területen, például Vuosaari és Turku, Muuga és Paldiski, Riga, Klaipėda, Kapellskär és Göteborg, Oslo, Koppenhága, Gdynia, Travemünde és Rostock.",
    },
    {
      title: "Saját ügyfelei",
      text: "Rendelje egy ügyfél fuvarját saját kamionjához, vagy hagyja, hogy az ügyfél közvetlenül arra a kamionra rendeljen. A megrendelő e-mailből piszkozat lesz a megrendelésben megnevezett kamionra. A teljes ár az Öné.",
    },
    {
      title: "Sofőralkalmazás 24 nyelven",
      text: "Finn, angol, svéd, norvég, dán, észt, lett, litván, lengyel, orosz, román, német, holland, francia, cseh, spanyol, olasz, portugál, görög, bolgár, horvát, szlovén, szlovák és magyar. Megállók, érkezés, fotók, aláírás és CMR-szkenner – kapcsolat nélkül is.",
    },
    {
      title: "Félpótkocsik és járműszerelvények",
      text: "Nyerges vontatók, félpótkocsik és konténerszállító alvázak. A szerelvény országonkénti legnagyobb össztömegét és a hasznos terhelést a saját járműveiből számítjuk, és minden fuvart ellenőrzünk a szerelvényhez képest.",
    },
    {
      title: "GPS és üzemanyag",
      text: "Pozíció a saját nyomkövető rendszeréből, integrációk kísérleti használatban: Wialon, Mapon, Navirec, Ruptela, Navixy, Samsara vagy Webfleet; az ABAX hamarosan érkezik. Üzemanyag a tankolókártya-kimutatásból, a sofőr bejegyzéseiből és a GPS-ből.",
    },
    {
      title: "Munkaidő, bér és nyereség",
      text: "Műszakok és szünetek az alkalmazásból; bérbecslés kilométer, óra, a finn kollektív szerződés táblázatai vagy megállapodott nettó bér alapján. Nyereség kamiononként: bevétel mínusz üzemanyag, bérek és állandó költségek.",
    },
  ],
  priceTitle: "Ár",
  priceText:
    "Az első kamion ingyenes, minden további használt kamion havi {price} (áfa nélkül). Nincs jutalék sem a fuvarbörze fuvarjai, sem saját ügyfelei fuvarjai után. Az első hónap ingyenes.",
  faqTitle: "Gyakori kérdések",
  faq: [
    {
      q: "Mely kikötőket ismeri a RAHTIS?",
      a: "Mind a tizenegy országban. Például Finnországban Helsinki Vuosaari, Hanko, Turku és HaminaKotka; Észtországban Muuga és Paldiski; Lettországban Riga és Ventspils; Litvániában Klaipėda; Svédországban Kapellskär, Stockholm és Göteborg; Norvégiában Oslo; Dániában Koppenhága és Esbjerg; Lengyelországban Gdynia és Świnoujście; Németországban Travemünde, Rostock, Kiel és a hamburgi konténerterminálok; Belgiumban Antwerpen és Zeebrugge; Hollandiában pedig Rotterdam (Maasvlakte, Europoort), Hoek van Holland, IJmuiden és Amszterdam.",
    },
    {
      q: "Vesznek jutalékot a fuvarok után?",
      a: "Nem. Sem a fuvarbörze fuvarjai, sem saját ügyfelei fuvarjai után. A megállapodás közvetlenül a megbízóval jön létre, aki Önnek fizet.",
    },
    {
      q: "Milyen nyelven dolgozik a sofőr?",
      a: "A saját nyelvén: az alkalmazás 24 nyelven működik, a fuvarhoz tartozó üzeneteket pedig a rendszer automatikusan a sofőr nyelvére fordítja.",
    },
    {
      q: "Működik az alkalmazás a kikötőben kapcsolat nélkül?",
      a: "Igen. Az érkezés, a megállók, a fotók és az aláírás a telefonon tárolódnak, és a kapcsolat helyreállásakor elküldődnek. A beszkennelt fuvarlevélből még a telefonon PDF készül.",
    },
    {
      q: "Rendelhet egy ügyfél közvetlenül a kamionomra?",
      a: "Igen. Cégének saját e-mail-címe van a megrendelésekhez: az ügyfél megrendelő e-mailjéből (szöveg, PDF vagy fotó) piszkozat lesz a megrendelésben megnevezett kamionra. Egy későbbi, azonos rendelésszámú e-mail módosításként jelenik meg, amelyet elfogad vagy elutasít.",
    },
    {
      q: "Mennyibe kerül?",
      a: "Az első kamion ingyenes. Minden további használt kamion havi {price} (áfa nélkül). {from} kamiontól az ár egyedi ajánlat szerint alakul. Egy év előre fizetése esetén {discount}% kedvezmény. Az első hónap ingyenes.",
    },
  ],
  finalTitle: "Vállalja első cseréjét",
  finalText:
    "Adjon hozzá egy kamiont és egy sofőrt, és nézze meg a kikötői fuvarokat. Az első hónap ingyenes.",
  teaserEyebrow: "Félpótkocsi-csere",
  teaserTitle: "Félpótkocsi-csere kikötőkben",
  teaserText:
    "Kikötői cserefuvarok a fuvarbörzéről, saját ügyfelek, sofőralkalmazás 24 nyelven CMR-szkennerrel, járműszerelvények és munkaidő. Nincs jutalék a fuvarok után.",
  teaserCta: "Tudjon meg többet",
  footerLink: "Félpótkocsi-csere kikötőkben",
  serviceType: "Platform félpótkocsi-cserével foglalkozó fuvarozóknak",
  features_ld: [
    "Fuvarbörze-fuvarok a kikötőkben és a kamionjai közelében",
    "Saját ügyfelek fuvarjai és követési link az ügyfélnek",
    "Megrendelés-piszkozat e-mailből a rendszám alapján megnevezett kamionra",
    "Sofőralkalmazás 24 nyelven: megállók, fotók, aláírás, CMR-szkenner, kapcsolat nélkül is működik",
    "Félpótkocsik, járműszerelvények és legnagyobb össztömegek országonként",
    "GPS- és üzemanyag-integrációk",
    "Munkaidő, sofőrbér és nyereség kamiononként",
  ],
};

export const TRAILER_SWAP: Record<Locale, LandingCopy> = {
  fi,
  en,
  sv,
  et,
  lv,
  lt,
  pl,
  de,
  nl,
  fr,
  ru,
  ro,
  cs,
  es,
  it,
  pt,
  el,
  bg,
  hr,
  sl,
  sk,
  hu,
};

/** Адрес страницы: финский слаг у финского, английский у остальных. */
export const trailerSwapPath = (locale: Locale) =>
  `/${locale}/${locale === "fi" ? "peravaunun-vaihto" : "trailer-swap"}`;

/** Фото баннера — оно же картинка превью (og:image). */
export const TRAILER_SWAP_PHOTO = {
  url: "/media/peravaunu-hero.webp",
  width: 1456,
  height: 816,
} as const;
