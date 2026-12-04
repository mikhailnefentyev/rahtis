/**
 * Тексты кабинета по стране сделки (23.11.2026). Финляндия — без записи:
 * её тексты в copy.ts и i18n/* показываются как были. У Эстонии, Латвии,
 * Швеции, Дании, Литвы и Германии — свои (ee.ts, lv.ts, se.ts, dk.ts, lt.ts,
 * de.ts; Литва и Германия — 23.11.2026) на всех десяти языках
 * кабинета: эстонская компания
 * может работать в кабинете по-русски или по-английски и должна читать про
 * своё право, а не про финское.
 *
 * Модуль без зависимостей от приложения: его читают copy.ts и тесты.
 */
import { locales, type Locale } from '../../i18n/config.ts';
import { EE_TEXTS } from './ee.ts';
import { LV_TEXTS } from './lv.ts';
import { SE_TEXTS } from './se.ts';
import { DK_TEXTS } from './dk.ts';
import { LT_TEXTS } from './lt.ts';
import { DE_TEXTS } from './de.ts';
import { PL_TEXTS } from './pl.ts';
import { RO_TEXTS } from './ro.ts';
import { BE_TEXTS } from './be.ts';
import { NL_TEXTS } from './nl.ts';
import { AT_TEXTS } from './at.ts';
import { LU_TEXTS } from './lu.ts';
import { SELLER_INVOICE_SYSTEMS, SELLER_INVOICE_TEXTS, type SellerInvoiceCountry } from './sellerInvoices.ts';
import type { InstallmentCommonCopy, InstallmentLawCopy } from './types.ts';

export type { InstallmentCommonCopy, InstallmentLawCopy } from './types.ts';

export type LawCountry = 'EE' | 'LV' | 'SE' | 'DK' | 'LT' | 'DE' | 'PL' | 'RO' | 'BE' | 'NL' | 'AT' | 'LU';

export const LAW_TEXTS: Record<LawCountry, Record<Locale, InstallmentLawCopy>> = {
  EE: EE_TEXTS,
  LV: LV_TEXTS,
  SE: SE_TEXTS,
  DK: DK_TEXTS,
  LT: LT_TEXTS,
  DE: DE_TEXTS,
  PL: PL_TEXTS,
  RO: RO_TEXTS,
  /* Бельгия и Нидерланды (25.11.2026): be.ts и nl.ts. */
  BE: BE_TEXTS,
  NL: NL_TEXTS,
  /* Австрия и Люксембург (26.11.2026): at.ts и lu.ts. */
  AT: AT_TEXTS,
  LU: LU_TEXTS,
};

/*
 * Общее для стран, кроме Финляндии. Досрочное погашение во всех четырёх
 * договорах — п. 4.6: остаток цены и проценты по день оплаты. У Швеции и
 * Дании подсказка у процентов своя (rateHint в текстах страны). О процентах: в Эстонии
 * освобождение подтверждено (KMS § 12 lg 8), в Латвии разъяснения VID нет,
 * поэтому подсказка ничего не обещает и отсылает к бухгалтеру.
 */
