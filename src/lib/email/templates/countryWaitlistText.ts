import type { Locale } from '../../i18n/config';
import type { EmailBlock } from '../layout';

/**
 * Письмо человеку, вставшему в лист ожидания страны (27.11.2026).
 *
 * На языке сайта, на котором заполнена форма: компания из Болгарии или
 * Сербии открывает сайт по-английски, из Молдовы — по-румынски или
 * по-русски; у письма переключателя языка нет.
 *
 * Название страны в предложения не ставится: в финском, эстонском,
 * литовском, латышском, польском, русском и румынском его пришлось бы
 * склонять («maassa Bulgaria» режет глаз). В тексте — «ваша страна»,
 * сама страна — строкой фактов (Intl.DisplayNames, именительный падеж).
 *
 * Обращение к компании — на «вы» везде, где это различается.
 *
 * Модуль без импортов значений: его читает node --test напрямую
 * (countryWaitlist.test.mjs). Вёрстку собирает countryWaitlist.ts.
 */

type Texts = {
  signature: string;
  neverAsk: string;
  tagline: string;
  greeting: string;
  subject: string;
  heading: string;
  preheader: string;
  thanks: string;
  notYet: string;
  promise: string;
  routes: string;
  country: string;
  withdraw: string;
};

const fi: Texts = {
  signature: 'RAHTIS-tiimi',
  neverAsk: 'Emme koskaan kysy salasanaasi sähköpostitse emmekä puhelimitse.',
  tagline: 'Kuljetusten hallinta ja rahtipörssi · Eurooppa',
  greeting: 'Hei,',
  subject: 'RAHTIS: olette odotuslistalla',
  heading: 'Olette RAHTIS-odotuslistalla',
  preheader: 'Ilmoitamme sähköpostilla, kun RAHTIS avautuu maassanne.',
  thanks: 'Kiitos kiinnostuksesta RAHTIS-palveluun.',
  notYet: 'RAHTIS ei vielä toimi maassanne, joten yritystiliä ei luotu eikä hakemusta käsitellä.',
  promise: 'Lähetämme tähän osoitteeseen viestin, kun RAHTIS avautuu maassanne.',
  routes: 'Maanne kautta kulkevia reittejä voi jo nyt käyttää tilauksissa: palvelun maissa toimivat yritykset voivat julkaista kuljetuksia, joiden nouto, toimitus tai kauttakulku on maassanne.',
  country: 'Maa',
  withdraw: 'Jos haluatte, että poistamme tietonne listalta, vastatkaa tähän viestiin. Muussa tapauksessa tiedot poistetaan 24 kuukauden kuluttua.',
};

const en: Texts = {
  signature: 'The RAHTIS team',
  neverAsk: 'We never ask for your password by email or over the phone.',
  tagline: 'Transport management and freight exchange · Europe',
  greeting: 'Hello,',
  subject: 'RAHTIS: you are on the waitlist',
  heading: 'You are on the RAHTIS waitlist',
  preheader: 'We will email you when RAHTIS opens in your country.',
  thanks: 'Thank you for your interest in RAHTIS.',
  notYet: 'RAHTIS does not operate in your country yet, so no company account has been created and no application will be processed.',
  promise: 'We will email you at this address when RAHTIS opens in your country.',
  routes: 'Routes through your country can already be used in orders: companies in the countries where RAHTIS operates can publish transports with pickup, delivery or transit in your country.',
  country: 'Country',
  withdraw: 'If you would like us to remove your details from the list, just reply to this email. Otherwise they are deleted after 24 months.',
};

const sv: Texts = {
  signature: 'RAHTIS-teamet',
  neverAsk: 'Vi frågar aldrig efter ditt lösenord via e-post eller telefon.',
  tagline: 'Transportledning och lastbörs · Europa',
  greeting: 'Hej,',
  subject: 'RAHTIS: ni står på väntelistan',
  heading: 'Ni står på RAHTIS väntelista',
  preheader: 'Vi meddelar er via e-post när RAHTIS öppnar i ert land.',
  thanks: 'Tack för ert intresse för RAHTIS.',
  notYet: 'RAHTIS är ännu inte verksamt i ert land, så inget företagskonto har skapats och ingen ansökan behandlas.',
  promise: 'Vi skickar ett meddelande till den här adressen när RAHTIS öppnar i ert land.',
  routes: 'Rutter genom ert land kan redan användas i beställningar: företag i länder där RAHTIS finns kan publicera transporter med upphämtning, leverans eller transit i ert land.',
  country: 'Land',
  withdraw: 'Om ni vill att vi tar bort era uppgifter från listan räcker det att svara på det här meddelandet. Annars raderas de efter 24 månader.',
};

