-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · оплата и суточные водителя: Австрия и Люксембург (26.11.2026)
--
-- Исследование: docs/market/at-lu-legislation-2026-11.md § 2.4. Справочно,
-- как и прочие шаблоны: окончательную зарплату считает работодатель.
--
-- Решение владельца 26.11.2026: движок НЕ расширяется (ночная надбавка
-- только за сверхурочные, усреднение за 26 недель, 13-я и 14-я зарплаты
-- Австрии) — шаблоны используют ближайшие существующие правила, а в
-- расчёте для австрийской компании показывается предупреждение
-- «приблизительно» (src/lib/pay/allowances.ts, код APPROXIMATION).
-- Суточные — существующее правило GENERIC (ставка за день по стране).
--
-- Источники:
--   AT — WKO, Lohnordnung и Kollektivvertrag Güterbeförderungsgewerbe,
--        Arbeiter, с 01.01.2026 (wko.at/kollektivvertrag/…-2026, прочитано
--        26.11.2026): ставки групп 2, 3, 4 и 6 по ступеням a–e (стаж в
--        предприятии до 5, 5–10, 10–15, 15–20, больше 20 лет); норма 40 ч,
--        день до 10 ч; Überstunden +50 %; Taggeld Inland 27,60 € (> 3 ч —
--        1/12 за начатый час), Nächtigungsgeld 15,00 €; Auslandstaggeld —
--        Tabelle 1. Праздник: доплата за работу в праздник — ARG § 9 Abs. 5
--        (НЕ прочитано — +100 % как оценка).
--   LU — ITM, сетка «Transports professionnels de marchandises par route»
--        на 01.06.2026, индекс 992,24 (PDF прочитан 26.11.2026): месячные
--        ставки по категориям прав и стажу; ставка часа = месячная / 173
--        (делитель НЕ подтверждён для LU). Надбавки — пересказ CCT на
--        странице ITM: сверхурочные +40 % (ст. 34), ночь 22–06 +15 %
--        (ст. 10.3, 23), воскресенье +70 % (ст. 10.1), праздник +100 %.
--        SSM неквалифицированный 16,02 €/ч с 01.06.2026 (guichet.lu).
--        Frais de route (ст. 31): питание 3,50 € в стране / 9,50 € за
--        границей (от 6 ч; второе — от 10 ч), découcher 1,50 / 7,50 € —
--        суммы ITM; по сводке drh.lu пересмотр 2025 года мог их поднять
--        до вычитаемого максимума ACD — НЕ подтверждено, взяты меньшие.
-- ═══════════════════════════════════════════════════════════════════

do $$
declare
  v_set uuid;
