/*
 * Разрешённая масса сцепок по странам. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { combinationMass, combinationProblem, legalMassKg, overloadKg } from './mass.ts';

const nuppi5 = { kind: 'TRUCK', axles: 5 };
const nuppi4 = { kind: 'TRUCK', axles: 4 };
const tractor3 = { kind: 'TRACTOR', axles: 3 };
const tractor2 = { kind: 'TRACTOR', axles: 2 };
const cassette4 = { kind: 'FULL', axles: 4, twinWheels: true };
const semi3 = { kind: 'SEMI', axles: 3, twinWheels: false };

test('FI: кассета 5+4 — 76 т со сдвоенными колёсами, 69 т без', () => {
  assert.equal(legalMassKg('FI', nuppi5, [cassette4]).kg, 76_000);
  assert.equal(legalMassKg('FI', nuppi5, [{ ...cassette4, twinWheels: false }]).kg, 69_000);
});

test('FI: одиночные nuppi 4 и 5 осей — 35 и 42 т', () => {
  assert.equal(legalMassKg('FI', nuppi4, []).kg, 35_000);
  assert.equal(legalMassKg('FI', nuppi5, []).kg, 42_000);
});

test('FI: тягач 3 + полуприцеп 3 — 28 + 24 = 52 т (таблица Traficom 2019); 4+4 со сдвоенными — 68 т', () => {
  assert.equal(legalMassKg('FI', tractor3, [semi3]).kg, 52_000);
  assert.equal(legalMassKg('FI', nuppi4, [cassette4]).kg, 68_000);
});

test('FI: прицеп с центральной осью — не больше 50 т', () => {
  assert.equal(legalMassKg('FI', nuppi5, [{ kind: 'CENTER_AXLE', axles: 3, twinWheels: true }]).kg, 50_000);
});

test('DE: 2+3 полуприцеп — 40 т, 4-осный самосвал — 32 т', () => {
  assert.equal(legalMassKg('DE', tractor2, [semi3]).kg, 40_000);
  assert.equal(legalMassKg('DE', nuppi4, []).kg, 32_000);
});

test('SE: BK1 64 т, BK4 74 т; NO: 50/60 т', () => {
  assert.equal(legalMassKg('SE', nuppi4, [cassette4], { roadClass: 'BK1' }).kg, 64_000);
  assert.equal(legalMassKg('SE', nuppi4, [cassette4], { roadClass: 'BK4' }).kg, 74_000);
  assert.equal(legalMassKg('NO', nuppi4, [cassette4]).kg, 50_000);
  assert.equal(legalMassKg('NO', nuppi4, [cassette4], { roadClass: 'NET60' }).kg, 60_000);
});

test('DK: 7+ осей 56 т, с 1.1.2027 — 58 т', () => {
  assert.equal(legalMassKg('DK', nuppi4, [{ kind: 'FULL', axles: 3, twinWheels: true }], { on: '2026-12-31' }).kg, 56_000);
  assert.equal(legalMassKg('DK', nuppi4, [{ kind: 'FULL', axles: 3, twinWheels: true }], { on: '2027-01-01' }).kg, 58_000);
});

test('техпаспорт ограничивает сверху, тара даёт грузоподъёмность', () => {
  const r = combinationMass(
    'FI',
    { ...nuppi5, grossMaxKg: 42_000, tareKg: 15_000 },
    [{ ...cassette4, grossMaxKg: 32_000, tareKg: 9_000 }],
  );
  assert.equal(r.legalKg, 76_000);
  assert.equal(r.technicalKg, 74_000);
  assert.equal(r.limitKg, 74_000);
  assert.equal(r.payloadKg, 50_000);
  assert.equal(r.totalAxles, 9);
});

test('сцепка собирается по правилам, перегруз считается в кг', () => {
  assert.equal(combinationProblem(nuppi5, [semi3]), 'SEMI_NEEDS_TRACTOR');
  assert.equal(combinationProblem(tractor3, [cassette4]), 'TRAILER_NEEDS_TRUCK');
  assert.equal(combinationProblem(nuppi5, [cassette4]), null);
  assert.equal(overloadKg(77_250, 76_000), 1_250);
  assert.equal(overloadKg(70_000, 76_000), 0);
});

test('FI: полуприцепы по таблице Traficom 2019 — 2+3 42 т, 3+2 44 т, 3+4 58 т, 3+5 64 т', () => {
  assert.equal(legalMassKg('FI', tractor2, [semi3]).kg, 42_000);
  assert.equal(legalMassKg('FI', tractor3, [{ kind: 'SEMI', axles: 2, twinWheels: false }]).kg, 44_000);
  assert.equal(legalMassKg('FI', tractor3, [{ kind: 'SEMI', axles: 4, twinWheels: false }]).kg, 58_000);
  assert.equal(legalMassKg('FI', tractor3, [{ kind: 'SEMI', axles: 5, twinWheels: false }]).kg, 64_000);
});

test('FI: расстояние между крайними осями — 52 т от 11,8 м, меньше — меньше; без размеров — верхняя граница', () => {
  const tractor = { ...tractor3, couplingM: 3.6 };
  /* 24.11.2026: «до» — 28 т тягача зависят от колёс, а сумма тележек тягача и полуприцепа — от расстояния между ними. */
  assert.deepEqual(legalMassKg('FI', tractor, [{ ...semi3, couplingM: 8.2 }]), { kg: 52_000, basis: 'upper' });
  /* 3,6 + 7,0 = 10,6 м → 20 + 3,2 × 8,8 = 48,16 т */
  assert.deepEqual(legalMassKg('FI', tractor, [{ ...semi3, couplingM: 7.0 }]), { kg: 48_160, basis: 'upper' });
  assert.deepEqual(legalMassKg('FI', tractor3, [semi3]), { kg: 52_000, basis: 'upper' });
  /* 76 т — от 19,3 м */
  assert.equal(legalMassKg('FI', { ...nuppi5, couplingM: 9.0 }, [{ ...cassette4, couplingM: 10.3 }]).kg, 76_000);
  assert.equal(legalMassKg('FI', { ...nuppi5, couplingM: 9.0 }, [{ ...cassette4, couplingM: 9.0 }]).kg, 71_840);
});

