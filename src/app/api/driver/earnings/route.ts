import { currentMonth, getDriverEarnings, monthOf } from '@/lib/driverApp/earnings';
import { getDriver } from '@/lib/driverApp/session';

/**
 * Вкладка «Заработок» для приложения (07.12.2026): заработок за месяц —
 * тот же расчёт, что был у страницы (getDriverEarnings). Месяц в будущем
 * или кривой — текущий, по поясу компании водителя.
 */
export async function GET(request: Request) {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });

  const month = monthOf(new URL(request.url).searchParams.get('month'), currentMonth(driver.company_country));
  try {
    const earnings = await getDriverEarnings(month);
    return Response.json(earnings, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return Response.json({ error: 'failed' }, { status: 500 });
  }
}