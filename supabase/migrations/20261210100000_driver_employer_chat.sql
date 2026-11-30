-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · переписка перевозчика со своим водителем
--
-- Чат рейса общий: его читает заказчик, и живёт он только пока есть
-- рейс. Сказать водителю «завтра выходной», «зайди в офис», «после
-- выгрузки заправься» было негде (вопрос пользователя 30.11.2026: «нужна
-- связь работодателя со своим водителем»).
--
-- Теперь у каждого водителя есть закрытый канал с его компанией:
--   · участники: пользователи кабинета перевозчика этой компании и сам
--     водитель (приложение). Заказчик и оператор Aivomaa его не видят;
--   · работает без рейса и параллельно с рейсами;
--   · диспетчер может написать сразу всем действующим водителям —
--     сообщение ложится в канал каждого отдельно, ответы не смешиваются;
--   · быстрые ответы — кодом, свободный текст переводит сайт, как в чате
--     рейса (переводы пишет служебный ключ);
--   · уведомления: водителю во входящие и push, кабинету — в колокольчик;
--     не чаще раза в пять минут на получателя по одному водителю;
--   · архивный водитель: кабинет историю видит, писать нельзя;
--   · хранится 24 месяца, как переписка рейса.
--
-- Таблица закрыта: читают и пишут только функции ниже.
-- ═══════════════════════════════════════════════════════════════════

