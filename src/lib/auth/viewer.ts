import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { companyRoles, resolveActiveRole, type WorkRole } from '@/lib/companies/roles';
import type { Company, PartyRole, Profile } from '@/types/db';

/**
 * Кто смотрит на страницу.
 *
 * Состояний три, и все три встречаются в жизни:
 *
 *   guest  — не вошёл;
 *   orphan — вошёл, но профиля нет. Схема это допускает намеренно:
 *            триггер on_auth_user_created не создаёт профиль пользователю
 *            без роли в app_metadata, а такой появляется, если завести
 *            его руками в панели Supabase. Роли у него нет, значит и
 *            кабинета нет — но и молча выкидывать его нельзя;
 *   ready  — вошёл, профиль есть;
 *   mfa    — пароль верный, но вход не закончен (6.11.2026): step code —
 *            включён двухэтапный вход, а код ещё не введён; step enrol —
 *            оператор без двухэтапного входа (для оператора обязателен).
 *            Для всего приложения это не вошедший: ни кабинета, ни
 *            действий, пока шаг не пройден.
 */
export type Viewer =
  | { status: 'guest' }
  | {
      status: 'orphan';
      userId: string;
      email: string | null;
      /** Вход партнёра-реселлера (26.11.2026): профиля нет, есть строка partner_members. */
      partnerId: string | null;
    }
  | { status: 'mfa'; step: 'code' | 'enrol'; userId: string; email: string | null }
  | {
      status: 'ready';
      userId: string;
      email: string | null;
      profile: Profile;
      /**
       * Роль, с которой работает пользователь. У компании с двумя ролями —
       * выбранная в шапке, если компания её имеет (как app.current_party_role
       * в базе), иначе основная — profile.role (25.11.2026).
       */
      role: PartyRole;
      /** Роли компании: основная первой; две — в шапке переключатель. */
      roles: WorkRole[];
      /** У администратора компании нет. */
      company: Company | null;
      /** Двухэтапный вход включён (есть подтверждённый фактор TOTP). */
      twoStep: boolean;
    };

/**
 * Читает пользователя и его профиль.
 *
 * Обёрнуто в React cache(): в пределах одного запроса функцию вызывают
 * и layout, и страница, и шапка — запрос к базе при этом один.
 *
 * getUser(), а не getSession(): первый проверяет токен на сервере Supabase,
 * второй доверяет куке и подделанную сессию не заметит.
 */
export const getViewer = cache(async (): Promise<Viewer> => {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { status: 'guest' };

  /*
   * Двухэтапный вход убран 09.11.2026 по решению владельца: вход только по
   * паролю. Кода не спрашиваем ни при входе, ни перед важными действиями
   * (миграция 20261109000000_password_only).
   */
  const twoStep = false;

  /*
   * Компания подтягивается вместе с профилем одним запросом. Связь
   * составная — (company_id, role) → (id, kind), — поэтому имя внешнего
   * ключа указано явно: без подсказки PostgREST выбирает связь сам, и
   * добавление второй ссылки на companies сломало бы запрос молча.
   */
  const { data, error } = await supabase
    .from('profiles')
    .select('*, company:companies!profiles_company_matches_role(*)')
    .eq('id', user.id)
    .maybeSingle();

  if (error || !data) {
    /*
     * Без профиля бывает и партнёр-реселлер (26.11.2026): у него своя
     * строка в partner_members, её пользователь видит сам (RLS).
     */
    const { data: member } = await supabase
      .from('partner_members')
      .select('partner_id')
      .eq('user_id', user.id)
      .maybeSingle();
    return { status: 'orphan', userId: user.id, email: user.email ?? null, partnerId: member?.partner_id ?? null };
  }

  const { company, ...profile } = data as Profile & { company: Company | null };

  return {
    status: 'ready',
    userId: user.id,
    email: user.email ?? null,
    profile,
    role: resolveActiveRole(profile.role, profile.active_role, company),
    roles: companyRoles(company),
    company: company ?? null,
    twoStep,
  };
});
