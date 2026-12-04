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
  /* Письмо «страна открылась» (03.12.2026): заголовок = тема. */
  openSubject: string;
  openPreheader: string;
  openNow: string;
  openApply: string;
  openButton: string;
  openLink: string;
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
  openSubject: 'RAHTIS on nyt avattu maassanne',
  openPreheader: 'Maanne yritykset voivat nyt hakea RAHTIS-palveluun.',
  openNow: 'Kuten lupasimme, kun liityitte odotuslistalle: RAHTIS ottaa nyt vastaan yrityksiä maastanne.',
  openApply: 'Täyttäkää hakemus alla olevasta painikkeesta. Yrityksen nimi ja maa ovat valmiina; tarkistamme yrityksen julkisesta rekisteristä ja käsittelemme hakemuksen.',
  openButton: 'Täytä hakemus',
  openLink: 'Linkki on henkilökohtainen ja voimassa, kunnes hakemus on lähetetty. Kysyttävää? Vastatkaa tähän viestiin.',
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
  openSubject: 'RAHTIS is now open in your country',
  openPreheader: 'Companies from your country can now apply to RAHTIS.',
  openNow: 'As promised when you joined the waitlist: RAHTIS now accepts companies from your country.',
  openApply: 'Fill in the application with the button below. Your company name and country are already filled in; we check the company in the public register and review the application.',
  openButton: 'Fill in the application',
  openLink: 'The link is personal and stays valid until the application is submitted. Questions? Just reply to this email.',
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
  openSubject: 'RAHTIS är nu öppet i ert land',
  openPreheader: 'Företag från ert land kan nu ansöka till RAHTIS.',
  openNow: 'Som vi lovade när ni anmälde er till väntelistan: RAHTIS tar nu emot företag från ert land.',
  openApply: 'Fyll i ansökan via knappen nedan. Företagets namn och land är redan ifyllda; vi kontrollerar företaget i det offentliga registret och behandlar ansökan.',
  openButton: 'Fyll i ansökan',
  openLink: 'Länken är personlig och gäller tills ansökan har skickats. Frågor? Svara bara på det här mejlet.',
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
  openSubject: 'RAHTIS on nüüd teie riigis avatud',
  openPreheader: 'Teie riigi ettevõtted saavad nüüd RAHTIS-ega liituda.',
  openNow: 'Nagu ootenimekirja lisamisel lubasime: RAHTIS võtab nüüd vastu ettevõtteid teie riigist.',
  openApply: 'Täitke taotlus allpool oleva nupu kaudu. Ettevõtte nimi ja riik on juba täidetud; kontrollime ettevõtet avalikust registrist ja vaatame taotluse läbi.',
  openButton: 'Täida taotlus',
  openLink: 'Link on isiklik ja kehtib, kuni taotlus on esitatud. Küsimusi? Vastake sellele kirjale.',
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
  openSubject: 'RAHTIS теперь работает в вашей стране',
  openPreheader: 'Компании из вашей страны теперь могут подать заявку в RAHTIS.',
  openNow: 'Как мы и обещали, когда вы записались в лист ожидания: RAHTIS теперь принимает компании из вашей страны.',
  openApply: 'Заполните заявку по кнопке ниже. Название компании и страна уже подставлены; мы проверим компанию в открытом реестре и рассмотрим заявку.',
  openButton: 'Заполнить заявку',
  openLink: 'Ссылка личная и действует, пока заявка не подана. Есть вопросы? Просто ответьте на это письмо.',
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
  openSubject: 'RAHTIS ist jetzt in Ihrem Land verfügbar',
  openPreheader: 'Unternehmen aus Ihrem Land können sich jetzt bei RAHTIS bewerben.',
  openNow: 'Wie bei Ihrer Eintragung in die Warteliste versprochen: RAHTIS nimmt jetzt Unternehmen aus Ihrem Land auf.',
  openApply: 'Füllen Sie den Antrag über die Schaltfläche unten aus. Firmenname und Land sind bereits eingetragen; wir prüfen das Unternehmen im öffentlichen Register und prüfen den Antrag.',
  openButton: 'Antrag ausfüllen',
  openLink: 'Der Link ist persönlich und gilt, bis der Antrag abgeschickt ist. Fragen? Antworten Sie einfach auf diese E-Mail.',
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
  openSubject: 'RAHTIS działa już w Państwa kraju',
  openPreheader: 'Firmy z Państwa kraju mogą już zgłaszać się do RAHTIS.',
  openNow: 'Zgodnie z obietnicą złożoną przy zapisie na listę oczekujących: RAHTIS przyjmuje już firmy z Państwa kraju.',
  openApply: 'Prosimy wypełnić zgłoszenie, klikając przycisk poniżej. Nazwa firmy i kraj są już wpisane; sprawdzimy firmę w publicznym rejestrze i rozpatrzymy zgłoszenie.',
  openButton: 'Wypełnij zgłoszenie',
  openLink: 'Link jest osobisty i ważny do wysłania zgłoszenia. Pytania? Wystarczy odpowiedzieć na tę wiadomość.',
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
  openSubject: 'RAHTIS jau veikia jūsų šalyje',
  openPreheader: 'Jūsų šalies įmonės jau gali teikti paraiškas RAHTIS.',
  openNow: 'Kaip žadėjome, kai užsiregistravote laukiančiųjų sąraše: RAHTIS jau priima įmones iš jūsų šalies.',
  openApply: 'Užpildykite paraišką paspaudę mygtuką žemiau. Įmonės pavadinimas ir šalis jau įrašyti; patikrinsime įmonę viešame registre ir išnagrinėsime paraišką.',
  openButton: 'Pildyti paraišką',
  openLink: 'Nuoroda asmeninė ir galioja, kol paraiška pateikta. Klausimų? Tiesiog atsakykite į šį laišką.',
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
  openSubject: 'RAHTIS tagad darbojas jūsu valstī',
  openPreheader: 'Jūsu valsts uzņēmumi tagad var pieteikties RAHTIS.',
  openNow: 'Kā solījām, kad pievienojāties gaidīšanas sarakstam: RAHTIS tagad pieņem uzņēmumus no jūsu valsts.',
  openApply: 'Aizpildiet pieteikumu, izmantojot pogu zemāk. Uzņēmuma nosaukums un valsts jau ir aizpildīti; mēs pārbaudīsim uzņēmumu publiskajā reģistrā un izskatīsim pieteikumu.',
  openButton: 'Aizpildīt pieteikumu',
  openLink: 'Saite ir personiska un derīga, līdz pieteikums ir iesniegts. Jautājumi? Atbildiet uz šo e-pastu.',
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
  openSubject: 'RAHTIS is nu beschikbaar in uw land',
  openPreheader: 'Bedrijven uit uw land kunnen zich nu aanmelden bij RAHTIS.',
  openNow: 'Zoals beloofd toen u zich op de wachtlijst zette: RAHTIS neemt nu bedrijven uit uw land aan.',
  openApply: 'Vul de aanvraag in via de knop hieronder. Bedrijfsnaam en land zijn al ingevuld; wij controleren het bedrijf in het openbare register en beoordelen de aanvraag.',
  openButton: 'Aanvraag invullen',
  openLink: 'De link is persoonlijk en blijft geldig tot de aanvraag is verstuurd. Vragen? Beantwoord gewoon deze e-mail.',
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
  openSubject: 'RAHTIS est désormais disponible dans votre pays',
  openPreheader: 'Les entreprises de votre pays peuvent désormais s’inscrire sur RAHTIS.',
  openNow: 'Comme promis lors de votre inscription sur la liste d’attente : RAHTIS accepte désormais les entreprises de votre pays.',
  openApply: 'Remplissez la demande avec le bouton ci-dessous. Le nom de l’entreprise et le pays sont déjà indiqués ; nous vérifions l’entreprise dans le registre public et examinons la demande.',
  openButton: 'Remplir la demande',
  openLink: 'Le lien est personnel et reste valable jusqu’à l’envoi de la demande. Des questions ? Répondez simplement à cet e-mail.',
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
  openSubject: 'RAHTIS este acum disponibil în țara dumneavoastră',
  openPreheader: 'Companiile din țara dumneavoastră se pot înscrie acum în RAHTIS.',
  openNow: 'Așa cum am promis când v-ați înscris pe lista de așteptare: RAHTIS acceptă acum companii din țara dumneavoastră.',
  openApply: 'Completați cererea folosind butonul de mai jos. Numele companiei și țara sunt deja completate; verificăm compania în registrul public și analizăm cererea.',
  openButton: 'Completați cererea',
  openLink: 'Linkul este personal și rămâne valabil până la trimiterea cererii. Întrebări? Răspundeți la acest e-mail.',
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
  openSubject: 'RAHTIS nyní funguje ve vaší zemi',
  openPreheader: 'Firmy z vaší země se nyní mohou přihlásit do RAHTIS.',
  openNow: 'Jak jsme slíbili, když jste se zapsali na čekací listinu: RAHTIS nyní přijímá firmy z vaší země.',
  openApply: 'Vyplňte přihlášku tlačítkem níže. Název firmy a země jsou už vyplněné; firmu ověříme ve veřejném rejstříku a přihlášku posoudíme.',
  openButton: 'Vyplnit přihlášku',
  openLink: 'Odkaz je osobní a platí, dokud přihlášku neodešlete. Máte dotazy? Stačí odpovědět na tento e-mail.',
};

