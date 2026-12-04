import type { Locale } from "@/lib/i18n/config";
import type { LandingCopy } from "./types";

/**
 * Витрина «RAHTIS huolitsijoille» — для экспедиторов (11.11.2026).
 *
 * Позиционирование (решение владельца 6.11.2026): для экспедитора RAHTIS —
 * поиск перевозчиков и публикация грузов. Договор каждой перевозки —
 * напрямую между экспедитором и перевозчиком, RAHTIS берёт 0 %,
 * экспедитору бесплатно.
 *
 * Только то, что кабинет заказчика делает сейчас (проверено по коду):
 *   - в предложениях нет цены перевозчика — цену ставит сам заказчик,
 *     поэтому «выбор по цене» здесь не обещаем;
 *   - «свои машины» (vakioautot) — только машины, которые уже возили
 *     этому заказчику и чей перевозчик разрешил прямые заказы;
 *   - ссылки отслеживания для получателя у заказов с биржи нет (она есть
 *     только у своих рейсов перевозчика) — здесь её нет;
 *   - проверка документов экспедитора (docsGate, 11.11.2026): кого PRH не
 *     нашёл автоматически, загружает выписку из реестра и страховку
 *     ответственности до первой публикации. Подаётся как проверка всех
 *     сторон, а не как барьер.
 */
const fi: LandingCopy = {
  metaTitle: "Huolitsijoille: kuljetusliike jokaiselle kuormalle",
  metaDescription:
    "Julkaise irtoperä-, kontti- tai pikakuljetus kerran, valitse tarkastetun kuljetusliikkeen tarjous ja seuraa keikkaa vaiheittain. Maksuton huolitsijalle.",
  eyebrow: "RAHTIS huolitsijoille",
  title: "Kuljetusliike jokaiselle kuormalle – maksutta",
  lede: "Julkaise perävaunun vaihto, konttikuljetus tai pikakuljetus kerran. Hyväksytyt kuljetusliikkeet tekevät tarjouksen, sinä valitset auton ja seuraat keikkaa vaihe vaiheelta. Sopimus tehdään suoraan kuljetusliikkeen kanssa, eikä RAHTIS ota välityspalkkiota.",
  ctaApply: "Hae mukaan",
  ctaSignIn: "Kirjaudu",
  dayTitle: "Näin keikka kulkee",
  day: [
    {
      title: "Tilaus sisään",
      text: "Kirjoita keikka tai ohjaa asiakkaan tilaussähköposti, PDF tai kuva RAHTIKSEEN. Siitä tulee tilausluonnos, jonka tarkistat ennen julkaisua.",
    },
    {
      title: "Julkaisu kerran",
      text: "Tarjouspöydälle kuljetusliikkeille, joilla on sopiva hyväksytty auto, suoraan vakioautollesi tai ensin 2–10 omalle autolle ja vasta sitten pöydälle.",
    },
    {
      title: "Valinta tarjouksista",
      text: "Kiinteällä hinnalla tarjouksen voi tehdä enintään kolme kuljetusliikettä, hintapyyntöön enintään kymmenen. Näet arviot, Tarkastettu-merkin, ajot, täsmällisyyden, kaluston ja kuljettajan kielet. Ei huutokauppaa: kuljetusliikkeet eivät näe toistensa hintoja.",
    },
    {
      title: "Seuranta vaihe vaiheelta",
      text: "Saapumiset, lastaus, purku ja viivehälytykset samassa näkymässä. Viestit kuljetusliikkeelle ja kuljettajalle käännetään – jokainen lukee omalla kielellään.",
    },
    {
      title: "Perillä",
      text: "Rahtikirja (CMR) sekä lastaus-, purku- ja vauriokuvat keikan tiedoissa. Viikkoraportti kaikista keikoista, ja raportit saa PDF-, Excel- ja CSV-muodossa.",
    },
  ],
  featuresTitle: "Mitä saat",
  features: [
    {
      title: "Irtoperät, kontit ja pikakuljetukset",
      text: "Perävaunujen vaihdot satamien, terminaalien ja asiakkaiden välillä. Konttikuljetukset 20, 30, 40 ja 45 jalkaa, konttinumero tarkistetaan. Pikakuljetukset pakettiautolla tai kuorma-autolla.",
    },
    {
      title: "Omat vakioautot",
      text: "Auton, joka on jo ajanut sinulle ja jonka kuljetusliike sallii suorat tilaukset, voi lisätä vakioautoihin. Lähetä keikka suoraan sille tai tarjoa ensin omille autoillesi.",
    },
    {
      title: "Tilaukset sähköpostista",
      text: "Yrityksellä on oma osoite, johon asiakkaan tilausviestin voi välittää. Tekstin, PDF:n tai kuvan voi myös liittää itse. Tilauksesta tulee luonnos – mitään ei julkaista ilman sinua.",
    },
    {
      title: "Jokainen omalla kielellään",
      text: "Keikan viestit sinun, kuljetusliikkeen ja kuljettajan välillä käännetään automaattisesti. Suomalainen huolitsija, virolainen kuljetusliike ja puolalainen kuski ymmärtävät toisiaan.",
    },
    {
      title: "Tarkastetut kuljetusliikkeet",
      text: "Jokainen kuljetusliike tarkastetaan ennen ensimmäistä keikkaa: yritysrekisteri, liikennelupa ja vakuutus, ja jokainen auto hyväksytään erikseen. Tarkastettu-merkki kertoo, että tilaajavastuuselvitykset ovat voimassa.",
    },
    {
      title: "Rajapinta ja webhookit",
      text: "Kytke oma TMS tai ERP: REST-rajapinta ja allekirjoitetut webhookit, kuvaus OpenAPI 3.1 -muodossa, avain hallintapaneelista. Maksuton – ei kuukausimaksua eikä kutsukohtaista hintaa.",
    },
  ],
  priceTitle: "Hinta",
  priceText:
    "Huolitsijalle RAHTIS on maksuton: ei kuukausimaksua, ei prosenttia keikoista eikä maksua rajapinnasta. Kuljetusliike laskuttaa sinua suoraan keikan hinnalla.",
  faqTitle: "Kysyttyä",
  faq: [
    {
      q: "Mitä RAHTIS maksaa huolitsijalle?",
      a: "Ei mitään. Ei kuukausimaksua, ei prosenttia keikoista, ja rajapinta on maksuton. Kuukausimaksun maksavat kuljetusliikkeet käytössä olevista autoistaan.",
    },
    {
      q: "Kenen kanssa sopimus tehdään?",
      a: "Suoraan keikan ottavan kuljetusliikkeen kanssa. Kuljetusliike laskuttaa sinua, eikä RAHTIS ota välityspalkkiota.",
    },
    {
      q: "Voinko käyttää omia kuljetusliikkeitäni?",
      a: "Voit. Sinulle ajaneet autot voi lisätä vakioautoiksi, jos niiden kuljetusliike sallii suorat tilaukset. Keikan voi lähettää suoraan yhdelle autolle tai ensin 2–10 auton ryhmälle ja sitten tarjouspöydälle.",
    },
    {
      q: "Miten toimijat tarkastetaan?",
      a: "Kaikki toimijat tarkastetaan. Kuljetusliikkeeltä yritysrekisteri, liikennelupa ja vakuutus, ja jokaisen auton hyväksyy ihminen. Huolitsija tarkistetaan kaupparekisteristä; jos yritystä ei löydy sieltä automaattisesti, rekisteriote ja huolitsijan vastuuvakuutus ladataan ennen ensimmäistä julkaisua. Näin kuljetusliike tietää, kenelle ajaa.",
    },
    {
      q: "Entä jos kukaan ei tarjoa tai auto peruu?",
      a: "Jos valittu kuljetusliike ei vahvista keikkaa 15 minuutissa tai peruu sen, voit valita seuraavan tarjouksen; jos muita tarjouksia ei ole, keikka palaa pöydälle ja menee seuraaville sopiville autoille. Jos tarjouksia ei tule, saat ilmoituksen ja voit nostaa hintaa tai lähettää keikan suoraan tutulle autolle.",
    },
    {
      q: "Saako RAHTIKSEN kytkettyä omaan järjestelmään?",
      a: "Saa. REST-rajapinnalla luot ja seuraat keikkoja, ja allekirjoitetut webhookit kertovat tilan muutoksista. Kuvaus on OpenAPI 3.1 -muodossa API-dokumentaatiossa, ja avain luodaan hallintapaneelissa.",
    },
  ],
  finalTitle: "Julkaise ensimmäinen keikka",
  finalText:
    "Rekisteröi yritys, julkaise keikka ja valitse tarjouksista. Huolitsijalle maksuton.",
  teaserEyebrow: "Huolitsijoille",
  teaserTitle: "Kuljetusliikkeet kuormillesi – maksutta",
  teaserText:
    "Julkaise irtoperät, kontit ja pikakuljetukset kerran, valitse tarkastettujen kuljetusliikkeiden tarjouksista ja seuraa keikkaa vaihe vaiheelta. Ei välityspalkkiota.",
  teaserCta: "Lue lisää",
  footerLink: "RAHTIS huolitsijoille",
  serviceType: "Rahtipörssi huolitsijoille",
  features_ld: [
    "Perävaunujen vaihdot, konttikuljetukset (20–45 ft) ja pikakuljetukset",
    "Julkaisu tarjouspöydälle, suoraan vakioautolle tai ensin omille autoille",
    "Kiinteä hinta ja enintään kolme tarjousta tai hintapyyntö ja enintään kymmenen tarjousta",
    "Tilausluonnos sähköpostista, PDF:stä tai kuvasta",
    "Seuranta vaihe vaiheelta, rahtikirja ja kuvat",
    "Automaattisesti käännetty viestintä kuljetusliikkeen ja kuljettajan kanssa",
    "Viikkoraportti",
    "Maksuton REST-rajapinta ja allekirjoitetut webhookit",
  ],
};

const en: LandingCopy = {
  metaTitle: "For freight forwarders: a carrier for every load",
  metaDescription:
    "Publish a trailer swap, container or express job once, choose a checked carrier from the offers and follow the job step by step. Free for forwarders.",
  eyebrow: "RAHTIS for freight forwarders",
  title: "A carrier for every load – free of charge",
  lede: "Publish a trailer swap, container or express job once. Approved carriers make offers, you choose the vehicle and follow the job step by step. The agreement is made directly with the carrier, and RAHTIS takes no commission.",
  ctaApply: "Join RAHTIS",
  ctaSignIn: "Sign in",
  dayTitle: "How a job works",
  day: [
    {
      title: "Order in",
      text: "Type the job, or forward the customer’s order e-mail, PDF or photo to RAHTIS. It becomes an order draft that you check before publishing.",
    },
    {
      title: "Publish once",
      text: "To the load board for carriers with a suitable approved vehicle, straight to one of your regular vehicles, or first to 2–10 of your own vehicles and only then to the board.",
    },
    {
      title: "Choose an offer",
      text: "At a fixed price up to three carriers can offer; on a quote request up to ten state their price. You see ratings, the Verified badge, trips, on-time rate, the vehicle and the driver’s languages. No auction: carriers do not see each other’s prices.",
    },
    {
      title: "Follow every step",
      text: "Arrivals, loading, unloading and delay alerts in one view. Messages to the carrier and the driver are translated – everyone reads in their own language.",
    },
    {
      title: "Delivered",
      text: "Consignment note (CMR) and loading, unloading and damage photos on the job. A weekly report of all jobs, with reports in PDF, Excel and CSV.",
    },
  ],
  featuresTitle: "What you get",
  features: [
    {
      title: "Trailer swaps, containers, express",
      text: "Semi-trailer swaps between ports, terminals and customers. Container haulage in 20, 30, 40 and 45 ft, with the container number checked. Express jobs by van or truck.",
    },
    {
      title: "Your regular vehicles",
      text: "A truck that has already driven for you, and whose carrier allows direct orders, can be added to your regular vehicles. Send a job straight to it, or offer it to your own vehicles first.",
    },
    {
      title: "Orders from e-mail",
      text: "Your company gets its own address to forward customers’ order e-mails to. You can also paste text or upload a PDF or a photo. The order becomes a draft – nothing is published without you.",
    },
    {
      title: "Everyone in their own language",
      text: "Messages on a job between you, the carrier and the driver are translated automatically. A Finnish forwarder, an Estonian carrier and a Polish driver understand each other.",
    },
    {
      title: "Checked carriers",
      text: "Every carrier is checked before its first job: company register, operating licence and insurance, and each vehicle is approved separately. The Verified badge shows that contractor’s liability reports are valid.",
    },
    {
      title: "API and webhooks",
      text: "Connect your TMS or ERP: REST API and signed webhooks, described in OpenAPI 3.1, key from your dashboard. Free – no monthly fee and no price per call.",
    },
  ],
  priceTitle: "Price",
  priceText:
    "For forwarders RAHTIS is free: no monthly fee, no percentage on jobs and no fee for the API. The carrier invoices you directly at the job price.",
  faqTitle: "FAQ",
  faq: [
    {
      q: "What does RAHTIS cost a forwarder?",
      a: "Nothing. No monthly fee, no percentage on jobs, and the API is free. Carriers pay a monthly fee per vehicle in use.",
    },
    {
      q: "Who is the agreement with?",
      a: "Directly with the carrier that takes the job. The carrier invoices you, and RAHTIS takes no commission.",
    },
    {
      q: "Can I use my own carriers?",
      a: "Yes. Trucks that have driven for you can be added to your regular vehicles if their carrier allows direct orders. Send a job straight to one truck, or first to a group of 2–10 trucks and then to the load board.",
    },
    {
      q: "How are companies checked?",
      a: "Every party is checked. Carriers: company register, operating licence and insurance, and a person approves each vehicle. Forwarders are looked up in the Finnish Trade Register; if the company is not found there automatically, a register extract and forwarder’s liability insurance are uploaded before the first job is published. This way the carrier knows who it is driving for.",
    },
    {
      q: "What if no one offers or a truck cancels?",
      a: "If the chosen carrier does not confirm within 15 minutes or cancels, you can choose the next offer; if there are no other offers, the job returns to the board and goes to the next suitable vehicles. If no offers come in, you get a notice and can raise the price or send the job straight to a truck you know.",
    },
    {
      q: "Can I connect RAHTIS to our own system?",
      a: "Yes. With the REST API you create and follow jobs, and signed webhooks report status changes. The API is described in OpenAPI 3.1 in the API documentation, and the key is created in your dashboard.",
    },
  ],
  finalTitle: "Publish your first job",
  finalText:
    "Register your company, publish a job and choose from the offers. Free for forwarders.",
  teaserEyebrow: "For forwarders",
  teaserTitle: "Carriers for your loads – free",
  teaserText:
    "Publish trailer swaps, containers and express jobs once, choose from offers by checked carriers and follow each job step by step. No commission.",
  teaserCta: "Read more",
  footerLink: "RAHTIS for freight forwarders",
  serviceType: "Freight exchange for freight forwarders",
  features_ld: [
    "Trailer swaps, container haulage (20–45 ft) and express transport",
    "Publish to the load board, straight to a regular vehicle or to your own vehicles first",
    "Fixed price with up to three offers, or a quote request with up to ten",
    "Order draft from e-mail, PDF or photo",
    "Step-by-step tracking, consignment note (CMR) and photos",
    "Automatically translated messages with the carrier and the driver",
    "Weekly report",
    "Free REST API and signed webhooks",
  ],
};

const sv: LandingCopy = {
  metaTitle: "För speditörer: ett åkeri för varje last",
  metaDescription:
    "Publicera trailerbyte, container eller express en gång, välj ett kontrollerat åkeris anbud och följ uppdraget steg för steg. Gratis för speditörer.",
  eyebrow: "RAHTIS för speditörer",
  title: "Ett åkeri för varje last – utan kostnad",
  lede: "Publicera ett trailerbyte, en containertransport eller en expresstransport en gång. Godkända åkerier lämnar anbud, du väljer bil och följer uppdraget steg för steg. Avtalet sluts direkt med åkeriet, och RAHTIS tar ingen förmedlingsavgift.",
  ctaApply: "Ansök nu",
  ctaSignIn: "Logga in",
  dayTitle: "Så går ett uppdrag till",
  day: [
    {
      title: "Ordern kommer in",
      text: "Skriv in uppdraget eller vidarebefordra kundens ordermejl, PDF eller bild till RAHTIS. Det blir ett orderutkast som du granskar innan det publiceras.",
    },
    {
      title: "Publicera en gång",
      text: "Till lastbörsen för åkerier som har ett lämpligt godkänt fordon, direkt till ett av dina fasta fordon eller i första hand till 2–10 av dina egna fordon och först därefter till börsen.",
    },
    {
      title: "Välj bland anbuden",
      text: "Till fast pris kan högst tre åkerier lämna anbud, vid en prisförfrågan högst tio. Du ser betyg, märket Kontrollerad, körda uppdrag, punktlighet, fordonet och förarens språk. Ingen auktion: åkerierna ser inte varandras priser.",
    },
    {
      title: "Följ varje steg",
      text: "Ankomster, lastning, lossning och förseningslarm i samma vy. Meddelanden till åkeriet och föraren översätts – alla läser på sitt eget språk.",
    },
    {
      title: "Framme",
      text: "Fraktsedeln (CMR) samt lastnings-, lossnings- och skadefoton finns i uppdragets uppgifter. Veckorapport över alla uppdrag, och rapporterna kan tas ut som PDF, Excel och CSV.",
    },
  ],
  featuresTitle: "Det här får du",
  features: [
    {
      title: "Trailerbyten, containrar och express",
      text: "Trailerbyten mellan hamnar, terminaler och kunder. Containertransporter i 20, 30, 40 och 45 fot, med kontroll av containernumret. Expresstransporter med skåpbil eller lastbil.",
    },
    {
      title: "Dina fasta fordon",
      text: "Ett fordon som redan har kört åt dig och vars åkeri tillåter direktorder kan läggas till bland dina fasta fordon. Skicka uppdraget direkt till det eller erbjud det först till dina egna fordon.",
    },
    {
      title: "Order via e-post",
      text: "Företaget får en egen adress dit kundens ordermejl kan vidarebefordras. Du kan också klistra in text eller ladda upp en PDF eller bild själv. Ordern blir ett utkast – inget publiceras utan dig.",
    },
    {
      title: "Alla på sitt eget språk",
      text: "Meddelanden i uppdraget mellan dig, åkeriet och föraren översätts automatiskt. En finländsk speditör, ett estniskt åkeri och en polsk chaufför förstår varandra.",
    },
    {
      title: "Kontrollerade åkerier",
      text: "Varje åkeri kontrolleras före sitt första uppdrag: företagsregister, trafiktillstånd och försäkring, och varje fordon godkänns för sig. Märket Kontrollerad visar att utredningarna enligt finska beställaransvarslagen är giltiga.",
    },
    {
      title: "API och webhooks",
      text: "Koppla ditt TMS eller affärssystem (ERP): REST-API och signerade webhooks, beskrivna i OpenAPI 3.1, nyckel från kontrollpanelen. Gratis – ingen månadsavgift och inget pris per anrop.",
    },
  ],
  priceTitle: "Pris",
  priceText:
    "För speditörer är RAHTIS gratis: ingen månadsavgift, ingen procent på uppdragen och ingen avgift för API:et. Åkeriet fakturerar dig direkt till uppdragets pris.",
  faqTitle: "Vanliga frågor",
  faq: [
    {
      q: "Vad kostar RAHTIS för en speditör?",
      a: "Ingenting. Ingen månadsavgift, ingen procent på uppdragen, och API:et är gratis. Månadsavgiften betalas av åkerierna, per fordon i bruk.",
    },
    {
      q: "Med vem sluts avtalet?",
      a: "Direkt med åkeriet som tar uppdraget. Åkeriet fakturerar dig, och RAHTIS tar ingen förmedlingsavgift.",
    },
    {
      q: "Kan jag använda mina egna åkerier?",
      a: "Ja. Fordon som har kört åt dig kan läggas till bland dina fasta fordon, om deras åkeri tillåter direktorder. Uppdraget kan skickas direkt till ett fordon eller först till en grupp på 2–10 fordon och sedan till lastbörsen.",
    },
    {
      q: "Hur kontrolleras aktörerna?",
      a: "Alla aktörer kontrolleras. Åkerier: företagsregister, trafiktillstånd och försäkring, och varje fordon godkänns manuellt. Speditören kontrolleras mot finska handelsregistret; om företaget inte hittas där automatiskt laddas ett registerutdrag och speditörens ansvarsförsäkring upp före den första publiceringen. Så vet åkeriet vem det kör åt.",
    },
    {
      q: "Och om ingen lämnar anbud eller bilen avbokar?",
      a: "Om det valda åkeriet inte bekräftar uppdraget inom 15 minuter eller avbokar det kan du välja nästa anbud; finns inga andra anbud går uppdraget tillbaka till börsen och vidare till nästa lämpliga fordon. Om inga anbud kommer får du ett meddelande och kan höja priset eller skicka uppdraget direkt till ett fordon du känner.",
    },
    {
      q: "Kan RAHTIS kopplas till vårt eget system?",
      a: "Ja. Med REST-API:et skapar och följer du uppdrag, och signerade webhooks meddelar statusändringar. Beskrivningen finns i OpenAPI 3.1-format i API-dokumentationen, och nyckeln skapas i kontrollpanelen.",
    },
  ],
  finalTitle: "Publicera ditt första uppdrag",
  finalText:
    "Registrera företaget, publicera ett uppdrag och välj bland anbuden. Gratis för speditörer.",
  teaserEyebrow: "För speditörer",
  teaserTitle: "Åkerier för dina laster – gratis",
  teaserText:
    "Publicera trailerbyten, containrar och expresstransporter en gång, välj bland anbud från kontrollerade åkerier och följ uppdraget steg för steg. Ingen förmedlingsavgift.",
  teaserCta: "Läs mer",
  footerLink: "RAHTIS för speditörer",
  serviceType: "Lastbörs för speditörer",
  features_ld: [
    "Trailerbyten, containertransporter (20–45 fot) och expresstransporter",
    "Publicering till lastbörsen, direkt till ett fast fordon eller först till egna fordon",
    "Fast pris med högst tre anbud eller prisförfrågan med högst tio",
    "Orderutkast från e-post, PDF eller bild",
    "Uppföljning steg för steg, fraktsedel (CMR) och foton",
    "Automatiskt översatta meddelanden med åkeriet och föraren",
    "Veckorapport",
    "Gratis REST-API och signerade webhooks",
  ],
};

