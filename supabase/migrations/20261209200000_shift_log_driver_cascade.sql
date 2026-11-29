-- ═══════════════════════════════════════════════════════════════════
-- RAHTIS · компания с отработанными сменами снова удаляется
--
-- Журнал смен (driver_shift_log) пишет след каждой правки, и удаления
-- тоже. Когда оператор удаляет компанию, каскад снимает водителя, а за
-- ним его смены. К моменту, когда срабатывает триггер смены, строки
-- водителя уже нет: каскадные удаления идут после удаления родителя.
-- Триггер пытался записать в журнал ссылку на этого водителя, база
-- отвечала 23503, и откатывалось всё удаление компании.
--
-- Нашли 29.11.2026 на демо-компании с тремя сменами: кнопка «Удалить» в
-- админке не сработала бы ни у одной компании, где водитель хоть раз
-- отметил смену.
--
-- Писать такой след некуда и незачем: записи журнала этого водителя
-- уходят тем же каскадом. Поэтому удаление смены вместе с водителем
-- журнал пропускает. Обычное удаление смены, когда водитель на месте,
-- записывается как прежде.
-- ═══════════════════════════════════════════════════════════════════

create or replace function app.log_shift_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE'
     and not exists (select 1 from public.drivers d where d.id = old.driver_id) then
    return old;
  end if;

  insert into public.driver_shift_log (shift_id, driver_id, action, before, after, actor_id)
  values (
    coalesce(new.id, old.id),
    coalesce(new.driver_id, old.driver_id),
    tg_op,
    case when tg_op <> 'INSERT' then to_jsonb(old) - 'updated_at' end,
    case when tg_op <> 'DELETE' then to_jsonb(new) - 'updated_at' end,
    (select auth.uid())
  );

  return coalesce(new, old);
end;
$$;