const es: Texts = {
  signature: 'El equipo de RAHTIS',
  neverAsk: 'Nunca le pediremos su contraseña por correo electrónico ni por teléfono.',
  tagline: 'Gestión del transporte y bolsa de cargas · Europa',
  greeting: 'Buenos días:',
  subject: 'RAHTIS: está en la lista de espera',
  heading: 'Está en la lista de espera de RAHTIS',
  preheader: 'Le avisaremos por correo electrónico cuando RAHTIS esté disponible en su país.',
  thanks: 'Gracias por su interés en RAHTIS.',
  notYet: 'RAHTIS todavía no opera en su país, por lo que no se ha creado ninguna cuenta de empresa ni se tramitará ninguna solicitud.',
  promise: 'Le escribiremos a esta dirección cuando RAHTIS esté disponible en su país.',
  routes: 'Las rutas que pasan por su país ya pueden utilizarse en los pedidos: las empresas de los países donde opera RAHTIS pueden publicar transportes con carga, descarga o tránsito en su país.',
  country: 'País',
  withdraw: 'Si desea que eliminemos sus datos de la lista, basta con responder a este correo. De lo contrario, se eliminarán a los 24 meses.',
  openSubject: 'RAHTIS ya está disponible en su país',
  openPreheader: 'Las empresas de su país ya pueden solicitar el alta en RAHTIS.',
  openNow: 'Tal como le prometimos cuando se inscribió en la lista de espera: RAHTIS ya acepta empresas de su país.',
  openApply: 'Rellene la solicitud con el botón de abajo. El nombre de la empresa y el país ya están indicados; comprobamos la empresa en el registro público y revisamos la solicitud.',
  openButton: 'Rellenar la solicitud',
  openLink: 'El enlace es personal y es válido hasta que se envíe la solicitud. ¿Tiene alguna pregunta? Basta con responder a este correo.',
};

