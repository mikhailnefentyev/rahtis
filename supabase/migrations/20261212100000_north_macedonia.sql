-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · Северная Македония (04.12.2026)
--
-- Просьба владельца 04.12.2026: добавить Северную Македонию — в листе
-- ожидания македонская компания. Код страны — src/lib/country (ЕМБС с
-- контрольной цифрой, реестр вручную: страны нет в VIES, +389, индекс
-- «1000 Skopje»); исследование — docs/countries/mk.md. Интерфейс —
-- на английском: македонского языка в кабинете и приложении пока нет.
-- Здесь то, что живёт в базе:
--
--   1. Ставка НДС страны (app.country_vat_standard_bps): MK 18 %.
--   2. Денар (MKD) — рабочая валюта македонской компании: домен
--      currency_code, валюта страны, списки валют в приёме чека водителя
--      и импорте отчёта топливной карты. Курс — от Народного банка
--      Македонии (ЕЦБ денар не публикует), src/lib/money/refresh.ts.
--      ВАЖНО: миграция — до выкладки кода, иначе вставка курса MKD
--      в fx_rates упадёт на домене и сорвёт весь пакет курсов.
--
-- Чего здесь нет: часовой пояс MK уже в app.stop_timezone
-- (20261206200000_route_countries_east); MK уже в ограничении
-- driver_places (20261211100000_czechia) — точки грузит
-- `npm run places:import`; номер компании — app.business_id_ok для не-FI
-- пропускает 7 цифр ЕМБС; оплата и суточные — 20261212100100. Самосвальных
-- объектов в MK нет: документов на грунт по македонскому праву нет.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Ставка НДС страны ──────────────────────────────────────────

/* Как в 20261211100000_czechia, плюс MK. Повторяет vatStandardBps в src/lib/country/index.ts. */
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
  end
$$;

revoke all on function app.country_vat_standard_bps(text) from public, anon, authenticated;

-- ── 2. Денар ──────────────────────────────────────────────────────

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
  add constraint currency_code_check check (value in ('EUR', 'SEK', 'NOK', 'DKK', 'PLN', 'RON', 'CZK', 'MKD'));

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
    else 'EUR'
  end)::public.currency_code;
$$;

-- ── Списки валют в функциях ───────────────────────────────────────

/* Как в 20261211100000_czechia: функция пересоздаётся из текущего определения; нет списка — миграция падает. */
do $$
declare
  r record;
  v_def text;
  v_new text;
begin
  for r in
    select * from (values
      ('public.driver_fuel_add', $a$'PLN', 'RON', 'CZK')$a$, $b$'PLN', 'RON', 'CZK', 'MKD')$b$),
      ('public.carrier_fuel_import_confirm', $a$'PLN', 'RON', 'CZK')$a$, $b$'PLN', 'RON', 'CZK', 'MKD')$b$)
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
end;
$$;

