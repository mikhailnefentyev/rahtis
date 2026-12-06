import { getDriver } from '@/lib/driverApp/session';
import { loadWirePlaces, placesVersion } from '@/lib/driverPlaces/load';
import { createClient } from '@/lib/supabase/server';

/**
 * Справочник точек карты водителя одним файлом (07.12.2026).
 *
 * Раньше весь список (12 000+ точек, около 1,5 МБ) приходил внутри
 * страницы карты при каждом её открытии. Теперь страница даёт адрес с
 * версией справочника, а телефон держит ответ в своём кэше: повторное
 * открытие карты — без загрузки. Новая версия — новый адрес.
 *
 * Только водителю приложения (и оператору): так же, как правило RLS.
 */
export async function GET(request: Request) {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });

  const url = new URL(request.url);
  const fi = url.searchParams.get('lang') === 'fi';
  /* v в адресе — только для кэша телефона; сколько страниц читать, считает сервер. */
  if (!/^\d+-[0-9a-z]+$/.test(url.searchParams.get('v') ?? '')) {
    return Response.json({ error: 'version is required' }, { status: 400 });
  }

  const supabase = await createClient();
  try {
    const rows = await loadWirePlaces(supabase, fi, await placesVersion(supabase));
    return Response.json(rows, {
      headers: {
        /* Личный кэш телефона, не общий: список закрыт для посторонних. */
        'Cache-Control': 'private, max-age=604800, immutable',
      },
    });
  } catch {
    return Response.json({ error: 'failed' }, { status: 500 });
  }
}