export const COMMON_TEXTS: Record<Locale, InstallmentCommonCopy> = {
  fi: {
    payoff: 'Koko jäännösvelka tänään: {sum} (sopimuksen kohta 4.6).',
    rateHint: '0 = ei korkoa. Korko laskutetaan omana rivinään, erillään kauppahinnasta; varmista sen arvonlisäverokäsittely kirjanpitäjältäsi.',
    paidOn: 'Kauppa on maksettu {date}.',
    allPaid: 'Kaikki erät on maksettu.',
  },
  en: {
    payoff: 'Amount to pay off in full today: {sum} (clause 4.6 of the contract).',
    rateHint: '0 = no interest. Interest is invoiced on a separate line, apart from the price; check its VAT treatment with your accountant.',
    paidOn: 'Paid off on {date}.',
    allPaid: 'All instalments are paid.',
  },
  sv: {
    payoff: 'Hela restskulden i dag: {sum} (avtalets punkt 4.6).',
    rateHint: '0 = ingen ränta. Räntan faktureras på en egen rad, skild från priset; kontrollera momsbehandlingen med din redovisare.',
    paidOn: 'Köpet är betalt {date}.',
    allPaid: 'Alla delbetalningar är betalda.',
  },
  et: {
    payoff: 'Kogu jääk täna: {sum} (lepingu punkt 4.6).',
    rateHint: '0 = intressi ei arvestata. Intress esitatakse arvel eraldi real, hinnast lahus; selle käibemaksukäsitlus kontrollige oma raamatupidajaga.',
    paidOn: 'Tehing on tasutud {date}.',
    allPaid: 'Kõik osamaksed on tasutud.',
  },
  lv: {
    payoff: 'Viss atlikums šodien: {sum} (līguma 4.6. punkts).',
    rateHint: '0 = procenti netiek aprēķināti. Procentus rēķinā norāda atsevišķā rindā, nošķirti no cenas; PVN piemērošanu pārbaudiet pie sava grāmatveža.',
    paidOn: 'Darījums apmaksāts {date}.',
    allPaid: 'Visi maksājumi ir samaksāti.',
  },
  lt: {
    payoff: 'Visas likutis šiandien: {sum} (sutarties 4.6 punktas).',
    rateHint: '0 = be palūkanų. Palūkanos sąskaitoje nurodomos atskira eilute, atskirai nuo kainos; PVM taikymą pasitikrinkite su savo buhalteriu.',
    paidOn: 'Sandoris apmokėtas {date}.',
    allPaid: 'Visos įmokos sumokėtos.',
  },
  pl: {
    payoff: 'Cała pozostała kwota na dziś: {sum} (pkt 4.6 umowy).',
    rateHint: '0 = bez odsetek. Odsetki są fakturowane w osobnej pozycji, oddzielnie od ceny; sposób ujęcia w VAT sprawdź u swojego księgowego.',
    paidOn: 'Transakcja spłacona {date}.',
    allPaid: 'Wszystkie raty zostały zapłacone.',
  },
  de: {
    payoff: 'Gesamte Restschuld heute: {sum} (Ziffer 4.6 des Vertrags).',
    rateHint: '0 = keine Zinsen. Zinsen werden in einer eigenen Zeile, getrennt vom Kaufpreis, berechnet; klären Sie die umsatzsteuerliche Behandlung mit Ihrem Buchhalter.',
    paidOn: 'Der Kauf ist seit {date} vollständig bezahlt.',
    allPaid: 'Alle Raten sind bezahlt.',
  },
  ru: {
    payoff: 'Полное погашение сегодня: {sum} (п. 4.6 договора).',
    rateHint: '0 — без процентов. Проценты выставляются отдельной строкой, отдельно от цены; как они облагаются НДС, уточните у своего бухгалтера.',
    paidOn: 'Сделка полностью оплачена {date}.',
    allPaid: 'Все платежи внесены.',
  },
  ro: {
    payoff: 'Întregul rest de plată astăzi: {sum} (punctul 4.6 din contract).',
    rateHint: '0 = fără dobândă. Dobânda se facturează pe un rând separat, distinct de preț; verificați tratamentul de TVA cu contabilul dumneavoastră.',
    paidOn: 'Vânzarea a fost achitată integral la {date}.',
    allPaid: 'Toate ratele sunt plătite.',
  },
  nl: {
    payoff: 'Volledig af te lossen bedrag vandaag: {sum} (artikel 4.6 van het contract).',
    rateHint: '0 = geen rente. De rente wordt op een aparte regel gefactureerd, los van de prijs; controleer de btw-behandeling bij je boekhouder.',
    paidOn: 'Volledig afbetaald op {date}.',
    allPaid: 'Alle termijnen zijn betaald.',
  },
  fr: {
    payoff: 'Montant du remboursement intégral aujourd’hui : {sum} (point 4.6 du contrat).',
    rateHint: '0 = sans intérêts. Les intérêts sont facturés sur une ligne distincte, séparément du prix ; vérifiez leur traitement TVA auprès de votre comptable.',
    paidOn: 'Entièrement payé le {date}.',
    allPaid: 'Toutes les échéances sont payées.',
  },
  cs: {
    payoff: 'Částka k úplnému doplacení ke dnešnímu dni: {sum} (čl. 4.6 smlouvy).',
    rateHint: '0 = bez úroku. Úrok se fakturuje na samostatném řádku, odděleně od kupní ceny; jeho režim z hlediska DPH si ověřte u svého účetního.',
    paidOn: 'Splaceno dne {date}.',
    allPaid: 'Všechny splátky jsou zaplaceny.',
  },
  es: {
    payoff: 'Importe de cancelación anticipada total a fecha de hoy: {sum} (cláusula 4.6 del contrato).',
    rateHint: '0 = sin intereses. Los intereses se facturan en una línea aparte, separada del precio; consulte su tratamiento del IVA con su asesor contable.',
    paidOn: 'Pagado el {date}.',
    allPaid: 'Todos los plazos están pagados.',
  },
  it: {
    payoff: 'Importo per l’estinzione anticipata totale a oggi: {sum} (punto 4.6 del contratto).',
    rateHint: '0 = senza interessi. Gli interessi sono fatturati su una riga separata, distinta dal prezzo; verifica il loro trattamento IVA con il tuo commercialista.',
    paidOn: 'Saldato il {date}.',
    allPaid: 'Tutte le rate sono pagate.',
  },
  pt: {
    payoff: 'Montante do pagamento antecipado total hoje: {sum} (cláusula 4.6 do contrato).',
    rateHint: '0 = sem juros. Os juros são faturados numa linha separada, à parte do preço; confirme o respetivo enquadramento em IVA com o seu contabilista.',
    paidOn: 'Pago em {date}.',
    allPaid: 'Todas as prestações estão pagas.',
  },
  el: {
    payoff: 'Ποσό για πλήρη εξόφληση σήμερα: {sum} (όρος 4.6 της σύμβασης).',
    rateHint: '0 = χωρίς τόκο. Ο τόκος τιμολογείται σε ξεχωριστή γραμμή, χωριστά από την τιμή· ελέγξτε τη φορολογική του μεταχείριση ως προς τον ΦΠΑ με τον λογιστή σας.',
    paidOn: 'Εξοφλήθηκε στις {date}.',
    allPaid: 'Όλες οι δόσεις έχουν πληρωθεί.',
  },
  bg: {
    payoff: 'Сума за пълно погасяване към днешна дата: {sum} (т. 4.6 от договора).',
    rateHint: '0 = без лихва. Лихвата се фактурира на отделен ред, отделно от цената; проверете данъчното ѝ третиране по ДДС със своя счетоводител.',
    paidOn: 'Изплатено изцяло на {date}.',
    allPaid: 'Всички вноски са платени.',
  },
  hr: {
    payoff: 'Iznos potreban za potpunu otplatu na današnji dan: {sum} (točka 4.6 ugovora).',
    rateHint: '0 = bez kamata. Kamata se fakturira u zasebnoj stavci, odvojeno od cijene; PDV tretman kamate provjerite sa svojim računovođom.',
    paidOn: 'U cijelosti otplaćeno {date}.',
    allPaid: 'Svi obroci su plaćeni.',
  },
  sl: {
    payoff: 'Znesek za poplačilo celotnega dolga na današnji dan: {sum} (točka 4.6 pogodbe).',
    rateHint: '0 = brez obresti. Obresti se zaračunajo v posebni postavki, ločeno od cene; njihovo obravnavo glede DDV preverite pri svojem računovodji.',
    paidOn: 'V celoti odplačano {date}.',
    allPaid: 'Vsi obroki so plačani.',
  },
  sk: {
    payoff: 'Suma na úplné splatenie k dnešnému dňu: {sum} (čl. 4.6 zmluvy).',
    rateHint: '0 = bez úroku. Úrok sa fakturuje v samostatnom riadku, oddelene od kúpnej ceny; jeho režim DPH si overte u svojho účtovníka.',
    paidOn: 'Splatené dňa {date}.',
    allPaid: 'Všetky splátky sú zaplatené.',
  },
  hu: {
    payoff: 'Teljes előtörlesztés esetén a mai napon fizetendő összeg: {sum} (a szerződés 4.6. pontja).',
    rateHint: '0 = kamatmentes. A kamatot külön tételként, a vételártól elkülönítve számlázzák; áfakezelését egyeztesse könyvelőjével.',
    paidOn: 'Teljesen kifizetve: {date}.',
    allPaid: 'Minden részlet ki van fizetve.',
  },
};