const et: LandingCopy = {
  metaTitle: "Ekspediitorile: vedaja igale koormale",
  metaDescription:
    "Avalda haagisevahetus, konteiner- või ekspressvedu üks kord, vali kontrollitud vedaja pakkumine ja jälgi vedu samm-sammult. Ekspediitorile tasuta.",
  eyebrow: "RAHTIS ekspediitoritele",
  title: "Vedaja igale koormale – tasuta",
  lede: "Avalda haagisevahetus, konteinervedu või ekspressvedu üks kord. Kinnitatud vedajad teevad pakkumise, sina valid auto ja jälgid vedu samm-sammult. Leping sõlmitakse otse vedajaga ja RAHTIS vahendustasu ei võta.",
  ctaApply: "Liitu",
  ctaSignIn: "Logi sisse",
  dayTitle: "Nii vedu kulgeb",
  day: [
    {
      title: "Tellimus sisse",
      text: "Kirjuta vedu ise või suuna kliendi tellimuse e-kiri, PDF või foto edasi RAHTIS keskkonda. Sellest saab tellimuse mustand, mille vaatad enne avaldamist üle.",
    },
    {
      title: "Avaldamine üks kord",
      text: "Veobörsile vedajatele, kellel on sobiv kinnitatud auto, otse sinu püsiautole või kõigepealt 2–10 oma autole ja alles siis veobörsile.",
    },
    {
      title: "Valik pakkumiste seast",
      text: "Kindla hinnaga saab pakkumise teha kuni kolm vedajat, hinnapäringule kuni kümme. Näed hinnanguid, märki „Kontrollitud“, vedusid, täpsust, tehnikat ja juhi keeli. Oksjonit pole: vedajad ei näe üksteise hindu.",
    },
    {
      title: "Jälgimine samm-sammult",
      text: "Saabumised, laadimine, mahalaadimine ja hilinemise hoiatused ühes vaates. Sõnumid vedajale ja juhile tõlgitakse – igaüks loeb oma keeles.",
    },
    {
      title: "Kohal",
      text: "Veoseleht (CMR) ning laadimise, mahalaadimise ja kahjustuste fotod veo andmetes. Nädalaaruanne kõigist vedudest ning aruanded PDF-, Excel- ja CSV-vormingus.",
    },
  ],
  featuresTitle: "Mida sa saad",
  features: [
    {
      title: "Haagised, konteinerid ja ekspressveod",
      text: "Poolhaagiste vahetused sadamate, terminalide ja klientide vahel. Konteinerveod 20, 30, 40 ja 45 jalga, konteineri number kontrollitakse. Ekspressveod kaubiku või veokiga.",
    },
    {
      title: "Oma püsiautod",
      text: "Auto, mis on sulle juba sõitnud ja mille vedaja lubab otsetellimusi, saab lisada püsiautode hulka. Saada vedu otse sellele või paku seda kõigepealt oma autodele.",
    },
    {
      title: "Tellimused e-postiga",
      text: "Ettevõttel on oma aadress, kuhu saab kliendi tellimuskirja edasi suunata. Teksti, PDF-i või foto saab lisada ka ise. Tellimusest saab mustand – ilma sinuta ei avaldata midagi.",
    },
    {
      title: "Igaüks oma keeles",
      text: "Veo sõnumid sinu, vedaja ja juhi vahel tõlgitakse automaatselt. Soome ekspediitor, Eesti vedaja ja Poola juht saavad üksteisest aru.",
    },
    {
      title: "Kontrollitud vedajad",
      text: "Iga vedaja kontrollitakse enne esimest vedu: äriregister, tegevusluba ja kindlustus, ning iga auto kinnitatakse eraldi. Märk „Kontrollitud“ näitab, et tellija vastutuse tõendid kehtivad.",
    },
    {
      title: "API ja webhookid",
      text: "Ühenda oma TMS või ERP: REST API ja allkirjastatud webhookid, kirjeldus OpenAPI 3.1 vormingus, võti halduspaneelist. Tasuta – ei kuutasu ega päringupõhist hinda.",
    },
  ],
  priceTitle: "Hind",
  priceText:
    "Ekspediitorile on RAHTIS tasuta: kuutasu pole, vedudelt protsenti ei võeta ja API eest maksma ei pea. Vedaja esitab sulle arve otse veo hinnaga.",
  faqTitle: "Korduma kippuvad küsimused",
  faq: [
    {
      q: "Mis maksab RAHTIS ekspediitorile?",
      a: "Mitte midagi. Kuutasu pole, vedudelt protsenti ei võeta ja API on tasuta. Kuutasu maksavad vedajad iga kasutuses oleva auto eest.",
    },
    {
      q: "Kellega leping sõlmitakse?",
      a: "Otse vedajaga, kes veo võtab. Vedaja esitab sulle arve ja RAHTIS vahendustasu ei võta.",
    },
    {
      q: "Kas saan kasutada oma vedajaid?",
      a: "Saad. Sulle sõitnud autod saab lisada püsiautodeks, kui nende vedaja lubab otsetellimusi. Veo saab saata otse ühele autole või kõigepealt 2–10 auto rühmale ja seejärel veobörsile.",
    },
    {
      q: "Kuidas osapooli kontrollitakse?",
      a: "Kontrollitakse kõiki osapooli. Vedajalt äriregister, tegevusluba ja kindlustus ning iga auto kinnitab inimene. Ekspediitorit kontrollitakse Soome kaubandusregistri järgi; kui ettevõtet sealt automaatselt ei leita, laaditakse enne esimest avaldamist üles registri väljavõte ja ekspediitori vastutuskindlustus. Nii teab vedaja, kellele ta sõidab.",
    },
    {
      q: "Mis siis, kui keegi ei paku või auto loobub?",
      a: "Kui valitud vedaja ei kinnita vedu 15 minuti jooksul või loobub sellest, saad valida järgmise pakkumise; kui teisi pakkumisi pole, läheb vedu tagasi veobörsile ja järgmistele sobivatele autodele. Kui pakkumisi ei tule, saad teate ning võid hinda tõsta või saata veo otse tuttavale autole.",
    },
    {
      q: "Kas RAHTIS platvormi saab ühendada oma süsteemiga?",
      a: "Saab. REST API kaudu lood ja jälgid vedusid ning allkirjastatud webhookid annavad teada oleku muutustest. Kirjeldus on OpenAPI 3.1 vormingus API dokumentatsioonis ja võti luuakse halduspaneelis.",
    },
  ],
  finalTitle: "Avalda esimene vedu",
  finalText:
    "Registreeri ettevõte, avalda vedu ja vali pakkumiste seast. Ekspediitorile tasuta.",
  teaserEyebrow: "Ekspediitoritele",
  teaserTitle: "Vedajad sinu koormatele – tasuta",
  teaserText:
    "Avalda haagisevahetused, konteinerid ja ekspressveod üks kord, vali kontrollitud vedajate pakkumiste seast ja jälgi vedu samm-sammult. Vahendustasu pole.",
  teaserCta: "Loe edasi",
  footerLink: "RAHTIS ekspediitoritele",
  serviceType: "Veobörs ekspediitoritele",
  features_ld: [
    "Haagisevahetused, konteinerveod (20–45 ft) ja ekspressveod",
    "Avaldamine veobörsile, otse püsiautole või kõigepealt oma autodele",
    "Kindel hind ja kuni kolm pakkumist või hinnapäring ja kuni kümme pakkumist",
    "Tellimuse mustand e-kirjast, PDF-ist või fotolt",
    "Jälgimine samm-sammult, veoseleht (CMR) ja fotod",
    "Automaatselt tõlgitud suhtlus vedaja ja juhiga",
    "Nädalaaruanne",
    "Tasuta REST API ja allkirjastatud webhookid",
  ],
};

