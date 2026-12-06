import 'server-only';

import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Удаление фото рейсов старше срока хранения (24 месяца, политика 8.4).
 *
 * Кого удалять, решает база (retention_photo_candidates): фото погрузки,
 * выгрузки и повреждений закрытых рейсов без открытой претензии. CMR
 * сюда не попадает — это бухгалтерский документ, у него шесть лет.
 *
 * Сначала файлы, потом строки. Если хранилище ответило ошибкой, строки
 * остаются, и следующий запуск попробует снова. Если без ошибки — строки
 * пакета удаляются все: файла, которого уже не было, хранилище в ответе
 * не вернёт, но ссылаться такой строке всё равно не на что.
 */

export type PhotoRetentionResult = { candidates: number; removed: number; errors: string[] };

const BATCH = 500;
/* Не больше двух тысяч за запуск: маршрут должен уложиться в таймаут pg_net. */
const MAX_ROUNDS = 4;

export async function purgeExpiredTripPhotos(): Promise<PhotoRetentionResult> {
  const admin = createAdminClient();
  const result: PhotoRetentionResult = { candidates: 0, removed: 0, errors: [] };

  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const { data: rows, error } = await admin.rpc('retention_photo_candidates', { p_limit: BATCH });
    if (error) {
      result.errors.push(error.message);
      break;
    }
    if (!rows || rows.length === 0) break;
    result.candidates += rows.length;

    const { error: storageError } = await admin.storage.from('trip-docs').remove(rows.map((row) => row.storage_path));
    if (storageError) {
      result.errors.push(storageError.message);
      break;
    }

    const { error: deleteError } = await admin
      .from('order_documents')
      .delete()
      .in(
        'id',
        rows.map((row) => row.id),
      );
    if (deleteError) {
      result.errors.push(deleteError.message);
      break;
    }
    result.removed += rows.length;

    if (rows.length < BATCH) break;
  }

  return result;
}

/**
 * Заправки и месячные отчёты старше 24 месяцев (политика 8.4): сначала
 * фото чеков и файлы отчётов в fuel-docs, потом строки. Тот же порядок и
 * те же пределы, что у фото рейсов.
 */
export async function purgeExpiredFuel(): Promise<PhotoRetentionResult> {
  const admin = createAdminClient();
  const result: PhotoRetentionResult = { candidates: 0, removed: 0, errors: [] };

  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const { data: rows, error } = await admin.rpc('retention_fuel_candidates', { p_limit: BATCH });
    if (error) {
      result.errors.push(error.message);
      break;
    }
    if (!rows || rows.length === 0) break;
    result.candidates += rows.length;

    /* Одно фото чека на несколько строк заправки (дизель + AdBlue): путь удаляется один раз. */
    const paths = [...new Set(rows.map((row) => row.storage_path).filter((path): path is string => Boolean(path)))];
    if (paths.length > 0) {
      const { error: storageError } = await admin.storage.from('fuel-docs').remove(paths);
      if (storageError) {
        result.errors.push(storageError.message);
        break;
      }
    }

    const entries = rows.filter((row) => row.kind === 'ENTRY').map((row) => row.id);
    const imports = rows.filter((row) => row.kind === 'IMPORT').map((row) => row.id);
    const [{ error: entriesError }, { error: importsError }] = await Promise.all([
      entries.length ? admin.from('fuel_entries').delete().in('id', entries) : Promise.resolve({ error: null }),
      imports.length ? admin.from('fuel_imports').delete().in('id', imports) : Promise.resolve({ error: null }),
    ]);
    if (entriesError || importsError) {
      result.errors.push((entriesError ?? importsError)!.message);
      break;
    }
    result.removed += rows.length;

    if (rows.length < BATCH) break;
  }

  return result;
}

/**
 * Закрытые дефекты машин старше 24 месяцев с закрытия: сначала фото в
 * fleet-docs, потом строки. Открытые не трогаются — они ещё не исправлены.
 */
export async function purgeExpiredDefects(): Promise<PhotoRetentionResult> {
  const admin = createAdminClient();
  const result: PhotoRetentionResult = { candidates: 0, removed: 0, errors: [] };

  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const { data: rows, error } = await admin.rpc('retention_defect_candidates', { p_limit: BATCH });
    if (error) {
      result.errors.push(error.message);
      break;
    }
    if (!rows || rows.length === 0) break;
    result.candidates += rows.length;

    const paths = rows.map((row) => row.storage_path).filter((path): path is string => Boolean(path));
    if (paths.length > 0) {
      const { error: storageError } = await admin.storage.from('fleet-docs').remove(paths);
      if (storageError) {
        result.errors.push(storageError.message);
        break;
      }
    }

    const { error: deleteError } = await admin.from('vehicle_defects').delete().in('id', rows.map((row) => row.id));
    if (deleteError) {
      result.errors.push(deleteError.message);
      break;
    }
    result.removed += rows.length;

    if (rows.length < BATCH) break;
  }

  return result;
}

/**
 * Файлы fleet-docs без строки: документы удалённой машины (строки ушли
 * каскадом), фото дефекта, который так и не записался, оборванная
 * загрузка. Кого — решает база (retention_fleet_orphans), с сутками
 * запаса на загрузки в пути.
 */
