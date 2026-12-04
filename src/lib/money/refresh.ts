import 'server-only';

import { createAdminClient } from '@/lib/supabase/admin';
import { parseEcbXml, parseNbrmJson } from './currency';

/** 90 дней истории ЕЦБ: пропуски догоняются, повтор безвреден (upsert). */
const ECB_URL = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml';

export async function refreshFxRates(): Promise<{ rows: number; latest: string | null }> {
  const response = await fetch(ECB_URL, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`ECB answered ${response.status}`);
  const rows: { day: string; currency: string; per_eur: number }[] = parseEcbXml(await response.text());
  if (rows.length === 0) throw new Error('ECB file had no rates');
  /* Денар — не у ЕЦБ, а у Народного банка Македонии; сбой там не мешает остальным курсам. */
  rows.push(...(await nbrmRows()));

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('fx_rates')
    .upsert(
      rows.map((r) => ({ ...r, fetched_at: new Date().toISOString() })),
      { onConflict: 'day,currency' },
    );
  if (error) throw new Error(error.message);

  const latest = rows.reduce<string | null>((max, r) => (max === null || r.day > max ? r.day : max), null);
  return { rows: rows.length, latest };
}

/** Курсы денара за те же 90 дней; сбой — пустой список (курс останется прежним). */
async function nbrmRows(): Promise<{ day: string; currency: string; per_eur: number }[]> {
  const fmt = (d: Date) => `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${d.getUTCFullYear()}`;
  const end = new Date();
  const start = new Date(end.getTime() - 90 * 86_400_000);
  try {
    const response = await fetch(
      `https://www.nbrm.mk/KLServiceNOV/GetExchangeRate?StartDate=${fmt(start)}&EndDate=${fmt(end)}&format=json`,
      { cache: 'no-store', signal: AbortSignal.timeout(15_000) },
    );
    if (!response.ok) return [];
    return parseNbrmJson(await response.json());
  } catch {
    return [];
  }
}
