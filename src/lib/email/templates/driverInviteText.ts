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
 * Обращение — как в drivers.smsBody своего словаря: на «ты» в fi, sv,
 * et, lt, pl, nl, it; на «вы» в остальных.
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
  what: 'In the app you can see your jobs and routes, confirm pickups and deliveries, and record your shifts. The app runs in your phone’s browser – there’s nothing to download from an app store.',
  button: 'Open the driver app',
  codeIntro: 'If the app is already on your phone, you can also sign in there with your phone number and this code:',
  code: 'Code',
  valid: 'Valid',
  validValue: '24 hours, once',
  relink: 'If you’re already signed in to the app on another phone, this new invitation signs that phone out.',
  secret: 'Don’t share the link or the code with anyone: they let anyone sign in to the app in your name.',
  ignore: 'If you weren’t expecting this email, you can ignore it. Replies to this email go to the carrier that sent the invitation.',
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
  what: 'I appen ser du dina uppdrag och rutter, kvitterar lastningar och lossningar och registrerar dina arbetspass. Appen fungerar i telefonens webbläsare – du behöver inte ladda ner något från en appbutik.',
  button: 'Öppna förarappen',
  codeIntro: 'Om appen redan finns i din telefon kan du också logga in där med ditt telefonnummer och den här koden:',
  code: 'Kod',
  valid: 'Giltig',
  validValue: '24 timmar, en gång',
  relink: 'Om du redan är inloggad i appen på en annan telefon loggas den telefonen ut av den nya inbjudan.',
  secret: 'Dela inte länken eller koden med någon: med dem kan vem som helst logga in i appen i ditt namn.',
  ignore: 'Om du inte väntade dig det här meddelandet kan du bortse från det. Svarar du på mejlet går svaret till åkeriet som skickade inbjudan.',
};

