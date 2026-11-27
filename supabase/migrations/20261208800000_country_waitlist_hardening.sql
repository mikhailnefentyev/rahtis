-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · лист ожидания стран: защита от рассылки чужими руками (27.11.2026)
--
-- Форма открыта всем, а письмо-подтверждение уходит на адрес, который
-- никто не проверял. Поэтому:
--
--   · подтверждение без текста из формы — его собирает приложение
--     (src/lib/email/templates/countryWaitlistText.ts): только наш текст
--     и название страны из нашего списка. Компания, имя и комментарий
--     в него больше не попадают;
--   · общий потолок: не больше 50 подтверждений в час на весь сайт
--     (app.throttle_hit, ключ waitlist:confirm:global). Сверх него
--     запись сохраняется, оператор получает письмо как обычно, а
--     подтверждение не уходит — outcome = 'CREATED_QUIET';
--   · повтор с той же почтой и страной больше не переписывает строку:
--     анонимная отправка не должна менять компанию, имя, телефон, роль,
--     машины, комментарий, язык, код партнёра и время согласия, которые
--     оставил первый отправитель. Меняется только updated_at; писем по
--     повтору нет (outcome = 'UPDATED', как раньше).
--
-- consent_at — время согласия галочкой в форме (первой отправки).
-- Двойное подтверждение (ссылка в письме) можно добавить позже.
--
-- Сигнатура и права прежние. Новое значение outcome старый код
-- приложения понимает безопасно: не 'CREATED' — писем нет.
-- ═══════════════════════════════════════════════════════════════════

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
  /* Повтор ничего из формы не переписывает: только отметка времени. */
  on conflict (email, country) do update
    set updated_at = now()
  returning public.country_waitlist.id, (public.country_waitlist.xmax = 0) into v_id, v_inserted;

  entry_id := v_id;
  if not v_inserted then
    outcome := 'UPDATED';
  elsif app.throttle_hit('waitlist:confirm:global', 50, interval '1 hour') then
    outcome := 'CREATED';
  else
    /* Общий потолок подтверждений исчерпан: запись есть, письма человеку нет. */
    outcome := 'CREATED_QUIET';
  end if;
  return next;
end;
$$;

revoke all on function public.join_country_waitlist(text, text, text, text, text, text, integer, text, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.join_country_waitlist(text, text, text, text, text, text, integer, text, text, text, text, text)
  to service_role;
