-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · Kirjanpito: заявки на интеграцию с бухгалтерской программой
-- (26.11.2026)
--
-- Страница перевозчика /carrier/accounting отдаёт выгрузки за месяц
-- (журнал продаж CSV, Finvoice 3.0, Peppol UBL) — они строятся по
-- запросу из carrier_invoices и в базе ничего не пишут.
--
-- Прямая интеграция с программой (Netvisor, Procountor, Fortnox…)
-- делается отдельно по просьбе клиента: компания пишет, какой программой
-- пользуется и что переносить, оператор берёт заявку в работу; сроки и
-- возможная стоимость согласуются отдельно. Здесь — только сами заявки:
--
--   · создаёт перевозчик своей компании функцией
--     request_accounting_integration (не больше 5 открытых заявок);
--   · статус NEW → IN_PROGRESS → DONE / DECLINED и заметку для клиента
--     ставит оператор функцией admin_set_accounting_integration_status
--     (с записью в audit_log);
--   · читают компания (свои строки) и оператор; прямой записи нет.
--
-- Письмо оператору и уведомление компании отправляет приложение
-- (src/lib/accounting/integrationActions.ts).
-- ═══════════════════════════════════════════════════════════════════

create table public.accounting_integration_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  /* Код программы из списка приложения (lib/accounting/programs.ts) или OTHER. */
  program text not null,
  /* Название, если выбрано «Muu ohjelma». */
  program_other text,
  /* Что переносить: SALES_INVOICES, PAYMENTS, CUSTOMERS, PAYROLL, COSTS. */
  scopes text[] not null,
  contact_name text not null,
  contact_email text not null,
  comment text,
  status text not null default 'NEW',
  /* Ответ оператора — компания видит его на странице. */
  operator_note text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status_changed_at timestamptz,
  status_changed_by uuid references auth.users (id) on delete set null,

  constraint accounting_integration_requests_program check (program ~ '^[A-Z0-9_]{2,40}$'),
  constraint accounting_integration_requests_other check (
    (program = 'OTHER') = (program_other is not null)
    and (program_other is null or char_length(btrim(program_other)) between 2 and 100)
  ),
  constraint accounting_integration_requests_scopes check (
    cardinality(scopes) between 1 and 5
    and scopes <@ array['SALES_INVOICES', 'PAYMENTS', 'CUSTOMERS', 'PAYROLL', 'COSTS']::text[]
  ),
  constraint accounting_integration_requests_contact_name check (char_length(btrim(contact_name)) between 2 and 120),
  constraint accounting_integration_requests_contact_email check (
    contact_email = lower(contact_email) and contact_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(contact_email) <= 254
  ),
  constraint accounting_integration_requests_comment check (comment is null or char_length(comment) <= 2000),
  constraint accounting_integration_requests_status check (status in ('NEW', 'IN_PROGRESS', 'DONE', 'DECLINED')),
  constraint accounting_integration_requests_note check (operator_note is null or char_length(operator_note) <= 2000)
);

comment on table public.accounting_integration_requests is
  'Заявки компании на прямую интеграцию с бухгалтерской программой (26.11.2026). Пишут только request_accounting_integration и admin_set_accounting_integration_status.';
comment on column public.accounting_integration_requests.operator_note is
  'Ответ оператора: компания видит его рядом со статусом.';

create index accounting_integration_requests_company_idx
  on public.accounting_integration_requests (company_id, created_at desc);
create index accounting_integration_requests_open_idx
  on public.accounting_integration_requests (created_at desc)
  where status in ('NEW', 'IN_PROGRESS');

alter table public.accounting_integration_requests enable row level security;
revoke all on public.accounting_integration_requests from anon, authenticated;

grant select (
  id, company_id, program, program_other, scopes, contact_name, contact_email, comment,
  status, operator_note, created_at, updated_at, status_changed_at
) on public.accounting_integration_requests to authenticated;
grant all on public.accounting_integration_requests to service_role;

