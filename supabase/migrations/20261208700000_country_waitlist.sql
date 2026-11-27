-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · лист ожидания стран (27.11.2026)
--
-- Заявку подают компании из 14 стран пакетов (src/lib/country,
-- enabledCountries). Реклама скоро пойдёт по всей Европе, и компании
-- из Болгарии, с Балкан, из Украины… приходили на форму и уходили ни
-- с чем. Теперь в списке стран формы есть «Maani ei ole listalla»:
-- короткая форма кладёт строку сюда. Аккаунта нет, компании нет —
-- только просьба написать, когда RAHTIS откроется в их стране.
--
--   · пишет только public.join_country_waitlist — её зовёт сервер
--     служебным ключом (src/lib/waitlist/actions.ts); у anon и
--     authenticated прямой записи и вызова нет, иначе ограничение частоты
--     по отпечатку обходилось бы подстановкой своего отпечатка;
--   · читает только оператор (app.is_admin()), публичного чтения нет;
--   · статус NEW → CONTACTED → OPENED ставит оператор функцией
--     admin_set_country_waitlist_status; REMOVED и кнопка «Poista»
--     (admin_remove_country_waitlist) удаляют строку сразу — стирание
--     по GDPR, в audit_log остаются только id и страна;
--   · хранение: строка живёт 24 месяца от создания, затем её удаляет
--     ежедневное задание rahtis-prune-country-waitlist (оно же добирает
--     строки со статусом REMOVED, если такие окажутся).
--
-- Письма оператору и человеку отправляет приложение.
-- Строка в PRIVACY — черновиком в 20261208700100_legal_country_waitlist.
-- ═══════════════════════════════════════════════════════════════════

create table public.country_waitlist (
  id uuid primary key default gen_random_uuid(),
  /* Страна компании, ISO 3166-1 alpha-2. Список — ADDRESS_COUNTRIES без стран пакетов (проверяет приложение). */
  country text not null,
  company_name text not null,
  contact_name text,
  email text not null,
  phone text,
  /* CARRIER — перевозчик, SHIPPER — грузовладелец или экспедитор, BOTH — и то и другое. */
  role text not null,
  vehicles integer,
  comment text,
  /* Код партнёра-реселлера из ссылки ?partner=КОД — для атрибуции, без связи с partners. */
  partner_code text,
  /* Язык сайта, на котором заполнена форма: на нём же письма. */
  locale text not null,
  /* Когда человек отметил согласие получить письмо об открытии страны. */
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  /* Когда оператор связался с человеком (CONTACTED или OPENED впервые). */
  notified_at timestamptz,
  status text not null default 'NEW',
  status_changed_at timestamptz,

  constraint country_waitlist_country check (country ~ '^[A-Z]{2}$'),
  constraint country_waitlist_company_name check (char_length(btrim(company_name)) between 2 and 160),
  constraint country_waitlist_contact_name check (contact_name is null or char_length(btrim(contact_name)) between 1 and 120),
  constraint country_waitlist_email check (
    email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254
  ),
  constraint country_waitlist_phone check (phone is null or phone ~ '^\+?[0-9 ()./-]{5,30}$'),
  constraint country_waitlist_role check (role in ('CARRIER', 'SHIPPER', 'BOTH')),
  constraint country_waitlist_vehicles check (vehicles is null or vehicles between 0 and 100000),
  constraint country_waitlist_comment check (comment is null or char_length(comment) <= 2000),
  constraint country_waitlist_partner_code check (partner_code is null or partner_code ~ '^[A-Z0-9]{3,20}$'),
  constraint country_waitlist_locale check (locale in ('fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru', 'ro')),
  constraint country_waitlist_status check (status in ('NEW', 'CONTACTED', 'OPENED', 'REMOVED'))
);

comment on table public.country_waitlist is
  'Лист ожидания стран без пакета (27.11.2026). Пишет только join_country_waitlist (служебный ключ), читает оператор. Строки удаляются через 24 месяца или по статусу REMOVED.';
comment on column public.country_waitlist.notified_at is
  'Когда оператор связался с человеком: первая смена статуса на CONTACTED или OPENED.';

/* Одна живая запись на адрес и страну: повторная отправка обновляет её. */
create unique index country_waitlist_email_country_uidx on public.country_waitlist (email, country);
create index country_waitlist_country_idx on public.country_waitlist (country, created_at desc);
create index country_waitlist_created_idx on public.country_waitlist (created_at);

