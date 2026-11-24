/**
 * Цвет кабины на фото машины (24.11.2026).
 *
 * Кабины самосвалов, грузовиков и фургонов на снимках перекрашены в белый
 * перламутр, рядом с каждым снимком — маска краски кабины
 * (<марка>-paint.png). Выбранный цвет кладётся поверх снимка внутри маски
 * в режиме умножения: белое становится цветом, блики и тени остаются от
 * снимка. Поэтому перламутр — это «без слоя», а в базе он хранится как
 * NULL (vehicles.cab_color).
 *
 * Список — ходовые заводские цвета грузовиков. Значения совпадают с
 * ограничением vehicles_cab_color в базе (20261205100000_vehicle_cab_color.sql):
 * новый цвет добавляется в обоих местах.
 *
 * Без зависимостей: модуль читают компонент, серверное действие и тесты.
 */

export const CAB_COLORS = [
  { id: 'PEARL', hex: '#F1EFEA' },
  { id: 'SILVER', hex: '#B5BAC1' },
  { id: 'GRAPHITE', hex: '#4A4F57' },
  { id: 'BLACK', hex: '#30343A' },
  { id: 'RED', hex: '#C8202E' },
  { id: 'DARK_BLUE', hex: '#1F3F7A' },
  { id: 'BLUE', hex: '#1F4E9C' },
  { id: 'GREEN', hex: '#2E7D32' },
  { id: 'YELLOW', hex: '#F2B705' },
  { id: 'ORANGE', hex: '#EE7623' },
] as const;

export type CabColor = (typeof CAB_COLORS)[number]['id'];

/** Цвет по умолчанию — как на снимке, без слоя. */
export const PEARL: CabColor = 'PEARL';

const HEX = new Map<string, string>(CAB_COLORS.map((c) => [c.id, c.hex]));

export function isCabColor(value: unknown): value is CabColor {
  return typeof value === 'string' && HEX.has(value);
}

/**
 * Значение из формы — в значение колонки. Пусто и перламутр — NULL;
 * не из списка — undefined, серверное действие отвечает ошибкой, а не
 * сохраняет молча что-то другое.
 */
export function cabColorFromForm(value: unknown): Exclude<CabColor, 'PEARL'> | null | undefined {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (raw === '' || raw === PEARL) return null;
  return isCabColor(raw) ? (raw as Exclude<CabColor, 'PEARL'>) : undefined;
}

/** Цвет слоя поверх снимка; перламутр, пусто и неизвестное — без слоя. */
export function cabColorOverlay(value: string | null | undefined): string | null {
  if (!value || value === PEARL) return null;
  return HEX.get(value) ?? null;
}
