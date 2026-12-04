/*
 * Точки карты водителя: поиск, сборка из европейского набора и OSM,
 * слияние газа и зарядки, ADR, платные стоянки, облегчённый список,
 * импорт только своих точек, предложения водителей. Запуск: npm test.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSearch, searchPlaces } from './search.ts';
import {
  buildTpCountries,
  maxKw,
  mergeEnergy,
  nearestTown,
  osmAdr,
  osmEnergy,
  parseCsv,
  parseGeoNames,
  priceSaysPaid,
  textAdr,
  tpPlace,
} from './build.ts';
import { fromWire, toWire } from './wire.ts';
import { planImport } from './importPlan.ts';
import { cleanCorrection, cleanNew, correctionIsEmpty, payloadAccepted, photoPathOk, pointOk } from './suggestion.ts';

/* ── Поиск ───────────────────────────────────────────────────────── */

test('поиск без учёта регистра и диакритики во всех странах', () => {
  assert.equal(normalizeSearch('København'), 'kobenhavn');
  assert.equal(normalizeSearch('Łódź'), 'lodz');
  assert.equal(normalizeSearch('Straße'), 'strasse');
  assert.equal(normalizeSearch('București'), 'bucuresti');
  assert.equal(normalizeSearch('Jyväskylä'), 'jyvaskyla');
  assert.equal(normalizeSearch('Šiauliai'), 'siauliai');
  assert.equal(normalizeSearch('Αθήνα'), 'αθηνα');
  assert.equal(normalizeSearch('  Neste   Truck · Kemi '), 'neste truck kemi');
  assert.equal(normalizeSearch('Ærøskøbing'), 'aeroskobing');
});

const place = (id, name, network, address) => ({ id, name, network, address });
const list = [
  place('a', 'Rekkaparkki · Łódź', null, 'Łódź, 3 km'),
  place('b', 'Circle K · København', 'Circle K', 'København'),
  place('c', 'Neste Truck Kemi', 'Neste', 'Kemi'),
  place('d', 'Truck stop · Kemijärvi', null, 'Kemijärvi'),
  place('e', 'OMV · Bucuresti', 'OMV', 'București, 4 km'),
];

test('поиск находит по названию, сети и пункту, лучшие первыми', () => {
  assert.deepEqual(searchPlaces(list, 'lodz').map((p) => p.id), ['a']);
  assert.deepEqual(searchPlaces(list, 'kobenhavn').map((p) => p.id), ['b']);
  assert.deepEqual(searchPlaces(list, 'circle').map((p) => p.id), ['b']);
  assert.deepEqual(searchPlaces(list, 'bucurești').map((p) => p.id), ['e']);
  /* Kemi — точнее Kemijärvi: совпадение с начала названия выше. */
  assert.equal(searchPlaces(list, 'kemi')[0].id, 'c');
  assert.deepEqual(searchPlaces(list, 'neste kemi').map((p) => p.id), ['c']);
  assert.deepEqual(searchPlaces(list, 'zzz'), []);
  assert.deepEqual(searchPlaces(list, '   '), []);
  assert.equal(searchPlaces(list, 'k', 2).length, 2);
});

/* ── Сборка из набора ────────────────────────────────────────────── */

const CSV = [
  'id;osm_checked;category;country;lat;lon;google_maps;truck_parking_confidence;area_m2;osm_hgv_parking;hgv_parking_dist_m;hgv_capacity;fuel;fuel_dist_m;fuel_brand;diesel;hgv_diesel;adblue;shower;shower_dist_m;opening_hours;open_24_7',
  '11;yes;Fueling;RO;44.40;26.10;x;Medium;0;;;;yes;38;Petrom;yes;yes;;;;"Mo-Fr 06:00-21:00; Sa 06:00-21:00";',
  '12;yes;Parking;RO;44.4005;26.1001;x;High;0;;;;;;;;;;;;;',
  '13;yes;Rest Area;RO;45.00;25.00;x;Low;0;;;;;;;;;;;;;',
  '14;yes;Parking;EL;38.00;23.70;x;High;0;;;yes;;;;;;;no;;24/7;yes',
].join('\n');

test('CSV с кавычками и «;» внутри часов не сдвигает колонки', () => {
  const rows = parseCsv(CSV);
  assert.equal(rows.length, 4);
  assert.equal(rows[0].opening_hours, 'Mo-Fr 06:00-21:00; Sa 06:00-21:00');
  assert.equal(rows[0].open_24_7, '');
  assert.equal(rows[3].open_24_7, 'yes');
});

