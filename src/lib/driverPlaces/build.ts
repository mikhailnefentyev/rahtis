/**
 * Сборка точек водителя из европейского набора стоянок и из OpenStreetMap.
 *
 * Чистые функции без файлов и сети: их зовёт scripts/build-driver-places.mjs
 * и проверяет build.test.mjs. Правила те же, по которым 25–26.11.2026
 * собраны BE, NL, AT и LU (пересборка этих стран даёт те же записи —
 * проверка в скрипте, ключ --check).
 *
 * Без импортов: модуль грузится и из Next, и из node напрямую.
 */

export type LatLon = { lat: number; lon: number };

export type Detail = { k: string; fi: string; en: string };

/** Точка в data/driver-places/places.json. Поля после details необязательны. */
export type PlaceRecord = {
  id: string;
  country: string;
  kinds: string[];
  name_fi: string;
  name_en: string;
  network: string | null;
  address: string | null;
  lat: number;
  lon: number;
  approx: boolean;
  hours_fi: string | null;
  hours_en: string | null;
  phone: string | null;
  free: boolean;
  paid: boolean;
  secured: boolean;
  sauna: boolean;
  warning: boolean;
  details: Detail[];
  /* Газ и зарядка (27.11.2026). */
  fuels?: string[];
  charge_kw?: number | null;
  connectors?: string[];
  truck_bays?: number | null;
  website?: string | null;
  /* Опасные грузы: ALLOWED, NOT_ALLOWED; нет поля — неизвестно. */
  adr?: 'ALLOWED' | 'NOT_ALLOWED' | null;
  /* Партнёрская платная стоянка — позже, без смены схемы. */
  booking_url?: string | null;
  provider?: string | null;
};

export type Town = { name: string; lat: number; lon: number };

const R = 6371000;
const rad = (d: number) => (d * Math.PI) / 180;

