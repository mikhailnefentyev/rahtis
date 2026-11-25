-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · оплата и суточные водителя: Бельгия и Нидерланды (25.11.2026)
--
-- Исследование: docs/countries/be.md разд. 4, docs/countries/nl.md разд. 4.
-- Справочно, как и прочие шаблоны: окончательную зарплату считает
-- работодатель.
--
-- Что добавлено в движок (src/lib/driverPay.ts, src/lib/pay/allowances.ts):
--   1. Сверхурочные за календарную неделю (overtime_basis 'WEEK'): норма
--      недели, необязательный дневной предел (BE 9 ч — минуты сверх него
--      в недельную сумму не идут, «не считать дважды»), только пн–пт
--      (NL: суббота — своя надбавка +50 %).
--   2. Минимум ставки часа по датам (min_hourly_floor) — NL WML 14,99 € с
--      1.7.2026 и 15,29 € с 1.1.2027 (CAO ст. 25: ниже WML — платить WML).
--   3. Оплата времени готовности долей ставки (availability_bps; BE
--      temps de disponibilité 99 %). Отметки «ожидание» в приложении
--      водителя пока нет — поле для расчёта.
--   4. Праздники BE и NL — в коде (countryHolidays).
--   5. Суточные BE_SEJOUR (начатые 24 ч от выезда) и NL_CAO_HOURLY (часы
--      по окнам суток, разовая сумма, промежуточный день, overstaan).
--
-- Не подтверждено первоисточником — помечено в шаблонах «arvio / estimate»:
--   BE — ставки PC 140.03 с 1.1.2026 из сводки профсоюза ACV-CSC (не
--        текст CCT), окно ночной надбавки 20:00–06:00 (CCT 2026 меняла
--        окно), деление séjour +24u / −24u;
--   NL — шкала водителя (C национальный, D международный) — по вторичным
--        источникам, функцию определяет функциехандбук TLN.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Новые правила набора оплаты ─────────────────────────────────

alter table public.tes_rule_sets
  drop constraint tes_rule_sets_overtime_basis;

alter table public.tes_rule_sets
  add constraint tes_rule_sets_overtime_basis check (overtime_basis in ('DAY', 'PERIOD', 'WEEK')),
  add column weekly_regular_minutes integer not null default 2400,
  add column week_daily_limit_minutes integer,
  add column week_weekdays_only boolean not null default false,
  add column availability_bps integer not null default 10000,
  add column min_hourly_floor jsonb not null default '[]'::jsonb,
  add constraint tes_rule_sets_weekly_minutes check (weekly_regular_minutes between 60 and 10080),
  add constraint tes_rule_sets_week_daily_limit check (week_daily_limit_minutes is null or week_daily_limit_minutes between 60 and 1440),
  add constraint tes_rule_sets_availability_bps check (availability_bps between 0 and 30000),
  add constraint tes_rule_sets_min_hourly_floor check (jsonb_typeof(min_hourly_floor) = 'array');

comment on column public.tes_rule_sets.overtime_basis is
  'DAY — сверх дневной нормы; PERIOD — сверх нормы 2-недельного периода (jaksotyö); WEEK — сверх недельной нормы календарной недели (NL CAO, BE).';
comment on column public.tes_rule_sets.weekly_regular_minutes is
  'WEEK: норма недели в минутах (2400 = 40 ч).';
comment on column public.tes_rule_sets.week_daily_limit_minutes is
  'WEEK: дневной предел; минуты сверх него — сверхурочные и в недельную сумму не идут (BE 9 ч). NULL — только недельная норма.';
comment on column public.tes_rule_sets.week_weekdays_only is
  'WEEK: в недельную норму идут только дни пн–пт (NL CAO ст. 27: суббота оплачивается надбавкой +50 % отдельно).';
comment on column public.tes_rule_sets.availability_bps is
  'Оплата времени готовности (BE temps de disponibilité) долей ставки, б.п.: 9900 = 99 %.';
comment on column public.tes_rule_sets.min_hourly_floor is
  'Минимум ставки часа по датам: [{"from": "2026-07-01", "cents": 1499}]. Ставка дня не ниже последнего с from ≤ дня (NL WML).';

/*
 * Права на tes_rule_sets выданы на таблицу целиком (20260921140000:
 * grant select, insert, update, delete) — новым колонкам отдельные
 * grant не нужны. Проверено 25.11.2026: поколоночных прав у таблицы нет.
 */


-- ── 2. Новые правила суточных ──────────────────────────────────────

alter table public.allowance_rule_sets
  drop constraint allowance_rule_sets_rule;

