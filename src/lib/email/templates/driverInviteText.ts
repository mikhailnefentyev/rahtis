import type { Locale } from '../../i18n/config';
import type { EmailBlock } from '../layout';

/**
 * Письмо водителю: приглашение в приложение (27.11.2026).
 *
 * Тексты здесь, а не в text.ts: там два языка (fi, en), а водитель
 * читает письмо на своём — эстонцу у финского перевозчика приглашение
 * по-фински бесполезно. Язык выбирает inviteLocale в drivers/actions.ts
 * (первый язык водителя; nb/da — английский), тот же, что у SMS.
 *
 * Модуль без импортов значений: его читает node --test напрямую
 * (driverInvite.test.mjs). Вёрстку собирает driverInvite.ts.
 *
 * Обращение — как в drivers.smsBody своего словаря: на «ты» в fi, et,
 * lt, pl; на «вы» в остальных.
 *
 * Имя водителя в приветствие не ставится: в литовском и латышском имя
 * в обращении склоняется (звательный падеж), и «Labas, Jonas» режет глаз.
 * Название компании стоит в именительном падеже подлежащим — так оно
 * не склоняется ни в одном из языков.
 */

export type DriverInviteLocale = Locale;

type Texts = {
  signature: string;
  neverAsk: string;
  tagline: string;
  greeting: string;
  subject: (company: string) => string;
  heading: string;
  preheader: string;
  intro: (company: string) => string;
  what: string;
  button: string;
  codeIntro: string;
  code: string;
  valid: string;
  validValue: string;
  /** Новая ссылка гасит прежний вход — водитель с привязанным телефоном должен это знать. */
  relink: string;
  secret: string;
  ignore: string;
};

const fi: Texts = {
  signature: 'RAHTIS-tiimi',
  neverAsk: 'Emme koskaan kysy salasanaasi sähköpostitse emmekä puhelimitse.',
  tagline: 'Kuljetusten hallinta ja rahtipörssi · Eurooppa',
  greeting: 'Hei,',
  subject: (company) => `${company} kutsuu sinut RAHTIS-kuljettajasovellukseen`,
  heading: 'Kutsu RAHTIS-kuljettajasovellukseen',
  preheader: 'Avaa linkki puhelimellasi. Kutsu on voimassa 24 tuntia.',
  intro: (company) => `${company} kutsuu sinut käyttämään RAHTIS-kuljettajasovellusta.`,
  what: 'Sovelluksessa näet ajosi ja reitit, kuittaat noudot ja toimitukset sekä kirjaat työvuorosi. Sovellus toimii puhelimen selaimessa, eikä sitä tarvitse ladata sovelluskaupasta.',
  button: 'Avaa kuljettajasovellus',
  codeIntro: 'Jos sovellus on jo puhelimessasi, voit kirjautua siinä myös puhelinnumerollasi ja tällä koodilla:',
  code: 'Koodi',
  valid: 'Voimassa',
  validValue: '24 tuntia, kerran',
  relink: 'Jos olet jo kirjautunut sovellukseen toisella puhelimella, uusi kutsu kirjaa sen ulos.',
  secret: 'Älä anna linkkiä tai koodia kenellekään: niillä kirjaudutaan sovellukseen sinun nimissäsi.',
  ignore: 'Jos et odottanut tätä viestiä, voit jättää sen huomiotta. Vastaus tähän viestiin menee kuljetusliikkeelle, joka lähetti kutsun.',
};

const en: Texts = {
  signature: 'The RAHTIS team',
  neverAsk: 'We never ask for your password by email or over the phone.',
  tagline: 'Transport management and freight exchange · Europe',
  greeting: 'Hello,',
  subject: (company) => `${company} invites you to the RAHTIS driver app`,
  heading: 'Invitation to the RAHTIS driver app',
  preheader: 'Open the link on your phone. The invitation is valid for 24 hours.',
  intro: (company) => `${company} invites you to use the RAHTIS driver app.`,
  what: 'In the app you see your jobs and routes, confirm pickups and deliveries, and record your shifts. The app runs in your phone’s browser — there is nothing to download from an app store.',
  button: 'Open the driver app',
  codeIntro: 'If the app is already on your phone, you can also sign in there with your phone number and this code:',
  code: 'Code',
  valid: 'Valid',
  validValue: '24 hours, once',
  relink: 'If you are already signed in to the app on another phone, the new invitation signs that phone out.',
  secret: 'Do not share the link or the code with anyone: they sign in to the app in your name.',
  ignore: 'If you did not expect this message, you can ignore it. A reply to this message goes to the carrier that sent the invitation.',
};

