/**
 * PDF из JPEG — для скана накладной в телефоне и для снимков водителя на
 * сервере (11.12.2026: всё, что водитель снимает для перевозчика и
 * заказчика, хранится PDF; фото стоянок на карте остаются картинками).
 *
 * Писатель свой и маленький: JPEG ложится в PDF как есть (DCTDecode), без
 * перекодирования, так что качество и размер снимка не меняются, а
 * библиотека не нужна. Ширина страницы — A4 (595 pt), высота — по
 * пропорции снимка.
 *
 * Без DOM и без '@/': модуль зовут и браузер (scan.ts), и сервер, и тесты
 * (node --test).
 */

export type PdfPage = {
  jpeg: Uint8Array;
  width: number;
  height: number;
  /** Число цветовых каналов JPEG: 1 — серый, 3 — цветной. По умолчанию 3. */
  components?: 1 | 3;
};

export function buildPdfBytes(pages: PdfPage[]): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === 'string' ? enc.encode(chunk) : chunk;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (n: number, body: string) => {
    offsets[n] = length;
    push(`${n} 0 obj\n${body}\nendobj\n`);
  };

  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const count = pages.length;
  /* 1 — каталог, 2 — дерево страниц, далее по три объекта на страницу. */
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Kids [${kids}] /Count ${count} >>`);

  for (let i = 0; i < count; i++) {
    const page = pages[i]!;
    const pageNo = 3 + i * 3;
    const W = 595.28;
    const H = +(W * (page.height / page.width)).toFixed(2);
    const colorSpace = page.components === 1 ? '/DeviceGray' : '/DeviceRGB';
    object(
      pageNo,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${pageNo + 1} 0 R >> >> /Contents ${pageNo + 2} 0 R >>`,
    );

    offsets[pageNo + 1] = length;
    push(
      `${pageNo + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace ${colorSpace} /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`,
    );
    push(page.jpeg);
    push('\nendstream\nendobj\n');

    const content = `q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;
    object(pageNo + 2, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  }

  const total = 3 + count * 3;
  const xref = length;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n++) push(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const out = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/**
 * Ширина, высота и число каналов JPEG из заголовка кадра (SOF).
 *
 * null — не JPEG, повреждён или CMYK (4 канала): такой снимок в PDF без
 * перекодирования лёг бы негативом, и его лучше оставить картинкой.
 * Ориентация EXIF здесь не нужна: снимки приходят из compressPhoto, где
 * поворот уже применён к пикселям.
 */
export function jpegInfo(bytes: Uint8Array): { width: number; height: number; components: 1 | 3 } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1]!;
    /* Заполнители 0xFF и маркеры без длины. */
    if (marker === 0xff) {
      i += 1;
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    const size = (bytes[i + 2]! << 8) | bytes[i + 3]!;
    /* SOF0–SOF15, кроме DHT (C4), JPG (C8) и DAC (CC). */
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = (bytes[i + 5]! << 8) | bytes[i + 6]!;
      const width = (bytes[i + 7]! << 8) | bytes[i + 8]!;
      const components = bytes[i + 9]!;
      if (!width || !height || (components !== 1 && components !== 3)) return null;
      return { width, height, components };
    }
    if (marker === 0xda || size < 2) return null;
    i += 2 + size;
  }
  return null;
}

/** Один JPEG — одностраничный PDF; null, если JPEG не подходит (см. jpegInfo). */
export function jpegToPdf(bytes: Uint8Array): Uint8Array | null {
  const info = jpegInfo(bytes);
  if (!info) return null;
  return buildPdfBytes([{ jpeg: bytes, ...info }]);
}

/** Путь или адрес ведёт на PDF (подписанная ссылка хранилища несёт путь файла). */
export function isPdfUrl(url: string): boolean {
  return /\.pdf(?:[?#]|$)/i.test(url);
}
