/**
 * Суммы из формы: «12 500,50», «12500.5 €», «4 200 zł», «950 kr», «1 500 lei»,
 * «373 200 Ft», «25 000 Kč», «12 000 ден» → центы
 * (валюта — отдельным полем, знак здесь просто отбрасывается); пусто —
 * null; не число — undefined. Без зависимостей: модуль читают тесты.
 */
export function eurosToCents(value: string): number | null | undefined {
  const s = value
    .replace(/[\s  €]|zł|kr\.?$|kč|ft|ден|eur|sek|nok|dkk|pln|ron|lei|czk|mkd|huf/gi, '')
    .replace(',', '.');
  if (!s) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return undefined;
  return Math.round(Number(s) * 100);
}

/** Центы → строка для поля формы: 1250050 → «12500.50», null → «». */
export function centsToInput(cents: number | null | undefined): string {
  return cents == null ? '' : (cents / 100).toFixed(2).replace(/\.00$/, '');
}