const it: Texts = {
  signature: 'Il team di RAHTIS',
  neverAsk: 'Non chiediamo mai la password via e-mail o per telefono.',
  tagline: 'Gestione dei trasporti e borsa carichi · Europa',
  greeting: 'Buongiorno,',
  subject: 'RAHTIS: siete nella lista d’attesa',
  heading: 'Siete nella lista d’attesa di RAHTIS',
  preheader: 'Vi avviseremo via e-mail quando RAHTIS sarà disponibile nel vostro paese.',
  thanks: 'Grazie per il vostro interesse per RAHTIS.',
  notYet: 'RAHTIS non opera ancora nel vostro paese, quindi non è stato creato alcun account aziendale e nessuna richiesta verrà elaborata.',
  promise: 'Vi scriveremo a questo indirizzo quando RAHTIS sarà disponibile nel vostro paese.',
  routes: 'Le tratte che attraversano il vostro paese si possono già usare negli ordini: le aziende dei paesi in cui opera RAHTIS possono pubblicare trasporti con carico, scarico o transito nel vostro paese.',
  country: 'Paese',
  withdraw: 'Se desiderate che i vostri dati vengano rimossi dall’elenco, basta rispondere a questa e-mail. In caso contrario, vengono cancellati dopo 24 mesi.',
  openSubject: 'RAHTIS è ora disponibile nel vostro paese',
  openPreheader: 'Le aziende del vostro paese possono ora presentare domanda di adesione a RAHTIS.',
  openNow: 'Come promesso al momento della vostra iscrizione alla lista d’attesa: RAHTIS ora accetta aziende del vostro paese.',
  openApply: 'Compilate la domanda con il pulsante qui sotto. Nome dell’azienda e paese sono già inseriti; verifichiamo l’azienda nel registro pubblico ed esaminiamo la domanda.',
  openButton: 'Compila la domanda',
  openLink: 'Il link è personale e resta valido fino all’invio della domanda. Domande? Basta rispondere a questa e-mail.',
};

