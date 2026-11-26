-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · одна компания — заказчик и перевозчик (25.11.2026)
--
-- Решение владельца 25.11.2026 (повод — Lavrenta Oy, экспедитор, хочет и
-- заказывать, и возить): «обе роли с ограничениями».
--
-- Модель.
--   · companies.kind остаётся основной ролью компании. Вторую роль
--     включает только оператор после проверки парка, лицензии и
--     страховки: companies.also_carrier (заказчику) или
--     companies.also_shipper (перевозчику). Пишет их только функция
--     public.admin_set_company_role, с обязательной заметкой; история —
--     в company_role_changes (видит только оператор) и в audit_log.
--   · profiles.role не меняется: это основная роль, на ней составной
--     ключ profiles → companies (id, kind). Выбранная в шапке роль —
--     profiles.active_role, пишет её только public.set_active_role.
--   · app.current_party_role() отдаёт ВЫБРАННУЮ роль, если компания её
--     сейчас имеет, иначе основную. Клиенту не верим: роль, которую
--     оператор не включал или уже снял, функция не вернёт никогда, —
--     поэтому все политики и функции на current_party_role работают
--     по выбранной роли без правок.
--   · Машины, водители и заказы были привязаны к виду компании
--     составным ключом (company_id, 'CARRIER') → companies (id, kind).
--     Ключи стали простыми (то же имя, тот же каскад), вид проверяет
--     триггер через app.company_has_role.
--
-- Защита от злоупотреблений (в базе, не только в интерфейсе).
--   1. Свои заказы: компания не откликается на свой заказ, не получает
--      его назначением, группой или прямым заказом и не просит место у
--      самой себя (триггеры на order_offers, orders, capacity_requests,
--      код 55021). Свой заказ не виден на её столе (desk_orders, а с ним
--      desk_matches и обратный груз) и не приходит ей уведомлением
--      (dispatch_audience и Kuormavahti и раньше исключали заказчика).
--   2. Перепродажа: пока у компании есть заказ, который она везёт как
--      перевозчик (AWAIT_DRIVER или IN_PROGRESS), она не публикует свой
--      заказ с тем же первым городом забора и последним городом выгрузки
--      (город и страна) и датой забора ±1 день. И наоборот: пока у неё
--      висит такой свой заказ (OPEN … IN_PROGRESS), она не откликается
--      как перевозчик на такой же маршрут и не становится исполнителем
--      такого заказа никаким путём (выбор отклика, прямой заказ, группа,
--      запрос места, назначение оператором) — отложенный триггер на
--      orders.assigned_company_id и вход в AWAIT_DRIVER / IN_PROGRESS
--      (ревью 25.11.2026). Код 55022. Снять запрет для
--      одного заказа может оператор (admin_allow_order_resale) — заказ
--      тогда публикуется как обычно. Проверка — отложенным триггером в
--      конце транзакции: точки маршрута пишутся после строки заказа.
--      «Тот же маршрут» (app.same_route): та же страна и тот же город
--      (без регистра, пробелов и знаков) или точки с координатами не
--      дальше 30 км — у забора и у выгрузки; даты забора ±1 день.
--   3. Подсмотр цен: 48 часов после публикации своего запроса цены
--      (QUOTE) компания не предлагает цену на чужие запросы цены с той
--      же парой стран забор → выгрузка, а если у обоих заборов есть
--      координаты — с забором в пределах 50 км. Правило действует и на
--      смену цены (update_quote). И наоборот: пока у компании открыты
--      невыбранные предложения цены на такие чужие запросы, свой запрос
--      цены на этот маршрут она не публикует — сначала снимает их
--      (ревью 25.11.2026). Код 55023.
--      Разные случаи одного кода различает HINT ошибки (own_route,
--      open_quotes) — интерфейс выбирает текст по нему, а не по тексту.
--   4. Рейтинги и статистика: сделка компании с самой собой невозможна
--      по пункту 1, отдельной защиты не нужно.
--
-- Деньги: компания со второй ролью перевозчика платит подписку за
-- машины в использовании как любой перевозчик (partnership SUBSCRIBER
-- ставит триггер carrier_is_subscriber и для also_carrier). У заказчика
-- платы нет.
--
-- Документы: со второй ролью компания принимает и договор этой роли
-- (app.company_legal_kinds). Допуск перевозчика прежний: лицензия и
-- страховка компании и одобренная машина (app.vehicle_is_dispatchable).
--
-- Функции правятся по месту (pg_get_functiondef + replace) — их тела
-- собраны правками разных миграций; не найденное место правки роняет
-- миграцию, уже сделанная правка пропускается.
-- ═══════════════════════════════════════════════════════════════════


-- ── 1. Вторая роль компании ────────────────────────────────────────

alter table public.companies
  add column also_carrier boolean not null default false,
  add column also_shipper boolean not null default false,
  add column dual_role_since timestamptz,
  add constraint companies_dual_role_other
    check (not (kind = 'CARRIER' and also_carrier) and not (kind = 'SHIPPER' and also_shipper)),
  /* Клиент перевозчика (свои рейсы) не входит в систему — второй роли у него не бывает. */
  add constraint companies_dual_role_not_client
    check (client_of is null or not (also_carrier or also_shipper));

/*
 * Ревью 25.11.2026. Ветка подписки (partnership) была разрешена только
 * виду CARRIER (20260923120000_two_tracks): включение роли перевозчика
 * заказчику ставит SUBSCRIBER (carrier_is_subscriber ниже) и падало бы
 * на этом ограничении с 23514. Для компаний с одной ролью условие то же.
 */
alter table public.companies
  drop constraint companies_partnership_carrier_only,
  add constraint companies_partnership_carrier_only
    check (partnership is null or kind = 'CARRIER' or also_carrier);

/*
 * Реквизиты действующей компании — по всем её ролям (ревью 25.11.2026):
 * перевозчику нужен IBAN (печатается в его счетах заказчикам), заказчику —
 * почта для счетов. Для компаний с одной ролью условие то же, что в
 * 20260816150000_requisites.
 */
