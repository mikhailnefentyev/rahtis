/**
 * Регистрация перевозчика отходов по странам — что спрашивать и как
 * называть номер в документе. Источники — docs/outreach/waste-integrations.
 * Без импортов: проверяется node --test.
 */

export const REGISTRATION_COUNTRIES = ['FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'NL', 'AT', 'LU', 'CZ'] as const;
export type RegistrationCountry = (typeof REGISTRATION_COUNTRIES)[number];

/** Название регистрации на языке страны — так его ищут в своих бумагах. */
export const REGISTRATION_LABEL: Record<RegistrationCountry, string> = {
  FI: 'Jätehuoltorekisteri (Lupa- ja valvontavirasto)',
  SE: 'Tillstånd / anmälan för avfallstransport (länsstyrelsen)',
  NO: 'Enhetsregisteret: «avfallstransport» i formål',
  DK: 'Affaldsregistret (Energistyrelsen)',
  EE: 'Keskkonnaamet: jäätmeveo registreering',
  LV: 'VVD atkritumu pārvadāšanas atļauja',
  LT: 'ATVR (Atliekų tvarkytojų valstybės registras)',
  PL: 'Numer rejestrowy BDO',
  DE: 'Anzeige § 53 KrWG / Beförderernummer',
  /* NL — запись в VIHB-lijst NIWO (Wm 10.55), 25.11.2026. */
  NL: 'VIHB-nummer (NIWO)',
  /* AT, LU — 26.11.2026; названия по первоисточнику не подтверждены. */
  AT: 'Erlaubnis als Abfallsammler (§ 24a AWG 2002) / GLN im EDM',
  LU: 'Autorisation de collecteur-transporteur de déchets (Administration de l’environnement)',
  /* CZ — 03.12.2026: ohlášení, не разрешение (zákon 541/2020 Sb. § 95, 96); вид номера не подтверждён — без проверки. */
  CZ: 'Ohlášení činnosti dopravce odpadů (krajský úřad, § 95 zákona č. 541/2020 Sb.)',
};

export type WasteRegistrations = Partial<Record<RegistrationCountry, string>>;

/** Значение из базы (jsonb) → проверенный объект «страна → номер». */
export function parseRegistrations(value: unknown): WasteRegistrations {
  const out: WasteRegistrations = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
  for (const c of REGISTRATION_COUNTRIES) {
    const v = (value as Record<string, unknown>)[c];
    if (typeof v === 'string' && v.trim()) out[c] = v.trim().slice(0, 80);
  }
  return out;
}

/** Строка для документа: «Numer rejestrowy BDO: 000123456». */
export function registrationLine(regs: WasteRegistrations, country: string): string | null {
  const c = country as RegistrationCountry;
  const number = regs[c];
  return number ? `${REGISTRATION_LABEL[c]}: ${number}` : null;
}

/*
 * Номер VIHB (25.11.2026): по примерам NIWO — цифры и четыре знака видов
 * деятельности V/I/H/B, «x» на месте вида, которого нет: 512345VIxx,
 * 512345VxHB. Число цифр по первоисточнику не подтверждено (в примерах 6),
 * поэтому проверка мягкая: 5–7 цифр, только предупреждение.
 */
const VIHB = /^\d{5,7}[VX][IX][HX][BX]$/;

export type RegistrationWarning = 'MISSING' | 'FORMAT';

/**
 * Предупреждение о номере регистрации для документа рейса. Пока только NL:
 * без записи в VIHB-lijst возить чужие отходы за плату нельзя (Wm 10.55).
 */
export function registrationWarning(regs: WasteRegistrations, country: string): RegistrationWarning | null {
  if (country !== 'NL') return null;
  const number = regs.NL?.replace(/[\s.-]/g, '').toUpperCase();
  if (!number) return 'MISSING';
  return VIHB.test(number) ? null : 'FORMAT';
}