const sv: Texts = {
  signature: 'RAHTIS-teamet',
  neverAsk: 'Vi frågar aldrig efter ditt lösenord via e-post eller telefon.',
  tagline: 'Transportledning och lastbörs · Europa',
  greeting: 'Hej,',
  subject: (company) => `${company} bjuder in dig till RAHTIS förarapp`,
  heading: 'Inbjudan till RAHTIS förarapp',
  preheader: 'Öppna länken i telefonen. Inbjudan gäller i 24 timmar.',
  intro: (company) => `${company} bjuder in dig att använda RAHTIS förarapp.`,
  what: 'I appen ser du dina körningar och rutter, kvitterar upphämtningar och leveranser och registrerar dina arbetspass. Appen fungerar i telefonens webbläsare – du behöver inte ladda ner något från en appbutik.',
  button: 'Öppna förarappen',
  codeIntro: 'Om appen redan finns i din telefon kan du också logga in där med ditt telefonnummer och den här koden:',
  code: 'Kod',
  valid: 'Giltig',
  validValue: '24 timmar, en gång',
  relink: 'Om du redan är inloggad i appen på en annan telefon loggar den nya inbjudan ut den telefonen.',
  secret: 'Dela inte länken eller koden med någon: med dem loggar man in i appen i ditt namn.',
  ignore: 'Om du inte väntade dig det här meddelandet kan du bortse från det. Ett svar på meddelandet går till åkeriet som skickade inbjudan.',
};

const et: Texts = {
  signature: 'RAHTIS meeskond',
  neverAsk: 'Me ei küsi kunagi sinu parooli e-posti ega telefoni teel.',
  tagline: 'Veokorraldus ja veobörs · Euroopa',
  greeting: 'Tere!',
  subject: (company) => `${company} kutsub sind RAHTISe juhi rakendusse`,
  heading: 'Kutse RAHTISe juhi rakendusse',
  preheader: 'Ava link oma telefonis. Kutse kehtib 24 tundi.',
  intro: (company) => `${company} kutsub sind kasutama RAHTISe juhi rakendust.`,
  what: 'Rakenduses näed oma veoseid ja marsruute, kinnitad pealelaadimised ja kohaletoimetamised ning märgid üles oma töövahetused. Rakendus töötab telefoni brauseris – midagi pole vaja rakenduste poest alla laadida.',
  button: 'Ava juhi rakendus',
  codeIntro: 'Kui rakendus on juba sinu telefonis, saad sinna sisse logida ka oma telefoninumbri ja selle koodiga:',
  code: 'Kood',
  valid: 'Kehtib',
  validValue: '24 tundi, üks kord',
  relink: 'Kui oled rakendusse juba teise telefoniga sisse loginud, logib uus kutse selle telefoni välja.',
  secret: 'Ära anna linki ega koodi kellelegi: nendega logitakse rakendusse sisse sinu nime all.',
  ignore: 'Kui sa seda kirja ei oodanud, võid selle tähelepanuta jätta. Vastus sellele kirjale läheb vedajale, kes kutse saatis.',
};

const ru: Texts = {
  signature: 'Команда RAHTIS',
  neverAsk: 'Мы никогда не спрашиваем ваш пароль по электронной почте или по телефону.',
  tagline: 'Управление перевозками и биржа грузов · Европа',
  greeting: 'Здравствуйте!',
  subject: (company) => `${company} приглашает вас в приложение водителя RAHTIS`,
  heading: 'Приглашение в приложение водителя RAHTIS',
  preheader: 'Откройте ссылку на телефоне. Приглашение действует 24 часа.',
  intro: (company) => `${company} приглашает вас пользоваться приложением водителя RAHTIS.`,
  what: 'В приложении вы видите свои рейсы и маршруты, отмечаете погрузку и доставку и записываете смены. Приложение работает в браузере телефона — ничего скачивать из магазина приложений не нужно.',
  button: 'Открыть приложение водителя',
  codeIntro: 'Если приложение уже есть на вашем телефоне, войти в него можно и по номеру телефона с этим кодом:',
  code: 'Код',
  valid: 'Действует',
  validValue: '24 часа, один раз',
  relink: 'Если вы уже вошли в приложение на другом телефоне, новое приглашение выведет тот телефон из приложения.',
  secret: 'Никому не передавайте ссылку и код: по ним входят в приложение от вашего имени.',
  ignore: 'Если вы не ждали этого письма, просто не обращайте на него внимания. Ответ на это письмо придёт перевозчику, который отправил приглашение.',
};

const de: Texts = {
  signature: 'Ihr RAHTIS-Team',
  neverAsk: 'Wir fragen Sie niemals per E-Mail oder Telefon nach Ihrem Passwort.',
  tagline: 'Transportmanagement und Frachtenbörse · Europa',
  greeting: 'Guten Tag,',
  subject: (company) => `${company} lädt Sie zur RAHTIS Fahrer-App ein`,
  heading: 'Einladung zur RAHTIS Fahrer-App',
  preheader: 'Öffnen Sie den Link auf Ihrem Handy. Die Einladung gilt 24 Stunden.',
  intro: (company) => `${company} lädt Sie ein, die RAHTIS Fahrer-App zu nutzen.`,
  what: 'In der App sehen Sie Ihre Fahrten und Routen, bestätigen Abholungen und Zustellungen und erfassen Ihre Schichten. Die App läuft im Browser Ihres Handys – Sie müssen nichts aus einem App-Store herunterladen.',
  button: 'Fahrer-App öffnen',
  codeIntro: 'Wenn die App schon auf Ihrem Handy ist, können Sie sich dort auch mit Ihrer Telefonnummer und diesem Code anmelden:',
  code: 'Code',
  valid: 'Gültig',
  validValue: '24 Stunden, einmalig',
  relink: 'Wenn Sie in der App schon auf einem anderen Handy angemeldet sind, meldet die neue Einladung dieses Handy ab.',
  secret: 'Geben Sie den Link und den Code nicht weiter: Damit meldet man sich in Ihrem Namen in der App an.',
  ignore: 'Wenn Sie diese Nachricht nicht erwartet haben, können Sie sie ignorieren. Eine Antwort auf diese Nachricht geht an das Transportunternehmen, das die Einladung geschickt hat.',
};

