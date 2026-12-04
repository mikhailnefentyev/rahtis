-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · пределы сумм под форинт (04.12.2026)
--
-- Продолжение 20261213100000_eu_countries, раздел 3. Форинт ≈ 400 за
-- евро, а пределы в центах рассчитаны на евро (и на валюты до 62 за
-- евро — MKD). Там расширены только набор оплаты (tes_rule_sets,
-- tes_wage_rates) и заправка (fuel_entries). Здесь — всё прочее, что
-- хранит сумму в валюте компании или заказа:
--
--   1. Профиль оплаты водителя (driver_pay_profiles): ставка за км и за
--      час (час по минимуму HU — 1 856 Ft = 185 600 при пределе 100 000),
--      договорённость «на руки» (день до 10 000 Ft, месяц до 1 000 000 Ft),
--      премия за км.
--   2. Ставки суточных (allowance_rates): день до 10 000 Ft — 85 € в
--      форинтах (≈ 34 000 Ft) не вмещались.
--   3. Доходность машины (vehicle_finance, vehicle_costs) и обслуживание
--      (maintenance_records): цена тягача ≈ 40 000 000 Ft при пределе
--      10 000 000, ремонт до 100 000 Ft, страховка в год до 100 000 Ft.
--   4. Объекты и самосвальные заказы (site_jobs_rate, orders_site_rate).
--   5. Цена заказа (orders_rate_positive, orders_rate_per_km), цена в
--      отклике на запрос цены (order_offers_price) и в запросе места
--      (capacity_requests_price): валюта заказа — не EUR у своего рейса и
--      у заказа «напрямую с перевозчиком». Рейс до 1 000 000 Ft (≈ 2 500 €)
--      и 1 000 Ft/км — тесно. Те же числа — в функциях, которые проверяют
--      их сами (app.order_pricing_fill, public.shipper_edit_order,
--      app.offer_quote_fill, public.quote_offer, public.update_quote).
--
-- Правило — ×100 к прежнему, как в 20261213100000. Где ×100 не влезает в
-- integer (2 147 483 647), предел — 2 000 000 000 (20 000 000,00 в
-- валюте): цена заказа, отклика, запроса места; договорённость за месяц —
-- 1 000 000 000, как месяц в tes_rule_sets. Для евро новые пределы
-- заведомо выше любой суммы — проверка по-прежнему отсекает опечатку на
-- порядки только для форинта; для прочих валют пределы просто шире.
--
-- Не тронуто (только евро, решение 5.11.2026 в 20261105100000_currency):
-- претензии (claims_amount_sane — решает оператор, сумма в евро), счёт
-- подписки и возвраты, выплаты партнёрам. Без верхнего предела и так:
-- рассрочка (bigint, > 0), счета за фрахт (< 1 000 000 000,00), счета
-- своим клиентам, простой (waiting_cents >= 0).
--
-- Пределы в формах повторены в коде (src/lib/drivers/actions.ts,
-- src/lib/orders/quote.ts, orderEdit.ts, actions.ts, importDraft.ts,
-- src/lib/sites/actions.ts, src/lib/fuel/fuel.ts).
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Профиль оплаты водителя ────────────────────────────────────

/* Последнее определение — 20261106100100_pay_agreed_fields; меняются только пределы ставок. */
alter table public.driver_pay_profiles
  drop constraint driver_pay_profiles_fields,
  add constraint driver_pay_profiles_fields check (
    coalesce(
      case model
        when 'PER_KM' then per_km_cents between 1 and 10000000
        when 'TRIP_PERCENT' then trip_bps between 1 and 10000
        when 'FLAT_HOURLY' then hourly_cents between 1 and 10000000
        when 'TES' then tes_rule_set_id is not null
        when 'DAY_NET' then agreed_day_cents is not null or agreed_country_day_cents is not null
        when 'MONTHLY_NET' then agreed_monthly_cents is not null
        when 'PER_TRIP' then agreed_trip_cents is not null
      end,
      false
    )
  ),
  drop constraint driver_pay_profiles_agreed_amounts,
  add constraint driver_pay_profiles_agreed_amounts check (
    (agreed_day_cents is null or agreed_day_cents between 1 and 100000000)
    and (agreed_home_day_cents is null or agreed_home_day_cents between 0 and 100000000)
    and (agreed_monthly_cents is null or agreed_monthly_cents between 1 and 1000000000)
    and (agreed_trip_cents is null or agreed_trip_cents between 1 and 1000000000)
    and (agreed_country_day_cents is null or jsonb_typeof(agreed_country_day_cents) = 'object')
  ),
  drop constraint driver_pay_profiles_bonus,
  add constraint driver_pay_profiles_bonus check (
    (bonus_per_km_cents is null or bonus_per_km_cents between 0 and 10000000)
    and (bonus_trip_bps is null or bonus_trip_bps between 0 and 10000)
  );

-- ── 2. Ставки суточных ────────────────────────────────────────────

alter table public.allowance_rates
  drop constraint allowance_rates_amounts,
  add constraint allowance_rates_amounts check (
    day_cents between 0 and 100000000 and (hotel_limit_cents is null or hotel_limit_cents between 0 and 1000000000)
  );

-- ── 3. Доходность машины и обслуживание ───────────────────────────

