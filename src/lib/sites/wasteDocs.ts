/**
 * Документ на перевозку грунта — по стране объекта (26.10.2026).
 *
 * Сводка требований: docs/outreach/waste-integrations/README.md.
 *
 *   FI — siirtoasiakirja (jätelaki 121 §), печатаем сами;
 *   DK — følgeseddel на каждый рейс (BEK 1452/2015 §§ 9, 12), печатаем сами;
 *   DE — обычный грунт: Wiegeschein / Liefernachweis (GewAbfV § 8 Abs. 3),
 *        печатаем сами; опасный (17 05 03*) — только eANV;
 *   SE — transportdokument: обязателен для опасного (AF 2020:614 6 kap.
 *        19 §), для обычного — по желанию; опасный ещё и в Avfallsregistret;
 *   NO — обычный: документа закон не требует, печатаем накладную по
 *        желанию; опасный — только Avfallsdeklarering;
 *   PL, LT, LV — любой вывезенный грунт только в госсистеме (BDO, GPAIS,
 *        APUS); EE — опасный сейчас, с 01.01.2027 любой — PISTRIK;
 *   NL — begeleidingsbrief (Wm 10.39, 10.44), печатаем сами, с номером
 *        VIHB перевозчика (Wm 10.55) — 25.11.2026;
 *   BE — по регионам: Фландрия Grondbank, Валлония Walterre, Брюссель
 *        Bruxelles Environnement (Brudalex) — 25.11.2026;
 *   AT — опасный — Begleitschein только в EDM; обычный грунт — запись о
 *        рейсе с весом (AWG 2002); LU — запись о рейсе, документы уточнить в
 *        Administration de l'environnement (loi du 21.03.2012) — 26.11.2026,
 *        по первоисточнику НЕ подтверждено.
 *
 * Где нужна госсистема, RAHTIS пока туда не подаёт: страница показывает
 * это прямо и даёт данные рейса для ввода — не выдаёт свою бумагу за
 * законный документ.
 */

export type SiteCountry = 'FI' | 'SE' | 'NO' | 'DK' | 'EE' | 'LV' | 'LT' | 'PL' | 'DE' | 'RO' | 'BE' | 'NL' | 'AT' | 'LU' | 'CZ';
export const SITE_COUNTRIES: readonly SiteCountry[] = ['FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL', 'AT', 'LU', 'CZ'];

/**
 * Регион Бельгии по индексу объекта (25.11.2026). Регион в объекте не
 * хранится, а документ на грунт у каждого региона свой. Правило по
 * индексу: 1000–1299 Брюссель, 1300–1499 и 4000–7999 Валлония, остальное
 * Фландрия. У границ регионов бывают исключения — поэтому регион только
 * выбирает подсказку, а без индекса показываем все три системы.
 */
export type BeRegion = 'VL' | 'WAL' | 'BXL';

export function beRegionOf(address: string | null | undefined): BeRegion | null {
  if (!address) return null;
  /* Последнее совпадение: номер дома из 4 цифр стоит раньше индекса. */
  const all = address.match(/\b[1-9]\d{3}\b/g);
  if (!all) return null;
  const code = Number(all[all.length - 1]);
  if (code < 1300) return 'BXL';
  if (code < 1500 || (code >= 4000 && code < 8000)) return 'WAL';
  return 'VL';
}

export function isSiteCountry(value: unknown): value is SiteCountry {
  return typeof value === 'string' && (SITE_COUNTRIES as readonly string[]).includes(value);
}

type Labels = {
  holder: string;
  carrier: string;
  receiver: string;
  time: string;
  from: string;
  to: string;
  waste: string;
  quantity: string;
  holderOk: string;
  carrierOk: string;
  receiverOk: string;
  ticket: string;
  pending: string;
  /* Качество грунта (7.11.2026): строка на документе, если груз — грунт. */
  soil: string;
  contaminated: string;
  clean: string;
};

/* Английская строка под каждой подписью — как на финском документе. */
export const LABELS_EN: Labels = {
  holder: 'Waste holder',
  carrier: 'Carrier',
  receiver: 'Receiver',
  time: 'Date and time of transport',
  from: 'Place of departure',
  to: 'Place of destination',
  waste: 'Waste code and name',
  quantity: 'Quantity',
  holderOk: 'Holder confirmation',
  carrierOk: 'Carrier confirmation',
  receiverOk: 'Receiver confirmation',
  ticket: 'Weigh ticket',
  pending: 'Awaiting the foreman’s confirmation',
  soil: 'Soil quality',
  contaminated: 'Contaminated soil',
  clean: 'Clean soil',
};

