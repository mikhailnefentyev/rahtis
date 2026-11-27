-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · места водителя: платные стоянки, газ и зарядка, ADR, юг Европы
-- (27.11.2026)
--
-- Решения владельца 27.11.2026 для вкладки «Kartta»:
--
--   1. Платная стоянка — отдельный признак `paid` рядом с `free`. Обе
--      ложны — плата неизвестна (не угадываем); обе истинны — частично
--      бесплатно («первые 24 ч бесплатно, потом…»). Источник — строка
--      цены в details; в европейском наборе колонок платы нет.
--   2. Партнёр по платным стоянкам будет позже: `provider` (кто продаёт
--      место) и `booking_url` (ссылка бронирования) заводятся сейчас,
--      чтобы его стоянки легли без новой миграции. Партнёр не выбран.
--   3. Газ и зарядка для грузовиков: виды GAS (LNG/CNG/биогаз) и CHARGING
--      (зарядка для тяжёлой техники), подробности — fuels, charge_kw,
--      connectors, truck_bays, website. Источник — OpenStreetMap.
--   4. ADR: `adr` — ALLOWED (стоянка для опасных грузов или явно
--      принимает ADR), NOT_ALLOWED (явно не принимает), NULL — неизвестно.
--   5. Страны только для карты (не страны платформы): RO уже была; FR,
--      ES, IT, GR и Балканы с Венгрией как транзитом — BG, HR, SI, HU, RS,
--      BA, ME, MK, AL, XK (Косово — код GeoNames и пользовательский ISO).
--      Широта от 34° (Крит), долгота от −11° (Галисия).
--
-- Точки — data/driver-places/places.json, загрузка `npm run places:import`
-- после этой миграции.
-- ═══════════════════════════════════════════════════════════════════

alter table public.driver_places
  drop constraint driver_places_country_check,
  add constraint driver_places_country_check
    check (country in ('FI', 'SE', 'NO', 'DK', 'EE', 'LV', 'LT', 'PL', 'DE', 'RO', 'BE', 'NL', 'AT', 'LU', 'FR', 'ES', 'IT', 'GR',
                        'BG', 'HR', 'SI', 'HU', 'RS', 'BA', 'ME', 'MK', 'AL', 'XK')),
  drop constraint driver_places_lat_check,
  add constraint driver_places_lat_check check (lat between 34 and 72),
  drop constraint driver_places_lon_check,
  add constraint driver_places_lon_check check (lon between -11 and 34),
  drop constraint driver_places_kinds_check,
  add constraint driver_places_kinds_check
    check (kinds <@ array['FUEL', 'PARKING', 'SHOWER', 'SERVICE', 'GAS', 'CHARGING'] and cardinality(kinds) > 0);

alter table public.driver_places
  /*
   * Откуда точка: DATASET — places.json (им управляет npm run
   * places:import, удаляет исчезнувшие только среди своих), DRIVER —
   * опубликована оператором из предложения водителя, PARTNER — партнёр.
   * Чужие точки импорт не трогает и не удаляет.
   */
  add column source text not null default 'DATASET' check (source in ('DATASET', 'DRIVER', 'PARTNER')),
  add column paid boolean not null default false,
  add column provider text check (provider is null or length(provider) between 1 and 80),
  add column booking_url text check (booking_url is null or booking_url ~ '^https://'),
  add column fuels text[] not null default '{}'
    check (fuels <@ array['LNG', 'BIO_LNG', 'CNG', 'BIOGAS', 'HVO100']),
  add column charge_kw integer check (charge_kw is null or charge_kw between 1 and 5000),
  add column connectors text[] not null default '{}'
    check (connectors <@ array['MCS', 'CCS2']),
  add column truck_bays integer check (truck_bays is null or truck_bays between 1 and 1000),
  add column website text check (website is null or website ~ '^https?://'),
  add column adr text check (adr is null or adr in ('ALLOWED', 'NOT_ALLOWED'));

comment on column public.driver_places.paid is
  'Стоянка платная (хотя бы частично). free = paid = false — плата неизвестна.';
comment on column public.driver_places.provider is
  'Кто продаёт место на стоянке (партнёр по бронированию). NULL — не партнёрская точка.';
comment on column public.driver_places.booking_url is
  'Ссылка бронирования у партнёра, только https.';
comment on column public.driver_places.adr is
  'Опасные грузы: ALLOWED, NOT_ALLOWED, NULL — неизвестно.';

comment on table public.driver_places is
  'Справочник для водителя: заправки, газ, зарядка, стоянки, душ, сервис в 28 странах Европы. Загружается из data/driver-places/places.json.';