const GEO = (cc, rows) => rows.map(([name, lat, lon, code = 'PPL']) => ['1', name, name, '', lat, lon, 'P', code, cc].join('\t')).join('\n');

test('GeoNames: класс P без исторических; части города — только у BE и NL', () => {
  const text = GEO('RO', [['București', 44.43, 26.1], ['Sector 3', 44.4, 26.1, 'PPLX'], ['Old', 44.4, 26.1, 'PPLH']]);
  assert.deepEqual(parseGeoNames(text, 'RO').map((t) => t.name), ['București']);
  assert.deepEqual(parseGeoNames(text, 'RO', true).map((t) => t.name), ['București', 'Sector 3']);
  assert.equal(nearestTown(parseGeoNames(text, 'RO'), { lat: 44.40, lon: 26.10 }).km, 3);
});

test('сборка: высокая и средняя достоверность, дубль ближе 150 м, EL → GR', () => {
  const towns = { RO: parseGeoNames(GEO('RO', [['București', 44.43, 26.1]]), 'RO'), GR: parseGeoNames(GEO('GR', [['Athína', 38.0, 23.72]]), 'GR') };
  const built = buildTpCountries(parseCsv(CSV), ['RO', 'GR'], [], towns);
  assert.deepEqual(built.map((p) => p.id), ['ro-tp-11', 'gr-tp-14']);
  const ro = built[0];
  assert.deepEqual(ro.kinds, ['FUEL', 'PARKING']);
  assert.equal(ro.name_en, 'Petrom · București');
  assert.equal(ro.address, 'București, 3 km');
  assert.equal(ro.hours_en, null);
  assert.equal(ro.free, false);
  assert.equal(ro.paid, false, 'в наборе нет платы — неизвестно');
  const gr = built[1];
  assert.equal(gr.country, 'GR');
  assert.equal(gr.hours_en, '24/7');
  /* hgv_capacity=yes — не число мест. */
  assert.deepEqual(gr.details.map((d) => d.k), ['facilities', 'notes']);
  assert.equal(gr.details[0].en, 'No shower');
  /* Уже есть точка рядом — дубль. */
  assert.equal(buildTpCountries(parseCsv(CSV), ['RO'], [{ lat: 44.4001, lon: 26.1 }], towns).length, 0);
});

test('AT и LU — адрес без расстояния, как в сборке 26.11.2026', () => {
  const row = parseCsv(CSV)[1];
  assert.equal(tpPlace({ ...row, country: 'AT' }, { name: 'Linz', km: 5 }).address, 'Linz');
  assert.equal(tpPlace({ ...row, country: 'NL' }, { name: 'Venlo', km: 5 }).address, 'Venlo, 5 km');
});

/* ── Платные стоянки и ADR ───────────────────────────────────────── */

const P = (kinds, prices) => ({ kinds, details: prices.map((en) => ({ k: 'price', fi: en, en })) });

test('платная стоянка — только по строке цены у стоянки', () => {
  assert.equal(priceSaysPaid(P(['PARKING'], ['SEK 150 per day'])), true);
  assert.equal(priceSaysPaid(P(['PARKING'], ['paid'])), true);
  assert.equal(priceSaysPaid(P(['PARKING'], ['chain tariff'])), true);
  assert.equal(priceSaysPaid(P(['PARKING'], ['about €4 per 24 h, first 2 h free'])), true);
  assert.equal(priceSaysPaid(P(['PARKING'], ['Free'])), false);
  assert.equal(priceSaysPaid(P(['PARKING'], ['Free shower'])), false);
  assert.equal(priceSaysPaid(P(['PARKING'], ['Not known'])), false);
  assert.equal(priceSaysPaid(P(['PARKING'], ['Free shower, food is paid'])), false);
  assert.equal(priceSaysPaid(P(['PARKING'], [])), false, 'нет строки цены — неизвестно');
  assert.equal(priceSaysPaid(P(['FUEL', 'SHOWER'], ['€5 per person'])), false, 'цена душа — не стоянки');
});