const pt: Texts = {
  signature: 'A equipa RAHTIS',
  neverAsk: 'Nunca lhe pedimos a palavra-passe por e-mail nem por telefone.',
  tagline: 'Gestão de transportes e bolsa de cargas · Europa',
  greeting: 'Bom dia,',
  subject: 'RAHTIS: está na lista de espera',
  heading: 'Está na lista de espera do RAHTIS',
  preheader: 'Avisamos por e-mail quando o RAHTIS ficar disponível no seu país.',
  thanks: 'Obrigado pelo seu interesse no RAHTIS.',
  notYet: 'O RAHTIS ainda não funciona no seu país, pelo que não foi criada nenhuma conta de empresa e nenhum pedido será processado.',
  promise: 'Escreveremos para este endereço quando o RAHTIS ficar disponível no seu país.',
  routes: 'As rotas que passam pelo seu país já podem ser usadas nos pedidos de transporte: as empresas dos países onde o RAHTIS funciona podem publicar transportes com carga, descarga ou trânsito no seu país.',
  country: 'País',
  withdraw: 'Se pretender que os seus dados sejam removidos da lista, basta responder a este e-mail. Caso contrário, serão eliminados ao fim de 24 meses.',
  openSubject: 'RAHTIS já está disponível no seu país',
  openPreheader: 'As empresas do seu país já podem pedir a adesão ao RAHTIS.',
  openNow: 'Tal como prometemos quando se inscreveu na lista de espera: o RAHTIS já aceita empresas do seu país.',
  openApply: 'Preencha o pedido de adesão com o botão abaixo. O nome da empresa e o país já estão preenchidos; verificamos a empresa no registo público e analisamos o pedido.',
  openButton: 'Preencher o pedido',
  openLink: 'A ligação é pessoal e é válida até o pedido ser enviado. Tem dúvidas? Basta responder a este e-mail.',
};

const el: Texts = {
  signature: 'Η ομάδα του RAHTIS',
  neverAsk: 'Δεν σας ζητάμε ποτέ τον κωδικό πρόσβασης μέσω email ή τηλεφώνου.',
  tagline: 'Διαχείριση μεταφορών και χρηματιστήριο φορτίων · Ευρώπη',
  greeting: 'Γεια σας,',
  subject: 'RAHTIS: είστε στη λίστα αναμονής',
  heading: 'Είστε στη λίστα αναμονής του RAHTIS',
  preheader: 'Θα σας ενημερώσουμε με email όταν το RAHTIS ξεκινήσει στη χώρα σας.',
  thanks: 'Σας ευχαριστούμε για το ενδιαφέρον σας για το RAHTIS.',
  notYet: 'Το RAHTIS δεν λειτουργεί ακόμη στη χώρα σας, επομένως δεν δημιουργήθηκε εταιρικός λογαριασμός και καμία αίτηση δεν θα εξεταστεί.',
  promise: 'Θα σας γράψουμε σε αυτή τη διεύθυνση όταν το RAHTIS ξεκινήσει στη χώρα σας.',
  routes: 'Διαδρομές μέσω της χώρας σας μπορούν ήδη να χρησιμοποιούνται στις παραγγελίες: εταιρείες από χώρες όπου λειτουργεί το RAHTIS μπορούν να δημοσιεύουν μεταφορές με φόρτωση, εκφόρτωση ή διέλευση στη χώρα σας.',
  country: 'Χώρα',
  withdraw: 'Αν θέλετε να διαγράψουμε τα στοιχεία σας από τη λίστα, αρκεί να απαντήσετε σε αυτό το email. Διαφορετικά, διαγράφονται μετά από 24 μήνες.',
  openSubject: 'RAHTIS — τώρα και στη χώρα σας',
  openPreheader: 'Οι εταιρείες της χώρας σας μπορούν πλέον να κάνουν αίτηση στο RAHTIS.',
  openNow: 'Όπως υποσχεθήκαμε όταν εγγραφήκατε στη λίστα αναμονής: το RAHTIS δέχεται πλέον εταιρείες από τη χώρα σας.',
  openApply: 'Συμπληρώστε την αίτηση με το παρακάτω κουμπί. Η επωνυμία της εταιρείας και η χώρα είναι ήδη συμπληρωμένες· ελέγχουμε την εταιρεία στο δημόσιο μητρώο και εξετάζουμε την αίτηση.',
  openButton: 'Συμπλήρωση αίτησης',
  openLink: 'Ο σύνδεσμος είναι προσωπικός και ισχύει μέχρι να υποβληθεί η αίτηση. Έχετε ερωτήσεις; Απλώς απαντήστε σε αυτό το email.',
};

