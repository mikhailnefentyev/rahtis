-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · Бельгия и Нидерланды: рабочие правила (25.11.2026)
--
-- Объекты (земляные работы). В ограничении site_jobs_country не было
-- BE и NL: самосвальный заказ с забором в Бельгии или Нидерландах падал
-- бы при назначении — триггер app.on_tipper_order_assigned создаёт объект
-- со страной точки забора (так же было с RO, 20261124120000).
--
-- Документ на рейс — src/lib/sites/wasteDocs.ts: NL — begeleidingsbrief
-- (Wm 10.39, 10.44) с номером VIHB перевозчика (Wm 10.55); BE — по
-- региону объекта (Grondbank, Walterre, Brudalex). Номер VIHB хранится в
-- companies.waste_registrations (jsonb, ключ NL) — проверки ключей в базе
-- нет, колонка и права (grant update) уже есть, менять нечего.
-- ═══════════════════════════════════════════════════════════════════

alter table public.site_jobs
  drop constraint site_jobs_country,
  add constraint site_jobs_country
    check (country in ('FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL'));
