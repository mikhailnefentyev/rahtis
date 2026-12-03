/**
 * Проверки контрагента для компаний BE и NL вместо финского пакета
 * tilaajavastuu (25.11.2026). Только справка и ссылки — RAHTIS ничего не
 * проверяет сам. Без импортов: проверяется node --test.
 *
 * Источники — docs/countries/be.md § 6 и nl.md § 6:
 *   BE — KBO/BCE, VIES, лицензия на перевозку (заказчик обязан проверить,
 *        SIRS Guidelines Transport 2024), для земляных работ и сноса —
 *        обязанность удержания art. 30bis loi ONSS + art. 402 WIB/CIR
 *        (checkobligationderetenue.be), декларация командирования IMI
 *        иностранного перевозчика (Code pénal social art. 184/1/2);
 *   NL — KVK, VIES, лицензия NIWO / Eurovergunning, цепная ответственность
 *        за зарплату водителя BW 7:616a–f (с 1.1.2017), для земляных работ
 *        (aanneming van werk) — Invorderingswet art. 35: G-rekening и
 *        verklaring betalingsgedrag.
 *
 * Австрия и Люксембург (26.11.2026, docs/market/at-lu-legislation-2026-11.md
 * § 2.9; кроме VIES по первоисточникам НЕ подтверждено):
 *   AT — UID в VIES, Firmenbuch / GISA, Konzession (GütbefG) или
 *        Gemeinschaftslizenz, для строительных работ — Auftraggeberhaftung
 *        § 67a ASVG и § 82a EStG (HFU-Gesamtliste ÖGK), декларация
 *        командирования иностранного перевозчика (LSD-BG, IMI);
 *   LU — RCS (LBR), VIES, autorisation d'établissement и licence
 *        communautaire, декларация командирования (IMI).
 *
 * Чехия (03.12.2026, docs/countries/cz.md § 6): ARES, реестр плательщиков
 * DPH — nespolehlivý plátce и опубликованный счёт (заказчик ручается за
 * неуплаченный НДС поставщика, § 109 zákona 235/2004 Sb.), инсолвенция
 * (ISIR), лицензия перевозчика (RPSD Ministerstva dopravy), декларация
 * командирования иностранного перевозчика (IMI).
 */

export type ChainCountry = 'BE' | 'NL' | 'AT' | 'LU' | 'CZ';

export type ChainCheckId =
  | 'BE_KBO'
  | 'BE_VIES'
  | 'BE_LICENCE'
  | 'BE_RETENTION'
  | 'BE_POSTING'
  | 'NL_KVK'
  | 'NL_VIES'
  | 'NL_LICENCE'
  | 'NL_WAGES'
  | 'NL_PAYMENT'
  | 'AT_UID'
  | 'AT_REGISTER'
  | 'AT_LICENCE'
  | 'AT_HFU'
  | 'AT_POSTING'
  | 'LU_RCS'
  | 'LU_VIES'
  | 'LU_LICENCE'
  | 'LU_POSTING'
  | 'CZ_ARES'
  | 'CZ_VAT'
  | 'CZ_INSOLVENCY'
  | 'CZ_LICENCE'
  | 'CZ_POSTING';

export type ChainCheck = {
  id: ChainCheckId;
  /** Куда идти проверять; null — только пояснение. */
  url: string | null;
  /** Касается только земляных работ и сноса (BE 30bis, NL Invorderingswet 35, AT § 67a ASVG). */
  earthworks: boolean;
};

export function chainCountry(country: string | null | undefined): ChainCountry | null {
  return country === 'BE' || country === 'NL' || country === 'AT' || country === 'LU' || country === 'CZ' ? country : null;
}

const VIES = 'https://ec.europa.eu/taxation_customs/vies/';

/** Номер из базы → цифры для ссылки на реестр (BE 10 знаков с ведущим 0, NL 8). */
function digits(businessId: string | null | undefined): string {
  return (businessId ?? '').replace(/\D/g, '');
}

export function chainChecksFor(country: string | null | undefined, businessId?: string | null): ChainCheck[] {
  const c = chainCountry(country);
  const id = digits(businessId);
  if (c === 'BE') {
    const kbo = id ? id.padStart(10, '0') : '';
    return [
      {
        id: 'BE_KBO',
        url: kbo
          ? `https://kbopub.economie.fgov.be/kbopub/toonondernemingps.html?ondernemingsnummer=${kbo}`
          : 'https://kbopub.economie.fgov.be/kbopub/zoeknummerform.html',
        earthworks: false,
      },
      { id: 'BE_VIES', url: VIES, earthworks: false },
      { id: 'BE_LICENCE', url: 'https://mobilit.belgium.be', earthworks: false },
      { id: 'BE_RETENTION', url: 'https://www.checkobligationderetenue.be', earthworks: true },
      { id: 'BE_POSTING', url: 'https://www.postingdeclaration.eu', earthworks: false },
    ];
  }
  if (c === 'NL') {
    return [
      { id: 'NL_KVK', url: id ? `https://www.kvk.nl/zoeken/?source=all&q=${id}` : 'https://www.kvk.nl/zoeken/', earthworks: false },
      { id: 'NL_VIES', url: VIES, earthworks: false },
      { id: 'NL_LICENCE', url: 'https://www.niwo.nl', earthworks: false },
      { id: 'NL_WAGES', url: 'https://wetten.overheid.nl/BWBR0005290/', earthworks: false },
      {
        id: 'NL_PAYMENT',
        url: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/betalenenontvangen/content/verklaring-betalingsgedrag-ketenaansprakelijkheid',
        earthworks: true,
      },
    ];
  }
  if (c === 'AT') {
    return [
      { id: 'AT_UID', url: VIES, earthworks: false },
      { id: 'AT_REGISTER', url: 'https://www.gisa.gv.at', earthworks: false },
      { id: 'AT_LICENCE', url: 'https://www.usp.gv.at', earthworks: false },
      { id: 'AT_HFU', url: 'https://www.gesundheitskasse.at', earthworks: true },
      { id: 'AT_POSTING', url: 'https://www.postingdeclaration.eu', earthworks: false },
    ];
  }
  if (c === 'LU') {
    return [
      { id: 'LU_RCS', url: 'https://www.lbr.lu', earthworks: false },
      { id: 'LU_VIES', url: VIES, earthworks: false },
      { id: 'LU_LICENCE', url: 'https://guichet.public.lu', earthworks: false },
      { id: 'LU_POSTING', url: 'https://www.postingdeclaration.eu', earthworks: false },
    ];
  }
  if (c === 'CZ') {
    const ico = /^\d{1,8}$/.test(id) ? id.padStart(8, '0') : null;
    return [
      { id: 'CZ_ARES', url: ico ? `https://ares.gov.cz/ekonomicke-subjekty?ico=${ico}` : 'https://ares.gov.cz', earthworks: false },
      { id: 'CZ_VAT', url: 'https://adisspr.mfcr.cz/dpr/DphReg', earthworks: false },
      { id: 'CZ_INSOLVENCY', url: 'https://isir.justice.cz/isir/common/index.do', earthworks: false },
      { id: 'CZ_LICENCE', url: 'https://rpsd.mdcr.cz', earthworks: false },
      { id: 'CZ_POSTING', url: 'https://www.postingdeclaration.eu', earthworks: false },
    ];
  }
  return [];
}