/*
 * Оговорка для сторон не из Финляндии — на форме объявления и на странице
 * сделки. Договоры Эстонии, Латвии, Швеции и Дании собраны по исследованию права страны,
 * которое местный юрист не проверял: платформа об этом говорит прямо.
 * Название страны подставляется в именительном падеже (в скобках).
 */
export const LEGAL_NOTICE: Record<Locale, string> = {
  fi: 'Sopimustekstin on laatinut alusta myyjän maan lain pohjalta ({country}). RAHTIS ei ole kaupan osapuoli eikä anna oikeudellista neuvontaa – tarkastuttakaa sopimus omalla juristillanne ennen allekirjoittamista.',
  en: 'The contract text is prepared by the platform on the basis of the law of the seller’s country ({country}). RAHTIS is not a party to the sale and gives no legal advice – have the contract checked by your own lawyer before signing.',
  sv: 'Avtalstexten har tagits fram av plattformen utifrån lagen i säljarens land ({country}). RAHTIS är inte part i köpet och ger ingen juridisk rådgivning – låt er egen jurist granska avtalet innan ni undertecknar.',
  et: 'Lepingu teksti on koostanud platvorm müüja riigi õiguse alusel ({country}). RAHTIS ei ole tehingu pool ega anna õigusnõu – laske leping enne allkirjastamist oma juristil üle vaadata.',
  lv: 'Līguma tekstu platforma ir sagatavojusi, pamatojoties uz pārdevēja valsts tiesībām ({country}). RAHTIS nav darījuma puse un nesniedz juridiskas konsultācijas – pirms parakstīšanas lūdziet līgumu pārbaudīt savam juristam.',
  lt: 'Sutarties tekstą platforma parengė pagal pardavėjo šalies teisę ({country}). RAHTIS nėra sandorio šalis ir neteikia teisinių konsultacijų – prieš pasirašydami duokite sutartį patikrinti savo teisininkui.',
  pl: 'Tekst umowy został przygotowany przez platformę na podstawie prawa kraju sprzedawcy ({country}). RAHTIS nie jest stroną sprzedaży i nie udziela porad prawnych – przed podpisaniem dajcie umowę do sprawdzenia własnemu prawnikowi.',
  de: 'Der Vertragstext wurde von der Plattform auf Grundlage des Rechts des Landes des Verkäufers ({country}) erstellt. RAHTIS ist nicht Partei des Kaufs und leistet keine Rechtsberatung – lassen Sie den Vertrag vor der Unterzeichnung von Ihrem eigenen Anwalt prüfen.',
  ru: 'Текст договора подготовлен платформой по праву страны продавца ({country}). RAHTIS не является стороной сделки и не даёт юридических консультаций — до подписания покажите договор своему юристу.',
  ro: 'Textul contractului este întocmit de platformă pe baza legii țării vânzătorului ({country}). RAHTIS nu este parte la vânzare și nu oferă consultanță juridică – înainte de semnare, dați contractul spre verificare propriului avocat.',
  nl: 'De contracttekst is door het platform opgesteld op basis van het recht van het land van de verkoper ({country}). RAHTIS is geen partij bij de verkoop en geeft geen juridisch advies – laat het contract vóór ondertekening door je eigen jurist controleren.',
  fr: 'Le texte du contrat est préparé par la plateforme sur la base du droit du pays du vendeur ({country}). RAHTIS n’est pas partie à la vente et ne donne pas de conseil juridique – faites vérifier le contrat par votre propre avocat avant de le signer.',
  cs: 'Text smlouvy připravila platforma na základě práva země prodávajícího ({country}). RAHTIS není stranou prodeje a neposkytuje právní poradenství – před podpisem si nechte smlouvu zkontrolovat vlastním advokátem.',
  es: 'El texto del contrato lo prepara la plataforma con arreglo a la ley del país del vendedor ({country}). RAHTIS no es parte en la venta y no presta asesoramiento jurídico: haga revisar el contrato por su propio abogado antes de firmarlo.',
  it: 'Il testo del contratto è predisposto dalla piattaforma sulla base della legge del paese del venditore ({country}). RAHTIS non è parte della vendita e non fornisce consulenza legale: fai verificare il contratto dal tuo avvocato prima della firma.',
  pt: 'O texto do contrato é preparado pela plataforma com base na lei do país do vendedor ({country}). A RAHTIS não é parte na venda e não presta aconselhamento jurídico – peça ao seu próprio advogado que verifique o contrato antes de o assinar.',
  el: 'Το κείμενο της σύμβασης συντάσσεται από την πλατφόρμα με βάση το δίκαιο της χώρας του πωλητή ({country}). Το RAHTIS δεν είναι συμβαλλόμενο μέρος στην πώληση και δεν παρέχει νομικές συμβουλές – ζητήστε από τον δικό σας δικηγόρο να ελέγξει τη σύμβαση πριν την υπογράψετε.',
  bg: 'Текстът на договора е изготвен от платформата въз основа на правото на държавата на продавача ({country}). RAHTIS не е страна по продажбата и не дава правни съвети – преди подписване възложете проверката на договора на свой адвокат.',
  hr: 'Tekst ugovora sastavlja platforma na temelju prava države prodavatelja ({country}). RAHTIS nije strana u prodaji i ne pruža pravne savjete – prije potpisivanja neka ugovor pregleda Vaš odvjetnik.',
  sl: 'Besedilo pogodbe pripravi platforma na podlagi prava države prodajalca ({country}). RAHTIS ni stranka prodaje in ne daje pravnih nasvetov – pred podpisom naj pogodbo pregleda vaš odvetnik.',
  sk: 'Text zmluvy pripravila platforma na základe práva krajiny predávajúceho ({country}). RAHTIS nie je stranou predaja a neposkytuje právne poradenstvo – pred podpisom si dajte zmluvu skontrolovať vlastným advokátom.',
  hu: 'A szerződés szövegét a platform az eladó országának ({country}) joga alapján készíti el. A RAHTIS nem fél az adásvételben, és nem nyújt jogi tanácsadást – aláírás előtt ellenőriztesse a szerződést saját ügyvédjével.',
};

