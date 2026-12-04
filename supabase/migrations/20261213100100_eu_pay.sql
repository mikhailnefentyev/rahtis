-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · оплата и суточные водителя: 13 стран ЕС (04.12.2026)
--
-- Исследования: docs/countries/{fr,es,it,pt,ie,gr,cy,mt,bg,hr,si,sk,hu}.md,
-- раздел 4 и «allowances» / «minWage2026» в разделе 12. Справочно, как и
-- прочие шаблоны: окончательную зарплату считает работодатель. Движок не
-- расширяется — шаблоны берут ближайшие существующие правила, всё
-- приближённое сказано в примечании шаблона на языке страны (IE и MT —
-- по-английски: своего языка интерфейса нет).
--
-- 1. Шаблоны оплаты (tes_rule_sets) — минимум страны и законные надбавки:
--   FR  SMIC 12,51 €/ч, 1 897,35 €/мес. (35 ч) с 1.12.2026 — дата и
--       номер декрета не подтверждены (04.12.2026). Сверхурочные +25 % / +50 %
--       (L3121-36) — из закона, в исследовании нет: не подтверждено.
--       Ночь, воскресенье и праздники — по CCN 16, не внесены.
--   ES  SMI 1 221 € × 14 (17 094 €/год), с 1.1.2027 — 1 286 € × 14.
--       Месяц — годовая сумма / 12; час — год / 1 826 ч (расчёт, не
--       подтверждено). Надбавок закон не задаёт — convenio провинции.
--   IT  законного минимума нет: CCNL Logistica, водитель B3 — 2 010,37 €
--       (с 1.1.2027 — 2 050,37 €), неделя 39 ч. Час — месяц / 169 (расчёт,
--       не подтверждено). 13-я и 14-я — не подтверждено, не внесены.
--   PT  RMMG 920 € × 14 → месяц 1 073,33 €; час 920 × 14 / (52 × 40).
--       Сверхурочные 25 % / 37,5 % (CT art. 268, до 100 ч в год), ночь
--       22–07 +25 % (art. 266) — в исследовании нет: не подтверждено;
--       праздник +50 % (art. 269) — подтверждено.
--   IE  NMW 14,15 €/ч (S.I. 472/2025); с 1.1.2027 — 14,94 € (не
--       подтверждено). Законных процентов надбавок нет.
--   GR  920 €/мес. с 1.4.2026 (вторично). Ночь +25 %, воскресенье и
--       праздник +75 %, υπερεργασία 41–45 ч +20 %, υπερωρία +40 % — не
--       подтверждено (память исследователя). Час — 920 / 25 / 6,67 (расчёт).
--   CY  979 € при приёме, 1 088 € после 6 месяцев (вторично); надбавок в
--       общем законе нет. Неделя 40 ч — допущение.
--   MT  229,44 €/нед., 5,74 €/ч (S.L. 452.71) — подтверждено; надбавок
--       нет (есть ли Wage Regulation Order для перевозок — не подтверждено).
--   BG  МРЗ 620,20 € (вторично); сверхурочные +50 / +75 / +100 %
--       (чл. 262 КТ) — не подтверждено; суббота и воскресенье считаются
--       днями отдыха; час — расчёт.
--   HR  1 050 € (с 1.1.2027 — 1 130 €); проценты надбавок — в КД, не
--       внесены. Час — месяц / 173,33 (расчёт).
--   SI  1 481,88 €; надбавки — в КД, не внесены. Час — месяц / 174
--       (расчёт, не подтверждено).
--   SK  915 €, 5,259 €/ч (2027 — 972 €, час 2027 — расчёт). Сверхурочные
--       25 %, ночь 40 %, суббота 50 %, воскресенье 100 %, праздник 100 % —
--       не подтверждено (по памяти исследователя); закон считает часть из
--       них от минимальной часовой, здесь — от ставки.
--   HU  в форинтах: garantált bérminimum 373 200 Ft как оклад (водитель —
--       квалифицированная должность: допущение), minimálbér 322 800 Ft как
--       минимум, нижний предел часа 1 856 Ft (расчёт /173,92 — не
--       подтверждено). Надбавки Mt. — подтверждено: сверхурочные 50 %,
--       ночь 15 %, воскресенье 50 %, праздник 100 %; сменная 30 % не внесена.
--       Пределы сумм для форинта расширены в 20261213100000.
--
-- 2. Шаблоны суточных (allowance_rule_sets, правило GENERIC — полный день
--    по ставке страны дня; внутренний день — только с ночёвкой вне дома).
--    Где закон считает по часам или долями дня — приближение, сказано в
--    source_note. Ставки в валютах вне домена currency_code (CHF, GBP, USD)
--    не внесены.
--   FR  CCN 16, grand déplacement 2 repas + découcher 68,67 € — не
--       подтверждено (вторично; у другого источника 67,99 €); за границей —
--       та же сумма, надбавка ≈ +18 % не внесена (не подтверждено).
--   ES  налоговые пределы RIRPF art. 9: 53,34 € в стране, 91,35 € за
--       границей (с ночёвкой) — подтверждено.
--   IT  CCNL art. 62: 18–24 ч — 43,16 € / за границей 62,49 € — подтверждено.
--   PT  госшкала (верхняя полоса для работников): 65,89 € / 148,91 €.
--   IE  Revenue, ставки водителей с 29.1.2025, полоса ≥ €442 в неделю
--       (минимальная зарплата уже в ней): ночь в IE 93,71 €, Европа
--       173,56 €, GB 143,78 € — подтверждено.
--   BG  в стране 22 € (не подтверждено); за границей — Приложение № 2
--       Наредбы, ставок по странам в исследовании нет — не внесены,
--       перевозчик добавляет сам (расчёт покажет нехватку ставки).
--   HR  неналоговые пределы: в стране 30 €, за границей Odluka NN 16/2024
--       (действует ли в 2026 — не подтверждено).
--   SI  Uredba UL 102/2025 (приложение не открыто — не подтверждено),
--       в стране 27,81 € (частный сектор — не подтверждено).
--   SK  stravné с 1.12.2026: 21,70 € (> 18 ч); за границей — § 1a
--       мобильные работники автотранспорта (opatrenie 9/2026) —
--       подтверждено; CZ, SE, DK — в своей валюте.
--   HU  85 € в день международному водителю (285/2011 § 1) — подтверждено;
--       внутри страны 9 000 Ft — не подтверждено.
--   GR, CY, MT — законных суточных для частного сектора нет (исследование):
--       только шаблон оплаты.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Шаблоны оплаты ─────────────────────────────────────────────

