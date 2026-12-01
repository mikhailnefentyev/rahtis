/**
 * Улица подсказки геокодера — та же, что в заказе.
 *
 * Индекса и города мало: на «Am Ballinkai 1, 21129 Hamburg» геокодер
 * вернул «точную» подсказку «Kirchdorfweg» с тем же индексом, и рейс ушёл
 * водителю не на тот адрес (съёмка 01.12.2026). Слово улицы из заказа
 * (от четырёх букв, без номера дома) должно найтись в подсказке началом
 * слова; окончание «straße/str./katu/tie…» отрезается, чтобы «Billstr.»
 * находил «Billstraße», а «Mannerheimintie» — «Mannerheimintie 5».
 *
 * Без зависимостей: тест — голым `node --test`.
 */

const fold = (s: string) =>
  s
    .toLocaleLowerCase('de')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const SUFFIX = /(strasse|str|weg|gasse|allee|platz|damm|ring|katu|tie|kuja|gatan|gata|vagen|vej|veien|iela|gatve|tanav|ulica|straat|laan|weg)$/u;

export function streetMatches(street: string, label: string): boolean {
  const words = fold(street)
    .split(' ')
    .filter((w) => w.length >= 4 && !/\d/.test(w));
  if (words.length === 0) return true;
  const target = fold(label).split(' ');
  return words.some((w) => {
    const stem = w.replace(SUFFIX, '');
    const probe = stem.length >= 4 ? stem : w;
    return target.some((t) => t.startsWith(probe));
  });
}
