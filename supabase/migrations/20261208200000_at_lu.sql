-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · Австрия и Люксембург (26.11.2026)
--
-- Решение владельца 26.11.2026: AT и LU — страны платформы, на витрине
-- названы сразу; номер компании AT — UID-Nummer (как у DE), LU — номер
-- RCS и отдельный n° TVA (как у NL); язык водителя LU — французский.
-- Код страны — src/lib/country (validAtUid, validLuVat, +43/+352);
-- исследование — docs/market/at-lu-legislation-2026-11.md. Здесь то, что
-- живёт в базе:
--
--   1. Ставка НДС страны (app.country_vat_standard_bps): AT 20 %, LU 17 % —
--      повторяет vatStandardBps пакетов (сверяет countryOpen.test.mjs).
--   2. Справочник мест водителя: страны AT и LU. Широта (43–72) и долгота
--      (2–33) уже подходят: AT ≈ 46,4–49,0 / 9,5–17,2, LU ≈ 49,4–50,2 /
--      5,7–6,5. Сами точки (AT 443, LU 47) — data/driver-places/places.json,
--      загрузка `npm run places:import` после этой миграции.
--   3. Объекты (site_jobs_country): самосвальный заказ с забором в AT или
--      LU иначе падал бы при назначении (app.on_tipper_order_assigned).
--
-- Чего здесь нет, потому что уже есть или не нужно:
--   · часовой пояс точки — AT и LU уже в app.stop_timezone
--     (20261206200000_route_countries_east);
--   · валюта — евро, ветка else в app.country_currency;
--   · номер компании — app.business_id_ok для не-FI пропускает U43143200
--     и B12345 (сверяет country.test.mjs);
--   · языки водителя de и fr уже есть (20261206110000_benelux_languages);
--   · оплата и суточные — 20261208200100_at_lu_pay; рассрочка —
--     20261208200200_at_lu_installments; условия — 20261208200300_legal_at_lu.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Ставка НДС страны ──────────────────────────────────────────

/* Как в 20261206100000_benelux, плюс AT и LU. Повторяет vatStandardBps в src/lib/country/index.ts. */
create or replace function app.country_vat_standard_bps(p_country text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case upper(coalesce(p_country, ''))
    when 'FI' then 2550
    when 'SE' then 2500
    when 'NO' then 2500
    when 'DK' then 2500
    when 'EE' then 2400
    when 'LV' then 2100
    when 'LT' then 2100
    when 'PL' then 2300
    when 'DE' then 1900
    when 'RO' then 2100
    when 'BE' then 2100
    when 'NL' then 2100
    when 'AT' then 2000
    when 'LU' then 1700
  end
$$;

revoke all on function app.country_vat_standard_bps(text) from public, anon, authenticated;

-- ── 2. Места водителя ─────────────────────────────────────────────

alter table public.driver_places
  drop constraint driver_places_country_check,
  add constraint driver_places_country_check
    check (country in ('FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL', 'AT', 'LU'));

-- ── 3. Объекты ────────────────────────────────────────────────────

alter table public.site_jobs
  drop constraint site_jobs_country,
  add constraint site_jobs_country
    check (country in ('FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL', 'AT', 'LU'));