const et: Texts = {
  signature: 'RAHTISe meeskond',
  neverAsk: 'Me ei küsi kunagi sinu parooli e-posti ega telefoni teel.',
  tagline: 'Veokorraldus ja veobörs · Euroopa',
  greeting: 'Tere!',
  subject: (company) => `${company} kutsub sind RAHTISe juhi rakendusse`,
  heading: 'Kutse RAHTISe juhi rakendusse',
  preheader: 'Ava link oma telefonis. Kutse kehtib 24 tundi.',
  intro: (company) => `${company} kutsub sind kasutama RAHTISe juhi rakendust.`,
  what: 'Rakenduses näed oma ülesandeid ja marsruute, kinnitad pealelaadimised ja kohaletoimetamised ning märgid üles oma töövahetused. Rakendus töötab telefoni brauseris – midagi pole vaja rakenduste poest alla laadida.',
  button: 'Ava juhi rakendus',
  codeIntro: 'Kui rakendus on juba sinu telefonis, saad sinna sisse logida ka oma telefoninumbri ja selle koodiga:',
  code: 'Kood',
  valid: 'Kehtib',
  validValue: '24 tundi, üks kord',
  relink: 'Kui oled rakendusse juba teise telefoniga sisse loginud, logib uus kutse selle telefoni välja.',
  secret: 'Ära anna linki ega koodi kellelegi: nendega saab igaüks sinu nime all rakendusse sisse logida.',
  ignore: 'Kui sa seda kirja ei oodanud, võid selle tähelepanuta jätta. Kui vastad sellele kirjale, läheb vastus vedajale, kes kutse saatis.',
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
  what: 'В приложении вы видите свои рейсы и маршруты, подтверждаете погрузку и выгрузку и отмечаете смены. Приложение работает в браузере телефона — ничего скачивать из магазина приложений не нужно.',
  button: 'Открыть приложение водителя',
  codeIntro: 'Если приложение уже есть на вашем телефоне, войти в него можно также по номеру телефона и этому коду:',
  code: 'Код',
  valid: 'Действует',
  validValue: '24 часа, один раз',
  relink: 'Если вы уже вошли в приложение на другом телефоне, новое приглашение завершит сеанс на том телефоне.',
  secret: 'Никому не передавайте ссылку и код: с ними любой сможет войти в приложение от вашего имени.',
  ignore: 'Если вы не ждали этого письма, просто проигнорируйте его. Ответ на это письмо получит перевозчик, отправивший приглашение.',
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
  what: 'In der App sehen Sie Ihre Aufträge und Routen, bestätigen Abholungen und Zustellungen und erfassen Ihre Schichten. Die App läuft im Browser Ihres Handys – Sie müssen nichts aus einem App-Store herunterladen.',
  button: 'Fahrer-App öffnen',
  codeIntro: 'Wenn die App schon auf Ihrem Handy ist, können Sie sich dort auch mit Ihrer Telefonnummer und diesem Code anmelden:',
  code: 'Code',
  valid: 'Gültig',
  validValue: '24 Stunden, einmalig',
  relink: 'Wenn Sie in der App schon auf einem anderen Handy angemeldet sind, wird dieses Handy durch die neue Einladung abgemeldet.',
  secret: 'Geben Sie Link und Code nicht weiter: Damit kann sich jeder in Ihrem Namen in der App anmelden.',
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
  what: 'W aplikacji widzisz swoje przewozy i trasy, potwierdzasz załadunki i rozładunki oraz rejestrujesz swoje zmiany. Aplikacja działa w przeglądarce telefonu – nie trzeba niczego pobierać ze sklepu z aplikacjami.',
  button: 'Otwórz aplikację kierowcy',
  codeIntro: 'Jeśli aplikacja jest już w Twoim telefonie, możesz się w niej zalogować także numerem telefonu i tym kodem:',
  code: 'Kod',
  valid: 'Ważne',
  validValue: '24 godziny, jednorazowo',
  relink: 'Jeśli aplikacja jest już zalogowana na Twoje konto na innym telefonie, nowe zaproszenie wyloguje tamten telefon.',
  secret: 'Nie przekazuj nikomu linku ani kodu: pozwalają zalogować się do aplikacji w Twoim imieniu.',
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
  what: 'Programėlėje matai savo užduotis ir maršrutus, patvirtini pakrovimus ir iškrovimus bei registruoji savo pamainas. Programėlė veikia telefono naršyklėje – nieko nereikia atsisiųsti iš programėlių parduotuvės.',
  button: 'Atidaryti vairuotojo programėlę',
  codeIntro: 'Jei programėlė jau yra tavo telefone, joje gali prisijungti ir savo telefono numeriu bei šiuo kodu:',
  code: 'Kodas',
  valid: 'Galioja',
  validValue: '24 valandas, vieną kartą',
  relink: 'Jei programėle tavo vardu jau naudojamasi kitame telefone, naujas kvietimas tą telefoną atjungs.',
  secret: 'Niekam neduok nuorodos ar kodo: jais prisijungiama prie programėlės tavo vardu.',
  ignore: 'Jei šio laiško nelaukei, gali į jį nekreipti dėmesio. Jei atsakysi į šį laišką, atsakymą gaus vežėjas, kuris atsiuntė kvietimą.',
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
  what: 'Lietotnē Jūs redzat savus uzdevumus un maršrutus, apstiprināt iekraušanu un izkraušanu un reģistrējat savas maiņas. Lietotne darbojas tālruņa pārlūkā – nekas nav jālejupielādē no lietotņu veikala.',
  button: 'Atvērt vadītāja lietotni',
  codeIntro: 'Ja lietotne jau ir Jūsu tālrunī, tajā var pieslēgties arī ar savu tālruņa numuru un šo kodu:',
  code: 'Kods',
  valid: 'Derīgs',
  validValue: '24 stundas, vienu reizi',
  relink: 'Ja lietotne Jūsu vārdā jau tiek lietota citā tālrunī, jaunais uzaicinājums to tālruni atslēgs.',
  secret: 'Nevienam nedodiet saiti vai kodu: ar tiem pieslēdzas lietotnei Jūsu vārdā.',
  ignore: 'Ja negaidījāt šo vēstuli, varat to neņemt vērā. Ja atbildēsiet uz šo vēstuli, atbilde nonāks pie pārvadātāja, kas nosūtīja uzaicinājumu.',
};