const pl: Texts = {
  signature: 'Zespół RAHTIS',
  neverAsk: 'Nigdy nie prosimy o hasło e-mailem ani telefonicznie.',
  tagline: 'Zarządzanie transportem i giełda ładunków · Europa',
  greeting: 'Dzień dobry,',
  subject: (company) => `${company} zaprasza Cię do aplikacji kierowcy RAHTIS`,
  heading: 'Zaproszenie do aplikacji kierowcy RAHTIS',
  preheader: 'Otwórz link w telefonie. Zaproszenie jest ważne 24 godziny.',
  intro: (company) => `${company} zaprasza Cię do korzystania z aplikacji kierowcy RAHTIS.`,
  what: 'W aplikacji widzisz swoje kursy i trasy, potwierdzasz załadunki i dostawy oraz zapisujesz swoje zmiany. Aplikacja działa w przeglądarce telefonu – nie trzeba niczego pobierać ze sklepu z aplikacjami.',
  button: 'Otwórz aplikację kierowcy',
  codeIntro: 'Jeśli aplikacja jest już w Twoim telefonie, możesz się w niej zalogować także numerem telefonu i tym kodem:',
  code: 'Kod',
  valid: 'Ważne',
  validValue: '24 godziny, jednorazowo',
  relink: 'Jeśli aplikacja jest już zalogowana na Twoje konto na innym telefonie, nowe zaproszenie wyloguje tamten telefon.',
  secret: 'Nie przekazuj nikomu linku ani kodu: służą do logowania do aplikacji w Twoim imieniu.',
  ignore: 'Jeśli ta wiadomość jest dla Ciebie niespodziewana, możesz ją zignorować. Odpowiedź na tę wiadomość trafi do przewoźnika, który wysłał zaproszenie.',
};

const lt: Texts = {
  signature: 'RAHTIS komanda',
  neverAsk: 'Niekada neprašome tavo slaptažodžio el. paštu ar telefonu.',
  tagline: 'Transporto valdymas ir krovinių birža · Europa',
  greeting: 'Sveiki,',
  subject: (company) => `${company} kviečia tave į RAHTIS vairuotojo programėlę`,
  heading: 'Kvietimas į RAHTIS vairuotojo programėlę',
  preheader: 'Atidaryk nuorodą telefone. Kvietimas galioja 24 valandas.',
  intro: (company) => `${company} kviečia tave naudotis RAHTIS vairuotojo programėle.`,
  what: 'Programėlėje matai savo reisus ir maršrutus, patvirtini pakrovimus ir pristatymus bei registruoji savo pamainas. Programėlė veikia telefono naršyklėje – nieko nereikia atsisiųsti iš programėlių parduotuvės.',
  button: 'Atidaryti vairuotojo programėlę',
  codeIntro: 'Jei programėlė jau yra tavo telefone, joje gali prisijungti ir savo telefono numeriu bei šiuo kodu:',
  code: 'Kodas',
  valid: 'Galioja',
  validValue: '24 valandas, vieną kartą',
  relink: 'Jei programėle tavo vardu jau naudojamasi kitame telefone, naujas kvietimas tą telefoną atjungs.',
  secret: 'Niekam neduok nuorodos ar kodo: jais prisijungiama prie programėlės tavo vardu.',
  ignore: 'Jei šio laiško nelaukei, gali į jį nekreipti dėmesio. Atsakymas į šį laišką bus išsiųstas vežėjui, kuris atsiuntė kvietimą.',
};

const lv: Texts = {
  signature: 'RAHTIS komanda',
  neverAsk: 'Mēs nekad neprasām Jūsu paroli e-pastā vai pa tālruni.',
  tagline: 'Transporta vadība un kravu birža · Eiropa',
  greeting: 'Labdien!',
  subject: (company) => `${company} aicina Jūs uz RAHTIS vadītāja lietotni`,
  heading: 'Uzaicinājums uz RAHTIS vadītāja lietotni',
  preheader: 'Atveriet saiti tālrunī. Uzaicinājums ir derīgs 24 stundas.',
  intro: (company) => `${company} aicina Jūs lietot RAHTIS vadītāja lietotni.`,
  what: 'Lietotnē Jūs redzat savus reisus un maršrutus, apstiprināt iekraušanu un piegādi un reģistrējat savas maiņas. Lietotne darbojas tālruņa pārlūkā – nekas nav jālejupielādē no lietotņu veikala.',
  button: 'Atvērt vadītāja lietotni',
  codeIntro: 'Ja lietotne jau ir Jūsu tālrunī, tajā var pieslēgties arī ar savu tālruņa numuru un šo kodu:',
  code: 'Kods',
  valid: 'Derīgs',
  validValue: '24 stundas, vienu reizi',
  relink: 'Ja lietotne Jūsu vārdā jau tiek lietota citā tālrunī, jaunais uzaicinājums to tālruni atslēgs.',
  secret: 'Nevienam nedodiet saiti vai kodu: ar tiem pieslēdzas lietotnei Jūsu vārdā.',
  ignore: 'Ja negaidījāt šo vēstuli, varat to neņemt vērā. Atbilde uz šo vēstuli nonāks pie pārvadātāja, kurš nosūtīja uzaicinājumu.',
};

