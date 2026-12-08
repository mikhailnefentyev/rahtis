import { COUNTRY_CODES } from '@/lib/country';
import { FLAGS } from '@/lib/flags';
import type { Locale } from '@/lib/i18n';

/*
 * Страны платформы бегущей лентой (08.12.2026), как на сайте OwnerHub.
 *
 * Списком через запятую 29 стран — каша: абзац на шесть строк, который
 * никто не дочитает. Лента из плашек «флаг + название» читается одним
 * взглядом как «много стран», а свою страну человек находит по флагу.
 *
 * Страны берутся из COUNTRY_PACKS — новая страна появится в ленте сама
 * (флаг — в lib/flags.ts). Названия — на языке страницы через
 * Intl.DisplayNames. Две строки едут навстречу; каждая отрисована дважды
 * ради бесшовного круга, копия скрыта от экранного диктора. При
 * prefers-reduced-motion плашки просто переносятся (globals.css,
 * .country-ribbon).
 */
export function CountryRibbon({ locale, intl }: { locale: Locale; intl: string }) {
  /* intl — t.meta.intl: для pt это pt-PT («Macedónia»), а не бразильское «Macedônia». */
  const names = new Intl.DisplayNames([intl, locale, 'en'], { type: 'region' });
  const codes = [...COUNTRY_CODES];
  const half = Math.ceil(codes.length / 2);
  const rows = [codes.slice(0, half), codes.slice(half)];

  const pill = (code: string) => (
    <li key={code} className="country-ribbon__pill">
      <span
        aria-hidden
        className="country-ribbon__flag"
        dangerouslySetInnerHTML={{ __html: FLAGS[code] ?? '' }}
      />
      <span className="whitespace-nowrap">{names.of(code) ?? code}</span>
    </li>
  );

  return (
    <div className="country-ribbon" dir="ltr">
      {rows.map((row, i) => (
        <div key={i} className="country-ribbon__track" data-reverse={i % 2 === 1 ? '' : undefined}>
          <ul className="country-ribbon__copy">{row.map(pill)}</ul>
          <ul className="country-ribbon__copy" aria-hidden>
            {row.map(pill)}
          </ul>
        </div>
      ))}
    </div>
  );
}