const bg: Texts = {
  signature: 'Екипът на RAHTIS',
  neverAsk: 'Никога не искаме паролата ви по имейл или по телефона.',
  tagline: 'Управление на превозите и борса за товари · Европа',
  greeting: 'Здравейте,',
  subject: 'RAHTIS: включени сте в списъка на чакащите',
  heading: 'Включени сте в списъка на чакащите за RAHTIS',
  preheader: 'Ще ви уведомим по имейл, когато RAHTIS започне работа във вашата държава.',
  thanks: 'Благодарим ви за интереса към RAHTIS.',
  notYet: 'RAHTIS все още не работи във вашата държава, затова не е създаден фирмен акаунт и заявката няма да бъде разгледана.',
  promise: 'Ще ви пишем на този адрес, когато RAHTIS започне работа във вашата държава.',
  routes: 'Маршрути през вашата държава вече могат да се използват в поръчките: фирмите от държавите, в които работи RAHTIS, могат да публикуват превози с товарене, разтоварване или транзит във вашата държава.',
  country: 'Държава',
  withdraw: 'Ако желаете да премахнем данните ви от списъка, просто отговорете на този имейл. В противен случай те се изтриват след 24 месеца.',
  openSubject: 'RAHTIS вече работи във вашата държава',
  openPreheader: 'Фирмите от вашата държава вече могат да кандидатстват в RAHTIS.',
  openNow: 'Както обещахме, когато се записахте в списъка на чакащите: RAHTIS вече приема фирми от вашата държава.',
  openApply: 'Попълнете заявката чрез бутона по-долу. Името на фирмата и държавата вече са попълнени; проверяваме фирмата в публичния регистър и разглеждаме заявката.',
  openButton: 'Попълване на заявката',
  openLink: 'Връзката е лична и е валидна, докато заявката не бъде изпратена. Имате въпроси? Просто отговорете на този имейл.',
};

const hr: Texts = {
  signature: 'Tim RAHTIS',
  neverAsk: 'Nikada od vas nećemo tražiti lozinku e-poštom ni telefonom.',
  tagline: 'Upravljanje prijevozom i burza tereta · Europa',
  greeting: 'Poštovani,',
  subject: 'RAHTIS: na listi ste čekanja',
  heading: 'Na listi ste čekanja za RAHTIS',
  preheader: 'Javit ćemo vam e-poštom kada RAHTIS počne raditi u vašoj zemlji.',
  thanks: 'Zahvaljujemo na vašem interesu za RAHTIS.',
  notYet: 'RAHTIS još ne posluje u vašoj zemlji, stoga nije otvoren račun tvrtke i nijedan zahtjev neće biti obrađen.',
  promise: 'Pisat ćemo vam na ovu adresu kada RAHTIS počne raditi u vašoj zemlji.',
  routes: 'Rute kroz vašu zemlju već se mogu koristiti u nalozima: tvrtke iz zemalja u kojima RAHTIS posluje mogu objavljivati prijevoze s utovarom, istovarom ili tranzitom u vašoj zemlji.',
  country: 'Zemlja',
  withdraw: 'Ako želite da vaše podatke uklonimo s liste, dovoljno je odgovoriti na ovu poruku. U suprotnom se brišu nakon 24 mjeseca.',
  openSubject: 'RAHTIS sada radi u vašoj zemlji',
  openPreheader: 'Tvrtke iz vaše zemlje sada se mogu prijaviti u RAHTIS.',
  openNow: 'Kao što smo obećali kada ste se upisali na listu čekanja: RAHTIS sada prima tvrtke iz vaše zemlje.',
  openApply: 'Ispunite prijavu putem gumba u nastavku. Naziv tvrtke i zemlja već su upisani; tvrtku provjeravamo u javnom registru i razmatramo prijavu.',
  openButton: 'Ispuni prijavu',
  openLink: 'Poveznica je osobna i vrijedi dok se prijava ne pošalje. Imate pitanja? Samo odgovorite na ovu poruku.',
};

