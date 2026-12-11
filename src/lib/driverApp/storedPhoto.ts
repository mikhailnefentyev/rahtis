import 'server-only';

import { jpegToPdf } from '@/lib/pdf/imagePdf';

/**
 * Снимок водителя в том виде, в каком он ляжет в хранилище (11.12.2026).
 *
 * JPEG заворачивается в одностраничный PDF без перекодирования: перевозчик
 * и заказчик получают документ, а снимок внутри тот же. Телефон присылает
 * JPEG (compressPhoto); PNG и WebP приходят, только если телефон не смог
 * перекодировать снимок, — они остаются картинками, как и CMYK-JPEG,
 * который без перекодирования лёг бы в PDF негативом.
 *
 * Фото стоянок на карте сюда не идут: на карте нужна картинка.
 */
export async function storedPhoto(file: File): Promise<{ body: File; ext: 'pdf' | 'jpg' | 'png' | 'webp'; mime: string }> {
  if (file.type === 'application/pdf') return { body: file, ext: 'pdf', mime: file.type };
  if (file.type === 'image/jpeg') {
    const pdf = jpegToPdf(new Uint8Array(await file.arrayBuffer()));
    if (pdf) {
      const body = new File([pdf as BlobPart], 'photo.pdf', { type: 'application/pdf' });
      return { body, ext: 'pdf', mime: body.type };
    }
    return { body: file, ext: 'jpg', mime: file.type };
  }
  return { body: file, ext: file.type === 'image/png' ? 'png' : 'webp', mime: file.type };
}