insert into public.tes_rule_sets (
  company_id, name, valid_from, base_hourly_cents, daily_regular_minutes, overtime_basis,
  weekly_regular_minutes, week_daily_limit_minutes, week_weekdays_only,
  overtime1_minutes, overtime1_bps, overtime2_bps, night_start, night_end, night_cents, night_bps,
  saturday_bps, sunday_bps, holidays_as_sunday, holiday_bps, availability_bps, min_paid_minutes, note, currency,
  country, template_code, legality, source_note, base_monthly_cents, min_monthly_cents, min_hourly_floor
) values
  /* FR · 35 ч в неделю; 8 первых сверхурочных часов недели +25 %, дальше +50 %. */
  (
    null, 'FR · SMIC — Code du travail (approximation)', date '2026-12-01', 1251, 420, 'WEEK',
    2100, null, false,
    480, 2500, 5000, null, null, 0, 0,
    0, 0, false, 0, 10000, 0,
    'Approximation : SMIC 12,51 €/h, 1 897,35 €/mois pour 35 h. Heures supplémentaires au-delà de 35 h : +25 % pour les 8 premières, +50 % ensuite (art. L3121-36, à défaut d’accord). Non pris en compte : durées d’équivalence des conducteurs routiers, majorations de nuit, du dimanche et des jours fériés prévues par la CCN des transports routiers (IDCC 16), majoration de 100 % du 1er mai travaillé (art. L3133-6).',
    'EUR', 'FR', 'FR_SMIC_MIN', 'LEGAL',
    'Code du travail, art. L3121-27, L3121-36, L3133-6 ; SMIC 12,51 €/h, 1 897,35 €/mois (35 h) au 1.12.2026 selon service-public.gouv.fr (fiche F2300) ; décret n° 2026-1082 du 25.11.2026 — référence non confirmée sur Légifrance (04.12.2026). Taux des heures supplémentaires : non confirmé dans l’étude, repris du Code du travail.',
    189735, 189735,
    '[{"from": "2026-12-01", "cents": 1251}]'::jsonb
  ),
  /* ES · 14 pagas → месяц = год / 12; час = год / 1 826 ч (расчёт). */
  (
    null, 'ES · Salario mínimo interprofesional 2026 (aproximado)', date '2026-01-01', 936, 480, 'WEEK',
    2400, null, false,
    1440, 0, 0, null, null, 0, 0,
    0, 0, false, 0, 10000, 0,
    'Aproximado: SMI 1.221 € × 14 pagas, prorrateado en 12 meses (1.424,50 €); precio de la hora = 17.094 € / 1.826 h (cálculo propio, no confirmado). El Estatuto de los Trabajadores no fija recargos por horas extraordinarias, nocturnidad, domingos ni festivos: los fija el convenio colectivo provincial (no incluidos). Desde el 1.1.2027: SMI 1.286 € × 14.',
    'EUR', 'ES', 'ES_SMI_MIN', 'LEGAL',
    'Real Decreto 126/2026 (BOE 19.02.2026): SMI 2026 1.221 €/mes en 14 pagas, 17.094 €/año; Real Decreto 1013/2026 (BOE 19.11.2026): SMI 2027 1.286 €/mes, 18.004 €/año. Estatuto de los Trabajadores, arts. 35–37. Precio de la hora: cálculo propio, no confirmado (04.12.2026).',
    142450, 142450,
    '[{"from": "2026-01-01", "cents": 936}, {"from": "2027-01-01", "cents": 986}]'::jsonb
  ),
  /* IT · законного минимума нет: CCNL Logistica B3, неделя 39 ч (день 7 ч 48 мин). */
  (
    null, 'IT · CCNL Logistica, trasporto merci e spedizione — autista B3 2026 (approssimativo)', date '2026-01-01', 1190, 468, 'WEEK',
    2340, null, false,
    1440, 0, 0, null, null, 0, 0,
    0, 0, false, 0, 10000, 0,
    'Approssimativo: in Italia non esiste un salario minimo legale. Livello B3 (personale viaggiante, patente CE): minimo 1.970,37 € + EPA 40,00 € = 2.010,37 €/mese, dal 1.1.2027 2.050,37 €; orario settimanale 39 ore (art. 11 bis). Paga oraria = mensile / 169 (calcolo proprio). Maggiorazioni per straordinario, lavoro notturno e festivo secondo il CCNL: non incluse. Tredicesima e quattordicesima: non incluse.',
    'EUR', 'IT', 'IT_CCNL_LOG_B3', 'LEGAL',
    'CCNL Logistica, Trasporto merci e spedizione del 6.12.2024 (Filt-CGIL, Fit-CISL, Uiltrasporti; Confetra, ANITA e altri), tabelle retributive dal 1.1.2026 e dal 1.1.2027, art. 11 bis. Divisore orario 169 e mensilità aggiuntive: non confermati (04.12.2026).',
    201037, 201037,
    '[{"from": "2026-01-01", "cents": 1190}, {"from": "2027-01-01", "cents": 1213}]'::jsonb
  ),
  /* PT · сверхурочные считаются по дню: первый час +25 %, дальше +37,5 %. */
  (
    null, 'PT · Retribuição mínima mensal garantida 2026 (aproximado)', date '2026-01-01', 619, 480, 'DAY',
    2400, null, false,
    60, 2500, 3750, '22:00', '07:00', 0, 2500,
    0, 0, false, 5000, 10000, 0,
    'Aproximado: RMMG 920 € × 14, repartida por 12 meses (1.073,33 €); valor da hora = 920 × 14 / (52 × 40). Trabalho suplementar em dia útil: 25 % na primeira hora e 37,5 % nas seguintes (art. 268.º CT, até 100 horas por ano; acima disso 50 % e 75 %). Trabalho noturno 22h–7h: 25 % (art. 266.º). Feriado: 50 % ou descanso compensatório (art. 269.º). O dia de descanso semanal (50 %) não é calculado à parte. Madeira: 980 €.',
    'EUR', 'PT', 'PT_RMMG_MIN', 'LEGAL',
    'Decreto-Lei n.º 139/2025, de 29.12.2025 (RMMG 920 € desde 1.1.2026); DLR n.º 1/2026/M (Madeira 980 €); Código do Trabalho, arts. 223.º, 266.º, 268.º, 269.º. Percentagens dos arts. 266.º e 268.º: não confirmadas no estudo (04.12.2026). CCT ANTRAM/ANTP – FECTRANS (BTE n.º 9/2026) não lido.',
    107333, 107333,
    '[{"from": "2026-01-01", "cents": 619}]'::jsonb
  ),
  /* IE · только почасовой минимум; месяца закон не задаёт. */
  (
    null, 'IE · National minimum wage 2026 (approximate)', date '2026-01-01', 1415, 480, 'WEEK',
    2400, null, false,
    1440, 0, 0, null, null, 0, 0,
    0, 0, false, 0, 10000, 0,
    'Approximate: €14.15 an hour from 1.1.2026; €14.94 from 1.1.2027 (not confirmed). Irish law sets no general overtime or night premium. Sunday work must be compensated (Organisation of Working Time Act 1997, s. 14) and a public holiday gives a paid day off or an extra day''s pay (s. 21) — neither is calculated here. A 40-hour week is assumed.',
    'EUR', 'IE', 'IE_NMW_MIN', 'LEGAL',
    'National Minimum Wage Order 2025 (S.I. No. 472 of 2025): €14.15 per hour from 1 January 2026. S.I. No. 533 of 2026 (€14.94 from 1 January 2027): not confirmed (04.12.2026). Organisation of Working Time Act 1997, ss. 14, 21.',
    null, null,
    '[{"from": "2026-01-01", "cents": 1415}, {"from": "2027-01-01", "cents": 1494}]'::jsonb
  ),
  /* GR · проценты — не подтверждено; υπερεργασία — 5 ч недели сверх 40. */
  (
    null, 'GR · Κατώτατος μισθός 2026 (κατά προσέγγιση)', date '2026-04-01', 552, 480, 'WEEK',
    2400, null, false,
    300, 2000, 4000, '22:00', '06:00', 0, 2500,
    0, 7500, false, 7500, 10000, 0,
    'Κατά προσέγγιση: κατώτατος μισθός υπαλλήλων 920 € τον μήνα από 1.4.2026. Ωριαία αμοιβή = 920 € / 25 / 6,67 (δικός μας υπολογισμός). Νυχτερινή εργασία 22:00–06:00 +25 %, Κυριακή και αργία +75 %, υπερεργασία (41η–45η ώρα) +20 %, υπερωρία +40 %: δεν έχουν επιβεβαιωθεί. Τα δώρα Χριστουγέννων και Πάσχα και το επίδομα αδείας δεν περιλαμβάνονται.',
    'EUR', 'GR', 'GR_MIN_2026', 'LEGAL',
    'ΚΥΑ 8934/2026 (ΦΕΚ Β΄ 1759/27.03.2026): 920 € τον μήνα για υπαλλήλους, 41,09 € την ημέρα για εργατοτεχνίτες, από 1.4.2026 (δευτερογενείς πηγές). Ποσοστά προσαυξήσεων (ν. 4808/2021): δεν έχουν επιβεβαιωθεί (04.12.2026).',
    92000, 92000,
    '[{"from": "2026-04-01", "cents": 552}]'::jsonb
  ),
  /* CY · оклад — 1 088 € (после 6 месяцев), минимум — 979 € (при приёме). */
  (
    null, 'CY · Κατώτατος μισθός 2026 (κατά προσέγγιση)', date '2026-01-01', 628, 480, 'WEEK',
    2400, null, false,
    1440, 0, 0, null, null, 0, 0,
    0, 0, false, 0, 10000, 0,
    'Κατά προσέγγιση: 979 € τον μήνα κατά την πρόσληψη, 1.088 € μετά από 6 μήνες συνεχούς απασχόλησης στον ίδιο εργοδότη (2026–2027). Ο γενικός νόμος δεν ορίζει προσαυξήσεις για υπερωρίες, νυχτερινή εργασία, Κυριακές και αργίες· ισχύουν οι συλλογικές συμβάσεις (δεν περιλαμβάνονται). Εβδομάδα 40 ωρών: παραδοχή.',
    'EUR', 'CY', 'CY_MIN_2026', 'LEGAL',
    'Διάταγμα κατώτατου μισθού, 1.1.2026–31.12.2027: 979 € κατά την πρόσληψη, 1.088 € μετά από 6 μήνες (δευτερογενείς πηγές· ο αριθμός ΚΔΠ δεν βρέθηκε). Προσαυξήσεις: δεν έχουν επιβεβαιωθεί (04.12.2026).',
    108800, 97900,
    '[{"from": "2026-01-01", "cents": 565}]'::jsonb
  ),
  /* MT · недельный минимум; месяца закон не задаёт. */
  (
    null, 'MT · National minimum wage 2026 (approximate)', date '2026-01-01', 574, 480, 'WEEK',
    2400, null, false,
    1440, 0, 0, null, null, 0, 0,
    0, 0, false, 0, 10000, 0,
    'Approximate: €229.44 a week for workers aged 18 and over, €5.74 an hour (weekly wage / 40). Overtime, night and Sunday premiums come from Wage Regulation Orders or the contract; whether an order covers road haulage is not confirmed, so none is applied. A public holiday that falls on a weekend gives an extra day of leave (Cap. 252, art. 6(c)).',
    'EUR', 'MT', 'MT_NMW_MIN', 'LEGAL',
    'National Minimum Wage National Standard Order (S.L. 452.71), rates for 2026 published by DIER: €229.44 a week (18+). National Holidays and other Public Holidays Act (Cap. 252). A Wage Regulation Order for road transport: not confirmed (04.12.2026).',
    null, null,
    '[{"from": "2026-01-01", "cents": 574}]'::jsonb
  ),
  /* BG · сверхурочные по дню; работа в субботу и воскресенье — как в день отдыха. */
  (
    null, 'BG · Минимална работна заплата 2026 (приблизително)', date '2026-01-01', 358, 480, 'DAY',
    2400, null, false,
    1440, 5000, 5000, null, null, 0, 0,
    7500, 7500, false, 10000, 10000, 0,
    'Приблизително: минимална работна заплата 620,20 € на месец; часовата ставка е изчислена от месечната (не е потвърдено). Извънреден труд: +50 % в работни дни, +75 % в почивни дни, +100 % в празнични дни (чл. 262 от Кодекса на труда — не е потвърдено); съботата и неделята се приемат за почивни дни. Нощен труд 22:00–06:00 (чл. 140): допълнителното възнаграждение не е включено.',
    'EUR', 'BG', 'BG_MRZ_MIN', 'LEGAL',
    'ПМС № 243 от 13.11.2025 (ДВ бр. 98 от 18.11.2025): МРЗ 620,20 € (1 213 лв.) от 1.1.2026 (вторични източници). Кодекс на труда, чл. 136, 140, 262: процентите не са потвърдени (04.12.2026).',
    62020, 62020,
    '[{"from": "2026-01-01", "cents": 358}]'::jsonb
  ),
  /* HR · надбавки — в коллективном договоре, не внесены. */
  (
    null, 'HR · Minimalna plaća 2026 (približno)', date '2026-01-01', 606, 480, 'WEEK',
    2400, null, false,
    1440, 0, 0, null, null, 0, 0,
    0, 0, false, 0, 10000, 0,
    'Približno: minimalna plaća 1.050,00 € bruto mjesečno, od 1. 1. 2027. 1.130,00 €. Satnica je izračunata iz mjesečnog iznosa (40 sati tjedno). Povećanu plaću za prekovremeni i noćni rad te rad nedjeljom i blagdanom (čl. 94. Zakona o radu) određuju kolektivni ugovor ili ugovor o radu: ovdje nije uključena.',
    'EUR', 'HR', 'HR_MIN_PLACA', 'LEGAL',
    'Uredba o visini minimalne plaće (NN 132/2025): 1.050,00 € od 1. 1. 2026.; Uredba NN 124/2026: 1.130,00 € od 1. 1. 2027. (tekst nije pročitan). Zakon o radu, čl. 94. Satnica: vlastiti izračun, nije potvrđeno (04.12.2026).',
    105000, 105000,
    '[{"from": "2026-01-01", "cents": 606}, {"from": "2027-01-01", "cents": 652}]'::jsonb
  ),
  /* SI · надбавки — в коллективных договорах, не внесены. */
  (
    null, 'SI · Minimalna plača 2026 (približno)', date '2026-01-01', 852, 480, 'WEEK',
    2400, null, false,
    1440, 0, 0, null, null, 0, 0,
    0, 0, false, 0, 10000, 0,
    'Približno: minimalna plača 1.481,88 € bruto na mesec. Urna postavka je izračunana iz mesečne (174 ur) in ni potrjena. Dodatke za nadurno in nočno delo ter delo ob nedeljah in praznikih (ZDR-1, 128. člen) določajo kolektivne pogodbe: tu niso vključeni.',
    'EUR', 'SI', 'SI_MIN_PLACA', 'LEGAL',
    'Zakon o minimalni plači; znesek 1.481,88 € za delo od 1. 1. 2026 do 31. 12. 2026 (Uradni list RS, št. 6/2026). ZDR-1, 128. člen. Urna postavka in kolektivna pogodba za cestni promet: ni potrjeno (04.12.2026).',
    148188, 148188,
    '[{"from": "2026-01-01", "cents": 852}]'::jsonb
  ),
  /* SK · проценты — не подтверждено; § 122a, 122b, 123 — от минимальной часовой, здесь от ставки. */
  (
    null, 'SK · Zákonník práce — minimálna mzda 2026 (približne)', date '2026-01-01', 526, 480, 'WEEK',
    2400, null, false,
    1440, 2500, 2500, '22:00', '06:00', 0, 4000,
    5000, 10000, false, 10000, 10000, 0,
    'Približne: príplatok za prácu nadčas 25 % (§ 121), za nočnú prácu 40 % (§ 123), za sobotu 50 % a nedeľu 100 % (§ 122a, § 122b) sa podľa zákona počítajú zo sumy minimálnej mzdy za hodinu, za sviatok 100 % (§ 122) z priemerného zárobku — tu zo sadzby. Percentá nie sú overené. Od 1. 1. 2027 minimálna mzda 972 € (hodinová suma je vlastný výpočet).',
    'EUR', 'SK', 'SK_ZP_MIN', 'LEGAL',
    'Zákon č. 311/2001 Z. z., Zákonník práce, § 121–123; minimálna mzda 915 € mesačne / 5,259 € za hodinu na rok 2026, 972 € na rok 2027 (MPSVR SR, text nariadenia vlády neotvorený). Percentá príplatkov: neoverené (04.12.2026).',
    91500, 91500,
    '[{"from": "2026-01-01", "cents": 526}, {"from": "2027-01-01", "cents": 559}]'::jsonb
  ),
  /* HU · в форинтах; оклад — garantált bérminimum, минимум и предел часа — minimálbér. */
  (
    null, 'HU · Munka törvénykönyve — garantált bérminimum 2026 (közelítő)', date '2026-01-01', 214600, 480, 'WEEK',
    2400, null, false,
    1440, 5000, 5000, '22:00', '06:00', 0, 1500,
    0, 5000, false, 10000, 10000, 0,
    'Közelítő: alapbér a garantált bérminimum, havi 373 200 Ft (legalább középfokú végzettséget vagy szakképzettséget igénylő munkakör — feltételezés), a minimálbér havi 322 800 Ft. Rendkívüli munkaidő +50 % (143. §; pihenőnapon és munkaszüneti napon 100 % — itt nem külön), éjszakai pótlék 22 és 6 óra között 15 % (142. §), vasárnapi pótlék 50 %, munkaszüneti napi pótlék 100 % (140. §). A műszakpótlék (30 %, 141. §) nincs benne.',
    'HUF', 'HU', 'HU_MT_MIN', 'LEGAL',
    '2012. évi I. törvény (Mt.) 89., 92., 140–143. §; 426/2025. (XII. 23.) Korm. rendelet: minimálbér 322 800 Ft, garantált bérminimum 373 200 Ft 2026-ban. Órabér (2 146 Ft, illetve 1 856 Ft = havi összeg / 173,92): saját számítás, nincs megerősítve (2026.12.04.).',
    37320000, 32280000,
    '[{"from": "2026-01-01", "cents": 185600}]'::jsonb
  );

