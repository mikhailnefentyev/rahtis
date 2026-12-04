-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · 13 стран ЕС и 9 языков (04.12.2026)
--
-- Решение владельца 04.12.2026 (docs/countries/BRIEF-EU-CODE.md): страны
-- платформы и витрины FR, ES, IT, PT, IE, GR, CY, MT, BG, HR, SI, SK, HU;
-- кабинет и приложение водителя — ещё на 9 языках (es, it, pt, el, bg,
-- hr, sl, sk, hu). Код стран — src/lib/country; исследования —
-- docs/countries/{fr,es,it,pt,ie,gr,cy,mt,bg,hr,si,sk,hu}.md, раздел 12.
-- Здесь то, что живёт в базе:
--
--   1. Ставки НДС стран (app.country_vat_standard_bps): FR 20, ES 21,
--      IT 22, PT 23, IE 23, GR 24, CY 19, MT 18, BG 20, HR 25, SI 22,
--      SK 23, HU 27 %.
--   2. Форинт (HUF) — рабочая валюта венгерской компании: домен
--      currency_code, валюта страны, списки валют в приёме чека водителя
--      и импорте отчёта топливной карты. Курс — ЕЦБ (публикует HUF).
--      ВАЖНО: миграция — до выкладки кода, иначе вставка курса HUF в
--      fx_rates упадёт на домене и сорвёт весь пакет курсов. Остальные
--      12 стран — евро (BG — с 1.1.2026), app.country_currency их не
--      перечисляет: по умолчанию EUR.
--   3. Суммы в форинтах. Центы форинта — сотые доли (как у остальных
--      валют), и пределы, рассчитанные на евро, их не вмещают: час по
--      минимуму — 1 856 Ft = 185 600 «центов» при пределе 100 000, месяц
--      322 800 Ft = 32 280 000 при пределе 10 000 000, заправка 400 л —
--      ≈ 250 000 Ft = 25 000 000 при пределе 10 000 000. Расширены пределы
--      набора оплаты (tes_rule_sets, tes_wage_rates) — без этого не
--      встанет шаблон HU из 20261213100100 — и суммы заправки
--      (fuel_entries): чек в форинтах иначе падал бы в driver_fuel_add.
--      Прочие пределы в центах (driver_pay_profiles, расходы машины,
--      объекты…) не тронуты — см. «Не сделано» ниже.
--   4. Языки водителя ('ES', 'IT', 'PT', 'EL', 'BG', 'HR', 'SL', 'SK',
--      'HU') и языки приложения, push, тренажёра и листа ожидания ('es',
--      'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'). Функции со
--      списком языков переписываются из их текущего определения
--      (pg_get_functiondef), как в 20261211100000_czechia.
--   5. Места водителя: страны PT, IE, CY, MT, SK (FR, ES, IT, GR, BG, HR,
--      SI, HU уже есть с 20261208600000). Пределы координат: широта
--      27…72 (Канары от 27,6°, Мадейра от 32,4°, Кипр от 34,6°), долгота
--      −32…35 (Азоры до −31,3°, Ирландия до −10,7°, восток Кипра — мыс
--      Греко 34,08°, Карпас 34,6°). Азоры, Мадейра и Канары включены
--      сознательно: страна ES и PT целиком, а точку «не там» отсекает
--      страна. Те же пределы — в проверке предложения водителя
--      (public.driver_place_suggest). Точки — data/driver-places/places.json,
--      загрузка `npm run places:import` после миграции.
--
-- Чего здесь нет: часовые пояса всех 13 стран уже в app.stop_timezone
-- (20261206200000_route_countries_east); номер компании — app.business_id_ok
-- для не-FI пропускает ^[A-Z0-9][A-Z0-9-]{1,19}$ (SIREN, CIF, OIB, IČO,
-- adószám с дефисами, CRO…); рассрочка — все 13 закрыты (списки открытых
-- стран в app-функциях рассрочки их не содержат — так и надо); объекты
-- (site_jobs) — новые страны НЕ добавляются (решение владельца); оплата
-- и суточные — 20261213100100_eu_pay.
--
-- Не сделано (решать ведущему): прочие пределы в центах, тесные для
-- форинта, — driver_pay_profiles_fields (FLAT_HOURLY до 100 000 =
-- 1 000 Ft/ч, ниже минимума), driver_pay_profiles_agreed_amounts (день
-- до 1 000 000 = 10 000 Ft), vehicle_costs / maintenance_records /
-- vehicle_finance, site_jobs_rate; и зеркало пределов координат в
-- src/lib/driverPlaces/suggestion.ts (сейчас 34…72, −11…34).
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Ставки НДС стран ───────────────────────────────────────────