const sl: Texts = {
  signature: 'Ekipa RAHTIS',
  neverAsk: 'Gesla vas nikoli ne bomo prosili po e-pošti ali telefonu.',
  tagline: 'Upravljanje prevozov in borza tovora · Evropa',
  greeting: 'Pozdravljeni,',
  subject: 'RAHTIS: ste na čakalnem seznamu',
  heading: 'Ste na čakalnem seznamu RAHTIS',
  preheader: 'Ko bo RAHTIS na voljo v vaši državi, vas bomo obvestili po e-pošti.',
  thanks: 'Hvala za vaše zanimanje za RAHTIS.',
  notYet: 'RAHTIS v vaši državi še ne deluje, zato poslovni račun ni bil ustvarjen in vloga ne bo obravnavana.',
  promise: 'Ko bo RAHTIS na voljo v vaši državi, vam bomo pisali na ta naslov.',
  routes: 'Poti skozi vašo državo je v naročilih mogoče uporabljati že zdaj: podjetja iz držav, v katerih RAHTIS deluje, lahko objavljajo prevoze z nakladanjem, razkladanjem ali tranzitom v vaši državi.',
  country: 'Država',
  withdraw: 'Če želite, da vaše podatke odstranimo s seznama, preprosto odgovorite na to sporočilo. Sicer se izbrišejo po 24 mesecih.',
  openSubject: 'RAHTIS zdaj deluje v vaši državi',
  openPreheader: 'Podjetja iz vaše države se zdaj lahko prijavijo v RAHTIS.',
  openNow: 'Kot smo obljubili, ko ste se vpisali na čakalni seznam: RAHTIS zdaj sprejema podjetja iz vaše države.',
  openApply: 'Izpolnite prijavo z gumbom spodaj. Ime podjetja in država sta že vpisana; podjetje preverimo v javnem registru in pregledamo prijavo.',
  openButton: 'Izpolni prijavo',
  openLink: 'Povezava je osebna in velja, dokler prijava ni oddana. Imate vprašanja? Preprosto odgovorite na to sporočilo.',
};

const sk: Texts = {
  signature: 'Tím RAHTIS',
  neverAsk: 'Nikdy od vás nebudeme žiadať heslo e-mailom ani telefonicky.',
  tagline: 'Riadenie dopravy a burza nákladov · Európa',
  greeting: 'Dobrý deň,',
  subject: 'RAHTIS: ste na čakacej listine',
  heading: 'Ste na čakacej listine RAHTIS',
  preheader: 'Keď RAHTIS spustíme vo vašej krajine, dáme vám vedieť e-mailom.',
  thanks: 'Ďakujeme za váš záujem o RAHTIS.',
  notYet: 'RAHTIS vo vašej krajine zatiaľ nefunguje, preto nebol vytvorený firemný účet a žiadosť nebude spracovaná.',
  promise: 'Keď RAHTIS vo vašej krajine spustíme, napíšeme vám na túto adresu.',
  routes: 'Trasy cez vašu krajinu už teraz možno používať v zákazkách: firmy z krajín, kde RAHTIS funguje, môžu zverejňovať prepravy s nakládkou, vykládkou alebo tranzitom vo vašej krajine.',
  country: 'Krajina',
  withdraw: 'Ak chcete, aby sme vaše údaje zo zoznamu odstránili, stačí odpovedať na tento e-mail. Inak sa vymažú po 24 mesiacoch.',
  openSubject: 'RAHTIS teraz funguje vo vašej krajine',
  openPreheader: 'Firmy z vašej krajiny sa teraz môžu prihlásiť do RAHTIS.',
  openNow: 'Ako sme sľúbili, keď ste sa zapísali na čakaciu listinu: RAHTIS teraz prijíma firmy z vašej krajiny.',
  openApply: 'Vyplňte prihlášku tlačidlom nižšie. Názov firmy a krajina sú už vyplnené; firmu overíme vo verejnom registri a prihlášku posúdime.',
  openButton: 'Vyplniť prihlášku',
  openLink: 'Odkaz je osobný a platí, kým prihlášku neodošlete. Máte otázky? Stačí odpovedať na tento e-mail.',
};

