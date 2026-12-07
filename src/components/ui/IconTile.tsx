import { cn } from '@/lib/cn';
import type { Icon } from './icons';

/**
 * Плитка со значком (07.12.2026): цветной квадрат со скруглением, мягкой
 * тенью цвета плитки и белым двутонным значком. Приём Revolut, Bolt и
 * настроек iOS — цвет помогает найти пункт глазами раньше, чем прочитать
 * подпись, а объём и перелив держат стиль RAHTIS.
 *
 * Тон — по смыслу, а не по кругу: accent — работа и машина, live — то,
 * что идёт сейчас, attention — люди и помощник, hazard — топливо и
 * расходы, danger — авария, ok — проверено, warn — ждёт решения.
 *
 * Внутри карточки с классом group плитка при наведении приподнимается и
 * чуть поворачивается; без движения при prefers-reduced-motion (см.
 * .icon-tile в globals.css).
 */
export type IconTileTone = 'accent' | 'live' | 'attention' | 'hazard' | 'danger' | 'ok' | 'warn';

export function IconTile({
  icon: Glyph,
  tone = 'accent',
  size = 'md',
  className,
}: {
  icon: Icon;
  tone?: IconTileTone;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const px = size === 'sm' ? 22 : size === 'lg' ? 30 : 26;
  return (
    <span aria-hidden className={cn('icon-tile', className)} data-tone={tone} data-size={size}>
      <Glyph size={px} weight="duotone" />
    </span>
  );
}
