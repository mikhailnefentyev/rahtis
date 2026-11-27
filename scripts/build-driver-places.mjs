/**
 * Сборка data/driver-places/places.json из европейского набора стоянок
 * и OpenStreetMap. В базу ничего не пишет — загрузка отдельно,
 * `npm run places:import`.
 *
 * Выгрузки GeoNames (<CC>.txt) и ответы Overpass лежат вне репозитория:
 * их путь передаётся ключами.
 *
 *   node scripts/build-driver-places.mjs --geo DIR [--geo DIR…]
 *     --check BE,NL,AT,LU     пересобрать страны и сравнить с places.json
 *     --refresh               с --check: заменить расходящиеся записи собранными
 *     --add RO,FR             добавить страны из набора (id <cc>-tp-<строка>)
 *     --paid                  проставить paid по строкам цены
 *     --energy FILE.json      слить газ и зарядку (EnergySite[]; см. build.ts)
 *     --adr                   ADR по строкам, собранным вручную («ADR allowed»)
 *     --osm DIR --towns cities500.txt [--osm-date 27.11.2026]
 *                             газ, зарядка и ADR из ответов Overpass (*.json в DIR)
 *     --write                 записать places.json (без ключа — только отчёт)
 *
 * Правила — src/lib/driverPlaces/build.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  buildTpCountries,
  mergeEnergy,
  parseCsv,
  parseGeoNames,
  priceSaysPaid,
  textAdr,
} from '../src/lib/driverPlaces/build.ts';
import { applyOsm } from './driver-places-osm.mjs';

const args = process.argv.slice(2);
const many = (flag) => args.flatMap((a, i) => (a === flag ? [args[i + 1]] : []));
const one = (flag) => many(flag)[0];
const list = (flag) => (one(flag) ?? '').split(',').filter(Boolean);

const FILE = path.join('data', 'driver-places', 'places.json');
const CSV = path.join('data', 'driver-places', 'source', 'Грузовые стоянки Европы — обогащённая база.csv');

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
let places = data.places;

/* paid сразу после free: порядок ключей как в остальном файле. */
const ordered = (p) => {
  const out = {};
  for (const [k, v] of Object.entries(p)) {
    if (k === 'paid') continue;
    out[k] = v;
    if (k === 'free') out.paid = p.paid ?? false;
  }
  return out;
};

const geoDirs = many('--geo');
const towns = {};
const townsOf = (cc) => {
  if (towns[cc]) return towns[cc];
  for (const dir of geoDirs) {
    const f = path.join(dir, `${cc}.txt`);
    if (fs.existsSync(f)) return (towns[cc] = parseGeoNames(fs.readFileSync(f, 'utf8'), cc));
  }
  throw new Error(`Нет ${cc}.txt GeoNames в --geo`);
};

let rows = null;
const csvRows = () => (rows ??= parseCsv(fs.readFileSync(CSV, 'utf8')));

const check = list('--check');
if (check.length) {
  const own = (p) => check.includes(p.country) && p.id.includes('-tp-');
  const rest = places.filter((p) => !own(p));
  const want = places.filter(own);
  const townMap = Object.fromEntries(check.map((cc) => [cc, townsOf(cc)]));
  const built = buildTpCountries(csvRows(), check, rest, townMap);
  const strip = (p) => JSON.stringify({ ...p, paid: undefined });
  const byId = new Map(built.map((p) => [p.id, p]));
  let same = 0;
  const diff = [];
  for (const p of want) {
    const b = byId.get(p.id);
    if (b && strip(b) === strip(p)) same++;
    else diff.push(p.id);
  }
  const extra = built.filter((b) => !want.some((p) => p.id === b.id)).map((b) => b.id);
  console.log(`Сверка ${check.join(',')}: в файле ${want.length}, собрано ${built.length}, совпало ${same}.`);
  if (diff.length || extra.length) {
    console.log('Расходятся:', diff, 'лишние:', extra);
    /* --refresh: заменить расходящиеся записи пересобранными (исправления правил). */
    if (args.includes('--refresh') && !extra.length) {
      places = places.map((p) => (diff.includes(p.id) ? { ...byId.get(p.id), paid: p.paid } : p));
      console.log('Заменены пересобранными:', diff.length);
    } else process.exitCode = 1;
  }
}

const add = list('--add');
if (add.length) {
  const townMap = Object.fromEntries(add.map((cc) => [cc, townsOf(cc)]));
  const ids = new Set(places.map((p) => p.id));
  const built = buildTpCountries(csvRows(), add, places, townMap).filter((p) => !ids.has(p.id));
  const count = {};
  for (const p of built) count[p.country] = (count[p.country] ?? 0) + 1;
  console.log('Добавлено из набора:', count);
  places = [...places, ...built];
}

if (args.includes('--paid')) {
  places = places.map((p) => ({ ...p, paid: p.paid || priceSaysPaid(p) }));
}

if (args.includes('--adr')) {
  let n = 0;
  places = places.map((p) => {
    if (p.adr || !p.kinds.includes('PARKING')) return p;
    const adr = textAdr(p.details);
    if (adr) n++;
    return adr ? { ...p, adr } : p;
  });
  console.log('ADR по строкам описания:', n);
}

const osm = one('--osm');
if (osm) {
  places = applyOsm(places, { dir: osm, towns: one('--towns'), date: one('--osm-date') ?? '27.11.2026' });
}

const energy = one('--energy');
if (energy) {
  const sites = JSON.parse(fs.readFileSync(energy, 'utf8'));
  const r = mergeEnergy(places, sites);
  console.log(`Газ и зарядка: ${sites.length} мест, слито с имеющимися ${r.merged}, новых ${r.added}.`);
  places = r.places;
}

places = places.map(ordered);
const by = {};
for (const p of places) {
  const b = (by[p.country] ??= { all: 0, parking: 0, free: 0, paid: 0, gas: 0, charging: 0, adrOk: 0, adrNo: 0 });
  b.all++;
  if (p.kinds.includes('PARKING')) b.parking++;
  if (p.free) b.free++;
  if (p.paid) b.paid++;
  if (p.kinds.includes('GAS')) b.gas++;
  if (p.kinds.includes('CHARGING')) b.charging++;
  if (p.adr === 'ALLOWED') b.adrOk++;
  if (p.adr === 'NOT_ALLOWED') b.adrNo++;
}
console.table(by);
console.log('Всего точек:', places.length);

if (args.includes('--write')) {
  fs.writeFileSync(FILE, JSON.stringify({ ...data, places }, null, 1) + '\n');
  console.log('Записано:', FILE);
}
