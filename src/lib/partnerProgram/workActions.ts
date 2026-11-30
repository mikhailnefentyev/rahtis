'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requirePartner, requireRole } from '@/lib/auth/guard';
import { flashError, flashFailure } from '@/lib/forms/flash';
import { defaultLocale, getDictionary, isLocale, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { ACTIVITY_CHANNELS, ACTIVITY_KINDS, ACTIVITY_OUTCOMES } from './work';

/**
 * Журнал работы партнёра и план на месяц (30.11.2026). Права решает база:
 * запись журнала — только сам партнёр (partner_save_activity), план —
 * только оператор (admin_set_partner_targets).
 */

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

function text(formData: FormData, name: string, max: number): string {
  return String(formData.get(name) ?? '')
    .trim()
    .slice(0, max);
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function savePartnerActivityAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requirePartner(locale);
  const t = (await getDictionary(locale)).partnerWork;
  const back = `/${locale}/partner#work`;

  const id = text(formData, 'activity_id', 36);
  const kind = text(formData, 'kind', 20);
  const channel = text(formData, 'channel', 20);
  const outcome = text(formData, 'outcome', 20);
  const happenedOn = text(formData, 'happened_on', 10);
  const nextOn = text(formData, 'next_step_on', 10);
  const prospect = text(formData, 'prospect_name', 200);
  const country = text(formData, 'prospect_country', 2).toUpperCase();
  const fleetRaw = text(formData, 'fleet_size', 7);
  const fleet = fleetRaw === '' ? null : Number(fleetRaw);

  const invalid =
    !(ACTIVITY_KINDS as readonly string[]).includes(kind) ||
    !(ACTIVITY_CHANNELS as readonly string[]).includes(channel) ||
    !(ACTIVITY_OUTCOMES as readonly string[]).includes(outcome) ||
    !DATE.test(happenedOn) ||
    (nextOn !== '' && !DATE.test(nextOn)) ||
    prospect.length < 2 ||
    (country !== '' && !/^[A-Z]{2}$/.test(country)) ||
    (fleet !== null && (!Number.isInteger(fleet) || fleet < 0 || fleet > 100000)) ||
    (id !== '' && !/^[0-9a-f-]{36}$/.test(id));
  if (invalid) {
    await flashError(t.invalid);
    redirect(back);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('partner_save_activity', {
    p_id: id || null,
    p_kind: kind,
    p_happened_on: happenedOn,
    p_prospect_name: prospect,
    p_prospect_country: country || null,
    p_fleet_size: fleet,
    p_contact_person: text(formData, 'contact_person', 200) || null,
    p_channel: channel,
    p_outcome: outcome,
    p_notes: text(formData, 'notes', 3000) || null,
    p_next_step: text(formData, 'next_step', 500) || null,
    p_next_step_on: nextOn || null,
  });
  if (error) {
    console.error('Запись журнала партнёра не сохранена:', error.code);
    await flashFailure(locale, error, { '23514': t.invalid });
  }

  revalidatePath(`/${locale}/partner`);
  redirect(back);
}

export async function deletePartnerActivityAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requirePartner(locale);
  const id = text(formData, 'activity_id', 36);
  if (/^[0-9a-f-]{36}$/.test(id)) {
    const supabase = await createClient();
    const { error } = await supabase.rpc('partner_delete_activity', { p_id: id });
    if (error) await flashFailure(locale, error, {});
  }
  revalidatePath(`/${locale}/partner`);
  redirect(`/${locale}/partner#work`);
}

/** Пустое поле — без плана (NULL). */
function target(formData: FormData, name: string, max: number): number | null | 'bad' {
  const raw = text(formData, name, 6);
  if (raw === '') return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : 'bad';
}

export async function setPartnerTargetsAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  await requireRole(locale, 'ADMIN');
  const t = (await getDictionary(locale)).partnerWork;
  const partnerId = text(formData, 'partner_id', 36);
  const back = `/${locale}/admin/partners/${partnerId}#work`;

  const offers = target(formData, 'target_offers', 10000);
  const meetings = target(formData, 'target_meetings', 10000);
  const companies = target(formData, 'target_companies', 10000);
  const vehicles = target(formData, 'target_vehicles', 100000);
  if ([offers, meetings, companies, vehicles].includes('bad') || !/^[0-9a-f-]{36}$/.test(partnerId)) {
    await flashError(t.invalid);
    redirect(back);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_set_partner_targets', {
    p_partner_id: partnerId,
    p_offers: offers as number | null,
    p_meetings: meetings as number | null,
    p_companies: companies as number | null,
    p_vehicles: vehicles as number | null,
  });
  if (error) await flashFailure(locale, error, {});

  revalidatePath(`/${locale}/admin/partners`);
  redirect(back);
}
