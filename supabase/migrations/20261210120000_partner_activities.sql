-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · работа партнёра: журнал переговоров и план на месяц
--
-- Решение владельца 30.11.2026: у представителей фиксируется минимум на
-- месяц — сколько предложений, встреч, зарегистрированных компаний и
-- машин, — а в кабинете партнёр отмечает, с кем вёл переговоры, встречи
-- и что из этого вышло. Оператор видит журнал и выполнение плана.
--
--   · журнал (partner_activities) ведёт только сам партнёр; оператор
--     читает. Запись — компания-собеседник (название, страна, размер
--     парка), вид работы, канал, результат, заметки и следующий шаг;
--   · план (partners.target_*) ставит оператор, NULL — без плана;
--   · выполнение за месяц считает база: предложения и встречи — по
--     журналу, компании — привязанные к партнёру в этом месяце, машины —
--     заведённые в этом месяце у его компаний (тестовые не считаются).
--
-- Контактное лицо собеседника — только рабочее имя или должность, без
-- личных телефонов и почты (подсказка в форме; PRIVACY — черновик).
-- Хранение — 24 месяца.
-- ═══════════════════════════════════════════════════════════════════


-- ── 1. План на месяц ───────────────────────────────────────────────

alter table public.partners
  add column target_offers integer,
  add column target_meetings integer,
  add column target_companies integer,
  add column target_vehicles integer,
  add constraint partners_targets check (
    coalesce(target_offers, 0) between 0 and 10000
    and coalesce(target_meetings, 0) between 0 and 10000
    and coalesce(target_companies, 0) between 0 and 10000
    and coalesce(target_vehicles, 0) between 0 and 100000
  );

comment on column public.partners.target_offers is 'План на месяц: предложения (записи журнала вида OFFER). NULL — без плана.';
comment on column public.partners.target_meetings is 'План на месяц: встречи и демонстрации (MEETING, DEMO).';
comment on column public.partners.target_companies is 'План на месяц: компании, привязанные к партнёру в этом месяце.';
comment on column public.partners.target_vehicles is 'План на месяц: машины, заведённые в этом месяце у компаний партнёра.';


-- ── 2. Журнал ──────────────────────────────────────────────────────

create table public.partner_activities (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete cascade,
  kind text not null,
  happened_on date not null,
  prospect_name text not null,
  prospect_country char(2),
  /* Размер парка собеседника — чтобы видеть, какие компании в работе. */
  fleet_size integer,
  contact_person text,
  channel text not null,
  outcome text not null,
  notes text,
  next_step text,
  next_step_on date,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint partner_activities_kind check (kind in ('OFFER', 'MEETING', 'DEMO', 'FOLLOW_UP', 'OTHER')),
  constraint partner_activities_channel check (channel in ('IN_PERSON', 'PHONE', 'EMAIL', 'ONLINE', 'EVENT', 'OTHER')),
  constraint partner_activities_outcome check (outcome in ('INTERESTED', 'THINKING', 'NOT_INTERESTED', 'REGISTERED', 'NO_ANSWER', 'PLANNED')),
  constraint partner_activities_prospect check (char_length(btrim(prospect_name)) between 2 and 200),
  constraint partner_activities_country check (prospect_country is null or prospect_country ~ '^[A-Z]{2}$'),
  constraint partner_activities_fleet check (fleet_size is null or fleet_size between 0 and 100000),
  constraint partner_activities_contact check (contact_person is null or char_length(contact_person) <= 200),
  constraint partner_activities_notes check (notes is null or char_length(notes) <= 3000),
  constraint partner_activities_next check (next_step is null or char_length(next_step) <= 500),
  constraint partner_activities_date check (happened_on between date '2026-01-01' and date '2100-01-01')
);

create index partner_activities_partner_idx on public.partner_activities (partner_id, happened_on desc);

comment on table public.partner_activities is
  'Журнал работы партнёра (30.11.2026): переговоры, встречи, результаты. Пишет только партнёр функциями partner_*_activity, читает и оператор.';

alter table public.partner_activities enable row level security;
revoke all on public.partner_activities from anon, authenticated;


/* Журнал партнёра: свой — партнёру, любой — оператору. Последние 500 записей. */
create or replace function public.partner_activities_list(p_partner_id uuid default null)
returns setof public.partner_activities
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_partner uuid := app.partner_scope(p_partner_id);
begin
  return query
  select * from public.partner_activities a
  where a.partner_id = v_partner
  order by a.happened_on desc, a.created_at desc
  limit 500;
end;
$$;

revoke all on function public.partner_activities_list(uuid) from public, anon;
grant execute on function public.partner_activities_list(uuid) to authenticated;


