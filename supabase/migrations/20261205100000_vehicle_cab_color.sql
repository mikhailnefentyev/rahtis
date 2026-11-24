-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · цвет кабины машины для её фото, 24.11.2026
--
-- Кабины самосвалов, грузовиков и фургонов на снимках перекрашены в белый
-- перламутр, и выбранный цвет кладётся поверх снимка по маске краски
-- (src/components/domain/TruckPhoto.tsx). Цвет хранится в карточке машины;
-- NULL — перламутр, как на снимке. Список совпадает с палитрой
-- src/lib/fleet/cabColors.ts (сверяет тест cabColors.test.mjs). У тягачей
-- цвет не выбирается (снимки графитовые), форма шлёт им NULL.
--
-- Колонке нужны оба права — и на правку, и на вставку: вставка в vehicles
-- разрешена по списку колонок, и без права на вставку новая машина не
-- сохранялась бы с 42501 (как 28.10.2026, 20261028200100_vehicle_insert_grants).
--
-- Цвет — не существенное поле: на проверку машину не возвращает
-- (app.reset_vehicle_access_on_material_change смотрит номер, водителя,
-- оси и эко-класс). Передача машины покупателю при продаже в рассрочку
-- копирует строку через jsonb_populate_record — цвет переезжает сам.
-- ═══════════════════════════════════════════════════════════════════

alter table public.vehicles
  add column cab_color text
    constraint vehicles_cab_color
    check (cab_color in ('SILVER', 'GRAPHITE', 'BLACK', 'RED', 'DARK_BLUE', 'BLUE', 'GREEN', 'YELLOW', 'ORANGE'));

comment on column public.vehicles.cab_color is
  'Цвет кабины на фото машины; NULL — белый перламутр, как на снимке.';

grant insert (cab_color) on public.vehicles to authenticated;
grant update (cab_color) on public.vehicles to authenticated;

-- ── Приложение водителя: цвет своей машины на главном экране ────────
-- Последнее определение — 20261121120000_driver_me_vehicle.sql; добавлено
-- только vehicle_color, остальное без изменений.

create or replace function public.driver_me()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', d.id,
    'full_name', d.full_name,
    'phone', d.phone,
    'languages', d.languages,
    'app_language', d.app_language,
    'company_name', c.name,
    'company_country', c.country::text,
    'company_currency', c.currency::text,
    'vehicle_id', vd.vehicle_id,
    'plate', v.plate,
    'vehicle_make', v.make,
    'vehicle_class', v.vehicle_class::text,
    'vehicle_color', v.cab_color,
    'shift', (
      select jsonb_build_object(
        'id', s.id,
        'started_at', s.started_at,
        'break_started_at', (
          select b.started_at from public.driver_breaks b
          where b.shift_id = s.id and b.ended_at is null
        ),
        'break_minutes', (
          select coalesce(sum(extract(epoch from (b.ended_at - b.started_at)) / 60), 0)::integer
          from public.driver_breaks b
          where b.shift_id = s.id and b.ended_at is not null
        )
      )
      from public.driver_shifts s
      where s.driver_id = d.id and s.ended_at is null
    ),
    'unread', (
      select count(*) from public.driver_notifications n
      where n.driver_id = d.id and n.read_at is null
    )
  )
  from public.drivers d
  join public.companies c on c.id = d.company_id
  left join public.vehicle_drivers vd on vd.driver_id = d.id and upper_inf(vd.during)
  left join public.vehicles v on v.id = vd.vehicle_id
  where d.id = (select app.current_driver_id());
$$;

revoke all on function public.driver_me() from public, anon;
grant execute on function public.driver_me() to authenticated;