/** Страна со своими текстами кабинета; null — Финляндия и страны без текстов (им показывается основной текст). */
export function lawCountry(country: string | null | undefined): LawCountry | null {
  const code = (country ?? '').toUpperCase();
  return Object.prototype.hasOwnProperty.call(LAW_TEXTS, code) ? (code as LawCountry) : null;
}

/** Есть ли у страны тексты кабинета: у Финляндии — основные, у остальных — запись здесь на всех языках. */
export function countryTextsExist(country: string | null | undefined): boolean {
  const code = (country ?? '').toUpperCase();
  if (code === 'FI') return true;
  const law = lawCountry(code);
  return (
    law !== null &&
    locales.every((l) => Boolean(LAW_TEXTS[law]?.[l]) && Boolean(COMMON_TEXTS[l]) && Boolean(LEGAL_NOTICE[l])) &&
    /* Польша и Румыния: ещё слова «уведомление вместо счёта» на всех языках (23.11.2026). */
    (!sellerInvoiceCountry(law) || locales.every((l) => Boolean(SELLER_INVOICE_TEXTS[l]?.dealInvoice)))
  );
}

/** Страна, где счета выставляет только продавец в государственной системе (KSeF, RO e-Factura); null — остальные. */
export function sellerInvoiceCountry(country: string | null | undefined): SellerInvoiceCountry | null {
  const code = (country ?? '').toUpperCase();
  return Object.prototype.hasOwnProperty.call(SELLER_INVOICE_SYSTEMS, code) ? (code as SellerInvoiceCountry) : null;
}