const LABELS: Record<SiteCountry, Labels> = {
  FI: {
    holder: 'Jätteen haltija (tuottaja)', carrier: 'Kuljettaja', receiver: 'Vastaanottaja', time: 'Siirron ajankohta',
    from: 'Siirron alkamispaikka', to: 'Siirron päättymispaikka', waste: 'Jätteen nimike (jäteluettelo)', quantity: 'Määrä',
    holderOk: 'Haltijan vahvistus', carrierOk: 'Kuljettajan vahvistus', receiverOk: 'Vastaanottajan vahvistus',
    ticket: 'Punnituslippu', pending: 'Odottaa työnjohtajan vahvistusta',
    soil: 'Maa-aineksen laatu', contaminated: 'Pilaantunut (PIMA)', clean: 'Pilaantumaton',
  },
  SE: {
    holder: 'Avlämnare (avfallsinnehavare)', carrier: 'Transportör', receiver: 'Mottagare', time: 'Datum och tid för transporten',
    from: 'Varifrån', to: 'Vart (slutlig mottagare)', waste: 'Avfallstyp (avfallskod)', quantity: 'Vikt',
    holderOk: 'Avlämnarens bekräftelse', carrierOk: 'Transportörens bekräftelse', receiverOk: 'Mottagarens bekräftelse',
    ticket: 'Vågsedel', pending: 'Väntar på arbetsledarens bekräftelse',
    soil: 'Massornas kvalitet', contaminated: 'Förorenade massor', clean: 'Rena massor',
  },
  NO: {
    holder: 'Avfallsbesitter', carrier: 'Transportør', receiver: 'Mottaker', time: 'Dato og tid for transporten',
    from: 'Hentested', to: 'Leveringssted', waste: 'Avfallstype (EAL-kode)', quantity: 'Mengde',
    holderOk: 'Bekreftelse fra avfallsbesitter', carrierOk: 'Bekreftelse fra transportør', receiverOk: 'Bekreftelse fra mottaker',
    ticket: 'Veieseddel', pending: 'Venter på bekreftelse fra arbeidsleder',
    soil: 'Massenes kvalitet', contaminated: 'Forurensede masser', clean: 'Rene masser',
  },
  DK: {
    holder: 'Anmelder (bygherre)', carrier: 'Transportør (navn, adresse, CVR)', receiver: 'Modtageanlæg', time: 'Dato og tid for læsset',
    from: 'Jorden flyttes fra', to: 'Jorden flyttes til', waste: 'Jord/affald (affaldskode)', quantity: 'Mængde',
    holderOk: 'Anmelders bekræftelse', carrierOk: 'Transportørens bekræftelse', receiverOk: 'Modtagerens kvittering',
    ticket: 'Vejeseddel', pending: 'Afventer byggelederens bekræftelse',
    soil: 'Jordens kvalitet', contaminated: 'Forurenet jord', clean: 'Ren jord',
  },
  EE: {
    holder: 'Jäätmevaldaja (üleandja)', carrier: 'Vedaja', receiver: 'Vastuvõtja', time: 'Veo kuupäev ja kellaaeg',
    from: 'Laadimiskoht', to: 'Mahalaadimiskoht', waste: 'Jäätmekood ja nimetus', quantity: 'Kogus',
    holderOk: 'Üleandja kinnitus', carrierOk: 'Vedaja kinnitus', receiverOk: 'Vastuvõtja kinnitus',
    ticket: 'Kaalukviitung', pending: 'Ootab töödejuhataja kinnitust',
    soil: 'Pinnase seisund', contaminated: 'Saastunud pinnas', clean: 'Saastumata pinnas',
  },
  LV: {
    holder: 'Atkritumu radītājs (nodevējs)', carrier: 'Pārvadātājs', receiver: 'Saņēmējs', time: 'Pārvadājuma datums un laiks',
    from: 'Iekraušanas vieta', to: 'Izkraušanas vieta', waste: 'Atkritumu klase un nosaukums', quantity: 'Daudzums',
    holderOk: 'Nodevēja apstiprinājums', carrierOk: 'Pārvadātāja apstiprinājums', receiverOk: 'Saņēmēja apstiprinājums',
    ticket: 'Svēršanas kvīts', pending: 'Gaida darbu vadītāja apstiprinājumu',
    soil: 'Grunts stāvoklis', contaminated: 'Piesārņota grunts', clean: 'Nepiesārņota grunts',
  },
  LT: {
    holder: 'Atliekų turėtojas (siuntėjas)', carrier: 'Vežėjas', receiver: 'Gavėjas (atliekų tvarkytojas)', time: 'Vežimo data ir laikas',
    from: 'Pakrovimo vieta', to: 'Iškrovimo vieta', waste: 'Atliekų kodas ir pavadinimas', quantity: 'Kiekis',
    holderOk: 'Siuntėjo patvirtinimas', carrierOk: 'Vežėjo patvirtinimas', receiverOk: 'Gavėjo patvirtinimas',
    ticket: 'Svėrimo kvitas', pending: 'Laukia darbų vadovo patvirtinimo',
    soil: 'Grunto būklė', contaminated: 'Užterštas gruntas', clean: 'Neužterštas gruntas',
  },
  PL: {
    holder: 'Przekazujący odpady (wytwórca)', carrier: 'Transportujący', receiver: 'Przejmujący odpady', time: 'Data i godzina transportu',
    from: 'Miejsce wytworzenia (budowa)', to: 'Miejsce przekazania', waste: 'Kod i rodzaj odpadu', quantity: 'Masa',
    holderOk: 'Potwierdzenie przekazującego', carrierOk: 'Potwierdzenie transportującego', receiverOk: 'Potwierdzenie przejmującego',
    ticket: 'Kwit wagowy', pending: 'Czeka na potwierdzenie kierownika budowy',
    soil: 'Stan gleby i ziemi', contaminated: 'Zanieczyszczona gleba i ziemia', clean: 'Niezanieczyszczona gleba i ziemia',
  },
  RO: {
    holder: 'Deținătorul deșeurilor (producător)', carrier: 'Transportator', receiver: 'Destinatar', time: 'Data și ora transportului',
    from: 'Locul de încărcare (șantier)', to: 'Locul de descărcare', waste: 'Codul și denumirea deșeului', quantity: 'Cantitate',
    holderOk: 'Confirmarea deținătorului', carrierOk: 'Confirmarea transportatorului', receiverOk: 'Confirmarea destinatarului',
    ticket: 'Bon de cântar', pending: 'Așteaptă confirmarea șefului de șantier',
    soil: 'Starea pământului', contaminated: 'Pământ contaminat', clean: 'Pământ necontaminat',
  },
  /* NL — подписи begeleidingsbrief (Wm 10.38–10.39), 25.11.2026; носителем не вычитано. */
  NL: {
    holder: 'Ontdoener', carrier: 'Vervoerder', receiver: 'Ontvanger / verwerker', time: 'Datum en tijd van het transport',
    from: 'Laadplaats (herkomst)', to: 'Losplaats (bestemming)', waste: 'Euralcode en omschrijving', quantity: 'Hoeveelheid',
    holderOk: 'Bevestiging ontdoener', carrierOk: 'Bevestiging vervoerder', receiverOk: 'Bevestiging ontvanger',
    ticket: 'Weegbon', pending: 'Wacht op bevestiging uitvoerder',
    soil: 'Kwaliteit grond', contaminated: 'Verontreinigde grond', clean: 'Schone grond',
  },
  /* BE — Фландрия и регион не определён: по-нидерландски; Валлония и Брюссель — LABELS_BE_FR. */
  BE: {
    holder: 'Opdrachtgever / ontdoener', carrier: 'Vervoerder', receiver: 'Bestemming (ontvanger)', time: 'Datum en tijd van het transport',
    from: 'Herkomst (werf)', to: 'Bestemming', waste: 'Euralcode en omschrijving', quantity: 'Hoeveelheid',
    holderOk: 'Bevestiging opdrachtgever', carrierOk: 'Bevestiging vervoerder', receiverOk: 'Ontvangstverklaring',
    ticket: 'Weegbon', pending: 'Wacht op bevestiging werfleider',
    soil: 'Kwaliteit bodem', contaminated: 'Verontreinigde grond', clean: 'Niet-verontreinigde grond',
  },
  /* AT, LU — 26.11.2026; носителем не вычитано. */
  AT: {
    holder: 'Abfallbesitzer / Bauherr', carrier: 'Beförderer (Sammler)', receiver: 'Übernehmer', time: 'Datum und Uhrzeit der Fuhre',
    from: 'Anfallsort (Baustelle)', to: 'Übernahmeort', waste: 'Abfallart (Schlüsselnummer) und Bezeichnung', quantity: 'Menge',
    holderOk: 'Bestätigung Abfallbesitzer', carrierOk: 'Bestätigung Beförderer', receiverOk: 'Bestätigung Übernehmer',
    ticket: 'Wiegeschein', pending: 'Wartet auf Bestätigung des Bauleiters',
    soil: 'Bodenaushub', contaminated: 'Verunreinigter Bodenaushub', clean: 'Nicht verunreinigter Bodenaushub',
  },
  LU: {
    holder: 'Producteur / maître d’ouvrage', carrier: 'Transporteur', receiver: 'Destinataire', time: 'Date et heure du transport',
    from: 'Lieu de chargement (chantier)', to: 'Lieu de destination', waste: 'Code et dénomination du déchet', quantity: 'Quantité',
    holderOk: 'Confirmation du producteur', carrierOk: 'Confirmation du transporteur', receiverOk: 'Confirmation du destinataire',
    ticket: 'Ticket de pesée', pending: 'En attente de la confirmation du chef de chantier',
    soil: 'Terres d’excavation', contaminated: 'Terres polluées', clean: 'Terres non polluées',
  },
  /* CZ — 03.12.2026 (zákon 541/2020 Sb.); носителем не вычитано. */
  CZ: {
    holder: 'Původce / vlastník odpadu', carrier: 'Dopravce', receiver: 'Příjemce (zařízení)', time: 'Datum a čas přepravy',
    from: 'Místo nakládky (stavba)', to: 'Místo určení (zařízení)', waste: 'Katalogové číslo a název odpadu', quantity: 'Množství',
    holderOk: 'Potvrzení původce', carrierOk: 'Potvrzení dopravce', receiverOk: 'Potvrzení příjemce',
    ticket: 'Vážní lístek', pending: 'Čeká na potvrzení stavbyvedoucího',
    soil: 'Zemina', contaminated: 'Kontaminovaná zemina', clean: 'Nekontaminovaná zemina',
  },
  DE: {
    holder: 'Abfallerzeuger / Besitzer', carrier: 'Beförderer', receiver: 'Annahmestelle', time: 'Datum und Uhrzeit der Fuhre',
    from: 'Anfallstelle (Baustelle)', to: 'Verbleib (Annahmestelle)', waste: 'Abfallschlüssel und Bezeichnung', quantity: 'Menge',
    holderOk: 'Bestätigung Erzeuger', carrierOk: 'Bestätigung Beförderer', receiverOk: 'Bestätigung Annahmestelle',
    ticket: 'Wiegeschein', pending: 'Wartet auf Bestätigung des Bauleiters',
    soil: 'Bodenmaterial', contaminated: 'Belastetes Bodenmaterial', clean: 'Unbelastetes Bodenmaterial',
  },
};

