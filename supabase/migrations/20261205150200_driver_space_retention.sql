-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · срок хранения слов водителей о свободном месте, 24.11.2026
--
-- Решение владельца 24.11.2026: сообщения водителей о свободном месте
-- (driver_space_reports, 20261205140000) и фото кузова к ним хранятся
-- 90 дней с сообщения. Фото лежат в fleet-docs/{компания}/space/.
--
-- Как у фото рейсов и заправок (20260928130000_retention): объекты
-- хранилища из SQL не удаляются — только через Storage API. Поэтому:
--   · фото и их строки удаляет маршрут /api/retention/photos
--     (purgeOldSpaceReports: сначала файлы, потом строки), который база
--     и так будит каждый день в 03:40 (rahtis-photo-retention);
--     кандидатов выдаёт retention_space_report_candidates;
--   · строки без фото и всё, что маршрут не успел (сбой, нет секрета), —
--     ежедневное задание cron ниже, в 03:55, после маршрута. Фото таких
--     строк остаются без строки, и их убирает уборка сирот того же
--     маршрута (retention_fleet_orphans) на следующий день.
--
-- Найдено при этом (24.11.2026): retention_fleet_orphans считала сиротой
-- любой файл fleet-docs без строки в maintenance_documents или
-- vehicle_defects — фото кузова из 20261205140000 удалялись бы уже
-- через сутки. Теперь файл со строкой в driver_space_reports не сирота.
--
-- Политика (PRIVACY 8.4) — 20261205150100_legal_capacity_on_the_way.sql.
-- ═══════════════════════════════════════════════════════════════════

create index if not exists driver_space_reports_reported_idx on public.driver_space_reports (reported_at);


-- ── Фото: кандидаты для маршрута ───────────────────────────────────

create or replace function public.retention_space_report_candidates(p_limit integer default 500)
returns table (id uuid, photo_path text)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.photo_path
  from public.driver_space_reports r
  where r.reported_at < now() - interval '90 days'
    and r.photo_path is not null
  order by r.reported_at
  limit greatest(1, least(p_limit, 1000));
$$;

comment on function public.retention_space_report_candidates(integer) is
  'Срок хранения: слова водителей о месте с фото старше 90 дней — маршрут /api/retention/photos удаляет фото, потом строки.';

revoke all on function public.retention_space_report_candidates(integer) from public, anon, authenticated;
grant execute on function public.retention_space_report_candidates(integer) to service_role;


-- ── Строки: ежедневная чистка ──────────────────────────────────────

create or replace function app.purge_driver_space_reports()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from public.driver_space_reports where reported_at < now() - interval '90 days';
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function app.purge_driver_space_reports() from public, anon, authenticated;

/* 03:55 UTC — после маршрута фото (03:40) и прочих чисток (03:20–03:50). */
select cron.schedule(
  'rahtis-driver-space-retention',
  '55 3 * * *',
  $$ select app.purge_driver_space_reports(); $$
);


-- ── Сироты fleet-docs: фото кузова со строкой — не сирота ──────────

/* Тело — из 20261115100000_maintenance_documents.sql, добавлена строка driver_space_reports. */
create or replace function public.retention_fleet_orphans(p_limit integer default 500)
returns table (name text)
language sql
stable
security definer
set search_path = ''
as $$
  select o.name
  from storage.objects o
  where o.bucket_id = 'fleet-docs'
    and o.created_at < now() - interval '1 day'
    and not exists (select 1 from public.maintenance_documents d where d.storage_path = o.name)
    and not exists (select 1 from public.vehicle_defects d where d.photo_path = o.name)
    and not exists (select 1 from public.driver_space_reports r where r.photo_path = o.name)
  order by o.created_at
  limit p_limit;
$$;

revoke all on function public.retention_fleet_orphans(integer) from public, anon, authenticated;
grant execute on function public.retention_fleet_orphans(integer) to service_role;
