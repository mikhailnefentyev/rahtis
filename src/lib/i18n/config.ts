/**
 * Локали интерфейса.
 *
 * Чтобы добавить язык, нужно ровно три шага:
 *   1. создать src/lib/i18n/dictionaries/<код>.ts со `satisfies Dictionary`;
 *   2. добавить код в `locales` ниже;
 *   3. зарегистрировать словарь в `dictionaries/index.ts`.
 *
 * После шага 2 TypeScript сам покажет, чего не хватает: пропущенный словарь
 * в загрузчике и каждый непереведённый ключ станут ошибками компиляции.
 *
 * Языки пакетов стран (21.10.2026): шведский, эстонский, латышский,
 * литовский, польский, немецкий — и русский, на котором говорит
 * заметная часть водителей и диспетчеров Прибалтики и Финляндии.
 * Румынский (16.11.2026) — под первых клиентов из Румынии.
 * Нидерландский и французский (25.11.2026) — для Бельгии и Нидерландов
 * (Фландрия и Нидерланды — nl, Валлония и Брюссель — fr).
 * Чешский (03.12.2026) — вместе со страной CZ.
 * Юридические документы и письма остаются финскими и английскими:
 * их текст не переводится машиной (documentLocale, emailLocaleOf).
 *
 * Финский первый: рынок финский, и посетитель без внятного
 * Accept-Language должен попадать на него. Английский нужен там, где
 * финского не хватает — водителям из Балтии и Польши, зарубежным
 * экспедиторам, которые ставят заказы из-за границы.
 */
export const locales = ['fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru', 'ro', 'cs', 'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'] as const;

export type Locale = (typeof locales)[number];

/**
 * Язык по умолчанию для кода, которому локаль не досталась: ссылка из
 * письма без префикса, действие формы, маршрут отчёта.
 *
 * Финский, потому что рынок финский. Но живого посетителя без внятного
 * Accept-Language встречает не он, а английский — см. resolveLocale в
 * proxy.ts: в ту ветку попадают шведы, норвежцы и датчане, которым
 * финская страница бесполезна.
 */
export const defaultLocale: Locale = 'fi';

/**
 * Как язык называется на самом себе.
 *
 * Отдельно от словарей, а не `meta.label`: переключателю нужны имена
 * всех языков сразу, а тянуть ради двух слов каждый словарь целиком —
 * дорого. Эндоним не переводится: «Suomi» остаётся «Suomi» и в
 * английском интерфейсе.
 */
export const LOCALE_NAMES: Record<Locale, string> = {
  fi: 'Suomi',
  en: 'English',
  sv: 'Svenska',
  et: 'Eesti',
  lv: 'Latviešu',
  lt: 'Lietuvių',
  pl: 'Polski',
  de: 'Deutsch',
  nl: 'Nederlands',
  fr: 'Français',
  ru: 'Русский',
  ro: 'Română',
  cs: 'Čeština',
  es: 'Español',
  it: 'Italiano',
  pt: 'Português',
  el: 'Ελληνικά',
  bg: 'Български',
  hr: 'Hrvatski',
  sl: 'Slovenščina',
  sk: 'Slovenčina',
  hu: 'Magyar',
};

/**
 * Язык юридических документов для языка интерфейса: финский — финский,
 * остальные — английская редакция. Условия и политика имеют силу в той
 * редакции, что утвердил оператор, и машинный перевод договора не годится.
 */
export function documentLocale(locale: string): 'fi' | 'en' {
  return locale === 'fi' ? 'fi' : 'en';
}

/** Кука, в которой запоминается выбор пользователя. */
export const LOCALE_COOKIE = 'rahti_locale';

export function isLocale(value: string | undefined): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/**
 * Разбирает заголовок Accept-Language и возвращает первую поддерживаемую локаль.
 * Без внешних зависимостей: список локалей короткий, полный RFC 4647 избыточен.
 */
export function matchLocale(acceptLanguage: string | null): Locale | undefined {
  if (!acceptLanguage) return undefined;

  const ranked = acceptLanguage
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.find((p) => p.trim().startsWith('q='));
      return {
        tag: (tag ?? '').trim().toLowerCase(),
        quality: q ? Number.parseFloat(q.split('=')[1] ?? '0') : 1,
      };
    })
    .filter((entry) => entry.tag.length > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of ranked) {
    const base = tag.split('-')[0];
    if (isLocale(base)) return base;
  }
  return undefined;
}
