-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · push в приложении водителя из App Store и Google Play
--
-- Приложение из магазинов — оболочка (Capacitor) вокруг тех же страниц
-- /driver. Веб-push внутри оболочки не работает: на iPhone его нет вовсе,
-- на Android он надёжен только у установленного PWA. Поэтому у оболочки
-- свой канал — Firebase Cloud Messaging (FCM): на Android напрямую, на
-- iPhone через APNs, ключ которого лежит в проекте Firebase. Устройство
-- выдаёт токен FCM, сайт хранит его здесь и шлёт по нему тем же
-- маршрутом /api/push/driver, что и веб-push.
--
-- Отдельная таблица, а не строка в driver_push_subscriptions: у той
-- адрес https://, ключи шифрования и уникальность по адресу, у токена
-- FCM ничего этого нет. Пишут только функции под входом водителя, читает
-- сайт служебным ключом. Токен чужого водителя не переписывается: при
-- выходе токен снимается, а без выхода приложение берёт новый.
-- ═══════════════════════════════════════════════════════════════════

create table public.driver_native_push_tokens (
  id uuid primary key default gen_random_uuid(),

  driver_id uuid not null references public.drivers (id) on delete cascade,

  /* Токен FCM устройства. Один телефон — один токен; при переустановке он новый. */
  token text not null unique,

  platform text not null,

  /* Язык приложения в момент подписки — на нём текст, пока в профиле язык не выбран. */
  locale text not null default 'fi',

  created_at timestamptz not null default now(),
  last_sent_at timestamptz,

  constraint driver_native_push_tokens_token check (length(token) between 20 and 4096 and token !~ '\s'),
  constraint driver_native_push_tokens_platform check (platform in ('ios', 'android')),
  constraint driver_native_push_tokens_locale
    check (locale in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr'))
);

comment on table public.driver_native_push_tokens is
  'Токены FCM приложения водителя из магазинов. Пишут только driver_native_push_subscribe/unsubscribe; читает сайт служебным ключом.';

create index driver_native_push_tokens_driver_idx on public.driver_native_push_tokens (driver_id);

alter table public.driver_native_push_tokens enable row level security;
revoke all on public.driver_native_push_tokens from anon, authenticated;

create or replace function public.driver_native_push_subscribe(
  p_token text,
  p_platform text,
  p_locale text default 'fi'
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_driver uuid := (select app.current_driver_id());
begin
  if v_driver is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  insert into public.driver_native_push_tokens (driver_id, token, platform, locale)
  values (
    v_driver, btrim(p_token), p_platform,
    case
      when p_locale in ('fi', 'en', 'et', 'ru', 'sv', 'lv', 'lt', 'pl', 'nb', 'da', 'ro', 'de', 'nl', 'fr') then p_locale
      else 'fi'
    end
  )
  on conflict (token) do update
    set platform = excluded.platform,
        locale = excluded.locale
    /*
     * Чужой токен не перехватывается: зная токен другого водителя, нельзя
     * забрать его уведомления себе. Телефон, сменивший хозяина без выхода,
     * получает отказ, и приложение берёт у Firebase новый токен (PushSetup).
     */
    where public.driver_native_push_tokens.driver_id = excluded.driver_id;

  if not found then
    raise exception 'Токен принадлежит другому водителю.' using errcode = '42501';
  end if;
end;
$$;

create or replace function public.driver_native_push_unsubscribe(p_token text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.driver_native_push_tokens
  where token = btrim(p_token) and driver_id = (select app.current_driver_id());
$$;

revoke all on function
  public.driver_native_push_subscribe(text, text, text),
  public.driver_native_push_unsubscribe(text)
from public, anon;
grant execute on function
  public.driver_native_push_subscribe(text, text, text),
  public.driver_native_push_unsubscribe(text)
to authenticated;


-- ── Отправка: триггер стучится и при одних токенах приложения ─────

/* Последнее определение — 20260922160000_driver_push; добавлена проверка токенов FCM. */
create or replace function app.push_driver_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  if not exists (select 1 from public.driver_push_subscriptions where driver_id = new.driver_id)
     and not exists (select 1 from public.driver_native_push_tokens where driver_id = new.driver_id) then
    return new;
  end if;

  select value into v_url from app.runtime_config where key = 'push_url';
  select value into v_secret from app.runtime_config where key = 'push_secret';

  if v_url is null or v_secret is null then
    return new;
  end if;

  perform net.http_post(
    url := v_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_secret
    ),
    body := jsonb_build_object('id', new.id),
    timeout_milliseconds := 15000
  );

  return new;
end;
$$;

revoke all on function app.push_driver_notification() from public, anon, authenticated;


-- ── Перевозчик: устройства с push считаются по обоим каналам ──────

/* Последнее определение — 20261001120000_carrier_drivers_push. */
create or replace function public.carrier_drivers_push()
returns table (driver_id uuid, devices integer, last_sent_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  /* Подзапросы, а не два left join: иначе строки двух таблиц перемножаются и устройств «больше». */
  select d.id,
         (coalesce(s.devices, 0) + coalesce(n.devices, 0))::integer,
         greatest(s.last_sent_at, n.last_sent_at)
  from public.drivers d
  left join (
    select driver_id, count(*) as devices, max(last_sent_at) as last_sent_at
    from public.driver_push_subscriptions group by driver_id
  ) s on s.driver_id = d.id
  left join (
    select driver_id, count(*) as devices, max(last_sent_at) as last_sent_at
    from public.driver_native_push_tokens group by driver_id
  ) n on n.driver_id = d.id
  where d.company_id = (select app.current_company_id())
    and (select app.current_party_role()) = 'CARRIER'
$$;

revoke all on function public.carrier_drivers_push() from public, anon;
grant execute on function public.carrier_drivers_push() to authenticated;