alter table public.country_waitlist enable row level security;
revoke all on public.country_waitlist from public, anon, authenticated;

grant select on public.country_waitlist to authenticated;
grant all on public.country_waitlist to service_role;

create policy country_waitlist_admin
  on public.country_waitlist for select to authenticated
  using ((select app.is_admin()));


/*
 * Запись в лист ожидания. Зовёт сервер служебным ключом.
 *
 * p_ip_hash и p_email_hash — отпечатки адреса клиента и почты (HMAC с
 * серверным ключом, lib/auth/throttle), счётчики — app.auth_throttle:
 * пять записей в час с одного адреса и три в сутки на одну почту.
 *
 * Превышение лимита — не исключение, а outcome = 'THROTTLED': исключение
 * откатило бы и сам счётчик, и лимит не сработал бы никогда.
 *
 * Повтор с той же почтой и страной обновляет строку (outcome = 'UPDATED'),
 * новых писем по нему приложение не шлёт. Строку со статусом REMOVED
 * повтор возвращает в NEW: человек снова сам попросил написать ему.
 */
create or replace function public.join_country_waitlist(
  p_country text,
  p_company_name text,
  p_contact_name text,
  p_email text,
  p_phone text,
  p_role text,
  p_vehicles integer,
  p_comment text,
  p_partner_code text,
  p_locale text,
  p_ip_hash text,
  p_email_hash text
)
returns table (entry_id uuid, outcome text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_country text := upper(btrim(coalesce(p_country, '')));
  v_company text := btrim(coalesce(p_company_name, ''));
  v_contact text := nullif(btrim(coalesce(p_contact_name, '')), '');
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_phone text := nullif(btrim(coalesce(p_phone, '')), '');
  v_role text := upper(btrim(coalesce(p_role, '')));
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
  v_partner text := nullif(upper(btrim(coalesce(p_partner_code, ''))), '');
  v_locale text := lower(btrim(coalesce(p_locale, '')));
  v_id uuid;
  v_inserted boolean;
begin
  if coalesce(p_ip_hash, '') !~ '^[0-9a-f]{16,128}$' or coalesce(p_email_hash, '') !~ '^[0-9a-f]{16,128}$' then
    raise exception 'Нет отпечатков для ограничения частоты.' using errcode = '22023';
  end if;

  if not app.throttle_hit('waitlist:ip:' || p_ip_hash, 5, interval '1 hour') then
    entry_id := null;
    outcome := 'THROTTLED';
    return next;
    return;
  end if;
  if not app.throttle_hit('waitlist:email:' || p_email_hash, 3, interval '1 day') then
    entry_id := null;
    outcome := 'THROTTLED';
    return next;
    return;
  end if;

  if v_country !~ '^[A-Z]{2}$' then
    raise exception 'Страна не указана.' using errcode = '22023';
  end if;
  if char_length(v_company) not between 2 and 160 then
    raise exception 'Название компании: от 2 до 160 знаков.' using errcode = '22023';
  end if;
  if v_contact is not null and char_length(v_contact) > 120 then
    raise exception 'Имя: не длиннее 120 знаков.' using errcode = '22023';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_email) > 254 then
    raise exception 'Неверная почта.' using errcode = '22023';
  end if;
  if v_phone is not null and v_phone !~ '^\+?[0-9 ()./-]{5,30}$' then
    raise exception 'Неверный телефон.' using errcode = '22023';
  end if;
  if v_role not in ('CARRIER', 'SHIPPER', 'BOTH') then
    raise exception 'Неизвестная роль.' using errcode = '22023';
  end if;
  if p_vehicles is not null and (p_vehicles < 0 or p_vehicles > 100000) then
    raise exception 'Число машин вне диапазона.' using errcode = '22023';
  end if;
  if v_comment is not null and char_length(v_comment) > 2000 then
    raise exception 'Комментарий длиннее 2000 знаков.' using errcode = '22023';
  end if;
  if v_partner is not null and v_partner !~ '^[A-Z0-9]{3,20}$' then
    v_partner := null;
  end if;
  if v_locale not in ('fi', 'en', 'sv', 'et', 'lv', 'lt', 'pl', 'de', 'nl', 'fr', 'ru', 'ro') then
    v_locale := 'en';
  end if;

  insert into public.country_waitlist (
    country, company_name, contact_name, email, phone, role, vehicles, comment,
    partner_code, locale, consent_at
  )
  values (
    v_country, v_company, v_contact, v_email, v_phone, v_role, p_vehicles, v_comment,
    v_partner, v_locale, now()
  )
  on conflict (email, country) do update
    set company_name = excluded.company_name,
        contact_name = excluded.contact_name,
        phone = excluded.phone,
        role = excluded.role,
        vehicles = excluded.vehicles,
        comment = excluded.comment,
        partner_code = coalesce(excluded.partner_code, public.country_waitlist.partner_code),
        locale = excluded.locale,
        consent_at = excluded.consent_at,
        updated_at = now(),
        status = case when public.country_waitlist.status = 'REMOVED' then 'NEW' else public.country_waitlist.status end
  returning public.country_waitlist.id, (public.country_waitlist.xmax = 0) into v_id, v_inserted;

  entry_id := v_id;
  outcome := case when v_inserted then 'CREATED' else 'UPDATED' end;
  return next;