begin
  /*
   * AT · KV Güterbeförderungsgewerbe 2026. Неделя 40 ч, день до 10 ч
   * (минуты сверх 10 ч — сверхурочные), сверхурочные +50 %. Ночная
   * надбавка KV (+100 % только за ночные сверхурочные 20–05) и
   * Durchrechnung до 26 недель движок не считает — в расчёте предупреждение.
   * Ступень _N — полных лет стажа в предприятии (0, 5, 10, 15, 20).
   */
  insert into public.tes_rule_sets (
    company_id, name, valid_from, base_hourly_cents, daily_regular_minutes, overtime_basis,
    weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only,
    overtime1_minutes, overtime1_bps, overtime2_bps, night_start, night_end, night_cents, night_bps,
    saturday_bps, sunday_bps, holidays_as_sunday, holiday_bps, availability_bps, min_paid_minutes, note, currency,
    country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents
  ) values (
    null, 'AT · KV Güterbeförderungsgewerbe 2026 (Lenker) — Näherung / approximation', date '2026-01-01', 1292, 480, 'WEEK',
    2400, 600, false,
    1440, 5000, 5000, null, null, 0, 0,
    0, 0, false, 10000, 10000, 0,
    'Näherung: Nachtüberstunden (20–05 Uhr, +100 %), Durchrechnung bis 26 Wochen sowie Urlaubszuschuss und Weihnachtsremuneration (je 4,33 Wochenlöhne + 25 %) werden nicht berechnet. Feiertagsarbeit +100 % nach ARG § 9 Abs. 5 — Schätzung. Stufe = volle Jahre Betriebszugehörigkeit (a bis 5, b 5–10, c 10–15, d 15–20, e über 20).',
    'EUR', 'AT', 'AT_KV_GBG', 'LEGAL',
    'Kollektivvertrag und Lohnordnung Güterbeförderungsgewerbe, Arbeiter/innen, gültig ab 1.1.2026 (WKO: wko.at/kollektivvertrag/lohnordnung-gueterbefoerderungsgewerbe-2026, …/kollektivvertrag-gueterbefoerderungsgewerbe-2026): Art. V, VI (40 h, Überstunden 50 %), VIa, VIII. Näherung / approximation.',
    223516, 217807
  )
  returning id into v_set;

  insert into public.tes_wage_rates (rule_set_id, grade, label, sort, valid_from, hourly_cents)
  select v_set, l.code || '_' || s.years, l.label || ', Stufe ' || s.step, l.sort * 10 + s.ord, date '2026-01-01', s.cents
  from (values
    ('G2', 'LG 2 Lkw > 3,5 t bis 3 Achsen', 2),
    ('G3', 'LG 3 Lkw > 3,5 t über 3 Achsen', 3),
    ('G4', 'LG 4 Kraftwagenzug / Sattelkraftfahrzeug', 4),
    ('G63', 'LG 6.3 Berufskraftfahrer (LAP), Kraftwagenzug / Sattel', 6)
  ) as l (code, label, sort)
  join (values
    ('G2', 0, 'a', 0, 1259), ('G2', 5, 'b', 1, 1292), ('G2', 10, 'c', 2, 1323), ('G2', 15, 'd', 3, 1363), ('G2', 20, 'e', 4, 1394),
    ('G3', 0, 'a', 0, 1278), ('G3', 5, 'b', 1, 1307), ('G3', 10, 'c', 2, 1344), ('G3', 15, 'd', 3, 1379), ('G3', 20, 'e', 4, 1412),
    ('G4', 0, 'a', 0, 1292), ('G4', 5, 'b', 1, 1323), ('G4', 10, 'c', 2, 1363), ('G4', 15, 'd', 3, 1394), ('G4', 20, 'e', 4, 1427),
    ('G63', 0, 'a', 0, 1363), ('G63', 5, 'b', 1, 1394), ('G63', 10, 'c', 2, 1427), ('G63', 15, 'd', 3, 1459), ('G63', 20, 'e', 4, 1492)
  ) as s (code, years, step, ord, cents) on s.code = l.code;

  /*
   * LU · CCT Transports et logistique (général. obligatoire, RGD 03.07.2025).
   * Ставка часа — месячная сетка ITM / 173. Неделя 40 ч — оценка (CCT для
   * водителей задаёт средние 48 ч за 4 месяца, нормы недели не даёт).
   * Ступень _N — полных лет службы: 0 (1–3), 3 (4–6), 6, 9 … 24 (25+).
   */
  insert into public.tes_rule_sets (
    company_id, name, valid_from, base_hourly_cents, daily_regular_minutes, overtime_basis,
    weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only,
    overtime1_minutes, overtime1_bps, overtime2_bps, night_start, night_end, night_cents, night_bps,
    saturday_bps, sunday_bps, holidays_as_sunday, holiday_bps, availability_bps, min_paid_minutes, note, currency,
    country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents, min_hourly_floor
  ) values (
    null, 'LU · CCT Transports et logistique, chauffeurs (barème 01.06.2026) — estimation', date '2026-06-01', 1923, 480, 'WEEK',
    2400, null, false,
    1440, 4000, 4000, '22:00', '06:00', 0, 1500,
    0, 7000, false, 10000, 10000, 0,
    'Estimation : taux horaire = barème mensuel ITM / 173 ; semaine de 40 h retenue pour le calcul (la CCT prévoit pour les conducteurs une moyenne de 48 h sur 4 mois). Majorations d’après le résumé ITM de la CCT : heures supplémentaires 40 %, nuit 22–06 h 15 %, dimanche 70 %, jour férié 100 %. Échelon = années de service complètes.',
    'EUR', 'LU', 'LU_CCT_TL', 'LEGAL',
    'Convention collective Transports et logistique 2025–2026, déclarée d’obligation générale (règl. g.-d. du 3 juillet 2025, Mémorial A n° 289) ; barème ITM « Transports professionnels de marchandises par route », indice 992,24, 01.06.2026 ; art. 10, 20, 23, 34 selon itm.public.lu ; salaire social minimum 16,02 €/h au 01.06.2026 (guichet.lu, paramètres sociaux).',
    332627, 277133,
    '[{"from": "2026-06-01", "cents": 1602}]'::jsonb
  )
  returning id into v_set;

  insert into public.tes_wage_rates (rule_set_id, grade, label, sort, valid_from, hourly_cents)
  select v_set, l.code || '_' || s.years, l.label || ', ' || s.label, l.sort * 20 + s.ord, date '2026-06-01',
    round((case when l.code = 'III' then s.cat3 else s.cat5 end) * 100 / 173)::integer
  from (values ('III', 'Catégorie III (permis C)', 3), ('V', 'Catégorie V (permis CE)', 5)) as l (code, label, sort)
  cross join (values
    (0, 0, '1–3 ans', 3326.27, 3326.27),
    (3, 1, '4–6 ans', 3338.88, 3392.46),
    (6, 2, '7–9 ans', 3350.44, 3494.37),
    (9, 3, '10–12 ans', 3359.89, 3599.43),
    (12, 4, '13–15 ans', 3377.75, 3706.60),
    (15, 5, '16–18 ans', 3398.77, 3817.96),
    (18, 6, '19–21 ans', 3427.13, 3932.48),
    (21, 7, '22–24 ans', 3477.56, 4051.20),
    (24, 8, '25 ans et plus', 3551.11, 4172.02)
  ) as s (years, ord, label, cat3, cat5);
