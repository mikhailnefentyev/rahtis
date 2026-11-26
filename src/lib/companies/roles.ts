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

/**
 * Разные случаи одного кода различает HINT ошибки базы (ревью 25.11.2026),
 * а не русский текст сообщения:
 *   · 55022 + own_route — у компании свой живой заказ на этот же маршрут,
 *     а она откликается или становится исполнителем (любым путём);
 *   · 55023 + open_quotes — свой запрос цены не публикуется, пока открыты
 *     предложения цены на чужие запросы той же полосы.
 */
export const DUAL_ROLE_HINTS = {
  resaleOwnRoute: ['55022', 'own_route'],
  quoteOpenOffers: ['55023', 'open_quotes'],
} as const;

export type DualRoleMessage = DualRoleGuard | keyof typeof DUAL_ROLE_HINTS;

/** Какое правило двух ролей сработало, по коду (и подсказке) ошибки базы; null — не наше. */
export function dualRoleGuardOf(code: string | null | undefined, hint?: string | null): DualRoleMessage | null {
  if (hint) {
    for (const [key, [c, h]] of Object.entries(DUAL_ROLE_HINTS)) {
      if (c === code && h === hint) return key as DualRoleMessage;
    }
  }
  for (const [key, value] of Object.entries(DUAL_ROLE_CODES)) {
    if (value === code) return key as DualRoleGuard;
  }
  return null;
}

/** Текст отказа по правилу двух ролей; null — код не наш. */
export function explainDualRole(
  t: { dualRole: Record<DualRoleMessage, string> },
  code: string | null | undefined,
  hint?: string | null,
): string | null {
  const guard = dualRoleGuardOf(code, hint);
  return guard ? t.dualRole[guard] : null;
}