const nl: Texts = {
  signature: 'Het RAHTIS-team',
  neverAsk: 'We vragen je nooit per e-mail of telefoon om je wachtwoord.',
  tagline: 'Transportmanagement en vrachtbeurs · Europa',
  greeting: 'Hallo,',
  subject: (company) => `${company} nodigt je uit voor de RAHTIS-chauffeursapp`,
  heading: 'Uitnodiging voor de RAHTIS-chauffeursapp',
  preheader: 'Open de link op je telefoon. De uitnodiging is 24 uur geldig.',
  intro: (company) => `${company} nodigt je uit om de RAHTIS-chauffeursapp te gebruiken.`,
  what: 'In de app zie je je ritten en routes, bevestig je laden en lossen en registreer je je diensten. De app werkt in de browser van je telefoon – je hoeft niets te downloaden uit een appstore.',
  button: 'Chauffeursapp openen',
  codeIntro: 'Staat de app al op je telefoon, dan kun je daar ook inloggen met je telefoonnummer en deze code:',
  code: 'Code',
  valid: 'Geldig',
  validValue: '24 uur, eenmalig',
  relink: 'Ben je al op een andere telefoon ingelogd in de app, dan wordt die telefoon door de nieuwe uitnodiging uitgelogd.',
  secret: 'Deel de link en de code met niemand: daarmee kan iedereen op jouw naam inloggen in de app.',
  ignore: 'Had je dit bericht niet verwacht, dan kun je het negeren. Een antwoord op dit bericht gaat naar de vervoerder die de uitnodiging stuurde.',
};

const fr: Texts = {
  signature: 'L’équipe RAHTIS',
  neverAsk: 'Nous ne vous demandons jamais votre mot de passe par e-mail ou par téléphone.',
  tagline: 'Gestion du transport et bourse de fret · Europe',
  greeting: 'Bonjour,',
  subject: (company) => `${company} vous invite à rejoindre l’application chauffeur RAHTIS`,
  heading: 'Invitation à l’application chauffeur RAHTIS',
  preheader: 'Ouvrez le lien sur votre téléphone. L’invitation est valable 24 heures.',
  intro: (company) => `${company} vous invite à utiliser l’application chauffeur RAHTIS.`,
  what: 'Dans l’application, vous voyez vos courses et vos itinéraires, confirmez les enlèvements et les livraisons et enregistrez vos services. L’application fonctionne dans le navigateur de votre téléphone : rien à télécharger dans une boutique d’applications.',
  button: 'Ouvrir l’application chauffeur',
  codeIntro: 'Si l’application est déjà sur votre téléphone, vous pouvez aussi vous y connecter avec votre numéro de téléphone et ce code :',
  code: 'Code',
  valid: 'Valable',
  validValue: '24 heures, une fois',
  relink: 'Si l’application est déjà ouverte à votre nom sur un autre téléphone, la nouvelle invitation déconnecte ce téléphone.',
  secret: 'Ne communiquez le lien et le code à personne : ils permettent de se connecter à l’application en votre nom.',
  ignore: 'Si vous n’attendiez pas ce message, vous pouvez l’ignorer. Si vous répondez à ce message, votre réponse sera transmise au transporteur qui a envoyé l’invitation.',
};

const ro: Texts = {
  signature: 'Echipa RAHTIS',
  neverAsk: 'Nu vă cerem niciodată parola prin e-mail sau la telefon.',
  tagline: 'Management al transporturilor și bursă de transport · Europa',
  greeting: 'Bună ziua,',
  subject: (company) => `${company} vă invită în aplicația RAHTIS pentru șoferi`,
  heading: 'Invitație în aplicația RAHTIS pentru șoferi',
  preheader: 'Deschideți linkul pe telefon. Invitația este valabilă 24 de ore.',
  intro: (company) => `${company} vă invită să folosiți aplicația RAHTIS pentru șoferi.`,
  what: 'În aplicație vedeți comenzile și traseele, confirmați încărcările și descărcările și vă înregistrați turele. Aplicația funcționează în browserul telefonului – nu trebuie să instalați nimic din magazinul de aplicații.',
  button: 'Deschideți aplicația pentru șoferi',
  codeIntro: 'Dacă aplicația este deja pe telefonul dvs., vă puteți conecta în ea și cu numărul de telefon și acest cod:',
  code: 'Cod',
  valid: 'Valabil',
  validValue: '24 de ore, o singură dată',
  relink: 'Dacă aplicația este deja folosită în numele dvs. pe alt telefon, noua invitație deconectează acel telefon.',
  secret: 'Nu dați nimănui linkul sau codul: cu ele oricine se poate conecta la aplicație în numele dvs.',
  ignore: 'Dacă nu vă așteptați la acest mesaj, îl puteți ignora. Dacă răspundeți la acest mesaj, răspunsul ajunge la transportatorul care a trimis invitația.',
};

