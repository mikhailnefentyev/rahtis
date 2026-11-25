import { switchRoleAction } from '@/lib/companies/roleActions';
import type { WorkRole } from '@/lib/companies/roles';
import type { Locale } from '@/lib/i18n';

/**
 * Переключатель роли в шапке у компании с двумя ролями (25.11.2026):
 * «Kuljetusliike / Tilaaja». Обычная форма с серверным действием —
 * работает и до загрузки клиентского кода. Выбор проверяет база
 * (set_active_role), кнопка лишь просит.
 */
export function RoleSwitch({
  locale,
  roles,
  current,
  labels,
  title,
}: {
  locale: Locale;
  roles: WorkRole[];
  current: string;
  labels: Record<WorkRole, string>;
  title: string;
}) {
  if (roles.length < 2) return null;
  /* Порядок постоянный — перевозчик слева: кнопки не прыгают при переключении. */
  const ordered: WorkRole[] = (['CARRIER', 'SHIPPER'] as const).filter((r) => roles.includes(r));
  return (
    <form action={switchRoleAction} className="cab-role" role="group" aria-label={title} title={title}>
      <input type="hidden" name="locale" value={locale} />
      {ordered.map((role) => {
        const on = role === current;
        return (
          <button
            key={role}
            type="submit"
            name="role"
            value={role}
            className="cab-role__btn"
            aria-pressed={on}
            disabled={on}
          >
            {labels[role]}
          </button>
        );
      })}
    </form>
  );
}