const nl: Texts = {
  signature: 'Het RAHTIS-team',
  neverAsk: 'Wij vragen u nooit per e-mail of telefoon om uw wachtwoord.',
  tagline: 'Transportbeheer en vrachtbeurs · Europa',
  greeting: 'Hallo,',
  subject: (company) => `${company} nodigt u uit voor de RAHTIS-chauffeursapp`,
  heading: 'Uitnodiging voor de RAHTIS-chauffeursapp',
  preheader: 'Open de link op uw telefoon. De uitnodiging is 24 uur geldig.',
  intro: (company) => `${company} nodigt u uit om de RAHTIS-chauffeursapp te gebruiken.`,
  what: 'In de app ziet u uw ritten en routes, bevestigt u laden en lossen en registreert u uw diensten. De app werkt in de browser van uw telefoon – u hoeft niets te downloaden uit een appwinkel.',
  button: 'Open de chauffeursapp',
  codeIntro: 'Staat de app al op uw telefoon, dan kunt u daar ook inloggen met uw telefoonnummer en deze code:',
  code: 'Code',
  valid: 'Geldig',
  validValue: '24 uur, eenmalig',
  relink: 'Bent u al op een andere telefoon ingelogd in de app, dan logt de nieuwe uitnodiging die telefoon uit.',
  secret: 'Geef de link en de code aan niemand: daarmee logt men in uw naam in op de app.',
  ignore: 'Had u dit bericht niet verwacht, dan kunt u het negeren. Een antwoord op dit bericht gaat naar de vervoerder die de uitnodiging stuurde.',
};

const fr: Texts = {
  signature: 'L’équipe RAHTIS',
  neverAsk: 'Nous ne vous demandons jamais votre mot de passe par e-mail ou par téléphone.',
  tagline: 'Gestion des transports et bourse de fret · Europe',
  greeting: 'Bonjour,',
  subject: (company) => `${company} vous invite sur l’application chauffeur RAHTIS`,
  heading: 'Invitation à l’application chauffeur RAHTIS',
  preheader: 'Ouvrez le lien sur votre téléphone. L’invitation est valable 24 heures.',
  intro: (company) => `${company} vous invite à utiliser l’application chauffeur RAHTIS.`,
  what: 'Dans l’application, vous voyez vos courses et vos itinéraires, confirmez les chargements et les livraisons et enregistrez vos services. L’application fonctionne dans le navigateur de votre téléphone : rien à télécharger dans une boutique d’applications.',
  button: 'Ouvrir l’application chauffeur',
  codeIntro: 'Si l’application est déjà sur votre téléphone, vous pouvez aussi vous y connecter avec votre numéro de téléphone et ce code :',
  code: 'Code',
  valid: 'Valable',
  validValue: '24 heures, une fois',
  relink: 'Si l’application est déjà ouverte à votre nom sur un autre téléphone, la nouvelle invitation déconnecte ce téléphone.',
  secret: 'Ne communiquez le lien et le code à personne : ils permettent de se connecter à l’application en votre nom.',
  ignore: 'Si vous n’attendiez pas ce message, vous pouvez l’ignorer. Une réponse à ce message parvient au transporteur qui a envoyé l’invitation.',
};

const ro: Texts = {
  signature: 'Echipa RAHTIS',
  neverAsk: 'Nu vă cerem niciodată parola prin e-mail sau la telefon.',
  tagline: 'Managementul transporturilor și bursă de mărfuri · Europa',
  greeting: 'Bună ziua,',
  subject: (company) => `${company} vă invită în aplicația RAHTIS pentru șoferi`,
  heading: 'Invitație în aplicația RAHTIS pentru șoferi',
  preheader: 'Deschideți linkul pe telefon. Invitația este valabilă 24 de ore.',
  intro: (company) => `${company} vă invită să folosiți aplicația RAHTIS pentru șoferi.`,
  what: 'În aplicație vedeți cursele și traseele, confirmați încărcările și livrările și vă înregistrați turele. Aplicația funcționează în browserul telefonului – nu trebuie descărcat nimic din magazinul de aplicații.',
  button: 'Deschideți aplicația pentru șoferi',
  codeIntro: 'Dacă aplicația este deja pe telefonul dvs., vă puteți conecta în ea și cu numărul de telefon și acest cod:',
  code: 'Cod',
  valid: 'Valabil',
  validValue: '24 de ore, o singură dată',
  relink: 'Dacă aplicația este deja folosită în numele dvs. pe alt telefon, noua invitație deconectează acel telefon.',
  secret: 'Nu dați nimănui linkul sau codul: cu ele se intră în aplicație în numele dvs.',
  ignore: 'Dacă nu vă așteptați la acest mesaj, îl puteți ignora. Un răspuns la acest mesaj ajunge la transportatorul care a trimis invitația.',
};