create table public.driver_messages (
  id bigint generated always as identity primary key,
  driver_id uuid not null references public.drivers (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  author_role text not null,
  author_user_id uuid references auth.users (id) on delete set null,
  /* Имя без фамилии: у диспетчера — из профиля, у водителя — из карточки. */
  author_name text,
  body text not null,
  quick_code text,
  source_lang text,
  translations jsonb not null default '{}'::jsonb,
  /* Сообщение из рассылки «всем водителям». */
  broadcast boolean not null default false,
  /* Когда прочитал получатель: водитель — сообщение компании, кабинет — водителя. */
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint driver_messages_role check (author_role in ('CARRIER', 'DRIVER')),
  constraint driver_messages_body check (length(btrim(body)) between 1 and 1000),
  constraint driver_messages_quick check (quick_code is null or quick_code ~ '^[A-Z0-9_]{2,30}$')
);

create index driver_messages_driver_idx on public.driver_messages (driver_id, id);
create index driver_messages_unread_idx on public.driver_messages (company_id, author_role) where read_at is null;
create index driver_messages_created_idx on public.driver_messages (created_at);

alter table public.driver_messages enable row level security;
revoke all on public.driver_messages from anon, authenticated;

comment on table public.driver_messages is
  'Переписка перевозчика со своим водителем, вне рейсов. Только через driver_chat и post_driver_message.';


/*
 * Кем вызывающий приходится водителю: DRIVER — это он сам, CARRIER —
 * пользователь кабинета перевозчика той же компании. Иначе NULL.
 */
create or replace function app.driver_chat_role(p_driver public.drivers)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_driver.id is null then null
    when p_driver.id = (select app.current_driver_id()) then 'DRIVER'
    when p_driver.company_id = (select app.current_company_id())
         and (select app.current_party_role()) = 'CARRIER' then 'CARRIER'
  end
$$;

revoke all on function app.driver_chat_role(public.drivers) from public, anon, authenticated;


/*
 * Переписка с водителем. Водитель зовёт без аргумента — свою; кабинет —
 * с id водителя своей компании.
 */
create or replace function public.driver_chat(p_driver_id uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_role text;
begin
  select * into v_driver from public.drivers
  where id = coalesce(p_driver_id, (select app.current_driver_id()));
  v_role := app.driver_chat_role(v_driver);
  if v_role is null then
    raise exception 'Переписка видна только водителю и его компании.' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'driver_id', v_driver.id,
    'driver_name', v_driver.full_name,
    'company_name', (select c.name from public.companies c where c.id = v_driver.company_id),
    'role', v_role,
    'open', v_driver.status = 'ACTIVE',
    'messages', coalesce((
      select jsonb_agg(x.m order by x.id)
      from (
        select m.id, jsonb_build_object(
          'id', m.id,
          'author_role', m.author_role,
          'author_name', m.author_name,
          'body', m.body,
          'quick_code', m.quick_code,
          'source_lang', m.source_lang,
          'translations', m.translations,
          'broadcast', m.broadcast,
          'read_at', m.read_at,
          'created_at', m.created_at,
          'mine', m.author_role = v_role
        ) as m
        from public.driver_messages m
        where m.driver_id = v_driver.id
        order by m.id desc
        limit 200
      ) x
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.driver_chat(uuid) from public, anon;
grant execute on function public.driver_chat(uuid) to authenticated;


/* Языки, на которые сайту стоит перевести сообщение: кабинет, компания, водитель. */
create or replace function app.driver_chat_langs(p_driver public.drivers)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(to_jsonb(array_agg(distinct l)), '[]'::jsonb)
  from unnest(array[
    'fi', 'en',
    (select c.language from public.companies c where c.id = p_driver.company_id),
    p_driver.app_language
  ]) l
  where l is not null and l ~ '^[a-z]{2}$'
$$;

revoke all on function app.driver_chat_langs(public.drivers) from public, anon, authenticated;


/* Сообщение водителю или от водителя. Возвращает id и языки перевода. */
create or replace function public.post_driver_message(p_driver_id uuid, p_body text, p_quick text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_role text;
  v_name text;
  v_id bigint;
begin
  select * into v_driver from public.drivers
  where id = coalesce(p_driver_id, (select app.current_driver_id()));
  v_role := app.driver_chat_role(v_driver);
  if v_role is null then
    raise exception 'Писать могут только водитель и его компания.' using errcode = '42501';
  end if;
  if v_driver.status <> 'ACTIVE' then
    raise exception 'Водитель в архиве.' using errcode = '55000';
  end if;
  if (select count(*) from public.driver_messages
      where driver_id = v_driver.id and author_role = v_role and created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Слишком много сообщений за час.' using errcode = '55001';
  end if;

  v_name := case
    when v_role = 'DRIVER' then split_part(btrim(v_driver.full_name), ' ', 1)
    else nullif(split_part(btrim(coalesce(
      (select p.full_name from public.profiles p where p.id = (select auth.uid())), '')), ' ', 1), '')
  end;

  insert into public.driver_messages (driver_id, company_id, author_role, author_user_id, author_name, body, quick_code)
  values (
    v_driver.id, v_driver.company_id, v_role, (select auth.uid()), v_name,
    btrim(p_body), nullif(btrim(coalesce(p_quick, '')), '')
  )
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'langs', app.driver_chat_langs(v_driver));
end;
$$;

revoke all on function public.post_driver_message(uuid, text, text) from public, anon;
grant execute on function public.post_driver_message(uuid, text, text) to authenticated;


/*
 * Рассылка всем действующим водителям компании: по сообщению в канал
 * каждого. Не чаще 10 рассылок в час. Возвращает id сообщений и языки.
 */
create or replace function public.post_driver_broadcast(p_body text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company uuid := (select app.current_company_id());
  v_name text;
  v_ids jsonb;
  v_langs jsonb;
begin
  if v_company is null or (select app.current_party_role()) <> 'CARRIER' then
    raise exception 'Рассылка — только из кабинета перевозчика.' using errcode = '42501';
  end if;
  if (select count(distinct created_at) from public.driver_messages
      where company_id = v_company and broadcast and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Слишком много рассылок за час.' using errcode = '55001';
  end if;

  v_name := nullif(split_part(btrim(coalesce(
    (select p.full_name from public.profiles p where p.id = (select auth.uid())), '')), ' ', 1), '');

  with ins as (
    insert into public.driver_messages (driver_id, company_id, author_role, author_user_id, author_name, body, broadcast)
    select d.id, d.company_id, 'CARRIER', (select auth.uid()), v_name, btrim(p_body), true
    from public.drivers d
    where d.company_id = v_company and d.status = 'ACTIVE'
    returning id
  )
  select coalesce(jsonb_agg(id), '[]'::jsonb) into v_ids from ins;

  select coalesce(to_jsonb(array_agg(distinct l)), '[]'::jsonb) into v_langs
  from (
    select unnest(array['fi', 'en', (select c.language from public.companies c where c.id = v_company)]) l
    union
    select d.app_language from public.drivers d where d.company_id = v_company and d.status = 'ACTIVE'
  ) s
  where l is not null and l ~ '^[a-z]{2}$';

  return jsonb_build_object('ids', v_ids, 'langs', v_langs);
end;
$$;

revoke all on function public.post_driver_broadcast(text) from public, anon;
grant execute on function public.post_driver_broadcast(text) to authenticated;


/*
 * Прочитано: водитель — сообщения компании (и уведомления о них во
 * входящих), кабинет — сообщения этого водителя.
 */
create or replace function public.mark_driver_chat_read(p_driver_id uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_role text;
begin
  select * into v_driver from public.drivers
  where id = coalesce(p_driver_id, (select app.current_driver_id()));
  v_role := app.driver_chat_role(v_driver);
  if v_role is null then
    raise exception 'Переписка видна только водителю и его компании.' using errcode = '42501';
  end if;

  update public.driver_messages
  set read_at = now()
  where driver_id = v_driver.id and read_at is null and author_role <> v_role;

  if v_role = 'DRIVER' then
    update public.driver_notifications
    set read_at = now()
    where driver_id = v_driver.id and code = 'employer.message' and read_at is null;
  end if;
end;
$$;

revoke all on function public.mark_driver_chat_read(uuid) from public, anon;
grant execute on function public.mark_driver_chat_read(uuid) to authenticated;


/*
 * Список переписок для кабинета: все водители компании, последнее
 * сообщение и сколько непрочитанных от водителя. Сначала с новыми.
 */
create or replace function public.driver_chat_threads()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(t.row order by t.unread desc, t.last_at desc nulls last, t.name), '[]'::jsonb)
  from (
    select
      d.full_name as name,
      (select count(*) from public.driver_messages m
        where m.driver_id = d.id and m.author_role = 'DRIVER' and m.read_at is null) as unread,
      l.created_at as last_at,
      jsonb_build_object(
        'driver_id', d.id,
        'name', d.full_name,
        'active', d.status = 'ACTIVE',
        'has_app', d.auth_user_id is not null,
        'unread', (select count(*) from public.driver_messages m
          where m.driver_id = d.id and m.author_role = 'DRIVER' and m.read_at is null),
        'last_body', l.body,
        'last_quick', l.quick_code,
        'last_role', l.author_role,
        'last_at', l.created_at
      ) as row
    from public.drivers d
    left join lateral (
      select m.body, m.quick_code, m.author_role, m.created_at
      from public.driver_messages m
      where m.driver_id = d.id
      order by m.id desc
      limit 1
    ) l on true
    where d.company_id = (select app.current_company_id())
      and (select app.current_party_role()) = 'CARRIER'
      and (d.status = 'ACTIVE' or l.created_at is not null)
  ) t
$$;

revoke all on function public.driver_chat_threads() from public, anon;
grant execute on function public.driver_chat_threads() to authenticated;


/* Непрочитанные от водителей — счётчик в меню кабинета. */
create or replace function public.driver_chat_unread()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.driver_messages m
  where m.company_id = (select app.current_company_id())
    and (select app.current_party_role()) = 'CARRIER'
    and m.author_role = 'DRIVER'
    and m.read_at is null
$$;

revoke all on function public.driver_chat_unread() from public, anon;
grant execute on function public.driver_chat_unread() to authenticated;


/* Перевод дописывается одной операцией, как в переписке рейса. Только служебному ключу. */
create or replace function public.merge_driver_message_translation(
  p_id bigint,
  p_lang text,
  p_text text,
  p_source text
)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.driver_messages
  set translations = case
        when p_text is null or p_lang = coalesce(p_source, source_lang) then translations
        else translations || jsonb_build_object(p_lang, left(p_text, 2000))
      end,
      source_lang = coalesce(source_lang, p_source)
  where id = p_id
    and p_lang ~ '^[a-z]{2}$';
$$;

revoke all on function public.merge_driver_message_translation(bigint, text, text, text) from public, anon, authenticated;
grant execute on function public.merge_driver_message_translation(bigint, text, text, text) to service_role;


/* Уведомления — не чаще раза в пять минут на получателя по одному водителю. */
create or replace function app.on_driver_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
begin
  select * into v_driver from public.drivers where id = new.driver_id;

  if new.author_role = 'DRIVER' and not exists (
    select 1 from public.notifications n
    where n.company_id = new.company_id and n.code = 'driver.message'
      and n.params ->> 'driver_id' = new.driver_id::text and n.created_at > now() - interval '5 minutes'
  ) then
    perform app.notify_event(
      new.company_id, 'DRIVER', 'driver.message',
      jsonb_build_object('name', v_driver.full_name, 'driver_id', new.driver_id),
      '/carrier/messages?driver=' || new.driver_id
    );
  end if;

  if new.author_role = 'CARRIER' and v_driver.auth_user_id is not null and not exists (
    select 1 from public.driver_notifications n
    where n.driver_id = new.driver_id and n.code = 'employer.message'
      and n.created_at > now() - interval '5 minutes'
  ) then
    perform app.notify_driver(new.driver_id, 'employer.message', '{}'::jsonb, null);
  end if;

  return new;
end;
$$;

revoke all on function app.on_driver_message() from public, anon, authenticated;

create trigger driver_messages_notify
  after insert on public.driver_messages
  for each row execute function app.on_driver_message();


/* Срок хранения — 24 месяца. */
select cron.schedule(
  'rahtis-driver-messages-retention',
  '45 3 * * *',
  $$ delete from public.driver_messages where created_at < now() - interval '24 months'; $$
);