const cs: Texts = {
  signature: 'Tým RAHTIS',
  neverAsk: 'Nikdy po vás nebudeme chtít heslo e-mailem ani po telefonu.',
  tagline: 'Řízení dopravy a burza nákladů · Evropa',
  greeting: 'Dobrý den,',
  subject: (company) => `${company} vás zve do aplikace řidiče RAHTIS`,
  heading: 'Pozvánka do aplikace řidiče RAHTIS',
  preheader: 'Otevřete odkaz v telefonu. Pozvánka platí 24 hodin.',
  intro: (company) => `${company} vás zve k používání aplikace řidiče RAHTIS.`,
  what: 'V aplikaci vidíte své jízdy a trasy, potvrzujete nakládky a vykládky a zapisujete své směny. Aplikace běží v prohlížeči telefonu – z obchodu s aplikacemi nemusíte nic stahovat.',
  button: 'Otevřít aplikaci řidiče',
  codeIntro: 'Pokud už aplikaci v telefonu máte, můžete se v ní přihlásit také telefonním číslem a tímto kódem:',
  code: 'Kód',
  valid: 'Platnost',
  validValue: '24 hodin, jednorázově',
  relink: 'Pokud jste už do aplikace přihlášeni na jiném telefonu, nová pozvánka tento telefon odhlásí.',
  secret: 'Odkaz ani kód nikomu nepředávejte: slouží k přihlášení do aplikace vaším jménem.',
  ignore: 'Pokud jste tuto zprávu nečekali, můžete ji ignorovat. Odpověď na tuto zprávu půjde dopravci, který pozvánku poslal.',
};

const es: Texts = {
  signature: 'El equipo de RAHTIS',
  neverAsk: 'Nunca le pediremos su contraseña por correo electrónico ni por teléfono.',
  tagline: 'Gestión del transporte y bolsa de cargas · Europa',
  greeting: 'Buenos días:',
  subject: (company) => `${company} le invita a la app del conductor de RAHTIS`,
  heading: 'Invitación a la app del conductor de RAHTIS',
  preheader: 'Abra el enlace en su teléfono. La invitación es válida durante 24 horas.',
  intro: (company) => `${company} le invita a usar la app del conductor de RAHTIS.`,
  what: 'En la app verá sus viajes y rutas, confirmará cargas y entregas y registrará sus jornadas. La app funciona en el navegador del teléfono: no hay que descargar nada de ninguna tienda de aplicaciones.',
  button: 'Abrir la app del conductor',
  codeIntro: 'Si ya tiene la app en el teléfono, también puede iniciar sesión en ella con su número de teléfono y este código:',
  code: 'Código',
  valid: 'Validez',
  validValue: '24 horas, un solo uso',
  relink: 'Si ya ha iniciado sesión en la app en otro teléfono, la nueva invitación cerrará la sesión en ese teléfono.',
  secret: 'No comparta el enlace ni el código con nadie: con ellos se accede a la app en su nombre.',
  ignore: 'Si no esperaba este mensaje, puede ignorarlo. Si responde a este mensaje, la respuesta llegará al transportista que envió la invitación.',
};

const it: Texts = {
  signature: 'Il team di RAHTIS',
  neverAsk: 'Non ti chiederemo mai la password via email o per telefono.',
  tagline: 'Gestione dei trasporti e borsa carichi · Europa',
  greeting: 'Ciao,',
  subject: (company) => `${company} ti invita all’app RAHTIS per autisti`,
  heading: 'Invito all’app RAHTIS per autisti',
  preheader: 'Apri il link sul telefono. L’invito è valido 24 ore.',
  intro: (company) => `${company} ti invita a usare l’app RAHTIS per autisti.`,
  what: 'Nell’app vedi i tuoi viaggi e i percorsi, confermi ritiri e consegne e registri i tuoi turni. L’app funziona nel browser del telefono: non serve scaricare nulla dagli store.',
  button: 'Apri l’app per autisti',
  codeIntro: 'Se hai già l’app sul telefono, puoi accedere anche lì con il tuo numero di telefono e questo codice:',
  code: 'Codice',
  valid: 'Validità',
  validValue: '24 ore, una sola volta',
  relink: 'Se hai già effettuato l’accesso all’app su un altro telefono, il nuovo invito disconnetterà quel telefono.',
  secret: 'Non dare a nessuno il link o il codice: servono ad accedere all’app a tuo nome.',
  ignore: 'Se non aspettavi questo messaggio, puoi ignorarlo. Se rispondi a questo messaggio, la risposta arriva al vettore che ha inviato l’invito.',
};

