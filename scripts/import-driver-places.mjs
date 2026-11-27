/**
 * Загрузка справочника для водителя: заправки, стоянки, душ, сервис.
 *
 * Источник правды — data/driver-places/places.json. Файл собран из таблиц
 * data/driver-places/source/*.xlsx (исследование от 22.09.2026):
 * координаты получены из адресов через TomTom и проверены, тексты
 * переведены на финский и английский. Чтобы поправить точку, правят
 * places.json и запускают скрипт снова.
 *
 * Загрузка идемпотентна: точки обновляются по id, исчезнувшие из файла
 * удаляются. Нужен служебный ключ: таблица закрыта от записи всем, кроме
 * него.
 *
 *   npm run places:import
 */
import fs from 'node:fs';
import path from 'node:path';
import { planImport } from '../src/lib/driverPlaces/importPlan.ts';

for (const file of ['.env.local', '.env']) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error('Нет NEXT_PUBLIC_SUPABASE_URL или SUPABASE_SECRET_KEY в .env.local.');
  process.exit(1);
}

const file = path.join('data', 'driver-places', 'places.json');
const { places } = JSON.parse(fs.readFileSync(file, 'utf8'));

const { createClient } = await import('@supabase/supabase-js');
const db = createClient(url, key, { auth: { persistSession: false } });

/*
 * Необязательные поля (газ, зарядка, ADR, партнёр) в файле есть не у
 * всех точек: в пачке upsert у всех строк должны быть одни колонки,
 * иначе пропущенное станет NULL вместо значения по умолчанию.
 */
const DEFAULTS = {
  paid: false,
  provider: null,
  booking_url: null,
  fuels: [],
  charge_kw: null,
  connectors: [],
  truck_bays: null,
  website: null,
  adr: null,
};
const rows = places.map((p) => ({ ...DEFAULTS, ...p, updated_at: new Date().toISOString() }));

/*
 * Только свои точки (source = DATASET): опубликованные из предложений
 * водителей и партнёрские не перезаписываются и не удаляются.
 */
const existing = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from('driver_places').select('id, source').order('id').range(from, from + 999);
  if (error) {
    console.error('Список точек не прочитан:', error.message);
    process.exit(1);
  }
  existing.push(...data);
  if (data.length < 1000) break;
}
const plan = planImport(rows, existing);

for (let i = 0; i < plan.upsert.length; i += 200) {
  const { error } = await db.from('driver_places').upsert(plan.upsert.slice(i, i + 200), { onConflict: 'id' });
  if (error) {
    console.error('Загрузка не прошла:', error.message);
    process.exit(1);
  }
}

for (let i = 0; i < plan.remove.length; i += 200) {
  const { error } = await db.from('driver_places').delete().eq('source', 'DATASET').in('id', plan.remove.slice(i, i + 200));
  if (error) {
    console.error('Лишние точки не удалены:', error.message);
    process.exit(1);
  }
}

console.log(
  `Точек загружено: ${plan.upsert.length}, удалено устаревших: ${plan.remove.length}, пропущено (точки водителей и партнёров с тем же id): ${plan.skipped.length}.`,
);