const et: Texts = {
  signature: 'RAHTIS meeskond',
  neverAsk: 'Me ei küsi kunagi teie parooli e-posti ega telefoni teel.',
  tagline: 'Veokorraldus ja veobörs · Euroopa',
  greeting: 'Tere!',
  subject: 'RAHTIS: olete ootenimekirjas',
  heading: 'Olete RAHTIS-e ootenimekirjas',
  preheader: 'Anname e-posti teel teada, kui RAHTIS teie riigis avatakse.',
  thanks: 'Täname huvi eest RAHTIS-e vastu.',
  notYet: 'RAHTIS ei tööta veel teie riigis, seetõttu ettevõtte kontot ei loodud ja taotlust ei menetleta.',
  promise: 'Saadame sellele aadressile kirja, kui RAHTIS teie riigis avatakse.',
  routes: 'Teie riiki läbivaid marsruute saab tellimustes juba kasutada: RAHTIS-e riikide ettevõtted saavad avaldada vedusid, mille pealelaadimine, mahalaadimine või transiit on teie riigis.',
  country: 'Riik',
  withdraw: 'Kui soovite, et eemaldaksime teie andmed nimekirjast, vastake sellele kirjale. Vastasel juhul kustutatakse andmed 24 kuu pärast.',
};

const ru: Texts = {
  signature: 'Команда RAHTIS',
  neverAsk: 'Мы никогда не спрашиваем ваш пароль по электронной почте или по телефону.',
  tagline: 'Управление перевозками и биржа грузов · Европа',
  greeting: 'Здравствуйте!',
  subject: 'RAHTIS: вы в листе ожидания',
  heading: 'Вы в листе ожидания RAHTIS',
  preheader: 'Мы напишем вам, когда RAHTIS начнёт работать в вашей стране.',
  thanks: 'Спасибо за интерес к RAHTIS.',
  notYet: 'RAHTIS пока не работает в вашей стране, поэтому аккаунт компании не создан и заявка рассматриваться не будет.',
  promise: 'Мы напишем на этот адрес, когда RAHTIS начнёт работать в вашей стране.',
  routes: 'Маршруты через вашу страну уже можно использовать в заказах: компании из стран, где работает RAHTIS, могут публиковать перевозки с погрузкой, выгрузкой или транзитом в вашей стране.',
  country: 'Страна',
  withdraw: 'Если вы хотите, чтобы мы удалили ваши данные из списка, просто ответьте на это письмо. Иначе они будут удалены через 24 месяца.',
};

const de: Texts = {
  signature: 'Ihr RAHTIS-Team',
  neverAsk: 'Wir fragen Sie niemals per E-Mail oder Telefon nach Ihrem Passwort.',
  tagline: 'Transportmanagement und Frachtenbörse · Europa',
  greeting: 'Guten Tag,',
  subject: 'RAHTIS: Sie stehen auf der Warteliste',
  heading: 'Sie stehen auf der RAHTIS-Warteliste',
  preheader: 'Wir benachrichtigen Sie per E-Mail, sobald RAHTIS in Ihrem Land startet.',
  thanks: 'Vielen Dank für Ihr Interesse an RAHTIS.',
  notYet: 'RAHTIS ist in Ihrem Land noch nicht verfügbar. Daher wurde kein Firmenkonto angelegt und es wird kein Antrag bearbeitet.',
  promise: 'Wir schreiben Ihnen an diese Adresse, sobald RAHTIS in Ihrem Land startet.',
  routes: 'Strecken durch Ihr Land können schon jetzt in Aufträgen genutzt werden: Unternehmen aus den RAHTIS-Ländern können Transporte mit Abholung, Zustellung oder Transit in Ihrem Land veröffentlichen.',
  country: 'Land',
  withdraw: 'Wenn wir Ihre Daten von der Liste löschen sollen, antworten Sie einfach auf diese E-Mail. Andernfalls werden sie nach 24 Monaten gelöscht.',
};