const pt: Texts = {
  signature: 'A equipa RAHTIS',
  neverAsk: 'Nunca lhe pedimos a palavra-passe por e-mail nem por telefone.',
  tagline: 'Gestão de transportes e bolsa de cargas · Europa',
  greeting: 'Bom dia,',
  subject: (company) => `Convite de ${company} para a aplicação do motorista RAHTIS`,
  heading: 'Convite para a aplicação do motorista RAHTIS',
  preheader: 'Abra a ligação no telemóvel. O convite é válido durante 24 horas.',
  intro: (company) => `${company} enviou-lhe um convite para utilizar a aplicação do motorista RAHTIS.`,
  what: 'Na aplicação vê os seus serviços e percursos, confirma cargas e entregas e regista os seus turnos. A aplicação funciona no navegador do telemóvel — não é preciso descarregar nada de nenhuma loja de aplicações.',
  button: 'Abrir a aplicação do motorista',
  codeIntro: 'Se já tem a aplicação no telemóvel, também pode iniciar sessão nela com o seu número de telefone e este código:',
  code: 'Código',
  valid: 'Validade',
  validValue: '24 horas, uma única utilização',
  relink: 'Se já iniciou sessão na aplicação noutro telemóvel, o novo convite termina a sessão nesse telemóvel.',
  secret: 'Não partilhe a ligação nem o código com ninguém: servem para entrar na aplicação em seu nome.',
  ignore: 'Se não estava à espera desta mensagem, pode ignorá-la. A resposta a esta mensagem chega ao transportador que enviou o convite.',
};

const el: Texts = {
  signature: 'Η ομάδα του RAHTIS',
  neverAsk: 'Δεν σας ζητάμε ποτέ τον κωδικό πρόσβασης μέσω email ή τηλεφώνου.',
  tagline: 'Διαχείριση μεταφορών και χρηματιστήριο φορτίων · Ευρώπη',
  greeting: 'Γεια σας,',
  subject: (company) => `Η εταιρεία ${company} σας προσκαλεί στην εφαρμογή οδηγού RAHTIS`,
  heading: 'Πρόσκληση στην εφαρμογή οδηγού RAHTIS',
  preheader: 'Ανοίξτε τον σύνδεσμο στο κινητό σας. Η πρόσκληση ισχύει για 24 ώρες.',
  intro: (company) => `Η εταιρεία ${company} σας προσκαλεί να χρησιμοποιήσετε την εφαρμογή οδηγού RAHTIS.`,
  what: 'Στην εφαρμογή βλέπετε τα δρομολόγια και τις διαδρομές σας, επιβεβαιώνετε φορτώσεις και παραδόσεις και καταγράφετε τις βάρδιές σας. Η εφαρμογή λειτουργεί στο πρόγραμμα περιήγησης του κινητού – δεν χρειάζεται να κατεβάσετε τίποτα από κατάστημα εφαρμογών.',
  button: 'Άνοιγμα εφαρμογής οδηγού',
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
  neverAsk: 'Никога не искаме паролата Ви по имейл или по телефона.',
  tagline: 'Управление на транспорта и борса за товари · Европа',
  greeting: 'Здравейте,',
  subject: (company) => `${company} Ви кани в приложението за шофьори на RAHTIS`,
  heading: 'Покана за приложението за шофьори на RAHTIS',
  preheader: 'Отворете връзката на телефона си. Поканата е валидна 24 часа.',
  intro: (company) => `${company} Ви кани да използвате приложението за шофьори на RAHTIS.`,
  what: 'В приложението виждате курсовете и маршрутите си, потвърждавате товаренията и доставките и отбелязвате смените си. Приложението работи в браузъра на телефона – не е нужно да изтегляте нищо от магазин за приложения.',
  button: 'Отвори приложението за шофьори',
  codeIntro: 'Ако приложението вече е на телефона Ви, можете да влезете в него и с телефонния си номер и този код:',
  code: 'Код',
  valid: 'Валидност',
  validValue: '24 часа, еднократно',
  relink: 'Ако вече сте влезли в приложението на друг телефон, с новата покана той ще излезе от приложението.',
  secret: 'Не давайте връзката или кода на никого: с тях се влиза в приложението от Ваше име.',
  ignore: 'Ако не сте очаквали това съобщение, можете да не му обръщате внимание. Отговорът на това съобщение ще получи превозвачът, изпратил поканата.',
};