/* Как в 20261212100000_north_macedonia, плюс 13 стран ЕС. Повторяет vatStandardBps в src/lib/country/index.ts. */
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
    when 'MK' then 1800
    when 'FR' then 2000
    when 'ES' then 2100
    when 'IT' then 2200
    when 'PT' then 2300
    when 'IE' then 2300
    when 'GR' then 2400
    when 'CY' then 1900
    when 'MT' then 1800
    when 'BG' then 2000
    when 'HR' then 2500
    when 'SI' then 2200
    when 'SK' then 2300
    when 'HU' then 2700
  end
$$;

revoke all on function app.country_vat_standard_bps(text) from public, anon, authenticated;

-- ── 2. Форинт ─────────────────────────────────────────────────────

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
  add constraint currency_code_check check (value in ('EUR', 'SEK', 'NOK', 'DKK', 'PLN', 'RON', 'CZK', 'MKD', 'HUF'));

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
    when 'MK' then 'MKD'
    when 'HU' then 'HUF'
    else 'EUR'
  end)::public.currency_code;
$$;

-- ── 3. Суммы в форинтах ───────────────────────────────────────────

/*
 * Пределы ×100 к прежним: час до 100 000,00, месяц до 10 000 000,00 в
 * валюте набора. Для евро это заведомо больше любой ставки — смысл
 * проверки (отсечь опечатку на порядки) для форинта сохраняется.
 */
alter table public.tes_rule_sets
  drop constraint tes_rule_sets_base,
  add constraint tes_rule_sets_base check (base_hourly_cents between 1 and 10000000),
  drop constraint tes_rule_sets_cents,
  add constraint tes_rule_sets_cents check (
    evening_cents between 0 and 10000000 and night_cents between 0 and 10000000
  ),
  drop constraint tes_rule_sets_monthly,
  add constraint tes_rule_sets_monthly check (
    (base_monthly_cents is null or base_monthly_cents between 0 and 1000000000)
    and (min_monthly_cents is null or min_monthly_cents between 0 and 1000000000)
  );

alter table public.tes_wage_rates
  drop constraint tes_wage_rates_hourly,
  add constraint tes_wage_rates_hourly check (hourly_cents between 1 and 10000000);

/* Чек заправки: до 10 000 000,00 в валюте чека (integer вмещает до 2 147 483 647). */
alter table public.fuel_entries
  drop constraint fuel_entries_amount,
  add constraint fuel_entries_amount check (amount_cents between 0 and 1000000000);

-- ── 4. Списки валют и языков в функциях ───────────────────────────

/*
 * Как в 20261211100000_czechia: функция берётся в текущем виде и
 * пересоздаётся с дополненным списком. Нет функции или нет списка в
 * ней — миграция падает: определение поменялось, список надо найти
 * заново, а не молча пропустить. Права и security definer
 * сохраняются: create or replace их не сбрасывает.
 */
do $$
declare
  r record;
  v_def text;
  v_new text;
  v_count integer := 0;