create policy accounting_integration_requests_own
  on public.accounting_integration_requests for select to authenticated
  using (company_id = (select app.current_company_id()));

create policy accounting_integration_requests_admin
  on public.accounting_integration_requests for select to authenticated
  using ((select app.is_admin()));


/*
 * Заявка от перевозчика своей компании. Компания должна быть в роли
 * перевозчика (выбранной в шапке) и не замороженной; открытых заявок —
 * не больше пяти, чтобы форма не стала каналом спама.
 */
create or replace function public.request_accounting_integration(
  p_program text,
  p_program_other text,
  p_scopes text[],
  p_contact_name text,
  p_contact_email text,
  p_comment text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid := (select app.current_company_id());
  v_program text := upper(btrim(coalesce(p_program, '')));
  v_other text := nullif(btrim(coalesce(p_program_other, '')), '');
  v_scopes text[];
  v_id uuid;
begin
  if v_company is null or (select app.current_party_role()) is distinct from 'CARRIER' then
    raise exception 'Заявку оставляет перевозчик своей компании.' using errcode = '42501';
  end if;

  if exists (select 1 from public.companies c where c.id = v_company and c.frozen_at is not null) then
    raise exception 'Компания заморожена.' using errcode = '42501';
  end if;

  if v_program <> 'OTHER' then
    v_other := null;
  end if;

  select coalesce(array_agg(distinct s order by s), '{}') into v_scopes
  from unnest(coalesce(p_scopes, '{}')) as s;

  if (
    select count(*) from public.accounting_integration_requests r
    where r.company_id = v_company and r.status in ('NEW', 'IN_PROGRESS')
  ) >= 5 then
    raise exception 'Открытых заявок уже пять.' using errcode = '54000';
  end if;

  insert into public.accounting_integration_requests (
    company_id, program, program_other, scopes, contact_name, contact_email, comment, created_by
  )
  values (
    v_company,
    v_program,
    v_other,
    v_scopes,
    btrim(coalesce(p_contact_name, '')),
    lower(btrim(coalesce(p_contact_email, ''))),
    nullif(btrim(coalesce(p_comment, '')), ''),
    (select auth.uid())
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.request_accounting_integration(text, text, text[], text, text, text) from public, anon;
grant execute on function public.request_accounting_integration(text, text, text[], text, text, text) to authenticated;


/*
 * Оператор меняет статус заявки и пишет ответ компании. Возвращает
 * компанию заявки и прежний статус — по ним приложение решает, слать ли
 * уведомление (статус изменился).
 */
create or replace function public.admin_set_accounting_integration_status(
  p_id uuid,
  p_status text,
  p_note text
)
returns table (company_id uuid, previous_status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.accounting_integration_requests%rowtype;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if not (select app.is_admin()) then
    raise exception 'Статус заявки меняет только оператор.' using errcode = '42501';
  end if;

  if p_status is null or p_status not in ('NEW', 'IN_PROGRESS', 'DONE', 'DECLINED') then
    raise exception 'Неизвестный статус.' using errcode = '22023';
  end if;

  select * into v_row from public.accounting_integration_requests r where r.id = p_id for update;
  if v_row.id is null then
    raise exception 'Заявка не найдена.' using errcode = 'P0002';
  end if;

  update public.accounting_integration_requests r
  set status = p_status,
      operator_note = v_note,
      updated_at = now(),
      status_changed_at = case when p_status <> v_row.status then now() else r.status_changed_at end,
      status_changed_by = case when p_status <> v_row.status then (select auth.uid()) else r.status_changed_by end
  where r.id = p_id;

  perform app.audit(
    'accounting_integration.status',
    p_id::text,
    jsonb_build_object('company_id', v_row.company_id, 'from', v_row.status, 'to', p_status)
  );

  company_id := v_row.company_id;
  previous_status := v_row.status;
  return next;
end;
$$;

revoke all on function public.admin_set_accounting_integration_status(uuid, text, text) from public, anon;
grant execute on function public.admin_set_accounting_integration_status(uuid, text, text) to authenticated;