const cs: Texts = {
  signature: 'Tým RAHTIS',
  neverAsk: 'Nikdy po vás nebudeme chtít heslo e-mailem ani po telefonu.',
  tagline: 'Řízení dopravy a burza nákladů · Evropa',
  greeting: 'Dobrý den,',
  subject: (company) => `${company} vás zve do aplikace RAHTIS pro řidiče`,
  heading: 'Pozvánka do aplikace RAHTIS pro řidiče',
  preheader: 'Otevřete odkaz v telefonu. Pozvánka platí 24 hodin.',
  intro: (company) => `${company} vás zve k používání aplikace RAHTIS pro řidiče.`,
  what: 'V aplikaci vidíte své jízdy a trasy, potvrzujete nakládky a vykládky a zapisujete své směny. Aplikace běží v prohlížeči telefonu – z obchodu s aplikacemi nemusíte nic stahovat.',
  button: 'Otevřít aplikaci pro řidiče',
  codeIntro: 'Pokud už aplikaci v telefonu máte, můžete se v ní přihlásit také telefonním číslem a tímto kódem:',
  code: 'Kód',
  valid: 'Platnost',
  validValue: '24 hodin, jednorázově',
  relink: 'Pokud jste už do aplikace přihlášeni na jiném telefonu, nová pozvánka tento telefon odhlásí.',
  secret: 'Odkaz ani kód nikomu nedávejte: slouží k přihlášení do aplikace vaším jménem.',
  ignore: 'Pokud jste tuto zprávu nečekali, můžete ji ignorovat. Odpověď na tuto zprávu půjde dopravci, který pozvánku poslal.',
};

const es: Texts = {
  signature: 'El equipo de RAHTIS',
  neverAsk: 'Nunca le pediremos su contraseña por correo electrónico ni por teléfono.',
  tagline: 'Gestión del transporte y bolsa de cargas · Europa',
  greeting: 'Buenos días:',
  subject: (company) => `${company} le invita a la aplicación para conductores de RAHTIS`,
  heading: 'Invitación a la aplicación para conductores de RAHTIS',
  preheader: 'Abra el enlace en su teléfono. La invitación es válida durante 24 horas.',
  intro: (company) => `${company} le invita a usar la aplicación para conductores de RAHTIS.`,
  what: 'En la aplicación verá sus servicios y rutas, confirmará cargas y entregas y registrará sus turnos. La aplicación funciona en el navegador del teléfono: no hay que descargar nada de ninguna tienda de aplicaciones.',
  button: 'Abrir la aplicación para conductores',
  codeIntro: 'Si ya tiene la aplicación en el teléfono, también puede iniciar sesión en ella con su número de teléfono y este código:',
  code: 'Código',
  valid: 'Validez',
  validValue: '24 horas, un solo uso',
  relink: 'Si ya ha iniciado sesión en la aplicación en otro teléfono, la nueva invitación cerrará la sesión en ese teléfono.',
  secret: 'No comparta el enlace ni el código con nadie: con ellos se accede a la aplicación en su nombre.',
  ignore: 'Si no esperaba este mensaje, puede ignorarlo. Si responde a este mensaje, la respuesta llegará al transportista que envió la invitación.',
};

const it: Texts = {
  signature: 'Il team di RAHTIS',
  neverAsk: 'Non chiediamo mai la password via e-mail o per telefono.',
  tagline: 'Gestione dei trasporti e borsa carichi · Europa',
  greeting: 'Buongiorno,',
  subject: (company) => `${company} la invita all’app RAHTIS per autisti`,
  heading: 'Invito all’app RAHTIS per autisti',
  preheader: 'Apra il link sul telefono. L’invito è valido 24 ore.',
  intro: (company) => `${company} la invita a usare l’app RAHTIS per autisti.`,
  what: 'Nell’app vede i suoi viaggi e i percorsi, conferma ritiri e consegne e registra i suoi turni. L’app funziona nel browser del telefono: non serve scaricare nulla da uno store di app.',
  button: 'Apri l’app per autisti',
  codeIntro: 'Se l’app è già sul suo telefono, può accedere anche lì con il suo numero di telefono e questo codice:',
  code: 'Codice',
  valid: 'Validità',
  validValue: '24 ore, una sola volta',
  relink: 'Se ha già effettuato l’accesso all’app su un altro telefono, il nuovo invito disconnetterà quel telefono.',
  secret: 'Non dia a nessuno il link o il codice: servono ad accedere all’app a suo nome.',
  ignore: 'Se non si aspettava questo messaggio, può ignorarlo. Una risposta a questo messaggio arriva al vettore che ha inviato l’invito.',
};

