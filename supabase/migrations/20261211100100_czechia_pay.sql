-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · оплата и суточные водителя: Чехия (03.12.2026)
--
-- Исследование: docs/countries/cz.md, раздел 4. Справочно, как и прочие
-- шаблоны: окончательную зарплату считает работодатель.
--
--   1. Правило суточных CZ_ZP (src/lib/pay/allowances.ts): туземное
--      stravné по трём полосам (5–12 / > 12 / > 18 ч), зарубежное — доля
--      ставки страны по времени (> 18 ч — 1, > 12 ч — 2/3, от 1 ч — 1/3),
--      сокращение за бесплатное питание 70 / 35 / 25 %. Время за границей —
--      по длине смены дня: оценка.
--   2. Шаблон оплаты CZ_ZP_MIN — zákoník práce и минимальная зарплата
--      2026 (22 400 Kč / 134,40 Kč в час; с 01.01.2027 — 148,30 Kč).
--      Надбавки (§ 114, 116, 118) закон считает от průměrný výdělek, здесь —
--      от ставки: приближение, сказано в примечании шаблона.
--   3. Шаблон суточных CZ_ZP_STRAVNE: vyhláška MPSV 573/2025 Sb. и
--      vyhláška MF 489/2025 Sb. (ставки 2026). CH (75 CHF) и GB (45 GBP)
--      не внесены: валют CHF и GBP в домене currency_code нет.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Правило CZ_ZP ──────────────────────────────────────────────

alter table public.allowance_rule_sets
  drop constraint allowance_rule_sets_rule;

alter table public.allowance_rule_sets
  add constraint allowance_rule_sets_rule check (
    rule in ('PL_DOMESTIC', 'PL_INTERNATIONAL', 'EE_ABROAD', 'LV_TRIP', 'LT_ABROAD', 'GENERIC', 'BE_SEJOUR', 'NL_CAO_HOURLY', 'CZ_ZP')
  );

-- ── 2–3. Шаблоны ──────────────────────────────────────────────────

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
    null, 'CZ · Zákoník práce — minimum 2026 (přibližně)', date '2026-01-01', 13440, 480, 'WEEK',
    2400, null, false,
    1440, 2500, 2500, '22:00', '06:00', 0, 1000,
    1000, 1000, false, 10000, 10000, 0,
    'Přibližně: příplatky za přesčas 25 % (§ 114), noc 10 % (§ 116), sobotu a neděli 10 % (§ 118) se podle zákona počítají z průměrného výdělku, zde ze sazby. Svátek: náhradní volno, nebo po dohodě příplatek alespoň 100 % (§ 115). Pracovní doba řidičů — nařízení vlády č. 589/2006 Sb. (nezohledněno).',
    'CZK', 'CZ', 'CZ_ZP_MIN', 'LEGAL',
    'Zákon č. 262/2006 Sb., zákoník práce, § 78 odst. 1 písm. j), § 79, § 114–116, § 118; minimální mzda 22 400 Kč / 134,40 Kč za hodinu (sdělení MPSV č. 356/2025 Sb.), od 1.1.2027 24 900 Kč / 148,30 Kč (sdělení č. 171/2026 Sb.).',
    2240000, 2240000,
    '[{"from": "2026-01-01", "cents": 13440}, {"from": "2027-01-01", "cents": 14830}]'::jsonb
  );

  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'CZ · Tuzemské a zahraniční stravné 2026', 'CZ', 'CZ_ZP_STRAVNE', date '2026-01-01', 'CZK', 'CZ_ZP',
    '{"domestic_cents": [15500, 23600, 37000], "meal_cut_bps": [7000, 3500, 2500]}'::jsonb, 'LEGAL',
    'Zákoník práce § 163, § 170, § 180; vyhláška MPSV č. 573/2025 Sb. (tuzemské stravné 155 / 236 / 370 Kč), vyhláška MF č. 489/2025 Sb. (základní sazby zahraničního stravného 2026). Doba v zahraničí se odhaduje z délky směny; kapesné (až 40 %) se nepočítá. CH a GB chybí: sazby jsou v CHF a GBP.'
  )
  returning id into v_set;

  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', c.cents, null
  from (values
    ('DE', 5000), ('AT', 4500), ('PL', 5000), ('SK', 4000), ('HU', 5000), ('NL', 5000), ('BE', 5000),
    ('FR', 5000), ('IT', 5500), ('DK', 6500), ('SE', 6500), ('FI', 6500), ('NO', 6500), ('LT', 4500),
    ('LV', 4500), ('EE', 4500), ('RO', 4500), ('BG', 4500), ('LU', 5500), ('ES', 5000), ('SI', 4000),
    ('HR', 5000), ('UA', 4500), ('TR', 5000), ('RS', 4000)
  ) as c (country, cents);
end;
$$;