const hu: Texts = {
  signature: 'A RAHTIS csapata',
  neverAsk: 'Jelszavát soha nem kérjük el e-mailben vagy telefonon.',
  tagline: 'Szállításirányítás és fuvarbörze · Európa',
  greeting: 'Jó napot kívánunk!',
  subject: 'RAHTIS: felkerült a várólistára',
  heading: 'Felkerült a RAHTIS várólistájára',
  preheader: 'E-mailben értesítjük, amikor a RAHTIS elindul az Ön országában.',
  thanks: 'Köszönjük, hogy érdeklődik a RAHTIS iránt.',
  notYet: 'A RAHTIS még nem működik az Ön országában, ezért céges fiók nem jött létre, és jelentkezést sem dolgozunk fel.',
  promise: 'Erre a címre írunk, amikor a RAHTIS elindul az Ön országában.',
  routes: 'Az Ön országán áthaladó útvonalak már most használhatók a megbízásokban: azokban az országokban működő cégek, ahol a RAHTIS elérhető, közzétehetnek olyan fuvarokat, amelyek felrakodása, lerakodása vagy tranzitja az Ön országában van.',
  country: 'Ország',
  withdraw: 'Ha szeretné, hogy töröljük adatait a listáról, elég válaszolnia erre az e-mailre. Ellenkező esetben 24 hónap után töröljük őket.',
  openSubject: 'RAHTIS – mostantól az Ön országában is elérhető',
  openPreheader: 'Az Ön országának cégei mostantól jelentkezhetnek a RAHTIS szolgáltatásba.',
  openNow: 'Ahogy a várólistára való feliratkozáskor ígértük: a RAHTIS mostantól fogad cégeket az Ön országából.',
  openApply: 'Töltse ki a jelentkezést az alábbi gombbal. A cégnév és az ország már ki van töltve; a céget a nyilvános cégjegyzékben ellenőrizzük, és elbíráljuk a jelentkezést.',
  openButton: 'Jelentkezés kitöltése',
  openLink: 'A link személyes, és a jelentkezés elküldéséig érvényes. Kérdése van? Egyszerűen válaszoljon erre az e-mailre.',
};

const TEXTS: Record<Locale, Texts> = { fi, en, sv, et, ru, de, pl, lt, lv, nl, fr, ro, cs, es, it, pt, el, bg, hr, sl, sk, hu };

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

/**
 * Письмо «RAHTIS открылся в вашей стране» (03.12.2026) — то, что обещает
 * подтверждение записи. Оператор отправляет его кнопкой в листе ожидания;
 * ссылка — личное приглашение в заявку (название и страна подставлены).
 * Текста из формы в письме по-прежнему нет: только наш текст и страна.
 */
export function countryOpenContent(locale: string, input: { country: string; link: string }): CountryWaitlistContent {
  const known = Object.prototype.hasOwnProperty.call(TEXTS, locale);
  const t = known ? TEXTS[locale as Locale] : TEXTS.en;
  const lang = known ? locale : 'en';
  return {
    subject: t.openSubject,
    heading: t.openSubject,
    preheader: t.openPreheader,
    blocks: [
      { kind: 'text', value: t.greeting },
      { kind: 'text', value: t.openNow },
      { kind: 'facts', rows: [[t.country, waitlistCountryName(lang, input.country)]] },
      { kind: 'text', value: t.openApply },
      { kind: 'button', label: t.openButton, href: input.link },
      { kind: 'note', value: t.openLink },
    ],
    signature: t.signature,
    neverAsk: t.neverAsk,
    tagline: t.tagline,
  };
}