alter table public.companies
  drop constraint companies_active_requires_requisites,
  add constraint companies_active_requires_requisites check (
    status <> 'ACTIVE'
    or (
      legal_name is not null
      and legal_street is not null
      and legal_postal_code is not null
      and legal_city is not null
      and legal_country is not null
      and vat_number is not null
      and (not (kind = 'SHIPPER' or also_shipper) or billing_email is not null)
      and (not (kind = 'CARRIER' or also_carrier) or iban is not null)
    )
  );

comment on column public.companies.also_carrier is
  'Заказчик, которому оператор включил роль перевозчика (25.11.2026). Пишет только admin_set_company_role.';
comment on column public.companies.also_shipper is
  'Перевозчик, которому оператор включил роль заказчика (25.11.2026). Пишет только admin_set_company_role.';
comment on column public.companies.dual_role_since is
  'Когда оператор последний раз включил вторую роль.';

/* Журнал решений оператора: кто, когда, почему. Видит только оператор. */
create table public.company_role_changes (
  id bigint generated always as identity primary key,
  company_id uuid not null references public.companies (id) on delete cascade,
  role public.party_role not null,
  enabled boolean not null,
  note text not null,
  changed_by uuid references auth.users (id) on delete set null,
  changed_at timestamptz not null default now(),
  constraint company_role_changes_role check (role in ('CARRIER', 'SHIPPER')),
  constraint company_role_changes_note check (char_length(btrim(note)) between 3 and 1000)
);

create index company_role_changes_company_idx on public.company_role_changes (company_id, changed_at desc);

alter table public.company_role_changes enable row level security;
revoke all on public.company_role_changes from anon, authenticated;
grant select on public.company_role_changes to authenticated;

create policy company_role_changes_select_admin
  on public.company_role_changes for select to authenticated
  using ((select app.is_admin()));

comment on table public.company_role_changes is
  'Включение и снятие второй роли компании оператором, с заметкой (25.11.2026).';


-- ── 2. Есть ли у компании роль ─────────────────────────────────────

create or replace function app.company_has_role(p_company_id uuid, p_role public.party_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select c.kind = p_role
        or (p_role = 'CARRIER' and c.also_carrier)
        or (p_role = 'SHIPPER' and c.also_shipper)
    from public.companies c
    where c.id = p_company_id
  ), false);
$$;

comment on function app.company_has_role(uuid, public.party_role) is
  'Основная роль компании или включённая оператором вторая (25.11.2026).';

revoke all on function app.company_has_role(uuid, public.party_role) from public, anon;
grant execute on function app.company_has_role(uuid, public.party_role) to authenticated, service_role;


-- ── 3. Выбранная роль пользователя ─────────────────────────────────

alter table public.profiles
  add column active_role public.party_role,
  add constraint profiles_active_role_party
    check (active_role is null or active_role in ('CARRIER', 'SHIPPER'));

comment on column public.profiles.active_role is
  'Роль, выбранная в шапке у компании с двумя ролями; NULL — основная (profiles.role). Пишет только set_active_role; app.current_party_role сверяет её с ролями компании (25.11.2026).';

/*
 * Тело из 20261106190000_two_step (с проверкой входа). Выбранная роль —
 * только если компания её сейчас имеет; снятую оператором роль функция
 * не вернёт, даже если она осталась в профиле.
 */
create or replace function app.current_party_role()
returns public.party_role
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p.role = 'ADMIN' then p.role
    /*
     * Ключ API действует от имени выпустившего его пользователя
     * (app.api_act_as и api_order_*) и всегда как заказчик: переключатель
     * в шапке у этого пользователя не должен ломать интеграцию. Метку
     * ставят только эти функции; роль всё равно сверяется с компанией.
     */
    when a.api_role is not null
     and a.api_role <> p.role
     and app.company_has_role(p.company_id, a.api_role)
      then a.api_role
    when a.api_role is not null then p.role
    when p.active_role is not null
     and p.active_role <> p.role
     and app.company_has_role(p.company_id, p.active_role)
      then p.active_role
    else p.role
  end
  from public.profiles p
  cross join (
    select case current_setting('rahtis.api_role', true)
      when 'SHIPPER' then 'SHIPPER'::public.party_role
      when 'CARRIER' then 'CARRIER'::public.party_role
    end as api_role
  ) a
  where p.id = (select auth.uid())
    and (select app.mfa_satisfied());
$$;

comment on function app.current_party_role() is
  'Роль текущего пользователя: выбранная в шапке, если компания её имеет, иначе основная (25.11.2026). NULL, если профиля нет.';

/* Переключатель в шапке. Возвращает роль, которая теперь действует. */
create or replace function public.set_active_role(p_role public.party_role)
returns public.party_role
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile public.profiles;
begin
  select * into v_profile from public.profiles where id = (select auth.uid());

  if v_profile.id is null or v_profile.company_id is null or v_profile.role = 'ADMIN' then
    raise exception 'Роль переключает только сотрудник компании.' using errcode = '42501';
  end if;

  if p_role is null or p_role not in ('CARRIER', 'SHIPPER') then
    raise exception 'Неизвестная роль.' using errcode = '22023';
  end if;

  if not app.company_has_role(v_profile.company_id, p_role) then
    raise exception 'У компании нет этой роли: вторую роль включает оператор.' using errcode = '55024';
  end if;

  update public.profiles
  set active_role = case when p_role = v_profile.role then null else p_role end
  where id = v_profile.id;

  return p_role;
end;
$$;

comment on function public.set_active_role(public.party_role) is
  'Выбор роли в шапке у компании с двумя ролями (25.11.2026). Только роль, которую компания имеет.';

revoke all on function public.set_active_role(public.party_role) from public, anon;
grant execute on function public.set_active_role(public.party_role) to authenticated;


-- ── 4. Оператор включает и снимает вторую роль ─────────────────────