alter table public.allowance_rule_sets
  add constraint allowance_rule_sets_rule check (
    rule in ('PL_DOMESTIC', 'PL_INTERNATIONAL', 'EE_ABROAD', 'LV_TRIP', 'LT_ABROAD', 'GENERIC', 'BE_SEJOUR', 'NL_CAO_HOURLY')
  );


-- ── 3. Копия шаблона переносит новые колонки ───────────────────────
-- Последнее определение — 20261105120000_pay_countries.sql.

create or replace function public.copy_tes_template(p_template_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company_id uuid := (select app.current_company_id());
  v_id uuid;
begin
  if (select app.current_party_role()) is distinct from 'CARRIER' then
    raise exception 'Копировать шаблон может только перевозчик.' using errcode = '42501';
  end if;

  insert into public.tes_rule_sets (
    company_id, name, valid_from, base_hourly_cents,
    daily_regular_minutes, overtime1_minutes, overtime1_bps, overtime2_bps,
    evening_start, evening_end, evening_cents, evening_bps,
    night_start, night_end, night_cents, night_bps,
    saturday_bps, sunday_bps, overtime_basis, period_regular_minutes, period_anchor,
    holidays_as_sunday, min_paid_minutes, note, based_on, created_by,
    currency, country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents, holiday_bps,
    weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only, availability_bps, min_hourly_floor
  )
  select
    v_company_id, name, valid_from, base_hourly_cents,
    daily_regular_minutes, overtime1_minutes, overtime1_bps, overtime2_bps,
    evening_start, evening_end, evening_cents, evening_bps,
    night_start, night_end, night_cents, night_bps,
    saturday_bps, sunday_bps, overtime_basis, period_regular_minutes, period_anchor,
    holidays_as_sunday, min_paid_minutes, note, id, (select auth.uid()),
    currency, country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents, holiday_bps,
    weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only, availability_bps, min_hourly_floor
  from public.tes_rule_sets
  where id = p_template_id and company_id is null
  returning id into v_id;

  if v_id is null then
    raise exception 'Шаблон не найден.' using errcode = 'P0002';
  end if;

  insert into public.tes_wage_rates (rule_set_id, grade, label, sort, valid_from, hourly_cents)
  select v_id, grade, label, sort, valid_from, hourly_cents
  from public.tes_wage_rates
  where rule_set_id = p_template_id;

  return v_id;
end;
$$;

revoke all on function public.copy_tes_template(uuid) from public, anon;
grant execute on function public.copy_tes_template(uuid) to authenticated;


-- ── 4. Шаблоны оплаты ──────────────────────────────────────────────

do $$
declare
  v_set uuid;
begin
  /*
   * BE · PC/PSC 140.03, rijdend personeel / personnel roulant, 38 ч.
   * Неделя 38 ч (456 мин/день — допущение 38/5); сверхурочные — сверх 9 ч
   * в день и 40 ч в неделю, +50 % (SIRS 3.2.1.1); воскресенье и праздник
   * +100 %; готовность 99 % ставки; ночь — фиксированная сумма в час.
   * Ступень _N — надбавка за стаж в компании (N лет), €/ч, к ставке уровня.
   */
  insert into public.tes_rule_sets (
    company_id, name, valid_from, base_hourly_cents, daily_regular_minutes, overtime_basis,
    weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only,
    overtime1_minutes, overtime1_bps, overtime2_bps, night_start, night_end, night_cents, night_bps,
    saturday_bps, sunday_bps, holidays_as_sunday, holiday_bps, availability_bps, min_paid_minutes, note, currency,
    country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents
  ) values (
    null, 'BE · PC 140.03 rijdend personeel / personnel roulant (38 u) — arvio / estimate', date '2026-01-01', 1493, 456, 'WEEK',
    2400, 540, false,
    1440, 5000, 5000, '20:00', '06:00', 189, 0,
    0, 10000, true, 0, 9900, 0,
    'Arvio / estimate / schatting: lonen per 1.1.2026 (+2,18 %) uit de vakbondsfiche ACV-CSC, niet uit de tekst van de cao; nachtpremie 1,8870 €/u vanaf 20:00 (venster na de cao 2026 niet bevestigd). Uurlonen afgerond op cent (14,9255 → 14,93). Beschikbaarheidstijd 99 %. RGPT-vergoeding 1,8175 €/dag en studenten 90 % niet inbegrepen. Trede = anciënniteit in de onderneming.',
    'EUR', 'BE', 'BE_PC140_03', 'LEGAL',
    'PC/PSC 140.03; SIRS Guidelines secteur Transport 28.03.2024 §3.2.1, 3.4.1 — https://www.siod.belgie.be/sites/default/files/2024-03/20240328_SIRS_Guidelines_secteur_Transport_FR.pdf ; tarifs: ACV-CSC Transcom Flash CP 140.03 01/01/2026 (secondary source, CCT text not read). Arvio / estimate.',
    null, null
  )
  returning id into v_set;

  insert into public.tes_wage_rates (rule_set_id, grade, label, sort, valid_from, hourly_cents)
  select v_set,
    l.code || '_' || s.years,
    l.label || ', ' || case when s.years = 0 then 'anciënniteit < 1 j' else 'anciënniteit ' || s.years || '+ j' end,
    l.sort * 10 + s.ord,
    date '2026-01-01',
    round((l.hourly + s.extra) * 100)::integer
  from (values
    ('N1', 'Niveau 1 (38 u)', 1, 14.9255),
    ('N2', 'Niveau 2 (38 u)', 2, 15.4490),
    ('N3', 'Niveau 3 (38 u)', 3, 15.6285),
    ('N4', 'Niveau 4 (38 u)', 4, 15.8075)
  ) as l (code, label, sort, hourly)
  cross join (values
    (0, 0, 0.0000),
    (1, 1, 0.0695),
    (3, 2, 0.1415),
    (5, 3, 0.2135),
    (8, 4, 0.2855),
    (10, 5, 0.3575),
    (15, 6, 0.4295),
    (20, 7, 0.5015)
  ) as s (years, ord, extra);

  /*
   * NL · CAO Beroepsgoederenvervoer 2026 (AVV Stcrt. 2026, 7211 — до
   * 31.12.2026). Сверхурочные — часы пн–пт сверх 40 ч в неделю, +30 %
   * (ст. 27, 29); суббота +50 %, воскресенье +100 % (ст. 33); праздник
   * +100 % (ст. 33 п. 6); ночь 21–05 +19 % — только однодневные рейсы
   * (ст. 37). Ступень _N — год стажа в функции (ст. 19–21): C_0 = C1.
   * Ставка не ниже WML на дату.
   */
  insert into public.tes_rule_sets (
    company_id, name, valid_from, base_hourly_cents, daily_regular_minutes, overtime_basis,
    weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only,
    overtime1_minutes, overtime1_bps, overtime2_bps, night_start, night_end, night_cents, night_bps,
    saturday_bps, sunday_bps, holidays_as_sunday, holiday_bps, availability_bps, min_paid_minutes, note, currency,
    country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents, min_hourly_floor
  ) values (
    null, 'NL · CAO Beroepsgoederenvervoer 2026, schaal C (nationaal) — schaal: arvio / estimate', date '2026-01-01', 1563, 480, 'WEEK',
    2400, null, true,
    1440, 3000, 3000, '21:00', '05:00', 0, 1900,
    5000, 10000, false, 10000, 10000, 0,
    'Arvio / estimate / schatting: schaal C voor nationaal vervoer volgt uit secundaire bronnen — de functie bepaalt het TLN-functiehandboek. Nachttoeslag 19 % (21:00–05:00) geldt alleen bij eendaagse ritten — zet hem op 0 bij meerdaagse. Tijd-voor-tijd (meer dan 220 u per 4 weken) en ploegentoeslag niet inbegrepen. Uurloon nooit onder het wettelijk minimumloon (14,99 € vanaf 1.7.2026, 15,29 € vanaf 1.1.2027).',
    'EUR', 'NL', 'NL_CAO_BGV_C', 'LEGAL',
    'CAO Beroepsgoederenvervoer over de weg en de verhuur van mobiele kranen 1.1.2026–1.1.2027, art. 19–21, 25, 26a, 27, 29, 32, 33, 37; AVV Stcrt. 2026, 7211 (t/m 31.12.2026); Wet minimumloon — rijksoverheid.nl bedragen minimumloon 2026/2027.',
    null, 260706,
    '[{"from": "2026-01-01", "cents": 1471}, {"from": "2026-07-01", "cents": 1499}, {"from": "2027-01-01", "cents": 1529}]'::jsonb
  )
  returning id into v_set;

  insert into public.tes_wage_rates (rule_set_id, grade, label, sort, valid_from, hourly_cents)
  select v_set, 'C_' || r.step, 'Chauffeur schaal C, trede C' || (r.step + 1), 30 + r.step, date '2026-01-01', r.cents
  from (values (0, 1563), (1, 1625), (2, 1690), (3, 1758), (4, 1828), (5, 1901)) as r (step, cents);

  insert into public.tes_rule_sets (
    company_id, name, valid_from, base_hourly_cents, daily_regular_minutes, overtime_basis,
    weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only,
    overtime1_minutes, overtime1_bps, overtime2_bps, night_start, night_end, night_cents, night_bps,
    saturday_bps, sunday_bps, holidays_as_sunday, holiday_bps, availability_bps, min_paid_minutes, note, currency,
    country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents, min_hourly_floor
  ) values (
    null, 'NL · CAO Beroepsgoederenvervoer 2026, schaal D (internationaal) — schaal: arvio / estimate', date '2026-01-01', 1664, 480, 'WEEK',
    2400, null, true,
    1440, 3000, 3000, null, null, 0, 0,
    5000, 10000, false, 10000, 10000, 0,
    'Arvio / estimate / schatting: schaal D voor internationaal vervoer volgt uit secundaire bronnen — de functie bepaalt het TLN-functiehandboek. Nachttoeslag (art. 37) geldt alleen bij eendaagse ritten en staat hier uit. Tijd-voor-tijd (meer dan 220 u per 4 weken) niet inbegrepen. Uurloon nooit onder het wettelijk minimumloon (14,99 € vanaf 1.7.2026, 15,29 € vanaf 1.1.2027).',
    'EUR', 'NL', 'NL_CAO_BGV_D', 'LEGAL',
    'CAO Beroepsgoederenvervoer over de weg en de verhuur van mobiele kranen 1.1.2026–1.1.2027, art. 19–21, 25, 26a, 27, 29, 32, 33; AVV Stcrt. 2026, 7211 (t/m 31.12.2026); Wet minimumloon — rijksoverheid.nl bedragen minimumloon 2026/2027.',
    null, 260706,
    '[{"from": "2026-01-01", "cents": 1471}, {"from": "2026-07-01", "cents": 1499}, {"from": "2027-01-01", "cents": 1529}]'::jsonb
  )
  returning id into v_set;

  insert into public.tes_wage_rates (rule_set_id, grade, label, sort, valid_from, hourly_cents)
  select v_set, 'D_' || r.step, 'Chauffeur schaal D, trede D' || (r.step + 1), 40 + r.step, date '2026-01-01', r.cents
  from (values (0, 1664), (1, 1730), (2, 1799), (3, 1871), (4, 1946), (5, 2024)) as r (step, cents);
end;
$$;


-- ── 5. Шаблоны суточных ────────────────────────────────────────────

insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
values (
  null, 'BE · Verblijfsvergoeding / indemnité de séjour PC 140.03 — arvio / estimate', 'BE', 'BE_PC140_SEJOUR', date '2026-01-01', 'EUR', 'BE_SEJOUR',
  '{"over24Cents": 4793, "under24Cents": 1943, "fixedStayAbroadCents": 1303, "hotelPaidByEmployer": true}'::jsonb,
  'LEGAL',
  'Per begonnen periode van 24 u vanaf vertrek, als de chauffeur dienstnoodzakelijk rust buiten zijn woonplaats (SIRS Guidelines Transport 2024, 3.4.1). Bedragen per 1.1.2026 uit de vakbondsfiche ACV-CSC (+24u 47,9310 €, −24u 19,4285 €) — arvio / estimate: de afbakening +24u / −24u is niet bevestigd in de cao-tekst. Hotel ten laste van de werkgever. Nachten buiten de woonplaats: markeer ze in het dagrapport (cabine / hotel).'
);

insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
values (
  null, 'NL · Verblijfkosten CAO Beroepsgoederenvervoer 2026 (art. 40)', 'NL', 'NL_CAO_VERBLIJF', date '2026-01-01', 'EUR', 'NL_CAO_HOURLY',
  '{"one_day": {"min_hours": 4, "hour_cents": 83, "evening_from": "18:00", "evening_to": "24:00", "evening_cents": 377, "evening_if_departure_before": "14:00", "late_bonus_cents": 1573, "late_bonus_if_departure_after": "14:00", "late_bonus_min_hours": 12}, "multi_day": {"first_hour_cents": 165, "first_evening_from": "17:00", "first_evening_cents": 377, "first_evening_if_departure_before": "17:00", "middle_day_cents": 6504, "last_hour_cents": 165, "last_evening_from": "18:00", "last_evening_cents": 377}, "overstaan": {"net_cents": 1573, "gross_cents": 2820}}'::jsonb,
  'LEGAL',
  'CAO Beroepsgoederenvervoer 2026 art. 40 lid 3–4 (bedragen per 1.1.2026, netto), art. 40b (bewaakte parking). Eendaagse rit: > 4 u 0,83 €/u, 18–24 u 3,77 €/u bij vertrek vóór 14:00, + 15,73 € bij vertrek na 14:00 en ≥ 12 u. Meerdaagse rit: eerste dag 1,65 €/u (17–24 u 3,77 €/u bij vertrek vóór 17:00), tussenliggende dag 65,04 €, laatste dag 1,65 €/u (18–24 u 3,77 €/u) — arvio / estimate voor de laatste dag (art. 40 lid 3c). Overstaan: 15,73 € netto + 28,20 € bruto. Nachten buiten de standplaats: markeer ze in het dagrapport.'
);