/* Валлония и Брюссель — по-французски (25.11.2026; носителем не вычитано). */
const LABELS_BE_FR: Labels = {
  holder: 'Maître d’ouvrage / producteur', carrier: 'Transporteur', receiver: 'Destinataire', time: 'Date et heure du transport',
  from: 'Lieu de chargement (chantier)', to: 'Lieu de destination', waste: 'Code et dénomination du déchet', quantity: 'Quantité',
  holderOk: 'Confirmation du producteur', carrierOk: 'Confirmation du transporteur', receiverOk: 'Confirmation du destinataire',
  ticket: 'Ticket de pesée', pending: 'En attente de la confirmation du chef de chantier',
  soil: 'Qualité des terres', contaminated: 'Terres polluées', clean: 'Terres non polluées',
};

/** Госсистема, без которой рейс по закону не оформить. */
type StateSystem = {
  name: string;
  url: string;
  local: string;
  en: string;
  /** Ещё системы — когда регион не определён (BE без индекса), 25.11.2026. */
  more?: readonly { name: string; url: string }[];
};

/** Пустая строка документа — вписывается от руки (номер разрешения, afvalstroomnummer), 25.11.2026. */
export type BlankField = { local: string; en: string; hint?: { local: string; en: string } };

export type WasteDoc = {
  country: SiteCountry;
  /** PRINT — наш документ имеет силу; STATE — нужна госсистема, у нас только данные для ввода. */
  mode: 'PRINT' | 'STATE';
  title: string;
  titleEn: string;
  law: string;
  labels: Labels;
  /** Замечание под таблицей: на языке страны и по-английски. */
  note: { local: string; en: string } | null;
  state: StateSystem | null;
  /** Строки для номеров, которых у нас нет (25.11.2026). */
  blanks: readonly BlankField[];
  /** Язык подписей и названий груза: у BE 'nl' или 'fr' по региону, AT 'de', LU 'fr', CZ 'cs', иначе код страны строчными. */
  lang: string;
  /** Регион Бельгии, по которому выбран документ; null — не определён или не BE. */
  region: BeRegion | null;
};

