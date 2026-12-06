-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · «Документы для проверки» в приложении водителя (06.12.2026, этап 5)
--
-- На дороге полиция и инспекция просят у водителя: удостоверения (код 95,
-- ADR, карта тахографа), копию лицензии перевозчика, страховку,
-- регистрационные документы машины и CMR рейса. Сейчас всё это лежит
-- в кабинете перевозчика, а водитель их не видит: company_documents и
-- maintenance_documents читает только компания.
--
-- Решения:
--   · одна функция под сессией водителя отдаёт только его компанию и
--     машину, которая сейчас за ним; путь к файлу сервер подписывает
--     служебно уже после неё, на пять минут (как фото рейса);
--   · документы компании — действующие лицензия и страховка; машины —
--     регистрация, справки и последний протокол техосмотра;
--   · CMR рейса функция не отдаёт: его уже показывает driver_trip_photos;
--   · QR перевозки по eFTI — позже: шлюзы принимают данные с 9.7.2027
--     и только с сертифицированной платформы.
-- ═══════════════════════════════════════════════════════════════════

create or replace function public.driver_documents()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_driver public.drivers;
  v_company public.companies;
  v_vehicle public.vehicles;
begin
  select * into v_driver from public.drivers where id = (select app.current_driver_id());
  if v_driver.id is null then
    raise exception 'Вход водителя не найден.' using errcode = '42501';
  end if;

  select * into v_company from public.companies where id = v_driver.company_id;

  select v.* into v_vehicle
  from public.vehicle_drivers vd
  join public.vehicles v on v.id = vd.vehicle_id
  where vd.driver_id = v_driver.id and upper_inf(vd.during)
  order by lower(vd.during) desc
  limit 1;

  return jsonb_build_object(
    'company', jsonb_build_object(
      'name', coalesce(v_company.legal_name, v_company.name),
      'business_id', v_company.business_id,
      'country', v_company.country
    ),
    'company_docs', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', d.id,
        'kind', d.kind,
        'valid_until', d.valid_until,
        'file_name', d.file_name,
        'mime_type', d.mime_type,
        'path', d.storage_path
      ) order by d.kind)
      from public.company_documents d
      where d.company_id = v_driver.company_id
        and d.is_current
        and d.kind in ('CARRIER_LICENSE', 'INSURANCE')
    ), '[]'::jsonb),
    'vehicle', case when v_vehicle.id is null then null else jsonb_build_object(
      'id', v_vehicle.id,
      'plate', v_vehicle.plate,
      'make', v_vehicle.make
    ) end,
    'vehicle_docs', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', x.id,
        'kind', x.kind,
        'title', x.title,
        'file_name', x.file_name,
        'mime_type', x.mime_type,
        'path', x.storage_path,
        'created_at', x.created_at
      ) order by x.kind desc, x.created_at desc)
      from (
        select d.*
        from public.maintenance_documents d
        where d.vehicle_id = v_vehicle.id
          and d.company_id = v_driver.company_id
          and d.kind in ('REGISTRATION', 'CERTIFICATE')
        union all
        (
          select d.*
          from public.maintenance_documents d
          where d.vehicle_id = v_vehicle.id
            and d.company_id = v_driver.company_id
            and d.kind = 'PROTOCOL'
          order by d.created_at desc
          limit 1
        )
      ) x
    ), '[]'::jsonb)
  );
end;
$$;

comment on function public.driver_documents() is
  'Документы для проверки на дороге: компания водителя (лицензия, страховка) и его текущая машина (регистрация, справки, последний протокол). Пути подписывает сервер.';

revoke all on function public.driver_documents() from public, anon;
grant execute on function public.driver_documents() to authenticated;