export async function purgeFleetOrphans(): Promise<PhotoRetentionResult> {
  const admin = createAdminClient();
  const result: PhotoRetentionResult = { candidates: 0, removed: 0, errors: [] };

  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const { data: rows, error } = await admin.rpc('retention_fleet_orphans', { p_limit: BATCH });
    if (error) {
      result.errors.push(error.message);
      break;
    }
    if (!rows || rows.length === 0) break;
    result.candidates += rows.length;

    const { error: storageError } = await admin.storage.from('fleet-docs').remove(rows.map((row) => row.name));
    if (storageError) {
      result.errors.push(storageError.message);
      break;
    }
    result.removed += rows.length;
    if (rows.length < BATCH) break;
  }

  return result;
}

/**
 * Осмотры машин водителями старше 24 месяцев (политика, «Kaluston huolto ja
 * vikailmoitukset»). Файлов у осмотра нет — удаляет сама база пачкой.
 */
export async function purgeOldInspections(): Promise<{ removed: number; errors: string[] }> {
  const { data, error } = await createAdminClient().rpc('retention_purge_inspections', { p_limit: 2000 });
  return { removed: data ?? 0, errors: error ? [error.message] : [] };
}

/**
 * Слова водителей о свободном месте и фото кузова — 90 дней с сообщения
 * (решение владельца 24.11.2026, политика 8.4). Сначала фото в
 * fleet-docs/{компания}/space/, потом строки — тот же порядок и те же
 * пределы, что у фото рейсов. Строки без фото, а также всё, что этот
 * маршрут не успел, удаляет сама база (app.purge_driver_space_reports,
 * cron); фото таких строк потом убирает purgeFleetOrphans.
 */
export async function purgeOldSpaceReports(): Promise<PhotoRetentionResult> {
  const admin = createAdminClient();
  const result: PhotoRetentionResult = { candidates: 0, removed: 0, errors: [] };

  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const { data: rows, error } = await admin.rpc('retention_space_report_candidates', { p_limit: BATCH });
    if (error) {
      result.errors.push(error.message);
      break;
    }
    if (!rows || rows.length === 0) break;
    result.candidates += rows.length;

    const { error: storageError } = await admin.storage.from('fleet-docs').remove(rows.map((row) => row.photo_path));
    if (storageError) {
      result.errors.push(storageError.message);
      break;
    }

    const { error: deleteError } = await admin.from('driver_space_reports').delete().in('id', rows.map((row) => row.id));
    if (deleteError) {
      result.errors.push(deleteError.message);
      break;
    }
    result.removed += rows.length;

    if (rows.length < BATCH) break;
  }

  return result;
}

/**
 * Расходы водителей с фото чеков — 24 месяца с даты расхода (решение
 * владельца 07.12.2026, политика 2.33 и 8.4). Чеки лежат в
 * fuel-docs/{компания}/expenses/. Копия суммы в vehicle_costs — учёт
 * затрат машины перевозчика без чека — остаётся.
 */
export async function purgeExpiredExpenses(): Promise<PhotoRetentionResult> {
  const admin = createAdminClient();
  const result: PhotoRetentionResult = { candidates: 0, removed: 0, errors: [] };

  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const { data: rows, error } = await admin.rpc('retention_expense_candidates', { p_limit: BATCH });
    if (error) {
      result.errors.push(error.message);
      break;
    }
    if (!rows || rows.length === 0) break;
    result.candidates += rows.length;

    const paths = rows.map((row) => row.storage_path).filter((path): path is string => Boolean(path));
    if (paths.length > 0) {
      const { error: storageError } = await admin.storage.from('fuel-docs').remove(paths);
      if (storageError) {
        result.errors.push(storageError.message);
        break;
      }
    }

    const { error: deleteError } = await admin.from('driver_expenses').delete().in('id', rows.map((row) => row.id));
    if (deleteError) {
      result.errors.push(deleteError.message);
      break;
    }
    result.removed += rows.length;

    if (rows.length < BATCH) break;
  }

  return result;
}

/**
 * Отчёты об авариях и «чуть не случилось» с фото — шесть лет с конца года
 * события (решение владельца 07.12.2026, политика 2.34 и 8.4): как
 * документы рейса, нужны страховой и в спорах. Фото — в incident-docs.
 */
export async function purgeExpiredIncidents(): Promise<PhotoRetentionResult> {
  const admin = createAdminClient();
  const result: PhotoRetentionResult = { candidates: 0, removed: 0, errors: [] };

  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const { data: rows, error } = await admin.rpc('retention_incident_candidates', { p_limit: BATCH });
    if (error) {
      result.errors.push(error.message);
      break;
    }
    if (!rows || rows.length === 0) break;
    result.candidates += rows.length;

    const paths = rows.flatMap((row) => row.photos ?? []).filter(Boolean);
    if (paths.length > 0) {
      const { error: storageError } = await admin.storage.from('incident-docs').remove(paths);
      if (storageError) {
        result.errors.push(storageError.message);
        break;
      }
    }

    const { error: deleteError } = await admin.from('driver_incidents').delete().in('id', rows.map((row) => row.id));
    if (deleteError) {
      result.errors.push(deleteError.message);
      break;
    }
    result.removed += rows.length;

    if (rows.length < BATCH) break;
  }

  return result;
}

/**
 * Оценки площадок водителями — 24 месяца с последней правки (решение
 * владельца 07.12.2026, политика 2.35 и 8.4). Файлов нет — одной командой.
 */
export async function purgeOldPlaceRatings(): Promise<{ removed: number; errors: string[] }> {
  const { data, error } = await createAdminClient().rpc('retention_purge_place_ratings', { p_limit: 2000 });
  return { removed: data ?? 0, errors: error ? [error.message] : [] };
}