end;
$$;

revoke all on function public.join_country_waitlist(text, text, text, text, text, text, integer, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.join_country_waitlist(text, text, text, text, text, text, integer, text, text, text, text, text)
  to service_role;


/*
 * Оператор меняет статус. REMOVED — то же, что «Poista»: строка
 * удаляется сразу (человек отозвал согласие или попросил стереть данные).
 * Возвращает прежний статус; NULL — строки уже нет.
 */
create or replace function public.admin_set_country_waitlist_status(p_id uuid, p_status text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.country_waitlist%rowtype;
begin
  if not (select app.is_admin()) then
    raise exception 'Статус меняет только оператор.' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('NEW', 'CONTACTED', 'OPENED', 'REMOVED') then
    raise exception 'Неизвестный статус.' using errcode = '22023';
  end if;

  select * into v_row from public.country_waitlist w where w.id = p_id for update;
  if v_row.id is null then
    return null;
  end if;

  if p_status = 'REMOVED' then
    delete from public.country_waitlist w where w.id = p_id;
    perform app.audit('country_waitlist.remove', p_id::text, jsonb_build_object('country', v_row.country, 'from', v_row.status));
    return v_row.status;
  end if;

  update public.country_waitlist w
  set status = p_status,
      updated_at = now(),
      status_changed_at = case when p_status <> v_row.status then now() else w.status_changed_at end,
      notified_at = case
        when w.notified_at is null and p_status in ('CONTACTED', 'OPENED') then now()
        else w.notified_at
      end
  where w.id = p_id;

  perform app.audit('country_waitlist.status', p_id::text, jsonb_build_object('country', v_row.country, 'from', v_row.status, 'to', p_status));
  return v_row.status;
end;
$$;

revoke all on function public.admin_set_country_waitlist_status(uuid, text) from public, anon;
grant execute on function public.admin_set_country_waitlist_status(uuid, text) to authenticated;


/* Стирание по GDPR: строка удаляется сразу; в журнале — id и страна, без почты и имени. */
create or replace function public.admin_remove_country_waitlist(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_country text;
begin
  if not (select app.is_admin()) then
    raise exception 'Удаляет только оператор.' using errcode = '42501';
  end if;

  delete from public.country_waitlist w where w.id = p_id returning w.country into v_country;
  if v_country is null then
    return false;
  end if;

  perform app.audit('country_waitlist.remove', p_id::text, jsonb_build_object('country', v_country));
  return true;
end;
$$;

revoke all on function public.admin_remove_country_waitlist(uuid) from public, anon;
grant execute on function public.admin_remove_country_waitlist(uuid) to authenticated;


/* Хранение: 24 месяца от создания; строки REMOVED — сразу. */
create or replace function public.prune_country_waitlist()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_removed integer;
begin
  delete from public.country_waitlist w
  where w.created_at < now() - interval '24 months' or w.status = 'REMOVED';
  get diagnostics v_removed = row_count;
  return v_removed;
end;
$$;

revoke all on function public.prune_country_waitlist() from public, anon, authenticated;
grant execute on function public.prune_country_waitlist() to service_role;

do $$
begin
  perform cron.unschedule('rahtis-prune-country-waitlist');
exception
  when others then
    null;
end;
$$;

select cron.schedule(
  'rahtis-prune-country-waitlist',
  '41 3 * * *',
  $$ select public.prune_country_waitlist(); $$
);
