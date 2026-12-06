-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · ИИ-ассистент водителя (06.12.2026, этап 6)
--
-- Samsara (09.2026) и Motive выпустили ассистента прямо в приложении
-- водителя: «какая следующая точка», «как сдать CMR», «сколько до
-- отдыха». У нас ассистент уже есть в кабинете (n8n + OpenAI, наставление
-- и инструменты присылает платформа), и аудитория DRIVER заложена с
-- самого начала, но водительского треда не было.
--
-- Решения:
--   · у водителя один свой тред: conversations.driver_id. Перевозчик
--     его не видит — политики «своя компания» теперь пропускают только
--     треды без водителя (это вопросы водителя, а не переписка компании);
--   · 30 вопросов в день на водителя (решение владельца 06.12.2026):
--     каждый вопрос — платный прогон модели. День — по Хельсинки;
--   · инструменты кабинета (заказ по номеру, деньги, претензии) водителю
--     не даются: они видят всю компанию. app.agent_context теперь
--     отказывает водительским тредам, а водителю — свой инструмент
--     my_day: только его рейсы, смена и удостоверения, без денег.
-- ═══════════════════════════════════════════════════════════════════

alter table public.conversations
  add column driver_id uuid references public.drivers (id) on delete cascade;

alter table public.conversations
  add constraint conversations_driver_audience check (driver_id is null or audience = 'DRIVER');

create unique index conversations_driver_one on public.conversations (driver_id) where driver_id is not null;


-- ── Перевозчик не видит вопросов своих водителей ──────────────────

drop policy conversations_select_own on public.conversations;
create policy conversations_select_own
  on public.conversations for select to authenticated
  using (company_id = (select app.current_company_id()) and driver_id is null);

drop policy conversations_insert_own on public.conversations;
create policy conversations_insert_own
  on public.conversations for insert to authenticated
  with check (company_id = (select app.current_company_id()) and driver_id is null);

drop policy messages_select_own on public.messages;
create policy messages_select_own
  on public.messages for select to authenticated
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and c.company_id = (select app.current_company_id())
        and c.driver_id is null
    )
  );

drop policy messages_insert_own on public.messages;
create policy messages_insert_own
  on public.messages for insert to authenticated
  with check (
    sender = 'USER'
    and sender_user_id = (select auth.uid())
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and c.company_id = (select app.current_company_id())
        and c.driver_id is null
    )
  );


-- ── Инструменты кабинета водительскому треду не отвечают ──────────

create or replace function app.agent_context(p_conversation_id uuid, p_token uuid)
returns public.conversations
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_conversation public.conversations;
begin
  select * into v_conversation
  from public.conversations
  where id = p_conversation_id;

  if v_conversation.id is null then
    raise exception 'Тред не найден.' using errcode = 'P0002';
  end if;

  if v_conversation.dispatch_token is null
     or p_token is null
     or v_conversation.dispatch_token <> p_token then
    raise exception 'Пропуск треда недействителен.' using errcode = '42501';
  end if;

  /*
   * Водительский тред (06.12.2026): инструменты кабинета видят всю
   * компанию и её деньги. Водителю — только agent_driver_day.
   */
  if v_conversation.driver_id is not null then
    raise exception 'Инструмент не для водителя.' using errcode = '42501';
  end if;

  return v_conversation;
end;
$$;

revoke all on function app.agent_context(uuid, uuid) from public, anon, authenticated;


-- ── Сколько вопросов осталось сегодня ─────────────────────────────

create or replace function app.driver_assistant_used(p_driver uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.messages m
  join public.conversations c on c.id = m.conversation_id
  where c.driver_id = p_driver
    and m.sender = 'USER'
    and m.created_at >= (date_trunc('day', now() at time zone 'Europe/Helsinki') at time zone 'Europe/Helsinki');
$$;

revoke all on function app.driver_assistant_used(uuid) from public, anon, authenticated;


-- ── Водитель: тред и вопрос ───────────────────────────────────────

/* Тред водителя: последние 40 реплик, сколько вопросов осталось, ждёт ли ответа. */
create or replace function public.driver_assistant_state()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_driver uuid := (select app.current_driver_id());
  v_conversation public.conversations;
begin
  if v_driver is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  select * into v_conversation from public.conversations where driver_id = v_driver;

  return jsonb_build_object(
    'conversation_id', v_conversation.id,
    'pending', v_conversation.pending_since is not null and v_conversation.pending_since > now() - interval '2 minutes',
    'left', greatest(0, 30 - app.driver_assistant_used(v_driver)),
    'messages', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'sender', x.sender, 'body', x.body, 'created_at', x.created_at) order by x.created_at)
      from (
        select m.id, m.sender, m.body, m.created_at
        from public.messages m
        where m.conversation_id = v_conversation.id
        order by m.created_at desc
        limit 40
      ) x
    ), '[]'::jsonb)
  );
end;
$$;

/*
 * Вопрос водителя: тред заводится при первом вопросе. Больше 30 в день —
 * {"error": "limit"}, без записи: сервер в n8n такой вопрос не отправит.
 */