test('ADR: теги OSM и строки описания, иначе неизвестно', () => {
  assert.equal(osmAdr({ hazmat: 'designated' }), 'ALLOWED');
  assert.equal(osmAdr({ 'hazmat:hgv': 'yes' }), 'ALLOWED');
  assert.equal(osmAdr({ hazmat: 'no' }), 'NOT_ALLOWED');
  assert.equal(osmAdr({ hgv: 'yes' }), null);
  assert.equal(textAdr([{ k: 'notes', fi: '', en: 'Lighting, cameras, fence, water, ADR allowed. No bins' }]), 'ALLOWED');
  assert.equal(textAdr([{ k: 'notes', fi: '', en: 'No ADR vehicles' }]), 'NOT_ALLOWED');
  assert.equal(textAdr([{ k: 'notes', fi: '', en: 'Fence and cameras' }]), null);
});

/* ── Газ и зарядка ───────────────────────────────────────────────── */

test('зарядка: только мощная и с допуском грузовиков, Milence всегда', () => {
  assert.equal(maxKw({ 'socket:type2_combo:output': '350 kW', 'socket:type2:output': '22 kW' }), 350);
  assert.equal(maxKw({ 'socket:mcs:output': '1200000 W' }), 1200);
  assert.equal(osmEnergy({ amenity: 'charging_station', hgv: 'yes', 'socket:type2:output': '22 kW' }), null);
  assert.deepEqual(osmEnergy({ amenity: 'charging_station', hgv: 'designated', 'socket:type2_combo': '4', 'socket:type2_combo:output': '400 kW' }), {
    kinds: ['CHARGING'], fuels: [], charge_kw: 400, connectors: ['CCS2'],
  });
  assert.deepEqual(osmEnergy({ amenity: 'charging_station', operator: 'Milence', 'socket:mcs': '2' }).connectors, ['MCS']);
  assert.equal(osmEnergy({ amenity: 'charging_station', 'socket:type2_combo:output': '300 kW' }), null, 'без hgv — легковая');
  assert.equal(osmEnergy({ amenity: 'charging_station', hgv: 'no', 'socket:mcs': '1' }), null);
});

test('газ: LNG берётся, CNG и биогаз — только с допуском грузовиков', () => {
  assert.deepEqual(osmEnergy({ amenity: 'fuel', 'fuel:lng': 'yes', 'fuel:cng': 'yes', 'fuel:diesel': 'yes' }), {
    kinds: ['GAS', 'FUEL'], fuels: ['LNG', 'CNG'], charge_kw: null, connectors: [],
  });
  assert.equal(osmEnergy({ amenity: 'fuel', 'fuel:cng': 'yes' }), null);
  assert.deepEqual(osmEnergy({ amenity: 'fuel', 'fuel:biogas': 'yes', hgv: 'yes' }).fuels, ['BIOGAS']);
  assert.deepEqual(osmEnergy({ amenity: 'fuel', 'fuel:cng': 'yes', 'fuel:HGV_diesel': 'yes' }).kinds, ['GAS', 'FUEL']);
  assert.equal(osmEnergy({ amenity: 'fuel', 'fuel:HVO100': 'yes' }), null);
  assert.deepEqual(osmEnergy({ amenity: 'fuel', 'fuel:HVO100': 'yes', hgv: 'yes' }), {
    kinds: ['FUEL'], fuels: ['HVO100'], charge_kw: null, connectors: [],
  });
  assert.equal(osmEnergy({ amenity: 'fuel', 'fuel:lng': 'yes', hgv: 'no' }), null);
});

const base = {
  id: 'de-tp-1', country: 'DE', kinds: ['FUEL', 'PARKING'], name_fi: 'Shell · Kiel', name_en: 'Shell · Kiel', network: 'Shell',
  address: 'Kiel', lat: 54.3, lon: 10.1, approx: false, hours_fi: null, hours_en: null, phone: null, free: false, paid: false,
  secured: false, sauna: false, warning: false, details: [{ k: 'notes', fi: 'x', en: 'x' }],
};
const site = (over) => ({
  ref: 'osm:n1', country: 'DE', lat: 54.3005, lon: 10.1, kinds: ['GAS'], fuels: ['LNG'], name: null, operator: 'Shell',
  town: { name: 'Kiel', km: 1 }, hours: '24/7', charge_kw: null, connectors: [], truck_bays: null, website: null,
  source: { fi: 'OpenStreetMap (haettu 27.11.2026)', en: 'OpenStreetMap (retrieved 27 Nov 2026)' }, ...over,
});

