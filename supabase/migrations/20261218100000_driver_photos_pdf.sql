-- Снимки водителя хранятся PDF (11.12.2026).
--
-- Решение владельца: всё, что водитель снимает для перевозчика и
-- заказчика (груз, пломбы, прицеп, повреждения, неисправности,
-- происшествия, чеки, весовые талоны, свободное место), хранится PDF.
-- Сервер сам заворачивает JPEG в одностраничный PDF (lib/pdf/imagePdf),
-- уже после того, как весовой талон прочитан моделью: модель читает
-- картинку. Фото стоянок на карте остаются картинками — их здесь нет.
--
-- Старые снимки не трогаются: картинки остаются картинками, поэтому
-- везде разрешены оба вида.

-- Хранилища, которые принимали только картинки.
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
where id in ('weigh-tickets', 'incident-docs');

-- Весовой талон: тип файла в строке.
alter table public.weigh_tickets drop constraint weigh_tickets_mime;
alter table public.weigh_tickets add constraint weigh_tickets_mime
  check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf'));

-- Пути фото неисправности и свободного места.
alter table public.vehicle_defects drop constraint vehicle_defects_photo;
alter table public.vehicle_defects add constraint vehicle_defects_photo check (
  photo_path is null
  or photo_path ~ ('^' || company_id::text || '/defects/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$')
);

alter table public.driver_space_reports drop constraint driver_space_reports_photo;
alter table public.driver_space_reports add constraint driver_space_reports_photo check (
  photo_path is null or photo_path ~ ('^' || company_id::text || '/space/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$')
);

-- Функции водителя проверяют расширение пути. Тела не переписываются
-- копией (у каждой своя история правок): берётся действующее
-- определение и в нём меняется только список расширений. CREATE OR
-- REPLACE сохраняет владельца и права.
do $$
declare
  r record;
  def text;
  changed text;
  done text[] := '{}';
  need text[] := array['driver_fuel_add', 'driver_expense_add', 'driver_defect_add', 'driver_incident_photo_add', 'driver_space_report'];
begin
  for r in
    select p.oid, p.proname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = any (need)
  loop
    def := pg_get_functiondef(r.oid);
    changed := replace(def, '\.(jpg|png|webp)$', '\.(jpg|png|webp|pdf)$');
    /* Перегрузка без проверки расширения (старая подпись) — пропускается. */
    if changed <> def then
      execute changed;
      done := done || r.proname::text;
    end if;
  end loop;

  if exists (select 1 from unnest(need) x where x <> all (done)) then
    raise exception 'driver_photos_pdf: проверка расширения найдена не во всех функциях (%), миграцию надо поправить', done;
  end if;
end
$$;
