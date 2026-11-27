/**
 * Лист ожидания стран (27.11.2026): разбор и проверка формы.
 *
 * Модуль без импортов значений: его читает node --test напрямую
 * (form.test.mjs). Список допустимых стран передаётся снаружи —
 * waitlistCountries() из lib/country (ADDRESS_COUNTRIES без стран
 * пакетов). Те же правила ещё раз проверяет база (join_country_waitlist).
 */

export const WAITLIST_ROLES = ['CARRIER', 'SHIPPER', 'BOTH'] as const;
export type WaitlistRole = (typeof WAITLIST_ROLES)[number];

export const WAITLIST_STATUSES = ['NEW', 'CONTACTED', 'OPENED'] as const;
export type WaitlistStatus = (typeof WAITLIST_STATUSES)[number] | 'REMOVED';

/** Значение пункта «Maani ei ole listalla» в списке стран формы заявки. */
export const NOT_LISTED = 'OTHER';

export type WaitlistInput = {
  country: string;
  companyName: string;
  contactName: string | null;
  email: string;
  phone: string | null;
  role: WaitlistRole;
  vehicles: number | null;
  comment: string | null;
  partnerCode: string | null;
};

export type WaitlistError = 'country' | 'company' | 'contact' | 'email' | 'phone' | 'role' | 'vehicles' | 'comment' | 'consent';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE = /^\+?[0-9 ()./-]{5,30}$/;

type FormLike = { get(name: string): unknown };

const text = (form: FormLike, name: string) => String(form.get(name) ?? '').trim();

export function parseWaitlistForm(
  form: FormLike,
  allowedCountries: readonly string[],
): { ok: true; value: WaitlistInput } | { ok: false; error: WaitlistError } {
  const country = text(form, 'country').toUpperCase();
  if (!allowedCountries.includes(country)) return { ok: false, error: 'country' };

  const companyName = text(form, 'company_name').replace(/\s+/g, ' ');
  if (companyName.length < 2 || companyName.length > 160) return { ok: false, error: 'company' };

  const contactName = text(form, 'contact_name').replace(/\s+/g, ' ');
  if (contactName.length > 120) return { ok: false, error: 'contact' };

  const email = text(form, 'email').toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) return { ok: false, error: 'email' };

  const phone = text(form, 'phone');
  if (phone && !PHONE.test(phone)) return { ok: false, error: 'phone' };

  const role = text(form, 'role').toUpperCase();
  if (!(WAITLIST_ROLES as readonly string[]).includes(role)) return { ok: false, error: 'role' };

  const rawVehicles = text(form, 'vehicles');
  let vehicles: number | null = null;
  if (rawVehicles) {
    if (!/^\d{1,6}$/.test(rawVehicles)) return { ok: false, error: 'vehicles' };
    vehicles = Number(rawVehicles);
    if (vehicles > 100000) return { ok: false, error: 'vehicles' };
  }

  const comment = text(form, 'comment');
  if (comment.length > 2000) return { ok: false, error: 'comment' };

  /* Согласие обязательно: без него письмо об открытии слать нельзя, а иначе лист ни к чему. */
  if (form.get('consent') !== 'on' && form.get('consent') !== '1') return { ok: false, error: 'consent' };

  /* Код партнёра — только для атрибуции: неверный по форме просто не сохраняется. */
  const code = text(form, 'partner_code').toUpperCase();
  const partnerCode = /^[A-Z0-9]{3,20}$/.test(code) ? code : null;

  return {
    ok: true,
    value: {
      country,
      companyName,
      contactName: contactName || null,
      email,
      phone: phone || null,
      role: role as WaitlistRole,
      vehicles,
      comment: comment || null,
      partnerCode,
    },
  };
}

/** Число записей по странам, больше — выше; при равенстве по коду страны. */
export function countByCountry(rows: readonly { country: string }[]): Array<{ country: string; count: number }> {
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r.country, (counts.get(r.country) ?? 0) + 1);
  return [...counts]
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country));
}

export type WaitlistFilters = { country: string; status: string; role: string; q: string };

/** Фильтры страницы оператора из адреса; неизвестные значения — «все». */
export function waitlistFilters(params: Record<string, string | string[] | undefined>): WaitlistFilters {
  const one = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v ?? '').trim();
  };
  const country = one('country').toUpperCase();
  const status = one('status').toUpperCase();
  const role = one('role').toUpperCase();
  return {
    country: /^[A-Z]{2}$/.test(country) ? country : '',
    status: (WAITLIST_STATUSES as readonly string[]).includes(status) ? status : '',
    role: (WAITLIST_ROLES as readonly string[]).includes(role) ? role : '',
    q: one('q').slice(0, 100),
  };
}

type FilterableRow = { country: string; status: string; role: string; company_name: string; contact_name: string | null; email: string };

/** Строки по фильтрам: страна, статус, роль и поиск по компании, имени и почте без учёта регистра. */
export function applyWaitlistFilters<T extends FilterableRow>(rows: readonly T[], f: WaitlistFilters): T[] {
  const q = f.q.toLowerCase();
  return rows.filter(
    (r) =>
      (!f.country || r.country === f.country) &&
      (!f.status || r.status === f.status) &&
      (!f.role || r.role === f.role) &&
      (!q || [r.company_name, r.contact_name ?? '', r.email].some((v) => v.toLowerCase().includes(q))),
  );
}