test('слияние: та же станция ближе 150 м дополняется, без дубля', () => {
  const r = mergeEnergy([base], [site()]);
  assert.equal(r.merged, 1);
  assert.equal(r.added, 0);
  assert.equal(r.places.length, 1);
  const p = r.places[0];
  assert.deepEqual(p.kinds, ['FUEL', 'PARKING', 'GAS']);
  assert.deepEqual(p.fuels, ['LNG']);
  assert.equal(p.hours_en, '24/7');
  assert.deepEqual(p.details.map((d) => d.k), ['notes', 'fuels', 'notes']);
  assert.equal(base.kinds.length, 2, 'исходная точка не меняется');

  /* Второй источник того же места: топливо объединяется, строка одна. */
  const again = mergeEnergy(r.places, [site({ ref: 'osm:n2', fuels: ['BIO_LNG'] })]);
  assert.deepEqual(again.places[0].fuels, ['LNG', 'BIO_LNG']);
  assert.equal(again.places[0].details.filter((d) => d.k === 'fuels').length, 1);
  assert.equal(again.places[0].details.filter((d) => d.k === 'notes').length, 2, 'источник не дублируется');
});

test('слияние: дальше 150 м — новая точка с id страны и источника', () => {
  const r = mergeEnergy([base], [site({ ref: 'osm:w77', lat: 54.31, kinds: ['CHARGING'], fuels: [], charge_kw: 1000, connectors: ['MCS'], truck_bays: 4, operator: 'Milence' })]);
  assert.equal(r.added, 1);
  const p = r.places[1];
  assert.equal(p.id, 'de-osm-w77');
  assert.equal(p.name_en, 'Milence · Kiel');
  assert.deepEqual(p.kinds, ['CHARGING']);
  assert.equal(p.charge_kw, 1000);
  assert.equal(p.details[0].en, '1000 kW · MCS · 4 truck bays');
});

/* ── Облегчённый список ──────────────────────────────────────────── */

test('облегчённый список: признаки битами, ADR в три состояния', () => {
  const full = {
    id: 'fi-x', country: 'FI', kinds: ['PARKING', 'SHOWER'], name: 'X', network: null, address: 'Kemi', lat: 65.123456789,
    lon: 24.5, approx: true, free: false, paid: true, secured: true, sauna: false, warning: true, adr: 'NOT_ALLOWED',
  };
  const back = fromWire(toWire(full));
  assert.deepEqual(back, { ...full, lat: 65.12346 });
  assert.equal(fromWire(toWire({ ...full, adr: 'ALLOWED' })).adr, 'ALLOWED');
  assert.equal(fromWire(toWire({ ...full, adr: null })).adr, null);
});

/* ── Импорт ──────────────────────────────────────────────────────── */

test('импорт places.json не трогает точки водителей и партнёров', () => {
  const file = [{ id: 'fi-a' }, { id: 'drv-123' }, { id: 'fi-b' }];
  const db = [
    { id: 'fi-a', source: 'DATASET' },
    { id: 'fi-old', source: 'DATASET' },
    { id: 'drv-123', source: 'DRIVER' },
    { id: 'drv-456', source: 'DRIVER' },
    { id: 'partner-1', source: 'PARTNER' },
    { id: 'legacy', source: null },
  ];
  const plan = planImport(file, db);
  assert.deepEqual(plan.upsert.map((r) => r.id), ['fi-a', 'fi-b']);
  assert.ok(plan.upsert.every((r) => r.source === 'DATASET'));
  assert.deepEqual(plan.skipped, ['drv-123']);
  assert.deepEqual(plan.remove.sort(), ['fi-old', 'legacy']);
});

/* ── Предложения водителей ───────────────────────────────────────── */

test('предложение: только известные поля и значения', () => {
  const p = cleanNew({
    type: 'GAS', name: '  LNG\u0000 Vaasa  ', price: 'PAID', price_text: '20 €', adr: 'MAYBE', secured: 'yes',
    facilities: ['SHOWER', 'SHOWER', 'POOL'], capacity: '40', comment: 'x'.repeat(2000), extra: 'drop',
  });
  assert.deepEqual(Object.keys(p).sort(), ['adr', 'capacity', 'comment', 'facilities', 'name', 'price', 'price_text', 'secured', 'type']);
  assert.equal(p.type, 'GAS');
  assert.equal(p.name, 'LNG Vaasa');
  assert.equal(p.adr, 'UNKNOWN');
  assert.equal(p.secured, false);
  assert.deepEqual(p.facilities, ['SHOWER']);
  assert.equal(p.capacity, 40);
  assert.equal(p.comment.length, 1000);
  assert.equal(cleanNew({ type: 'HOTEL', capacity: -3 }).type, 'PARKING');
  assert.equal(cleanNew({ capacity: -3 }).capacity, null);
});

