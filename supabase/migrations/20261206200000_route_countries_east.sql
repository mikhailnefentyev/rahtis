-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · Средний коридор: Грузия, Азербайджан, Казахстан (25.11.2026)
--
-- Клиенту нужны рейсы из Европы в Турцию, Грузию и Казахстан. Адреса
-- теперь ищутся и там (ADDRESS_COUNTRIES), а пояс точки должен быть
-- местным: иначе опоздание, простой и ETA сдвигались бы на 1–3 часа.
-- Таблица та же, что COUNTRY_TZ в src/lib/country/index.ts.
-- Казахстан с 1.3.2024 живёт в одном поясе UTC+5 (Asia/Almaty в tzdata 2024a).
-- ═══════════════════════════════════════════════════════════════════

create or replace function app.stop_timezone(p_country text)
returns text
language sql
immutable
as $$
  select case upper(coalesce(p_country, 'FI'))
    when 'AL' then 'Europe/Tirane'
    when 'AT' then 'Europe/Vienna'
    when 'AZ' then 'Asia/Baku'
    when 'BA' then 'Europe/Sarajevo'
    when 'BE' then 'Europe/Brussels'
    when 'BG' then 'Europe/Sofia'
    when 'BY' then 'Europe/Minsk'
    when 'CH' then 'Europe/Zurich'
    when 'CY' then 'Asia/Nicosia'
    when 'CZ' then 'Europe/Prague'
    when 'DE' then 'Europe/Berlin'
    when 'DK' then 'Europe/Copenhagen'
    when 'EE' then 'Europe/Tallinn'
    when 'ES' then 'Europe/Madrid'
    when 'FR' then 'Europe/Paris'
    when 'GE' then 'Asia/Tbilisi'
    when 'GB' then 'Europe/London'
    when 'GR' then 'Europe/Athens'
    when 'HR' then 'Europe/Zagreb'
    when 'HU' then 'Europe/Budapest'
    when 'IE' then 'Europe/Dublin'
    when 'IS' then 'Atlantic/Reykjavik'
    when 'IT' then 'Europe/Rome'
    when 'KZ' then 'Asia/Almaty'
    when 'LI' then 'Europe/Vaduz'
    when 'LT' then 'Europe/Vilnius'
    when 'LU' then 'Europe/Luxembourg'
    when 'LV' then 'Europe/Riga'
    when 'MD' then 'Europe/Chisinau'
    when 'ME' then 'Europe/Podgorica'
    when 'MK' then 'Europe/Skopje'
    when 'MT' then 'Europe/Malta'
    when 'NL' then 'Europe/Amsterdam'
    when 'NO' then 'Europe/Oslo'
    when 'PL' then 'Europe/Warsaw'
    when 'PT' then 'Europe/Lisbon'
    when 'RO' then 'Europe/Bucharest'
    when 'RS' then 'Europe/Belgrade'
    when 'RU' then 'Europe/Moscow'
    when 'SE' then 'Europe/Stockholm'
    when 'SI' then 'Europe/Ljubljana'
    when 'SK' then 'Europe/Bratislava'
    when 'TR' then 'Europe/Istanbul'
    when 'UA' then 'Europe/Kyiv'
    else 'Europe/Helsinki'
  end
$$;
