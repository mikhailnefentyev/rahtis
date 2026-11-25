-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · рассрочка техники открыта в Бельгии и Нидерландах (25.11.2026)
--
--   · Постоянное указание владельца: в новых странах раздел открывается
--     так же, как в Польше и Румынии. Исследования —
--     docs/equipment-sale/countries/be.md и nl.md; правила, договоры и
--     тексты — src/lib/installments (countries.ts, rules.ts,
--     contractText/be.ts и nl.ts, invoiceTexts.ts, countryTexts/be.ts и
--     nl.ts). Сделка по-прежнему только внутри одной страны. Норвегия
--     по-прежнему закрыта.
--   · Валюта (EUR), ставка НДС 21 % (app.country_vat_standard_bps —
--     20261206100000_benelux) и пояса Брюсселя и Амстердама
--     (app.stop_timezone) уже есть.
--   · Счета. Бельгия: законный счёт между бельгийскими плательщиками НДС —
--     только Peppol; платформа готовит счёт как обычно (первый счёт со всей
--     ценой и НДС, ежемесячно — betalingsverzoek без НДС), а продавец
--     отправляет его выгрузкой Peppol UBL — в базе для этого ничего не
--     нужно. Нидерланды: PDF с согласия покупателя (договор п. 4.2).
--     Поэтому app.installment_seller_invoices (Польша, Румыния) не меняется.
--   · Проценты: предел — общий (50 %), app.installment_max_rate_bps и
--     app.installment_interest_allowed не меняются.
--   · Здесь: список открытых стран, текущая версия договора страны и срок
--     после порога (Бельгия — 15 дней ingebrekestelling, Нидерланды — 14).
-- ═══════════════════════════════════════════════════════════════════

-- ── Открытые страны ─────────────────────────────────────────────────

/*
 * Как в 20261202100000_installment_open_pl_ro, плюс BE и NL (25.11.2026).
 *
 * СПИСОК ПОВТОРЯЕТ РЕЕСТР В КОДЕ: src/lib/installments/countries.ts
 * (страны с open: true). Расхождение ловит тест countries.test.mjs.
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

/*
 * Как в 20261203100000_installment_versions_default_steps, плюс BE и NL
 * (первая версия их шаблонов — 2026-11-25).
 *
 * ПОВТОРЯЕТ РЕЕСТР В КОДЕ: src/lib/installments/contractVersions.ts
 * (последняя версия шаблона страны). Расхождение ловит тест
 * contractVersions.test.mjs.
 */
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
  end
$$;

revoke all on function app.installment_contract_current(text) from public, anon, authenticated;

-- ── Срок после порога просрочки ─────────────────────────────────────

/*
 * Как в 20261203100000_installment_versions_default_steps, плюс BE (15 дней
 * после ingebrekestelling, договор п. 9.1) и NL (14 дней, договор п. 9.1).
 *
 * ПОВТОРЯЕТ НАБОР ПРАВИЛ В КОДЕ: src/lib/installments/rules.ts (graceDays).
 * Расхождение ловит тест defaultSteps.test.mjs.
 */
create or replace function app.installment_grace_days(p_country text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when upper(coalesce(p_country, '')) in ('EE', 'LV', 'LT', 'DE', 'PL', 'NL') then 14
    when upper(coalesce(p_country, '')) in ('RO', 'BE') then 15
    else 0
  end
$$;

revoke all on function app.installment_grace_days(text) from public, anon, authenticated;