test('исправление без изменений не отправляется; точка в пределах карты', () => {
  assert.equal(correctionIsEmpty(cleanCorrection({})), true);
  assert.equal(correctionIsEmpty(cleanCorrection({ adr: 'NOT_ALLOWED' })), false);
  assert.equal(correctionIsEmpty(cleanCorrection({ closed: true })), false);
  assert.equal(pointOk(60.2, 24.9), true);
  /* Канары, Азоры, восток Кипра — в пределах (20261213100000_eu_countries); за краем — нет. */
  assert.equal(pointOk(28.1, -15.4), true);
  assert.equal(pointOk(37.7, -25.7), true);
  assert.equal(pointOk(35.6, 34.5), true);
  assert.equal(pointOk(26, 24.9), false);
  assert.equal(pointOk(60.2, -33), false);
  assert.equal(pointOk(60.2, 36), false);
  assert.equal(pointOk(Number.NaN, 24.9), false);
});

test('база примет очищенный payload и отвергнет всё прочее', () => {
  const dirty = {
    type: 'GAS', name: '  LNG\u0000 Vaasa  ', price: 'PAID', price_text: '20 €', adr: 'MAYBE', secured: 'yes',
    facilities: ['SHOWER', 'SHOWER', 'POOL'], capacity: '40', comment: 'x'.repeat(2000), extra: 'drop',
  };
  assert.equal(payloadAccepted('NEW', cleanNew(dirty)), true);
  assert.equal(payloadAccepted('NEW', cleanNew({})), true);
  assert.equal(payloadAccepted('CORRECTION', cleanCorrection({ closed: true })), true);
  assert.equal(payloadAccepted('NEW', JSON.parse(JSON.stringify(cleanNew(dirty)))), true, 'после JSON');

  const ok = cleanNew({ type: 'FUEL' });
  assert.equal(payloadAccepted('NEW', { ...ok, extra: 1 }), false, 'лишний ключ');
  assert.equal(payloadAccepted('NEW', { ...ok, secured: 'true' }), false, 'признак строкой');
  assert.equal(payloadAccepted('NEW', { ...ok, type: 'HOTEL' }), false);
  assert.equal(payloadAccepted('NEW', { ...ok, price: 'MAYBE' }), false);
  assert.equal(payloadAccepted('NEW', { ...ok, adr: 1 }), false);
  assert.equal(payloadAccepted('NEW', { ...ok, name: 'x'.repeat(121) }), false);
  assert.equal(payloadAccepted('NEW', { ...ok, comment: 'a\nb' }), false, 'управляющие знаки');
  assert.equal(payloadAccepted('NEW', { ...ok, facilities: ['WIFI', 'WIFI'] }), false);
  assert.equal(payloadAccepted('NEW', { ...ok, facilities: ['POOL'] }), false);
  assert.equal(payloadAccepted('NEW', { ...ok, capacity: 0 }), false);
  assert.equal(payloadAccepted('NEW', { ...ok, capacity: 10000 }), false);
  assert.equal(payloadAccepted('NEW', { ...ok, capacity: 2.5 }), false);
  assert.equal(payloadAccepted('NEW', []), false);
  assert.equal(payloadAccepted('CORRECTION', { ...cleanCorrection({ closed: true }), type: 'FUEL' }), false, 'type только у NEW');
  assert.equal(payloadAccepted('CORRECTION', cleanCorrection({})), false, 'пустое исправление');
  assert.equal(payloadAccepted('DELETE', {}), false);
});

test('путь фото: только своя папка, uuid и расширение картинки', () => {
  const driver = '0b5c1e9a-1234-4cde-8f00-123456789abc';
  const file = '9f1d2c3b-aaaa-4bbb-8ccc-0123456789ab';
  assert.equal(photoPathOk(driver, `${driver}/${file}.jpg`), true);
  assert.equal(photoPathOk(driver, `${driver}/${file}.webp`), true);
  assert.equal(photoPathOk(driver, `${driver}/../other/${file}.jpg`), false);
  assert.equal(photoPathOk(driver, `${driver}/${file}.svg`), false);
  assert.equal(photoPathOk(driver, `${driver}/x.jpg`), false);
  assert.equal(photoPathOk(driver, `${file}/${file}.jpg`), false, 'чужая папка');
});
