import type { Locale } from '@/lib/i18n/config';

/**
 * Тексты раздела рассрочки, появившиеся с правилом «сделка внутри одной
 * страны» (23.11.2026): подпись страны в каталоге, пометка у объявления
 * другой страны, отказ базы и ссылка на открытую страницу объявлений.
 * Отдельным модулем, а не в copy.ts: тексты там сверены носителями языка
 * по файлам, и эти строки сверяются отдельно. Название страны
 * подставляется в именительном падеже (Intl.DisplayNames) — поэтому оно
 * стоит в скобках, а не внутри фразы.
 */
export type InstallmentCountryCopy = {
  /** Подпись страны продавца в карточке каталога. */
  country: string;
  /** Вместо кнопки «сделать предложение» у объявления другой страны. */
  otherCountry: string;
  /** Отказ базы (код RC001): покупатель и продавец из разных стран. */
  differentCountry: string;
  /** Ссылка из раздела на открытую страницу объявлений. */
  publicLink: string;
};

const COPY: Record<Locale, InstallmentCountryCopy> = {
  fi: {
    country: 'Maa',
    otherCountry: 'Myydään vain saman maan yrityksille ({country})',
    differentCountry: 'Osamaksukaupan voi tehdä vain saman maan yritysten kesken. Myyjä on eri maasta kuin yrityksesi.',
    publicLink: 'Julkinen ilmoitussivu',
  },
  en: {
    country: 'Country',
    otherCountry: 'Sold within the same country only ({country})',
    differentCountry: 'An instalment sale can only be made between companies of the same country. The seller is from a different country than your company.',
    publicLink: 'Public listings page',
  },
  sv: {
    country: 'Land',
    otherCountry: 'Säljs endast till företag i samma land ({country})',
    differentCountry: 'Ett avbetalningsköp kan bara göras mellan företag i samma land. Säljaren finns i ett annat land än ditt företag.',
    publicLink: 'Offentlig annonssida',
  },
  et: {
    country: 'Riik',
    otherCountry: 'Müük ainult sama riigi ettevõtetele ({country})',
    differentCountry: 'Järelmaksumüügi saab sõlmida ainult sama riigi ettevõtete vahel. Müüja on teisest riigist kui teie ettevõte.',
    publicLink: 'Avalik kuulutuste leht',
  },
  lv: {
    country: 'Valsts',
    otherCountry: 'Pārdod tikai tās pašas valsts uzņēmumiem ({country})',
    differentCountry: 'Nomaksas pirkumu var noslēgt tikai vienas valsts uzņēmumu starpā. Pārdevējs ir no citas valsts nekā jūsu uzņēmums.',
    publicLink: 'Publiskā sludinājumu lapa',
  },
  lt: {
    country: 'Šalis',
    otherCountry: 'Parduodama tik tos pačios šalies įmonėms ({country})',
    differentCountry: 'Pardavimo išsimokėtinai sandorį galima sudaryti tik tarp tos pačios šalies įmonių. Pardavėjas yra iš kitos šalies nei jūsų įmonė.',
    publicLink: 'Viešas skelbimų puslapis',
  },
  pl: {
    country: 'Kraj',
    otherCountry: 'Sprzedaż tylko firmom z tego samego kraju ({country})',
    differentCountry: 'Sprzedaż na raty można zawrzeć tylko między firmami z tego samego kraju. Sprzedawca jest z innego kraju niż Twoja firma.',
    publicLink: 'Publiczna strona ogłoszeń',
  },
  de: {
    country: 'Land',
    otherCountry: 'Verkauf nur an Unternehmen im selben Land ({country})',
    differentCountry: 'Ein Ratenkauf ist nur zwischen Unternehmen desselben Landes möglich. Der Verkäufer hat seinen Sitz in einem anderen Land als Ihr Unternehmen.',
    publicLink: 'Öffentliche Angebotsseite',
  },
  ru: {
    country: 'Страна',
    otherCountry: 'Продаётся только компаниям своей страны ({country})',
    differentCountry: 'Сделку в рассрочку можно заключить только между компаниями одной страны. Продавец — из другой страны, чем ваша компания.',
    publicLink: 'Открытая страница объявлений',
  },
  ro: {
    country: 'Țara',
    otherCountry: 'Se vinde doar firmelor din aceeași țară ({country})',
    differentCountry: 'Vânzarea cu plata în rate se poate încheia doar între firme din aceeași țară. Vânzătorul este din altă țară decât firma dumneavoastră.',
    publicLink: 'Pagina publică de anunțuri',
  },
  cs: {
    country: 'Země',
    otherCountry: 'Prodej pouze firmám ze stejné země ({country})',
    differentCountry: 'Prodej na splátky lze uzavřít pouze mezi firmami ze stejné země. Prodávající je z jiné země než vaše firma.',
    publicLink: 'Veřejná stránka inzerátů',
  },
  es: {
    country: 'País',
    otherCountry: 'Solo se vende dentro del mismo país ({country})',
    differentCountry: 'Una venta a plazos solo puede realizarse entre empresas del mismo país. El vendedor es de un país distinto al de su empresa.',
    publicLink: 'Página pública de anuncios',
  },
  it: {
    country: 'Paese',
    otherCountry: 'Vendita solo all’interno dello stesso paese ({country})',
    differentCountry: 'Una vendita a rate può avvenire solo tra aziende dello stesso paese. Il venditore è di un paese diverso da quello della tua azienda.',
    publicLink: 'Pagina pubblica degli annunci',
  },
  pt: {
    country: 'País',
    otherCountry: 'Venda apenas no mesmo país ({country})',
    differentCountry: 'A venda a prestações só é possível entre empresas do mesmo país. O vendedor é de um país diferente do da sua empresa.',
    publicLink: 'Página pública de anúncios',
  },
  el: {
    country: 'Χώρα',
    otherCountry: 'Πώληση μόνο εντός της ίδιας χώρας ({country})',
    differentCountry: 'Η πώληση με δόσεις μπορεί να γίνει μόνο μεταξύ εταιρειών της ίδιας χώρας. Ο πωλητής είναι εγκατεστημένος σε άλλη χώρα από την εταιρεία σας.',
    publicLink: 'Δημόσια σελίδα αγγελιών',
  },
  bg: {
    country: 'Държава',
    otherCountry: 'Продава се само в рамките на същата държава ({country})',
    differentCountry: 'Продажба на изплащане може да се сключи само между фирми от една и съща държава. Продавачът е от друга държава, а не от държавата на Вашата фирма.',
    publicLink: 'Публична страница с обяви',
  },
  hr: {
    country: 'Država',
    otherCountry: 'Prodaja samo unutar iste države ({country})',
    differentCountry: 'Prodaja na obroke moguća je samo između tvrtki iz iste države. Prodavatelj nije iz iste države kao Vaša tvrtka.',
    publicLink: 'Javna stranica oglasa',
  },
  sl: {
    country: 'Država',
    otherCountry: 'Prodaja samo znotraj iste države ({country})',
    differentCountry: 'Prodajo na obroke je mogoče skleniti le med podjetji iz iste države. Prodajalec je iz druge države kot vaše podjetje.',
    publicLink: 'Javna stran oglasov',
  },
  sk: {
    country: 'Krajina',
    otherCountry: 'Predaj iba firmám z rovnakej krajiny ({country})',
    differentCountry: 'Predaj na splátky možno uzavrieť iba medzi firmami z rovnakej krajiny. Predávajúci je z inej krajiny ako vaša firma.',
    publicLink: 'Verejná stránka inzerátov',
  },
  hu: {
    country: 'Ország',
    otherCountry: 'Csak azonos országon belül értékesíthető ({country})',
    differentCountry: 'Részletvétel csak azonos országbeli cégek között köthető. Az eladó más országból való, mint az Ön cége.',
    publicLink: 'Nyilvános hirdetési oldal',
  },
  nl: {
    country: 'Land',
    otherCountry: 'Alleen verkocht aan bedrijven uit hetzelfde land ({country})',
    differentCountry: 'Een verkoop op afbetaling kan alleen tussen bedrijven uit hetzelfde land worden gesloten. De verkoper komt uit een ander land dan jouw bedrijf.',
    publicLink: 'Openbare advertentiepagina',
  },
  fr: {
    country: 'Pays',
    otherCountry: 'Vendu uniquement aux entreprises du même pays ({country})',
    differentCountry: 'Une vente à tempérament ne peut être conclue qu’entre entreprises du même pays. Le vendeur est établi dans un autre pays que votre entreprise.',
    publicLink: 'Page publique des annonces',
  },
};

export function installmentCountryCopy(locale: Locale | string): InstallmentCountryCopy {
  return COPY[locale as Locale] ?? COPY.en;
}

/** Название страны на языке читающего, в именительном падеже; неизвестный код — как есть. */
export function countryName(locale: string, country: string | null | undefined): string {
  const code = (country ?? '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return '';
  try {
    return new Intl.DisplayNames([locale === 'en' ? 'en-GB' : locale], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}
