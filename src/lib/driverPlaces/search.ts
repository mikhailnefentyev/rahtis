/**
 * Поиск по точкам карты водителя: название, сеть, адрес, ближайший пункт.
 *
 * Без учёта регистра и диакритики во всех 18 странах: «Kobenhavn» находит
 * København, «Lodz» — Łódź, «Strasse» — Straße, «Bucuresti» — București.
 * Работает в браузере по уже загруженному списку — без связи тоже.
 *
 * Без импортов: модуль грузится и из Next, и из node --test.
 */

/* Буквы, которые NFD не раскладывает на базу и знак. */
const FOLD: Record<string, string> = {
  ø: 'o',
  æ: 'ae',
  œ: 'oe',
  ß: 'ss',
  ł: 'l',
  đ: 'd',
  ð: 'd',
  þ: 'th',
  ı: 'i',
  ŀ: 'l',
  ħ: 'h',
};

/** Строка для сравнения: нижний регистр, без диакритики, пробелы схлопнуты. */
export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[øæœßłđðþıŀħ]/g, (ch) => FOLD[ch] ?? ch)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export type Searchable = {
  id: string;
  name: string;
  network: string | null;
  address: string | null;
};

/* Нормализованные строки точки: считаются раз, а не на каждую клавишу. */
const INDEX = new WeakMap<object, { name: string; hay: string }>();
function indexed(place: Searchable): { name: string; hay: string } {
  let entry = INDEX.get(place);
  if (!entry) {
    const name = normalizeSearch(place.name);
    entry = { name, hay: ` ${name} ${normalizeSearch(place.network ?? '')} ${normalizeSearch(place.address ?? '')} ` };
    INDEX.set(place, entry);
  }
  return entry;
}

/**
 * Подходящие точки по запросу, лучшие первыми.
 *
 * Все слова запроса должны найтись (в любом поле, с начала слова или
 * внутри). Совпадение с начала названия — выше, затем с начала любого
 * слова, затем внутри; при равенстве — короче название.
 */
export function searchPlaces<T extends Searchable>(places: T[], query: string, limit = 8): T[] {
  const words = normalizeSearch(query).split(' ').filter(Boolean);
  if (words.length === 0) return [];

  const scored: Array<{ place: T; score: number }> = [];
  for (const place of places) {
    const { name, hay } = indexed(place);
    let score = 0;
    let ok = true;
    for (const w of words) {
      if (hay.includes(` ${w}`)) score += 2;
      else if (hay.includes(w)) score += 1;
      else {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    if (name.startsWith(words[0])) score += 3;
    scored.push({ place, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.place.name.length - b.place.name.length || a.place.name.localeCompare(b.place.name))
    .slice(0, limit)
    .map((s) => s.place);
}