/* Своя запись журнала: новая (p_id NULL) или правка. Только сам партнёр. */
create or replace function public.partner_save_activity(
  p_id uuid,
  p_kind text,
  p_happened_on date,
  p_prospect_name text,
  p_prospect_country text,
  p_fleet_size integer,
  p_contact_person text,
  p_channel text,
  p_outcome text,
  p_notes text,
  p_next_step text,
  p_next_step_on date
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_partner uuid;
  v_id uuid;
begin
  select m.partner_id into v_partner from public.partner_members m where m.user_id = (select auth.uid());
  if v_partner is null then
    raise exception 'Журнал ведёт только партнёр.' using errcode = '42501';
  end if;

  if p_id is null then
    insert into public.partner_activities (
      partner_id, kind, happened_on, prospect_name, prospect_country, fleet_size, contact_person,
      channel, outcome, notes, next_step, next_step_on, created_by
    )
    values (
      v_partner, p_kind, p_happened_on, btrim(p_prospect_name), nullif(upper(btrim(coalesce(p_prospect_country, ''))), ''),
      p_fleet_size, nullif(btrim(coalesce(p_contact_person, '')), ''), p_channel, p_outcome,
      nullif(btrim(coalesce(p_notes, '')), ''), nullif(btrim(coalesce(p_next_step, '')), ''), p_next_step_on,
      (select auth.uid())
    )
    returning id into v_id;
  else
    update public.partner_activities
    set kind = p_kind, happened_on = p_happened_on, prospect_name = btrim(p_prospect_name),
        prospect_country = nullif(upper(btrim(coalesce(p_prospect_country, ''))), ''),
        fleet_size = p_fleet_size, contact_person = nullif(btrim(coalesce(p_contact_person, '')), ''),
        channel = p_channel, outcome = p_outcome, notes = nullif(btrim(coalesce(p_notes, '')), ''),
        next_step = nullif(btrim(coalesce(p_next_step, '')), ''), next_step_on = p_next_step_on, updated_at = now()
    where id = p_id and partner_id = v_partner
    returning id into v_id;
    if v_id is null then
      raise exception 'Запись не найдена.' using errcode = 'P0002';
    end if;
  end if;
  return v_id;
end;
$$;

revoke all on function public.partner_save_activity(uuid, text, date, text, text, integer, text, text, text, text, text, date) from public, anon;
grant execute on function public.partner_save_activity(uuid, text, date, text, text, integer, text, text, text, text, text, date) to authenticated;


create or replace function public.partner_delete_activity(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.partner_activities a
  using public.partner_members m
  where a.id = p_id and m.user_id = (select auth.uid()) and a.partner_id = m.partner_id;
end;
$$;

revoke all on function public.partner_delete_activity(uuid) from public, anon;
grant execute on function public.partner_delete_activity(uuid) to authenticated;


-- ── 3. План: ставит оператор ───────────────────────────────────────

create or replace function public.admin_set_partner_targets(
  p_partner_id uuid,
  p_offers integer,
  p_meetings integer,
  p_companies integer,
  p_vehicles integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select app.is_admin()) then
    raise exception 'План партнёру ставит только оператор.' using errcode = '42501';
  end if;
  update public.partners
  set target_offers = p_offers, target_meetings = p_meetings,
      target_companies = p_companies, target_vehicles = p_vehicles, updated_at = now()
  where id = p_partner_id;
  if not found then
    raise exception 'Партнёр не найден.' using errcode = 'P0002';
  end if;
  perform app.audit('partner.targets', p_partner_id::text,
    jsonb_build_object('offers', p_offers, 'meetings', p_meetings, 'companies', p_companies, 'vehicles', p_vehicles));
end;
$$;

revoke all on function public.admin_set_partner_targets(uuid, integer, integer, integer, integer) from public, anon;
grant execute on function public.admin_set_partner_targets(uuid, integer, integer, integer, integer) to authenticated;


-- ── 4. Выполнение по месяцам ───────────────────────────────────────

/*
 * Последние p_months месяцев (по Хельсинки), новые сверху: план и факт.
 * Партнёру — свой, оператору — любой.
 */
create or replace function public.partner_month_kpis(p_partner_id uuid default null, p_months integer default 6)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_partner uuid := app.partner_scope(p_partner_id);
  v_row public.partners;
  v_now date := (now() at time zone 'Europe/Helsinki')::date;
begin
  select * into v_row from public.partners where id = v_partner;

  return jsonb_build_object(
    'targets', jsonb_build_object(
      'offers', v_row.target_offers, 'meetings', v_row.target_meetings,
      'companies', v_row.target_companies, 'vehicles', v_row.target_vehicles
    ),
    'months', coalesce((
      select jsonb_agg(jsonb_build_object(
        'month', to_char(mo, 'YYYY-MM'),
        'offers', (select count(*) from public.partner_activities a
                   where a.partner_id = v_partner and a.kind = 'OFFER'
                     and date_trunc('month', a.happened_on)::date = mo::date),
        'meetings', (select count(*) from public.partner_activities a
                     where a.partner_id = v_partner and a.kind in ('MEETING', 'DEMO')
                       and date_trunc('month', a.happened_on)::date = mo::date),
        'companies', (select count(*) from public.companies c
                      where c.partner_id = v_partner and not c.is_test
                        and date_trunc('month', c.partner_attributed_at at time zone 'Europe/Helsinki')::date = mo::date),
        'vehicles', (select count(*) from public.vehicles v
                     join public.companies c on c.id = v.company_id
                     where c.partner_id = v_partner and not c.is_test
                       and date_trunc('month', v.created_at at time zone 'Europe/Helsinki')::date = mo::date)
      ) order by mo desc)
      from generate_series(
        date_trunc('month', v_now) - make_interval(months => greatest(least(p_months, 24), 1) - 1),
        date_trunc('month', v_now),
        interval '1 month'
      ) mo
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.partner_month_kpis(uuid, integer) from public, anon;
grant execute on function public.partner_month_kpis(uuid, integer) to authenticated;


/* Записи журнала старше 24 месяцев удаляются. */
select cron.schedule(
  'rahtis-partner-activities-retention',
  '55 3 * * *',
  $$ delete from public.partner_activities where happened_on < (now() - interval '24 months')::date; $$
);
