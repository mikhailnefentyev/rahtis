import { getDriver } from '@/lib/driverApp/session';

/**
 * Данные водителя для приложения (07.12.2026): имя, машина, смена и число
 * непрочитанных — для нижнего меню и вкладок, которые рисуются в телефоне
 * (src/lib/driverApp/query.tsx). То же, что driver_me на страницах.
 */
export async function GET() {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });
  return Response.json(driver, { headers: { 'Cache-Control': 'private, no-store' } });
}