const pl: Texts = {
  signature: 'Zespół RAHTIS',
  neverAsk: 'Nigdy nie prosimy o hasło e-mailem ani telefonicznie.',
  tagline: 'Zarządzanie transportem i giełda ładunków · Europa',
  greeting: 'Dzień dobry,',
  subject: 'RAHTIS: są Państwo na liście oczekujących',
  heading: 'Są Państwo na liście oczekujących RAHTIS',
  preheader: 'Powiadomimy Państwa e-mailem, gdy RAHTIS zacznie działać w Państwa kraju.',
  thanks: 'Dziękujemy za zainteresowanie RAHTIS.',
  notYet: 'RAHTIS nie działa jeszcze w Państwa kraju, dlatego nie utworzono konta firmy i wniosek nie będzie rozpatrywany.',
  promise: 'Napiszemy na ten adres, gdy RAHTIS zacznie działać w Państwa kraju.',
  routes: 'Trasy przez Państwa kraj można już wykorzystywać w zleceniach: firmy z krajów, w których działa RAHTIS, mogą publikować przewozy z załadunkiem, rozładunkiem lub tranzytem w Państwa kraju.',
  country: 'Kraj',
  withdraw: 'Jeśli chcą Państwo, abyśmy usunęli dane z listy, wystarczy odpowiedzieć na tę wiadomość. W przeciwnym razie zostaną usunięte po 24 miesiącach.',
};

const lt: Texts = {
  signature: 'RAHTIS komanda',
  neverAsk: 'Niekada neprašome jūsų slaptažodžio el. paštu ar telefonu.',
  tagline: 'Transporto valdymas ir krovinių birža · Europa',
  greeting: 'Sveiki,',
  subject: 'RAHTIS: esate laukiančiųjų sąraše',
  heading: 'Esate RAHTIS laukiančiųjų sąraše',
  preheader: 'Pranešime el. paštu, kai RAHTIS pradės veikti jūsų šalyje.',
  thanks: 'Dėkojame, kad domitės RAHTIS.',
  notYet: 'RAHTIS jūsų šalyje dar neveikia, todėl įmonės paskyra nesukurta ir paraiška nebus nagrinėjama.',
  promise: 'Parašysime šiuo adresu, kai RAHTIS pradės veikti jūsų šalyje.',
  routes: 'Maršrutus per jūsų šalį jau galima naudoti užsakymuose: įmonės iš šalių, kuriose veikia RAHTIS, gali skelbti pervežimus su pakrovimu, iškrovimu ar tranzitu jūsų šalyje.',
  country: 'Šalis',
  withdraw: 'Jei norite, kad pašalintume jūsų duomenis iš sąrašo, tiesiog atsakykite į šį laišką. Kitu atveju jie bus ištrinti po 24 mėnesių.',
};

const lv: Texts = {
  signature: 'RAHTIS komanda',
  neverAsk: 'Mēs nekad neprasām Jūsu paroli e-pastā vai pa tālruni.',
  tagline: 'Transporta vadība un kravu birža · Eiropa',
  greeting: 'Labdien!',
  subject: 'RAHTIS: Jūs esat gaidītāju sarakstā',
  heading: 'Jūs esat RAHTIS gaidītāju sarakstā',
  preheader: 'Mēs Jums paziņosim e-pastā, kad RAHTIS sāks darboties Jūsu valstī.',
  thanks: 'Paldies par interesi par RAHTIS.',
  notYet: 'RAHTIS Jūsu valstī vēl nedarbojas, tāpēc uzņēmuma konts netika izveidots un pieteikums netiks izskatīts.',
  promise: 'Mēs rakstīsim uz šo adresi, kad RAHTIS sāks darboties Jūsu valstī.',
  routes: 'Maršrutus caur Jūsu valsti jau tagad var izmantot pasūtījumos: uzņēmumi no valstīm, kurās darbojas RAHTIS, var publicēt pārvadājumus ar iekraušanu, izkraušanu vai tranzītu Jūsu valstī.',
  country: 'Valsts',
  withdraw: 'Ja vēlaties, lai mēs dzēstu Jūsu datus no saraksta, vienkārši atbildiet uz šo e-pastu. Pretējā gadījumā tie tiks dzēsti pēc 24 mēnešiem.',
};