end;
$$;

-- ── Шаблоны суточных (правило GENERIC — ставка за день по стране) ──

do $$
declare
  v_set uuid;
begin
  /*
   * AT · KV Teil C: Taggeld Inland 27,60 € в день (больше 3 ч — 1/12 за
   * начатый час), Nächtigungsgeld 15,00 €; за границей — Tabelle 1
   * (Tages- / Nächtigungsgebühr), отсчёт от пересечения границы.
   * GENERIC считает полный день по стране дня и внутренний день — только с
   * ночёвкой вне дома: 1/12 за час и однодневные внутренние поездки не
   * считаются — приблизительно. Лимит ночлега — Nächtigungsgebühr.
   */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'AT · Tag- und Nächtigungsgeld KV Güterbeförderung 2026 — Näherung', 'AT', 'AT_KV_TAGGELD', date '2026-01-01', 'EUR', 'GENERIC', '{}'::jsonb, 'LEGAL',
    'Kollektivvertrag Güterbeförderungsgewerbe 2026, Teil C (WKO): Inland 27,60 € pro Kalendertag (über 3 Stunden je angefangene Stunde 1/12), Nächtigungsgeld 15,00 €; Ausland nach Tabelle 1 ab Grenzübertritt, Wochenendruhe im Ausland nach Gebührenstufe 3 (Tabelle 2, nicht enthalten). Näherung: hier ganze Tage nach dem Land des Tages, Inlandstage nur mit Nächtigung außer Haus.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, r.country, 'EUR', r.day_cents, r.night_cents
  from (values
    ('AT', 2760, 1500), ('DE', 2980, 2362), ('IT', 3014, 2362), ('CH', 3102, 2748), ('LI', 2329, 1545),
    ('CZ', 2594, 2042), ('SK', 2362, 1347), ('HU', 2240, 2240), ('SI', 2594, 1975), ('HR', 2594, 1975),
    ('BA', 2594, 1975), ('RS', 2594, 1975), ('ME', 2594, 1975), ('MK', 2594, 1975), ('AL', 2362, 1754),
    ('BE', 2980, 1898), ('NL', 2980, 2362), ('LU', 2980, 1898), ('FR', 2748, 2019), ('ES', 2892, 2572),
    ('PT', 2362, 1898), ('GB', 3102, 3057), ('IE', 3102, 2791), ('IS', 3201, 2649), ('DK', 3488, 3488),
    ('SE', 3608, 3488), ('NO', 3608, 3488), ('FI', 3488, 3488), ('EE', 3102, 2594), ('LV', 3102, 2594),
    ('LT', 3102, 2594), ('PL', 2748, 2119), ('RO', 3102, 2284), ('BG', 2594, 1898), ('GR', 2406, 1975),
    ('MT', 2527, 2527), ('CY', 2406, 2572), ('TR', 2594, 3057), ('UA', 3102, 2594), ('MD', 3102, 2594)
  ) as r (country, day_cents, night_cents);

  /*
   * LU · CCT art. 31 (суммы ITM): в стране — питание 3,50 € (от 6 ч;
   * второе — от 10 ч) и découcher 1,50 €; за границей (дальше 25 км от
   * границы) — 9,50 € и 7,50 €. День здесь = два питания и ночь:
   * LU 8,50 €, за границей 26,50 € (надбавка 2,50 € после 24 ч не
   * учтена). Возможно, суммы ниже действующих (см. шапку) — оценка.
   */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'LU · Frais de route CCT Transports et logistique (art. 31) — estimation', 'LU', 'LU_CCT_FRAIS', date '2026-01-01', 'EUR', 'GENERIC', '{}'::jsonb, 'LEGAL',
    'CCT Transports et logistique 2025–2026, art. 31, montants selon le résumé ITM : repas 3,50 € au pays / 9,50 € à l’étranger (déplacement d’au moins 6 h, second repas à partir de 10 h), découcher 1,50 € / 7,50 €, supplément étranger au-delà de 24 h 2,50 € (non inclus). Étranger = au-delà de 25 km de la frontière. Estimation : journée complète = deux repas et un découcher ; la révision 2025 a pu porter ces montants au maximum déductible (ACD) — à vérifier.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', case when c.country = 'LU' then 850 else 2650 end, null
  from (values ('LU'), ('BE'), ('FR'), ('DE'), ('NL'), ('AT'), ('CH'), ('IT'), ('ES'), ('PT'), ('PL'), ('CZ'), ('SK'), ('HU'),
    ('SI'), ('HR'), ('DK'), ('SE'), ('FI'), ('NO'), ('GB'), ('IE'), ('RO'), ('BG'), ('EE'), ('LV'), ('LT')) as c (country);
end;
$$;
