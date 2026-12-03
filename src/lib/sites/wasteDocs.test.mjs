/*
 * Документ на рейс по стране объекта. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SITE_COUNTRIES, beRegionOf, wasteDocFor } from './wasteDocs.ts';

test('Финляндия, Дания — печатаем сами', () => {
  assert.equal(wasteDocFor('FI', false, '2026-10-26').mode, 'PRINT');
  assert.equal(wasteDocFor('FI', true, '2026-10-26').title, 'Siirtoasiakirja');
  assert.equal(wasteDocFor('DK', true, '2026-10-26').mode, 'PRINT');
});

test('Польша, Литва, Латвия — только госсистема, даже для чистого грунта', () => {
  for (const c of ['PL', 'LT', 'LV']) {
    const doc = wasteDocFor(c, false, '2026-10-26');
    assert.equal(doc.mode, 'STATE', c);
    assert.ok(doc.state?.name, c);
  }
  assert.equal(wasteDocFor('PL', false, '2026-10-26').state.name, 'BDO');
});

test('Германия и Норвегия: госсистема только для опасного', () => {
  assert.equal(wasteDocFor('DE', false, '2026-10-26').mode, 'PRINT');
  assert.equal(wasteDocFor('DE', true, '2026-10-26').state.name, 'eANV (ZKS-Abfall)');
  assert.equal(wasteDocFor('NO', false, '2026-10-26').mode, 'PRINT');
  assert.equal(wasteDocFor('NO', true, '2026-10-26').mode, 'STATE');
});

test('Швеция: документ печатаем; для опасного — напоминание про Avfallsregistret', () => {
  assert.equal(wasteDocFor('SE', true, '2026-10-26').mode, 'PRINT');
  assert.match(wasteDocFor('SE', true, '2026-10-26').note.local, /avfallsregister/);
  assert.doesNotMatch(wasteDocFor('SE', false, '2026-10-26').note.local, /avfallsregister/);
});

test('Эстония: обычный грунт — до 2027 без saatekiri, с 01.01.2027 только PISTRIK', () => {
  assert.equal(wasteDocFor('EE', false, '2026-12-31').mode, 'PRINT');
  assert.equal(wasteDocFor('EE', false, '2027-01-01').mode, 'STATE');
  assert.equal(wasteDocFor('EE', true, '2026-10-26').mode, 'STATE');
});

test('у каждой страны есть подписи всех строк', () => {
  for (const c of SITE_COUNTRIES) {
    const { labels } = wasteDocFor(c, false, '2026-10-26');
    for (const [k, v] of Object.entries(labels)) assert.ok(v && v.length > 1, `${c}.${k}`);
  }
});

test('Нидерланды: begeleidingsbrief печатаем сами, afvalstroomnummer — строкой (25.11.2026)', () => {
  const doc = wasteDocFor('NL', false, '2026-11-25');
  assert.equal(doc.mode, 'PRINT');
  assert.equal(doc.title, 'Begeleidingsbrief (afvalstoffen)');
  assert.match(doc.law, /10.55/);
  assert.equal(doc.lang, 'nl');
  assert.equal(doc.blanks[0].local, 'Afvalstroomnummer');
  assert.match(doc.note.local, /VIHB/);
  assert.match(wasteDocFor('NL', false, '2026-11-25', true, { soil: true }).note.local, /afvalstroomnummer niet nodig/);
  assert.doesNotMatch(wasteDocFor('NL', true, '2026-11-25', true, { soil: true }).note.local, /niet nodig/);
});

test('Бельгия: регион по индексу объекта', () => {
  assert.equal(beRegionOf('Rue de la Loi 16, 1000 Bruxelles'), 'BXL');
  assert.equal(beRegionOf('Haven 1227, Scheldelaan 450, 2040 Antwerpen'), 'VL');
  assert.equal(beRegionOf('Place Saint-Lambert 1, 4000 Liège'), 'WAL');
  assert.equal(beRegionOf('1348 Louvain-la-Neuve'), 'WAL');
  assert.equal(beRegionOf('Kortrijksesteenweg 1, 9000 Gent'), 'VL');
  assert.equal(beRegionOf('Werf zonder postcode'), null);
  assert.equal(beRegionOf(null), null);
});

test('Бельгия: документ региона, без индекса — все три системы', () => {
  const vl = wasteDocFor('BE', false, '2026-11-25', true, { address: '2040 Antwerpen' });
  assert.equal(vl.state.name, 'Grondbank');
  assert.equal(vl.lang, 'nl');
  assert.equal(vl.blanks.length, 1);
  const wal = wasteDocFor('BE', false, '2026-11-25', true, { address: '5000 Namur' });
  assert.equal(wal.state.name, 'Walterre');
  assert.equal(wal.lang, 'fr');
  assert.equal(wal.labels.carrier, 'Transporteur');
  assert.match(wal.state.local, /20 m³/);
  assert.equal(wasteDocFor('BE', false, '2026-11-25', true, { address: '1050 Ixelles' }).state.name, 'Bruxelles Environnement');
  const none = wasteDocFor('BE', false, '2026-11-25');
  assert.equal(none.mode, 'STATE');
  assert.deepEqual(none.state.more.map((m) => m.name), ['Walterre', 'Bruxelles Environnement']);
  assert.equal(none.region, null);
});

test('AT и LU (26.11.2026): AT опасный — EDM, обычный — запись о рейсе по-немецки; LU — запись по-французски', async () => {
  const { wasteDocFor: doc } = await import('./wasteDocs.ts');
  assert.equal(doc('AT', true, '2026-12-01').mode, 'STATE');
  assert.equal(doc('AT', true, '2026-12-01').state.name, 'EDM (Elektronisches Datenmanagement)');
  const at = doc('AT', false, '2026-12-01');
  assert.equal(at.mode, 'PRINT');
  assert.equal(at.lang, 'de');
  const lu = doc('LU', false, '2026-12-01');
  assert.equal(lu.mode, 'PRINT');
  assert.equal(lu.lang, 'fr');
  assert.equal(lu.labels.carrier, 'Transporteur');
});

test('CZ: неопасный — doklad по § 46 (печать), опасный — ohlašovací list в ISPOP/SEPNO', () => {
  const cz = wasteDocFor('CZ', false, '2026-12-03');
  assert.equal(cz.mode, 'PRINT');
  assert.equal(cz.lang, 'cs');
  assert.equal(cz.labels.carrier, 'Dopravce');
  const hz = wasteDocFor('CZ', true, '2026-12-03');
  assert.equal(hz.mode, 'STATE');
  assert.equal(hz.state.name, 'ISPOP / SEPNO');
});
