-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · Бельгия и Нидерланды (25.11.2026)
--
-- Решение владельца 25.11.2026: BE и NL — страны платформы, на витрине
-- названы сразу. Код страны — src/lib/country (номер предприятия KBO/BCE
-- с mod 97, KVK-nummer, btw-id с elfproef / MOD 97-10, VIES, +32/+31);
-- исследование — docs/countries/be.md и nl.md. Здесь то, что живёт в базе:
--
--   1. Ставка НДС страны (app.country_vat_standard_bps): 21 % в обеих —
--      повторяет vatStandardBps пакетов, сверяет countryOpen.test.mjs.
--   2. Справочник мест водителя: страны BE и NL; Бельгия начинается
--      западнее 3° в. д. (Де-Панне 2,55°, Остенде 2,9°), граница долготы —
--      от 2°.
--
-- Чего здесь нет, потому что уже есть или не нужно:
--   · часовой пояс точки — BE и NL уже в app.stop_timezone
--     (20261124150000_stop_timezone_europe);
--   · валюта — евро, ветка else в app.country_currency; домен
--     currency_code не меняется;
--   · номер компании — app.business_id_ok для не-FI пропускает 10 цифр
--     бельгийского и 8 цифр нидерландского номера (сверяет country.test.mjs);
--   · языки водителя nl и fr — 20261206110000_benelux_languages;
--   · объекты (site_jobs_country), массы, шаблоны оплаты, документ на грунт,
--     рассрочка — отдельной задачей: для них нужны правила стран.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Ставка НДС страны ──────────────────────────────────────────

/*
 * Как в 20261129100000_installment_open_ee_lv, плюс BE и NL. Повторяет
 * vatStandardBps в src/lib/country/index.ts.
 */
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
  end
$$;

revoke all on function app.country_vat_standard_bps(text) from public, anon, authenticated;

-- ── 2. Места водителя ─────────────────────────────────────────────

alter table public.driver_places
  drop constraint driver_places_country_check,
  add constraint driver_places_country_check
    check (country in ('FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL')),
  drop constraint driver_places_lon_check,
  add constraint driver_places_lon_check check (lon between 2 and 33);