const pt: Texts = {
  signature: 'A equipa RAHTIS',
  neverAsk: 'Nunca lhe pedimos a palavra-passe por e-mail nem por telefone.',
  tagline: 'Gestão de transportes e bolsa de cargas · Europa',
  greeting: 'Bom dia,',
  subject: (company) => `Convite de ${company} para a aplicação de motoristas RAHTIS`,
  heading: 'Convite para a aplicação de motoristas RAHTIS',
  preheader: 'Abra a ligação no telemóvel. O convite é válido durante 24 horas.',
  intro: (company) => `${company} enviou-lhe um convite para utilizar a aplicação de motoristas RAHTIS.`,
  what: 'Na aplicação vê os seus serviços e percursos, confirma cargas e entregas e regista os seus turnos. A aplicação funciona no navegador do telemóvel — não é preciso descarregar nada de nenhuma loja de aplicações.',
  button: 'Abrir a aplicação de motoristas',
  codeIntro: 'Se já tem a aplicação no telemóvel, também pode iniciar sessão nela com o seu número de telefone e este código:',
  code: 'Código',
  valid: 'Validade',
  validValue: '24 horas, uma única utilização',
  relink: 'Se já iniciou sessão na aplicação noutro telemóvel, o novo convite termina a sessão nesse telemóvel.',
  secret: 'Não partilhe a ligação nem o código com ninguém: servem para entrar na aplicação em seu nome.',
  ignore: 'Se não estava à espera desta mensagem, pode ignorá-la. A resposta a esta mensagem chega à transportadora que enviou o convite.',
};

const el: Texts = {
  signature: 'Η ομάδα του RAHTIS',
  neverAsk: 'Δεν σας ζητάμε ποτέ τον κωδικό πρόσβασης μέσω email ή τηλεφώνου.',
  tagline: 'Διαχείριση μεταφορών και χρηματιστήριο φορτίων · Ευρώπη',
  greeting: 'Γεια σας,',
  subject: (company) => `Η εταιρεία ${company} σας προσκαλεί στην εφαρμογή οδηγών RAHTIS`,
  heading: 'Πρόσκληση στην εφαρμογή οδηγών RAHTIS',
  preheader: 'Ανοίξτε τον σύνδεσμο στο κινητό σας. Η πρόσκληση ισχύει για 24 ώρες.',
  intro: (company) => `Η εταιρεία ${company} σας προσκαλεί να χρησιμοποιήσετε την εφαρμογή οδηγών RAHTIS.`,
  what: 'Στην εφαρμογή βλέπετε τις δουλειές και τις διαδρομές σας, επιβεβαιώνετε φορτώσεις και παραδόσεις και καταγράφετε τις βάρδιές σας. Η εφαρμογή λειτουργεί στο πρόγραμμα περιήγησης του κινητού — δεν χρειάζεται να κατεβάσετε τίποτα από κατάστημα εφαρμογών.',
  button: 'Άνοιγμα εφαρμογής οδηγών',
  codeIntro: 'Αν η εφαρμογή είναι ήδη στο κινητό σας, μπορείτε επίσης να συνδεθείτε σε αυτήν με τον αριθμό τηλεφώνου σας και αυτόν τον κωδικό:',
  code: 'Κωδικός',
  valid: 'Ισχύς',
  validValue: '24 ώρες, μία φορά',
  relink: 'Αν είστε ήδη συνδεδεμένοι στην εφαρμογή σε άλλο κινητό, η νέα πρόσκληση θα αποσυνδέσει εκείνο το κινητό.',
  secret: 'Μη δίνετε σε κανέναν τον σύνδεσμο ή τον κωδικό: με αυτά γίνεται σύνδεση στην εφαρμογή στο όνομά σας.',
  ignore: 'Αν δεν περιμένατε αυτό το μήνυμα, μπορείτε να το αγνοήσετε. Η απάντηση σε αυτό το μήνυμα πηγαίνει στον μεταφορέα που έστειλε την πρόσκληση.',
};

const bg: Texts = {
  signature: 'Екипът на RAHTIS',
  neverAsk: 'Никога не искаме паролата ви по имейл или по телефона.',
  tagline: 'Управление на превозите и борса за товари · Европа',
  greeting: 'Здравейте,',
  subject: (company) => `${company} ви кани в приложението за шофьори на RAHTIS`,
  heading: 'Покана за приложението за шофьори на RAHTIS',
  preheader: 'Отворете връзката на телефона си. Поканата е валидна 24 часа.',
  intro: (company) => `${company} ви кани да използвате приложението за шофьори на RAHTIS.`,
  what: 'В приложението виждате курсовете и маршрутите си, потвърждавате товаренията и доставките и отбелязвате смените си. Приложението работи в браузъра на телефона – не е нужно да изтегляте нищо от магазин за приложения.',
  button: 'Отваряне на приложението за шофьори',
  codeIntro: 'Ако приложението вече е на телефона ви, можете да влезете в него и с телефонния си номер и този код:',
  code: 'Код',
  valid: 'Валидност',
  validValue: '24 часа, еднократно',
  relink: 'Ако вече сте влезли в приложението на друг телефон, новата покана ще прекрати входа на онзи телефон.',
  secret: 'Не давайте връзката или кода на никого: с тях се влиза в приложението от ваше име.',
  ignore: 'Ако не сте очаквали това съобщение, можете да не му обръщате внимание. Отговорът на това съобщение отива при превозвача, изпратил поканата.',
};

