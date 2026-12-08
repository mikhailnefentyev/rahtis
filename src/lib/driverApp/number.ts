/**
 * Число из поля приложения водителя: литры, суммы, одометр (аудит 08.12.2026, D6).
 *
 * Водители пишут числа как привыкли дома: «1.234,56» (финн, немец),
 * «1,234.56» (англичанин), «1 234,56», «5.000». Прежний разбор менял
 * первую запятую на точку и звал parseFloat — «1.234,56» становилось
 * 1,23, «5.000» — пятью. Одно правило на все поля водителя:
 *
 *   · пробелы (и неразрывные), апострофы — разделители тысяч, убираются;
 *   · есть и точка, и запятая — дробный последний знак, другой — тысячи;
 *   · только запятые: одна — дробная («12,5»), несколько — тысячи;
 *   · только точки: несколько — тысячи («1.234.567»); одна и ровно три
 *     цифры после неё при целой части без ведущего нуля — тысячи («5.000»,
 *     «245.300»), иначе дробь («12.5», «0.500»);
 *   · всё остальное (буквы, два знака подряд, пусто) — null.
 */
export function parseDriverNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;

  let s = value.replace(/[\s  '’]/g, '');
  if (!s) return null;

  const negative = s.startsWith('-');
  if (negative) s = s.slice(1);
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;

  const hasDot = s.includes('.');
  const hasComma = s.includes(',');

  if (hasDot && hasComma) {
    const decimal = s.lastIndexOf(',') > s.lastIndexOf('.') ? ',' : '.';
    const group = decimal === ',' ? '.' : ',';
    const [whole, fraction, ...rest] = s.split(decimal);
    if (rest.length || fraction === undefined || fraction.includes(group)) return null;
    if (!groupedOk(whole, group)) return null;
    s = `${whole.split(group).join('')}.${fraction}`;
  } else if (hasComma) {
    const parts = s.split(',');
    if (parts.length > 2) {
      if (!groupedOk(s, ',')) return null;
      s = parts.join('');
    } else {
      s = parts.join('.');
    }
  } else if (hasDot) {
    const parts = s.split('.');
    if (parts.length > 2) {
      if (!groupedOk(s, '.')) return null;
      s = parts.join('');
    } else if (/^[1-9]\d{0,2}\.\d{3}$/.test(s)) {
      s = parts.join('');
    }
  }

  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

/* «1.234.567»: первая группа 1–3 цифры, дальше ровно по три. */
function groupedOk(value: string, group: '.' | ','): boolean {
  const parts = value.split(group);
  if (parts.length === 1) return /^\d+$/.test(parts[0]);
  return /^\d{1,3}$/.test(parts[0]) && parts.slice(1).every((p) => /^\d{3}$/.test(p));
}

/** Целое (одометр, килограммы): то же правило, округление до целого. */
export function parseDriverWhole(value: unknown): number | null {
  const n = parseDriverNumber(value);
  return n == null ? null : Math.round(n);
}