const hr: Texts = {
  signature: 'Tim RAHTIS',
  neverAsk: 'Nikada od vas nećemo tražiti lozinku e-poštom ni telefonom.',
  tagline: 'Upravljanje prijevozom i burza tereta · Europa',
  greeting: 'Poštovani,',
  subject: (company) => `${company} poziva vas u aplikaciju RAHTIS za vozače`,
  heading: 'Pozivnica u aplikaciju RAHTIS za vozače',
  preheader: 'Otvorite poveznicu na mobitelu. Pozivnica vrijedi 24 sata.',
  intro: (company) => `${company} poziva vas da koristite aplikaciju RAHTIS za vozače.`,
  what: 'U aplikaciji vidite svoje naloge i rute, potvrđujete utovare i istovare te bilježite svoje smjene. Aplikacija radi u pregledniku mobitela – ne morate ništa preuzimati iz trgovine aplikacija.',
  button: 'Otvori aplikaciju za vozače',
  codeIntro: 'Ako je aplikacija već na vašem mobitelu, u nju se možete prijaviti i svojim brojem telefona i ovim kodom:',
  code: 'Kôd',
  valid: 'Vrijedi',
  validValue: '24 sata, jednokratno',
  relink: 'Ako ste već prijavljeni u aplikaciju na drugom mobitelu, nova pozivnica odjavit će taj mobitel.',
  secret: 'Poveznicu ni kôd ne dajte nikome: njima se netko može prijaviti u aplikaciju u vaše ime.',
  ignore: 'Ako vam je ova poruka neočekivana, možete je zanemariti. Odgovor na ovu poruku stiže prijevozniku koji je poslao pozivnicu.',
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
  what: 'V aplikaciji vidite svoje prevoze in poti, potrjujete nakladanja in dostave ter beležite svoje izmene. Aplikacija deluje v brskalniku telefona – iz trgovine z aplikacijami vam ni treba ničesar prenesti.',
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
  subject: (company) => `${company} vás pozýva do aplikácie vodiča RAHTIS`,
  heading: 'Pozvánka do aplikácie vodiča RAHTIS',
  preheader: 'Otvorte odkaz v telefóne. Pozvánka platí 24 hodín.',
  intro: (company) => `${company} vás pozýva používať aplikáciu vodiča RAHTIS.`,
  what: 'V aplikácii vidíte svoje jazdy a trasy, potvrdzujete nakládky a vykládky a zapisujete svoje zmeny. Aplikácia beží v prehliadači telefónu – z obchodu s aplikáciami nemusíte nič sťahovať.',
  button: 'Otvoriť aplikáciu vodiča',
  codeIntro: 'Ak už aplikáciu v telefóne máte, môžete sa do nej prihlásiť aj telefónnym číslom a týmto kódom:',
  code: 'Kód',
  valid: 'Platnosť',
  validValue: '24 hodín, jednorazovo',
  relink: 'Ak ste už do aplikácie prihlásení na inom telefóne, nová pozvánka tento telefón odhlási.',
  secret: 'Odkaz ani kód nikomu neposkytujte: slúžia na prihlásenie do aplikácie vaším menom.',
  ignore: 'Ak ste túto správu nečakali, môžete ju ignorovať. Odpoveď na túto správu pôjde dopravcovi, ktorý pozvánku poslal.',
};

const hu: Texts = {
  signature: 'A RAHTIS csapata',
  neverAsk: 'Jelszavát soha nem kérjük el e-mailben vagy telefonon.',
  tagline: 'Fuvarszervezés és fuvarbörze · Európa',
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
