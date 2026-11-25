/**
 * Одна компания — заказчик и перевозчик (25.11.2026).
 *
 * У компании основная роль (companies.kind) и, по решению оператора,
 * вторая: also_carrier у заказчика, also_shipper у перевозчика.
 * Пользователь выбирает роль в шапке (profiles.active_role). Решает
 * база: app.current_party_role() отдаёт выбранную роль, только если
 * компания её имеет. Здесь то же правило для интерфейса — кабинет
 * показывает ту роль, с которой база и будет работать.
 *
 * Без импортов из приложения: модуль читают сервер, клиент и тесты.
 */

type Role = 'CARRIER' | 'SHIPPER' | 'ADMIN';
export type WorkRole = Exclude<Role, 'ADMIN'>;

/** Достаточно этих полей; до миграции флагов в строке нет — значит, роль одна. */
export type RoleCompany = {
  kind: Role;
  also_carrier?: boolean | null;
  also_shipper?: boolean | null;
  client_of?: string | null;
};

/** Роли компании: основная первой. */
export function companyRoles(company: RoleCompany | null | undefined): WorkRole[] {
  if (!company || company.kind === 'ADMIN') return [];
  const roles: WorkRole[] = [company.kind];
  if (company.client_of) return roles;
  if (company.kind === 'SHIPPER' && company.also_carrier) roles.push('CARRIER');
  if (company.kind === 'CARRIER' && company.also_shipper) roles.push('SHIPPER');
  return roles;
}

export function companyHasRole(company: RoleCompany | null | undefined, role: Role): boolean {
  return companyRoles(company).includes(role as WorkRole);
}

/** Две роли — в шапке переключатель. */
export function isDualRole(company: RoleCompany | null | undefined): boolean {
  return companyRoles(company).length > 1;
}

/**
 * Роль, с которой работает пользователь: выбранная, если компания её
 * имеет, иначе основная (зеркало app.current_party_role).
 */
export function resolveActiveRole<R extends Role>(
  primary: R,
  active: Role | null | undefined,
  company: RoleCompany | null | undefined,
): R | WorkRole {
  if (primary === 'ADMIN' || !active || active === primary || active === 'ADMIN') return primary;
  return companyHasRole(company, active) ? active : primary;
}

/**
 * Свои коды базы для правил двух ролей (миграция 20261207100000_dual_role):
 * свой заказ, перепродажа, подсмотр цен, роль не включена.
 */
export const DUAL_ROLE_CODES = {
  ownOrder: '55021',
  resale: '55022',
  quotePeek: '55023',
  roleNotEnabled: '55024',
} as const;

export type DualRoleGuard = keyof typeof DUAL_ROLE_CODES;

/** Какое правило двух ролей сработало, по коду ошибки базы; null — не наше. */
export function dualRoleGuardOf(code: string | null | undefined): DualRoleGuard | null {
  for (const [key, value] of Object.entries(DUAL_ROLE_CODES)) {
    if (value === code) return key as DualRoleGuard;
  }
  return null;
}

/** Текст отказа по правилу двух ролей; null — код не наш. */
export function explainDualRole(
  t: { dualRole: Record<DualRoleGuard, string> },
  code: string | null | undefined,
): string | null {
  const guard = dualRoleGuardOf(code);
  return guard ? t.dualRole[guard] : null;
}