/** Добавка к текстам раздела: то, чего в основном наборе нет. */
export type InstallmentCountryExtras = {
  code: LawCountry;
  /** Пороги рядом с расчётом — вместо финского текста калькулятора. */
  thresholdsText: string;
  /** Подсказка у ставки процентов — вместо финской. */
  rateHint: string;
  /** Оговорка о счёте (электронный счёт страны). */
  invoiceNote: string;
  /** Оговорка «договор подготовлен платформой»; {country} — название страны. */
  legalNotice: string;
  /**
   * Польша и Румыния (23.11.2026): счета выставляет только продавец в
   * государственной системе — короткая оговорка о документах (форма
   * объявления, предложение, страница сделки), подпись суммы «к оплате до
   * передачи» вместо «первый счёт» и кнопки справки о передаче.
   */
  sellerInvoices?: { system: string; listingNote: string; firstPaymentLabel: string; handoverDoc: string };
  /**
   * Короткая оговорка страны о документах и рисках без «счетов только у
   * продавца» (25.11.2026): Бельгия — Peppol, оговорка до передачи, реестр
   * залогов; Нидерланды — реестр RDW показывает только покупателя (BW 3:86).
   * Показывается там же, где оговорка Польши и Румынии.
   */
  listingNote?: string;
};

/* Поля основного набора (copy.ts), которые заменяет страна. Тип — по форме, без импорта copy.ts. */
type BaseCopy = {
  intro: string;
  introSeller: string;
  notAllowed: string;
  listing: { vatFixed: string };
  deal: { contract: string; nextSteps: string; invoice: string; invoiceMissing: string };
  invoiceReasons: Record<string, string>;
  notify: {
    thresholdTitle: string;
    thresholdBody: string;
    paidOffBody: string;
    agreedBody: string;
    overdueBody: string;
    noIbanTitle: string;
    noIbanBody: string;
    terminatedBody: string;
  };
  termination: {
    hint: string;
    reasons: Record<string, string>;
    settlement: string;
    confirm: string;
    stopped: string;
    paidFirst: string;
    invoicedUnpaid: string;
    notInvoiced: string;
  };
  stage3: {
    checklist: string[];
    remedy: string;
    payoff: string;
    paidOff: string;
    firstPaid: string;
    firstUnpaid: string;
    markFirstPaid: string;
    cancelCredit: string;
    creditNote: string;
    creditMissing: string;
    makeCredit: string;
    colInvoice: string;
  };
};