const lv: LandingCopy = {
  metaTitle: "Ekspeditoriem: pārvadātājs katrai kravai",
  metaDescription:
    "Publicējiet piekabju maiņu, konteinera vai ekspresa reisu vienreiz, izvēlieties pārbaudīta pārvadātāja piedāvājumu un sekojiet soli pa solim. Bez maksas.",
  eyebrow: "RAHTIS ekspeditoriem",
  title: "Pārvadātājs katrai kravai – bez maksas",
  lede: "Publicējiet piekabju maiņu, konteineru pārvadājumu vai ekspresa pārvadājumu vienreiz. Apstiprināti pārvadātāji iesniedz piedāvājumus, jūs izvēlaties auto un sekojat reisam soli pa solim. Līgumu slēdzat tieši ar pārvadātāju, un RAHTIS starpniecības komisiju neņem.",
  ctaApply: "Pieteikties",
  ctaSignIn: "Pieslēgties",
  dayTitle: "Kā notiek reiss",
  day: [
    {
      title: "Pasūtījums ienāk",
      text: "Ierakstiet reisu paši vai pārsūtiet klienta pasūtījuma e-pastu, PDF vai foto uz RAHTIS platformu. No tā top pasūtījuma melnraksts, ko pārbaudāt pirms publicēšanas.",
    },
    {
      title: "Publicēšana vienreiz",
      text: "Kravu biržā pārvadātājiem, kuriem ir piemērots apstiprināts auto, tieši jūsu pastāvīgajam auto vai vispirms 2–10 saviem auto un tikai tad biržā.",
    },
    {
      title: "Izvēle no piedāvājumiem",
      text: "Ar fiksētu cenu piedāvājumu var iesniegt ne vairāk kā trīs pārvadātāji, cenas pieprasījumam — ne vairāk kā desmit. Redzat vērtējumus, zīmi „Pārbaudīts”, reisus, punktualitāti, tehniku un vadītāja valodas. Nekādas izsoles: pārvadātāji neredz cits cita cenas.",
    },
    {
      title: "Sekošana soli pa solim",
      text: "Ierašanās, iekraušana, izkraušana un brīdinājumi par kavēšanos vienā skatā. Ziņas pārvadātājam un vadītājam tiek tulkotas – katrs lasa savā valodā.",
    },
    {
      title: "Galamērķī",
      text: "CMR pavadzīme un iekraušanas, izkraušanas un bojājumu foto reisa datos. Nedēļas atskaite par visiem reisiem, atskaites PDF, Excel un CSV formātā.",
    },
  ],
  featuresTitle: "Ko jūs iegūstat",
  features: [
    {
      title: "Piekabes, konteineri un ekspresa pārvadājumi",
      text: "Puspiekabju maiņa starp ostām, termināļiem un klientiem. Konteineru pārvadājumi – 20, 30, 40 un 45 pēdas, konteinera numurs tiek pārbaudīts. Ekspresa pārvadājumi ar furgonu vai kravas auto.",
    },
    {
      title: "Savi pastāvīgie auto",
      text: "Auto, kas jau ir braucis jums un kura pārvadātājs atļauj tiešos pasūtījumus, var pievienot pastāvīgajiem auto. Sūtiet reisu tieši tam vai vispirms piedāvājiet to saviem auto.",
    },
    {
      title: "Pasūtījumi pa e-pastu",
      text: "Uzņēmumam ir sava adrese, uz kuru var pārsūtīt klienta pasūtījuma vēstuli. Tekstu, PDF vai foto varat pievienot arī paši. No pasūtījuma top melnraksts – bez jums nekas netiek publicēts.",
    },
    {
      title: "Katrs savā valodā",
      text: "Reisa ziņas starp jums, pārvadātāju un vadītāju tiek tulkotas automātiski. Somu ekspeditors, igauņu pārvadātājs un poļu vadītājs saprot cits citu.",
    },
    {
      title: "Pārbaudīti pārvadātāji",
      text: "Katru pārvadātāju pārbauda pirms pirmā reisa: uzņēmumu reģistrs, pārvadājumu licence un apdrošināšana, un katru auto apstiprina atsevišķi. Zīme „Pārbaudīts” nozīmē, ka pasūtītāja atbildības izziņas ir derīgas.",
    },
    {
      title: "API un webhooks",
      text: "Pievienojiet savu TMS vai ERP: REST API un parakstīti webhooks, apraksts OpenAPI 3.1 formātā, atslēga vadības panelī. Bez maksas – ne mēneša maksas, ne maksas par pieprasījumu.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Ekspeditoriem RAHTIS ir bez maksas: nav mēneša maksas, nav procentu no reisiem un nav maksas par API. Pārvadātājs izraksta rēķinu tieši jums par reisa cenu.",
  faqTitle: "Biežāk uzdotie jautājumi",
  faq: [
    {
      q: "Cik RAHTIS maksā ekspeditoram?",
      a: "Neko. Nav mēneša maksas, nav procentu no reisiem, un API ir bez maksas. Mēneša maksu maksā pārvadātāji par katru savu lietošanā esošo auto.",
    },
    {
      q: "Ar ko tiek slēgts līgums?",
      a: "Tieši ar pārvadātāju, kas paņem reisu. Pārvadātājs izraksta rēķinu jums, un RAHTIS starpniecības komisiju neņem.",
    },
    {
      q: "Vai varu izmantot savus pārvadātājus?",
      a: "Jā. Auto, kas jums jau braukuši, var pievienot pastāvīgajiem, ja to pārvadātājs atļauj tiešos pasūtījumus. Reisu var nosūtīt tieši vienam auto vai vispirms 2–10 auto grupai un pēc tam uz kravu biržu.",
    },
    {
      q: "Kā tiek pārbaudīti uzņēmumi?",
      a: "Pārbaudīti tiek visi. Pārvadātājam – uzņēmumu reģistrs, pārvadājumu licence un apdrošināšana, un katru auto apstiprina cilvēks. Ekspeditoru pārbauda Somijas Komercreģistrā; ja uzņēmums tur automātiski netiek atrasts, pirms pirmās publicēšanas augšupielādē reģistra izrakstu un ekspeditora civiltiesiskās atbildības apdrošināšanu. Tā pārvadātājs zina, kam brauc.",
    },
    {
      q: "Ko darīt, ja neviens nepiedāvā vai auto atsakās?",
      a: "Ja izvēlētais pārvadātājs 15 minūšu laikā reisu neapstiprina vai atsakās, varat izvēlēties nākamo piedāvājumu; ja citu piedāvājumu nav, reiss atgriežas biržā un aiziet nākamajiem piemērotajiem auto. Ja piedāvājumu nav, saņemat paziņojumu un varat paaugstināt cenu vai nosūtīt reisu tieši pazīstamam auto.",
    },
    {
      q: "Vai RAHTIS var pievienot mūsu sistēmai?",
      a: "Var. Ar REST API veidojat reisus un sekojat tiem, un parakstīti webhooks paziņo par statusa izmaiņām. Apraksts OpenAPI 3.1 formātā ir API dokumentācijā, un atslēgu izveido vadības panelī.",
    },
  ],
  finalTitle: "Publicējiet pirmo reisu",
  finalText:
    "Reģistrējiet uzņēmumu, publicējiet reisu un izvēlieties no piedāvājumiem. Ekspeditoriem bez maksas.",
  teaserEyebrow: "Ekspeditoriem",
  teaserTitle: "Pārvadātāji jūsu kravām – bez maksas",
  teaserText:
    "Publicējiet piekabju maiņu, konteinerus un ekspresa pārvadājumus vienreiz, izvēlieties no pārbaudītu pārvadātāju piedāvājumiem un sekojiet reisam soli pa solim. Bez komisijas.",
  teaserCta: "Lasīt vairāk",
  footerLink: "RAHTIS ekspeditoriem",
  serviceType: "Kravu birža ekspeditoriem",
  features_ld: [
    "Piekabju maiņa, konteineru pārvadājumi (20–45 ft) un ekspresa pārvadājumi",
    "Publicēšana kravu biržā, tieši pastāvīgajam auto vai vispirms saviem auto",
    "Fiksēta cena un līdz trim piedāvājumiem vai cenas pieprasījums un līdz desmit",
    "Pasūtījuma melnraksts no e-pasta, PDF vai foto",
    "Sekošana soli pa solim, CMR pavadzīme un foto",
    "Automātiski tulkota saziņa ar pārvadātāju un vadītāju",
    "Nedēļas atskaite",
    "Bezmaksas REST API un parakstīti webhooks",
  ],
};

const lt: LandingCopy = {
  metaTitle: "Ekspeditoriams: vežėjas kiekvienam kroviniui",
  metaDescription:
    "Paskelbkite priekabų keitimą, konteinerio ar skubų pervežimą kartą, rinkitės patikrinto vežėjo pasiūlymą ir sekite reisą etapais. Ekspeditoriui nemokama.",
  eyebrow: "RAHTIS ekspeditoriams",
  title: "Vežėjas kiekvienam kroviniui – nemokamai",
  lede: "Paskelbkite priekabų keitimą, konteinerio ar skubų pervežimą vieną kartą. Patvirtinti vežėjai teikia pasiūlymus, jūs pasirenkate mašiną ir sekate reisą etapais. Sutartis sudaroma tiesiogiai su vežėju, o RAHTIS tarpininkavimo mokesčio neima.",
  ctaApply: "Pateikti paraišką",
  ctaSignIn: "Prisijungti",
  dayTitle: "Kaip vyksta reisas",
  day: [
    {
      title: "Užsakymas gautas",
      text: "Įveskite reisą patys arba persiųskite kliento užsakymo laišką, PDF ar nuotrauką į RAHTIS platformą. Iš jo sukuriamas užsakymo juodraštis, kurį patikrinate prieš skelbdami.",
    },
    {
      title: "Paskelbimas vieną kartą",
      text: "Į krovinių biržą vežėjams, turintiems tinkamą patvirtintą mašiną, tiesiai jūsų nuolatinei mašinai arba pirma 2–10 savų mašinų ir tik tada į biržą.",
    },
    {
      title: "Pasirinkimas iš pasiūlymų",
      text: "Su fiksuota kaina pasiūlymą gali pateikti ne daugiau kaip trys vežėjai, kainos užklausai – ne daugiau kaip dešimt. Matote įvertinimus, ženklą „Patikrintas“, reisus, punktualumą, transportą ir vairuotojo kalbas. Jokio aukciono: vežėjai nemato vieni kitų kainų.",
    },
    {
      title: "Sekimas etapais",
      text: "Atvykimai, pakrovimas, iškrovimas ir vėlavimo įspėjimai viename lange. Žinutės vežėjui ir vairuotojui verčiamos – kiekvienas skaito savo kalba.",
    },
    {
      title: "Pristatyta",
      text: "CMR važtaraštis ir pakrovimo, iškrovimo bei pažeidimų nuotraukos reiso duomenyse. Savaitės ataskaita apie visus reisus, ataskaitos PDF, Excel ir CSV formatais.",
    },
  ],
  featuresTitle: "Ką gaunate",
  features: [
    {
      title: "Puspriekabės, konteineriai ir skubūs pervežimai",
      text: "Puspriekabių keitimas tarp uostų, terminalų ir klientų. Konteinerių pervežimai – 20, 30, 40 ir 45 pėdų, konteinerio numeris tikrinamas. Skubūs pervežimai furgonu ar sunkvežimiu.",
    },
    {
      title: "Savos nuolatinės mašinos",
      text: "Mašiną, kuri jau vežė jums ir kurios vežėjas leidžia tiesioginius užsakymus, galima įtraukti į nuolatines. Siųskite reisą tiesiai jai arba pirma pasiūlykite savoms mašinoms.",
    },
    {
      title: "Užsakymai el. paštu",
      text: "Įmonė turi savo adresą, kuriuo galima persiųsti kliento užsakymo laišką. Tekstą, PDF ar nuotrauką galite pridėti ir patys. Iš užsakymo sukuriamas juodraštis – be jūsų niekas neskelbiama.",
    },
    {
      title: "Kiekvienas savo kalba",
      text: "Reiso žinutės tarp jūsų, vežėjo ir vairuotojo verčiamos automatiškai. Suomių ekspeditorius, estų vežėjas ir lenkų vairuotojas supranta vienas kitą.",
    },
    {
      title: "Patikrinti vežėjai",
      text: "Kiekvienas vežėjas patikrinamas prieš pirmąjį reisą: įmonių registras, transporto licencija ir draudimas, o kiekviena mašina patvirtinama atskirai. Ženklas „Patikrintas“ rodo, kad užsakovo atsakomybės pažymos galioja.",
    },
    {
      title: "API ir webhook",
      text: "Prijunkite savo TMS ar ERP: REST API ir pasirašyti webhook, aprašas OpenAPI 3.1 formatu, raktas valdymo skydelyje. Nemokamai – jokio mėnesinio mokesčio ir jokios kainos už užklausą.",
    },
  ],
  priceTitle: "Kaina",
  priceText:
    "Ekspeditoriui RAHTIS nemokamas: jokio mėnesinio mokesčio, jokių procentų nuo reisų ir jokio mokesčio už API. Vežėjas sąskaitą jums išrašo tiesiogiai pagal reiso kainą.",
  faqTitle: "Dažni klausimai",
  faq: [
    {
      q: "Kiek RAHTIS kainuoja ekspeditoriui?",
      a: "Nieko. Jokio mėnesinio mokesčio, jokių procentų nuo reisų, o API nemokama. Mėnesinį mokestį moka vežėjai už kiekvieną savo naudojamą mašiną.",
    },
    {
      q: "Su kuo sudaroma sutartis?",
      a: "Tiesiogiai su vežėju, kuris paima reisą. Vežėjas išrašo jums sąskaitą, o RAHTIS tarpininkavimo mokesčio neima.",
    },
    {
      q: "Ar galiu naudotis savo vežėjais?",
      a: "Taip. Jums vežusias mašinas galima įtraukti į nuolatines, jei jų vežėjas leidžia tiesioginius užsakymus. Reisą galima siųsti tiesiai vienai mašinai arba pirma 2–10 mašinų grupei ir tada į krovinių biržą.",
    },
    {
      q: "Kaip tikrinamos įmonės?",
      a: "Tikrinami visi. Vežėjo – įmonių registras, transporto licencija ir draudimas, o kiekvieną mašiną patvirtina žmogus. Ekspeditorius tikrinamas Suomijos prekybos registre; jei įmonė ten automatiškai nerandama, prieš pirmą paskelbimą įkeliamas registro išrašas ir ekspeditoriaus civilinės atsakomybės draudimas. Taip vežėjas žino, kam veža.",
    },
    {
      q: "O jei niekas nepasiūlo arba mašina atsisako?",
      a: "Jei pasirinktas vežėjas per 15 minučių reiso nepatvirtina arba jo atsisako, galite pasirinkti kitą pasiūlymą; jei kitų pasiūlymų nėra, reisas grįžta į biržą ir keliauja kitoms tinkamoms mašinoms. Jei pasiūlymų negaunate, gausite pranešimą ir galėsite pakelti kainą arba siųsti reisą tiesiai pažįstamai mašinai.",
    },
    {
      q: "Ar RAHTIS galima prijungti prie mūsų sistemos?",
      a: "Galima. Per REST API kuriate ir sekate reisus, o pasirašyti webhook informuoja apie būsenos pokyčius. Aprašas OpenAPI 3.1 formatu pateiktas API dokumentacijoje, o raktas sukuriamas valdymo skydelyje.",
    },
  ],
  finalTitle: "Paskelbkite pirmą reisą",
  finalText:
    "Užregistruokite įmonę, paskelbkite reisą ir rinkitės iš pasiūlymų. Ekspeditoriui nemokamai.",
  teaserEyebrow: "Ekspeditoriams",
  teaserTitle: "Vežėjai jūsų kroviniams – nemokamai",
  teaserText:
    "Paskelbkite priekabų keitimus, konteinerius ir skubius pervežimus vieną kartą, rinkitės iš patikrintų vežėjų pasiūlymų ir sekite reisą etapais. Be tarpininkavimo mokesčio.",
  teaserCta: "Skaityti daugiau",
  footerLink: "RAHTIS ekspeditoriams",
  serviceType: "Krovinių birža ekspeditoriams",
  features_ld: [
    "Priekabų keitimas, konteinerių pervežimai (20–45 ft) ir skubūs pervežimai",
    "Paskelbimas krovinių biržoje, tiesiai nuolatinei mašinai arba pirma savoms mašinoms",
    "Fiksuota kaina ir iki trijų pasiūlymų arba kainos užklausa ir iki dešimties",
    "Užsakymo juodraštis iš el. laiško, PDF ar nuotraukos",
    "Sekimas etapais, CMR važtaraštis ir nuotraukos",
    "Automatiškai verčiamas bendravimas su vežėju ir vairuotoju",
    "Savaitės ataskaita",
    "Nemokama REST API ir pasirašyti webhook",
  ],
};

const pl: LandingCopy = {
  metaTitle: "Dla spedytorów: przewoźnik do każdego ładunku",
  metaDescription:
    "Opublikuj raz wymianę naczep, kontener lub przewóz ekspresowy, wybierz ofertę sprawdzonego przewoźnika i śledź przewóz krok po kroku. Bezpłatnie.",
  eyebrow: "RAHTIS dla spedytorów",
  title: "Przewoźnik do każdego ładunku – bezpłatnie",
  lede: "Opublikuj raz wymianę naczep, przewóz kontenera lub przewóz ekspresowy. Zatwierdzeni przewoźnicy składają oferty, a Ty wybierasz pojazd i śledzisz przewóz krok po kroku. Umowę zawierasz bezpośrednio z przewoźnikiem, a RAHTIS nie pobiera prowizji.",
  ctaApply: "Dołącz",
  ctaSignIn: "Zaloguj się",
  dayTitle: "Tak przebiega przewóz",
  day: [
    {
      title: "Zlecenie wpływa",
      text: "Wpisz przewóz albo prześlij do RAHTIS e-mail klienta ze zleceniem, PDF lub zdjęcie. Powstaje z tego szkic zlecenia, który sprawdzasz przed publikacją.",
    },
    {
      title: "Publikacja raz",
      text: "Na giełdę ładunków dla przewoźników, którzy mają odpowiedni zatwierdzony pojazd, bezpośrednio do Twojego stałego pojazdu albo najpierw do 2–10 własnych pojazdów, a dopiero potem na giełdę.",
    },
    {
      title: "Wybór oferty",
      text: "Przy stałej cenie ofertę może złożyć najwyżej trzech przewoźników, przy zapytaniu o cenę — najwyżej dziesięciu. Widzisz oceny, odznakę „Zweryfikowany”, liczbę przewozów, punktualność, pojazd i języki kierowcy. Bez licytacji: przewoźnicy nie widzą nawzajem swoich cen.",
    },
    {
      title: "Śledzenie krok po kroku",
      text: "Przyjazdy, załadunek, rozładunek i alerty o opóźnieniach w jednym widoku. Wiadomości do przewoźnika i kierowcy są tłumaczone – każdy czyta we własnym języku.",
    },
    {
      title: "Na miejscu",
      text: "List przewozowy CMR oraz zdjęcia z załadunku, rozładunku i uszkodzeń w szczegółach przewozu. Raport tygodniowy ze wszystkich przewozów, a raporty w formatach PDF, Excel i CSV.",
    },
  ],
  featuresTitle: "Co dostajesz",
  features: [
    {
      title: "Naczepy, kontenery i przewozy ekspresowe",
      text: "Wymiany naczep między portami, terminalami i klientami. Przewozy kontenerów 20, 30, 40 i 45 stóp ze sprawdzaniem numeru kontenera. Przewozy ekspresowe busem lub ciężarówką.",
    },
    {
      title: "Własne stałe pojazdy",
      text: "Pojazd, który już jeździł dla Ciebie i którego przewoźnik dopuszcza zlecenia bezpośrednie, możesz dodać do stałych pojazdów. Wyślij przewóz bezpośrednio do niego albo zaproponuj go najpierw własnym pojazdom.",
    },
    {
      title: "Zlecenia z e-maila",
      text: "Firma ma własny adres, na który można przesyłać e-maile klientów ze zleceniami. Możesz też samodzielnie wkleić tekst albo dołączyć PDF lub zdjęcie. Ze zlecenia powstaje szkic – bez Ciebie nic nie zostanie opublikowane.",
    },
    {
      title: "Każdy we własnym języku",
      text: "Wiadomości dotyczące przewozu między Tobą, przewoźnikiem i kierowcą są tłumaczone automatycznie. Fiński spedytor, estoński przewoźnik i polski kierowca rozumieją się nawzajem.",
    },
    {
      title: "Sprawdzeni przewoźnicy",
      text: "Każdego przewoźnika sprawdzamy przed pierwszym przewozem: rejestr przedsiębiorców, licencja transportowa i ubezpieczenie, a każdy pojazd jest zatwierdzany osobno. Odznaka „Zweryfikowany” oznacza, że fińskie raporty odpowiedzialności zamawiającego (tilaajavastuu) są aktualne.",
    },
    {
      title: "API i webhooki",
      text: "Podłącz własny TMS lub ERP: REST API i podpisane webhooki, opis w formacie OpenAPI 3.1, klucz w panelu administracyjnym. Bezpłatnie – bez abonamentu i bez opłat za wywołanie.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Dla spedytora RAHTIS jest bezpłatny: bez abonamentu, bez procentu od przewozów i bez opłat za API. Przewoźnik wystawia Ci fakturę bezpośrednio na cenę przewozu.",
  faqTitle: "Częste pytania",
  faq: [
    {
      q: "Ile RAHTIS kosztuje spedytora?",
      a: "Nic. Bez abonamentu, bez procentu od przewozów, a API jest bezpłatne. Abonament płacą przewoźnicy – za pojazdy w użyciu.",
    },
    {
      q: "Z kim zawieram umowę?",
      a: "Bezpośrednio z przewoźnikiem, który przyjmuje przewóz. Przewoźnik wystawia Ci fakturę, a RAHTIS nie pobiera prowizji.",
    },
    {
      q: "Czy mogę korzystać z własnych przewoźników?",
      a: "Tak. Pojazdy, które jeździły dla Ciebie, możesz dodać do stałych, jeśli ich przewoźnik dopuszcza zlecenia bezpośrednie. Przewóz możesz wysłać bezpośrednio do jednego pojazdu albo najpierw do grupy 2–10 pojazdów, a potem na giełdę ładunków.",
    },
    {
      q: "Jak sprawdzani są uczestnicy?",
      a: "Sprawdzamy wszystkich. U przewoźnika: rejestr przedsiębiorców, licencja transportowa i ubezpieczenie, a każdy pojazd zatwierdza człowiek. Spedytora sprawdzamy w fińskim rejestrze handlowym; jeśli firmy nie da się tam znaleźć automatycznie, przed pierwszą publikacją przesyła się odpis z rejestru i polisę OC spedytora. Dzięki temu przewoźnik wie, dla kogo jedzie.",
    },
    {
      q: "A jeśli nikt nie złoży oferty albo pojazd zrezygnuje?",
      a: "Jeśli wybrany przewoźnik nie potwierdzi przewozu w ciągu 15 minut albo go anuluje, możesz wybrać kolejną ofertę; jeśli innych ofert nie ma, przewóz wraca na giełdę i trafia do kolejnych pasujących pojazdów. Jeśli nie ma ofert, dostajesz powiadomienie i możesz podnieść cenę albo wysłać przewóz bezpośrednio do znanego Ci pojazdu.",
    },
    {
      q: "Czy można podłączyć RAHTIS do własnego systemu?",
      a: "Tak. Przez REST API tworzysz i śledzisz przewozy, a podpisane webhooki informują o zmianach statusu. Opis w formacie OpenAPI 3.1 znajdziesz w dokumentacji API, a klucz tworzy się w panelu administracyjnym.",
    },
  ],
  finalTitle: "Opublikuj pierwszy przewóz",
  finalText:
    "Zarejestruj firmę, opublikuj przewóz i wybierz spośród ofert. Dla spedytora bezpłatnie.",
  teaserEyebrow: "Dla spedytorów",
  teaserTitle: "Przewoźnicy do Twoich ładunków – bezpłatnie",
  teaserText:
    "Opublikuj raz wymiany naczep, kontenery i przewozy ekspresowe, wybierz spośród ofert sprawdzonych przewoźników i śledź przewóz krok po kroku. Bez prowizji.",
  teaserCta: "Czytaj więcej",
  footerLink: "RAHTIS dla spedytorów",
  serviceType: "Giełda ładunków dla spedytorów",
  features_ld: [
    "Wymiany naczep, przewozy kontenerów (20–45 ft) i przewozy ekspresowe",
    "Publikacja na giełdzie ładunków, bezpośrednio do stałego pojazdu lub najpierw do własnych pojazdów",
    "Stała cena i najwyżej trzy oferty albo zapytanie o cenę i najwyżej dziesięć",
    "Szkic zlecenia z e-maila, PDF lub zdjęcia",
    "Śledzenie krok po kroku, list przewozowy CMR i zdjęcia",
    "Automatycznie tłumaczone wiadomości z przewoźnikiem i kierowcą",
    "Raport tygodniowy",
    "Bezpłatne REST API i podpisane webhooki",
  ],
};

const de: LandingCopy = {
  metaTitle: "Für Spediteure: ein Transportunternehmen für jede Ladung",
  metaDescription:
    "Trailertausch, Container oder Expressfahrt einmal einstellen, geprüftes Transportunternehmen wählen, Schritt für Schritt verfolgen. Für Spediteure gratis.",
  eyebrow: "RAHTIS für Spediteure",
  title: "Ein Transportunternehmen für jede Ladung – kostenlos",
  lede: "Stellen Sie einen Trailertausch, einen Containertransport oder eine Expressfahrt einmal ein. Freigegebene Transportunternehmen geben Angebote ab, Sie wählen das Fahrzeug und verfolgen den Auftrag Schritt für Schritt. Der Vertrag kommt direkt mit dem Transportunternehmen zustande, und RAHTIS nimmt keine Vermittlungsprovision.",
  ctaApply: "Jetzt registrieren",
  ctaSignIn: "Anmelden",
  dayTitle: "So läuft ein Auftrag",
  day: [
    {
      title: "Auftrag kommt rein",
      text: "Tippen Sie den Auftrag ein oder leiten Sie die Auftrags-E-Mail, das PDF oder das Foto Ihres Kunden an RAHTIS weiter. Daraus wird ein Auftragsentwurf, den Sie vor der Veröffentlichung prüfen.",
    },
    {
      title: "Einmal veröffentlichen",
      text: "In die Frachtenbörse für Transportunternehmen mit passendem freigegebenem Fahrzeug, direkt an eines Ihrer Stammfahrzeuge oder zuerst an 2–10 eigene Fahrzeuge und erst dann in die Börse.",
    },
    {
      title: "Angebot wählen",
      text: "Zum Festpreis können bis zu drei Transportunternehmen ein Angebot abgeben, bei einer Preisanfrage bis zu zehn. Sie sehen Bewertungen, das Siegel „Geprüft“, gefahrene Aufträge, Pünktlichkeit, das Fahrzeug und die Sprachen des Fahrers. Keine Auktion: Die Transportunternehmen sehen die Preise der anderen nicht.",
    },
    {
      title: "Schritt für Schritt verfolgen",
      text: "Ankünfte, Beladung, Entladung und Verspätungswarnungen in einer Ansicht. Nachrichten an Transportunternehmen und Fahrer werden übersetzt – jeder liest in seiner eigenen Sprache.",
    },
    {
      title: "Zugestellt",
      text: "Frachtbrief (CMR) sowie Fotos von Beladung, Entladung und Schäden direkt im Auftrag. Ein Wochenbericht über alle Aufträge, Berichte als PDF, Excel und CSV.",
    },
  ],
  featuresTitle: "Was Sie bekommen",
  features: [
    {
      title: "Trailertausch, Container, Express",
      text: "Tausch von Sattelaufliegern zwischen Häfen, Terminals und Kunden. Containertransporte mit 20, 30, 40 und 45 Fuß, die Containernummer wird geprüft. Expressfahrten mit Transporter oder Lkw.",
    },
    {
      title: "Ihre Stammfahrzeuge",
      text: "Ein Fahrzeug, das schon für Sie gefahren ist und dessen Transportunternehmen Direktaufträge erlaubt, können Sie zu Ihren Stammfahrzeugen hinzufügen. Schicken Sie den Auftrag direkt dorthin oder bieten Sie ihn zuerst Ihren eigenen Fahrzeugen an.",
    },
    {
      title: "Aufträge per E-Mail",
      text: "Ihr Unternehmen bekommt eine eigene Adresse, an die Sie Auftrags-E-Mails Ihrer Kunden weiterleiten. Text, PDF oder Foto können Sie auch selbst einfügen. Aus dem Auftrag wird ein Entwurf – nichts wird ohne Sie veröffentlicht.",
    },
    {
      title: "Jeder in seiner Sprache",
      text: "Nachrichten zum Auftrag zwischen Ihnen, dem Transportunternehmen und dem Fahrer werden automatisch übersetzt. Ein finnischer Spediteur, ein estnisches Transportunternehmen und ein polnischer Fahrer verstehen einander.",
    },
    {
      title: "Geprüfte Transportunternehmen",
      text: "Jedes Transportunternehmen wird vor dem ersten Auftrag geprüft: Unternehmensregister, Güterkraftverkehrserlaubnis und Versicherung, und jedes Fahrzeug wird einzeln freigegeben. Das Siegel „Geprüft“ zeigt, dass die finnischen Nachweise zur Auftraggeberhaftung (tilaajavastuu) gültig sind.",
    },
    {
      title: "API und Webhooks",
      text: "Binden Sie Ihr TMS oder ERP an: REST-API und signierte Webhooks, beschrieben in OpenAPI 3.1, Schlüssel aus Ihrem Dashboard. Kostenlos – keine Monatsgebühr und kein Preis pro Abruf.",
    },
  ],
  priceTitle: "Preis",
  priceText:
    "Für Spediteure ist RAHTIS kostenlos: keine Monatsgebühr, keine Prozente auf Aufträge und keine Gebühr für die API. Das Transportunternehmen stellt Ihnen den Auftragspreis direkt in Rechnung.",
  faqTitle: "Häufige Fragen",
  faq: [
    {
      q: "Was kostet RAHTIS einen Spediteur?",
      a: "Nichts. Keine Monatsgebühr, keine Prozente auf Aufträge, und die API ist kostenlos. Die Monatsgebühr zahlen die Transportunternehmen je genutztes Fahrzeug.",
    },
    {
      q: "Mit wem kommt der Vertrag zustande?",
      a: "Direkt mit dem Transportunternehmen, das den Auftrag übernimmt. Es stellt Ihnen die Rechnung, und RAHTIS nimmt keine Vermittlungsprovision.",
    },
    {
      q: "Kann ich meine eigenen Transportunternehmen einsetzen?",
      a: "Ja. Fahrzeuge, die für Sie gefahren sind, können Sie zu Ihren Stammfahrzeugen hinzufügen, wenn ihr Transportunternehmen Direktaufträge erlaubt. Den Auftrag schicken Sie direkt an ein Fahrzeug oder zuerst an eine Gruppe von 2–10 Fahrzeugen und dann in die Frachtenbörse.",
    },
    {
      q: "Wie werden die Beteiligten geprüft?",
      a: "Alle Beteiligten werden geprüft. Bei Transportunternehmen Unternehmensregister, Güterkraftverkehrserlaubnis und Versicherung, und jedes Fahrzeug wird von Hand freigegeben. Spediteure werden im finnischen Handelsregister geprüft; wird das Unternehmen dort nicht automatisch gefunden, werden vor der ersten Veröffentlichung ein Registerauszug und die Verkehrshaftungsversicherung des Spediteurs hochgeladen. So weiß das Transportunternehmen, für wen es fährt.",
    },
    {
      q: "Und wenn niemand ein Angebot abgibt oder ein Fahrzeug absagt?",
      a: "Bestätigt das gewählte Transportunternehmen den Auftrag nicht innerhalb von 15 Minuten oder sagt es ab, können Sie das nächste Angebot wählen; gibt es keine weiteren Angebote, geht der Auftrag zurück in die Börse und an die nächsten passenden Fahrzeuge. Kommen keine Angebote, werden Sie benachrichtigt und können den Preis erhöhen oder den Auftrag direkt an ein bekanntes Fahrzeug schicken.",
    },
    {
      q: "Lässt sich RAHTIS an unser eigenes System anbinden?",
      a: "Ja. Über die REST-API legen Sie Aufträge an und verfolgen sie, und signierte Webhooks melden Statusänderungen. Die Beschreibung im Format OpenAPI 3.1 finden Sie in der API-Dokumentation, den Schlüssel erstellen Sie im Dashboard.",
    },
  ],
  finalTitle: "Veröffentlichen Sie Ihren ersten Auftrag",
  finalText:
    "Registrieren Sie Ihr Unternehmen, veröffentlichen Sie einen Auftrag und wählen Sie aus den Angeboten. Für Spediteure kostenlos.",
  teaserEyebrow: "Für Spediteure",
  teaserTitle: "Transportunternehmen für Ihre Ladungen – kostenlos",
  teaserText:
    "Trailertausch, Container und Expressfahrten einmal einstellen, aus Angeboten geprüfter Transportunternehmen wählen und jeden Auftrag Schritt für Schritt verfolgen. Keine Vermittlungsprovision.",
  teaserCta: "Mehr erfahren",
  footerLink: "RAHTIS für Spediteure",
  serviceType: "Frachtenbörse für Spediteure",
  features_ld: [
    "Trailertausch, Containertransporte (20–45 Fuß) und Expressfahrten",
    "Veröffentlichung in der Frachtenbörse, direkt an ein Stammfahrzeug oder zuerst an eigene Fahrzeuge",
    "Festpreis mit bis zu drei Angeboten oder Preisanfrage mit bis zu zehn",
    "Auftragsentwurf aus E-Mail, PDF oder Foto",
    "Tracking Schritt für Schritt, Frachtbrief (CMR) und Fotos",
    "Automatisch übersetzte Nachrichten mit Transportunternehmen und Fahrer",
    "Wochenbericht",
    "Kostenlose REST-API und signierte Webhooks",
  ],
};

const ru: LandingCopy = {
  metaTitle: "Для экспедиторов: перевозчик под каждый груз",
  metaDescription:
    "Опубликуйте перецепку, контейнер или срочный рейс один раз, выберите проверенного перевозчика и следите за рейсом по этапам. Экспедитору бесплатно.",
  eyebrow: "RAHTIS для экспедиторов",
  title: "Перевозчик под каждый груз — бесплатно",
  lede: "Опубликуйте перецепку полуприцепа, контейнерную или срочную перевозку один раз. Одобренные перевозчики присылают предложения, вы выбираете машину и следите за рейсом по этапам. Договор заключается напрямую с перевозчиком, RAHTIS не берёт комиссию.",
  ctaApply: "Подключиться",
  ctaSignIn: "Войти",
  dayTitle: "Как проходит рейс",
  day: [
    {
      title: "Заказ поступает",
      text: "Введите рейс вручную или перешлите в RAHTIS письмо клиента с заказом, PDF или фото. Из него получается черновик заказа, который вы проверяете перед публикацией.",
    },
    {
      title: "Публикация один раз",
      text: "На биржу — перевозчикам с подходящей одобренной машиной, напрямую вашей постоянной машине или сначала 2–10 своим машинам и только потом на биржу.",
    },
    {
      title: "Выбор предложения",
      text: "По фиксированной цене предложение могут сделать не более трёх перевозчиков, на запрос цены — не более десяти. Вы видите оценки, значок «Проверен», число рейсов, пунктуальность, машину и языки водителя. Никаких торгов: перевозчики не видят цены друг друга.",
    },
    {
      title: "Контроль по этапам",
      text: "Прибытия, погрузка, выгрузка и оповещения о задержках в одном окне. Сообщения перевозчику и водителю переводятся — каждый читает на своём языке.",
    },
    {
      title: "Доставлено",
      text: "Накладная CMR и фото погрузки, выгрузки и повреждений — в карточке рейса. Недельный отчёт по всем рейсам, отчёты в PDF, Excel и CSV.",
    },
  ],
  featuresTitle: "Что вы получаете",
  features: [
    {
      title: "Полуприцепы, контейнеры и срочные перевозки",
      text: "Перецепка полуприцепов между портами, терминалами и клиентами. Контейнерные перевозки 20, 30, 40 и 45 футов с проверкой номера контейнера. Срочные перевозки фургоном или грузовиком.",
    },
    {
      title: "Свои постоянные машины",
      text: "Машину, которая уже возила ваши грузы и чей перевозчик разрешает прямые заказы, можно добавить в постоянные. Отправьте рейс прямо ей или сначала предложите своим машинам.",
    },
    {
      title: "Заказы по почте",
      text: "У компании есть свой адрес, на который можно пересылать письма клиентов с заказами. Текст, PDF или фото можно добавить и самостоятельно. Из заказа получается черновик — без вас ничего не публикуется.",
    },
    {
      title: "Каждый на своём языке",
      text: "Сообщения по рейсу между вами, перевозчиком и водителем переводятся автоматически. Финский экспедитор, эстонский перевозчик и польский водитель понимают друг друга.",
    },
    {
      title: "Проверенные перевозчики",
      text: "Каждого перевозчика проверяют до первого рейса: реестр компаний, лицензия на перевозки и страховка, а каждая машина одобряется отдельно. Значок «Проверен» означает, что финские справки по ответственности заказчика (tilaajavastuu) действительны.",
    },
    {
      title: "API и вебхуки",
      text: "Подключите свою TMS или ERP: REST API и подписанные вебхуки, описание в формате OpenAPI 3.1, ключ — в панели управления. Бесплатно: ни абонентской платы, ни оплаты за запросы.",
    },
  ],
  priceTitle: "Цена",
  priceText:
    "Для экспедитора RAHTIS бесплатен: ни абонентской платы, ни процента с рейсов, ни платы за API. Перевозчик выставляет вам счёт напрямую по цене рейса.",
  faqTitle: "Вопросы и ответы",
  faq: [
    {
      q: "Сколько RAHTIS стоит экспедитору?",
      a: "Нисколько. Ни абонентской платы, ни процента с рейсов, API тоже бесплатен. Абонентскую плату вносят перевозчики — за каждую используемую машину.",
    },
    {
      q: "С кем заключается договор?",
      a: "Напрямую с перевозчиком, который берёт рейс. Перевозчик выставляет вам счёт, RAHTIS не берёт комиссию.",
    },
    {
      q: "Можно ли работать со своими перевозчиками?",
      a: "Да. Машины, которые уже возили ваши грузы, можно добавить в постоянные, если их перевозчик разрешает прямые заказы. Рейс можно отправить прямо одной машине или сначала группе из 2–10 машин, а затем на биржу.",
    },
    {
      q: "Как проверяют участников?",
      a: "Проверяют всех. У перевозчика — реестр компаний, лицензия на перевозки и страховка, а каждую машину одобряет человек. Экспедитора проверяют по финскому торговому реестру; если компания не находится там автоматически, до первой публикации загружаются выписка из реестра и полис страхования ответственности экспедитора. Так перевозчик знает, на кого работает.",
    },
    {
      q: "А если предложений нет или машина отказалась?",
      a: "Если выбранный перевозчик не подтвердит рейс в течение 15 минут или отменит его, вы можете выбрать следующее предложение; если других предложений нет, рейс возвращается на биржу и уходит следующим подходящим машинам. Если предложений нет, вы получаете уведомление и можете поднять цену или отправить рейс напрямую знакомой машине.",
    },
    {
      q: "Можно ли подключить RAHTIS к своей системе?",
      a: "Да. Через REST API вы создаёте рейсы и следите за ними, а подписанные вебхуки сообщают об изменениях статуса. Описание в формате OpenAPI 3.1 — в документации API, ключ создаётся в панели управления.",
    },
  ],
  finalTitle: "Опубликуйте первый рейс",
  finalText:
    "Зарегистрируйте компанию, опубликуйте рейс и выберите предложение. Для экспедитора бесплатно.",
  teaserEyebrow: "Для экспедиторов",
  teaserTitle: "Перевозчики для ваших грузов — бесплатно",
  teaserText:
    "Публикуйте перецепку полуприцепов, контейнеры и срочные перевозки один раз, выбирайте из предложений проверенных перевозчиков и следите за рейсом по этапам. Без комиссии.",
  teaserCta: "Подробнее",
  footerLink: "RAHTIS для экспедиторов",
  serviceType: "Биржа грузов для экспедиторов",
  features_ld: [
    "Перецепка полуприцепов, контейнерные перевозки (20–45 футов) и срочные перевозки",
    "Публикация на биржу, напрямую постоянной машине или сначала своим машинам",
    "Фиксированная цена и до трёх предложений или запрос цены и до десяти",
    "Черновик заказа из письма, PDF или фото",
    "Контроль по этапам, накладная CMR и фото",
    "Автоматический перевод сообщений с перевозчиком и водителем",
    "Недельный отчёт",
    "Бесплатный REST API и подписанные вебхуки",
  ],
};

/* Остальные языки — перевод с финского (смысл) и английского (помощь). */
const ro: LandingCopy = {
  metaTitle: "Case de expediții: transportator pentru fiecare încărcătură",
  metaDescription:
    "Publicați o singură dată o comandă de schimb de semiremorci, de container sau expres, alegeți din oferte un transportator verificat și urmăriți comanda pas cu pas. Gratuit pentru casele de expediții.",
  eyebrow: "RAHTIS pentru casele de expediții",
  title: "Un transportator pentru fiecare încărcătură – gratuit",
  lede: "Publicați o singură dată o comandă de schimb de semiremorci, de container sau expres. Transportatorii aprobați trimit oferte, dumneavoastră alegeți vehiculul și urmăriți comanda pas cu pas. Contractul se încheie direct cu transportatorul, iar RAHTIS nu percepe comision.",
  ctaApply: "Înscrieți-vă în RAHTIS",
  ctaSignIn: "Conectați-vă",
  dayTitle: "Cum decurge o comandă",
  day: [
    {
      title: "Comanda intră",
      text: "Introduceți comanda sau redirecționați către RAHTIS e-mailul, PDF-ul sau fotografia cu comanda clientului. Din ea se creează o ciornă de comandă, pe care o verificați înainte de publicare.",
    },
    {
      title: "Publicați o singură dată",
      text: "Pe bursa de transport, pentru transportatorii cu un vehicul aprobat potrivit, direct către unul dintre vehiculele dumneavoastră de încredere sau mai întâi către 2–10 vehicule proprii și abia apoi pe bursă.",
    },
    {
      title: "Alegeți o ofertă",
      text: "La preț fix pot trimite oferte până la trei transportatori, la o cerere de preț până la zece. Vedeți evaluările, insigna Verificat, numărul de curse, rata de punctualitate, vehiculul și limbile vorbite de șofer. Fără licitație: transportatorii nu văd prețurile celorlalți.",
    },
    {
      title: "Urmăriți fiecare etapă",
      text: "Sosiri, încărcare, descărcare și alerte de întârziere într-o singură vizualizare. Mesajele către transportator și șofer sunt traduse – fiecare citește în limba sa.",
    },
    {
      title: "Livrat",
      text: "Scrisoarea de trăsură CMR și fotografiile de la încărcare, descărcare și ale eventualelor daune sunt atașate comenzii. Un raport săptămânal cu toate comenzile și rapoarte în PDF, Excel și CSV.",
    },
  ],
  featuresTitle: "Ce primiți",
  features: [
    {
      title: "Schimb de semiremorci, containere, expres",
      text: "Schimb de semiremorci între porturi, terminale și clienți. Transport de containere de 20, 30, 40 și 45 ft, cu verificarea numărului containerului. Comenzi expres cu duba sau camionul.",
    },
    {
      title: "Vehiculele dumneavoastră de încredere",
      text: "Un camion care a mai efectuat curse pentru dumneavoastră și al cărui transportator acceptă comenzi directe poate fi adăugat la vehiculele de încredere. Trimiteți-i o comandă direct sau oferiți-o mai întâi vehiculelor proprii.",
    },
    {
      title: "Comenzi din e-mail",
      text: "Firma dumneavoastră primește o adresă proprie, către care redirecționați e-mailurile cu comenzi de la clienți. Puteți și să lipiți textul sau să încărcați un PDF ori o fotografie. Comanda devine ciornă – nimic nu se publică fără dumneavoastră.",
    },
    {
      title: "Fiecare în limba sa",
      text: "Mesajele dintr-o comandă, între dumneavoastră, transportator și șofer, sunt traduse automat. O casă de expediții finlandeză, un transportator estonian și un șofer polonez se înțeleg fără probleme.",
    },
    {
      title: "Transportatori verificați",
      text: "Fiecare transportator este verificat înainte de prima comandă: registrul comerțului, licența de transport și asigurarea, iar fiecare vehicul este aprobat separat. Insigna Verificat arată că rapoartele privind răspunderea contractantului sunt valabile.",
    },
    {
      title: "API și webhookuri",
      text: "Conectați TMS-ul sau ERP-ul dumneavoastră: API REST și webhookuri semnate, descrise în OpenAPI 3.1, cu cheia generată din contul dumneavoastră. Gratuit – fără abonament lunar și fără cost per apel.",
    },
  ],
  priceTitle: "Preț",
  priceText:
    "Pentru casele de expediții, RAHTIS este gratuit: fără abonament lunar, fără procent din comenzi și fără taxă pentru API. Transportatorul vă facturează direct la prețul comenzii.",
  faqTitle: "Întrebări frecvente",
  faq: [
    {
      q: "Cât costă RAHTIS pentru o casă de expediții?",
      a: "Nimic. Fără abonament lunar, fără procent din comenzi, iar API-ul este gratuit. Transportatorii plătesc un abonament lunar pentru fiecare vehicul utilizat.",
    },
    {
      q: "Cu cine se încheie contractul?",
      a: "Direct cu transportatorul care preia comanda. Transportatorul vă facturează, iar RAHTIS nu percepe comision.",
    },
    {
      q: "Pot lucra cu propriii transportatori?",
      a: "Da. Camioanele care au efectuat curse pentru dumneavoastră pot fi adăugate la vehiculele de încredere, dacă transportatorul lor acceptă comenzi directe. Trimiteți o comandă direct unui camion sau mai întâi unui grup de 2–10 camioane și apoi pe bursa de transport.",
    },
    {
      q: "Cum sunt verificate firmele?",
      a: "Fiecare parte este verificată. Transportatorii: registrul comerțului, licența de transport și asigurarea, iar fiecare vehicul este aprobat de o persoană. Casele de expediții sunt căutate în Registrul Comerțului din Finlanda; dacă firma nu este găsită automat acolo, înainte de publicarea primei comenzi se încarcă un extras de registru și asigurarea de răspundere a casei de expediții. Astfel, transportatorul știe pentru cine efectuează cursa.",
    },
    {
      q: "Ce se întâmplă dacă nu vine nicio ofertă sau un camion anulează?",
      a: "Dacă transportatorul ales nu confirmă în 15 minute sau anulează, puteți alege următoarea ofertă; dacă nu există alte oferte, comanda revine pe bursă și ajunge la următoarele vehicule potrivite. Dacă nu vin oferte, primiți o notificare și puteți mări prețul sau trimite comanda direct unui camion cunoscut.",
    },
    {
      q: "Putem conecta RAHTIS la propriul nostru sistem?",
      a: "Da. Prin API-ul REST creați și urmăriți comenzi, iar webhookurile semnate raportează schimbările de stare. API-ul este descris în OpenAPI 3.1 în documentația API, iar cheia se creează din contul dumneavoastră.",
    },
  ],
  finalTitle: "Publicați prima comandă",
  finalText:
    "Înregistrați firma, publicați o comandă și alegeți din oferte. Gratuit pentru casele de expediții.",
  teaserEyebrow: "Pentru casele de expediții",
  teaserTitle: "Transportatori pentru încărcăturile dumneavoastră – gratuit",
  teaserText:
    "Publicați o singură dată comenzi de schimb de semiremorci, de containere și expres, alegeți din ofertele transportatorilor verificați și urmăriți fiecare comandă pas cu pas. Fără comision.",
  teaserCta: "Aflați mai multe",
  footerLink: "RAHTIS pentru casele de expediții",
  serviceType: "Bursă de transport pentru casele de expediții",
  features_ld: [
    "Schimb de semiremorci, transport de containere (20–45 ft) și transport expres",
    "Publicare pe bursa de transport, direct către un vehicul de încredere sau mai întâi către vehiculele proprii",
    "Preț fix cu până la trei oferte sau cerere de preț cu până la zece",
    "Ciornă de comandă din e-mail, PDF sau fotografie",
    "Urmărire pas cu pas, scrisoare de trăsură CMR și fotografii",
    "Mesaje traduse automat cu transportatorul și șoferul",
    "Raport săptămânal",
    "API REST gratuit și webhookuri semnate",
  ],
};

/** Нидерландский (25.11.2026): перевод с английского, обращение на «je». */
const nl: LandingCopy = {
  metaTitle: "Voor expediteurs: een vervoerder voor elke lading",
  metaDescription:
    "Plaats een trailerwissel, containerrit of spoedrit één keer, kies een gecontroleerde vervoerder uit de aanbiedingen en volg de rit stap voor stap. Gratis voor expediteurs.",
  eyebrow: "RAHTIS voor expediteurs",
  title: "Een vervoerder voor elke lading – gratis",
  lede: "Plaats een trailerwissel, containerrit of spoedrit één keer. Goedgekeurde vervoerders doen een aanbieding, jij kiest het voertuig en volgt de rit stap voor stap. De overeenkomst sluit je rechtstreeks met de vervoerder, en RAHTIS rekent geen commissie.",
  ctaApply: "Meld je aan",
  ctaSignIn: "Inloggen",
  dayTitle: "Zo verloopt een rit",
  day: [
    {
      title: "Order binnen",
      text: "Typ de rit in, of stuur de ordermail, pdf of foto van je klant door naar RAHTIS. Er ontstaat een orderconcept dat je controleert voordat je het plaatst.",
    },
    {
      title: "Eén keer plaatsen",
      text: "Op de vrachtbeurs voor vervoerders met een geschikt goedgekeurd voertuig, rechtstreeks naar een van je vaste voertuigen, of eerst naar 2–10 van je eigen voertuigen en pas daarna op de beurs.",
    },
    {
      title: "Kies een aanbieding",
      text: "Bij een vaste prijs kunnen maximaal drie vervoerders een aanbieding doen, bij een prijsaanvraag maximaal tien. Je ziet beoordelingen, het Geverifieerd-label, het aantal ritten, de stiptheid, het voertuig en de talen van de chauffeur. Geen veiling: vervoerders zien elkaars prijzen niet.",
    },
    {
      title: "Volg elke stap",
      text: "Aankomsten, laden, lossen en vertragingsmeldingen in één overzicht. Berichten aan de vervoerder en de chauffeur worden vertaald – iedereen leest in zijn eigen taal.",
    },
    {
      title: "Afgeleverd",
      text: "Vrachtbrief (CMR) en foto’s van laden, lossen en schade bij de rit. Een weekrapport van alle ritten, met rapporten in pdf, Excel en csv.",
    },
  ],
  featuresTitle: "Wat je krijgt",
  features: [
    {
      title: "Trailerwissels, containers, spoed",
      text: "Wissels van opleggers tussen havens, terminals en klanten. Containervervoer in 20, 30, 40 en 45 ft, met controle van het containernummer. Spoedritten met bestelwagen of vrachtwagen.",
    },
    {
      title: "Je vaste voertuigen",
      text: "Een vrachtwagen die al voor je heeft gereden, en waarvan de vervoerder directe orders toestaat, voeg je toe aan je vaste voertuigen. Stuur een rit er rechtstreeks naartoe, of bied hem eerst aan je eigen voertuigen aan.",
    },
    {
      title: "Orders uit je mail",
      text: "Je bedrijf krijgt een eigen adres waar je ordermails van klanten naartoe doorstuurt. Je kunt ook tekst plakken of een pdf of foto uploaden. De order wordt een concept – zonder jou wordt niets geplaatst.",
    },
    {
      title: "Iedereen in zijn eigen taal",
      text: "Berichten over een rit tussen jou, de vervoerder en de chauffeur worden automatisch vertaald. Een Finse expediteur, een Estse vervoerder en een Poolse chauffeur begrijpen elkaar.",
    },
    {
      title: "Gecontroleerde vervoerders",
      text: "Elke vervoerder wordt vóór de eerste rit gecontroleerd: handelsregister, vergunning en verzekering, en elk voertuig wordt apart goedgekeurd. Het Geverifieerd-label laat zien dat de Finse rapporten over opdrachtgeversaansprakelijkheid (tilaajavastuu) geldig zijn.",
    },
    {
      title: "API en webhooks",
      text: "Koppel je TMS of ERP: REST API en ondertekende webhooks, beschreven in OpenAPI 3.1, sleutel uit je dashboard. Gratis – geen maandbedrag en geen prijs per call.",
    },
  ],
  priceTitle: "Prijs",
  priceText:
    "Voor expediteurs is RAHTIS gratis: geen maandbedrag, geen percentage op ritten en geen kosten voor de API. De vervoerder factureert je rechtstreeks tegen de ritprijs.",
  faqTitle: "Veelgestelde vragen",
  faq: [
    {
      q: "Wat kost RAHTIS een expediteur?",
      a: "Niets. Geen maandbedrag, geen percentage op ritten, en de API is gratis. Vervoerders betalen een maandbedrag per voertuig in gebruik.",
    },
    {
      q: "Met wie sluit ik de overeenkomst?",
      a: "Rechtstreeks met de vervoerder die de rit aanneemt. De vervoerder factureert jou, en RAHTIS rekent geen commissie.",
    },
    {
      q: "Kan ik mijn eigen vervoerders gebruiken?",
      a: "Ja. Vrachtwagens die voor je hebben gereden, voeg je toe aan je vaste voertuigen als hun vervoerder directe orders toestaat. Stuur een rit rechtstreeks naar één vrachtwagen, of eerst naar een groep van 2–10 vrachtwagens en daarna naar de vrachtbeurs.",
    },
    {
      q: "Hoe worden bedrijven gecontroleerd?",
      a: "Elke partij wordt gecontroleerd. Vervoerders: handelsregister, vergunning en verzekering, en elk voertuig wordt door een mens goedgekeurd. Expediteurs worden opgezocht in het Finse handelsregister; wordt het bedrijf daar niet automatisch gevonden, dan upload je vóór je eerste rit een uittreksel uit het register en de aansprakelijkheidsverzekering van de expediteur. Zo weet de vervoerder voor wie hij rijdt.",
    },
    {
      q: "En als niemand een aanbieding doet of een vrachtwagen annuleert?",
      a: "Bevestigt de gekozen vervoerder niet binnen 15 minuten of annuleert hij, dan kun je de volgende aanbieding kiezen; zijn er geen andere aanbiedingen, dan gaat de rit terug naar de beurs en naar de volgende geschikte voertuigen. Komen er geen aanbiedingen, dan krijg je een melding en kun je de prijs verhogen of de rit rechtstreeks naar een bekende vrachtwagen sturen.",
    },
    {
      q: "Kan ik RAHTIS koppelen aan ons eigen systeem?",
      a: "Ja. Met de REST API maak en volg je ritten, en ondertekende webhooks melden statuswijzigingen. De API is beschreven in OpenAPI 3.1 in de API-documentatie, en de sleutel maak je aan in je dashboard.",
    },
  ],
  finalTitle: "Plaats je eerste rit",
  finalText:
    "Registreer je bedrijf, plaats een rit en kies uit de aanbiedingen. Gratis voor expediteurs.",
  teaserEyebrow: "Voor expediteurs",
  teaserTitle: "Vervoerders voor je ladingen – gratis",
  teaserText:
    "Plaats trailerwissels, containers en spoedritten één keer, kies uit aanbiedingen van gecontroleerde vervoerders en volg elke rit stap voor stap. Geen commissie.",
  teaserCta: "Lees meer",
  footerLink: "RAHTIS voor expediteurs",
  serviceType: "Vrachtbeurs voor expediteurs",
  features_ld: [
    "Trailerwissels, containervervoer (20–45 ft) en spoedvervoer",
    "Plaatsen op de vrachtbeurs, rechtstreeks naar een vast voertuig of eerst naar je eigen voertuigen",
    "Vaste prijs met maximaal drie aanbiedingen of prijsaanvraag met maximaal tien offertes",
    "Orderconcept uit e-mail, pdf of foto",
    "Stap-voor-stap tracking, vrachtbrief (CMR) en foto’s",
    "Automatisch vertaalde berichten met de vervoerder en de chauffeur",
    "Weekrapport",
    "Gratis REST API en ondertekende webhooks",
  ],
};

/** Французский (25.11.2026): перевод с английского, обращение на «vous». */
const fr: LandingCopy = {
  metaTitle: "Transitaires : un transporteur pour chaque chargement",
  metaDescription:
    "Publiez une seule fois un échange de remorque, un transport de conteneur ou une course express, choisissez un transporteur vérifié parmi les offres et suivez la course étape par étape. Gratuit pour les transitaires.",
  eyebrow: "RAHTIS pour les transitaires",
  title: "Un transporteur pour chaque chargement – gratuitement",
  lede: "Publiez une seule fois un échange de remorque, un transport de conteneur ou une course express. Des transporteurs approuvés vous font des offres, vous choisissez le véhicule et suivez la course étape par étape. Le contrat est conclu directement avec le transporteur, et RAHTIS ne prend aucune commission.",
  ctaApply: "Rejoindre RAHTIS",
  ctaSignIn: "Se connecter",
  dayTitle: "Le déroulement d’une course",
  day: [
    {
      title: "La commande arrive",
      text: "Saisissez la course, ou transférez à RAHTIS l’e-mail de commande, le PDF ou la photo de votre client. Elle devient un brouillon de commande que vous vérifiez avant publication.",
    },
    {
      title: "Une seule publication",
      text: "Sur la bourse de fret pour les transporteurs disposant d’un véhicule approuvé adapté, directement à l’un de vos véhicules habituels, ou d’abord à 2 à 10 de vos propres véhicules, puis seulement sur la bourse.",
    },
    {
      title: "Choisissez une offre",
      text: "À prix fixe, jusqu’à trois transporteurs peuvent faire une offre ; sur une demande de prix, jusqu’à dix. Vous voyez les évaluations, le badge Vérifié, le nombre de courses, la ponctualité, le véhicule et les langues du chauffeur. Pas d’enchères : les transporteurs ne voient pas les prix des autres.",
    },
    {
      title: "Suivez chaque étape",
      text: "Arrivées, chargement, déchargement et alertes de retard dans une seule vue. Les messages au transporteur et au chauffeur sont traduits – chacun lit dans sa propre langue.",
    },
    {
      title: "Livré",
      text: "Lettre de voiture (CMR) et photos de chargement, de déchargement et des dommages jointes à la course. Un rapport hebdomadaire de toutes les courses, et des rapports en PDF, Excel et CSV.",
    },
  ],
  featuresTitle: "Ce que vous obtenez",
  features: [
    {
      title: "Échanges de remorque, conteneurs, express",
      text: "Échanges de semi-remorques entre ports, terminaux et clients. Transport de conteneurs de 20, 30, 40 et 45 pieds, avec contrôle du numéro de conteneur. Courses express en fourgon ou en camion.",
    },
    {
      title: "Vos véhicules habituels",
      text: "Un camion qui a déjà roulé pour vous, et dont le transporteur accepte les commandes directes, peut être ajouté à vos véhicules habituels. Envoyez-lui une course directement, ou proposez-la d’abord à vos propres véhicules.",
    },
    {
      title: "Commandes par e-mail",
      text: "Votre entreprise reçoit sa propre adresse, vers laquelle vous transférez les e-mails de commande de vos clients. Vous pouvez aussi coller du texte ou importer un PDF ou une photo. La commande devient un brouillon – rien n’est publié sans vous.",
    },
    {
      title: "Chacun dans sa langue",
      text: "Les messages d’une course entre vous, le transporteur et le chauffeur sont traduits automatiquement. Un transitaire finlandais, un transporteur estonien et un chauffeur polonais se comprennent.",
    },
    {
      title: "Transporteurs vérifiés",
      text: "Chaque transporteur est vérifié avant sa première course : registre du commerce, licence de transport et assurance, et chaque véhicule est approuvé séparément. Le badge Vérifié indique que les attestations finlandaises de responsabilité du donneur d’ordre (tilaajavastuu) sont valides.",
    },
    {
      title: "API et webhooks",
      text: "Connectez votre TMS ou votre ERP : API REST et webhooks signés, décrits en OpenAPI 3.1, clé depuis votre tableau de bord. Gratuit – ni abonnement mensuel ni prix par appel.",
    },
  ],
  priceTitle: "Prix",
  priceText:
    "Pour les transitaires, RAHTIS est gratuit : pas d’abonnement mensuel, pas de pourcentage sur les courses et pas de frais pour l’API. Le transporteur vous facture directement au prix de la course.",
  faqTitle: "Questions fréquentes",
  faq: [
    {
      q: "Combien coûte RAHTIS pour un transitaire ?",
      a: "Rien. Pas d’abonnement mensuel, pas de pourcentage sur les courses, et l’API est gratuite. Ce sont les transporteurs qui paient un abonnement mensuel par véhicule utilisé.",
    },
    {
      q: "Avec qui le contrat est-il conclu ?",
      a: "Directement avec le transporteur qui accepte la course. Le transporteur vous facture, et RAHTIS ne prend aucune commission.",
    },
    {
      q: "Puis-je travailler avec mes propres transporteurs ?",
      a: "Oui. Les camions qui ont roulé pour vous peuvent être ajoutés à vos véhicules habituels si leur transporteur accepte les commandes directes. Envoyez une course directement à un camion, ou d’abord à un groupe de 2 à 10 camions, puis sur la bourse de fret.",
    },
    {
      q: "Comment les entreprises sont-elles vérifiées ?",
      a: "Chaque partie est vérifiée. Transporteurs : registre du commerce, licence de transport et assurance, et chaque véhicule est approuvé par une personne. Les transitaires sont recherchés dans le registre du commerce finlandais ; si l’entreprise n’y est pas trouvée automatiquement, un extrait de registre et l’assurance responsabilité du transitaire sont téléversés avant la publication de la première course. Ainsi, le transporteur sait pour qui il roule.",
    },
    {
      q: "Et si personne ne fait d’offre ou qu’un camion annule ?",
      a: "Si le transporteur choisi ne confirme pas dans les 15 minutes ou annule, vous pouvez choisir l’offre suivante ; s’il n’y a pas d’autre offre, la course retourne sur la bourse et passe aux véhicules adaptés suivants. Si aucune offre n’arrive, vous recevez une notification et pouvez augmenter le prix ou envoyer la course directement à un camion que vous connaissez.",
    },
    {
      q: "Peut-on connecter RAHTIS à notre propre système ?",
      a: "Oui. Avec l’API REST, vous créez et suivez des courses, et des webhooks signés signalent les changements de statut. L’API est décrite en OpenAPI 3.1 dans la documentation API, et la clé se crée dans votre tableau de bord.",
    },
  ],
  finalTitle: "Publiez votre première course",
  finalText:
    "Inscrivez votre entreprise, publiez une course et choisissez parmi les offres. Gratuit pour les transitaires.",
  teaserEyebrow: "Pour les transitaires",
  teaserTitle: "Des transporteurs pour vos chargements – gratuitement",
  teaserText:
    "Publiez une seule fois échanges de remorque, conteneurs et courses express, choisissez parmi les offres de transporteurs vérifiés et suivez chaque course étape par étape. Sans commission.",
  teaserCta: "En savoir plus",
  footerLink: "RAHTIS pour les transitaires",
  serviceType: "Bourse de fret pour les transitaires",
  features_ld: [
    "Échanges de remorque, transport de conteneurs (20–45 ft) et transport express",
    "Publication sur la bourse de fret, directement à un véhicule habituel ou d’abord à vos propres véhicules",
    "Prix fixe avec jusqu’à trois offres, ou demande de prix avec jusqu’à dix",
    "Brouillon de commande à partir d’un e-mail, d’un PDF ou d’une photo",
    "Suivi étape par étape, lettre de voiture (CMR) et photos",
    "Messages traduits automatiquement avec le transporteur et le chauffeur",
    "Rapport hebdomadaire",
    "API REST gratuite et webhooks signés",
  ],
};

const cs: LandingCopy = {
  metaTitle: "Pro speditéry: dopravce pro každý náklad",
  metaDescription:
    "Zadejte výměnu návěsu, kontejner nebo expres jednou, vyberte prověřeného dopravce z nabídek a sledujte přepravu krok za krokem. Pro speditéry zdarma.",
  eyebrow: "RAHTIS pro speditéry",
  title: "Dopravce pro každý náklad – zdarma",
  lede: "Zadejte výměnu návěsu, kontejnerovou nebo expresní přepravu jen jednou. Schválení dopravci pošlou nabídky, vy vyberete vozidlo a sledujete přepravu krok za krokem. Smlouvu uzavíráte přímo s dopravcem a RAHTIS si nebere žádnou provizi.",
  ctaApply: "Připojit se k RAHTIS",
  ctaSignIn: "Přihlásit se",
  dayTitle: "Jak probíhá přeprava",
  day: [
    {
      title: "Přijetí zakázky",
      text: "Zakázku napište, nebo do RAHTIS přepošlete e-mail, PDF či fotku objednávky od zákazníka. Vznikne z ní koncept zakázky, který před zveřejněním zkontrolujete.",
    },
    {
      title: "Zveřejnění jednou",
      text: "Na burzu nákladů dopravcům s vhodným schváleným vozidlem, přímo jednomu z vašich stálých vozidel, nebo nejdřív 2–10 vašim vlastním vozidlům a teprve potom na burzu.",
    },
    {
      title: "Výběr nabídky",
      text: "Při pevné ceně mohou nabídnout až tři dopravci, při poptávce ceny až deset dopravců uvede svou cenu. Vidíte hodnocení, odznak Ověřeno, počet jízd, dochvilnost, vozidlo a jazyky řidiče. Žádná aukce: dopravci nevidí ceny ostatních.",
    },
    {
      title: "Sledování každého kroku",
      text: "Příjezdy, nakládka, vykládka a upozornění na zpoždění v jednom přehledu. Zprávy dopravci a řidiči se překládají – každý čte ve svém jazyce.",
    },
    {
      title: "Doručeno",
      text: "Nákladní list CMR a fotky z nakládky, vykládky a poškození přímo u přepravy. Týdenní report všech přeprav a výkazy v PDF, Excelu a CSV.",
    },
  ],
  featuresTitle: "Co získáte",
  features: [
    {
      title: "Výměny návěsů, kontejnery, expres",
      text: "Výměny návěsů mezi přístavy, terminály a zákazníky. Kontejnerová přeprava 20, 30, 40 a 45 stop s kontrolou čísla kontejneru. Expresní přepravy dodávkou nebo nákladním vozidlem.",
    },
    {
      title: "Vaše stálá vozidla",
      text: "Kamion, který už pro vás jezdil a jehož dopravce povoluje přímé zakázky, si můžete přidat mezi stálá vozidla. Pošlete mu přepravu přímo, nebo ji nabídněte nejdřív svým vlastním vozidlům.",
    },
    {
      title: "Zakázky z e-mailu",
      text: "Vaše firma dostane vlastní adresu, na kterou přeposíláte e-maily s objednávkami od zákazníků. Můžete také vložit text nebo nahrát PDF či fotku. Z objednávky vznikne koncept – bez vás se nic nezveřejní.",
    },
    {
      title: "Každý ve svém jazyce",
      text: "Zprávy k přepravě mezi vámi, dopravcem a řidičem se automaticky překládají. Finský speditér, estonský dopravce a polský řidič si rozumí.",
    },
    {
      title: "Prověření dopravci",
      text: "Každý dopravce je před první přepravou prověřen: obchodní rejstřík, licence k silniční dopravě a pojištění, a každé vozidlo se schvaluje zvlášť. Odznak Ověřeno ukazuje, že doklady podle finského zákona o odpovědnosti objednatele jsou platné.",
    },
    {
      title: "API a webhooky",
      text: "Propojte svůj TMS nebo ERP: REST API a podepsané webhooky, popsané v OpenAPI 3.1, klíč najdete v přehledu. Zdarma – bez měsíčního poplatku a bez ceny za volání.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Pro speditéry je RAHTIS zdarma: žádný měsíční poplatek, žádná procenta z přeprav a žádný poplatek za API. Dopravce vám fakturuje přímo cenu přepravy.",
  faqTitle: "Časté dotazy",
  faq: [
    {
      q: "Kolik RAHTIS stojí speditéra?",
      a: "Nic. Žádný měsíční poplatek, žádná procenta z přeprav a API je zdarma. Dopravci platí měsíční poplatek za každé používané vozidlo.",
    },
    {
      q: "S kým uzavírám smlouvu?",
      a: "Přímo s dopravcem, který přepravu převezme. Dopravce vám vystaví fakturu a RAHTIS si nebere žádnou provizi.",
    },
    {
      q: "Mohu využívat své vlastní dopravce?",
      a: "Ano. Kamiony, které pro vás jezdily, můžete přidat mezi stálá vozidla, pokud jejich dopravce povoluje přímé zakázky. Pošlete přepravu přímo jednomu kamionu, nebo nejdřív skupině 2–10 kamionů a potom na burzu nákladů.",
    },
    {
      q: "Jak se firmy prověřují?",
      a: "Prověřuje se každá strana. Dopravci: obchodní rejstřík, licence k silniční dopravě a pojištění, a každé vozidlo schvaluje člověk. Speditéři se ověřují ve finském obchodním rejstříku; pokud tam firma automaticky dohledána není, nahraje před zveřejněním první přepravy výpis z rejstříku a pojištění odpovědnosti speditéra. Dopravce tak ví, pro koho jede.",
    },
    {
      q: "Co když nikdo nenabídne nebo kamion zruší?",
      a: "Pokud vybraný dopravce do 15 minut nepotvrdí nebo zruší, můžete vybrat další nabídku; když jiné nabídky nejsou, přeprava se vrátí na burzu a jde dalším vhodným vozidlům. Pokud nepřijdou žádné nabídky, dostanete upozornění a můžete zvýšit cenu nebo poslat přepravu přímo kamionu, který znáte.",
    },
    {
      q: "Mohu RAHTIS propojit s naším systémem?",
      a: "Ano. Přes REST API přepravy vytváříte a sledujete, podepsané webhooky hlásí změny stavu. API je popsané v OpenAPI 3.1 v dokumentaci API a klíč si vytvoříte v přehledu.",
    },
  ],
  finalTitle: "Zveřejněte svou první přepravu",
  finalText:
    "Zaregistrujte firmu, zveřejněte přepravu a vyberte z nabídek. Pro speditéry zdarma.",
  teaserEyebrow: "Pro speditéry",
  teaserTitle: "Dopravci pro vaše náklady – zdarma",
  teaserText:
    "Zadejte výměny návěsů, kontejnery a expresní přepravy jednou, vyberte z nabídek prověřených dopravců a sledujte každou přepravu krok za krokem. Bez provize.",
  teaserCta: "Více informací",
  footerLink: "RAHTIS pro speditéry",
  serviceType: "Burza nákladů pro speditéry",
  features_ld: [
    "Výměny návěsů, kontejnerová přeprava (20–45 stop) a expresní přeprava",
    "Zveřejnění na burze nákladů, přímo stálému vozidlu nebo nejdřív vlastním vozidlům",
    "Pevná cena s až třemi nabídkami, nebo poptávka ceny s až deseti",
    "Koncept zakázky z e-mailu, PDF nebo fotky",
    "Sledování krok za krokem, nákladní list CMR a fotky",
    "Automaticky překládané zprávy s dopravcem a řidičem",
    "Týdenní report",
    "Bezplatné REST API a podepsané webhooky",
  ],
};

const es: LandingCopy = {
  metaTitle: "Para transitarios: un transportista para cada carga",
  metaDescription:
    "Publique un intercambio de semirremolque, un contenedor o un envío urgente una sola vez, elija un transportista verificado entre las ofertas y siga el servicio paso a paso. Gratis para transitarios.",
  eyebrow: "RAHTIS para transitarios",
  title: "Un transportista para cada carga – gratis",
  lede: "Publique un intercambio de semirremolque, un transporte de contenedor o un envío urgente una sola vez. Los transportistas aprobados hacen ofertas, usted elige el vehículo y sigue el servicio paso a paso. El acuerdo se cierra directamente con el transportista y RAHTIS no cobra comisión.",
  ctaApply: "Únase a RAHTIS",
  ctaSignIn: "Iniciar sesión",
  dayTitle: "Cómo funciona un servicio",
  day: [
    {
      title: "Entrada del pedido",
      text: "Escriba el servicio o reenvíe a RAHTIS el correo, el PDF o la foto del pedido del cliente. Se convierte en un borrador de pedido que usted revisa antes de publicarlo.",
    },
    {
      title: "Publicar una vez",
      text: "En la bolsa de cargas para transportistas con un vehículo aprobado adecuado, directamente a uno de sus vehículos habituales, o primero a 2–10 de sus propios vehículos y solo después a la bolsa.",
    },
    {
      title: "Elegir una oferta",
      text: "Con precio fijo pueden ofertar hasta tres transportistas; en una solicitud de presupuesto, hasta diez indican su precio. Usted ve las valoraciones, el distintivo Verificado, los viajes, la puntualidad, el vehículo y los idiomas del conductor. Sin subasta: los transportistas no ven los precios de los demás.",
    },
    {
      title: "Seguir cada paso",
      text: "Llegadas, carga, descarga y avisos de retraso en una sola vista. Los mensajes al transportista y al conductor se traducen: cada uno lee en su propio idioma.",
    },
    {
      title: "Entregado",
      text: "Carta de porte (CMR) y fotos de carga, descarga y daños en el propio servicio. Un informe semanal de todos los servicios, con informes en PDF, Excel y CSV.",
    },
  ],
  featuresTitle: "Qué obtiene",
  features: [
    {
      title: "Intercambios de semirremolque, contenedores, urgentes",
      text: "Intercambios de semirremolques entre puertos, terminales y clientes. Transporte de contenedores de 20, 30, 40 y 45 pies, con comprobación del número de contenedor. Envíos urgentes en furgoneta o camión.",
    },
    {
      title: "Sus vehículos habituales",
      text: "Un camión que ya ha trabajado para usted, y cuyo transportista permite pedidos directos, puede añadirse a sus vehículos habituales. Envíele un servicio directamente u ofrézcalo primero a sus propios vehículos.",
    },
    {
      title: "Pedidos desde el correo",
      text: "Su empresa recibe una dirección propia a la que reenviar los correos de pedido de sus clientes. También puede pegar texto o subir un PDF o una foto. El pedido se convierte en un borrador: no se publica nada sin usted.",
    },
    {
      title: "Cada uno en su idioma",
      text: "Los mensajes de un servicio entre usted, el transportista y el conductor se traducen automáticamente. Un transitario finlandés, un transportista estonio y un conductor polaco se entienden.",
    },
    {
      title: "Transportistas verificados",
      text: "Cada transportista se verifica antes de su primer servicio: registro mercantil, licencia de transporte y seguro, y cada vehículo se aprueba por separado. El distintivo Verificado indica que los certificados exigidos por la ley finlandesa de responsabilidad del contratante están vigentes.",
    },
    {
      title: "API y webhooks",
      text: "Conecte su TMS o ERP: API REST y webhooks firmados, descritos en OpenAPI 3.1, con la clave en su panel. Gratis: sin cuota mensual ni precio por llamada.",
    },
  ],
  priceTitle: "Precio",
  priceText:
    "Para los transitarios, RAHTIS es gratis: sin cuota mensual, sin porcentaje sobre los servicios y sin coste por la API. El transportista le factura directamente el precio del servicio.",
  faqTitle: "Preguntas frecuentes",
  faq: [
    {
      q: "¿Cuánto le cuesta RAHTIS a un transitario?",
      a: "Nada. Sin cuota mensual, sin porcentaje sobre los servicios, y la API es gratuita. Los transportistas pagan una cuota mensual por cada vehículo en uso.",
    },
    {
      q: "¿Con quién se cierra el acuerdo?",
      a: "Directamente con el transportista que acepta el servicio. El transportista le factura a usted y RAHTIS no cobra comisión.",
    },
    {
      q: "¿Puedo trabajar con mis propios transportistas?",
      a: "Sí. Los camiones que han trabajado para usted pueden añadirse a sus vehículos habituales si su transportista permite pedidos directos. Envíe un servicio directamente a un camión, o primero a un grupo de 2–10 camiones y después a la bolsa de cargas.",
    },
    {
      q: "¿Cómo se verifican las empresas?",
      a: "Se verifica a todas las partes. Transportistas: registro mercantil, licencia de transporte y seguro, y una persona aprueba cada vehículo. Los transitarios se buscan en el Registro Mercantil finlandés; si la empresa no aparece allí automáticamente, antes de publicar el primer servicio se sube un extracto del registro y el seguro de responsabilidad civil del transitario. Así el transportista sabe para quién trabaja.",
    },
    {
      q: "¿Y si nadie hace ofertas o un camión cancela?",
      a: "Si el transportista elegido no confirma en 15 minutos o cancela, puede elegir la siguiente oferta; si no hay más ofertas, el servicio vuelve a la bolsa y pasa a los siguientes vehículos adecuados. Si no llega ninguna oferta, recibe un aviso y puede subir el precio o enviar el servicio directamente a un camión que conozca.",
    },
    {
      q: "¿Puedo conectar RAHTIS a nuestro propio sistema?",
      a: "Sí. Con la API REST crea y sigue servicios, y los webhooks firmados notifican los cambios de estado. La API está descrita en OpenAPI 3.1 en la documentación de la API, y la clave se crea en su panel.",
    },
  ],
  finalTitle: "Publique su primer servicio",
  finalText:
    "Registre su empresa, publique un servicio y elija entre las ofertas. Gratis para transitarios.",
  teaserEyebrow: "Para transitarios",
  teaserTitle: "Transportistas para sus cargas – gratis",
  teaserText:
    "Publique intercambios de semirremolque, contenedores y envíos urgentes una sola vez, elija entre las ofertas de transportistas verificados y siga cada servicio paso a paso. Sin comisión.",
  teaserCta: "Más información",
  footerLink: "RAHTIS para transitarios",
  serviceType: "Bolsa de cargas para transitarios",
  features_ld: [
    "Intercambios de semirremolque, transporte de contenedores (20–45 pies) y transporte urgente",
    "Publicación en la bolsa de cargas, directamente a un vehículo habitual o primero a sus propios vehículos",
    "Precio fijo con hasta tres ofertas, o solicitud de presupuesto con hasta diez",
    "Borrador de pedido desde correo, PDF o foto",
    "Seguimiento paso a paso, carta de porte (CMR) y fotos",
    "Mensajes traducidos automáticamente con el transportista y el conductor",
    "Informe semanal",
    "API REST y webhooks firmados gratuitos",
  ],
};

const it: LandingCopy = {
  metaTitle: "Per spedizionieri: un vettore per ogni carico",
  metaDescription:
    "Pubblica una sola volta uno scambio di semirimorchio, un container o un trasporto espresso, scegli un vettore verificato tra le offerte e segui il trasporto passo dopo passo. Gratis per gli spedizionieri.",
  eyebrow: "RAHTIS per spedizionieri",
  title: "Un vettore per ogni carico – gratis",
  lede: "Pubblica una sola volta uno scambio di semirimorchio, un trasporto container o un espresso. I vettori approvati fanno offerte, tu scegli il mezzo e segui il trasporto passo dopo passo. Il contratto si stipula direttamente con il vettore e RAHTIS non prende commissioni.",
  ctaApply: "Unisciti a RAHTIS",
  ctaSignIn: "Accedi",
  dayTitle: "Come funziona un trasporto",
  day: [
    {
      title: "Arriva l’ordine",
      text: "Scrivi il trasporto oppure inoltra a RAHTIS l’e-mail, il PDF o la foto dell’ordine del cliente. Diventa una bozza d’ordine che controlli prima di pubblicarla.",
    },
    {
      title: "Pubblica una volta",
      text: "Sulla borsa carichi per i vettori con un mezzo approvato adatto, direttamente a uno dei tuoi mezzi abituali, oppure prima a 2–10 dei tuoi mezzi e solo dopo sulla borsa.",
    },
    {
      title: "Scegli un’offerta",
      text: "A prezzo fisso possono offrire fino a tre vettori; su richiesta di preventivo fino a dieci indicano il proprio prezzo. Vedi valutazioni, il badge Verificato, viaggi, puntualità, il mezzo e le lingue dell’autista. Nessuna asta: i vettori non vedono i prezzi degli altri.",
    },
    {
      title: "Segui ogni fase",
      text: "Arrivi, carico, scarico e avvisi di ritardo in un’unica vista. I messaggi al vettore e all’autista vengono tradotti: ognuno legge nella propria lingua.",
    },
    {
      title: "Consegnato",
      text: "Lettera di vettura (CMR) e foto di carico, scarico e danni sul trasporto. Un report settimanale di tutti i trasporti, con report in PDF, Excel e CSV.",
    },
  ],
  featuresTitle: "Cosa ottieni",
  features: [
    {
      title: "Scambi di semirimorchio, container, espresso",
      text: "Scambi di semirimorchi tra porti, terminal e clienti. Trasporto container da 20, 30, 40 e 45 piedi, con controllo del numero del container. Trasporti espressi con furgone o camion.",
    },
    {
      title: "I tuoi mezzi abituali",
      text: "Un camion che ha già lavorato per te, e il cui vettore consente ordini diretti, può essere aggiunto ai tuoi mezzi abituali. Inviagli un trasporto direttamente o offrilo prima ai tuoi mezzi.",
    },
    {
      title: "Ordini dall’e-mail",
      text: "La tua azienda riceve un indirizzo dedicato a cui inoltrare le e-mail d’ordine dei clienti. Puoi anche incollare un testo o caricare un PDF o una foto. L’ordine diventa una bozza: senza di te non si pubblica nulla.",
    },
    {
      title: "Ognuno nella propria lingua",
      text: "I messaggi di un trasporto tra te, il vettore e l’autista vengono tradotti automaticamente. Uno spedizioniere finlandese, un vettore estone e un autista polacco si capiscono.",
    },
    {
      title: "Vettori verificati",
      text: "Ogni vettore viene verificato prima del primo trasporto: registro delle imprese, licenza di trasporto e assicurazione, e ogni mezzo viene approvato separatamente. Il badge Verificato indica che i documenti richiesti dalla legge finlandese sulla responsabilità del committente sono validi.",
    },
    {
      title: "API e webhook",
      text: "Collega il tuo TMS o ERP: API REST e webhook firmati, descritti in OpenAPI 3.1, chiave dalla tua dashboard. Gratis: nessun canone mensile e nessun costo per chiamata.",
    },
  ],
  priceTitle: "Prezzo",
  priceText:
    "Per gli spedizionieri RAHTIS è gratuito: nessun canone mensile, nessuna percentuale sui trasporti e nessun costo per l’API. Il vettore ti fattura direttamente il prezzo del trasporto.",
  faqTitle: "Domande frequenti",
  faq: [
    {
      q: "Quanto costa RAHTIS a uno spedizioniere?",
      a: "Niente. Nessun canone mensile, nessuna percentuale sui trasporti, e l’API è gratuita. I vettori pagano un canone mensile per ogni mezzo in uso.",
    },
    {
      q: "Con chi si stipula il contratto?",
      a: "Direttamente con il vettore che accetta il trasporto. Il vettore ti fattura e RAHTIS non prende commissioni.",
    },
    {
      q: "Posso usare i miei vettori?",
      a: "Sì. I camion che hanno lavorato per te possono essere aggiunti ai tuoi mezzi abituali, se il loro vettore consente ordini diretti. Invia un trasporto direttamente a un camion, oppure prima a un gruppo di 2–10 camion e poi alla borsa carichi.",
    },
    {
      q: "Come vengono verificate le aziende?",
      a: "Ogni parte viene verificata. Vettori: registro delle imprese, licenza di trasporto e assicurazione, e una persona approva ogni mezzo. Gli spedizionieri vengono cercati nel Registro delle imprese finlandese; se l’azienda non viene trovata automaticamente, prima di pubblicare il primo trasporto carica una visura camerale e l’assicurazione di responsabilità dello spedizioniere. Così il vettore sa per chi lavora.",
    },
    {
      q: "E se nessuno fa offerte o un camion annulla?",
      a: "Se il vettore scelto non conferma entro 15 minuti o annulla, puoi scegliere l’offerta successiva; se non ci sono altre offerte, il trasporto torna sulla borsa e passa ai mezzi adatti successivi. Se non arrivano offerte, ricevi un avviso e puoi alzare il prezzo o inviare il trasporto direttamente a un camion che conosci.",
    },
    {
      q: "Posso collegare RAHTIS al nostro sistema?",
      a: "Sì. Con l’API REST crei e segui i trasporti, e i webhook firmati segnalano i cambi di stato. L’API è descritta in OpenAPI 3.1 nella documentazione API, e la chiave si crea nella tua dashboard.",
    },
  ],
  finalTitle: "Pubblica il tuo primo trasporto",
  finalText:
    "Registra la tua azienda, pubblica un trasporto e scegli tra le offerte. Gratis per gli spedizionieri.",
  teaserEyebrow: "Per spedizionieri",
  teaserTitle: "Vettori per i tuoi carichi – gratis",
  teaserText:
    "Pubblica una sola volta scambi di semirimorchio, container e trasporti espressi, scegli tra le offerte di vettori verificati e segui ogni trasporto passo dopo passo. Senza commissioni.",
  teaserCta: "Scopri di più",
  footerLink: "RAHTIS per spedizionieri",
  serviceType: "Borsa carichi per spedizionieri",
  features_ld: [
    "Scambi di semirimorchio, trasporto container (20–45 piedi) e trasporto espresso",
    "Pubblicazione sulla borsa carichi, direttamente a un mezzo abituale o prima ai propri mezzi",
    "Prezzo fisso con fino a tre offerte, o richiesta di preventivo con fino a dieci",
    "Bozza d’ordine da e-mail, PDF o foto",
    "Monitoraggio passo dopo passo, lettera di vettura (CMR) e foto",
    "Messaggi tradotti automaticamente con il vettore e l’autista",
    "Report settimanale",
    "API REST e webhook firmati gratuiti",
  ],
};

const pt: LandingCopy = {
  metaTitle: "Para transitários: um transportador para cada carga",
  metaDescription:
    "Publique uma troca de semirreboque, um contentor ou um serviço expresso uma só vez, escolha um transportador verificado entre as propostas e acompanhe o serviço passo a passo. Gratuito para transitários.",
  eyebrow: "RAHTIS para transitários",
  title: "Um transportador para cada carga – grátis",
  lede: "Publique uma troca de semirreboque, um transporte de contentor ou um serviço expresso uma só vez. Os transportadores aprovados fazem propostas, escolhe o veículo e acompanha o serviço passo a passo. O acordo é feito diretamente com o transportador e a RAHTIS não cobra comissão.",
  ctaApply: "Aderir à RAHTIS",
  ctaSignIn: "Iniciar sessão",
  dayTitle: "Como funciona um serviço",
  day: [
    {
      title: "Entrada da encomenda",
      text: "Escreva o serviço ou reencaminhe para a RAHTIS o e-mail, o PDF ou a fotografia da encomenda do cliente. Passa a ser um rascunho de encomenda que verifica antes de publicar.",
    },
    {
      title: "Publicar uma vez",
      text: "Na bolsa de cargas para transportadores com um veículo aprovado adequado, diretamente para um dos seus veículos habituais, ou primeiro para 2–10 dos seus próprios veículos e só depois para a bolsa.",
    },
    {
      title: "Escolher uma proposta",
      text: "Com preço fixo podem propor até três transportadores; num pedido de orçamento, até dez indicam o seu preço. Vê avaliações, o selo Verificado, viagens, pontualidade, o veículo e as línguas do motorista. Sem leilão: os transportadores não veem os preços uns dos outros.",
    },
    {
      title: "Acompanhar cada passo",
      text: "Chegadas, carga, descarga e alertas de atraso numa só vista. As mensagens para o transportador e o motorista são traduzidas – cada um lê na sua própria língua.",
    },
    {
      title: "Entregue",
      text: "Guia de transporte (CMR) e fotografias de carga, descarga e danos no próprio serviço. Um relatório semanal de todos os serviços, com relatórios em PDF, Excel e CSV.",
    },
  ],
  featuresTitle: "O que obtém",
  features: [
    {
      title: "Trocas de semirreboque, contentores, expresso",
      text: "Trocas de semirreboques entre portos, terminais e clientes. Transporte de contentores de 20, 30, 40 e 45 pés, com verificação do número do contentor. Serviços expresso de carrinha ou camião.",
    },
    {
      title: "Os seus veículos habituais",
      text: "Um camião que já trabalhou para si, e cujo transportador permite encomendas diretas, pode ser adicionado aos seus veículos habituais. Envie-lhe um serviço diretamente ou ofereça-o primeiro aos seus próprios veículos.",
    },
    {
      title: "Encomendas por e-mail",
      text: "A sua empresa recebe um endereço próprio para onde reencaminhar os e-mails de encomenda dos clientes. Também pode colar texto ou carregar um PDF ou uma fotografia. A encomenda passa a rascunho – nada é publicado sem si.",
    },
    {
      title: "Cada um na sua língua",
      text: "As mensagens de um serviço entre si, o transportador e o motorista são traduzidas automaticamente. Um transitário finlandês, um transportador estónio e um motorista polaco entendem-se.",
    },
    {
      title: "Transportadores verificados",
      text: "Cada transportador é verificado antes do primeiro serviço: registo comercial, licença de transporte e seguro, e cada veículo é aprovado separadamente. O selo Verificado mostra que os documentos exigidos pela lei finlandesa de responsabilidade do contratante estão válidos.",
    },
    {
      title: "API e webhooks",
      text: "Ligue o seu TMS ou ERP: API REST e webhooks assinados, descritos em OpenAPI 3.1, com a chave no seu painel. Gratuito – sem mensalidade e sem preço por chamada.",
    },
  ],
  priceTitle: "Preço",
  priceText:
    "Para transitários, a RAHTIS é gratuita: sem mensalidade, sem percentagem sobre os serviços e sem custo pela API. O transportador fatura-lhe diretamente o preço do serviço.",
  faqTitle: "Perguntas frequentes",
  faq: [
    {
      q: "Quanto custa a RAHTIS a um transitário?",
      a: "Nada. Sem mensalidade, sem percentagem sobre os serviços, e a API é gratuita. Os transportadores pagam uma mensalidade por cada veículo em uso.",
    },
    {
      q: "Com quem é feito o acordo?",
      a: "Diretamente com o transportador que aceita o serviço. O transportador fatura-lhe e a RAHTIS não cobra comissão.",
    },
    {
      q: "Posso usar os meus próprios transportadores?",
      a: "Sim. Os camiões que trabalharam para si podem ser adicionados aos seus veículos habituais, se o transportador permitir encomendas diretas. Envie um serviço diretamente para um camião, ou primeiro para um grupo de 2–10 camiões e depois para a bolsa de cargas.",
    },
    {
      q: "Como são verificadas as empresas?",
      a: "Todas as partes são verificadas. Transportadores: registo comercial, licença de transporte e seguro, e uma pessoa aprova cada veículo. Os transitários são procurados no Registo Comercial finlandês; se a empresa não for encontrada automaticamente, antes de publicar o primeiro serviço carrega uma certidão do registo e o seguro de responsabilidade do transitário. Assim, o transportador sabe para quem trabalha.",
    },
    {
      q: "E se ninguém fizer propostas ou um camião cancelar?",
      a: "Se o transportador escolhido não confirmar em 15 minutos ou cancelar, pode escolher a proposta seguinte; se não houver outras propostas, o serviço volta à bolsa e passa aos veículos adequados seguintes. Se não chegarem propostas, recebe um aviso e pode subir o preço ou enviar o serviço diretamente a um camião que conhece.",
    },
    {
      q: "Posso ligar a RAHTIS ao nosso próprio sistema?",
      a: "Sim. Com a API REST cria e acompanha serviços, e os webhooks assinados comunicam as mudanças de estado. A API está descrita em OpenAPI 3.1 na documentação da API, e a chave é criada no seu painel.",
    },
  ],
  finalTitle: "Publique o seu primeiro serviço",
  finalText:
    "Registe a sua empresa, publique um serviço e escolha entre as propostas. Gratuito para transitários.",
  teaserEyebrow: "Para transitários",
  teaserTitle: "Transportadores para as suas cargas – grátis",
  teaserText:
    "Publique trocas de semirreboque, contentores e serviços expresso uma só vez, escolha entre propostas de transportadores verificados e acompanhe cada serviço passo a passo. Sem comissão.",
  teaserCta: "Saber mais",
  footerLink: "RAHTIS para transitários",
  serviceType: "Bolsa de cargas para transitários",
  features_ld: [
    "Trocas de semirreboque, transporte de contentores (20–45 pés) e transporte expresso",
    "Publicação na bolsa de cargas, diretamente para um veículo habitual ou primeiro para os próprios veículos",
    "Preço fixo com até três propostas, ou pedido de orçamento com até dez",
    "Rascunho de encomenda a partir de e-mail, PDF ou fotografia",
    "Acompanhamento passo a passo, guia de transporte (CMR) e fotografias",
    "Mensagens traduzidas automaticamente com o transportador e o motorista",
    "Relatório semanal",
    "API REST e webhooks assinados gratuitos",
  ],
};

const el: LandingCopy = {
  metaTitle: "Για διαμεταφορείς: ένας μεταφορέας για κάθε φορτίο",
  metaDescription:
    "Δημοσιεύστε μία φορά μια αλλαγή ημιρυμουλκούμενου, ένα εμπορευματοκιβώτιο ή μια επείγουσα μεταφορά, επιλέξτε ελεγμένο μεταφορέα από τις προσφορές και παρακολουθήστε τη μεταφορά βήμα προς βήμα. Δωρεάν για διαμεταφορείς.",
  eyebrow: "RAHTIS για διαμεταφορείς",
  title: "Ένας μεταφορέας για κάθε φορτίο – δωρεάν",
  lede: "Δημοσιεύστε μία φορά μια αλλαγή ημιρυμουλκούμενου, μια μεταφορά εμπορευματοκιβωτίου ή μια επείγουσα μεταφορά. Εγκεκριμένοι μεταφορείς κάνουν προσφορές, εσείς επιλέγετε το όχημα και παρακολουθείτε τη μεταφορά βήμα προς βήμα. Η συμφωνία γίνεται απευθείας με τον μεταφορέα και η RAHTIS δεν παίρνει προμήθεια.",
  ctaApply: "Εγγραφείτε στη RAHTIS",
  ctaSignIn: "Σύνδεση",
  dayTitle: "Πώς γίνεται μια μεταφορά",
  day: [
    {
      title: "Λήψη παραγγελίας",
      text: "Πληκτρολογήστε τη μεταφορά ή προωθήστε στη RAHTIS το e-mail, το PDF ή τη φωτογραφία της παραγγελίας του πελάτη. Γίνεται πρόχειρη παραγγελία, την οποία ελέγχετε πριν από τη δημοσίευση.",
    },
    {
      title: "Δημοσίευση μία φορά",
      text: "Στην πλατφόρμα φορτίων για μεταφορείς με κατάλληλο εγκεκριμένο όχημα, απευθείας σε ένα από τα τακτικά σας οχήματα ή πρώτα σε 2–10 δικά σας οχήματα και μόνο μετά στην πλατφόρμα.",
    },
    {
      title: "Επιλογή προσφοράς",
      text: "Σε σταθερή τιμή μπορούν να κάνουν προσφορά έως τρεις μεταφορείς· σε αίτημα προσφοράς τιμής έως δέκα δηλώνουν την τιμή τους. Βλέπετε αξιολογήσεις, το σήμα Επαληθευμένος, δρομολόγια, συνέπεια χρόνου, το όχημα και τις γλώσσες του οδηγού. Χωρίς δημοπρασία: οι μεταφορείς δεν βλέπουν τις τιμές των άλλων.",
    },
    {
      title: "Παρακολούθηση κάθε βήματος",
      text: "Αφίξεις, φόρτωση, εκφόρτωση και ειδοποιήσεις καθυστέρησης σε μία προβολή. Τα μηνύματα προς τον μεταφορέα και τον οδηγό μεταφράζονται – ο καθένας διαβάζει στη γλώσσα του.",
    },
    {
      title: "Παραδόθηκε",
      text: "Φορτωτική (CMR) και φωτογραφίες φόρτωσης, εκφόρτωσης και ζημιών στη μεταφορά. Εβδομαδιαία αναφορά όλων των μεταφορών, με αναφορές σε PDF, Excel και CSV.",
    },
  ],
  featuresTitle: "Τι κερδίζετε",
  features: [
    {
      title: "Αλλαγές ημιρυμουλκούμενων, εμπορευματοκιβώτια, επείγουσες",
      text: "Αλλαγές ημιρυμουλκούμενων μεταξύ λιμανιών, τερματικών σταθμών και πελατών. Μεταφορά εμπορευματοκιβωτίων 20, 30, 40 και 45 ποδών, με έλεγχο του αριθμού του εμπορευματοκιβωτίου. Επείγουσες μεταφορές με βαν ή φορτηγό.",
    },
    {
      title: "Τα τακτικά σας οχήματα",
      text: "Ένα φορτηγό που έχει ήδη κάνει δρομολόγια για εσάς, και του οποίου ο μεταφορέας επιτρέπει απευθείας παραγγελίες, μπορεί να προστεθεί στα τακτικά σας οχήματα. Στείλτε του μια μεταφορά απευθείας ή προσφέρετέ τη πρώτα στα δικά σας οχήματα.",
    },
    {
      title: "Παραγγελίες από e-mail",
      text: "Η εταιρεία σας αποκτά δική της διεύθυνση, στην οποία προωθείτε τα e-mail παραγγελιών των πελατών. Μπορείτε επίσης να επικολλήσετε κείμενο ή να ανεβάσετε PDF ή φωτογραφία. Η παραγγελία γίνεται πρόχειρη – τίποτα δεν δημοσιεύεται χωρίς εσάς.",
    },
    {
      title: "Ο καθένας στη γλώσσα του",
      text: "Τα μηνύματα μιας μεταφοράς ανάμεσα σε εσάς, τον μεταφορέα και τον οδηγό μεταφράζονται αυτόματα. Ένας Φινλανδός διαμεταφορέας, ένας Εσθονός μεταφορέας και ένας Πολωνός οδηγός καταλαβαίνουν ο ένας τον άλλον.",
    },
    {
      title: "Ελεγμένοι μεταφορείς",
      text: "Κάθε μεταφορέας ελέγχεται πριν από την πρώτη του μεταφορά: εμπορικό μητρώο, άδεια μεταφορών και ασφάλιση, και κάθε όχημα εγκρίνεται χωριστά. Το σήμα Επαληθευμένος δείχνει ότι τα έγγραφα που απαιτεί ο φινλανδικός νόμος για την ευθύνη του αναθέτοντα είναι σε ισχύ.",
    },
    {
      title: "API και webhooks",
      text: "Συνδέστε το TMS ή το ERP σας: REST API και υπογεγραμμένα webhooks, περιγεγραμμένα σε OpenAPI 3.1, με κλειδί από τον πίνακα ελέγχου σας. Δωρεάν – χωρίς μηνιαία συνδρομή και χωρίς χρέωση ανά κλήση.",
    },
  ],
  priceTitle: "Τιμή",
  priceText:
    "Για τους διαμεταφορείς η RAHTIS είναι δωρεάν: χωρίς μηνιαία συνδρομή, χωρίς ποσοστό επί των μεταφορών και χωρίς χρέωση για το API. Ο μεταφορέας σάς τιμολογεί απευθείας την τιμή της μεταφοράς.",
  faqTitle: "Συχνές ερωτήσεις",
  faq: [
    {
      q: "Πόσο κοστίζει η RAHTIS σε έναν διαμεταφορέα;",
      a: "Τίποτα. Χωρίς μηνιαία συνδρομή, χωρίς ποσοστό επί των μεταφορών, και το API είναι δωρεάν. Οι μεταφορείς πληρώνουν μηνιαία συνδρομή για κάθε όχημα σε χρήση.",
    },
    {
      q: "Με ποιον γίνεται η συμφωνία;",
      a: "Απευθείας με τον μεταφορέα που αναλαμβάνει τη μεταφορά. Ο μεταφορέας σάς τιμολογεί και η RAHTIS δεν παίρνει προμήθεια.",
    },
    {
      q: "Μπορώ να χρησιμοποιώ τους δικούς μου μεταφορείς;",
      a: "Ναι. Φορτηγά που έχουν κάνει δρομολόγια για εσάς μπορούν να προστεθούν στα τακτικά σας οχήματα, αν ο μεταφορέας τους επιτρέπει απευθείας παραγγελίες. Στείλτε μια μεταφορά απευθείας σε ένα φορτηγό ή πρώτα σε μια ομάδα 2–10 φορτηγών και μετά στην πλατφόρμα φορτίων.",
    },
    {
      q: "Πώς ελέγχονται οι εταιρείες;",
      a: "Ελέγχεται κάθε πλευρά. Μεταφορείς: εμπορικό μητρώο, άδεια μεταφορών και ασφάλιση, και ένας άνθρωπος εγκρίνει κάθε όχημα. Οι διαμεταφορείς αναζητούνται στο φινλανδικό Εμπορικό Μητρώο· αν η εταιρεία δεν βρεθεί εκεί αυτόματα, πριν από τη δημοσίευση της πρώτης μεταφοράς ανεβάζει απόσπασμα μητρώου και ασφάλιση αστικής ευθύνης διαμεταφορέα. Έτσι ο μεταφορέας ξέρει για ποιον δουλεύει.",
    },
    {
      q: "Τι γίνεται αν κανείς δεν κάνει προσφορά ή ένα φορτηγό ακυρώσει;",
      a: "Αν ο επιλεγμένος μεταφορέας δεν επιβεβαιώσει μέσα σε 15 λεπτά ή ακυρώσει, μπορείτε να επιλέξετε την επόμενη προσφορά· αν δεν υπάρχουν άλλες προσφορές, η μεταφορά επιστρέφει στην πλατφόρμα και πηγαίνει στα επόμενα κατάλληλα οχήματα. Αν δεν έρθουν προσφορές, λαμβάνετε ειδοποίηση και μπορείτε να αυξήσετε την τιμή ή να στείλετε τη μεταφορά απευθείας σε ένα φορτηγό που γνωρίζετε.",
    },
    {
      q: "Μπορώ να συνδέσω τη RAHTIS με το δικό μας σύστημα;",
      a: "Ναι. Με το REST API δημιουργείτε και παρακολουθείτε μεταφορές, και τα υπογεγραμμένα webhooks αναφέρουν τις αλλαγές κατάστασης. Το API περιγράφεται σε OpenAPI 3.1 στην τεκμηρίωση του API, και το κλειδί δημιουργείται στον πίνακα ελέγχου σας.",
    },
  ],
  finalTitle: "Δημοσιεύστε την πρώτη σας μεταφορά",
  finalText:
    "Εγγράψτε την εταιρεία σας, δημοσιεύστε μια μεταφορά και επιλέξτε από τις προσφορές. Δωρεάν για διαμεταφορείς.",
  teaserEyebrow: "Για διαμεταφορείς",
  teaserTitle: "Μεταφορείς για τα φορτία σας – δωρεάν",
  teaserText:
    "Δημοσιεύστε μία φορά αλλαγές ημιρυμουλκούμενων, εμπορευματοκιβώτια και επείγουσες μεταφορές, επιλέξτε από προσφορές ελεγμένων μεταφορέων και παρακολουθήστε κάθε μεταφορά βήμα προς βήμα. Χωρίς προμήθεια.",
  teaserCta: "Μάθετε περισσότερα",
  footerLink: "RAHTIS για διαμεταφορείς",
  serviceType: "Πλατφόρμα φορτίων για διαμεταφορείς",
  features_ld: [
    "Αλλαγές ημιρυμουλκούμενων, μεταφορά εμπορευματοκιβωτίων (20–45 πόδια) και επείγουσες μεταφορές",
    "Δημοσίευση στην πλατφόρμα φορτίων, απευθείας σε τακτικό όχημα ή πρώτα στα δικά σας οχήματα",
    "Σταθερή τιμή με έως τρεις προσφορές ή αίτημα προσφοράς τιμής με έως δέκα",
    "Πρόχειρη παραγγελία από e-mail, PDF ή φωτογραφία",
    "Παρακολούθηση βήμα προς βήμα, φορτωτική (CMR) και φωτογραφίες",
    "Αυτόματα μεταφρασμένα μηνύματα με τον μεταφορέα και τον οδηγό",
    "Εβδομαδιαία αναφορά",
    "Δωρεάν REST API και υπογεγραμμένα webhooks",
  ],
};

const bg: LandingCopy = {
  metaTitle: "За спедитори: превозвач за всеки товар",
  metaDescription:
    "Публикувайте веднъж смяна на полуремарке, контейнер или експресен превоз, изберете проверен превозвач от офертите и следете превоза стъпка по стъпка. Безплатно за спедитори.",
  eyebrow: "RAHTIS за спедитори",
  title: "Превозвач за всеки товар – безплатно",
  lede: "Публикувайте веднъж смяна на полуремарке, контейнерен или експресен превоз. Одобрените превозвачи правят оферти, вие избирате превозното средство и следите превоза стъпка по стъпка. Договорът се сключва директно с превозвача, а RAHTIS не взема комисиона.",
  ctaApply: "Присъединете се към RAHTIS",
  ctaSignIn: "Вход",
  dayTitle: "Как протича един превоз",
  day: [
    {
      title: "Постъпване на поръчката",
      text: "Въведете превоза или препратете към RAHTIS имейла, PDF файла или снимката на поръчката от клиента. От нея се създава чернова на поръчка, която проверявате преди публикуване.",
    },
    {
      title: "Публикуване веднъж",
      text: "На борсата за товари за превозвачи с подходящо одобрено превозно средство, директно към едно от постоянните ви превозни средства или първо към 2–10 от собствените ви превозни средства и едва след това на борсата.",
    },
    {
      title: "Избор на оферта",
      text: "При фиксирана цена могат да предложат до трима превозвачи; при запитване за цена до десет посочват своята цена. Виждате оценки, значката Проверен, курсове, точност, превозното средство и езиците на шофьора. Без търг: превозвачите не виждат цените на другите.",
    },
    {
      title: "Следене на всяка стъпка",
      text: "Пристигания, товарене, разтоварване и известия за закъснение в един изглед. Съобщенията до превозвача и шофьора се превеждат – всеки чете на своя език.",
    },
    {
      title: "Доставено",
      text: "Товарителница (CMR) и снимки от товаренето, разтоварването и щетите към превоза. Седмичен отчет за всички превози, с отчети в PDF, Excel и CSV.",
    },
  ],
  featuresTitle: "Какво получавате",
  features: [
    {
      title: "Смени на полуремаркета, контейнери, експрес",
      text: "Смени на полуремаркета между пристанища, терминали и клиенти. Контейнерни превози 20, 30, 40 и 45 фута с проверка на номера на контейнера. Експресни превози с ван или камион.",
    },
    {
      title: "Вашите постоянни превозни средства",
      text: "Камион, който вече е возил за вас и чийто превозвач разрешава директни поръчки, може да бъде добавен към постоянните ви превозни средства. Изпратете му превоз директно или го предложете първо на собствените си превозни средства.",
    },
    {
      title: "Поръчки от имейл",
      text: "Вашата фирма получава собствен адрес, на който препращате имейлите с поръчки от клиенти. Можете също да поставите текст или да качите PDF или снимка. Поръчката става чернова – нищо не се публикува без вас.",
    },
    {
      title: "Всеки на своя език",
      text: "Съобщенията по превоза между вас, превозвача и шофьора се превеждат автоматично. Финландски спедитор, естонски превозвач и полски шофьор се разбират помежду си.",
    },
    {
      title: "Проверени превозвачи",
      text: "Всеки превозвач се проверява преди първия си превоз: търговски регистър, лиценз за превоз и застраховка, а всяко превозно средство се одобрява отделно. Значката Проверен показва, че документите по финландския закон за отговорността на възложителя са валидни.",
    },
    {
      title: "API и webhooks",
      text: "Свържете своята TMS или ERP система: REST API и подписани webhooks, описани в OpenAPI 3.1, с ключ от вашето табло. Безплатно – без месечна такса и без цена на заявка.",
    },
  ],
  priceTitle: "Цена",
  priceText:
    "За спедиторите RAHTIS е безплатен: без месечна такса, без процент от превозите и без такса за API. Превозвачът ви фактурира директно цената на превоза.",
  faqTitle: "Често задавани въпроси",
  faq: [
    {
      q: "Колко струва RAHTIS на един спедитор?",
      a: "Нищо. Без месечна такса, без процент от превозите, а API е безплатен. Превозвачите плащат месечна такса за всяко използвано превозно средство.",
    },
    {
      q: "С кого се сключва договорът?",
      a: "Директно с превозвача, който поема превоза. Превозвачът ви издава фактура, а RAHTIS не взема комисиона.",
    },
    {
      q: "Мога ли да работя със собствените си превозвачи?",
      a: "Да. Камиони, които са возили за вас, могат да бъдат добавени към постоянните ви превозни средства, ако техният превозвач разрешава директни поръчки. Изпратете превоза директно към един камион или първо към група от 2–10 камиона и след това на борсата за товари.",
    },
    {
      q: "Как се проверяват фирмите?",
      a: "Проверява се всяка страна. Превозвачи: търговски регистър, лиценз за превоз и застраховка, а всяко превозно средство се одобрява от човек. Спедиторите се търсят във финландския Търговски регистър; ако фирмата не бъде намерена там автоматично, преди публикуването на първия превоз тя качва извлечение от регистъра и застраховка „Отговорност на спедитора“. Така превозвачът знае за кого вози.",
    },
    {
      q: "Какво става, ако никой не предложи или камион откаже?",
      a: "Ако избраният превозвач не потвърди до 15 минути или откаже, можете да изберете следващата оферта; ако няма други оферти, превозът се връща на борсата и отива към следващите подходящи превозни средства. Ако не постъпят оферти, получавате известие и можете да повишите цената или да изпратите превоза директно на камион, който познавате.",
    },
    {
      q: "Мога ли да свържа RAHTIS с нашата собствена система?",
      a: "Да. С REST API създавате и следите превози, а подписаните webhooks съобщават за промени в статуса. API е описан в OpenAPI 3.1 в документацията на API, а ключът се създава във вашето табло.",
    },
  ],
  finalTitle: "Публикувайте първия си превоз",
  finalText:
    "Регистрирайте фирмата си, публикувайте превоз и изберете от офертите. Безплатно за спедитори.",
  teaserEyebrow: "За спедитори",
  teaserTitle: "Превозвачи за вашите товари – безплатно",
  teaserText:
    "Публикувайте веднъж смени на полуремаркета, контейнери и експресни превози, изберете от офертите на проверени превозвачи и следете всеки превоз стъпка по стъпка. Без комисиона.",
  teaserCta: "Научете повече",
  footerLink: "RAHTIS за спедитори",
  serviceType: "Борса за товари за спедитори",
  features_ld: [
    "Смени на полуремаркета, контейнерни превози (20–45 фута) и експресни превози",
    "Публикуване на борсата за товари, директно към постоянно превозно средство или първо към собствените превозни средства",
    "Фиксирана цена с до три оферти или запитване за цена с до десет",
    "Чернова на поръчка от имейл, PDF или снимка",
    "Следене стъпка по стъпка, товарителница (CMR) и снимки",
    "Автоматично превеждани съобщения с превозвача и шофьора",
    "Седмичен отчет",
    "Безплатен REST API и подписани webhooks",
  ],
};

const hr: LandingCopy = {
  metaTitle: "Za špeditere: prijevoznik za svaki teret",
  metaDescription:
    "Objavite zamjenu poluprikolice, kontejner ili hitni prijevoz samo jednom, odaberite provjerenog prijevoznika među ponudama i pratite prijevoz korak po korak. Za špeditere besplatno.",
  eyebrow: "RAHTIS za špeditere",
  title: "Prijevoznik za svaki teret – besplatno",
  lede: "Objavite zamjenu poluprikolice, kontejnerski ili hitni prijevoz samo jednom. Odobreni prijevoznici šalju ponude, vi birate vozilo i pratite prijevoz korak po korak. Ugovor sklapate izravno s prijevoznikom, a RAHTIS ne uzima proviziju.",
  ctaApply: "Pridružite se RAHTIS-u",
  ctaSignIn: "Prijava",
  dayTitle: "Kako teče prijevoz",
  day: [
    {
      title: "Zaprimanje naloga",
      text: "Upišite prijevoz ili proslijedite RAHTIS-u e-poruku, PDF ili fotografiju narudžbe kupca. Od nje nastaje nacrt naloga koji provjerite prije objave.",
    },
    {
      title: "Objava jednom",
      text: "Na burzu tereta prijevoznicima s odgovarajućim odobrenim vozilom, izravno jednom od vaših stalnih vozila ili najprije 2–10 vaših vlastitih vozila i tek zatim na burzu.",
    },
    {
      title: "Odabir ponude",
      text: "Uz fiksnu cijenu ponudu mogu dati do tri prijevoznika; uz upit za cijenu do deset njih navodi svoju cijenu. Vidite ocjene, oznaku Provjereno, broj vožnji, točnost, vozilo i jezike vozača. Bez dražbe: prijevoznici ne vide tuđe cijene.",
    },
    {
      title: "Praćenje svakog koraka",
      text: "Dolasci, utovar, istovar i upozorenja o kašnjenju na jednom mjestu. Poruke prijevozniku i vozaču se prevode – svatko čita na svojem jeziku.",
    },
    {
      title: "Isporučeno",
      text: "Teretni list (CMR) i fotografije utovara, istovara i oštećenja uz prijevoz. Tjedno izvješće o svim prijevozima te izvješća u PDF, Excel i CSV formatu.",
    },
  ],
  featuresTitle: "Što dobivate",
  features: [
    {
      title: "Zamjene poluprikolica, kontejneri, hitno",
      text: "Zamjene poluprikolica između luka, terminala i kupaca. Kontejnerski prijevoz od 20, 30, 40 i 45 stopa s provjerom broja kontejnera. Hitni prijevozi kombijem ili kamionom.",
    },
    {
      title: "Vaša stalna vozila",
      text: "Kamion koji je već vozio za vas, a čiji prijevoznik dopušta izravne naloge, možete dodati među stalna vozila. Pošaljite mu prijevoz izravno ili ga najprije ponudite svojim vlastitim vozilima.",
    },
    {
      title: "Nalozi iz e-pošte",
      text: "Vaša tvrtka dobiva vlastitu adresu na koju prosljeđujete e-poruke s narudžbama kupaca. Možete i zalijepiti tekst ili učitati PDF ili fotografiju. Narudžba postaje nacrt – bez vas se ništa ne objavljuje.",
    },
    {
      title: "Svatko na svojem jeziku",
      text: "Poruke uz prijevoz između vas, prijevoznika i vozača automatski se prevode. Finski špediter, estonski prijevoznik i poljski vozač razumiju se.",
    },
    {
      title: "Provjereni prijevoznici",
      text: "Svaki prijevoznik provjerava se prije prvog prijevoza: sudski registar, licencija za prijevoz i osiguranje, a svako se vozilo odobrava zasebno. Oznaka Provjereno pokazuje da su dokumenti propisani finskim zakonom o odgovornosti naručitelja valjani.",
    },
    {
      title: "API i webhookovi",
      text: "Povežite svoj TMS ili ERP: REST API i potpisani webhookovi, opisani u OpenAPI 3.1, ključ u vašoj nadzornoj ploči. Besplatno – bez mjesečne naknade i bez cijene po pozivu.",
    },
  ],
  priceTitle: "Cijena",
  priceText:
    "Za špeditere je RAHTIS besplatan: bez mjesečne naknade, bez postotka od prijevoza i bez naknade za API. Prijevoznik vam izravno fakturira cijenu prijevoza.",
  faqTitle: "Česta pitanja",
  faq: [
    {
      q: "Koliko RAHTIS košta špeditera?",
      a: "Ništa. Bez mjesečne naknade, bez postotka od prijevoza, a API je besplatan. Prijevoznici plaćaju mjesečnu naknadu za svako vozilo u upotrebi.",
    },
    {
      q: "S kim se sklapa ugovor?",
      a: "Izravno s prijevoznikom koji preuzme prijevoz. Prijevoznik vam izdaje račun, a RAHTIS ne uzima proviziju.",
    },
    {
      q: "Mogu li koristiti vlastite prijevoznike?",
      a: "Da. Kamione koji su vozili za vas možete dodati među stalna vozila ako njihov prijevoznik dopušta izravne naloge. Pošaljite prijevoz izravno jednom kamionu ili najprije skupini od 2–10 kamiona, a zatim na burzu tereta.",
    },
    {
      q: "Kako se provjeravaju tvrtke?",
      a: "Provjerava se svaka strana. Prijevoznici: sudski registar, licencija za prijevoz i osiguranje, a svako vozilo odobrava čovjek. Špediteri se traže u finskom trgovačkom registru; ako tvrtka ondje nije automatski pronađena, prije objave prvog prijevoza učitava izvadak iz registra i osiguranje od odgovornosti špeditera. Tako prijevoznik zna za koga vozi.",
    },
    {
      q: "Što ako nitko ne pošalje ponudu ili kamion otkaže?",
      a: "Ako odabrani prijevoznik ne potvrdi u roku od 15 minuta ili otkaže, možete odabrati sljedeću ponudu; ako drugih ponuda nema, prijevoz se vraća na burzu i ide sljedećim odgovarajućim vozilima. Ako ne stigne nijedna ponuda, dobivate obavijest i možete povisiti cijenu ili poslati prijevoz izravno kamionu koji poznajete.",
    },
    {
      q: "Mogu li povezati RAHTIS s našim sustavom?",
      a: "Da. Putem REST API-ja stvarate i pratite prijevoze, a potpisani webhookovi javljaju promjene statusa. API je opisan u OpenAPI 3.1 u dokumentaciji API-ja, a ključ izrađujete u svojoj nadzornoj ploči.",
    },
  ],
  finalTitle: "Objavite svoj prvi prijevoz",
  finalText:
    "Registrirajte tvrtku, objavite prijevoz i odaberite među ponudama. Za špeditere besplatno.",
  teaserEyebrow: "Za špeditere",
  teaserTitle: "Prijevoznici za vaše terete – besplatno",
  teaserText:
    "Objavite zamjene poluprikolica, kontejnere i hitne prijevoze samo jednom, odaberite među ponudama provjerenih prijevoznika i pratite svaki prijevoz korak po korak. Bez provizije.",
  teaserCta: "Saznajte više",
  footerLink: "RAHTIS za špeditere",
  serviceType: "Burza tereta za špeditere",
  features_ld: [
    "Zamjene poluprikolica, kontejnerski prijevoz (20–45 stopa) i hitni prijevoz",
    "Objava na burzi tereta, izravno stalnom vozilu ili najprije vlastitim vozilima",
    "Fiksna cijena s do tri ponude ili upit za cijenu s do deset ponuda",
    "Nacrt naloga iz e-pošte, PDF-a ili fotografije",
    "Praćenje korak po korak, teretni list (CMR) i fotografije",
    "Automatski prevedene poruke s prijevoznikom i vozačem",
    "Tjedno izvješće",
    "Besplatan REST API i potpisani webhookovi",
  ],
};

const sl: LandingCopy = {
  metaTitle: "Za špediterje: prevoznik za vsak tovor",
  metaDescription:
    "Menjavo polpriklopnika, zabojnik ali hitri prevoz objavite samo enkrat, med ponudbami izberite preverjenega prevoznika in spremljajte prevoz korak za korakom. Za špediterje brezplačno.",
  eyebrow: "RAHTIS za špediterje",
  title: "Prevoznik za vsak tovor – brezplačno",
  lede: "Menjavo polpriklopnika, prevoz zabojnika ali hitri prevoz objavite samo enkrat. Odobreni prevozniki pošljejo ponudbe, vi izberete vozilo in prevoz spremljate korak za korakom. Pogodbo sklenete neposredno s prevoznikom, RAHTIS pa ne zaračuna provizije.",
  ctaApply: "Pridružite se RAHTIS",
  ctaSignIn: "Prijava",
  dayTitle: "Kako poteka prevoz",
  day: [
    {
      title: "Prejem naročila",
      text: "Prevoz vpišite ali v RAHTIS posredujte e-poštno sporočilo, PDF ali fotografijo naročila stranke. Iz njega nastane osnutek naročila, ki ga pred objavo preverite.",
    },
    {
      title: "Objava enkrat",
      text: "Na borzo tovora prevoznikom z ustreznim odobrenim vozilom, neposredno enemu od vaših stalnih vozil ali najprej 2–10 vašim lastnim vozilom in šele nato na borzo.",
    },
    {
      title: "Izbira ponudbe",
      text: "Pri fiksni ceni lahko ponudbo oddajo največ trije prevozniki; pri povpraševanju po ceni jo navede do deset prevoznikov. Vidite ocene, oznako Preverjeno, število voženj, točnost, vozilo in jezike voznika. Brez dražbe: prevozniki ne vidijo cen drugih.",
    },
    {
      title: "Spremljanje vsakega koraka",
      text: "Prihodi, nakladanje, razkladanje in opozorila o zamudah v enem pogledu. Sporočila prevozniku in vozniku se prevajajo – vsak bere v svojem jeziku.",
    },
    {
      title: "Dostavljeno",
      text: "Tovorni list (CMR) in fotografije nakladanja, razkladanja in poškodb kar pri prevozu. Tedensko poročilo o vseh prevozih ter poročila v PDF, Excel in CSV.",
    },
  ],
  featuresTitle: "Kaj dobite",
  features: [
    {
      title: "Menjave polpriklopnikov, zabojniki, hitri prevozi",
      text: "Menjave polpriklopnikov med pristanišči, terminali in strankami. Prevoz zabojnikov 20, 30, 40 in 45 čevljev s preverjanjem številke zabojnika. Hitri prevozi s kombijem ali tovornjakom.",
    },
    {
      title: "Vaša stalna vozila",
      text: "Tovornjak, ki je že vozil za vas in katerega prevoznik dovoljuje neposredna naročila, lahko dodate med stalna vozila. Prevoz mu pošljite neposredno ali ga najprej ponudite svojim lastnim vozilom.",
    },
    {
      title: "Naročila iz e-pošte",
      text: "Vaše podjetje dobi svoj naslov, na katerega posredujete e-poštna naročila strank. Lahko tudi prilepite besedilo ali naložite PDF ali fotografijo. Naročilo postane osnutek – brez vas se nič ne objavi.",
    },
    {
      title: "Vsak v svojem jeziku",
      text: "Sporočila pri prevozu med vami, prevoznikom in voznikom se samodejno prevajajo. Finski špediter, estonski prevoznik in poljski voznik se razumejo.",
    },
    {
      title: "Preverjeni prevozniki",
      text: "Vsak prevoznik je pred prvim prevozom preverjen: poslovni register, licenca za prevoz in zavarovanje, vsako vozilo pa se odobri posebej. Oznaka Preverjeno pomeni, da so dokumenti po finskem zakonu o odgovornosti naročnika veljavni.",
    },
    {
      title: "API in webhooki",
      text: "Povežite svoj TMS ali ERP: REST API in podpisani webhooki, opisani v OpenAPI 3.1, ključ v vaši nadzorni plošči. Brezplačno – brez mesečne naročnine in brez cene na klic.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Za špediterje je RAHTIS brezplačen: brez mesečne naročnine, brez odstotka od prevozov in brez plačila za API. Prevoznik vam neposredno zaračuna ceno prevoza.",
  faqTitle: "Pogosta vprašanja",
  faq: [
    {
      q: "Koliko RAHTIS stane špediterja?",
      a: "Nič. Brez mesečne naročnine, brez odstotka od prevozov, API pa je brezplačen. Prevozniki plačujejo mesečno naročnino za vsako vozilo v uporabi.",
    },
    {
      q: "S kom se sklene pogodba?",
      a: "Neposredno s prevoznikom, ki prevzame prevoz. Prevoznik vam izstavi račun, RAHTIS pa ne zaračuna provizije.",
    },
    {
      q: "Ali lahko uporabljam svoje prevoznike?",
      a: "Da. Tovornjake, ki so vozili za vas, lahko dodate med stalna vozila, če njihov prevoznik dovoljuje neposredna naročila. Prevoz pošljite neposredno enemu tovornjaku ali najprej skupini 2–10 tovornjakov in nato na borzo tovora.",
    },
    {
      q: "Kako se preverjajo podjetja?",
      a: "Preveri se vsaka stran. Prevozniki: poslovni register, licenca za prevoz in zavarovanje, vsako vozilo pa odobri človek. Špediterje poiščemo v finskem poslovnem registru; če podjetja tam samodejno ne najdemo, pred objavo prvega prevoza naloži izpisek iz registra in zavarovanje odgovornosti špediterja. Tako prevoznik ve, za koga vozi.",
    },
    {
      q: "Kaj če nihče ne odda ponudbe ali tovornjak odpove?",
      a: "Če izbrani prevoznik ne potrdi v 15 minutah ali odpove, lahko izberete naslednjo ponudbo; če drugih ponudb ni, se prevoz vrne na borzo in gre naslednjim ustreznim vozilom. Če ponudb ni, prejmete obvestilo in lahko zvišate ceno ali prevoz pošljete neposredno tovornjaku, ki ga poznate.",
    },
    {
      q: "Ali lahko RAHTIS povežem z našim sistemom?",
      a: "Da. Prek REST API ustvarjate in spremljate prevoze, podpisani webhooki pa sporočajo spremembe stanja. API je opisan v OpenAPI 3.1 v dokumentaciji API, ključ pa ustvarite v svoji nadzorni plošči.",
    },
  ],
  finalTitle: "Objavite svoj prvi prevoz",
  finalText:
    "Registrirajte podjetje, objavite prevoz in izberite med ponudbami. Za špediterje brezplačno.",
  teaserEyebrow: "Za špediterje",
  teaserTitle: "Prevozniki za vaše tovore – brezplačno",
  teaserText:
    "Menjave polpriklopnikov, zabojnike in hitre prevoze objavite samo enkrat, izberite med ponudbami preverjenih prevoznikov in vsak prevoz spremljajte korak za korakom. Brez provizije.",
  teaserCta: "Več o tem",
  footerLink: "RAHTIS za špediterje",
  serviceType: "Borza tovora za špediterje",
  features_ld: [
    "Menjave polpriklopnikov, prevoz zabojnikov (20–45 čevljev) in hitri prevozi",
    "Objava na borzi tovora, neposredno stalnemu vozilu ali najprej lastnim vozilom",
    "Fiksna cena z do tremi ponudbami ali povpraševanje po ceni z do desetimi",
    "Osnutek naročila iz e-pošte, PDF-ja ali fotografije",
    "Spremljanje korak za korakom, tovorni list (CMR) in fotografije",
    "Samodejno prevedena sporočila s prevoznikom in voznikom",
    "Tedensko poročilo",
    "Brezplačen REST API in podpisani webhooki",
  ],
};

const sk: LandingCopy = {
  metaTitle: "Pre špeditérov: dopravca pre každý náklad",
  metaDescription:
    "Zadajte výmenu návesu, kontajner alebo expres raz, vyberte si overeného dopravcu z ponúk a sledujte prepravu krok za krokom. Pre špeditérov zadarmo.",
  eyebrow: "RAHTIS pre špeditérov",
  title: "Dopravca pre každý náklad – zadarmo",
  lede: "Zadajte výmenu návesu, kontajnerovú alebo expresnú prepravu len raz. Schválení dopravcovia pošlú ponuky, vy vyberiete vozidlo a sledujete prepravu krok za krokom. Zmluvu uzatvárate priamo s dopravcom a RAHTIS si neberie žiadnu províziu.",
  ctaApply: "Pripojte sa k RAHTIS",
  ctaSignIn: "Prihlásiť sa",
  dayTitle: "Ako prebieha preprava",
  day: [
    {
      title: "Prijatie zákazky",
      text: "Zákazku napíšte alebo do RAHTIS prepošlite e-mail, PDF či fotku objednávky od zákazníka. Vznikne z nej koncept zákazky, ktorý pred zverejnením skontrolujete.",
    },
    {
      title: "Zverejnenie raz",
      text: "Na burzu nákladov dopravcom s vhodným schváleným vozidlom, priamo jednému z vašich stálych vozidiel, alebo najprv 2–10 vašim vlastným vozidlám a až potom na burzu.",
    },
    {
      title: "Výber ponuky",
      text: "Pri pevnej cene môžu ponúknuť až traja dopravcovia, pri dopyte na cenu až desať dopravcov uvedie svoju cenu. Vidíte hodnotenia, odznak Overené, počet jázd, dochvíľnosť, vozidlo a jazyky vodiča. Žiadna aukcia: dopravcovia nevidia ceny ostatných.",
    },
    {
      title: "Sledovanie každého kroku",
      text: "Príjazdy, nakládka, vykládka a upozornenia na meškanie v jednom prehľade. Správy dopravcovi a vodičovi sa prekladajú – každý číta vo svojom jazyku.",
    },
    {
      title: "Doručené",
      text: "Nákladný list CMR a fotky z nakládky, vykládky a poškodení priamo pri preprave. Týždenný report všetkých prepráv a výkazy v PDF, Exceli a CSV.",
    },
  ],
  featuresTitle: "Čo získate",
  features: [
    {
      title: "Výmeny návesov, kontajnery, expres",
      text: "Výmeny návesov medzi prístavmi, terminálmi a zákazníkmi. Kontajnerová preprava 20, 30, 40 a 45 stôp s kontrolou čísla kontajnera. Expresné prepravy dodávkou alebo nákladným vozidlom.",
    },
    {
      title: "Vaše stále vozidlá",
      text: "Kamión, ktorý už pre vás jazdil a ktorého dopravca povoľuje priame zákazky, si môžete pridať medzi stále vozidlá. Pošlite mu prepravu priamo alebo ju najprv ponúknite svojim vlastným vozidlám.",
    },
    {
      title: "Zákazky z e-mailu",
      text: "Vaša firma dostane vlastnú adresu, na ktorú preposielate e-maily s objednávkami od zákazníkov. Môžete tiež vložiť text alebo nahrať PDF či fotku. Z objednávky vznikne koncept – bez vás sa nič nezverejní.",
    },
    {
      title: "Každý vo svojom jazyku",
      text: "Správy k preprave medzi vami, dopravcom a vodičom sa automaticky prekladajú. Fínsky špeditér, estónsky dopravca a poľský vodič si rozumejú.",
    },
    {
      title: "Overení dopravcovia",
      text: "Každý dopravca je pred prvou prepravou preverený: obchodný register, licencia na cestnú dopravu a poistenie, a každé vozidlo sa schvaľuje zvlášť. Odznak Overené ukazuje, že doklady podľa fínskeho zákona o zodpovednosti objednávateľa sú platné.",
    },
    {
      title: "API a webhooky",
      text: "Prepojte svoj TMS alebo ERP: REST API a podpísané webhooky, popísané v OpenAPI 3.1, kľúč nájdete v prehľade. Zadarmo – bez mesačného poplatku a bez ceny za volanie.",
    },
  ],
  priceTitle: "Cena",
  priceText:
    "Pre špeditérov je RAHTIS zadarmo: žiadny mesačný poplatok, žiadne percentá z prepráv a žiadny poplatok za API. Dopravca vám fakturuje priamo cenu prepravy.",
  faqTitle: "Časté otázky",
  faq: [
    {
      q: "Koľko RAHTIS stojí špeditéra?",
      a: "Nič. Žiadny mesačný poplatok, žiadne percentá z prepráv a API je zadarmo. Dopravcovia platia mesačný poplatok za každé používané vozidlo.",
    },
    {
      q: "S kým uzatváram zmluvu?",
      a: "Priamo s dopravcom, ktorý prepravu prevezme. Dopravca vám vystaví faktúru a RAHTIS si neberie žiadnu províziu.",
    },
    {
      q: "Môžem využívať svojich vlastných dopravcov?",
      a: "Áno. Kamióny, ktoré pre vás jazdili, môžete pridať medzi stále vozidlá, ak ich dopravca povoľuje priame zákazky. Pošlite prepravu priamo jednému kamiónu alebo najprv skupine 2–10 kamiónov a potom na burzu nákladov.",
    },
    {
      q: "Ako sa firmy preverujú?",
      a: "Preveruje sa každá strana. Dopravcovia: obchodný register, licencia na cestnú dopravu a poistenie, a každé vozidlo schvaľuje človek. Špeditéri sa overujú vo fínskom obchodnom registri; ak tam firma nie je automaticky dohľadaná, pred zverejnením prvej prepravy nahrá výpis z registra a poistenie zodpovednosti špeditéra. Dopravca tak vie, pre koho jazdí.",
    },
    {
      q: "Čo ak nikto neponúkne alebo kamión zruší?",
      a: "Ak vybraný dopravca do 15 minút nepotvrdí alebo zruší, môžete vybrať ďalšiu ponuku; keď iné ponuky nie sú, preprava sa vráti na burzu a ide ďalším vhodným vozidlám. Ak neprídu žiadne ponuky, dostanete upozornenie a môžete zvýšiť cenu alebo poslať prepravu priamo kamiónu, ktorý poznáte.",
    },
    {
      q: "Môžem RAHTIS prepojiť s naším systémom?",
      a: "Áno. Cez REST API prepravy vytvárate a sledujete, podpísané webhooky hlásia zmeny stavu. API je popísané v OpenAPI 3.1 v dokumentácii API a kľúč si vytvoríte v prehľade.",
    },
  ],
  finalTitle: "Zverejnite svoju prvú prepravu",
  finalText:
    "Zaregistrujte firmu, zverejnite prepravu a vyberte si z ponúk. Pre špeditérov zadarmo.",
  teaserEyebrow: "Pre špeditérov",
  teaserTitle: "Dopravcovia pre vaše náklady – zadarmo",
  teaserText:
    "Zadajte výmeny návesov, kontajnery a expresné prepravy raz, vyberte si z ponúk overených dopravcov a sledujte každú prepravu krok za krokom. Bez provízie.",
  teaserCta: "Viac informácií",
  footerLink: "RAHTIS pre špeditérov",
  serviceType: "Burza nákladov pre špeditérov",
  features_ld: [
    "Výmeny návesov, kontajnerová preprava (20–45 stôp) a expresná preprava",
    "Zverejnenie na burze nákladov, priamo stálemu vozidlu alebo najprv vlastným vozidlám",
    "Pevná cena s až tromi ponukami alebo dopyt na cenu s až desiatimi",
    "Koncept zákazky z e-mailu, PDF alebo fotky",
    "Sledovanie krok za krokom, nákladný list CMR a fotky",
    "Automaticky prekladané správy s dopravcom a vodičom",
    "Týždenný report",
    "Bezplatné REST API a podpísané webhooky",
  ],
};

const hu: LandingCopy = {
  metaTitle: "Szállítmányozóknak: fuvarozó minden rakományhoz",
  metaDescription:
    "Tegye közzé egyszer a félpótkocsi-cserét, a konténert vagy az expresszfuvart, válasszon ellenőrzött fuvarozót az ajánlatok közül, és kövesse a fuvart lépésről lépésre. Szállítmányozóknak ingyenes.",
  eyebrow: "RAHTIS szállítmányozóknak",
  title: "Fuvarozó minden rakományhoz – ingyen",
  lede: "Tegye közzé egyszer a félpótkocsi-cserét, a konténerfuvart vagy az expresszfuvart. A jóváhagyott fuvarozók ajánlatot tesznek, Ön kiválasztja a járművet, és lépésről lépésre követi a fuvart. A megállapodás közvetlenül a fuvarozóval jön létre, a RAHTIS nem számít fel jutalékot.",
  ctaApply: "Csatlakozzon a RAHTIS-hoz",
  ctaSignIn: "Bejelentkezés",
  dayTitle: "Így zajlik egy fuvar",
  day: [
    {
      title: "Beérkezik a megrendelés",
      text: "Írja be a fuvart, vagy továbbítsa a RAHTIS-nak az ügyfél megrendelő e-mailjét, PDF-jét vagy fotóját. Ebből megrendelés-tervezet lesz, amelyet közzététel előtt ellenőriz.",
    },
    {
      title: "Közzététel egyszer",
      text: "A fuvarbörzére a megfelelő jóváhagyott járművel rendelkező fuvarozóknak, közvetlenül az egyik állandó járművének, vagy először 2–10 saját járművének, és csak utána a börzére.",
    },
    {
      title: "Ajánlat kiválasztása",
      text: "Fix árnál legfeljebb három fuvarozó tehet ajánlatot; árajánlatkérésnél legfeljebb tíz adja meg az árát. Látja az értékeléseket, az Ellenőrzött jelvényt, a fuvarok számát, a pontosságot, a járművet és a sofőr nyelveit. Nincs licit: a fuvarozók nem látják egymás árait.",
    },
    {
      title: "Minden lépés követése",
      text: "Érkezések, rakodás, lerakodás és késési értesítések egy nézetben. A fuvarozónak és a sofőrnek írt üzenetek fordítva érkeznek – mindenki a saját nyelvén olvas.",
    },
    {
      title: "Kiszállítva",
      text: "Fuvarlevél (CMR) és fotók a rakodásról, a lerakodásról és a sérülésekről a fuvarnál. Heti jelentés az összes fuvarról, kimutatások PDF, Excel és CSV formátumban.",
    },
  ],
  featuresTitle: "Amit kap",
  features: [
    {
      title: "Félpótkocsi-cserék, konténerek, expressz",
      text: "Félpótkocsi-cserék kikötők, terminálok és ügyfelek között. 20, 30, 40 és 45 láb konténerek fuvarozása a konténerszám ellenőrzésével. Expresszfuvarok kisteherautóval vagy tehergépkocsival.",
    },
    {
      title: "Az Ön állandó járművei",
      text: "Az a kamion, amely már fuvarozott Önnek, és amelynek fuvarozója engedélyezi a közvetlen megrendeléseket, felvehető az állandó járművei közé. Küldje neki közvetlenül a fuvart, vagy ajánlja fel először saját járműveinek.",
    },
    {
      title: "Megrendelések e-mailből",
      text: "Cége saját címet kap, amelyre továbbíthatja az ügyfelek megrendelő e-mailjeit. Szöveget is beilleszthet, vagy feltölthet egy PDF-et vagy fotót. A megrendelésből tervezet lesz – Ön nélkül semmi sem kerül közzétételre.",
    },
    {
      title: "Mindenki a saját nyelvén",
      text: "A fuvarhoz tartozó üzenetek Ön, a fuvarozó és a sofőr között automatikusan fordítódnak. Egy finn szállítmányozó, egy észt fuvarozó és egy lengyel sofőr megérti egymást.",
    },
    {
      title: "Ellenőrzött fuvarozók",
      text: "Minden fuvarozót ellenőrzünk az első fuvar előtt: cégjegyzék, fuvarozási engedély és biztosítás, és minden járművet külön hagyunk jóvá. Az Ellenőrzött jelvény azt mutatja, hogy a megrendelő felelősségéről szóló finn törvény szerinti igazolások érvényesek.",
    },
    {
      title: "API és webhookok",
      text: "Kösse össze TMS- vagy ERP-rendszerével: REST API és aláírt webhookok, OpenAPI 3.1 leírással, a kulcs az irányítópulton. Ingyenes – nincs havidíj és nincs hívásonkénti díj.",
    },
  ],
  priceTitle: "Ár",
  priceText:
    "Szállítmányozóknak a RAHTIS ingyenes: nincs havidíj, nincs százalék a fuvarok után, és az API sem kerül pénzbe. A fuvarozó közvetlenül Önnek számlázza a fuvar árát.",
  faqTitle: "Gyakori kérdések",
  faq: [
    {
      q: "Mennyibe kerül a RAHTIS egy szállítmányozónak?",
      a: "Semmibe. Nincs havidíj, nincs százalék a fuvarok után, és az API ingyenes. A fuvarozók havidíjat fizetnek minden használt járműért.",
    },
    {
      q: "Kivel jön létre a megállapodás?",
      a: "Közvetlenül azzal a fuvarozóval, amely elvállalja a fuvart. A fuvarozó Önnek számláz, a RAHTIS nem számít fel jutalékot.",
    },
    {
      q: "Használhatom a saját fuvarozóimat?",
      a: "Igen. Az Önnek már fuvarozó kamionok felvehetők az állandó járművei közé, ha fuvarozójuk engedélyezi a közvetlen megrendeléseket. Küldje a fuvart közvetlenül egy kamionnak, vagy először egy 2–10 kamionból álló csoportnak, majd a fuvarbörzére.",
    },
    {
      q: "Hogyan ellenőrzik a cégeket?",
      a: "Minden felet ellenőrzünk. Fuvarozók: cégjegyzék, fuvarozási engedély és biztosítás, és minden járművet ember hagy jóvá. A szállítmányozókat a finn cégjegyzékben keressük; ha a cég ott nem található meg automatikusan, az első fuvar közzététele előtt feltölti a cégkivonatot és a szállítmányozói felelősségbiztosítást. Így a fuvarozó tudja, kinek fuvaroz.",
    },
    {
      q: "Mi történik, ha senki sem tesz ajánlatot, vagy egy kamion visszamondja?",
      a: "Ha a kiválasztott fuvarozó 15 percen belül nem erősít meg, vagy visszamondja, választhatja a következő ajánlatot; ha nincs más ajánlat, a fuvar visszakerül a börzére, és a következő megfelelő járművekhez jut. Ha nem érkezik ajánlat, értesítést kap, és emelheti az árat, vagy közvetlenül egy ismert kamionnak küldheti a fuvart.",
    },
    {
      q: "Összeköthetem a RAHTIS-t a saját rendszerünkkel?",
      a: "Igen. A REST API-val fuvarokat hozhat létre és követhet, az aláírt webhookok pedig jelzik az állapotváltozásokat. Az API leírása OpenAPI 3.1 formátumban az API-dokumentációban található, a kulcsot az irányítópulton hozhatja létre.",
    },
  ],
  finalTitle: "Tegye közzé első fuvarját",
  finalText:
    "Regisztrálja cégét, tegyen közzé egy fuvart, és válasszon az ajánlatok közül. Szállítmányozóknak ingyenes.",
  teaserEyebrow: "Szállítmányozóknak",
  teaserTitle: "Fuvarozók a rakományaihoz – ingyen",
  teaserText:
    "Tegye közzé egyszer a félpótkocsi-cseréket, konténereket és expresszfuvarokat, válasszon ellenőrzött fuvarozók ajánlatai közül, és kövessen minden fuvart lépésről lépésre. Jutalék nélkül.",
  teaserCta: "Tudjon meg többet",
  footerLink: "RAHTIS szállítmányozóknak",
  serviceType: "Fuvarbörze szállítmányozóknak",
  features_ld: [
    "Félpótkocsi-cserék, konténerfuvarozás (20–45 láb) és expresszfuvarozás",
    "Közzététel a fuvarbörzén, közvetlenül egy állandó járműnek vagy először a saját járműveknek",
    "Fix ár legfeljebb három ajánlattal, vagy árajánlatkérés legfeljebb tízzel",
    "Megrendelés-tervezet e-mailből, PDF-ből vagy fotóból",
    "Lépésről lépésre követés, fuvarlevél (CMR) és fotók",
    "Automatikusan fordított üzenetek a fuvarozóval és a sofőrrel",
    "Heti jelentés",
    "Ingyenes REST API és aláírt webhookok",
  ],
};

export const FORWARDERS: Record<Locale, LandingCopy> = {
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
export const forwardersPath = (locale: Locale) =>
  `/${locale}/${locale === "fi" ? "huolitsijoille" : "forwarders"}`;

/** Фото баннера — оно же картинка превью (og:image). */
export const FORWARDERS_PHOTO = {
  url: "/media/huolinta-hero.webp",
  width: 1456,
  height: 816,
} as const;