test('тягач + полуприцеп: груз ограничивает полуприцеп — 31,5 т, а не сумма техпаспортов', () => {
  const r = combinationMass(
    'FI',
    { ...tractor3, grossMaxKg: 26_000, tareKg: 8_500, couplingM: 3.6 },
    [{ ...semi3, grossMaxKg: 39_000, tareKg: 7_500, couplingM: 8.2 }],
  );
  assert.equal(r.legalKg, 52_000);
  assert.equal(r.technicalKg, 47_500);
  assert.equal(r.payloadKg, 31_500);
  assert.equal(r.spreadM, 11.8);
});

test('конструктор: виды сцепок и что собрать нельзя', async () => {
  const { comboKind } = await import('./mass.ts');
  assert.equal(comboKind('TRACTOR', null), 'TRACTOR_SOLO');
  assert.equal(comboKind('TRACTOR', { kind: 'SEMI', bodyType: 'TIPPER' }), 'PUOLIKAS');
  assert.equal(comboKind('TRACTOR', { kind: 'SEMI', bodyType: 'CURTAIN' }), 'SEMI');
  assert.equal(comboKind('TRACTOR', { kind: 'FULL' }), null);
  assert.equal(comboKind('TIPPER', null), 'NUPPI');
  /* Кассета — только с самосвальным прицепом; нуппи + трал — TPV. */
  assert.equal(comboKind('TIPPER', { kind: 'FULL', bodyType: 'TIPPER' }), 'KASETTI');
  assert.equal(comboKind('TIPPER', { kind: 'FULL', bodyType: 'LOWBED' }), 'TRUCK_TRAILER');
  assert.equal(comboKind('TRUCK', { kind: 'FULL', bodyType: 'CURTAIN' }), 'TRUCK_TRAILER');
  assert.equal(comboKind('TRUCK', { kind: 'SEMI' }), null);
  assert.equal(comboKind('VAN', { kind: 'FULL' }), null);
});

