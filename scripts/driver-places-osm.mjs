/**
 * Газ, зарядка для грузовиков и ADR стоянок из ответов Overpass
 * (OpenStreetMap) — шаг scripts/build-driver-places.mjs (--osm).
 *
 * Страна и ближайший пункт — по GeoNames cities500 (пункты от 500
 * жителей). Правила отбора — osmEnergy/osmAdr в src/lib/driverPlaces/build.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  cleanHours,
  cleanWebsite,
  distM,
  mergeEnergy,
  osmAdr,
  osmEnergy,
  truckBays,
} from '../src/lib/driverPlaces/build.ts';

/* Страны карты (ограничение driver_places_country_check). */
export const MAP_COUNTRIES = new Set([
  'FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL', 'AT', 'LU', 'CZ',
  'FR', 'ES', 'IT', 'GR', 'BG', 'HR', 'SI', 'HU', 'RS', 'BA', 'ME', 'MK', 'AL', 'XK',
  'PT', 'IE', 'CY', 'MT', 'SK',
]);

/* Соседи, чтобы точку у границы не приписать стране карты по ошибке. */
const NEIGHBOURS = new Set(['CH', 'SK', 'UA', 'MD', 'TR', 'BY', 'RU', 'GB', 'IE', 'PT', 'AD', 'MC', 'SM', 'LI', 'VA', 'GI', 'CY', 'IS']);

function townIndex(file) {
  const grid = new Map();
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const f = line.split('\t');
    if (f.length < 9 || !(MAP_COUNTRIES.has(f[8]) || NEIGHBOURS.has(f[8]))) continue;
    const t = { name: f[1], lat: Number(f[4]), lon: Number(f[5]), cc: f[8] };
    const k = `${Math.floor(t.lat * 2)}:${Math.floor(t.lon * 2)}`;
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(t);
  }
  return (p) => {
    let best = null;
    let bd = Infinity;
    const la = Math.floor(p.lat * 2);
    const lo = Math.floor(p.lon * 2);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const t of grid.get(`${la + i}:${lo + j}`) ?? []) {
          const d = distM(p, t);
          if (d < bd) {
            bd = d;
            best = t;
          }
        }
    return best ? { ...best, km: Math.round(bd / 1000) } : null;
  };
}

const round6 = (x) => Math.round(x * 1e6) / 1e6;

export function applyOsm(places, { dir, towns, date }) {
  const [d, mo, y] = date.split('.');
  const enDate = new Date(`${y}-${mo}-${d}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const source = { fi: `OpenStreetMap (haettu ${date})`, en: `OpenStreetMap (retrieved ${enDate})` };
  const nearestCity = townIndex(towns);

  const elements = new Map();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    for (const el of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).elements ?? []) {
      elements.set(`${el.type[0]}${el.id}`, el);
    }
  }

  const sites = [];
  const adrPoints = [];
  const outside = {};
  for (const [ref, el] of [...elements].sort(([a], [b]) => a.localeCompare(b))) {
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (lat == null || lon == null) continue;
    const city = nearestCity({ lat, lon });
    if (!city || city.km > 40 || !MAP_COUNTRIES.has(city.cc)) {
      const k = city?.cc ?? '?';
      outside[k] = (outside[k] ?? 0) + 1;
      continue;
    }
    const t = el.tags ?? {};
    if (t.amenity === 'parking') {
      const adr = osmAdr(t);
      if (adr) adrPoints.push({ ref, lat, lon, adr, cc: city.cc, town: city, tags: t });
      continue;
    }
    const e = osmEnergy(t);
    if (!e) continue;
    sites.push({
      ref: `osm:${ref}`,
      country: city.cc,
      lat: round6(lat),
      lon: round6(lon),
      kinds: e.kinds,
      fuels: e.fuels,
      name: (t.name ?? '').trim().slice(0, 100) || null,
      operator: (t.brand ?? t.operator ?? t.network ?? '').trim().slice(0, 80) || null,
      town: { name: city.name, km: city.km },
      hours: cleanHours(t.opening_hours),
      charge_kw: e.charge_kw,
      connectors: e.connectors,
      truck_bays: truckBays(t),
      website: cleanWebsite(t.website ?? t['contact:website']),
      source,
    });
  }
  console.log('OSM вне стран карты (пропущено):', outside);

  const r = mergeEnergy(places, sites);
  console.log(`Газ и зарядка OSM: ${sites.length} мест, слито с имеющимися ${r.merged}, новых ${r.added}.`);
  const out = r.places;

  /* ADR: к ближайшей стоянке в пределах 150 м; вне справочника — только стоянка для грузовиков. */
  let merged = 0;
  let added = 0;
  for (const a of adrPoints) {
    let best = null;
    let bd = 150;
    for (const p of out) {
      if (Math.abs(p.lat - a.lat) > 0.01 || !p.kinds.includes('PARKING')) continue;
      const dd = distM(p, a);
      if (dd < bd) {
        bd = dd;
        best = p;
      }
    }
    if (best) {
      if (!best.adr) {
        best.adr = a.adr;
        merged++;
      }
      continue;
    }
    if (!/^(yes|designated)$/.test(a.tags.hgv ?? '')) continue;
    added++;
    const name = (a.tags.name ?? '').trim().slice(0, 100);
    const hours = cleanHours(a.tags.opening_hours);
    out.push({
      id: `${a.cc.toLowerCase()}-osm-${a.ref}`,
      country: a.cc,
      kinds: ['PARKING'],
      name_fi: name || `Rekkaparkki · ${a.town.name}`,
      name_en: name || `Truck parking · ${a.town.name}`,
      network: null,
      address: a.town.km >= 2 ? `${a.town.name}, ${a.town.km} km` : a.town.name,
      lat: round6(a.lat),
      lon: round6(a.lon),
      approx: false,
      hours_fi: hours,
      hours_en: hours,
      phone: null,
      free: a.tags.fee === 'no',
      paid: a.tags.fee === 'yes',
      secured: false,
      sauna: false,
      warning: false,
      details: [{ k: 'notes', fi: `Lähde: ${source.fi}.`, en: `Source: ${source.en}.` }],
      adr: a.adr,
    });
  }
  console.log(`ADR из OSM: ${adrPoints.length} стоянок, отмечено у имеющихся ${merged}, новых стоянок для грузовиков ${added}.`);
  return out;
}