create or replace function public.admin_set_company_role(
  p_company_id uuid,
  p_role public.party_role,
  p_enabled boolean,
  p_note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company public.companies;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if not (select app.is_admin()) then
    raise exception 'Вторую роль включает только оператор.' using errcode = '42501';
  end if;

  if p_role is null or p_role not in ('CARRIER', 'SHIPPER') or p_enabled is null then
    raise exception 'Неизвестная роль.' using errcode = '22023';
  end if;

  if v_note is null or char_length(v_note) < 3 then
    raise exception 'Нужна заметка: что проверено (парк, лицензия, страховка) или почему роль снята.' using errcode = '22023';
  end if;

  select * into v_company from public.companies where id = p_company_id for update;
  if v_company.id is null then
    raise exception 'Компания не найдена.' using errcode = 'P0002';
  end if;

  if v_company.kind = p_role then
    raise exception 'Это основная роль компании.' using errcode = '22023';
  end if;

  if p_enabled then
    if v_company.client_of is not null then
      raise exception 'Клиент перевозчика не входит в систему — вторая роль ему не положена.' using errcode = '22023';
    end if;
    if v_company.status not in ('APPROVED', 'ACTIVE') or v_company.frozen_at is not null then
      raise exception 'Вторая роль — только одобренной и не замороженной компании.' using errcode = '55000';
    end if;
    /* Реквизиты второй роли (companies_active_requires_requisites) — понятным текстом. */
    if v_company.status = 'ACTIVE' and p_role = 'CARRIER' and v_company.iban is null then
      raise exception 'Для роли перевозчика в реквизитах компании нужен IBAN.' using errcode = '55000';
    end if;
    if v_company.status = 'ACTIVE' and p_role = 'SHIPPER' and v_company.billing_email is null then
      raise exception 'Для роли заказчика в реквизитах компании нужна почта для счетов.' using errcode = '55000';
    end if;
  else
    /*
     * Снятие — только без незакрытой работы этой роли: отклики и рейсы
     * перевозчика или живые заказы заказчика. Срочно остановить
     * компанию можно заморозкой.
     */
    if p_role = 'CARRIER' and (
      exists (
        select 1 from public.orders o
        where o.assigned_company_id = p_company_id and o.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
      )
      or exists (
        select 1 from public.order_offers f
        join public.orders o on o.id = f.order_id
        where f.carrier_company_id = p_company_id and o.status in ('OPEN', 'REQUESTED')
      )
    ) then
      raise exception 'У компании есть отклики или рейсы перевозчика — роль снимается после них.' using errcode = '55025';
    end if;
    if p_role = 'SHIPPER' and exists (
      select 1 from public.orders o
      where o.shipper_company_id = p_company_id
        and o.status in ('OPEN', 'REQUESTED', 'AWAIT_DRIVER', 'IN_PROGRESS')
    ) then
      raise exception 'У компании есть незакрытые заказы — роль снимается после них.' using errcode = '55025';
    end if;
  end if;

  if p_role = 'CARRIER' then
    update public.companies
    set also_carrier = p_enabled,
        dual_role_since = case when p_enabled then now() else dual_role_since end
    where id = p_company_id;
  else
    update public.companies
    set also_shipper = p_enabled,
        dual_role_since = case when p_enabled then now() else dual_role_since end
    where id = p_company_id;
  end if;

  /* Снятая роль больше не выбрана ни у кого из сотрудников. */
  if not p_enabled then
    update public.profiles set active_role = null
    where company_id = p_company_id and active_role = p_role;
  end if;

  insert into public.company_role_changes (company_id, role, enabled, note, changed_by)
  values (p_company_id, p_role, p_enabled, v_note, (select auth.uid()));

  perform app.audit('company.dual_role', p_company_id::text,
    jsonb_build_object('role', p_role, 'enabled', p_enabled, 'note', v_note));
end;
$$;

comment on function public.admin_set_company_role(uuid, public.party_role, boolean, text) is
  'Оператор включает или снимает вторую роль компании, с заметкой (25.11.2026).';

revoke all on function public.admin_set_company_role(uuid, public.party_role, boolean, text) from public, anon;
grant execute on function public.admin_set_company_role(uuid, public.party_role, boolean, text) to authenticated;


-- ── 5. Машины, водители, заказы: вид компании проверяет триггер ────

alter table public.vehicles drop constraint vehicles_company_fk;
alter table public.vehicles
  add constraint vehicles_company_fk
    foreign key (company_id) references public.companies (id) on delete cascade;

alter table public.drivers drop constraint drivers_company_fk;
alter table public.drivers
  add constraint drivers_company_fk
    foreign key (company_id) references public.companies (id) on delete cascade;

alter table public.orders drop constraint orders_company_fk;
alter table public.orders
  add constraint orders_company_fk
    foreign key (shipper_company_id) references public.companies (id) on delete cascade;

/*
 * Колонки company_kind и shipper_company_kind остаются со своими
 * проверками ('CARRIER' и 'SHIPPER'): это роль строки, а не вид
 * компании. Вид компании теперь проверяется здесь.
 */
create or replace function app.company_role_row_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_table_name = 'orders' then
    if not app.company_has_role(new.shipper_company_id, 'SHIPPER') then
      raise exception 'Заказы бывают только у заказчика.' using errcode = '55024';
    end if;
  elsif not app.company_has_role(new.company_id, 'CARRIER') then
    raise exception 'Машины и водители бывают только у перевозчика.' using errcode = '55024';
  end if;
  return new;
end;
$$;

revoke all on function app.company_role_row_guard() from public, anon, authenticated;

create trigger vehicles_company_role
  before insert or update of company_id on public.vehicles
  for each row execute function app.company_role_row_guard();

create trigger drivers_company_role
  before insert or update of company_id on public.drivers
  for each row execute function app.company_role_row_guard();

create trigger orders_company_role
  before insert or update of shipper_company_id on public.orders
  for each row execute function app.company_role_row_guard();


-- ── 6. Подписка: вторая роль перевозчика — тоже подписчик ──────────

create or replace function app.carrier_is_subscriber()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.kind = 'CARRIER' or new.also_carrier then
    new.partnership := 'SUBSCRIBER';
  else
    new.partnership := null;
  end if;
  new.pending_partnership := null;
  new.pending_partnership_from := null;
  return new;
end;
$$;

revoke all on function app.carrier_is_subscriber() from public, anon, authenticated;

drop trigger companies_carrier_is_subscriber on public.companies;
create trigger companies_carrier_is_subscriber
  before insert or update of kind, partnership, pending_partnership, also_carrier on public.companies
  for each row execute function app.carrier_is_subscriber();


-- ── 7. Перепродажа: заказ, перевыставленный тем, кто его везёт ─────

alter table public.orders
  add column resale_allowed_at timestamptz,
  add column resale_allowed_by uuid references auth.users (id) on delete set null;
/* Заметка оператора — только в журнале (app.audit): строку заказа видят обе стороны. */

comment on column public.orders.resale_allowed_at is
  'Оператор разрешил опубликовать этот заказ, хотя маршрут совпадает с рейсом, который компания везёт как перевозчик (25.11.2026).';

/* У orders SELECT выдан по колонкам — без гранта select('*') падает с 42501. */
grant select (resale_allowed_at, resale_allowed_by) on public.orders to authenticated;

/*
 * Город для сравнения: без регистра, а пробелы и знаки («Helsinki-Vantaa»,
 * «Helsinki , Vantaa», двойной пробел) сводятся к одному пробелу. Пустой
 * город — NULL: по пустому городу места не совпадают.
 */
create or replace function app.route_city_key(p_city text)
returns text
language sql
immutable
security definer
set search_path = ''
as $$
  select nullif(btrim(regexp_replace(lower(coalesce(p_city, '')), '[[:space:][:punct:]]+', ' ', 'g')), '');
$$;

revoke all on function app.route_city_key(text) from public, anon, authenticated;

/*
 * Первая точка забора и последняя точка выгрузки заказа. Функция
 * появилась в этой же (ещё не применённой) миграции; выгрузка отдаёт и
 * координаты (ревью 25.11.2026) — при повторном прогоне меняется тип
 * результата, поэтому drop перед create.
 */
drop function if exists app.same_route(uuid, uuid);
drop function if exists app.order_route_ends(uuid);

create function app.order_route_ends(p_order_id uuid)
returns table (
  from_city text, from_country text, from_date date, from_lat double precision, from_lon double precision,
  to_city text, to_country text, to_lat double precision, to_lon double precision
)
language sql
stable
security definer
set search_path = ''
as $$
  select f.city, f.country, f.scheduled_date, f.lat, f.lon, t.city, t.country, t.lat, t.lon
  from (
    select app.route_city_key(s.city) as city, upper(coalesce(s.country, 'FI')) as country, s.scheduled_date, s.lat, s.lon
    from public.order_stops s
    where s.order_id = p_order_id and s.role in ('PICKUP', 'EXTRA_LOAD')
    order by s.sequence
    limit 1
  ) f
  cross join (
    select app.route_city_key(s.city) as city, upper(coalesce(s.country, 'FI')) as country, s.lat, s.lon
    from public.order_stops s
    where s.order_id = p_order_id
    order by (s.role in ('DELIVERY', 'EXTRA_UNLOAD')) desc, s.sequence desc
    limit 1
  ) t;
$$;

revoke all on function app.order_route_ends(uuid) from public, anon, authenticated;

/*
 * Одно и то же место для правила перепродажи (ревью 25.11.2026): та же
 * страна и либо тот же город (app.route_city_key), либо у обеих точек
 * есть координаты и между ними не больше 30 км («Vantaa» и «Helsinki»,
 * «Tallinn» и «Tallinna», город, записанный по-разному).
 */
create or replace function app.same_place(
  p_country1 text, p_city1 text, p_lat1 double precision, p_lon1 double precision,
  p_country2 text, p_city2 text, p_lat2 double precision, p_lon2 double precision
)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(p_country1 = p_country2, false)
     and (
       coalesce(p_city1 = p_city2, false)
       or (
         p_lat1 is not null and p_lon1 is not null and p_lat2 is not null and p_lon2 is not null
         and coalesce(app.km_between(p_lat1, p_lon1, p_lat2, p_lon2) <= 30, false)
       )
     );
$$;

revoke all on function app.same_place(text, text, double precision, double precision, text, text, double precision, double precision)
  from public, anon, authenticated;

/*
 * Совпадение маршрутов для правила перепродажи: то же место первого
 * забора и то же место последней выгрузки (app.same_place), даты забора
 * не дальше суток друг от друга; без даты — считается совпадением.
 */
create function app.same_route(p_a uuid, p_b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select app.same_place(a.from_country, a.from_city, a.from_lat, a.from_lon,
                          b.from_country, b.from_city, b.from_lat, b.from_lon)
       and app.same_place(a.to_country, a.to_city, a.to_lat, a.to_lon,
                          b.to_country, b.to_city, b.to_lat, b.to_lon)
       and (a.from_date is null or b.from_date is null or abs(a.from_date - b.from_date) <= 1)
    from app.order_route_ends(p_a) a, app.order_route_ends(p_b) b
  ), false);
