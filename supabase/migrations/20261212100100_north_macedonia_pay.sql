-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · оплата и суточные водителя: Северная Македония (04.12.2026)
--
-- Исследование: docs/countries/mk.md, раздел 4. Справочно, как и прочие
-- шаблоны: окончательную зарплату считает работодатель.
--
--   1. Шаблон оплаты MK_OKD_MIN — Општ колективен договор за приватниот
--      сектор (чл. 24): сверхурочные и ночь +35 %, день еженедельного
--      отдыха +50 %, праздник +50 %; минимальная плата с 1.3.2026 —
--      38 507 MKD брутто (≈ 222,16 MKD в час; источник вторичный).
--   2. Шаблон суточных MK_OKD_DNEVNICI — правило GENERIC: полный день по
--      ставке страны дня. Уредба считает 24-часовые отрезки от пересечения
--      границы и половину за остаток 8–12 ч, а страну — по пункту доставки
--      (на обратном рейсе — погрузки); здесь это приближение, сказано в
--      примечании. Ставки — Решение за највисоките износи на дневници
--      (Сл. весник 19/14) по вторичной таблице, «за другие места» (не
--      столица). EE (в долларах), CH (франки) и GB (фунты) не внесены:
--      этих валют нет в домене currency_code. Внутренняя дневница — 8 %
--      средней нетто-зарплаты за 3 месяца (ОКД чл. 35): сумма меняется
--      поквартально, в шаблон не внесена — перевозчик ставит сам.
-- ═══════════════════════════════════════════════════════════════════

do $$
declare
  v_set uuid;
begin
  insert into public.tes_rule_sets (
    company_id, name, valid_from, base_hourly_cents, daily_regular_minutes, overtime_basis,
    weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only,
    overtime1_minutes, overtime1_bps, overtime2_bps, night_start, night_end, night_cents, night_bps,
    saturday_bps, sunday_bps, holidays_as_sunday, holiday_bps, availability_bps, min_paid_minutes, note, currency,
    country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents, min_hourly_floor
  ) values (
    null, 'MK · Minimum 2026 under the private-sector general collective agreement (approximate)', date '2026-03-01', 22216, 480, 'WEEK',
    2400, null, false,
    1440, 3500, 3500, '22:00', '06:00', 0, 3500,
    0, 5000, false, 5000, 10000, 0,
    'Approximate: +35 % overtime and night work, +50 % on the weekly rest day (here: Sunday), public holiday: pay kept plus 50 % for hours worked (general collective agreement, art. 24). Minimum wage from 1.3.2026 taken from a secondary source.',
    'MKD', 'MK', 'MK_OKD_MIN', 'LEGAL',
    'Општ колективен договор за приватниот сектор од областа на стопанството, чл. 24, 35; минимална плата бруто 38 507 / нето 26 046 MKD од 1.3.2026 (вторичен извор: WageIndicator).',
    3850700, 3850700,
    '[{"from": "2026-03-01", "cents": 22216}]'::jsonb
  );

  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'MK · Per diems abroad (Uredba, approximate)', 'MK', 'MK_OKD_DNEVNICI', date '2025-02-28', 'MKD', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'ОКД приватен сектор чл. 35; Уредба за издатоците за службени патувања и селидби во странство (Сл. весник 50/00 … 46/25) чл. 10, 11, 13; Решение за највисоките износи на дневници (Сл. весник 19/14) — ставки по вторичната табела, без потврда од Службен весник. Приближно: цел ден по земјата на денот; Уредбата брои 24 часа од преминот на границата и половина дневница за 8–12 часа.'
  )
  returning id into v_set;

  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', c.cents, null
  from (values
    ('DE', 8700), ('AT', 9400), ('IT', 7600), ('FR', 8500), ('NL', 9000), ('BE', 9200), ('LU', 8100),
    ('PL', 5300), ('CZ', 3200), ('SK', 8300), ('HU', 7900), ('SI', 8200), ('HR', 8100), ('RO', 2700),
    ('BG', 7500), ('GR', 6100), ('RS', 4800), ('XK', 4500), ('AL', 7400), ('ME', 7800), ('BA', 7500),
    ('TR', 4200), ('UA', 7900), ('MD', 10600), ('ES', 6400), ('PT', 8800), ('DK', 9700), ('SE', 9000),
    ('FI', 9200), ('NO', 10300), ('LT', 4500), ('LV', 4100), ('IE', 8600)
  ) as c (country, cents);
end;
$$;
