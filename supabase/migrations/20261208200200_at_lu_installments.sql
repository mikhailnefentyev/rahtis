-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · рассрочка техники открыта в Австрии и Люксембурге (26.11.2026)
--
--   · Решение владельца 26.11.2026: открыть сразу, как Бельгию и
--     Нидерланды. Правила, договоры и тексты — src/lib/installments
--     (countries.ts, rules.ts, defaultSteps.ts, contractText/at.ts и lu.ts,
--     countryTexts/at.ts и lu.ts, invoiceTexts.ts, noticeLetters.ts).
--     Договоры — ЧЕРНОВИКИ без проверки местным юристом (оговорка в
--     кабинете; пункт условий — 20261208200300_legal_at_lu, тоже черновик).
--     Сделка по-прежнему только внутри одной страны.
--   · Валюта (EUR), ставки НДС 20 % / 17 % (app.country_vat_standard_bps —
--     20261208200000_at_lu) и пояса Вены и Люксембурга (app.stop_timezone)
--     уже есть.
--   · Счета: платформа готовит их как в Нидерландах (PDF с согласия
--     покупателя, договор п. 4.2; ежемесячно — платёжное требование без
--     НДС). Обязательных e-счетов между компаниями нет ни в AT, ни в LU
--     (LU — законопроект 8815, с 2028 года). app.installment_seller_invoices
--     не меняется.
--   · Проценты: общий предел (50 %).
--   · Здесь: список открытых стран, текущая версия договора страны и срок
--     после порога (Австрия — Nachfrist 14 дней, Люксембург — mise en
--     demeure 15 дней).
-- ═══════════════════════════════════════════════════════════════════

-- ── Открытые страны ─────────────────────────────────────────────────

/*
 * Как в 20261206120200_benelux_installments, плюс AT и LU.
 * СПИСОК ПОВТОРЯЕТ РЕЕСТР В КОДЕ: src/lib/installments/countries.ts.
 */
create or replace function app.installment_country_open(p_country text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select upper(coalesce(p_country, '')) in ('FI', 'EE', 'LV', 'SE', 'DK', 'LT', 'DE', 'PL', 'RO', 'BE', 'NL')
$$;

revoke all on function app.installment_country_open(text) from public, anon, authenticated;

-- ── Текущая версия договора страны ──────────────────────────────────

/* ПОВТОРЯЕТ РЕЕСТР В КОДЕ: src/lib/installments/contractVersions.ts. */
create or replace function app.installment_contract_current(p_country text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case upper(coalesce(p_country, ''))
    when 'FI' then 'FI_OSAMAKSU@2026-11-23'
    when 'EE' then 'EE_JARELMAKS@2026-11-23'
    when 'LV' then 'LV_NOMAKSA@2026-11-23'
    when 'SE' then 'SE_AVBETALNING@2026-11-23'
    when 'DK' then 'DK_KREDITKOEB@2026-11-23'
    when 'LT' then 'LT_ISSIMOKETINAI@2026-11-23'
    when 'DE' then 'DE_RATENKAUF@2026-11-23'
    when 'PL' then 'PL_RATY@2026-11-23'
    when 'RO' then 'RO_RATE@2026-11-23'
    when 'BE' then 'BE_AFBETALING@2026-11-25'
    when 'NL' then 'NL_HUURKOOP@2026-11-25'
    when 'AT' then 'AT_RATENKAUF@2026-11-26'
    when 'LU' then 'LU_VENTE_TEMPERAMENT@2026-11-26'
  end
$$;

revoke all on function app.installment_contract_current(text) from public, anon, authenticated;

-- ── Срок после порога просрочки ─────────────────────────────────────

/* ПОВТОРЯЕТ НАБОР ПРАВИЛ В КОДЕ: src/lib/installments/rules.ts (graceDays). */
create or replace function app.installment_grace_days(p_country text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when upper(coalesce(p_country, '')) in ('EE', 'LV', 'LT', 'DE', 'PL', 'NL', 'AT') then 14
    when upper(coalesce(p_country, '')) in ('RO', 'BE', 'LU') then 15
    else 0
  end
$$;

revoke all on function app.installment_grace_days(text) from public, anon, authenticated;