const hr: Texts = {
  signature: 'Tim RAHTIS',
  neverAsk: 'Nikada od vas nećemo tražiti lozinku e-poštom ni telefonom.',
  tagline: 'Upravljanje prijevozom i burza tereta · Europa',
  greeting: 'Poštovani,',
  subject: (company) => `${company} poziva vas u RAHTIS aplikaciju za vozače`,
  heading: 'Poziv u RAHTIS aplikaciju za vozače',
  preheader: 'Otvorite poveznicu na mobitelu. Poziv vrijedi 24 sata.',
  intro: (company) => `${company} poziva vas da koristite RAHTIS aplikaciju za vozače.`,
  what: 'U aplikaciji vidite svoje vožnje i rute, potvrđujete utovare i istovare te bilježite svoje smjene. Aplikacija radi u pregledniku mobitela – ne morate ništa preuzimati iz trgovine aplikacija.',
  button: 'Otvori aplikaciju za vozače',
  codeIntro: 'Ako je aplikacija već na vašem mobitelu, u nju se možete prijaviti i svojim brojem telefona i ovim kodom:',
  code: 'Kôd',
  valid: 'Vrijedi',
  validValue: '24 sata, jednokratno',
  relink: 'Ako ste već prijavljeni u aplikaciju na drugom mobitelu, novi poziv odjavit će taj mobitel.',
  secret: 'Poveznicu ni kôd ne dajte nikome: njima se prijavljuje u aplikaciju u vaše ime.',
  ignore: 'Ako niste očekivali ovu poruku, možete je zanemariti. Odgovor na ovu poruku stiže prijevozniku koji je poslao poziv.',
};

const sl: Texts = {
  signature: 'Ekipa RAHTIS',
  neverAsk: 'Gesla vas nikoli ne bomo prosili po e-pošti ali telefonu.',
  tagline: 'Upravljanje prevozov in borza tovora · Evropa',
  greeting: 'Pozdravljeni,',
  subject: (company) => `${company} vas vabi v aplikacijo RAHTIS za voznike`,
  heading: 'Vabilo v aplikacijo RAHTIS za voznike',
  preheader: 'Povezavo odprite v telefonu. Vabilo velja 24 ur.',
  intro: (company) => `${company} vas vabi k uporabi aplikacije RAHTIS za voznike.`,
  what: 'V aplikaciji vidite svoje vožnje in poti, potrjujete nakladanja in dostave ter beležite svoje izmene. Aplikacija deluje v brskalniku telefona – iz trgovine z aplikacijami vam ni treba ničesar prenesti.',
  button: 'Odpri aplikacijo za voznike',
  codeIntro: 'Če aplikacijo že imate v telefonu, se lahko vanjo prijavite tudi s svojo telefonsko številko in to kodo:',
  code: 'Koda',
  valid: 'Velja',
  validValue: '24 ur, enkratno',
  relink: 'Če ste v aplikacijo že prijavljeni na drugem telefonu, vas bo novo vabilo na tistem telefonu odjavilo.',
  secret: 'Povezave ali kode ne dajte nikomur: z njima se lahko kdo prijavi v aplikacijo v vašem imenu.',
  ignore: 'Če tega sporočila niste pričakovali, ga lahko prezrete. Odgovor na to sporočilo prejme prevoznik, ki je poslal vabilo.',
};

const sk: Texts = {
  signature: 'Tím RAHTIS',
  neverAsk: 'Nikdy od vás nebudeme žiadať heslo e-mailom ani telefonicky.',
  tagline: 'Riadenie dopravy a burza nákladov · Európa',
  greeting: 'Dobrý deň,',
  subject: (company) => `${company} vás pozýva do aplikácie RAHTIS pre vodičov`,
  heading: 'Pozvánka do aplikácie RAHTIS pre vodičov',
  preheader: 'Otvorte odkaz v telefóne. Pozvánka platí 24 hodín.',
  intro: (company) => `${company} vás pozýva používať aplikáciu RAHTIS pre vodičov.`,
  what: 'V aplikácii vidíte svoje jazdy a trasy, potvrdzujete nakládky a vykládky a zapisujete svoje zmeny. Aplikácia beží v prehliadači telefónu – z obchodu s aplikáciami nemusíte nič sťahovať.',
  button: 'Otvoriť aplikáciu pre vodičov',
  codeIntro: 'Ak už aplikáciu v telefóne máte, môžete sa do nej prihlásiť aj telefónnym číslom a týmto kódom:',
  code: 'Kód',
  valid: 'Platnosť',
  validValue: '24 hodín, jednorazovo',
  relink: 'Ak ste už do aplikácie prihlásení na inom telefóne, nová pozvánka tento telefón odhlási.',
  secret: 'Odkaz ani kód nikomu nedávajte: slúžia na prihlásenie do aplikácie vaším menom.',
  ignore: 'Ak ste túto správu nečakali, môžete ju ignorovať. Odpoveď na túto správu pôjde dopravcovi, ktorý pozvánku poslal.',
};