const nl: Texts = {
  signature: 'Het RAHTIS-team',
  neverAsk: 'Wij vragen u nooit per e-mail of telefoon om uw wachtwoord.',
  tagline: 'Transportbeheer en vrachtbeurs · Europa',
  greeting: 'Hallo,',
  subject: 'RAHTIS: u staat op de wachtlijst',
  heading: 'U staat op de RAHTIS-wachtlijst',
  preheader: 'We laten het u per e-mail weten zodra RAHTIS in uw land beschikbaar is.',
  thanks: 'Bedankt voor uw interesse in RAHTIS.',
  notYet: 'RAHTIS is nog niet actief in uw land. Er is daarom geen bedrijfsaccount aangemaakt en er wordt geen aanvraag behandeld.',
  promise: 'We sturen een bericht naar dit adres zodra RAHTIS in uw land beschikbaar is.',
  routes: 'Routes door uw land kunnen nu al in opdrachten worden gebruikt: bedrijven uit landen waar RAHTIS actief is, kunnen transporten publiceren met laden, lossen of doorvoer in uw land.',
  country: 'Land',
  withdraw: 'Wilt u dat we uw gegevens van de lijst verwijderen? Beantwoord dan gewoon deze e-mail. Anders worden ze na 24 maanden verwijderd.',
};

const fr: Texts = {
  signature: 'L’équipe RAHTIS',
  neverAsk: 'Nous ne vous demandons jamais votre mot de passe par e-mail ou par téléphone.',
  tagline: 'Gestion des transports et bourse de fret · Europe',
  greeting: 'Bonjour,',
  subject: 'RAHTIS : vous êtes sur la liste d’attente',
  heading: 'Vous êtes sur la liste d’attente RAHTIS',
  preheader: 'Nous vous préviendrons par e-mail dès que RAHTIS sera disponible dans votre pays.',
  thanks: 'Merci de l’intérêt que vous portez à RAHTIS.',
  notYet: 'RAHTIS n’est pas encore disponible dans votre pays : aucun compte d’entreprise n’a donc été créé et aucune demande ne sera traitée.',
  promise: 'Nous vous écrirons à cette adresse dès que RAHTIS sera disponible dans votre pays.',
  routes: 'Les itinéraires passant par votre pays peuvent déjà être utilisés dans les commandes : les entreprises des pays où RAHTIS est présent peuvent publier des transports avec chargement, livraison ou transit dans votre pays.',
  country: 'Pays',
  withdraw: 'Si vous souhaitez que nous retirions vos données de la liste, il vous suffit de répondre à cet e-mail. À défaut, elles sont supprimées au bout de 24 mois.',
};

const ro: Texts = {
  signature: 'Echipa RAHTIS',
  neverAsk: 'Nu vă cerem niciodată parola prin e-mail sau la telefon.',
  tagline: 'Managementul transporturilor și bursă de mărfuri · Europa',
  greeting: 'Bună ziua,',
  subject: 'RAHTIS: sunteți pe lista de așteptare',
  heading: 'Sunteți pe lista de așteptare RAHTIS',
  preheader: 'Vă anunțăm prin e-mail când RAHTIS devine disponibil în țara dumneavoastră.',
  thanks: 'Vă mulțumim pentru interesul față de RAHTIS.',
  notYet: 'RAHTIS nu funcționează încă în țara dumneavoastră, așa că nu a fost creat un cont de companie și nu va fi analizată nicio cerere.',
  promise: 'Vă vom scrie la această adresă când RAHTIS devine disponibil în țara dumneavoastră.',
  routes: 'Rutele prin țara dumneavoastră pot fi folosite deja în comenzi: companiile din țările în care funcționează RAHTIS pot publica transporturi cu încărcare, descărcare sau tranzit în țara dumneavoastră.',
  country: 'Țara',
  withdraw: 'Dacă doriți să vă ștergem datele din listă, este suficient să răspundeți la acest e-mail. În caz contrar, ele sunt șterse după 24 de luni.',
};