/*
 * В 20261030010000_vehicle_economics проверки сумм — безымянные, в
 * столбце: имя дала база (vehicle_finance_purchase_price_cents_check…).
 * Снимаем по столбцу, а не по угаданному имени, и ставим именованные.
 * Не нашлось ни одной — миграция падает: определение поменялось.
 */
do $$
declare
  r record;
  v_name text;
  v_found integer;
begin
  for r in
    select * from (values
      ('vehicle_finance', 'purchase_price_cents'),
      ('vehicle_finance', 'monthly_payment_cents'),
      ('vehicle_finance', 'residual_cents'),
      ('vehicle_finance', 'insurance_cents_year'),
      ('vehicle_finance', 'kasko_cents_year'),
      ('vehicle_finance', 'tax_cents_year'),
      ('vehicle_finance', 'other_fixed_cents_month'),
      ('vehicle_costs', 'amount_cents')
    ) as t (tbl, col)
  loop
    v_found := 0;
    for v_name in
      select c.conname
      from pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
      where c.conrelid = format('public.%I', r.tbl)::regclass
        and c.contype = 'c'
        and a.attname = r.col
        and cardinality(c.conkey) = 1
    loop
      execute format('alter table public.%I drop constraint %I', r.tbl, v_name);
      v_found := v_found + 1;
    end loop;
    if v_found = 0 then
      raise exception 'Нет проверки столбца %.%', r.tbl, r.col;
    end if;
  end loop;
end;
$$;

/* bigint — ×100; integer — ×100 вмещается (1 000 000 000 < 2 147 483 647). */
alter table public.vehicle_finance
  add constraint vehicle_finance_purchase_price check (purchase_price_cents between 0 and 100000000000),
  add constraint vehicle_finance_monthly_payment check (monthly_payment_cents between 0 and 1000000000),
  add constraint vehicle_finance_residual check (residual_cents between 0 and 100000000000),
  add constraint vehicle_finance_insurance check (insurance_cents_year between 0 and 1000000000),
  add constraint vehicle_finance_kasko check (kasko_cents_year between 0 and 1000000000),
  add constraint vehicle_finance_tax check (tax_cents_year between 0 and 1000000000),
  add constraint vehicle_finance_other_fixed check (other_fixed_cents_month between 0 and 1000000000);

alter table public.vehicle_costs
  add constraint vehicle_costs_amount check (amount_cents between 1 and 1000000000);

alter table public.maintenance_records
  drop constraint maintenance_records_amount,
  add constraint maintenance_records_amount check (amount_cents between 0 and 1000000000);

-- ── 4. Объекты и самосвальные заказы ──────────────────────────────

alter table public.site_jobs
  drop constraint site_jobs_rate,
  add constraint site_jobs_rate check (rate_cents between 0 and 1000000000);

alter table public.orders
  drop constraint orders_site_rate,
  add constraint orders_site_rate check (site_rate_cents between 0 and 1000000000);

-- ── 5. Цена заказа, отклика и запроса места ───────────────────────

/* rate_cents и price_cents — integer: ×100 не влезает, предел 20 000 000,00. */
alter table public.orders
  drop constraint orders_rate_positive,
  add constraint orders_rate_positive check (rate_cents is null or rate_cents between 1 and 2000000000),
  drop constraint orders_rate_per_km,
  add constraint orders_rate_per_km check (
    (pricing_mode = 'PER_KM') = (rate_per_km_cents is not null)
    and (rate_per_km_cents is null or rate_per_km_cents between 1 and 10000000)
  );

alter table public.order_offers
  drop constraint order_offers_price,
  add constraint order_offers_price check (price_cents is null or price_cents between 1 and 2000000000);

alter table public.capacity_requests
  drop constraint capacity_requests_price,
  add constraint capacity_requests_price check (price_cents between 100 and 2000000000);

/*
 * Те же пределы в функциях — как в 20261213100000 (раздел 4): функция
 * берётся в текущем виде (pg_get_functiondef) и пересоздаётся с новым
 * числом. Нет функции или нет в ней прежней проверки — миграция падает.
 * Права и security definer create or replace не сбрасывает.
 */
do $$
declare
  r record;
  f record;
  v_def text;
  v_new text;
  v_done integer;
begin
  for r in
    select * from (values
      ('app.order_pricing_fill', 'v_per_km between 1 and 100000 and', 'v_per_km between 1 and 10000000 and'),
      ('public.shipper_edit_order', 'v_per_km not between 1 and 100000 then', 'v_per_km not between 1 and 10000000 then'),
      ('app.offer_quote_fill', 'v_price not between 1 and 100000000 then', 'v_price not between 1 and 2000000000 then'),
      ('public.quote_offer', 'p_price_cents not between 1 and 100000000 then', 'p_price_cents not between 1 and 2000000000 then'),
      ('public.update_quote', 'p_price_cents not between 1 and 100000000 then', 'p_price_cents not between 1 and 2000000000 then')
    ) as t (fn, old_text, new_text)
  loop
    v_done := 0;
    for f in
      select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname || '.' || p.proname = r.fn and p.prokind = 'f'
    loop
      v_def := pg_get_functiondef(f.oid);
      v_new := replace(v_def, r.old_text, r.new_text);
      if v_new <> v_def then
        execute v_new;
        v_done := v_done + 1;
      end if;
    end loop;
    if v_done = 0 then
      raise exception 'В % нет проверки «%»', r.fn, r.old_text;
    end if;
  end loop;
end;
$$;