const hu: Texts = {
  signature: 'A RAHTIS csapata',
  neverAsk: 'Jelszavát soha nem kérjük el e-mailben vagy telefonon.',
  tagline: 'Szállításirányítás és fuvarbörze · Európa',
  greeting: 'Jó napot kívánunk!',
  subject: (company) => `${company}: meghívó a RAHTIS sofőralkalmazásba`,
  heading: 'Meghívó a RAHTIS sofőralkalmazásba',
  preheader: 'Nyissa meg a linket a telefonján. A meghívó 24 óráig érvényes.',
  intro: (company) => `${company} meghívja Önt a RAHTIS sofőralkalmazás használatára.`,
  what: 'Az alkalmazásban látja fuvarjait és útvonalait, visszaigazolja a felrakodásokat és a lerakodásokat, és rögzíti műszakjait. Az alkalmazás a telefon böngészőjében fut – semmit sem kell letöltenie alkalmazásboltból.',
  button: 'Sofőralkalmazás megnyitása',
  codeIntro: 'Ha az alkalmazás már a telefonján van, abban a telefonszámával és ezzel a kóddal is bejelentkezhet:',
  code: 'Kód',
  valid: 'Érvényes',
  validValue: '24 óra, egyszer használható',
  relink: 'Ha már bejelentkezett az alkalmazásba egy másik telefonon, az új meghívó azon a telefonon kijelentkezteti.',
  secret: 'A linket és a kódot ne adja ki senkinek: ezekkel az Ön nevében lehet belépni az alkalmazásba.',
  ignore: 'Ha nem várta ezt az üzenetet, nyugodtan figyelmen kívül hagyhatja. Az erre az üzenetre küldött válasz a meghívót küldő fuvarozóhoz kerül.',
};

const TEXTS: Record<DriverInviteLocale, Texts> = { fi, en, sv, et, ru, de, pl, lt, lv, nl, fr, ro, cs, es, it, pt, el, bg, hr, sl, sk, hu };

export type DriverInviteContent = {
  subject: string;
  heading: string;
  preheader: string;
  blocks: EmailBlock[];
  signature: string;
  neverAsk: string;
  tagline: string;
};

/**
 * Содержание письма на языке водителя.
 *
 * Кнопка — ссылка (layout дублирует адрес строкой под ней), код и срок —
 * таблицей фактов: код человек переписывает в приложение, и искать его
 * в абзаце неудобно.
 */
export function driverInviteContent(
  locale: string,
  input: { companyName: string; link: string; code: string | null; relinked: boolean },
): DriverInviteContent {
  const t = TEXTS[locale as DriverInviteLocale] ?? TEXTS.en;
  const company = input.companyName.trim() || 'RAHTIS';

  const blocks: EmailBlock[] = [
    { kind: 'text', value: t.greeting },
    { kind: 'text', value: t.intro(company) },
    { kind: 'text', value: t.what },
    { kind: 'button', label: t.button, href: input.link },
  ];
  if (input.code) {
    blocks.push({ kind: 'text', value: t.codeIntro });
    blocks.push({ kind: 'facts', rows: [[t.code, input.code], [t.valid, t.validValue]] });
  } else {
    blocks.push({ kind: 'facts', rows: [[t.valid, t.validValue]] });
  }
  if (input.relinked) blocks.push({ kind: 'note', value: t.relink });
  blocks.push({ kind: 'note', value: t.secret });
  blocks.push({ kind: 'note', value: t.ignore });

  return {
    subject: t.subject(company).slice(0, 300),
    heading: t.heading,
    preheader: t.preheader,
    blocks,
    signature: t.signature,
    neverAsk: t.neverAsk,
    tagline: t.tagline,
  };
}

/* ── Ограничение частоты ───────────────────────────────────────── */

/**
 * Сколько писем-приглашений можно отправить. Счётчик — app.auth_throttle
 * (lib/auth/throttle): окно скользящее, ключи — водитель и компания.
 *
 * Пять в час на водителя: «не дошло — отправить ещё раз» хватает с
 * запасом, а почтовый ящик водителя не превращается в мишень. Сорок в
 * сутки на компанию: столько водителей разом не заводит никто, а адреса
 * в карточке перевозчик меняет сам — без потолка на компанию письма
 * можно было бы слать на любые адреса от имени платформы.
 */
export const DRIVER_INVITE_EMAIL_LIMITS = {
  perDriver: { limit: 5, seconds: 60 * 60 },
  perCompany: { limit: 40, seconds: 24 * 60 * 60 },
} as const;

export function driverInviteThrottleKeys(driverId: string, companyId: string): { driver: string; company: string } {
  return {
    driver: `driver-invite-email:driver:${driverId}`,
    company: `driver-invite-email:company:${companyId}`,
  };
}

/** Та же проверка, что в форме водителя (saveDriverAction). */
export function isDriverEmail(value: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value) && value.length <= 254;
}
