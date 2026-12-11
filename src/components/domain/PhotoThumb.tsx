import { FileText } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { isPdfUrl } from '@/lib/pdf/imagePdf';

/**
 * Превью снимка водителя (11.12.2026). Новые снимки хранятся PDF —
 * у них вместо картинки плитка «PDF», а открывает файл ссылка вокруг
 * превью, как и раньше. Старые снимки — картинки, они видны как были.
 *
 * pdf — когда по адресу не видно, что за файл (адрес через наш маршрут,
 * а не подписанная ссылка хранилища): тогда решает путь файла.
 */
export function PhotoThumb({
  src,
  alt,
  className,
  pdf,
  loading,
}: {
  src: string;
  alt: string;
  className?: string;
  pdf?: boolean;
  loading?: 'lazy' | 'eager';
}) {
  if (pdf ?? isPdfUrl(src)) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={cn('flex flex-col items-center justify-center gap-0.5 bg-surface text-ink-muted', className)}
      >
        <FileText size={22} aria-hidden />
        <span className="text-[10px] font-semibold tracking-wide">PDF</span>
      </span>
    );
  }
  /* eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка на минуты, оптимизатор не нужен */
  return <img src={src} alt={alt} className={className} loading={loading} />;
}