const SYSTEMS = {
  PL: { name: 'BDO', url: 'https://bdo.mos.gov.pl' },
  LT: { name: 'GPAIS', url: 'https://www.gpais.eu' },
  LV: { name: 'APUS', url: 'https://apus.vvd.gov.lv' },
  EE: { name: 'PISTRIK (KOTKAS)', url: 'https://kotkas.envir.ee' },
  DE: { name: 'eANV (ZKS-Abfall)', url: 'https://www.gadsys.de' },
  NO: { name: 'Avfallsdeklarering', url: 'https://avfallsdeklarering.miljodirektoratet.no' },
  BE_VL: { name: 'Grondbank', url: 'https://www.grondbank.be' },
  BE_WAL: { name: 'Walterre', url: 'https://www.walterre.be' },
  BE_BXL: { name: 'Bruxelles Environnement', url: 'https://environnement.brussels' },
  AT: { name: 'EDM (Elektronisches Datenmanagement)', url: 'https://edm.gv.at' },
  CZ: { name: 'ISPOP / SEPNO', url: 'https://www.ispop.cz' },
} as const;

/** Уточнения к документу: груз и адрес объекта (25.11.2026). */
export type WasteDocOptions = {
  /** Груз — грунт: в NL afvalstroomnummer для грунта к месту применения не нужен. */
  soil?: boolean;
  /** Адрес объекта: по индексу выбирается регион Бельгии. */
  address?: string | null;
};

/** EE: с этого дня saatekiri в PISTRIK нужен на любой отход, не только опасный. */
const EE_ALL_WASTE_FROM = '2027-01-01';

/**
 * Какой документ на рейс. day — дата рейса (YYYY-MM-DD): в Эстонии
 * требование меняется 01.01.2027.
 */