test('конструктор: грузовик 3 оси + тент — метры, объём и груз складываются, закон ограничивает', async () => {
  const { comboSummary } = await import('./mass.ts');
  const s = comboSummary(
    'FI',
    { vehicleClass: 'TRUCK', axles: 3, bodyType: 'CURTAIN', grossMaxKg: 26000, tareKg: 11000, payloadKg: 15000, ldm: 7.2, volumeM3: 45, loading: ['SIDE', 'REAR'] },
    { kind: 'FULL', axles: 3, twinWheels: true, bodyType: 'CURTAIN', grossMaxKg: 24000, tareKg: 6000, payloadKg: 18000, ldm: 8.2, volumeM3: 55, loading: ['SIDE', 'TOP'] },
  );
  assert.equal(s.kind, 'TRUCK_TRAILER');
  assert.equal(s.axles, 6);
  assert.equal(s.ldm, 15.4);
  assert.equal(s.volumeM3, 100);
  /* закон 53 т − тара 17 т = 36 т, заявлено 33 т → 33 т */
  assert.equal(s.payloadKg, 33000);
  assert.deepEqual(s.loading.sort(), ['REAR', 'SIDE', 'TOP']);
});

test('конструктор: тягач + самосвальный полуприцеп — puolikas, груз по полуприцепу', async () => {
  const { comboSummary } = await import('./mass.ts');
  const s = comboSummary(
    'FI',
    { vehicleClass: 'TRACTOR', axles: 3, grossMaxKg: 26000, tareKg: 8500 },
    { kind: 'SEMI', axles: 3, twinWheels: false, bodyType: 'TIPPER', grossMaxKg: 39000, tareKg: 7500, payloadKg: 31000 },
  );
  assert.equal(s.kind, 'PUOLIKAS');
  assert.equal(s.payloadKg, 31000);
  assert.deepEqual(s.bodies, ['TIPPER']);
});

/*
 * 24.11.2026: сверено с Tieliikennelaki 729/2018, liite 6.1–6.3 и 6.6
 * (asetus 1257/1992 не действует с 1.6.2020). Таблица по осям — потолок,
 * масса сцепки — ещё и сумма пределов машины и прицепов.
 */
const full = (axles, twinWheels = false) => ({ kind: 'FULL', axles, twinWheels });
const truck = (axles) => ({ kind: 'TRUCK', axles });

test('FI liite 6.6: сцепка по числу осей — 5 осей 44, 6 — 53, 7 — 60, 8 — 64/68, 9 — 69/76, 10 — 74/76, 11 — 76 т', () => {
  assert.equal(legalMassKg('FI', truck(3), [full(2)]).kg, 44_000);
  assert.equal(legalMassKg('FI', truck(3), [full(3)]).kg, 53_000);
  assert.equal(legalMassKg('FI', truck(3), [full(4)]).kg, 60_000);
  assert.equal(legalMassKg('FI', truck(4), [full(4)]).kg, 64_000);
  assert.equal(legalMassKg('FI', truck(4), [full(4, true)]).kg, 68_000);
  assert.equal(legalMassKg('FI', truck(5), [full(4)]).kg, 69_000);
  assert.equal(legalMassKg('FI', truck(5), [full(4, true)]).kg, 76_000);
  assert.equal(legalMassKg('FI', truck(5), [full(5)]).kg, 74_000);
  assert.equal(legalMassKg('FI', truck(5), [full(5, true)]).kg, 76_000);
  assert.equal(legalMassKg('FI', truck(5), [full(6)]).kg, 76_000);
  /* Без расстояния между крайними осями всё тяжелее 44 т — только «до». */
  assert.equal(legalMassKg('FI', truck(5), [full(4, true)]).basis, 'upper');
});

test('FI: PPV 2+3 — 42 т точно (18 + 24), хотя пятиосной сцепке таблица разрешает 44 т', () => {
  assert.deepEqual(legalMassKg('FI', tractor2, [semi3]), { kg: 42_000, basis: 'exact' });
  /* Сдвоенные колёса полуприцепа ничего не добавляют: у тележки прицепа надбавки нет. */
  assert.deepEqual(legalMassKg('FI', tractor2, [{ ...semi3, twinWheels: true }]), { kg: 42_000, basis: 'exact' });
});

test('FI: puolikas 3+3 — до 52 т (28 + 24), не 53 т, даже на сдвоенных колёсах', () => {
  assert.deepEqual(legalMassKg('FI', tractor3, [{ ...semi3, twinWheels: true }]), { kg: 52_000, basis: 'upper' });
  /* 52 т — от 11,8 м между крайними осями; на 11,0 м — 20 + 3,2 × 9,2 = 49,44 т. */
  assert.equal(legalMassKg('FI', { ...tractor3, couplingM: 3.6 }, [{ ...semi3, twinWheels: true, couplingM: 7.4 }]).kg, 49_440);
});

