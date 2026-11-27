/**
 * Что делает `npm run places:import` с базой (27.11.2026).
 *
 * places.json управляет только своими точками (source = DATASET). Точки,
 * опубликованные из предложений водителей (DRIVER) и партнёрские
 * (PARTNER), импорт не перезаписывает, даже если id совпал, и не удаляет.
 *
 * Без импортов: проверяется node --test.
 */
export type DbPlace = { id: string; source: string | null };

export function planImport<T extends { id: string }>(
  fileRows: T[],
  dbRows: DbPlace[],
): { upsert: Array<T & { source: 'DATASET' }>; remove: string[]; skipped: string[] } {
  const foreign = new Set(dbRows.filter((r) => (r.source ?? 'DATASET') !== 'DATASET').map((r) => r.id));
  const keep = new Set(fileRows.map((r) => r.id));
  return {
    upsert: fileRows.filter((r) => !foreign.has(r.id)).map((r) => ({ ...r, source: 'DATASET' as const })),
    skipped: fileRows.filter((r) => foreign.has(r.id)).map((r) => r.id),
    remove: dbRows.filter((r) => (r.source ?? 'DATASET') === 'DATASET' && !keep.has(r.id)).map((r) => r.id),
  };
}