/**
 * fiRequired — только для Финляндии: нужен ли siirtoasiakirja (finnishTransferRequired
 * в work.ts). Чистый грунт вне обязанности (SYKE 30.10.2026): вместо документа —
 * простая запись о рейсе. В остальных странах правило своё и от отметки не зависит.
 */
export function wasteDocFor(country: SiteCountry, hazardous: boolean, day: string, fiRequired = true, options: WasteDocOptions = {}): WasteDoc {
  const region = country === 'BE' ? beRegionOf(options.address) : null;
  const french = region === 'WAL' || region === 'BXL';
  const labels = french ? LABELS_BE_FR : LABELS[country];
  /* AT — немецкий, LU — французский (26.11.2026): своего языка интерфейса у них нет. */
  const lang = country === 'BE' ? (french ? 'fr' : 'nl') : country === 'AT' ? 'de' : country === 'LU' ? 'fr' : country === 'CZ' ? 'cs' : country.toLowerCase();
  const base = { country, labels, lang, region };
  const print = (title: string, titleEn: string, law: string, note: WasteDoc['note'] = null, blanks: readonly BlankField[] = []): WasteDoc => ({
    ...base, mode: 'PRINT', title, titleEn, law, note, state: null, blanks,
  });
  const state = (
    title: string, titleEn: string, law: string, sys: { name: string; url: string }, local: string, en: string, blanks: readonly BlankField[] = [],
  ): WasteDoc => ({
    ...base, mode: 'STATE', title, titleEn, law, note: null, state: { ...sys, local, en }, blanks,
  });

  switch (country) {
    case 'FI':
      return fiRequired
        ? print('Siirtoasiakirja', 'Waste transfer document', 'Jätelaki 646/2011, 121 §')
        : print('Kuormatosite', 'Load record', 'Jätelaki 646/2011, 121 §', {
            local: 'Pilaantumaton maa-aines ei kuulu siirtoasiakirjavelvoitteeseen, eikä sen tietoja ilmoiteta SIIRTO-rekisteriin. Tosite kirjaa kuorman, painon ja vastaanottajan.',
            en: 'Clean soil is outside the waste transfer document obligation and is not reported to the SIIRTO register. This record shows the load, weight and receiver.',
          });
    case 'DK':
      return print('Følgeseddel', 'Soil transport delivery note', 'Jordflytningsbekendtgørelsen (BEK nr. 1452 af 07/12/2015), §§ 9 og 12', {
        local: 'Følgesedlen er en kopi af anmeldelsen til kommunen. Transportøren påfører navn, adresse og CVR-nr. og medbringer den ved hvert læs. Anmeldelsen foretages i JordWeb eller kommunens system.',
        en: 'The delivery note is a copy of the notification to the municipality. The carrier adds its name, address and CVR number and carries it on every load.',
      });
    case 'SE':
      return print('Transportdokument för avfall', 'Waste transport document', 'Avfallsförordningen (2020:614) 6 kap. 19 §', hazardous
        ? {
            local: 'Farligt avfall: transporten ska också rapporteras till Naturvårdsverkets avfallsregister inom två arbetsdagar. RAHTIS rapporterar inte ännu – gör det i e-tjänsten.',
            en: 'Hazardous waste: the transport must also be reported to the Swedish EPA waste register within two working days. RAHTIS does not report it yet.',
          }
        : {
            local: 'Icke-farligt avfall: transportdokument krävs inte enligt lag, men dokumentet visar lass, vikt och mottagare.',
            en: 'Non-hazardous waste: not required by law; the document records load, weight and receiver.',
          });
    case 'NO':
      return hazardous
        ? state('Deklarasjon av farlig avfall', 'Hazardous waste declaration', 'Avfallsforskriften kap. 11, §§ 11-12 og 11-14', SYSTEMS.NO,
            'Farlig avfall kan ikke transporteres uten utfylt deklarasjon i Avfallsdeklarering. RAHTIS sender den ikke ennå – fyll ut deklarasjonen der med opplysningene nedenfor.',
            'Hazardous waste may not be transported without a completed declaration in Avfallsdeklarering. RAHTIS does not submit it yet – use the data below.')
        : print('Leveringsseddel for masser', 'Delivery note for excavated material', 'Avfallsforskriften / forurensningsloven § 32', {
            local: 'Rene masser: loven krever ingen egen transportdokumentasjon. Seddelen dokumenterer lass, vekt og mottak (nyttig for sluttrapport etter TEK17 § 9-9).',
            en: 'Clean material: no transport document is required by law. The note records load, weight and receiver.',
          });
    case 'DE':
      return hazardous
        ? state('Begleitschein (gefährliche Abfälle)', 'Consignment note (hazardous waste)', 'KrWG § 50, NachwV §§ 10, 17–19', SYSTEMS.DE,
            'Gefährlicher Abfall: Begleitschein nur elektronisch im eANV mit qualifizierter Signatur. RAHTIS übermittelt noch nicht – Daten unten ins eANV übernehmen.',
            'Hazardous waste: consignment note only electronically in eANV with qualified signatures. RAHTIS does not submit it yet – use the data below.')
        : print('Wiegeschein / Liefernachweis', 'Weigh ticket / delivery record', 'GewAbfV § 8 Abs. 3 (Liefer- oder Wiegescheine)', {
            local: 'Nicht gefährlicher Abfall: Nachweis der Verwertung für den Erzeuger. Wird Bodenmaterial als Ersatzbaustoff eingebaut, ist zusätzlich ein Lieferschein nach ErsatzbaustoffV § 25 (Anlage 7) mit Materialklasse nötig.',
            en: 'Non-hazardous waste: record for the producer. If soil is installed as a substitute building material, a delivery note under ErsatzbaustoffV § 25 with material class is also needed.',
          });
    /*
     * Румыния (21.11.2026): транспорт отходов по стране — HG 1061/2008
     * (формуляры погрузки-разгрузки), режим отходов — OUG 92/2021. Применим
     * ли формуляр к грунту и в какой редакции акт действует, по первоисточнику
     * не подтверждено — поэтому печатаем запись о рейсе, а не «законный
     * документ», и прямо говорим, что формуляр оформляется по местным правилам.
     */
    case 'RO':
      return print('Fișă de cursă (evidența transportului)', 'Load record', 'OUG 92/2021; HG 1061/2008', {
        local: 'Fișa înregistrează încărcătura, greutatea și destinatarul. Formularul de transport al deșeurilor (de exemplu formularul de încărcare-descărcare prevăzut de HG 1061/2008) se întocmește conform cerințelor în vigoare – verificați la agenția pentru protecția mediului (APM). Această fișă nu îl înlocuiește.',
        en: 'This record shows the load, weight and receiver. The waste transport form required in Romania (e.g. the loading-unloading form under HG 1061/2008) is completed under the rules in force – check with the environmental protection agency (APM). This record does not replace it.',
      });
    /*
     * Нидерланды (25.11.2026, docs/countries/nl.md § 7). Begeleidingsbrief
     * даёт ontdoener, перевозчик возит его с грузом и передаёт приёмщику
     * (Wm 10.39, 10.44). Чужие отходы за плату — только с записью в
     * VIHB-lijst NIWO (Wm 10.55); номер печатается из регистраций компании.
     * Afvalstroomnummer выдаёт приёмщик; для грунта к месту применения
     * (toepassing) он не нужен — iplo.nl «Transport van grond of baggerspecie».
     */
    case 'NL': {
      const vihb = 'Zonder vermelding op de VIHB-lijst mag u afvalstoffen van anderen niet tegen vergoeding vervoeren (Wm 10.55); het VIHB-certificaat «KOPIE» moet in het voertuig liggen.';
      const vihbEn = 'Without a VIHB listing you may not transport other parties’ waste for payment (Wm 10.55); the VIHB “KOPIE” certificate must be in the vehicle.';
      return print('Begeleidingsbrief (afvalstoffen)', 'Waste consignment note', 'Wet milieubeheer art. 10.39, 10.44; art. 10.55 (VIHB)', options.soil && !hazardous
        ? {
            local: `Grond naar een toepassingslocatie of tijdelijke opslag: transportbegeleidingsformulier verplicht, afvalstroomnummer niet nodig. ${vihb}`,
            en: `Soil to an application site or temporary storage: a transport document is required, a waste stream number is not. ${vihbEn}`,
          }
        : {
            local: `Het afvalstroomnummer wordt verstrekt door de ontvanger (verwerker). ${vihb}`,
            en: `The waste stream number is issued by the receiver (processor). ${vihbEn}`,
          }, [
        {
          local: 'Afvalstroomnummer',
          en: 'Waste stream number',
          hint: { local: 'niet nodig voor grond naar een toepassingslocatie', en: 'not needed for soil to an application site' },
        },
      ]);
    }
    /*
     * Бельгия (25.11.2026, docs/countries/be.md § 7): документ на грунт
     * региональный. Фландрия — vrachtbon на каждый рейс с номером
     * grondverzettoelating / grondtransportmelding (Grondbank, VLAREBO);
     * Валлония — Document de Transport Walterre от 20 м³ (AGW 5.07.2018);
     * Брюссель — Brudalex 3.0, документ на рейс не подтверждён. Наша бумага —
     * запись о рейсе с весом; номер разрешения вписывается от руки.
     */
    case 'BE': {
      if (region === 'VL') {
        return state('Vrachtbon grondverzet (rittenregistratie)', 'Soil transport note (trip record)', 'VLAREBO (grondverzetregeling); VLAREMA hfst. 6', SYSTEMS.BE_VL,
          'Elke rit vraagt een transportdocument met het nummer van de grondverzettoelating of grondtransportmelding van Grondbank; de vervoerder moet aangesloten zijn bij Grondbank. Andere afvalstoffen: identificatieformulier (VLAREMA). Deze afdruk vervangt die documenten niet.',
          'Each trip needs a transport document with the Grondbank soil transfer permit or notification number; the carrier must be affiliated with Grondbank. Other waste: identification form (VLAREMA). This printout does not replace those documents.',
          [{ local: 'Nr. grondverzettoelating / grondtransportmelding', en: 'Soil transfer permit / notification no.' }]);
      }
      if (region === 'WAL') {
        return state('Fiche de trajet (terres)', 'Soil trip record', 'AGW du 5 juillet 2018 relatif à la gestion et à la traçabilité des terres', SYSTEMS.BE_WAL,
          'Au-delà de 20 m³ (ou pour un terrain suspect), un Document de Transport Walterre est requis avant le transport, en au moins deux exemplaires à bord ; le transporteur est enregistré auprès de Walterre. Cette fiche ne le remplace pas.',
          'Above 20 m³ (or for a suspect site) a Walterre Transport Document is required before transport, with at least two copies on board; the carrier is registered with Walterre. This record does not replace it.',
          [{ local: 'N° Document de Transport (Walterre)', en: 'Walterre Transport Document no.' }]);
      }
      if (region === 'BXL') {
        return state('Fiche de trajet (terres)', 'Soil trip record', 'Brudalex 3.0 (Région de Bruxelles-Capitale)', SYSTEMS.BE_BXL,
          'Région de Bruxelles-Capitale : la traçabilité des terres et des déchets suit Brudalex 3.0 — vérifiez auprès de Bruxelles Environnement quel document accompagne chaque trajet. Cette fiche ne le remplace pas.',
          'Brussels-Capital Region: soil and waste traceability follows Brudalex 3.0 — check with Brussels Environment which document must accompany each trip. This record does not replace it.');
      }
      const doc = state('Vrachtbon / fiche de trajet', 'Soil trip record', 'Gewestelijke regels / règles régionales', SYSTEMS.BE_VL,
        'Het document voor grondverzet hangt af van het gewest: Vlaanderen — Grondbank, Wallonië — Walterre, Brussel — Bruxelles Environnement (Brudalex). Vul de postcode van de werf in om het juiste document te tonen.',
        'The soil transport document depends on the region: Flanders — Grondbank, Wallonia — Walterre, Brussels — Brussels Environment (Brudalex). Add the site postcode to show the right one.');
      return { ...doc, state: doc.state && { ...doc.state, more: [SYSTEMS.BE_WAL, SYSTEMS.BE_BXL] } };
    }
    /*
     * Австрия (26.11.2026, docs/market/at-lu-legislation-2026-11.md § 2.8;
     * по первоисточнику НЕ подтверждено): Begleitschein — только для опасных
     * отходов и только в EDM; сбор и перевозка чужих отходов — с разрешением
     * Abfallsammler (AWG 2002 § 24a). Наша бумага — запись о рейсе с весом.
     */
    case 'AT':
      return hazardous
        ? state('Begleitschein (gefährliche Abfälle)', 'Consignment note (hazardous waste)', 'AWG 2002 § 18; Abfallnachweisverordnung 2012', SYSTEMS.AT,
            'Gefährlicher Abfall: der Begleitschein wird elektronisch im EDM erstellt. RAHTIS übermittelt noch nicht – Daten unten im EDM übernehmen.',
            'Hazardous waste: the consignment note is made electronically in EDM. RAHTIS does not submit it yet – use the data below.')
        : print('Wiegeschein / Fuhrennachweis', 'Weigh ticket / load record', 'AWG 2002 (Aufzeichnungspflichten)', {
            local: 'Nicht gefährlicher Abfall: der Nachweis hält Fuhre, Gewicht und Übernehmer fest. Wer fremde Abfälle sammelt oder befördert, braucht eine Erlaubnis nach § 24a AWG 2002 und eine EDM-Registrierung. Für Aushubmaterial gelten zusätzlich die Vorgaben des Bundes-Abfallwirtschaftsplans – im Zweifel bei der Landesbehörde nachfragen.',
            en: 'Non-hazardous waste: the record shows the load, weight and receiver. Collecting or transporting other parties’ waste requires a permit under AWG 2002 § 24a and EDM registration. Excavated soil is also subject to the Federal Waste Management Plan – check with the provincial authority if in doubt.',
          });
    /*
     * Люксембург (26.11.2026, там же; НЕ подтверждено): режим отходов — loi
     * modifiée du 21 mars 2012; какой документ сопровождает рейс с землёй
     * выемки, не выяснено — печатаем запись о рейсе и отсылаем к ведомству.
     */
    case 'LU':
      return print('Fiche de trajet (terres et déchets)', 'Load record', 'Loi modifiée du 21 mars 2012 relative aux déchets', {
        local: 'La fiche enregistre le chargement, le poids et le destinataire. Vérifiez auprès de l’Administration de l’environnement l’autorisation requise pour collecter ou transporter les déchets d’autrui et le document qui accompagne les terres d’excavation. Cette fiche ne remplace pas un document réglementaire.',
        en: 'This record shows the load, weight and receiver. Check with the Environment Agency (Administration de l’environnement) which permit is needed to collect or transport other parties’ waste and which document must accompany excavated soil. This record does not replace a regulatory document.',
      });
    /*
     * Чехия (03.12.2026, docs/countries/cz.md раздел 7; zákon 541/2020 Sb.):
     * любой отход едет с бумажным dokladem (§ 46 odst. 2) — наш документ его
     * содержит; опасный — ещё ohlašovací list в ISPOP (SEPNO) до начала
     * перевозки (§ 78, 79). Грунт, использованный на той же стройке, — не
     * отход (§ 2 odst. 1 písm. e).
     */
    case 'CZ':
      return hazardous
        ? state('Ohlašovací list pro přepravu nebezpečných odpadů', 'Hazardous waste transport notification', 'Zákon č. 541/2020 Sb., § 78 a 79', SYSTEMS.CZ,
            'Nebezpečný odpad: odesílatel podává ohlašovací list v ISPOP (SEPNO) před zahájením přepravy a s nákladem jede doklad s jeho číslem. RAHTIS do ISPOP zatím nepodává – údaje níže zadejte v ISPOP.',
            'Hazardous waste: the sender files the notification in ISPOP (SEPNO) before transport starts, and a document with its number travels with the load. RAHTIS does not submit to ISPOP yet – enter the data below.')
        : print('Doklad o přepravě odpadu', 'Waste transport document', 'Zákon č. 541/2020 Sb., § 46 odst. 2', {
            local: 'Doklad jede s nákladem po celou dobu přepravy a uchovává se 5 let. Vozidlo musí nést tabulky s písmenem „A“ (vyhláška č. 273/2021 Sb., § 17). Dopravce odpadů musí zahájení činnosti předem ohlásit krajskému úřadu (§ 95). Nekontaminovaná zemina použitá na téže stavbě není odpad.',
            en: 'The document travels with the load for the whole trip and is kept for 5 years. The vehicle must carry “A” plates (Decree 273/2021, § 17). A waste carrier must notify the regional authority before starting (§ 95). Clean soil reused on the same site is not waste.',
          });
    case 'PL':
      return state('Karta przekazania odpadów (KPO)', 'Waste transfer card (KPO)', 'Ustawa o odpadach, art. 67 i 69', SYSTEMS.PL,
        'KPO tworzy się wyłącznie w BDO przed rozpoczęciem transportu; wydruk z RAHTIS nie zastępuje karty. RAHTIS nie łączy się jeszcze z BDO – wpisz dane poniżej w BDO.',
        'A KPO is created only in BDO before transport starts; this printout does not replace it. RAHTIS is not connected to BDO yet – enter the data below in BDO.');
    case 'LT':
      return state('Atliekų vežimo lydraštis', 'Waste transport note', 'Atliekų tvarkymo taisyklės; GPAIS', SYSTEMS.LT,
        'Lydraštis pildomas tik GPAIS (ne vėliau kaip prieš vežimą); šis spaudinys jo nepakeičia. RAHTIS dar nesujungta su GPAIS – įveskite toliau pateiktus duomenis.',
        'The transport note is made only in GPAIS before transport; this printout does not replace it. RAHTIS is not connected to GPAIS yet.');
    case 'LV':
      return state('Atkritumu pārvadājuma pavadzīme', 'Waste transport note', 'MK noteikumi Nr. 113 (18.02.2021)', SYSTEMS.LV,
        'Pavadzīmi atver APUS ne vēlāk kā pārvadājuma sākumā; šī izdruka to neaizstāj. RAHTIS vēl nav savienots ar APUS – ievadiet tālāk norādītos datus.',
        'The transport note is opened in APUS at the latest when transport starts; this printout does not replace it. RAHTIS is not connected to APUS yet.');
    case 'EE': {
      const all = day >= EE_ALL_WASTE_FROM;
      if (!hazardous && !all) {
        return print('Veoleht (koormaleht)', 'Load record', 'Jäätmeseadus', {
          local: 'Tavajäätmetele ei ole kuni 31.12.2026 jäätmeveo saatekirja nõutud. Alates 01.01.2027 tuleb iga veo kohta koostada digitaalne saatekiri PISTRIKus.',
          en: 'Until 31.12.2026 non-hazardous waste needs no transport note. From 1.1.2027 every waste transport needs a digital note in PISTRIK.',
        });
      }
      return state('Jäätmeveo saatekiri', 'Waste transport note', all ? 'Jäätmeseadus § 117¹' : 'Jäätmeseadus § 64; määrus nr 4 (15.01.2021)', SYSTEMS.EE,
        'Saatekiri koostatakse ainult PISTRIKus enne veo algust; see väljatrükk seda ei asenda. RAHTIS ei ole veel PISTRIKuga ühendatud – sisestage allolevad andmed.',
        'The transport note is made only in PISTRIK before transport starts; this printout does not replace it. RAHTIS is not connected to PISTRIK yet.');
    }
  }
}