$$;

revoke all on function app.same_route(uuid, uuid) from public, anon, authenticated;

/*
 * Полоса запроса цены (правило подсмотра цен): та же пара стран забор →
 * выгрузка; если у обоих заборов есть координаты — заборы не дальше 50 км.
 */
create or replace function app.quote_lane_match(p_a uuid, p_b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select a.from_country = b.from_country
       and a.to_country = b.to_country
       and (
         a.from_lat is null or a.from_lon is null or b.from_lat is null or b.from_lon is null
         or app.km_between(a.from_lat, a.from_lon, b.from_lat, b.from_lon) <= 50
       )
    from app.order_route_ends(p_a) a, app.order_route_ends(p_b) b
  ), false);
$$;

revoke all on function app.quote_lane_match(uuid, uuid) from public, anon, authenticated;

/*
 * Номер рейса, с которым конфликтует заказ p_order_id компании-заказчика,
 * или NULL. Только у компании, у которой есть роль перевозчика.
 */
create or replace function app.resale_conflict(p_order_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select o2.ref
  from public.orders o
  join public.orders o2
    on o2.assigned_company_id = o.shipper_company_id
   and o2.id <> o.id
   and o2.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
  where o.id = p_order_id
    and o.resale_allowed_at is null
    and app.company_has_role(o.shipper_company_id, 'CARRIER')
    and app.same_route(o.id, o2.id)
  order by o2.created_at desc
  limit 1;
$$;

revoke all on function app.resale_conflict(uuid) from public, anon, authenticated;

/*
 * Перепродажа наоборот: номер своего живого заказа компании p_company_id
 * (OPEN … IN_PROGRESS, без разрешения оператора) на тот же маршрут, что
 * у заказа p_order_id, или NULL. Общая для отклика и для назначения
 * исполнителем любым путём (ревью 25.11.2026).
 */
create or replace function app.own_route_conflict(p_company_id uuid, p_order_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select q.ref
  from public.orders q
  where q.shipper_company_id = p_company_id
    and q.id <> p_order_id
    and q.status in ('OPEN', 'REQUESTED', 'AWAIT_DRIVER', 'IN_PROGRESS')
    and q.resale_allowed_at is null
    and app.same_route(q.id, p_order_id)
  order by q.created_at desc
  limit 1;
$$;

revoke all on function app.own_route_conflict(uuid, uuid) from public, anon, authenticated;

/*
 * Подсмотр цен: номер своего запроса цены компании p_company_id, после
 * публикации которого не прошло 48 часов, на ту же полосу, что у
 * запроса цены p_order_id, или NULL.
 */
create or replace function app.quote_peek_conflict(p_company_id uuid, p_order_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select q.ref
  from public.orders q
  where q.shipper_company_id = p_company_id
    and q.id <> p_order_id
    and q.pricing_mode = 'QUOTE'
    and q.status <> 'DRAFT'
    and coalesce(q.published_at, q.created_at) >= now() - interval '48 hours'
    and app.quote_lane_match(q.id, p_order_id)
  order by q.created_at desc
  limit 1;
$$;

revoke all on function app.quote_peek_conflict(uuid, uuid) from public, anon, authenticated;

/*
 * Подсмотр цен наоборот (ревью 25.11.2026): компания с двумя ролями
 * публикует свой запрос цены p_order_id, а у неё открыты невыбранные
 * предложения цены на чужие запросы цены той же полосы. Номер такого
 * чужого заказа или NULL. Только первые 48 часов своего запроса — как и
 * прямое правило; публикация всегда попадает в это окно.
 */
create or replace function app.open_quotes_conflict(p_order_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select o2.ref
  from public.orders o
  join public.companies c on c.id = o.shipper_company_id
  join public.order_offers f on f.carrier_company_id = o.shipper_company_id
  join public.orders o2 on o2.id = f.order_id
  where o.id = p_order_id
    and o.pricing_mode = 'QUOTE'
    and o.status in ('OPEN', 'REQUESTED')
    and coalesce(o.published_at, o.created_at) >= now() - interval '48 hours'
    and (c.also_carrier or (c.kind = 'CARRIER' and c.also_shipper))
    and o2.id <> o.id
    and o2.pricing_mode = 'QUOTE'
    and o2.status in ('OPEN', 'REQUESTED')
    and o2.chosen_offer_id is distinct from f.id
    and app.quote_lane_match(o.id, o2.id)
  order by o2.created_at desc
  limit 1;
$$;

revoke all on function app.open_quotes_conflict(uuid) from public, anon, authenticated;

/*
 * Проверки одной компании с двумя ролями идут по очереди (ревью
 * 25.11.2026): публикация своего заказа и назначение её исполнителем в
 * двух параллельных транзакциях иначе не видят друг друга. Замок до
 * конца транзакции; компании с одной ролью его не берут.
 */
create or replace function app.dual_role_lock(p_company_id uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  select pg_advisory_xact_lock(hashtextextended('rahtis.dual_role:' || p_company_id::text, 0));
$$;

revoke all on function app.dual_role_lock(uuid) from public, anon, authenticated;

/*
 * Отложенная проверка (конец транзакции): create_order пишет точки
 * маршрута после строки заказа, а правка маршрута меняет точки
 * опубликованного заказа. Проверяется публикация (вставка не черновиком
 * или выход из черновика) и правка точек живого заказа: перепродажа
 * (55022) и — у запроса цены — открытые предложения цены той же
 * полосы (55023).
 */
create or replace function app.order_resale_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_order public.orders;
  v_dual boolean;
  v_ref text;
begin
  if tg_table_name = 'orders' then
    if tg_op = 'UPDATE' and old.status is distinct from 'DRAFT' then
      return null;
    end if;
    v_order_id := new.id;
  else
    v_order_id := new.order_id;
  end if;

  select * into v_order from public.orders o where o.id = v_order_id;
  if v_order.id is null or v_order.status in ('DRAFT', 'CANCELLED', 'DONE') then
    return null;
  end if;

  /* Обе проверки — только у компании с двумя ролями. */
  select (c.also_carrier or c.also_shipper) into v_dual
  from public.companies c where c.id = v_order.shipper_company_id;
  if not coalesce(v_dual, false) then
    return null;
  end if;
  perform app.dual_role_lock(v_order.shipper_company_id);

  v_ref := app.resale_conflict(v_order_id);
  if v_ref is not null then
    raise exception 'Перевыставить взятую перевозку нельзя: маршрут совпадает с рейсом %, который компания везёт как перевозчик.', v_ref
      using errcode = '55022';
  end if;

  v_ref := app.open_quotes_conflict(v_order_id);
  if v_ref is not null then
    raise exception 'Опубликовать запрос цены нельзя: у компании открыто предложение цены на чужой запрос % той же полосы. Сначала снимите его.', v_ref
      using errcode = '55023', hint = 'open_quotes';
  end if;
  return null;
end;
$$;

revoke all on function app.order_resale_guard() from public, anon, authenticated;

drop trigger if exists orders_zz_resale_guard on public.orders;
create constraint trigger orders_zz_resale_guard
  after insert or update of status on public.orders
  deferrable initially deferred
  for each row execute function app.order_resale_guard();

drop trigger if exists order_stops_zz_resale_guard on public.order_stops;
create constraint trigger order_stops_zz_resale_guard
  after insert or update of city, country, scheduled_date, role, sequence, lat, lon on public.order_stops
  deferrable initially deferred
  for each row execute function app.order_resale_guard();

/*
 * Перепродажа наоборот при любом пути к исполнителю (ревью 25.11.2026):
 * выбор отклика, прямой заказ, группа, запрос места, назначение
 * оператором. Проверка, когда у заказа появляется или меняется
 * исполнитель или заказ входит в AWAIT_DRIVER / IN_PROGRESS (переход
 * AWAIT_DRIVER → IN_PROGRESS не проверяется: рейс уже идёт, а свой
 * заказ на этот маршрут компания опубликовать не могла — его не пускает
 * orders_zz_resale_guard). Только исполнитель с двумя ролями.
 * Отложенно: прямой заказ пишет точки маршрута после строки заказа.
 */
create or replace function app.order_carrier_resale_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_dual boolean;
  v_ref text;
begin
  if new.assigned_company_id is null then
    return null;
  end if;
  if tg_op = 'UPDATE'
     and new.assigned_company_id is not distinct from old.assigned_company_id
     and not (new.status in ('AWAIT_DRIVER', 'IN_PROGRESS')
              and old.status not in ('AWAIT_DRIVER', 'IN_PROGRESS')) then
    return null;
  end if;

  /* Состояние на конец транзакции: исполнитель мог смениться ещё раз. */
  select * into v_order from public.orders o where o.id = new.id;
  if v_order.id is null
     or v_order.assigned_company_id is distinct from new.assigned_company_id
     or v_order.status not in ('AWAIT_DRIVER', 'IN_PROGRESS') then
    return null;
  end if;

  select (c.also_shipper or (c.kind = 'SHIPPER' and c.also_carrier)) into v_dual
  from public.companies c where c.id = v_order.assigned_company_id;
  if not coalesce(v_dual, false) then
    return null;
  end if;
  perform app.dual_role_lock(v_order.assigned_company_id);

  v_ref := app.own_route_conflict(v_order.assigned_company_id, v_order.id);
  if v_ref is not null then
    raise exception 'Везти этот заказ компания не может: у неё свой заказ % на этот же маршрут.', v_ref
      using errcode = '55022', hint = 'own_route';
  end if;
  return null;
end;
$$;

revoke all on function app.order_carrier_resale_guard() from public, anon, authenticated;

drop trigger if exists orders_zz_carrier_resale_guard on public.orders;
create constraint trigger orders_zz_carrier_resale_guard
  after insert or update of assigned_company_id, status on public.orders
  deferrable initially deferred
  for each row execute function app.order_carrier_resale_guard();

/* Оператор разрешает опубликовать один заказ вопреки правилу. */
create or replace function public.admin_allow_order_resale(p_order_id uuid, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if not (select app.is_admin()) then
    raise exception 'Разрешает только оператор.' using errcode = '42501';
  end if;
  if v_note is null or char_length(v_note) < 3 then
    raise exception 'Нужна заметка: почему перевыставление допустимо.' using errcode = '22023';
  end if;

  update public.orders
  set resale_allowed_at = now(), resale_allowed_by = (select auth.uid())
  where id = p_order_id;
  if not found then
    raise exception 'Заказ не найден.' using errcode = 'P0002';
  end if;

  perform app.audit('order.resale_allowed', p_order_id::text, jsonb_build_object('note', left(v_note, 1000)));
end;
$$;

comment on function public.admin_allow_order_resale(uuid, text) is
  'Оператор разрешает опубликовать заказ, маршрут которого совпадает с рейсом компании-перевозчика (правило перепродажи, 25.11.2026).';

revoke all on function public.admin_allow_order_resale(uuid, text) from public, anon;
grant execute on function public.admin_allow_order_resale(uuid, text) to authenticated;


-- ── 8. Отклик: свой заказ, перепродажа, подсмотр цен ───────────────

/*
 * Отклик и смена цены отклика. Смена цены (update_quote: меняются только
 * price_cents и note) проверяет одно правило 3 — 48 часов действуют и на
 * новую цену (ревью 25.11.2026); правила 1 и 2 уже проверены при отклике.
 */
create or replace function app.order_offer_role_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_ref text;
  v_price_only boolean := tg_op = 'UPDATE'
    and new.order_id is not distinct from old.order_id
    and new.carrier_company_id is not distinct from old.carrier_company_id;
begin
  if v_price_only
     and new.price_cents is not distinct from old.price_cents
     and new.note is not distinct from old.note then
    return new;
  end if;

  select * into v_order from public.orders where id = new.order_id;
  if v_order.id is null then
    return new;
  end if;

  -- 1. Свой заказ.
  if not v_price_only and v_order.shipper_company_id = new.carrier_company_id then
    raise exception 'На свой заказ компания не откликается.' using errcode = '55021';
  end if;

  /* Правила 2 и 3 касаются только компании, которая бывает и заказчиком. */
  if not app.company_has_role(new.carrier_company_id, 'SHIPPER') then
    return new;
  end if;

  -- 2. Перепродажа наоборот: свой живой заказ на тот же маршрут.
  if not v_price_only then
    v_ref := app.own_route_conflict(new.carrier_company_id, v_order.id);
    if v_ref is not null then
      raise exception 'Откликнуться нельзя: у компании свой заказ % на этот же маршрут.', v_ref
        using errcode = '55022', hint = 'own_route';
    end if;
  end if;

  -- 3. Подсмотр цен: 48 часов после своего запроса цены — и при отклике, и при смене цены.
  if v_order.pricing_mode = 'QUOTE' then
    v_ref := app.quote_peek_conflict(new.carrier_company_id, v_order.id);
    if v_ref is not null then
      raise exception 'Предложить цену нельзя: 48 часов после своего запроса цены % на такой же маршрут.', v_ref using errcode = '55023';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function app.order_offer_role_guard() from public, anon, authenticated;

drop trigger if exists order_offers_role_guard on public.order_offers;
create trigger order_offers_role_guard
  before insert or update of order_id, carrier_company_id, price_cents, note on public.order_offers
  for each row execute function app.order_offer_role_guard();

/* Назначение, группа, прямой заказ: исполнитель — не сам заказчик. */
create or replace function app.order_not_own_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.assigned_company_id is not null
     and new.assigned_company_id = new.shipper_company_id
     and (tg_op = 'INSERT'
          or new.assigned_company_id is distinct from old.assigned_company_id
          or new.shipper_company_id is distinct from old.shipper_company_id) then
    raise exception 'Свой заказ компания не везёт как перевозчик через RAHTIS.' using errcode = '55021';
  end if;
  return new;
end;
$$;

revoke all on function app.order_not_own_guard() from public, anon, authenticated;

create trigger orders_not_own
  before insert or update of assigned_company_id, shipper_company_id on public.orders
  for each row execute function app.order_not_own_guard();

create or replace function app.capacity_request_not_own_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.carrier_company_id = new.shipper_company_id then
    raise exception 'Место у самой себя компания не просит.' using errcode = '55021';
  end if;
  return new;
end;
$$;

revoke all on function app.capacity_request_not_own_guard() from public, anon, authenticated;

create trigger capacity_requests_not_own
  before insert or update of carrier_company_id, shipper_company_id on public.capacity_requests
  for each row execute function app.capacity_request_not_own_guard();


-- ── 9. Документы: со второй ролью — и её договор ───────────────────

create or replace function app.company_legal_kinds(p_company_id uuid)
returns public.legal_kind[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select array(
      select distinct k
      from unnest(
        app.required_legal_kinds(c.kind)
        || case when c.also_carrier then app.required_legal_kinds('CARRIER') else '{}'::public.legal_kind[] end
        || case when c.also_shipper then app.required_legal_kinds('SHIPPER') else '{}'::public.legal_kind[] end
      ) as k
      order by k
    )
    from public.companies c
    where c.id = p_company_id
  ), app.required_legal_kinds(null));
$$;

comment on function app.company_legal_kinds(uuid) is
  'Документы, обязательные для компании: по основной роли и по включённой второй (25.11.2026).';

revoke all on function app.company_legal_kinds(uuid) from public, anon;
grant execute on function app.company_legal_kinds(uuid) to authenticated, service_role;


-- ── 10. Правки живых функций по месту ──────────────────────────────

/* Замена текста в теле функции. Метка уже стоит — ничего; места нет — ошибка. */
create or replace function pg_temp.patch(p_sig text, p_from text, p_to text, p_marker text)
returns void
language plpgsql
as $$
declare
  v_def text := replace(pg_get_functiondef(p_sig::regprocedure), E'\r\n', E'\n');
  v_new text;
begin
  if position(p_marker in v_def) > 0 then
    return;
  end if;
  v_new := replace(v_def, p_from, p_to);
  if v_new = v_def then
    raise exception '%: место правки не найдено: %', p_sig, left(p_from, 80);
  end if;
  execute v_new;
end;
$$;

/* То же регулярным выражением — где вызов разбит переводами строк. */
create or replace function pg_temp.patch_re(p_sig text, p_pattern text, p_to text, p_marker text)
returns void
language plpgsql
as $$
declare
  v_def text := replace(pg_get_functiondef(p_sig::regprocedure), E'\r\n', E'\n');
  v_new text;
begin
  if position(p_marker in v_def) > 0 then
    return;
  end if;
  v_new := regexp_replace(v_def, p_pattern, p_to, 'g');
  if v_new = v_def then
    raise exception '%: место правки не найдено: %', p_sig, left(p_pattern, 80);
  end if;
  execute v_new;
end;
$$;

do $$
begin
  /*
   * Кто видит заказ на столе и в уведомлениях, Kuormavahti: перевозчик
   * — и заказчик со второй ролью перевозчика. Заказчика самого заказа
   * обе функции и раньше исключали (c.id is distinct from o.shipper_company_id).
   */
  perform pg_temp.patch('app.dispatch_audience(uuid)',
    $p$on c.kind = 'CARRIER'$p$, $p$on (c.kind = 'CARRIER' or c.also_carrier)$p$, 'c.also_carrier');
  perform pg_temp.patch('app.notify_lane_watches(uuid)',
    $p$and c.kind = 'CARRIER'$p$, $p$and (c.kind = 'CARRIER' or c.also_carrier)$p$, 'c.also_carrier');

  /* Стол: свой заказ не показывается (desk_matches и обратный груз берут кандидатов отсюда). */
  perform pg_temp.patch('public.desk_orders(text, integer)',
    $p$and app.same_world(o.shipper_company_id, v_company_id)$p$,
    $p$and o.shipper_company_id is distinct from v_company_id
    and app.same_world(o.shipper_company_id, v_company_id)$p$,
    'o.shipper_company_id is distinct from v_company_id');

  /*
   * Публикация заказа: роль заказчика у компании (основная или вторая).
   * Не выбранная роль в шапке: ключ API и письмо с заказом действуют от
   * имени пользователя, который мог оставить шапку на «Kuljetusliike».
   */
  perform pg_temp.patch('public.create_order(jsonb, jsonb, boolean)',
    $p$v_company.kind <> 'SHIPPER'$p$, $p$not app.company_has_role(v_company.id, 'SHIPPER')$p$,
    $p$not app.company_has_role(v_company.id, 'SHIPPER')$p$);
  perform pg_temp.patch('public.publish_draft_order(uuid)',
    $p$v_company.kind <> 'SHIPPER'$p$, $p$not app.company_has_role(v_company.id, 'SHIPPER')$p$,
    $p$not app.company_has_role(v_company.id, 'SHIPPER')$p$);
  perform pg_temp.patch('app.capacity_viewer()',
    $p$v_company.kind <> 'SHIPPER'$p$, $p$not app.company_has_role(v_company.id, 'SHIPPER')$p$,
    $p$not app.company_has_role(v_company.id, 'SHIPPER')$p$);

  /* Документы заказчика до публикации и виды документов заказчика. */
  perform pg_temp.patch('app.forwarder_docs_required(uuid)',
    $p$select c.kind = 'SHIPPER'$p$, $p$select (c.kind = 'SHIPPER' or c.also_shipper)$p$, 'c.also_shipper');
  perform pg_temp.patch('app.shipper_document_guard()',
    $p$c.kind = 'SHIPPER'$p$, $p$(c.kind = 'SHIPPER' or c.also_shipper)$p$, 'c.also_shipper');

  /* Сводки о заказчике для перевозчиков. */
  perform pg_temp.patch('public.shipper_trust(uuid[])',
    $p$c.kind = 'SHIPPER'$p$, $p$(c.kind = 'SHIPPER' or c.also_shipper)$p$, 'c.also_shipper');
  perform pg_temp.patch('public.company_trust(uuid)',
    $p$c.kind = 'SHIPPER'$p$, $p$(c.kind = 'SHIPPER' or c.also_shipper)$p$, 'c.also_shipper');
  perform pg_temp.patch('public.forwarder_policies(uuid[])',
    $p$c.kind = 'SHIPPER'$p$, $p$(c.kind = 'SHIPPER' or c.also_shipper)$p$, 'c.also_shipper');
  perform pg_temp.patch('public.forwarder_status(uuid)',
    $p$c.kind = 'SHIPPER'$p$, $p$(c.kind = 'SHIPPER' or c.also_shipper)$p$, 'c.also_shipper');

  /* Перевозчик: свои рейсы, значок проверки и пакет tilaajavastuu. */
  perform pg_temp.patch('app.own_orders_allowed(uuid)',
    $p$c.kind = 'CARRIER'$p$, $p$(c.kind = 'CARRIER' or c.also_carrier)$p$, 'c.also_carrier');
  perform pg_temp.patch('app.verification_package(uuid)',
    $p$c.kind = 'CARRIER'$p$, $p$(c.kind = 'CARRIER' or c.also_carrier)$p$, 'c.also_carrier');
  perform pg_temp.patch('public.verification_expiring_items(integer)',
    $p$c.kind = 'CARRIER'$p$, $p$(c.kind = 'CARRIER' or c.also_carrier)$p$, 'c.also_carrier');
  perform pg_temp.patch('public.grant_verification(uuid, timestamptz, text)',
    $p$where id = p_company_id and kind = 'CARRIER')$p$,
    $p$where id = p_company_id and (kind = 'CARRIER' or also_carrier))$p$, 'or also_carrier)');

  /* Условия счёта: сторона — по выбранной роли, а не по виду компании. */
  perform pg_temp.patch('app.invoice_pair(uuid)',
    $p$select kind into v_kind from public.companies where id = v_me;$p$,
    $p$v_kind := (select app.current_party_role());$p$, 'v_kind := (select app.current_party_role());');
  perform pg_temp.patch('public.invoice_counterparties()',
    $p$select c.id, c.kind from public.companies c$p$,
    $p$select c.id, (select app.current_party_role()) as kind from public.companies c$p$,
    '(select app.current_party_role()) as kind');

  /* Принятие документов: и договор второй роли. */
  perform pg_temp.patch_re('public.accept_legal(text)',
    $p$app\.required_legal_kinds\(\s*\(select kind from public\.companies where id = v_company\)\s*\)$p$,
    'app.company_legal_kinds(v_company)', 'app.company_legal_kinds(v_company)');
  perform pg_temp.patch_re('app.legal_accepted(uuid)',
    $p$app\.required_legal_kinds\(\s*\(select kind from public\.companies where id = p_company_id\)\s*\)$p$,
    'app.company_legal_kinds(p_company_id)', 'app.company_legal_kinds(p_company_id)');
  perform pg_temp.patch_re('public.my_pending_legal()',
    $p$app\.required_legal_kinds\(\s*\(select c\.kind from public\.companies c where c\.id = \(select app\.current_company_id\(\)\)\)\s*\)$p$,
    'app.company_legal_kinds((select app.current_company_id()))', 'app.company_legal_kinds(');

  /* Ревью 25.11.2026. Активация: реквизиты и второй роли (как companies_active_requires_requisites). */
  perform pg_temp.patch('public.activate_company(uuid)',
    $p$(v_company.kind = 'SHIPPER' and v_company.billing_email is null)$p$,
    $p$((v_company.kind = 'SHIPPER' or v_company.also_shipper) and v_company.billing_email is null)$p$,
    'v_company.also_shipper');
  perform pg_temp.patch('public.activate_company(uuid)',
    $p$(v_company.kind = 'CARRIER' and v_company.iban is null)$p$,
    $p$((v_company.kind = 'CARRIER' or v_company.also_carrier) and v_company.iban is null)$p$,
    'v_company.also_carrier');

  /*
   * Ключ API (ревью 25.11.2026): выпускает его заказчик — и перевозчик со
   * второй ролью заказчика; прежде ключ такого пользователя молча не
   * проходил проверку по profiles.role.
   */
  perform pg_temp.patch('public.api_authenticate(text)',
    $p$and p.role = 'SHIPPER'$p$,
    $p$and app.company_has_role(c.id, 'SHIPPER')$p$, 'app.company_has_role(c.id, ''SHIPPER'')');

  /* Действия по ключу — как заказчик, что бы ни было выбрано в шапке (см. app.current_party_role). */
  perform pg_temp.patch('app.api_act_as(uuid)',
    $p$json_build_object('sub', v_user, 'role', 'authenticated')::text, true);$p$,
    $p$json_build_object('sub', v_user, 'role', 'authenticated')::text, true);
  perform set_config('rahtis.api_role', 'SHIPPER', true);$p$, 'rahtis.api_role');
  perform pg_temp.patch('public.api_order_vehicles(uuid, uuid[])',
    $p$json_build_object('sub', v_user, 'role', 'authenticated')::text, true);$p$,
    $p$json_build_object('sub', v_user, 'role', 'authenticated')::text, true);
  perform set_config('rahtis.api_role', 'SHIPPER', true);$p$, 'rahtis.api_role');
  perform pg_temp.patch('public.api_order_offers(uuid, uuid[])',
    $p$json_build_object('sub', v_user, 'role', 'authenticated')::text, true);$p$,
    $p$json_build_object('sub', v_user, 'role', 'authenticated')::text, true);
  perform set_config('rahtis.api_role', 'SHIPPER', true);$p$, 'rahtis.api_role');
  perform pg_temp.patch('public.api_known_vehicles(uuid)',
    $p$json_build_object('sub', v_user, 'role', 'authenticated')::text, true);$p$,
    $p$json_build_object('sub', v_user, 'role', 'authenticated')::text, true);
  perform set_config('rahtis.api_role', 'SHIPPER', true);$p$, 'rahtis.api_role');

  /* Отметка экспедитора (forwarder_status.allowed): перевозчик со второй ролью заказчика — как заказчик. */
  perform pg_temp.patch('app.forwarder_direct_allowed(uuid)',
    $p$when c.kind <> 'SHIPPER' or c.client_of is not null then true$p$,
    $p$when not (c.kind = 'SHIPPER' or c.also_shipper) or c.client_of is not null then true$p$,
    'c.also_shipper');
end;
$$;
