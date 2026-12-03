-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · Чехия и чешский язык (03.12.2026)
--
-- Просьба владельца 03.12.2026: добавить Чехию — страна платформы и
-- витрины, кабинет и приложение водителя на чешском. Код страны —
-- src/lib/country (IČO с контрольной цифрой, DIČ отдельно, ARES, VIES,
-- +420, индекс «110 00»); исследование — docs/countries/cz.md. Здесь то,
-- что живёт в базе:
--
--   1. Ставка НДС страны (app.country_vat_standard_bps): CZ 21 %.
--   2. Крона (CZK) — рабочая валюта чешской компании, как злотый и лей:
--      домен currency_code, валюта страны, списки валют в приёме чека
--      водителя и импорте отчёта топливной карты; курс ЕЦБ — сам.
--   3. Чешский — язык водителя ('CS') и язык приложения, push, тренажёра
--      и листа ожидания ('cs'). Функции со списком языков переписываются
--      из их текущего определения (pg_get_functiondef) — меняется только
--      список, тело остаётся последним выложенным.
--   4. Места водителя: страна CZ (широта 48,5–51,1, долгота 12–18,9 —
--      в границах ограничений). Точки — data/driver-places/places.json,
--      загрузка `npm run places:import` после миграции.
--   5. Объекты (site_jobs_country): самосвальный заказ с забором в CZ.
--
-- Чего здесь нет: часовой пояс CZ уже в app.stop_timezone
-- (20261206200000_route_countries_east); номер компании — app.business_id_ok
-- для не-FI пропускает 8 цифр IČO; оплата и суточные —
-- 20261211100100_czechia_pay; вопросы тренажёра — 20261211100200.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Ставка НДС страны ──────────────────────────────────────────

/* Как в 20261208200000_at_lu, плюс CZ. Повторяет vatStandardBps в src/lib/country/index.ts. */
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
    when 'CZ' then 2100
  end
$$;

revoke all on function app.country_vat_standard_bps(text) from public, anon, authenticated;

-- ── 2. Крона ──────────────────────────────────────────────────────

do $$
declare
  v_name text;
begin
  for v_name in
    select c.conname from pg_constraint c
    join pg_type t on t.oid = c.contypid
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'currency_code' and c.contype = 'c'
  loop
    execute format('alter domain public.currency_code drop constraint %I', v_name);
  end loop;
end;
$$;

alter domain public.currency_code
  add constraint currency_code_check check (value in ('EUR', 'SEK', 'NOK', 'DKK', 'PLN', 'RON', 'CZK'));

create or replace function app.country_currency(p_country text)
returns public.currency_code
language sql
immutable
set search_path = ''
as $$
  select (case upper(coalesce(p_country, ''))
    when 'SE' then 'SEK'
    when 'NO' then 'NOK'
    when 'DK' then 'DKK'
    when 'PL' then 'PLN'
    when 'RO' then 'RON'
    when 'CZ' then 'CZK'
    else 'EUR'
  end)::public.currency_code;
$$;

-- ── 3. Списки валют и языков в функциях ───────────────────────────

/*
 * Функция берётся в текущем виде и пересоздаётся с дополненным списком.
 * Нет функции или нет списка в ней — миграция падает: значит, определение
 * поменялось, и список надо найти заново, а не молча пропустить.
 */
do $$
declare
  r record;
  v_def text;
  v_new text;
begin
  for r in
    select * from (values
      ('public.driver_fuel_add', $a$'PLN', 'RON')$a$, $b$'PLN', 'RON', 'CZK')$b$),
      ('public.carrier_fuel_import_confirm', $a$'PLN', 'RON')$a$, $b$'PLN', 'RON', 'CZK')$b$),
      ('public.driver_push_subscribe', $a$'de', 'nl', 'fr')$a$, $b$'de', 'nl', 'fr', 'cs')$b$),
      ('public.driver_native_push_subscribe', $a$'de', 'nl', 'fr')$a$, $b$'de', 'nl', 'fr', 'cs')$b$)
    ) as t (fn, old_list, new_list)
  loop
    select pg_get_functiondef(p.oid) into v_def
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname || '.' || p.proname = r.fn and p.prokind = 'f';
    if v_def is null then
      raise exception 'Функция % не найдена', r.fn;
    end if;
    v_new := replace(v_def, r.old_list, r.new_list);
    if v_new = v_def then
      raise exception 'В % нет списка %', r.fn, r.old_list;
    end if;
    execute v_new;
  end loop;

  /* Лист ожидания: язык письма — список языков сайта. */
  for r in
    select p.oid, n.nspname || '.' || p.proname as fn
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'app')
      and p.prokind = 'f'
      and pg_get_functiondef(p.oid) like $l$%'nl', 'fr', 'ru', 'ro')%$l$
  loop
    v_def := pg_get_functiondef(r.oid);
    execute replace(v_def, $a$'nl', 'fr', 'ru', 'ro')$a$, $b$'nl', 'fr', 'ru', 'ro', 'cs')$b$);
  end loop;
end;
$$;

-- ── 4. Языки водителя и приложения ────────────────────────────────

alter table public.vehicles
  drop constraint vehicles_languages_known,
  add constraint vehicles_languages_known check (
    array_length(languages, 1) between 1 and 8
    and languages <@ array['FI', 'SV', 'EN', 'RU', 'ET', 'NO', 'DA', 'DE', 'PL', 'LT', 'LV', 'RO', 'NL', 'FR', 'CS']
  );

alter table public.drivers
  drop constraint drivers_languages_known,
  add constraint drivers_languages_known check (
    coalesce(array_length(languages, 1), 0) between 1 and 8
    and languages <@ array['FI', 'SV', 'EN', 'RU', 'ET', 'NO', 'DA', 'DE', 'PL', 'LT', 'LV', 'RO', 'NL', 'FR', 'CS']
  );

alter table public.drivers
  drop constraint drivers_app_language,
  add constraint drivers_app_language check (
    app_language is null
    or app_language in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr', 'cs')
  );

alter table public.training_questions
  drop constraint training_questions_locale,
  add constraint training_questions_locale check (
    locale in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr', 'cs')
  );

alter table public.driver_push_subscriptions
  drop constraint driver_push_subscriptions_locale,
  add constraint driver_push_subscriptions_locale
    check (locale in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr', 'cs'));

alter table public.driver_native_push_tokens
  drop constraint driver_native_push_tokens_locale,
  add constraint driver_native_push_tokens_locale
    check (locale in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr', 'cs'));

alter table public.country_waitlist
  drop constraint country_waitlist_locale,
  add constraint country_waitlist_locale
    check (locale in ('fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru', 'ro', 'cs'));

-- ── 5. Места водителя ─────────────────────────────────────────────

alter table public.driver_places
  drop constraint driver_places_country_check,
  add constraint driver_places_country_check
    check (country in ('FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL', 'AT', 'LU', 'FR', 'ES', 'IT', 'GR',
                        'BG', 'HR', 'SI', 'HU', 'RS', 'BA', 'ME', 'MK', 'AL', 'XK', 'CZ'));

-- ── 6. Объекты ────────────────────────────────────────────────────

alter table public.site_jobs
  drop constraint site_jobs_country,
  add constraint site_jobs_country
    check (country in ('FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL', 'AT', 'LU', 'CZ'));
