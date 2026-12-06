import { bearerMatches } from '@/lib/auth/bearer';
import { purgeExpiredDefects, purgeExpiredExpenses, purgeExpiredFuel, purgeExpiredIncidents, purgeExpiredTripPhotos, purgeFleetOrphans, purgeOldInspections, purgeOldPlaceRatings, purgeOldSpaceReports } from '@/lib/retention/photos';
import { purgeOldEmailDrafts, purgeOldSignInDevices } from '@/lib/retention/signIns';

/**
 * Удаление фото рейсов, заправок и отчётов топлива старше срока хранения.
 *
 * Зовёт база раз в день (app.run_photo_retention через pg_net), а не
 * браузер. Защита — общий секрет планировщика REPORTS_CRON_SECRET, как у
 * отчётов и напоминаний. Нет переменной — маршрут закрыт, а не открыт.
 *
 * Под /api, поэтому proxy его не трогает и язык к адресу не приписывает.
 */
export async function POST(request: Request) {
  const expected = process.env.REPORTS_CRON_SECRET?.trim();

  if (!expected) {
    /* Ответ читает база, а не человек, поэтому по-английски. */
    return Response.json({ error: 'REPORTS_CRON_SECRET is not set' }, { status: 503 });
  }

  if (!bearerMatches(request.headers.get('authorization'), expected)) {
    return Response.json({ error: 'forbidden' }, { status: 401 });
  }

  const result = await purgeExpiredTripPhotos();
  /* Заправки и отчёты топлива — тем же запуском: тоже файлы в хранилище и тоже 24 месяца. */
  const fuel = await purgeExpiredFuel();
  /* Закрытые дефекты с фото — 24 месяца после закрытия (политика, «Kaluston huolto ja vikailmoitukset»). */
  const defects = await purgeExpiredDefects();
  /* Слова водителей о месте и фото кузова — 90 дней (24.11.2026); до сироток, чтобы фото ушли со строкой. */
  const spaceReports = await purgeOldSpaceReports();
  /* Документы и фото fleet-docs без строки (удалённая машина, оборванная загрузка), 15.11.2026. */
  const fleetOrphans = await purgeFleetOrphans();
  /* Осмотры машин водителями — 24 месяца с осмотра (15.11.2026). */
  const inspections = await purgeOldInspections();
  /* Приложение водителя (07.12.2026): расходы с чеками — 24 мес., аварии с фото — 6 лет, оценки площадок — 24 мес. */
  const expenses = await purgeExpiredExpenses();
  const incidents = await purgeExpiredIncidents();
  const placeRatings = await purgeOldPlaceRatings();
  /* Устройства входа старше 12 месяцев — тем же ежедневным запуском (6.11.2026). */
  const signIns = await purgeOldSignInDevices();
  /* Черновики из писем старше 30 дней (6.11.2026). */
  const emailDrafts = await purgeOldEmailDrafts();
  const failed = result.errors.length > 0 || fuel.errors.length > 0 || defects.errors.length > 0 || fleetOrphans.errors.length > 0 || spaceReports.errors.length > 0 || inspections.errors.length > 0 || signIns.errors.length > 0 || emailDrafts.errors.length > 0 || expenses.errors.length > 0 || incidents.errors.length > 0 || placeRatings.errors.length > 0;
  return Response.json({ ...result, fuel, defects, spaceReports, fleetOrphans, inspections, expenses, incidents, placeRatings, signIns, emailDrafts }, { status: failed ? 207 : 200 });
}
