import type { Dictionary } from '@/lib/i18n';
import { isDowntimeConflict } from '@/lib/maintenance/conflict';
import { explainDualRole } from '@/lib/companies/roles';

/** Отказ базы → текст. */
export function explainCapacityError(t: Dictionary, error: { code?: string; message?: string; hint?: string | null } | null): string {
  const c = t.capacity;
  /* Машина или прицеп рейса вне работы в дни заказа (обслуживание, дефект). */
  if (isDowntimeConflict(error)) return t.maintenance.downtime.orderConflict;
  /* Место у самой себя (55021); свой заказ на этот маршрут (55022 own_route) — 25.11.2026. */
  const dual = explainDualRole(t, error?.code, error?.hint);
  if (dual) return dual;
  switch (error?.code) {
    case '55000':
      return c.unavailable;
    case '55004':
      return c.vehicleIdle;
    case '55009':
      return c.termsChanged;
    /* Заказчику-экспедитору нужны принятые выписка и полис (forwarder_docs_gate). */
    case '55018':
      return t.docsGate.error;
    case '23505':
      return c.alreadyRequested;
    case '42501':
      return t.error.forbidden;
    case 'P0002':
      return c.unavailable;
    case '22023':
      if (error.message?.includes('помещается')) return c.noFit;
      if (error.message?.includes('Даты')) return c.badDates;
      /* Место в пути: погрузка позади машины (app.capacity_pickup_ahead, 24.11.2026). */
      if (error.message?.includes('позади')) return c.pickupBehind;
      return c.badPrice;
    default:
      return t.error.generic;
  }
}