const cs: Texts = {
  signature: 'Tým RAHTIS',
  neverAsk: 'Nikdy po vás nebudeme chtít heslo e-mailem ani po telefonu.',
  tagline: 'Řízení dopravy a burza nákladů · Evropa',
  greeting: 'Dobrý den,',
  subject: 'RAHTIS: jste na čekací listině',
  heading: 'Jste na čekací listině RAHTIS',
  preheader: 'Až RAHTIS spustíme ve vaší zemi, dáme vám vědět e-mailem.',
  thanks: 'Děkujeme za váš zájem o RAHTIS.',
  notYet: 'RAHTIS ve vaší zemi zatím nefunguje, proto nebyl vytvořen firemní účet a žádost nebude zpracována.',
  promise: 'Až RAHTIS ve vaší zemi spustíme, napíšeme vám na tuto adresu.',
  routes: 'Trasy přes vaši zemi lze v zakázkách používat už teď: firmy ze zemí, kde RAHTIS funguje, mohou zveřejňovat přepravy s nakládkou, vykládkou nebo tranzitem ve vaší zemi.',
  country: 'Země',
  withdraw: 'Pokud chcete, abychom vaše údaje ze seznamu odstranili, stačí odpovědět na tento e-mail. Jinak se smažou po 24 měsících.',
};

const TEXTS: Record<Locale, Texts> = { fi, en, sv, et, ru, de, pl, lt, lv, nl, fr, ro, cs };

export type CountryWaitlistContent = {
  subject: string;
  heading: string;
  preheader: string;
  blocks: EmailBlock[];
  signature: string;
  neverAsk: string;
  tagline: string;
};

/** Название страны на языке письма; незнакомый код — сам код. */
export function waitlistCountryName(locale: string, code: string): string {
  try {
    return new Intl.DisplayNames([locale === 'en' ? 'en-GB' : locale], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/**
 * Содержание письма-подтверждения на языке сайта; незнакомый язык — английский.
 * Только наш текст и страна: адрес не проверен, текста из формы в письме нет.
 */
export function countryWaitlistContent(locale: string, input: { country: string }): CountryWaitlistContent {
  const known = Object.prototype.hasOwnProperty.call(TEXTS, locale);
  const t = known ? TEXTS[locale as Locale] : TEXTS.en;
  const lang = known ? locale : 'en';

  const blocks: EmailBlock[] = [
    { kind: 'text', value: t.greeting },
    { kind: 'text', value: t.thanks },
    {
      kind: 'facts',
      rows: [[t.country, waitlistCountryName(lang, input.country)]],
    },
    { kind: 'text', value: t.notYet },
    { kind: 'text', value: t.promise },
    { kind: 'text', value: t.routes },
    { kind: 'note', value: t.withdraw },
  ];

  return {
    subject: t.subject,
    heading: t.heading,
    preheader: t.preheader,
    blocks,
    signature: t.signature,
    neverAsk: t.neverAsk,
    tagline: t.tagline,
  };
}

/** Письмо оператору — по-фински, как остальные письма о заявках. */
export function countryWaitlistOperatorContent(input: {
  country: string;
  companyName: string;
  contactName: string | null;
  email: string;
  phone: string | null;
  role: string;
  vehicles: number | null;
  comment: string | null;
  partnerCode: string | null;
  locale: string;
  adminLink: string;
}): { subject: string; heading: string; preheader: string; blocks: EmailBlock[] } {
  const roles: Record<string, string> = {
    CARRIER: 'Kuljetusliike',
    SHIPPER: 'Rahdinantaja tai huolitsija',
    BOTH: 'Molemmat',
  };
  const country = waitlistCountryName('fi', input.country);
  const rows: Array<[string, string]> = [
    ['Maa', `${country} (${input.country})`],
    ['Yritys', input.companyName],
    ['Rooli', roles[input.role] ?? input.role],
    ['Sähköposti', input.email],
  ];
  if (input.contactName) rows.push(['Yhteyshenkilö', input.contactName]);
  if (input.phone) rows.push(['Puhelin', input.phone]);
  if (input.vehicles !== null) rows.push(['Autoja', String(input.vehicles)]);
  if (input.partnerCode) rows.push(['Kumppanin koodi', input.partnerCode]);
  rows.push(['Kieli', input.locale]);

  const heading = `Uusi odotuslistalainen: ${country}`;
  return {
    subject: `RAHTIS · ${heading}`,
    heading,
    preheader: input.companyName,
    blocks: [
      { kind: 'facts', rows },
      ...(input.comment ? [{ kind: 'text' as const, value: input.comment }] : []),
      { kind: 'button', label: 'Avaa odotuslista', href: input.adminLink },
    ],
  };
}
