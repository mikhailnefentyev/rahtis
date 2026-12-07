import { getDriver } from '@/lib/driverApp/session';
import { getSpaceContext, type DriverSpaceContext } from '@/lib/driverApp/space';
import { spaceStopsLeft } from '@/lib/driverApp/spaceStops';
import { getDriverTasks, type DriverTask } from '@/lib/driverApp/tasks';
import { isLocale } from '@/lib/i18n';
import { loadDriverInbox } from '@/lib/inbox/driver';
import type { InboxItem } from '@/lib/inbox/rank';
import { createClient } from '@/lib/supabase/server';
import type { SiteState } from '@/app/[locale]/driver/(app)/site/SiteScreen';

export type DriverHomeData = {
  tasks: DriverTask[];
  /** Объекты компании (работа на объекте); null — запрос не удался. */
  site: SiteState | null;
  /** Машина вне работы: сервис, дефект «ехать нельзя», просроченный katsastus. */
  outOfService: { reason: 'SERVICE' | 'DEFECT' | 'INSPECTION' } | null;
  /** Осмотр перед выездом: есть ли машина для осмотра и когда осмотрена сегодня. */
  inspection: { hasVehicle: boolean; inspectedAt: string | null };
  /** Прицеп рейса перевозчика (конструктор сцепок): рейс → номер прицепа. */
  trailers: Record<string, string>;
  /** «Свободное место в кузове» — у идущих экспрессов, где кузов делят. */
  space: Record<string, DriverSpaceContext>;
  /** «Требует действия»: правки маршрута без «Nähty», незакрытая смена. */
  needs: InboxItem[];
};

/**
 * Вкладка «Рейсы» для приложения (07.12.2026): всё, что раньше собирала
 * страница главного экрана, — одним ответом. Те же запросы под входом
 * водителя, параллельно; задания — одним driver_tasks на весь ответ
 * (getDriverTasks кэширован на запрос).
 */
export async function GET(request: Request) {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });

  const asked = new URL(request.url).searchParams.get('locale');
  const locale = asked && isLocale(asked) ? asked : 'en';

  const supabase = await createClient();
  const [tasks, site, out, inspection, trailers, inbox] = await Promise.all([
    getDriverTasks(),
    supabase.rpc('driver_site_state'),
    supabase.rpc('driver_vehicle_downtime'),
    supabase.rpc('driver_inspection_state'),
    supabase.rpc('driver_trip_trailers'),
    loadDriverInbox(locale),
  ]);

  const spaceIds = tasks.filter((task) => spaceStopsLeft(task, tasks)).map((task) => task.id);
  const spaceRows = await Promise.all(spaceIds.map((id) => getSpaceContext(id)));
  const space: Record<string, DriverSpaceContext> = {};
  spaceIds.forEach((id, i) => {
    const context = spaceRows[i];
    if (context) space[id] = context;
  });

  const state = inspection.data as unknown as { vehicle: { id: string } | null; today: { inspected_at: string }[] } | null;

  const body: DriverHomeData = {
    tasks,
    site: (site.data as unknown as SiteState | null) ?? null,
    outOfService: (out.data as unknown as DriverHomeData['outOfService']) ?? null,
    inspection: { hasVehicle: Boolean(state?.vehicle), inspectedAt: state?.today[0]?.inspected_at ?? null },
    trailers: Object.fromEntries((trailers.data ?? []).map((row) => [row.order_id, row.plate])),
    space,
    needs: inbox.items,
  };
  return Response.json(body, { headers: { 'Cache-Control': 'private, no-store' } });
}