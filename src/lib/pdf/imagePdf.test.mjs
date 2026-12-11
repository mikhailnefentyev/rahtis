import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPdfBytes, isPdfUrl, jpegInfo, jpegToPdf } from './imagePdf.ts';

/* Минимальный заголовок JPEG: SOI, APP0, SOF0 (высота 30, ширина 40, 3 канала), SOS. */
function fakeJpeg({ width = 40, height = 30, components = 3, marker = 0xc0 } = {}) {
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x04, 0x00, 0x00,
    0xff, marker, 0x00, 0x0b, 0x08, height >> 8, height & 0xff, width >> 8, width & 0xff, components, 0x01, 0x11, 0x00,
    0xff, 0xda, 0x00, 0x02,
    0xff, 0xd9,
  ]);
}

test('jpegInfo читает размеры и каналы из SOF0 и SOF2', () => {
  assert.deepEqual(jpegInfo(fakeJpeg()), { width: 40, height: 30, components: 3 });
  assert.deepEqual(jpegInfo(fakeJpeg({ marker: 0xc2, width: 1600, height: 1200 })), { width: 1600, height: 1200, components: 3 });
  assert.deepEqual(jpegInfo(fakeJpeg({ components: 1 })), { width: 40, height: 30, components: 1 });
});

test('jpegInfo: не JPEG и CMYK — null', () => {
  assert.equal(jpegInfo(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), null);
  assert.equal(jpegInfo(fakeJpeg({ components: 4 })), null);
  assert.equal(jpegToPdf(fakeJpeg({ components: 4 })), null);
});

test('jpegToPdf: одна страница, снимок внутри без изменений, xref сходится', () => {
  const jpeg = fakeJpeg();
  const pdf = jpegToPdf(jpeg);
  assert.ok(pdf);
  const text = new TextDecoder('latin1').decode(pdf);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.match(text, /\/Count 1/);
  assert.match(text, /\/Width 40 \/Height 30 \/ColorSpace \/DeviceRGB/);
  const start = Number(/startxref\n(\d+)/.exec(text)[1]);
  assert.equal(text.slice(start, start + 4), 'xref');
  /* Каждое смещение в xref указывает на «N 0 obj». */
  const rows = text.slice(start).split('\n').slice(3, 3 + 5);
  rows.forEach((row, i) => assert.equal(text.slice(Number(row.slice(0, 10))).split('\n')[0], `${i + 1} 0 obj`));
  /* Байты JPEG лежат как есть. */
  const at = text.indexOf('stream\n') + 'stream\n'.length;
  assert.deepEqual(pdf.slice(at, at + jpeg.length), jpeg);
});

test('buildPdfBytes: серый снимок — DeviceGray, несколько страниц', () => {
  const text = new TextDecoder('latin1').decode(
    buildPdfBytes([
      { jpeg: fakeJpeg(), width: 40, height: 30, components: 1 },
      { jpeg: fakeJpeg(), width: 40, height: 30 },
    ]),
  );
  assert.match(text, /\/Count 2/);
  assert.match(text, /DeviceGray/);
  assert.match(text, /DeviceRGB/);
});

test('isPdfUrl смотрит на путь, а не на подпись', () => {
  assert.equal(isPdfUrl('https://x.supabase.co/storage/v1/object/sign/trip-docs/a/b.pdf?token=abc'), true);
  assert.equal(isPdfUrl('c/defects/id.pdf'), true);
  assert.equal(isPdfUrl('https://x/sign/a/b.jpg?token=pdf'), false);
  assert.equal(isPdfUrl('blob:https://rahtis.eu/123'), false);
});