/** Расстояние по большому кругу, метры. */
export function distM(a: LatLon, b: LatLon): number {
  const dl = rad(b.lat - a.lat);
  const dn = rad(b.lon - a.lon);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * CSV с «;» и кавычками. Часы работы в наборе бывают в кавычках с «;»
 * внутри («Mo-Fr 06:00-21:00; Sa …»): простой split сдвигал колонки.
 */
export function parseCsv(text: string): Record<string, string>[] {
  const src = text.replace(/^﻿/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ';') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [head, ...body] = rows;
  return body
    .filter((r) => r.length > 1 || r[0])
    .map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

/**
 * Населённые пункты из выгрузки GeoNames (<CC>.txt): класс P без
 * исторических, заброшенных, разрушенных и PPLX (части города).
 *
 * BE и NL собраны 25.11.2026 ещё с частями города (PPLX): для них
 * withSections — иначе пересборка переименовала бы 138 точек.
 */
export const GEONAMES_WITH_SECTIONS = ['BE', 'NL'];

export function parseGeoNames(text: string, country: string, withSections = GEONAMES_WITH_SECTIONS.includes(country)): Town[] {
  const skip = new Set(['PPLH', 'PPLQ', 'PPLW', ...(withSections ? [] : ['PPLX'])]);
  const out: Town[] = [];
  for (const line of text.split('\n')) {
    const f = line.split('\t');
    if (f[6] !== 'P' || f[8] !== country || skip.has(f[7])) continue;
    out.push({ name: f[1], lat: Number(f[4]), lon: Number(f[5]) });
  }
  return out;
}

/** Ближайший пункт и расстояние в целых километрах. */
export function nearestTown(towns: Town[], p: LatLon): { name: string; km: number } {
  let best: Town | null = null;
  let bd = Infinity;
  for (const t of towns) {
    if (Math.abs(t.lat - p.lat) > 0.3) continue;
    const d = distM(p, t);
    if (d < bd) {
      bd = d;
      best = t;
    }
  }
  if (!best) throw new Error(`Нет населённого пункта рядом с ${p.lat},${p.lon}`);
  return { name: best.name, km: Math.round(bd / 1000) };
}

const TYPE: Record<string, [string, string]> = {
  Parking: ['Rekkaparkki', 'Truck parking'],
  'Rest Area': ['Levähdysalue', 'Rest area'],
  'Parking / Rest Area': ['Levähdysalue', 'Rest area'],
  'Truck Stop / Rest Area': ['Rekkapysäkki', 'Truck stop'],
  'Fueling / Truck Stop': ['Rekkapysäkki', 'Truck stop'],
  Fueling: ['Tankkaus ja rekkaparkki', 'Fuel and truck parking'],
};
const CONF: Record<string, [string, string]> = { High: ['korkea', 'high'], Medium: ['keskitaso', 'medium'] };

/**
 * Код страны набора → наш. В наборе Греция — EL (код ЕС), у нас ISO — GR.
 */
export const CSV_COUNTRY: Record<string, string> = { EL: 'GR' };

/**
 * AT и LU собраны 26.11.2026 с адресом без расстояния («Linz», не
 * «Linz, 3 km»); остальные страны набора — с расстоянием от 2 км.
 */
export const ADDRESS_WITHOUT_KM = ['AT', 'LU'];

/** Одна строка набора → точка places.json. */
export function tpPlace(r: Record<string, string>, town: { name: string; km: number }): PlaceRecord {
  const country = CSV_COUNTRY[r.country] ?? r.country;
  const yes = (v: string) => v === 'yes';
  const kinds = new Set<string>();
  if (r.category.startsWith('Fueling') || yes(r.fuel)) kinds.add('FUEL');
  kinds.add('PARKING');
  if (yes(r.shower)) kinds.add('SHOWER');
  const brand = r.fuel_brand || null;
  const [tfi, ten] = TYPE[r.category] ?? TYPE.Parking;
  const fi: string[] = [];
  const en: string[] = [];
  const m = (d: string) => (d ? ` (${d} m)` : '');
  if (yes(r.fuel)) {
    fi.push(`Tankkaus${m(r.fuel_dist_m)}`);
    en.push(`Fuel${m(r.fuel_dist_m)}`);
  }
  if (yes(r.hgv_diesel)) {
    fi.push('rekkadiesel (raskaan kaluston pistooli)');
    en.push('HGV diesel pump');
  } else if (yes(r.diesel)) {
    fi.push('diesel');
    en.push('diesel');
  }
  if (yes(r.adblue)) {
    fi.push('AdBlue');
    en.push('AdBlue');
  }
  if (yes(r.shower)) {
    fi.push(`suihku${m(r.shower_dist_m)}`);
    en.push(`shower${m(r.shower_dist_m)}`);
  }
  /* В наборе бывает hgv_capacity=yes — это не число мест. */
  if (/^\d+$/.test(r.hgv_capacity)) {
    fi.push(`${r.hgv_capacity} rekkapaikkaa`);
    en.push(`${r.hgv_capacity} truck spaces`);
  }
  if (r.shower === 'no' && fi.length === 0) {
    fi.push('Ei suihkua');
    en.push('No shower');
  }
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const [cfi, cen] = CONF[r.truck_parking_confidence];
  const osm = fi.length > 0;
  const details: Detail[] = [];
  if (osm) details.push({ k: 'facilities', fi: cap(fi.join(', ')), en: cap(en.join(', ')) });
  details.push(
    osm
      ? {
          k: 'notes',
          fi: `Lähde: EU:n rekkapysäköintiaineisto, palvelut OpenStreetMapista (10/2026). Luotettavuus ${cfi}. Hintaa ja vartiointia ei ole tarkistettu.`,
          en: `Source: EU truck parking dataset, facilities from OpenStreetMap (10/2026). Confidence ${cen}. Price and security not verified.`,
        }
      : {
          k: 'notes',
          fi: `Lähde: EU:n rekkapysäköintiaineisto. Luotettavuus ${cfi}. Palveluita (suihku, vartiointi, hinta) ei ole tarkistettu.`,
          en: `Source: EU truck parking dataset. Confidence ${cen}. Facilities (shower, security, price) not verified.`,
        },
  );
  const hours = r.open_24_7 === 'yes' || r.opening_hours === '24/7' ? '24/7' : null;
  return {
    id: `${country.toLowerCase()}-tp-${r.id}`,
    country,
    kinds: ['FUEL', 'PARKING', 'SHOWER'].filter((k) => kinds.has(k)),
    name_fi: `${brand ?? tfi} · ${town.name}`,
    name_en: `${brand ?? ten} · ${town.name}`,
    network: brand,
    address: town.km >= 2 && !ADDRESS_WITHOUT_KM.includes(country) ? `${town.name}, ${town.km} km` : town.name,
    lat: Number(r.lat),
    lon: Number(r.lon),
    approx: false,
    hours_fi: hours,
    hours_en: hours,
    phone: null,
    /* В наборе нет колонок платы — ни «бесплатно», ни «платно» (неизвестно). */
    free: false,
    paid: false,
    secured: false,
    sauna: false,
    warning: false,
    details,
  };
}

/**
 * Точки стран из набора: высокая и средняя достоверность, по возрастанию
 * номера строки; точка ближе 150 м к уже имеющейся (или к добавленной
 * раньше) — дубль и пропускается.
 */
export function buildTpCountries(
  rows: Record<string, string>[],
  countries: string[],
  existing: LatLon[],
  towns: Record<string, Town[]>,
): PlaceRecord[] {
  const want = new Set(countries);
  const picked = rows
    .filter((r) => want.has(CSV_COUNTRY[r.country] ?? r.country) && r.truck_parking_confidence in CONF)
    .sort((a, b) => Number(a.id) - Number(b.id));
  const out: PlaceRecord[] = [];
  /* Сетка ~0,01°: сравниваются только соседние клетки, иначе 6 000 × 12 000. */
  const grid = new Map<string, LatLon[]>();
  const cell = (p: LatLon) => `${Math.floor(p.lat * 100)}:${Math.floor(p.lon * 100)}`;
  const put = (p: LatLon) => {
    const k = cell(p);
    const list = grid.get(k);
    if (list) list.push(p);
    else grid.set(k, [p]);
  };
  const near = (p: LatLon) => {
    const la = Math.floor(p.lat * 100);
    const lo = Math.floor(p.lon * 100);
    for (let i = -1; i <= 1; i++)
      for (let j = -3; j <= 3; j++)
        for (const q of grid.get(`${la + i}:${lo + j}`) ?? []) if (distM(q, p) < 150) return true;
    return false;
  };
  existing.forEach(put);
  for (const r of picked) {
    const p = { lat: Number(r.lat), lon: Number(r.lon) };
    if (near(p)) continue;
    const country = CSV_COUNTRY[r.country] ?? r.country;
    const town = nearestTown(towns[country], p);
    const place = tpPlace(r, town);
    out.push(place);
    put(p);
  }
  return out;
}

/* ── Платная стоянка ─────────────────────────────────────────────── */

/**
 * Платная ли стоянка по строке цены, которую уже собрали вручную.
 *
 * true — за стоянку берут деньги (тариф, «paid», цена в валюте); false —
 * ничего не сказано о плате за саму стоянку («Not known», цена душа,
 * «Free»). Не угадываем: без строки цены у стоянки плата неизвестна.
 */
export function priceSaysPaid(place: Pick<PlaceRecord, 'kinds' | 'details'> & { free?: boolean }): boolean {
  if (!place.kinds.includes('PARKING')) return false;
  const prices = place.details
    .filter((d) => d.k === 'price')
    .map((d) => d.en.toLowerCase())
    /* Строки про душ, туалет, сауну, еду и «включено в стоянку» — не о плате за стоянку. */
    .filter((en) => !/^(premium )?(shower|toilet|sauna)|food is paid|^included\b|^not known$|^free( with card| shower)?$/.test(en));
  if (prices.length === 0) return false;
  /*
   * У бесплатной стоянки плата — только явная: по выходным, «потом»,
   * тариф или сумма. «Paid, price not known» рядом с «Free» — о чём-то
   * другом (душ), такое не считаем.
   */
  const strong = /weekend|then|tariff|per (hour|day|night|week|24 h)|€\s?\d|\d\s?€|\bsek\b|\bdkk\b|\bnok\b/;
  return prices.some((en) =>
    place.free ? strong.test(en) : strong.test(en) || /\b(paid|booking|pay via|price)\b/.test(en) || /\d/.test(en),
  );
}

/* ── Газ и зарядка ───────────────────────────────────────────────── */

/** Кандидат из OSM или списка оператора. */
export type EnergySite = {
  /** Источник и номер: «osm:n123», «milence:…». */
  ref: string;
  country: string;
  lat: number;
  lon: number;
  kinds: Array<'GAS' | 'CHARGING' | 'FUEL'>;
  fuels: string[];
  name: string | null;
  operator: string | null;
  town: { name: string; km: number };
  hours: string | null;
  charge_kw: number | null;
  connectors: string[];
  truck_bays: number | null;
  website: string | null;
  /** «OpenStreetMap 27.11.2026» — пишется в примечание точки. */
  source: { fi: string; en: string };
};

const FUEL_NAME: Record<string, string> = {
  LNG: 'LNG',
  BIO_LNG: 'bio-LNG',
  CNG: 'CNG',
  BIOGAS: 'CBG (biokaasu)',
  HVO100: 'HVO100',
};
const FUEL_NAME_EN: Record<string, string> = { ...FUEL_NAME, BIOGAS: 'CBG (biogas)' };

/** Строки карточки о газе и зарядке (по полям точки), на двух языках. */
export function energyRows(e: {
  fuels: string[];
  charging: boolean;
  charge_kw: number | null;
  connectors: string[];
  truck_bays: number | null;
}): Detail[] {
  const out: Detail[] = [];
  if (e.fuels.length) {
    out.push({
      k: 'fuels',
      fi: e.fuels.map((f) => FUEL_NAME[f] ?? f).join(', '),
      en: e.fuels.map((f) => FUEL_NAME_EN[f] ?? f).join(', '),
    });
  }
  if (e.charging) {
    const parts = [e.charge_kw ? `${e.charge_kw} kW` : null, e.connectors.length ? e.connectors.join(', ') : null];
    const fi = [...parts, e.truck_bays ? `${e.truck_bays} rekkapaikkaa` : null].filter(Boolean).join(' · ');
    const en = [...parts, e.truck_bays ? `${e.truck_bays} truck bays` : null].filter(Boolean).join(' · ');
    if (fi) out.push({ k: 'charging', fi, en });
  }
  return out;
}

const sourceRow = (s: EnergySite): Detail => ({ k: 'notes', fi: `Lähde: ${s.source.fi}.`, en: `Source: ${s.source.en}.` });

const unique = <T,>(xs: T[]) => [...new Set(xs)];

/**
 * Газ и зарядка в справочник.
 *
 * Та же станция в пределах 150 м (ближайшая точка) — дополняется:
 * вид, топливо, мощность, разъёмы и строки карточки, без дубля. Иначе —
 * новая точка с id `<cc>-<источник>-<номер>`. Две записи одного места из
 * разных источников (OSM и список оператора) сливаются так же.
 */
export function mergeEnergy(places: PlaceRecord[], sites: EnergySite[], radiusM = 150): {
  places: PlaceRecord[];
  merged: number;
  added: number;
} {
  const out = places.map((p) => ({ ...p }));
  let merged = 0;
  let added = 0;
  for (const s of sites) {
    let best: PlaceRecord | null = null;
    let bd = Infinity;
    for (const p of out) {
      if (Math.abs(p.lat - s.lat) > 0.01) continue;
      const d = distM(p, s);
      if (d < radiusM && d < bd) {
        bd = d;
        best = p;
      }
    }
    if (best) {
      merged++;
      best.kinds = unique([...best.kinds, ...s.kinds]);
      best.fuels = unique([...(best.fuels ?? []), ...s.fuels]);
      best.connectors = unique([...(best.connectors ?? []), ...s.connectors]);
      best.charge_kw = Math.max(best.charge_kw ?? 0, s.charge_kw ?? 0) || null;
      best.truck_bays = best.truck_bays ?? s.truck_bays;
      best.website = best.website ?? s.website;
      best.network = best.network ?? s.operator;
      if (!best.hours_fi && s.hours) {
        best.hours_fi = s.hours;
        best.hours_en = s.hours;
      }
      const rows = energyRows({
        fuels: best.fuels,
        charging: best.kinds.includes('CHARGING'),
        charge_kw: best.charge_kw,
        connectors: best.connectors,
        truck_bays: best.truck_bays ?? null,
      });
      const note = sourceRow(s);
      best.details = [
        ...best.details.filter((d) => d.k !== 'fuels' && d.k !== 'charging'),
        ...rows,
        ...(best.details.some((d) => d.k === 'notes' && d.en === note.en) ? [] : [note]),
      ];
      continue;
    }
    added++;
    const [src, num] = s.ref.split(':');
    const brand = s.operator ?? null;
    const label = s.kinds.includes('CHARGING')
      ? ['Rekkalataus', 'Truck charging']
      : ['Kaasutankkaus', 'Gas station'];
    const title = (l: string) => s.name ?? `${brand ?? l} · ${s.town.name}`;
    out.push({
      id: `${s.country.toLowerCase()}-${src}-${num}`,
      country: s.country,
      kinds: unique(s.kinds),
      name_fi: title(label[0]),
      name_en: title(label[1]),
      network: brand,
      address: s.town.km >= 2 ? `${s.town.name}, ${s.town.km} km` : s.town.name,
      lat: s.lat,
      lon: s.lon,
      approx: false,
      hours_fi: s.hours,
      hours_en: s.hours,
      phone: null,
      free: false,
      paid: false,
      secured: false,
      sauna: false,
      warning: false,
      details: [
        ...energyRows({
          fuels: s.fuels,
          charging: s.kinds.includes('CHARGING'),
          charge_kw: s.charge_kw,
          connectors: s.connectors,
          truck_bays: s.truck_bays,
        }),
        sourceRow(s),
      ],
      fuels: s.fuels,
      charge_kw: s.charge_kw,
      connectors: s.connectors,
      truck_bays: s.truck_bays,
      website: s.website,
    });
  }
  return { places: out, merged, added };
}

/* ── OpenStreetMap: газ, зарядка, ADR ────────────────────────────── */

export type OsmElement = {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags: Record<string, string>;
};

const YES = /^(yes|designated)$/;

/** Наибольшая мощность разъёмов, кВт: «350 kW», «150kW», «400000 W». */
export function maxKw(tags: Record<string, string>): number | null {
  let best = 0;
  for (const [k, v] of Object.entries(tags)) {
    if (!/^socket:[a-z0-9_]+:output$/.test(k)) continue;
    for (const part of v.split(/[;,]/)) {
      const m = part.trim().match(/^(\d+(?:\.\d+)?)\s*(kw|w|mw)?$/i);
      if (!m) continue;
      const unit = (m[2] ?? 'kw').toLowerCase();
      const kw = unit === 'w' ? Number(m[1]) / 1000 : unit === 'mw' ? Number(m[1]) * 1000 : Number(m[1]);
      if (kw > best) best = kw;
    }
  }
  return best > 0 ? Math.round(best) : null;
}

/**
 * Годится ли место для грузовика и что в нём есть.
 *
 * Зарядка — только с допуском грузовиков (hgv=yes/designated) и мощная
 * (MCS или от 150 кВт): муниципальные AC-розетки 22 кВт с hgv=yes
 * грузовику не помогут. Milence — сеть только для грузовиков.
 * CNG и биогаз — только где грузовику можно (hgv=yes/designated или
 * отдельная колонка HGV diesel); LNG и bio-LNG — топливо грузовиков,
 * берётся, если грузовикам не запрещено. HVO100 — только с допуском
 * грузовиков. Остальное не берём: не угадываем.
 */
export function osmEnergy(tags: Record<string, string>): {
  kinds: Array<'GAS' | 'CHARGING' | 'FUEL'>;
  fuels: string[];
  charge_kw: number | null;
  connectors: string[];
} | null {
  const hgv = YES.test(tags.hgv ?? '');
  const hgvNo = tags.hgv === 'no';
  const hgvLane = tags['fuel:HGV_diesel'] === 'yes';
  if (tags.amenity === 'charging_station') {
    const kw = maxKw(tags);
    const mcs = Boolean(tags['socket:mcs']) && tags['socket:mcs'] !== 'no';
    const milence = /milence/i.test(`${tags.operator ?? ''} ${tags.brand ?? ''} ${tags.network ?? ''} ${tags.name ?? ''}`);
    if (hgvNo) return null;
    if (!(milence || mcs || (hgv && (kw ?? 0) >= 150))) return null;
    const connectors = [
      ...(mcs ? ['MCS'] : []),
      ...(tags['socket:type2_combo'] && tags['socket:type2_combo'] !== 'no' ? ['CCS2'] : []),
    ];
    return { kinds: ['CHARGING'], fuels: [], charge_kw: kw, connectors };
  }
  if (tags.amenity !== 'fuel' || hgvNo) return null;
  const y = (k: string) => tags[k] === 'yes';
  const fuels: string[] = [];
  if (y('fuel:lng')) fuels.push('LNG');
  if (y('fuel:lbm') || y('fuel:bio_lng') || y('fuel:biolng')) fuels.push('BIO_LNG');
  const truckOk = hgv || hgvLane || fuels.length > 0;
  if (y('fuel:cng') && truckOk) fuels.push('CNG');
  if (y('fuel:biogas') && truckOk) fuels.push('BIOGAS');
  const gas = fuels.length > 0;
  if (y('fuel:HVO100') && (hgv || hgvLane || gas)) fuels.push('HVO100');
  if (fuels.length === 0) return null;
  const kinds: Array<'GAS' | 'FUEL'> = [];
  if (gas) kinds.push('GAS');
  if (y('fuel:diesel') || y('fuel:HGV_diesel') || fuels.includes('HVO100')) kinds.push('FUEL');
  return { kinds, fuels, charge_kw: null, connectors: [] };
}

/** Места на грузовик: capacity:hgv, иначе capacity у площадки только для грузовиков. */
export function truckBays(tags: Record<string, string>): number | null {
  const raw = tags['capacity:hgv'] ?? (tags.hgv === 'designated' ? tags.capacity : undefined);
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 && n <= 1000 ? n : null;
}

/** ADR по тегам стоянки OSM: hazmat, hazmat:hgv, hgv:hazmat. */
export function osmAdr(tags: Record<string, string>): 'ALLOWED' | 'NOT_ALLOWED' | null {
  for (const key of ['hazmat:hgv', 'hgv:hazmat', 'hazmat']) {
    const v = tags[key];
    if (!v) continue;
    if (/^(yes|designated|permissive)$/.test(v)) return 'ALLOWED';
    if (v === 'no') return 'NOT_ALLOWED';
  }
  return null;
}

/** ADR из строк, собранных вручную: «ADR allowed» / «no ADR». */
export function textAdr(details: Detail[]): 'ALLOWED' | 'NOT_ALLOWED' | null {
  const text = details.map((d) => d.en).join(' ');
  if (/\b(no ADR|ADR (is )?(not allowed|prohibited|forbidden|not accepted))\b/i.test(text)) return 'NOT_ALLOWED';
  if (/\bADR (is )?(allowed|accepted|permitted)\b/i.test(text)) return 'ALLOWED';
  return null;
}

/** Сайт только http(s) — как ограничение driver_places.website. */
export function cleanWebsite(v: string | undefined): string | null {
  const s = (v ?? '').trim().split(/[;\s]/)[0];
  return /^https?:\/\/[^\s]+$/i.test(s) && s.length <= 300 ? s : null;
}

/** Часы для карточки: «24/7» или строка OSM, если короткая. */
export function cleanHours(v: string | undefined): string | null {
  const s = (v ?? '').trim();
  return s && s.length <= 80 ? s : null;
}
