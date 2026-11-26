/**
 * Тексты договоров стран, кроме Финляндии (23.11.2026; Швеция и Дания — с
 * того же дня, se.ts и dk.ts; Литва и Германия — lt.ts и de.ts; Польша и Румыния — pl.ts и ro.ts): какой сборщик у
 * шаблона, на каком языке печатать числа и как назвать файл. Финский
 * шаблон (FI_OSAMAKSU) — отдельный компонент ContractPdf.tsx. Модуль без
 * зависимостей от сервера: его читают contractTemplates.ts и тесты.
 */
import type { InstallmentContractId } from '../countries.ts';
import type { ContractVersionId } from '../contractVersions.ts';
import type { ContractTextBuilder } from './blocks.ts';
import { eeContractText } from './ee.ts';
import { lvContractText } from './lv.ts';
import { seContractText } from './se.ts';
import { dkContractText } from './dk.ts';
import { ltContractText } from './lt.ts';
import { deContractText } from './de.ts';
import { plContractText } from './pl.ts';
import { roContractText } from './ro.ts';
import { beContractText } from './be.ts';
import { nlContractText } from './nl.ts';
import { atContractText } from './at.ts';
import { luContractText } from './lu.ts';

export type CountryContractId = Exclude<InstallmentContractId, 'FI_OSAMAKSU'>;

export type CountryContract = {
  build: ContractTextBuilder;
  /** Язык чисел и сумм в договоре. */
  intl: string;
  /** Начало имени файла договора. */
  filePrefix: string;
  /** Даты в договоре — «ГГГГ-ММ-ДД» (Швеция); иначе «дд.мм.гггг». */
  isoDates?: boolean;
  /**
   * false — в тексте договора нет варианта с процентами (Швеция: вариант B
   * п. 4.4 шаблона применяется только после ответа бухгалтера). Сделка с
   * процентами такого договора не получает.
   */
  interest?: false;
};

export const COUNTRY_CONTRACTS: Record<CountryContractId, CountryContract> = {
  EE_JARELMAKS: { build: eeContractText, intl: 'et-EE', filePrefix: 'Jarelmaksuleping' },
  LV_NOMAKSA: { build: lvContractText, intl: 'lv-LV', filePrefix: 'Nomaksas-ligums' },
  SE_AVBETALNING: { build: seContractText, intl: 'sv-SE', filePrefix: 'Avbetalningsavtal', isoDates: true, interest: false },
  DK_KREDITKOEB: { build: dkContractText, intl: 'da-DK', filePrefix: 'Koebekontrakt' },
  /* Литва (23.11.2026): даты «ГГГГ-ММ-ДД», как просит шаблон lt.md. */
  LT_ISSIMOKETINAI: { build: ltContractText, intl: 'lt-LT', filePrefix: 'Isimoketinai-sutartis', isoDates: true },
  DE_RATENKAUF: { build: deContractText, intl: 'de-DE', filePrefix: 'Ratenkaufvertrag' },
  /* Польша и Румыния (23.11.2026): даты «дд.мм.гггг», суммы в злотых и леях. */
  PL_RATY: { build: plContractText, intl: 'pl-PL', filePrefix: 'Umowa-sprzedazy-na-raty' },
  RO_RATE: { build: roContractText, intl: 'ro-RO', filePrefix: 'Contract-vanzare-in-rate' },
  /*
   * Бельгия и Нидерланды (25.11.2026): даты «дд.мм.гггг», суммы «12.345,67».
   * Бельгийский текст — нидерландский, французский или оба по региону
   * сторон (be.ts); язык чисел — nl-BE для обоих.
   */
  BE_AFBETALING: { build: beContractText, intl: 'nl-BE', filePrefix: 'Koopovereenkomst-op-afbetaling' },
  NL_HUURKOOP: { build: nlContractText, intl: 'nl-NL', filePrefix: 'Huurkoopovereenkomst' },
  /* Австрия и Люксембург (26.11.2026): даты «дд.мм.гггг»; AT — de-AT, LU — fr-LU. */
  AT_RATENKAUF: { build: atContractText, intl: 'de-AT', filePrefix: 'Kaufvertrag-Ratenzahlung' },
  LU_VENTE_TEMPERAMENT: { build: luContractText, intl: 'fr-LU', filePrefix: 'Contrat-vente-a-temperament' },
};

/**
 * Тексты по версиям (24.11.2026): сделка печатается той версией, что записана
 * при согласии (contractVersions.ts). Версия 2026-11-23 — тексты выше. Когда
 * текст страны меняется, старый модуль остаётся (копия с датой в имени), а
 * здесь появляется новая версия со своим сборщиком; запись старой версии не
 * трогается. Тип требует запись у каждой версии из CONTRACT_TEMPLATE_VERSIONS.
 */
export const COUNTRY_CONTRACT_VERSIONS: Record<Exclude<ContractVersionId, `FI_OSAMAKSU@${string}`>, CountryContract> = {
  'EE_JARELMAKS@2026-11-23': COUNTRY_CONTRACTS.EE_JARELMAKS,
  'LV_NOMAKSA@2026-11-23': COUNTRY_CONTRACTS.LV_NOMAKSA,
  'SE_AVBETALNING@2026-11-23': COUNTRY_CONTRACTS.SE_AVBETALNING,
  'DK_KREDITKOEB@2026-11-23': COUNTRY_CONTRACTS.DK_KREDITKOEB,
  'LT_ISSIMOKETINAI@2026-11-23': COUNTRY_CONTRACTS.LT_ISSIMOKETINAI,
  'DE_RATENKAUF@2026-11-23': COUNTRY_CONTRACTS.DE_RATENKAUF,
  'PL_RATY@2026-11-23': COUNTRY_CONTRACTS.PL_RATY,
  'RO_RATE@2026-11-23': COUNTRY_CONTRACTS.RO_RATE,
  'BE_AFBETALING@2026-11-25': COUNTRY_CONTRACTS.BE_AFBETALING,
  'NL_HUURKOOP@2026-11-25': COUNTRY_CONTRACTS.NL_HUURKOOP,
  'AT_RATENKAUF@2026-11-26': COUNTRY_CONTRACTS.AT_RATENKAUF,
  'LU_VENTE_TEMPERAMENT@2026-11-26': COUNTRY_CONTRACTS.LU_VENTE_TEMPERAMENT,
};

/** Шаблоны, у которых договор есть: финский компонент и тексты стран. Для проверки реестра стран. */
export function contractTemplateExists(id: string | null | undefined): boolean {
  return id === 'FI_OSAMAKSU' || (Boolean(id) && Object.prototype.hasOwnProperty.call(COUNTRY_CONTRACTS, id as string));
}