test('FI: четыре оси — тягач 2 + полуприцеп 2 — 36 т по таблице (18 + 20 = 38 больше)', () => {
  assert.deepEqual(legalMassKg('FI', tractor2, [{ kind: 'SEMI', axles: 2, twinWheels: false }]), { kg: 36_000, basis: 'exact' });
});

test('FI: прицеп с центральной осью — 50 т, но не больше машины и тележки: 3 + 2 — до 48 т', () => {
  assert.equal(legalMassKg('FI', truck(3), [{ kind: 'CENTER_AXLE', axles: 2, twinWheels: true }]).kg, 48_000);
  assert.equal(legalMassKg('FI', truck(4), [{ kind: 'CENTER_AXLE', axles: 3, twinWheels: true }]).kg, 50_000);
});

test('FI: одиночные машины liite 6.3 — 18 т точно, 28/35/42 т — «до»', () => {
  assert.deepEqual(legalMassKg('FI', truck(2), []), { kg: 18_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('FI', truck(3), []), { kg: 28_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('FI', truck(4), []), { kg: 35_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('FI', truck(5), []), { kg: 42_000, basis: 'upper' });
});

test('DK: одиночный грузовик с 1.1.2026 — 20 и 28 т; DE: трёхосный 26 т — «до»', () => {
  assert.equal(legalMassKg('DK', truck(2), [], { on: '2025-12-31' }).kg, 18_000);
  assert.equal(legalMassKg('DK', truck(2), [], { on: '2026-01-01' }).kg, 20_000);
  assert.equal(legalMassKg('DK', truck(3), [], { on: '2026-01-01' }).kg, 28_000);
  assert.deepEqual(legalMassKg('DE', truck(3), []), { kg: 26_000, basis: 'upper' });
});

/* 25.11.2026: Бельгия (AR 15.03.1968 art. 32bis) и Нидерланды (Regeling voertuigen 5.18.17a–e). */
const truck2 = { kind: 'TRUCK', axles: 2 };
const truck3 = { kind: 'TRUCK', axles: 3 };
const semi2 = { kind: 'SEMI', axles: 2, twinWheels: false };
const full3 = { kind: 'FULL', axles: 3, twinWheels: false };
const center2 = { kind: 'CENTER_AXLE', axles: 2, twinWheels: false };

test('BE: одиночный 2 оси — 19 т, 3 оси — 26 т; общий потолок сцепки 44 т', () => {
  assert.equal(legalMassKg('BE', truck2, []).kg, 19_000);
  assert.equal(legalMassKg('BE', truck3, []).kg, 26_000);
  assert.deepEqual(legalMassKg('BE', tractor3, [semi3]), { kg: 44_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('BE', tractor2, [semi3]), { kg: 44_000, basis: 'upper' });
  assert.equal(legalMassKg('BE', tractor2, [semi2]).kg, 39_000);
  assert.equal(legalMassKg('BE', truck2, [center2]).kg, 36_000);
  assert.equal(legalMassKg('BE', truck3, [full3]).kg, 44_000);
});

test('BE: классы дорог — Валлония 50 т, Фландрия 48 т только 3+3 тягач, LZV 60 т до 30.6.2027', () => {
  assert.deepEqual(legalMassKg('BE', tractor3, [semi3], { roadClass: 'BE_WAL50' }), { kg: 50_000, basis: 'upper' });
  assert.equal(legalMassKg('BE', truck3, [full3], { roadClass: 'BE_WAL50' }).kg, 50_000);
  assert.equal(legalMassKg('BE', tractor3, [semi3], { roadClass: 'BE_VL48' }).kg, 48_000);
  assert.equal(legalMassKg('BE', truck3, [full3], { roadClass: 'BE_VL48' }).kg, 44_000);
  assert.equal(legalMassKg('BE', tractor2, [semi3], { roadClass: 'BE_WAL50' }).kg, 44_000);
  assert.equal(legalMassKg('BE', tractor3, [semi3], { roadClass: 'LZV', on: '2027-06-30' }).kg, 60_000);
  assert.equal(legalMassKg('BE', tractor3, [semi3], { roadClass: 'LZV', on: '2027-07-01' }).kg, 44_000);
});

test('NL: до 50 т и для машин не из NL; 2+3 — 48,5 т «до»; одиночный 2 оси — 21,5 т', () => {
  assert.deepEqual(legalMassKg('NL', tractor3, [semi3]), { kg: 50_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('NL', tractor2, [semi3]), { kg: 48_500, basis: 'upper' });
  assert.equal(legalMassKg('NL', nuppi5, [cassette4]).kg, 50_000);
  assert.deepEqual(legalMassKg('NL', truck2, []), { kg: 21_500, basis: 'exact' });
  assert.equal(legalMassKg('NL', nuppi4, []).kg, 37_000);
  assert.equal(legalMassKg('NL', tractor3, [semi3], { roadClass: 'LZV' }).kg, 60_000);
});

test('NL: техпаспорт режет закон — тягач FI с GCW 44 т', () => {
  const m = combinationMass('NL', { ...tractor3, tareKg: 9_000 }, [{ ...semi3, grossMaxKg: 35_000, tareKg: 7_000 }]);
  assert.equal(m.legalKg, 50_000);
  assert.equal(m.limitKg, 44_000);
  assert.equal(m.payloadKg, 28_000);
});

/* Австрия и Люксембург (26.11.2026): KFG § 4 и Code de la route art. 12. */
test('AT: сцепка 40 т, 44 т только по классу AT_KOMBI44; одиночные 18 / 26 / 32 т', () => {
  assert.deepEqual(legalMassKg('AT', tractor2, [semi3]), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('AT', tractor3, [semi3]), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('AT', tractor3, [semi3], { roadClass: 'AT_KOMBI44' }), { kg: 44_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('AT', { kind: 'TRUCK', axles: 2 }, []), { kg: 18_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('AT', { kind: 'TRUCK', axles: 3 }, []), { kg: 26_000, basis: 'upper' });
  assert.equal(legalMassKg('AT', { kind: 'TRUCK', axles: 4 }, []).kg, 32_000);
});

test('LU: одиночные 19 / 26 / 32 т; сцепка от пяти осей — до 44 т', () => {
  assert.deepEqual(legalMassKg('LU', { kind: 'TRUCK', axles: 2 }, []), { kg: 19_000, basis: 'exact' });
  assert.equal(legalMassKg('LU', { kind: 'TRUCK', axles: 3 }, []).kg, 26_000);
  assert.equal(legalMassKg('LU', nuppi4, []).kg, 32_000);
  assert.deepEqual(legalMassKg('LU', tractor3, [semi3]), { kg: 44_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('LU', tractor2, [semi3]), { kg: 44_000, basis: 'upper' });
});

test('CZ: одиночные 18 / 26 / 32 т; сцепка от пяти осей — до 48 т (vyhl. 209/2018 § 5)', () => {
  assert.deepEqual(legalMassKg('CZ', { kind: 'TRUCK', axles: 2 }, []), { kg: 18_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('CZ', { kind: 'TRUCK', axles: 3 }, []), { kg: 26_000, basis: 'upper' });
  assert.equal(legalMassKg('CZ', nuppi4, []).kg, 32_000);
  assert.deepEqual(legalMassKg('CZ', tractor2, [semi3]), { kg: 48_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('CZ', tractor3, [semi3]), { kg: 48_000, basis: 'upper' });
});

test('MK: одиночные 18 / 26 / 32 т, 4 оси 36 т, сцепка 5–6 осей 40 т, 44 т нет (Правилник 21/2010)', () => {
  assert.deepEqual(legalMassKg('MK', { kind: 'TRUCK', axles: 2 }, []), { kg: 18_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('MK', { kind: 'TRUCK', axles: 3 }, []), { kg: 26_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('MK', { kind: 'TRACTOR', axles: 2 }, [semi3]), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('MK', { kind: 'TRUCK', axles: 2 }, [{ kind: 'FULL', axles: 2, twinWheels: false }]), { kg: 36_000, basis: 'exact' });
});

/* 13 стран ЕС (04.12.2026, docs/countries/<код>.md, раздел 3). */
const full2 = { kind: 'FULL', axles: 2, twinWheels: false };

test('FR: одиночные 19 / 26 / 32 т; сцепка до 4 осей 38 т, больше — до 44 т (R312-4)', () => {
  assert.deepEqual(legalMassKg('FR', truck2, []), { kg: 19_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('FR', nuppi4, []), { kg: 32_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('FR', truck2, [full2]), { kg: 38_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('FR', tractor2, [semi3]), { kg: 44_000, basis: 'upper' });
});

test('ES: седельный 5+ осей 44 т, автопоезд 2+3 — 42 т, 3+2 — 44 т (anexo IX)', () => {
  assert.deepEqual(legalMassKg('ES', truck2, []), { kg: 18_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('ES', truck3, []), { kg: 26_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('ES', tractor2, [semi3]), { kg: 44_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('ES', truck2, [full3]), { kg: 42_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('ES', truck3, [full2]), { kg: 44_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('ES', truck2, [full2]), { kg: 36_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('ES', tractor2, [semi2]), { kg: 38_000, basis: 'upper' });
});

test('IT: 4 оси 40 т, 5+ осей 44 т; трёхосные сцепки 30 / 24 т (CdS art. 62)', () => {
  assert.deepEqual(legalMassKg('IT', truck2, []), { kg: 18_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('IT', nuppi4, []), { kg: 32_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('IT', tractor2, [semi3]), { kg: 44_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('IT', truck2, [full2]), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('IT', tractor2, [{ kind: 'SEMI', axles: 1, twinWheels: false }]), { kg: 30_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('IT', truck2, [{ kind: 'CENTER_AXLE', axles: 1, twinWheels: false }]), { kg: 24_000, basis: 'exact' });
});

test('PT: двухосный 19 т; седельный 4 оси 38 т, автопоезд 37 т; 5+ осей 44 т (DL 132/2017)', () => {
  assert.deepEqual(legalMassKg('PT', truck2, []), { kg: 19_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('PT', tractor2, [semi2]), { kg: 38_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('PT', truck2, [full2]), { kg: 37_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('PT', tractor3, [semi3]), { kg: 44_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('PT', truck2, [full3]), { kg: 44_000, basis: 'upper' });
});

test('IE: 5 осей 40 / 42 т, сочленённая 3+3 до 46 т (S.I. 5/2003, S.I. 43/2013)', () => {
  assert.deepEqual(legalMassKg('IE', tractor2, [semi3]), { kg: 40_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('IE', tractor3, [semi2]), { kg: 42_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('IE', tractor3, [semi3]), { kg: 46_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('IE', truck3, [full3]), { kg: 44_000, basis: 'upper' });
});

test('GR, CY, MT: по 96/53 — 40 т, всё «до» (не подтверждено)', () => {
  assert.deepEqual(legalMassKg('GR', truck2, []), { kg: 19_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('GR', tractor3, [semi3]), { kg: 40_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('CY', truck2, []), { kg: 18_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('CY', tractor2, [semi3]), { kg: 40_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('MT', truck3, []), { kg: 25_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('MT', truck2, [full2]), { kg: 36_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('MT', tractor3, [semi3]), { kg: 40_000, basis: 'upper' });
});

test('BG, HR: 5+ осей 40 т; седельный 2+2 до 38 т', () => {
  assert.deepEqual(legalMassKg('BG', nuppi5, []), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('BG', tractor2, [semi3]), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('BG', tractor2, [semi2]), { kg: 38_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('HR', truck3, []), { kg: 26_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('HR', tractor3, [semi3]), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('HR', truck2, [full2]), { kg: 36_000, basis: 'exact' });
});

test('SI, SK, HU: сцепка 40 т; SK двухосный до 19,5 т, HU до 20 т', () => {
  assert.deepEqual(legalMassKg('SI', truck2, []), { kg: 18_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('SI', tractor3, [semi3]), { kg: 40_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('SK', truck2, []), { kg: 19_500, basis: 'upper' });
  assert.deepEqual(legalMassKg('SK', nuppi5, []), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('SK', tractor2, [semi3]), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('HU', truck2, []), { kg: 20_000, basis: 'upper' });
  assert.deepEqual(legalMassKg('HU', tractor2, [semi3]), { kg: 40_000, basis: 'exact' });
  assert.deepEqual(legalMassKg('HU', truck2, [full2]), { kg: 38_000, basis: 'upper' });
});