const asLocale = (locale: string): Locale => ((locales as readonly string[]).includes(locale) ? (locale as Locale) : 'en');

/**
 * Основной набор текстов с заменами страны. Финляндия и неизвестная страна —
 * тот же объект, без копии: финская компания видит ровно то, что видела.
 */
export function withCountryTexts<T extends BaseCopy>(base: T, locale: string, country: string | null | undefined): T & { country?: InstallmentCountryExtras } {
  const code = lawCountry(country);
  if (!code) return base;
  const l = asLocale(locale);
  const law = LAW_TEXTS[code][l];
  const common = COMMON_TEXTS[l];
  /*
   * Чек-лист передачи: договор, первый счёт и акт — общие; реестр и страховка
   * — по стране. У страны могут быть свои пункты перед реестром (Дания —
   * Bilbogen, Литва — реестр договоров, Германия — проверка § 513 BGB): форма
   * передачи требует отметить все пункты, сколько бы их ни было. У Литвы
   * первый документ — предварительный счёт, и пункт об оплате свой
   * (checkFirstPaid, 23.11.2026).
   */
  const checklist = base.stage3.checklist.flatMap((item, i) =>
    i === 1 && law.checkFirstPaid
      ? [law.checkFirstPaid]
      : i === 2
        ? [...(law.checkBefore ?? []), law.checkRegister]
        : i === 3
          ? [law.checkInsurance]
          : [item],
  );
  /*
   * Польша и Румыния (23.11.2026): счета выставляет только продавец в KSeF /
   * RO e-Factura. Всё, что основной набор говорит о «первом счёте», «счетах
   * взносов» и «кредит-ноте» платформы, заменяется словами об уведомлениях о
   * платеже (sellerInvoices.ts), {system} — название системы страны.
   */
  const sic = sellerInvoiceCountry(code);
  const si = sic ? SELLER_INVOICE_TEXTS[l] : null;
  const sys = (text: string) => (sic ? text.replaceAll('{system}', SELLER_INVOICE_SYSTEMS[sic]) : text);
  return {
    ...base,
    ...(si
      ? {
          listing: { ...base.listing, vatFixed: sys(si.vatFixed) },
          invoiceReasons: { ...base.invoiceReasons, UNSENT: si.unsent },
        }
      : {}),
    intro: law.intro,
    introSeller: law.introSeller,
    notAllowed: law.notAllowed,
    deal: {
      ...base.deal,
      contract: law.contract,
      nextSteps: law.nextSteps,
      ...(si ? { invoice: si.dealInvoice, invoiceMissing: si.invoiceMissing } : {}),
    },
    notify: {
      ...base.notify,
      thresholdTitle: law.thresholdTitle,
      thresholdBody: law.threshold,
      paidOffBody: `${common.allPaid} ${law.afterPaid}`,
      ...(si
        ? {
            agreedBody: sys(si.agreedBody),
            overdueBody: si.overdueBody,
            noIbanTitle: si.noIbanTitle,
            noIbanBody: si.noIbanBody,
            terminatedBody: si.terminatedBody,
          }
        : {}),
    },
    termination: {
      ...base.termination,
      hint: law.terminationHint,
      reasons: { ...base.termination.reasons, REPOSSESSED: law.reasonRepossessed },
      settlement: law.settlement,
      ...(si
        ? {
            confirm: si.terminationConfirm,
            stopped: si.stopped,
            paidFirst: si.paidFirst,
            invoicedUnpaid: si.invoicedUnpaid,
            notInvoiced: si.notInvoiced,
          }
        : {}),
    },
    stage3: {
      ...base.stage3,
      ...(si
        ? {
            firstPaid: si.firstPaid,
            firstUnpaid: sys(si.firstUnpaid),
            markFirstPaid: si.markFirstPaid,
            cancelCredit: si.cancelCredit,
            creditNote: si.creditNote,
            creditMissing: si.creditMissing,
            makeCredit: si.makeCredit,
            colInvoice: si.colInvoice,
          }
        : {}),
      checklist,
      remedy: law.threshold,
      payoff: common.payoff,
      paidOff: `${common.paidOn} ${law.afterPaid}`,
    },
    country: {
      code,
      thresholdsText: law.thresholdsText,
      rateHint: law.rateHint ?? common.rateHint,
      invoiceNote: law.invoiceNote,
      /* Германия (23.11.2026): к общей оговорке — что шаблон является AGB (§ 307 BGB). */
      legalNotice: law.legalNoticeExtra ? `${LEGAL_NOTICE[l]} ${law.legalNoticeExtra}` : LEGAL_NOTICE[l],
      ...(!si && law.listingNote ? { listingNote: law.listingNote } : {}),
      ...(si && sic
        ? {
            sellerInvoices: {
              system: SELLER_INVOICE_SYSTEMS[sic],
              listingNote: law.listingNote ?? '',
              firstPaymentLabel: si.firstPaymentLabel,
              handoverDoc: si.handoverDoc,
            },
          }
        : {}),
    },
  };
}

/**
 * Код события для уведомления, текст которого зависит от страны (порог,
 * полная оплата). У Финляндии — прежний код: страница уведомлений собирает
 * по нему финский текст из словаря. У другой страны — свой код, которого в
 * словаре нет: показывается текст, записанный вместе с уведомлением (он уже
 * про право страны и на языке компании).
 */
export function countryEventCode(event: string, country: string | null | undefined): string {
  const code = lawCountry(country);
  return code ? `installment.${event}.${code.toLowerCase()}` : `installment.${event}`;
}

/**
 * Язык текста, записываемого с уведомлением. У Финляндии — как было
 * (финский или английский: остальное кабинет соберёт по коду). У другой
 * страны записанный текст и есть то, что увидит читатель, — поэтому язык
 * компании, если кабинет на нём есть.
 */
export function countryNoticeLocale(language: string | null | undefined, country: string | null | undefined): Locale {
  if (!lawCountry(country)) return !language || language === 'fi' ? 'fi' : 'en';
  return asLocale((language ?? '').toLowerCase());
}