create or replace function public.driver_assistant_ask(p_text text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_text text := left(btrim(coalesce(p_text, '')), 1000);
  v_conversation uuid;
  v_used integer;
  v_message public.messages;
begin
  select * into v_driver from public.drivers where id = (select app.current_driver_id());
  if v_driver.id is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;
  if char_length(v_text) < 1 then
    raise exception 'Пустой вопрос.' using errcode = '22023';
  end if;

  /* Два вопроса разом не обгонят лимит: счёт под блокировкой строки водителя. */
  perform 1 from public.drivers where id = v_driver.id for update;
  v_used := app.driver_assistant_used(v_driver.id);
  if v_used >= 30 then
    return jsonb_build_object('error', 'limit', 'left', 0);
  end if;

  select id into v_conversation from public.conversations where driver_id = v_driver.id;
  if v_conversation is null then
    insert into public.conversations (company_id, audience, driver_id, created_by)
    values (v_driver.company_id, 'DRIVER', v_driver.id, (select auth.uid()))
    returning id into v_conversation;
  end if;

  insert into public.messages (conversation_id, sender, sender_user_id, body)
  values (v_conversation, 'USER', (select auth.uid()), v_text)
  returning * into v_message;

  update public.conversations set last_message_at = now() where id = v_conversation;

  return jsonb_build_object(
    'conversation_id', v_conversation,
    'message_id', v_message.id,
    'created_at', v_message.created_at,
    'left', 30 - v_used - 1
  );
end;
$$;

revoke all on function public.driver_assistant_state(), public.driver_assistant_ask(text) from public, anon;
grant execute on function public.driver_assistant_state(), public.driver_assistant_ask(text) to authenticated;


-- ── Инструмент ассистента: мой день ───────────────────────────────

/*
 * Только для водительского треда с действующим пропуском. Рейсы —
 * назначенные этому водителю и не закрытые; точки с адресом, временем,
 * контактом и отметками. Ставок и сумм нет: деньги — дело компании.
 */
create or replace function public.agent_driver_day(p_conversation_id uuid, p_token uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_conversation public.conversations;
  v_driver public.drivers;
  v_shift public.driver_shifts;
  v_plate text;
begin
  select * into v_conversation from public.conversations where id = p_conversation_id;
  if v_conversation.id is null or v_conversation.driver_id is null then
    raise exception 'Тред не найден.' using errcode = 'P0002';
  end if;
  if v_conversation.dispatch_token is null or p_token is null or v_conversation.dispatch_token <> p_token then
    raise exception 'Пропуск треда недействителен.' using errcode = '42501';
  end if;

  select * into v_driver from public.drivers where id = v_conversation.driver_id;

  select v.plate into v_plate
  from public.vehicle_drivers vd
  join public.vehicles v on v.id = vd.vehicle_id
  where vd.driver_id = v_driver.id and upper_inf(vd.during)
  limit 1;

  select * into v_shift
  from public.driver_shifts
  where driver_id = v_driver.id and ended_at is null
  order by started_at desc
  limit 1;

  return jsonb_build_object(
    'now', to_char(now() at time zone 'Europe/Helsinki', 'YYYY-MM-DD HH24:MI') || ' Europe/Helsinki',
    'driver', v_driver.full_name,
    'vehicle_plate', v_plate,
    'shift', case when v_shift.id is null then null else jsonb_build_object(
      'started_at', v_shift.started_at,
      'minutes_since_start', floor(extract(epoch from now() - v_shift.started_at) / 60),
      'break_minutes_taken', coalesce((
        select floor(sum(extract(epoch from coalesce(b.ended_at, now()) - b.started_at)) / 60)
        from public.driver_breaks b where b.shift_id = v_shift.id
      ), 0),
      'on_break_since', (select b.started_at from public.driver_breaks b where b.shift_id = v_shift.id and b.ended_at is null limit 1),
      'last_break_ended_at', (select max(b.ended_at) from public.driver_breaks b where b.shift_id = v_shift.id)
    ) end,
    'trips', coalesce((
      select jsonb_agg(jsonb_build_object(
        'ref', o.ref,
        'status', o.status,
        'trailer_plate', o.trailer_plate,
        'deadline_at', o.deadline_at,
        'comment', o.comment,
        'stops', (
          select jsonb_agg(jsonb_build_object(
            'n', s.sequence + 1,
            'role', s.role,
            'place', coalesce(s.place_name, s.company_name),
            'address', s.address,
            'city', s.city,
            'country', s.country,
            'date', s.scheduled_date,
            'time', s.scheduled_time,
            'eta_at', s.eta_at,
            'contact', nullif(concat_ws(' ', s.contact_name, s.contact_phone), ''),
            'reference', s.external_ref,
            'weight_kg', s.cargo_weight_kg,
            'note', s.note,
            'arrived_at', s.arrived_at,
            'completed_at', s.completed_at
          ) order by s.sequence)
          from public.order_stops s where s.order_id = o.id
        ),
        'cmr_photographed', exists (select 1 from public.order_documents d where d.order_id = o.id and d.kind = 'CMR')
      ) order by (o.status = 'IN_PROGRESS') desc, o.deadline_at nulls last)
      from public.orders o
      where o.assigned_driver_id = v_driver.id
        and o.closed_at is null
        and o.status in ('REQUESTED', 'AWAIT_DRIVER', 'IN_PROGRESS')
    ), '[]'::jsonb),
    'certificates', coalesce((
      select jsonb_agg(jsonb_build_object('type', c.type, 'expires_at', c.expires_at) order by c.expires_at)
      from public.driver_certificates c where c.driver_id = v_driver.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.agent_driver_day(uuid, uuid) from public, anon, authenticated;
grant execute on function public.agent_driver_day(uuid, uuid) to service_role;