begin
  for r in
    select * from (values
      ('public.driver_fuel_add', $a$'CZK', 'MKD')$a$, $b$'CZK', 'MKD', 'HUF')$b$),
      ('public.carrier_fuel_import_confirm', $a$'CZK', 'MKD')$a$, $b$'CZK', 'MKD', 'HUF')$b$),
      ('public.driver_push_subscribe', $a$'de', 'nl', 'fr', 'cs')$a$,
        $b$'de', 'nl', 'fr', 'cs', 'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu')$b$),
      ('public.driver_native_push_subscribe', $a$'de', 'nl', 'fr', 'cs')$a$,
        $b$'de', 'nl', 'fr', 'cs', 'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu')$b$),
      /* Точка предложения водителя — в пределах карты (раздел 6). */
      ('public.driver_place_suggest', $a$v_lat not between 34 and 72 or v_lon not between -11 and 34$a$,
        $b$v_lat not between 27 and 72 or v_lon not between -32 and 35$b$)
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

  /* Лист ожидания: язык письма — список языков сайта (после 20261211100000 кончается на 'cs'). */
  for r in
    select p.oid, n.nspname || '.' || p.proname as fn
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'app')
      and p.prokind = 'f'
      and pg_get_functiondef(p.oid) like $l$%'nl', 'fr', 'ru', 'ro', 'cs')%$l$
  loop
    v_def := pg_get_functiondef(r.oid);
    execute replace(v_def, $a$'nl', 'fr', 'ru', 'ro', 'cs')$a$,
      $b$'nl', 'fr', 'ru', 'ro', 'cs', 'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu')$b$);
    v_count := v_count + 1;
  end loop;
  if v_count = 0 then
    raise exception 'Нет функции со списком языков листа ожидания (public.join_country_waitlist)';
  end if;
end;
$$;

-- ── 5. Языки водителя и приложения ────────────────────────────────

alter table public.vehicles
  drop constraint vehicles_languages_known,
  add constraint vehicles_languages_known check (
    array_length(languages, 1) between 1 and 8
    and languages <@ array['FI', 'SV', 'EN', 'RU', 'ET', 'NO', 'DA', 'DE', 'PL', 'LT', 'LV', 'RO', 'NL', 'FR', 'CS',
                           'ES', 'IT', 'PT', 'EL', 'BG', 'HR', 'SL', 'SK', 'HU']
  );

alter table public.drivers
  drop constraint drivers_languages_known,
  add constraint drivers_languages_known check (
    coalesce(array_length(languages, 1), 0) between 1 and 8
    and languages <@ array['FI', 'SV', 'EN', 'RU', 'ET', 'NO', 'DA', 'DE', 'PL', 'LT', 'LV', 'RO', 'NL', 'FR', 'CS',
                           'ES', 'IT', 'PT', 'EL', 'BG', 'HR', 'SL', 'SK', 'HU']
  );

alter table public.drivers
  drop constraint drivers_app_language,
  add constraint drivers_app_language check (
    app_language is null
    or app_language in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr', 'cs',
                        'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu')
  );

alter table public.training_questions
  drop constraint training_questions_locale,
  add constraint training_questions_locale check (
    locale in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr', 'cs',
               'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu')
  );

alter table public.driver_push_subscriptions
  drop constraint driver_push_subscriptions_locale,
  add constraint driver_push_subscriptions_locale
    check (locale in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr', 'cs',
                      'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'));

alter table public.driver_native_push_tokens
  drop constraint driver_native_push_tokens_locale,
  add constraint driver_native_push_tokens_locale
    check (locale in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr', 'cs',
                      'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'));

alter table public.country_waitlist
  drop constraint country_waitlist_locale,
  add constraint country_waitlist_locale
    check (locale in ('fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru', 'ro', 'cs',
                      'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'));

-- ── 6. Места водителя ─────────────────────────────────────────────

alter table public.driver_places
  drop constraint driver_places_country_check,
  add constraint driver_places_country_check
    check (country in ('FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL', 'AT', 'LU', 'FR', 'ES', 'IT', 'GR',
                        'BG', 'HR', 'SI', 'HU', 'RS', 'BA', 'ME', 'MK', 'AL', 'XK', 'CZ', 'PT', 'IE', 'CY', 'MT', 'SK')),
  drop constraint driver_places_lat_check,
  add constraint driver_places_lat_check check (lat between 27 and 72),
  drop constraint driver_places_lon_check,
  add constraint driver_places_lon_check check (lon between -32 and 35);