-- ── 2. Шаблоны суточных ───────────────────────────────────────────

do $$
declare
  v_set uuid;
  /* Страны ЕС — назначения рейсов; для ставок «любая заграница» — плюс частые соседи вне ЕС (ставки в евро). */
  v_eu constant text[] := array['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
    'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];
  v_more constant text[] := array['NO', 'CH', 'GB', 'RS', 'UA', 'TR', 'MK', 'BA', 'ME', 'AL', 'MD'];
begin
  /* FR · CCN 16: день с ночёвкой = 2 repas + découcher; за границей — та же сумма (надбавка не внесена). */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'FR · Frais de déplacement CCN 16, grand déplacement — estimation', 'FR', 'FR_CCN16_FRAIS', date '2026-01-01', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'CCN des transports routiers (IDCC 16), protocole frais de déplacement des ouvriers, avenant n° 81 du 2.12.2025, applicable au 1.1.2026, étendu par arrêté du 3.2.2026 : 2 repas + découcher 68,67 € (montant non confirmé : source secondaire, une autre indique 67,99 €). Estimation : journée entière avec découcher, en France et à l’étranger au même montant ; la majoration pour les déplacements internationaux (environ 18 %, non confirmée) et les indemnités de repas sans découcher (16,36 € ; repas unique 10,07 € ; casse-croûte 8,87 €) ne sont pas calculées. À l’étranger, plafond URSSAF selon le barème des frais de mission (arrêté du 3 juillet 2006) : non repris.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', 6867, null
  from unnest(v_eu || v_more) as c (country);

  /* ES · налоговые пределы с ночёвкой; одна ставка для любой страны. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'ES · Dietas exentas del IRPF (art. 9 RIRPF) — aproximado', 'ES', 'ES_IRPF_DIETAS', date '2026-01-01', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'Reglamento del IRPF (RD 439/2007), art. 9.A.3: con pernocta 53,34 €/día en España y 91,35 €/día en el extranjero; sin pernocta 26,67 € y 48,08 € (no calculado); conductores de transporte de mercancías: gastos de estancia sin justificar hasta 15 €/día en España y 25 €/día en el extranjero (no incluidos). Son límites de exención fiscal: el importe real lo fija el convenio colectivo provincial. Aproximado: día completo según el país del día.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', case when c.country = 'ES' then 5334 else 9135 end, null
  from unnest(v_eu || v_more) as c (country);

  /* IT · CCNL art. 62, полоса 18–24 ч; часы в Италии и за границей не делятся. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'IT · Trasferta CCNL Logistica, art. 62 — approssimativo', 'IT', 'IT_CCNL_TRASFERTA', date '2025-01-01', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'CCNL Logistica, Trasporto merci e spedizione del 6.12.2024, art. 62 (dal 1.1.2025): Italia 6–12 h 23,80 €, 12–18 h 35,02 €, 18–24 h 43,16 €; estero 6–12 h 31,94 €, 12–18 h 45,05 €, 18–24 h 62,49 €. Approssimativo: giornata intera (fascia 18–24 h) secondo il paese del giorno; la quota estera spetta solo per le ore all’estero (c. 5) e le fasce orarie non sono calcolate. TUIR art. 51 c. 5: esenti fino a 46,48 € in Italia e 77,47 € all’estero (dal 2027 non confermato).'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', case when c.country = 'IT' then 4316 else 6249 end, null
  from unnest(v_eu || v_more) as c (country);

  /* PT · госшкала, верхняя полоса для работников; одна ставка для любой страны. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'PT · Ajudas de custo (tabela da função pública) — aproximado', 'PT', 'PT_AJUDAS_CUSTO', date '2026-01-01', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'DL 106/98, DL 192/95, DL 1/2025 e DL 29-A/2026 (análise AICCOPN de 20.03.2026): no país 65,89 €/dia e no estrangeiro 148,91 €/dia (escalão de remuneração acima de 1.604,41 €, limite geral para trabalhadores); escalões inferiores 53,60 € / 131,54 € e 49,20 € / 111,88 €. É a referência de isenção fiscal: acima dela há IRS e Segurança Social. Aproximado: dia completo segundo o país do dia; as percentagens dos dias de partida e regresso não são calculadas. As ajudas de custo do CCT ANTRAM/ANTP – FECTRANS não foram lidas (não confirmado).'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', case when c.country = 'PT' then 6589 else 14891 end, null
  from unnest(v_eu || v_more) as c (country);

  /* IE · Revenue, водители: полоса ≥ €442 в неделю; ночь в IE, в GB и NI, в Европе. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'IE · Revenue subsistence rates for road haulage drivers — approximate', 'IE', 'IE_REVENUE_HAULIER', date '2025-01-29', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'Revenue Tax and Duty Manual Part 05-02-10 (Revenue–IRHA agreement), rates from 29 January 2025, band for weekly gross pay of €442 or more (the minimum wage for a full week is already in it): overnight in Ireland more than 100 km from base €93.71, overnight in Great Britain or Northern Ireland €143.78, overnight in Europe and elsewhere €173.56. Day rates (5–10 hours €19.25, over 10 hours €46.17) are not calculated. Approximate: a full day by the country of the day; time on the long ferry between Ireland and the continent does not count as a night abroad.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', case when c.country = 'IE' then 9371 else 17356 end, null::integer
  from unnest(v_eu) as c (country)
  union all
  select v_set, 'GB', 'EUR', 14378, null::integer;

  /* BG · только внутренняя ставка: зарубежных по странам в исследовании нет. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'BG · Командировъчни пари 2026 — приблизително', 'BG', 'BG_KOMANDIROVKI', date '2026-01-01', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'Наредба за командировките в страната (изм. с ПМС № 354/2025): 22 € на ден, 11 € без нощувка — не е потвърдено (вторични източници). Командировки в чужбина — Приложение № 2 към Наредбата за служебните командировки и специализации в чужбина (35–80 € според държавата): ставките не са въведени, превозвачът ги добавя сам. Приблизително: цял ден по държавата на деня.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  values (v_set, 'BG', 'EUR', 2200, null);

  /* HR · неналоговые пределы: > 12 ч — полная ставка; 8–12 ч (50 %) не считается. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'HR · Neoporezive dnevnice 2026 — približno', 'HR', 'HR_DNEVNICE', date '2026-01-01', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'Pravilnik o porezu na dohodak (Porezna uprava): u zemlji do 30,00 € za više od 12 sati (8–12 sati 15,00 €, ne računa se). Inozemstvo: Odluka o visini dnevnice za službeno putovanje u inozemstvo (NN 16/2024): AT, DE, FR, NL, BE, CH, SE, DK, FI 90 €; IT, SI, CZ, ES 80 €; HU, SK, PL, RO, BG 70 €; RS, BA, ME 50 € — vrijedi li Odluka i u 2026., nije potvrđeno; 8–12 sati 50 % (ne računa se). To su neoporezivi iznosi, poslodavac smije platiti manje. Približno: cijeli dan prema zemlji dana.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', c.cents, null
  from (values
    ('HR', 3000),
    ('AT', 9000), ('DE', 9000), ('FR', 9000), ('NL', 9000), ('BE', 9000), ('CH', 9000), ('SE', 9000), ('DK', 9000), ('FI', 9000),
    ('IT', 8000), ('SI', 8000), ('CZ', 8000), ('ES', 8000),
    ('HU', 7000), ('SK', 7000), ('PL', 7000), ('RO', 7000), ('BG', 7000),
    ('RS', 5000), ('BA', 5000), ('ME', 5000)
  ) as c (country, cents);

  /* SI · Uredba UL 102/2025: > 14 ч — 100 %; полосы 75 % и 25 % не считаются. Прочие страны — в USD, не внесены. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'SI · Dnevnice 2026 — približno', 'SI', 'SI_DNEVNICE', date '2026-01-01', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'Uredba o povračilu stroškov za službena potovanja v tujino (Uradni list RS, št. 102/2025), od 1. 1. 2026, za več kot 14 ur: IT, AT, DE, FR, NL, ES, CH 66 €; HR, HU, CZ, SK, PL, RS, BA, MT, RO, BG 48 €; BE 76 €; druge države 60 USD (niso vnesene). Zneski po sekundarnem viru, priloga uredbe ni potrjena. V Sloveniji več kot 12 ur 27,81 € (neobdavčeni znesek za zasebni sektor, ni potrjeno). Približno: cel dan po državi dneva; 8–14 ur (75 %), 6–8 ur (25 %) in znižanja za brezplačne obroke se ne računajo.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', c.cents, null
  from (values
    ('SI', 2781),
    ('IT', 6600), ('AT', 6600), ('DE', 6600), ('FR', 6600), ('NL', 6600), ('ES', 6600), ('CH', 6600),
    ('HR', 4800), ('HU', 4800), ('CZ', 4800), ('SK', 4800), ('PL', 4800), ('RS', 4800), ('BA', 4800),
    ('MT', 4800), ('RO', 4800), ('BG', 4800),
    ('BE', 7600)
  ) as c (country, cents);

  /* SK · внутри > 18 ч; за границей — § 1a (мобильные работники автотранспорта), CZ/SE/DK — в своей валюте. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'SK · Stravné 2026, mobilní pracovníci v cestnej doprave — približne', 'SK', 'SK_STRAVNE', date '2026-12-01', 'EUR', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    'Zákon č. 283/2002 Z. z. o cestovných náhradách, § 5 a § 13: tuzemské stravné od 1. 12. 2026 (oznámenie č. 255/2026 Z. z.) 9,80 € (5–12 h), 14,60 € (12–18 h), 21,70 € (nad 18 h). Zahraničné stravné — opatrenie MF SR č. 401/2012 Z. z. v znení opatrenia č. 9/2026 Z. z. (od 30. 1. 2026), § 1a pre mobilných pracovníkov v cestnej doprave: DE, AT, IT, FR, NL, BE 63 €; HU 55 €; PL 52 €; SI 53 €; HR 56 €; RO 60 €; BG 43 €; ES 60 €; FI 60 €; UA 52 €; CZ 1 200 CZK; SE 637 SEK; DK 456 DKK. Ďalšie krajiny nie sú v štúdii. Približne: celý deň podľa krajiny dňa (tuzemsko — pásmo nad 18 h); krátenie podľa času v zahraničí (do 6 h 25 %, 6–12 h 50 %) sa nepočíta a nie je overené.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, c.currency, c.cents, null
  from (values
    ('SK', 'EUR', 2170),
    ('DE', 'EUR', 6300), ('AT', 'EUR', 6300), ('IT', 'EUR', 6300), ('FR', 'EUR', 6300), ('NL', 'EUR', 6300), ('BE', 'EUR', 6300),
    ('HU', 'EUR', 5500), ('PL', 'EUR', 5200), ('SI', 'EUR', 5300), ('HR', 'EUR', 5600), ('RO', 'EUR', 6000),
    ('BG', 'EUR', 4300), ('ES', 'EUR', 6000), ('FI', 'EUR', 6000), ('UA', 'EUR', 5200),
    ('CZ', 'CZK', 120000), ('SE', 'SEK', 63700), ('DK', 'DKK', 45600)
  ) as c (country, currency, cents);

  /* HU · набор в форинтах: 85 € за любую заграницу (в евро), внутри страны 9 000 Ft. */
  insert into public.allowance_rule_sets (company_id, name, country, template_code, valid_from, currency, rule, params, legality, source_note)
  values (
    null, 'HU · Napidíj nemzetközi gépkocsivezetőknek — közelítő', 'HU', 'HU_NAPIDIJ', date '2026-01-01', 'HUF', 'GENERIC',
    '{}'::jsonb, 'LEGAL',
    '285/2011. (XII. 22.) Korm. rendelet 1. §: nemzetközi közúti árufuvarozásban részt vevő gépkocsivezetőnek napi 85 euró forintban, igazolás nélkül (2024. január 1-jétől). Belföldi napidíj tehergépkocsi-vezetőnek 6 óránál hosszabb kiküldetésnél 9 000 Ft — nincs megerősítve (másodlagos forrás). Ezek adómentes összegek, kötelező összeg nincs. Közelítő: egész nap a nap országa szerint.'
  )
  returning id into v_set;
  insert into public.allowance_rates (rule_set_id, country, currency, day_cents, hotel_limit_cents)
  select v_set, c.country, 'EUR', 8500, null::integer
  from unnest(v_eu || v_more) as c (country)
  where c.country <> 'HU'
  union all
  select v_set, 'HU', 'HUF', 900000, null::integer;
end;
$$;
