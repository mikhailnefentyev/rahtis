'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { normalizeIntlPhone } from '@/lib/country';
import { driverLocaleOf, getDriverI18n } from '@/lib/driverApp/i18n';
import { checkEta } from '@/lib/driverApp/etaReport';
import { clampPallets, MAX_PALLETS } from '@/lib/capacity/compute';
import { getDriver } from '@/lib/driverApp/session';
import { nextStop, type DriverTask } from '@/lib/driverApp/tasks';
import { FLASH_COOKIE, flashError } from '@/lib/forms/flash';
import { isLocale, type Locale, defaultLocale } from '@/lib/i18n';
import { cancelOrderAction } from '@/lib/orders/matching';
import { notifyCarrierOfDefect } from '@/lib/maintenance/notifyDefect';
import { refineEtaAfter } from '@/lib/orders/eta';
import { recordVehicleCheck } from '@/lib/orders/vehicleCheckServer';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { storeWeighTicket } from '@/lib/weighTicket/store';
import type { Json } from '@/types/database';

/**
 * Действия приложения водителя.
 *
 * Права решает база: каждая функция сверяет рейс с app.current_driver_id.
 * Здесь — приём приглашения (единственное место со служебным ключом) и
 * перевод отказов в слова.
 */

function toLocale(value: FormDataEntryValue | null): Locale {
  const raw = String(value ?? '');
  return isLocale(raw) ? raw : defaultLocale;
}

const str = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
const num = (form: FormData, key: string) => {
  const value = Number.parseFloat(str(form, key));
  return Number.isFinite(value) ? value : null;
};

function revalidateDriver(locale: Locale) {
  revalidatePath(`/${locale}/driver`, 'layout');
}

export type DriverState = { error: string | null; done: boolean };

/* ── Приглашение ────────────────────────────────────────────────── */

/** Вход по ссылке: страница приглашения, кнопка «Aloita». */
export async function acceptInviteAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const token = str(formData, 'token');
  const back = `/${locale}/driver-invite/${encodeURIComponent(token)}`;

  const admin = createAdminClient();
  const { data } = await admin.rpc('driver_invite_lookup', { p_token: token });
  const invite = data?.[0];
  if (!invite) redirect(`${back}?invalid=1`);

  const result = await signInDriver(invite);
  redirect(result === 'ok' ? `/${locale}/driver` : `${back}?${result}=1`);
}

export type CodeState = { error: string | null };

/**
 * Вход по телефону и коду — прямо из установленного приложения.
 *
 * Нужен там, где ссылка не помогает: на iPhone приложение с экрана
 * «Домой» не видит вход, сделанный в Safari. Код можно ввести в любом
 * порядке — до установки или после.
 */
export async function acceptCodeAction(_previous: CodeState, formData: FormData): Promise<CodeState> {
  const locale = toLocale(formData.get('locale'));
  /* Словарь водителя: его язык, а не финский кабинета (отказ по коду выходил по-фински на русском экране). */
  const { t } = await getDriverI18n(locale);

  const admin = createAdminClient();
  const raw = str(formData, 'phone').replace(/[\s()-]/g, '');
  const code = str(formData, 'code').replace(/\s/g, '');
  /*
   * Водитель дописывает к «+40» свой «0722…» (аудит 21.11.2026, 2.13):
   * сначала номер без национального «0», затем — как введён (вдруг
   * перевозчик сам записал номер с нулём).
   */
  const normalized = normalizeIntlPhone(raw);
  let { data, error } = await admin.rpc('driver_invite_lookup', { p_phone: normalized, p_code: code });
  if (!error && !data?.[0] && normalized !== raw) {
    ({ data, error } = await admin.rpc('driver_invite_lookup', { p_phone: raw, p_code: code }));
  }

  /* 54000 — пять попыток на номер за пятнадцать минут. */
  if (error?.code === '54000') return { error: t.driverApp.codeThrottled };
  const invite = data?.[0];
  if (error || !invite) return { error: t.driverApp.codeInvalid };

  const result = await signInDriver(invite);
  if (result !== 'ok') return { error: t.driverApp.inviteFailed };

  redirect(`/${locale}/driver`);
}

/**
 * Общий конец обоих входов: новый пользователь, привязка, сессия.
 *
 * Каждое приглашение заводит нового пользователя, а прежний удаляется.
 * Так потерянный телефон выходит сам: перевозчик отправляет новое
 * приглашение, и старая сессия перестаёт обновляться.
 *
 * Почта пользователя — служебная, на домене платформы, и письма на неё не
 * уходят никогда: вход подтверждается здесь же одноразовым токеном
 * generateLink → verifyOtp, без SMS и без письма.
 */
async function signInDriver(invite: {
  invite_id: string;
  driver_id: string;
  auth_user_id: string | null;
}): Promise<'ok' | 'invalid' | 'failed'> {
  const admin = createAdminClient();

  /*
   * Многоразовый код демо-водителя магазинов приложений (аудит 08.12.2026,
   * D3): проверяющих несколько, и каждый новый вход гасил вход
   * предыдущего. Для такого кода — вход тем же пользователем, без удаления
   * прежнего. Только у тестовой компании: настоящему водителю новый вход
   * по-прежнему гасит старый телефон.
   */
  const shared = await sharedDemoUser(invite);
  if (shared) {
    const { error: claimError } = await admin.rpc('claim_driver_invite', {
      p_invite_id: invite.invite_id,
      p_user_id: shared.id,
    });
    if (claimError) return 'invalid';
    return openSession(shared.email);
  }

  const email = `${invite.driver_id}.${Date.now()}@driver.rahtis.eu`;
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    app_metadata: { driver_id: invite.driver_id },
  });
  if (createError || !created.user) return 'failed';

  const { error: claimError } = await admin.rpc('claim_driver_invite', {
    p_invite_id: invite.invite_id,
    p_user_id: created.user.id,
  });
  if (claimError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return 'invalid';
  }

  /* Прежний вход водителя — на другом телефоне — гасится. */
  if (invite.auth_user_id) await admin.auth.admin.deleteUser(invite.auth_user_id);

  return openSession(email);
}

/** Сессия на этом устройстве: одноразовый токен generateLink → verifyOtp, без письма. */
async function openSession(email: string): Promise<'ok' | 'failed'> {
  const { data: link } = await createAdminClient().auth.admin.generateLink({ type: 'magiclink', email });
  const hashed = link?.properties?.hashed_token;
  if (!hashed) return 'failed';

  const supabase = await createClient();
  const { error: sessionError } = await supabase.auth.verifyOtp({ type: 'email', token_hash: hashed });
  return sessionError ? 'failed' : 'ok';
}

/**
 * Пользователь, которым входят по многоразовому коду: нынешний вход
 * водителя, если приглашение многоразовое, компания водителя тестовая и
 * пользователь — служебный вход именно этого водителя. Иначе null —
 * обычный путь с новым пользователем.
 */
async function sharedDemoUser(invite: {
  invite_id: string;
  driver_id: string;
  auth_user_id: string | null;
}): Promise<{ id: string; email: string } | null> {
  if (!invite.auth_user_id) return null;
  const admin = createAdminClient();

  const { data: row } = await admin.from('driver_invites').select('reusable').eq('id', invite.invite_id).maybeSingle();
  if (!row?.reusable) return null;

  const { data: driver } = await admin.from('drivers').select('company_id').eq('id', invite.driver_id).maybeSingle();
  if (!driver) return null;
  const { data: company } = await admin.from('companies').select('is_test').eq('id', driver.company_id).maybeSingle();
  if (!company?.is_test) return null;

  const { data: found } = await admin.auth.admin.getUserById(invite.auth_user_id);
  const user = found?.user;
  if (!user?.email || user.app_metadata?.driver_id !== invite.driver_id) return null;
  return { id: user.id, email: user.email };
}

export async function driverSignOutAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale}/driver`);
}

/**
 * Язык приложения. Пусто — снова по языку телефона.
 *
 * Язык живёт у водителя, поэтому переживает переустановку приложения и
 * смену телефона: вход по коду с нового устройства не должен возвращать
 * язык, которого водитель не знает.
 */
export async function setDriverLanguageAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const supabase = await createClient();

  const { error } = await supabase.rpc('set_driver_language', {
    p_language: String(formData.get('language') ?? ''),
  });
  if (error) {
    console.error('Язык приложения не сохранён:', error.message);
    await flashError((await getDriverI18n(locale)).t.driverApp.failed);
  }

  revalidatePath(`/${locale}/driver`, 'layout');
}

/* ── Рейс ───────────────────────────────────────────────────────── */

export async function acceptTaskAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const supabase = await createClient();
  const { error } = await supabase.rpc('confirm_order', { p_order_id: str(formData, 'order_id') });
  if (error) await flashError((await getDriverI18n(locale)).t.driverApp.failed);
  revalidateDriver(locale);
}

/**
 * Отказ водителя — тот же откат, что у перевозчика: заказ уходит на стол,
 * а после прямого назначения рассылается как новая публикация.
 */
export async function declineTaskAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const store = await cookies();
  const before = store.get(FLASH_COOKIE)?.value;
  await cancelOrderAction(formData);
  /* Общий откат объясняет отказ языком кабинета — водителю повторяем на его языке. */
  if (store.get(FLASH_COOKIE)?.value !== before) await flashError((await getDriverI18n(locale)).t.driverApp.failed);
  revalidateDriver(locale);
}

export async function reportProblemAction(
  _previous: DriverState,
  formData: FormData,
): Promise<DriverState> {
  const locale = toLocale(formData.get('locale'));
  /* Словарь водителя: его язык, а не финский кабинета (отказ по коду выходил по-фински на русском экране). */
  const { t } = await getDriverI18n(locale);
  const supabase = await createClient();

  const { error } = await supabase.rpc('driver_report_problem', {
    p_order_id: (str(formData, 'order_id') || null) as string,
    p_text: str(formData, 'text'),
  });

  return error ? { error: t.driverApp.failed, done: false } : { error: null, done: true };
}

/* ── Входящие ───────────────────────────────────────────────────── */

export async function markReadAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const supabase = await createClient();

  await supabase
    .from('driver_notifications')
    .update({ read_at: new Date().toISOString() })
    .is('read_at', null);

  revalidateDriver(locale);
}

/* ── Очередь действий ───────────────────────────────────────────── */

/**
 * Ответ очереди: принято, отклонено по делу или не дошло.
 *
 * ok — событие применено (или уже было применено раньше) и уходит из
 * очереди. rejected — база отказала по существу: точка уже пройдена,
 * смена уже идёт. Повторять такое бессмысленно, и оно тоже уходит, а
 * водитель видит, что одно действие не принято. retry — не дошло до
 * базы или она не ответила: событие остаётся и уйдёт со следующей
 * попыткой.
 *
 * signin (22.11.2026) — вход водителя потерян: сессия истекла или её
 * погасило новое приглашение (на iPhone приложение с экрана «Домой»
 * держит свою сессию, а ссылку открывают в Safari). База отвечает на это
 * тем же кодом 42501, что и на «рейс не ваш», и раньше вся очередь
 * уходила в «отклонено» и стиралась. Теперь события остаются на телефоне,
 * а водитель видит экран входа; после входа очередь уходит сама.
 */
export type EventResult = { status: 'ok' | 'rejected' | 'retry' | 'signin' };

/* Коды, при которых повтор ничего не изменит. */
/* 22P02 — число не разобралось, 22003 — число вне диапазона (кривое поле с телефона): повтор пришлёт то же самое. */
const FINAL = new Set(['55000', '42501', '22023', 'P0002', '23514', '23P01', '22P02', '22003']);

const outcome = (error: { code?: string } | null): EventResult => ({
  status: !error ? 'ok' : error.code && FINAL.has(error.code) ? 'rejected' : 'retry',
});

/**
 * Одно действие из очереди телефона.
 *
 * Все виды идут одним входом: очередь отправляет их строго по порядку
 * нажатия, и отметка точки не должна обогнать прибытие на неё только
 * потому, что ушла другим запросом.
 */
export async function applyDriverEventAction(formData: FormData): Promise<EventResult> {
  const locale = toLocale(formData.get('locale'));
  const supabase = await createClient();
  const eventId = str(formData, 'event_id');
  const at = str(formData, 'pressed_at') || undefined;

  /*
   * Нет входа водителя — ни одно действие не применится, а отказ базы
   * (42501) неотличим от отказа по существу. Проверяем до действия:
   * getDriver кэшируется на запрос и стоит один вызов базы.
   */
  if (!(await getDriver())) return { status: 'signin' };

  let result: EventResult;

  switch (str(formData, 'kind')) {
    case 'SHIFT': {
      const { error } = await supabase.rpc('driver_shift_action', {
        p_action: str(formData, 'action'),
        p_lat: num(formData, 'lat') ?? undefined,
        p_lon: num(formData, 'lon') ?? undefined,
        p_at: at,
        p_event_id: eventId,
      });
      result = outcome(error);
      break;
    }
    case 'ARRIVE': {
      const { error } = await supabase.rpc('driver_arrive_stop', {
        p_stop_id: str(formData, 'stop_id'),
        p_lat: num(formData, 'lat') ?? undefined,
        p_lon: num(formData, 'lon') ?? undefined,
        p_at: at,
        p_event_id: eventId,
      });
      result = outcome(error);
      break;
    }
    case 'COMPLETE': {
      const accuracy = num(formData, 'accuracy');
      const { error } = await supabase.rpc('driver_complete_stop', {
        p_stop_id: str(formData, 'stop_id'),
        p_damage_note: str(formData, 'damage_note') || undefined,
        p_lat: num(formData, 'lat') ?? undefined,
        p_lon: num(formData, 'lon') ?? undefined,
        p_accuracy_m: accuracy != null ? Math.round(accuracy) : undefined,
        p_at: at,
        p_event_id: eventId,
      });
      result = outcome(error);
      /* Отметка из очереди старше четверти часа пересчёт пропустит сама. */
      if (!error) await refineEtaAfter(supabase, str(formData, 'stop_id'));
      /* Первая погрузка: та ли машина. Номера подтвердил водитель; повтор из очереди сверку не дублирует. */
      if (!error) {
        await recordVehicleCheck(supabase, str(formData, 'stop_id'), {
          plate: str(formData, 'reported_plate') || null,
          trailer: str(formData, 'reported_trailer') || null,
        });
      }
      break;
    }
    case 'SITE': {
      /* Поля рейса — JSON в одном поле: их набор у ARRIVE, LOAD и ADD_SITE разный. */
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(str(formData, 'data') || '{}');
      } catch {
        data = {};
      }
      const { error } = await supabase.rpc('driver_site_action', {
        p_action: str(formData, 'action'),
        p_job_id: str(formData, 'job_id') || undefined,
        p_data: data as Json,
        p_at: at,
        p_event_id: eventId,
      });
      result = outcome(error);
      /*
       * Фото весового талона, снятое без связи, едет с рейсом: рейс уже
       * записан, фото прикрепляется к нему по идентификатору действия.
       * Не дошло — повтор: база рейс второй раз не запишет, а фото ляжет.
       */
      const file = formData.get('file');
      if (result.status === 'ok' && str(formData, 'action') === 'LOAD' && file instanceof File && file.size > 0) {
        const stored = await storeWeighTicket(supabase, {
          id: eventId,
          jobId: str(formData, 'job_id'),
          file,
          read: false,
          expectedPlates: [],
          loadEventId: eventId,
        });
        if (!stored.ok && stored.error === 'retry') result = { status: 'retry' };
      }
      break;
    }
    case 'UPLOAD':
      result = await uploadPhoto(formData);
      break;
    case 'FUEL':
      result = await addFuel(formData);
      break;
    case 'DEFECT':
      result = await addDefect(formData);
      break;
    case 'INSPECTION':
      result = await addInspection(formData);
      break;
    case 'SPACE':
      result = await addSpaceReport(formData);
      break;
    case 'EXPENSE':
      result = await addExpense(formData);
      break;
    case 'INCIDENT':
      result = await addIncident(formData);
      break;
    case 'INCIDENT_PHOTO':
      result = await addIncidentPhoto(formData);
      break;
    case 'PLACE_RATING':
      result = await ratePlace(formData);
      break;
    default:
      result = { status: 'rejected' };
  }

  if (result.status === 'ok') revalidateDriver(locale);
  return result;
}

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const SUBJECTS = ['TRAILER', 'CARGO', 'SEAL', 'DOCUMENT', 'OTHER', 'SIGNATURE'] as const;
const ANGLES = ['FRONT', 'BACK', 'LEFT', 'RIGHT'];

/**
 * Снимок осмотра, подпись или накладная.
 *
 * Порядок важен. Сначала сессия водителя подтверждает, что рейс его, —
 * иначе служебный ключ положил бы файл за любого вошедшего. Потом файл
 * кладётся в папку рейса, и только после этого строка регистрируется
 * функцией базы под той же сессией. Не записалась строка — файл убирается:
 * файл без строки не виден никому и только занимает место.
 *
 * Имя файла — идентификатор действия с телефона: повтор из очереди кладёт
 * тот же объект по тому же пути, а база возвращает прежнюю строку.
 */
async function uploadPhoto(formData: FormData): Promise<EventResult> {
  const file = formData.get('file');
  const orderId = str(formData, 'order_id');
  const stopId = str(formData, 'stop_id');
  const eventId = str(formData, 'event_id');
  const subject = str(formData, 'subject') as (typeof SUBJECTS)[number];
  const angle = str(formData, 'angle');
  /* PDF — только скан накладной из сканера приложения (ScanCapture). */
  const pdf = file instanceof File && file.type === 'application/pdf';

  if (
    !(file instanceof File) ||
    file.size === 0 ||
    file.size > 10 * 1024 * 1024 ||
    !(PHOTO_TYPES.includes(file.type) || (pdf && subject === 'DOCUMENT' && formData.get('cmr') === '1')) ||
    /* Все три идут в путь файла — только идентификаторы, без «../». */
    ![eventId, orderId, stopId].every((id) => /^[0-9a-f-]{36}$/i.test(id)) ||
    !SUBJECTS.includes(subject) ||
    (angle && !ANGLES.includes(angle))
  ) {
    return { status: 'rejected' };
  }

  const supabase = await createClient();
  const { data: tasks, error: tasksError } = await supabase.rpc('driver_tasks');
  if (tasksError) return { status: 'retry' };
  const task = (tasks ?? []).find((x) => x.id === orderId);
  if (!task || (task.status !== 'IN_PROGRESS' && task.status !== 'DONE')) return { status: 'rejected' };

  const ext = pdf ? 'pdf' : file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${orderId}/app/${stopId}/${eventId}.${ext}`;

  const admin = createAdminClient();
  const { error: uploadError } = await admin.storage
    .from('trip-docs')
    .upload(path, file, { contentType: file.type, upsert: true });
  if (uploadError) return { status: 'retry' };

  const { error } = await supabase.rpc('driver_register_photo', {
    p_order_id: orderId,
    p_stop_id: stopId,
    p_storage_path: path,
    p_mime_type: file.type,
    p_size_bytes: file.size,
    p_subject: subject,
    p_angle: angle || undefined,
    p_damage: formData.get('damage') === '1',
    p_cmr: formData.get('cmr') === '1',
    p_signer_name: str(formData, 'signer_name') || undefined,
    p_captured_at: str(formData, 'pressed_at') || undefined,
    p_lat: num(formData, 'lat') ?? undefined,
    p_lon: num(formData, 'lon') ?? undefined,
    p_external_id: eventId,
  });

  if (error) {
    const result = outcome(error);
    if (result.status === 'rejected') await admin.storage.from('trip-docs').remove([path]);
    return result;
  }

  return { status: 'ok' };
}

/**
 * Заправка водителя: строки (топливо, AdBlue), одометр, сумма, фото чека.
 *
 * Фото кладётся служебным ключом в папку компании водителя — компанию
 * называет база по его сессии (driver_fuel_state), а не телефон. Имя
 * файла — идентификатор действия: повтор из очереди кладёт тот же файл
 * по тому же пути. База отказала по существу — файл убирается.
 */
async function addFuel(formData: FormData): Promise<EventResult> {
  const eventId = str(formData, 'event_id');
  if (!/^[0-9a-f-]{36}$/i.test(eventId)) return { status: 'rejected' };

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(str(formData, 'data') || '{}');
  } catch {
    return { status: 'rejected' };
  }

  const supabase = await createClient();
  const file = formData.get('file');
  let receipt: string | null = null;
  let created = false;

  if (file instanceof File && file.size > 0) {
    if (file.size > 10 * 1024 * 1024 || !PHOTO_TYPES.includes(file.type)) return { status: 'rejected' };
    const { data: state, error: stateError } = await supabase.rpc('driver_fuel_state');
    if (stateError) return outcome(stateError);
    const company = (state as { company_id?: string } | null)?.company_id;
    if (!company) return { status: 'rejected' };

    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    receipt = `${company}/receipts/${eventId}.${ext}`;
    /*
     * Без перезаписи: повтор того же действия с другим файлом не должен
     * подменить уже сохранённый чек. Файл уже есть — это повтор из
     * очереди (первая попытка положила его и не дождалась ответа базы).
     */
    const { error: uploadError } = await createAdminClient()
      .storage.from('fuel-docs')
      .upload(receipt, file, { contentType: file.type, upsert: false });
    if (uploadError) {
      const exists = /exists|duplicate/i.test(uploadError.message) || (uploadError as { statusCode?: string }).statusCode === '409';
      if (!exists) return { status: 'retry' };
    } else {
      created = true;
    }
  }

  const { error } = await supabase.rpc('driver_fuel_add', {
    p_data: { ...data, receipt_path: receipt } as Json,
    p_at: str(formData, 'pressed_at') || undefined,
    p_event_id: eventId,
  });

  const result = outcome(error);
  /* Убираем только файл, который положил этот запрос: чужой (прежний) чек не трогаем. */
  if (result.status === 'rejected' && receipt && created) await createAdminClient().storage.from('fuel-docs').remove([receipt]);
  return result;
}

/**
 * Расход водителя (06.12.2026): стоянка, дорога, паром, мойка, штраф.
 * Та же схема, что у заправки: чек — служебным ключом в папку компании
 * (fuel-docs/<компания>/expenses), без перезаписи, имя — идентификатор
 * действия; строка — функцией базы под сессией водителя.
 */
async function addExpense(formData: FormData): Promise<EventResult> {
  const eventId = str(formData, 'event_id');
  if (!/^[0-9a-f-]{36}$/i.test(eventId)) return { status: 'rejected' };

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(str(formData, 'data') || '{}');
  } catch {
    return { status: 'rejected' };
  }

  const supabase = await createClient();
  const file = formData.get('file');
  let receipt: string | null = null;
  let created = false;

  if (file instanceof File && file.size > 0) {
    if (file.size > 10 * 1024 * 1024 || !PHOTO_TYPES.includes(file.type)) return { status: 'rejected' };
    const { data: state, error: stateError } = await supabase.rpc('driver_expense_state');
    if (stateError) return outcome(stateError);
    const company = (state as { company_id?: string } | null)?.company_id;
    if (!company) return { status: 'rejected' };

    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    receipt = `${company}/expenses/${eventId}.${ext}`;
    const { error: uploadError } = await createAdminClient()
      .storage.from('fuel-docs')
      .upload(receipt, file, { contentType: file.type, upsert: false });
    if (uploadError) {
      const exists = /exists|duplicate/i.test(uploadError.message) || (uploadError as { statusCode?: string }).statusCode === '409';
      if (!exists) return { status: 'retry' };
    } else {
      created = true;
    }
  }

  const { error } = await supabase.rpc('driver_expense_add', {
    p_data: { ...data, receipt_path: receipt } as Json,
    p_at: str(formData, 'pressed_at') || undefined,
    p_event_id: eventId,
  });

  const result = outcome(error);
  if (result.status === 'rejected' && receipt && created) await createAdminClient().storage.from('fuel-docs').remove([receipt]);
  return result;
}

/**
 * Авария или «чуть не случилось» (06.12.2026, этап 4). Сам отчёт — без
 * фото: фото идут следом отдельными действиями INCIDENT_PHOTO (в очереди
 * одно фото на действие), и база находит отчёт по идентификатору этого
 * действия. Уведомление перевозчику пишет функция базы.
 */
async function addIncident(formData: FormData): Promise<EventResult> {
  const eventId = str(formData, 'event_id').toLowerCase();
  if (!UUID.test(eventId)) return { status: 'rejected' };

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(str(formData, 'data') || '{}');
  } catch {
    return { status: 'rejected' };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('driver_incident_add', {
    p_data: data as Json,
    p_at: str(formData, 'pressed_at') || undefined,
    p_event_id: eventId,
  });
  return outcome(error);
}

/** Оценка площадки, где водитель был (06.12.2026, этап 8): звёзды, туалет, стоянка, отзыв. */
async function ratePlace(formData: FormData): Promise<EventResult> {
  const eventId = str(formData, 'event_id').toLowerCase();
  const stopId = str(formData, 'stop_id').toLowerCase();
  if (!UUID.test(eventId) || !UUID.test(stopId)) return { status: 'rejected' };

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(str(formData, 'data') || '{}');
  } catch {
    return { status: 'rejected' };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc('driver_place_rate', {
    p_stop: stopId,
    p_data: data as Json,
    p_at: str(formData, 'pressed_at') || undefined,
    p_event_id: eventId,
  });
  return outcome(error);
}

/**
 * Одно фото к отчёту: в incident-docs/<компания>/<действие отчёта>/<действие фото>,
 * без перезаписи; повтор после обрыва находит файл и только дописывает ссылку.
 * Компанию называет база, проверив, что отчёт — этого водителя.
 */
async function addIncidentPhoto(formData: FormData): Promise<EventResult> {
  const eventId = str(formData, 'event_id').toLowerCase();
  const incident = str(formData, 'incident_event').toLowerCase();
  const file = formData.get('file');
  if (!UUID.test(eventId) || !UUID.test(incident) || !(file instanceof File) || file.size === 0) return { status: 'rejected' };
  if (file.size > 10 * 1024 * 1024 || !PHOTO_TYPES.includes(file.type)) return { status: 'rejected' };

  const supabase = await createClient();
  const { data: company, error: lookupError } = await supabase.rpc('driver_incident_photo_add', { p_incident_event: incident });
  if (lookupError || !company) return outcome(lookupError);

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${company}/${incident}/${eventId}.${ext}`;
  const { error: uploadError } = await createAdminClient()
    .storage.from('incident-docs')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) {
    const exists = /exists|duplicate/i.test(uploadError.message) || (uploadError as { statusCode?: string }).statusCode === '409';
    if (!exists) return { status: 'retry' };
  }

  const { error } = await supabase.rpc('driver_incident_photo_add', { p_incident_event: incident, p_path: path, p_event_id: eventId });
  return outcome(error);
}

/**
 * Дефект машины или прицепа от водителя: фото (по желанию) в fleet-docs,
 * строка — функцией базы под сессией водителя. Та же схема, что у
 * заправки: файл без перезаписи, имя — идентификатор действия.
 *
 * Новый дефект сразу уходит перевозчику (кабинет и письмо): «ехать
 * нельзя» нельзя откладывать до утренней сводки. Повтор из очереди база
 * узнаёт и возвращает null — второго уведомления нет.
 */
async function addDefect(formData: FormData): Promise<EventResult> {
  const eventId = str(formData, 'event_id');
  if (!/^[0-9a-f-]{36}$/i.test(eventId)) return { status: 'rejected' };

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(str(formData, 'data') || '{}');
  } catch {
    return { status: 'rejected' };
  }

  const supabase = await createClient();
  const file = formData.get('file');
  let photo: string | null = null;
  let created = false;

  if (file instanceof File && file.size > 0) {
    if (file.size > 10 * 1024 * 1024 || !PHOTO_TYPES.includes(file.type)) return { status: 'rejected' };
    const { data: state, error: stateError } = await supabase.rpc('driver_maintenance_state');
    if (stateError) return outcome(stateError);
    const company = (state as { company_id?: string } | null)?.company_id;
    if (!company) return { status: 'rejected' };

    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    photo = `${company}/defects/${eventId}.${ext}`;
    const { error: uploadError } = await createAdminClient()
      .storage.from('fleet-docs')
      .upload(photo, file, { contentType: file.type, upsert: false });
    if (uploadError) {
      const exists = /exists|duplicate/i.test(uploadError.message) || (uploadError as { statusCode?: string }).statusCode === '409';
      if (!exists) return { status: 'retry' };
    } else {
      created = true;
    }
  }

  const { data: defectId, error } = await supabase.rpc('driver_defect_add', {
    p_data: { ...data, photo_path: photo } as Json,
    p_at: str(formData, 'pressed_at') || undefined,
    p_event_id: eventId,
  });

  const result = outcome(error);
  if (result.status === 'rejected' && photo && created) await createAdminClient().storage.from('fleet-docs').remove([photo]);
  if (result.status === 'ok' && defectId) await notifyDefect(defectId);
  return result;
}

const UUID = /^[0-9a-f-]{36}$/i;

/**
 * «Paljonko tilaa jäi?» — свободное место в кузове со слов водителя
 * (24.11.2026). Идёт через очередь, как отметки: без связи в порту
 * сообщение ждёт на телефоне вместе с фото, а временем считается нажатие —
 * поэтому сообщение, ушедшее позже следующей отметки, кабинет сам
 * признает устаревшим (отметка позже слова).
 *
 * Сначала строка (driver_space_report под сессией водителя — база решает,
 * его ли это идущий рейс), потом фото: в fleet-docs, в папку компании,
 * которую вернула база, под именем действия; затем та же функция
 * прикладывает путь. Не дошло фото — повтор всего действия: строка второй
 * раз не пишется, файл ложится по тому же пути. Отказ по существу —
 * файла ещё нет, убирать нечего.
 */
async function addSpaceReport(formData: FormData): Promise<EventResult> {
  /* База пишет uuid строчными: путь фото должен совпасть с её проверкой. */
  const eventId = str(formData, 'event_id').toLowerCase();
  const orderId = str(formData, 'order_id');
  const stopId = str(formData, 'stop_id');
  const free = clampPallets(str(formData, 'free_pallets'), MAX_PALLETS);
  if (!UUID.test(eventId) || !UUID.test(orderId) || (stopId && !UUID.test(stopId)) || free === null) {
    return { status: 'rejected' };
  }

  const supabase = await createClient();
  const args = {
    p_order_id: orderId,
    p_free_pallets: free,
    p_sealed: formData.get('sealed') === '1',
    p_stackable: formData.get('stackable') === '1',
    p_stop_id: stopId || undefined,
    p_at: str(formData, 'pressed_at') || undefined,
    p_event_id: eventId,
  };
  const { data, error } = await supabase.rpc('driver_space_report', args);
  if (error) return outcome(error);

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) return { status: 'ok' };
  /* Негодный файл не повод терять само сообщение: оно уже записано. */
  if (file.size > 10 * 1024 * 1024 || !PHOTO_TYPES.includes(file.type)) return { status: 'ok' };

  const saved = data as { company_id?: string; has_photo?: boolean } | null;
  /* Повтор после того, как фото уже приложено: файл не перезаписываем. */
  if (saved?.has_photo) return { status: 'ok' };
  const company = saved?.company_id;
  if (!company || !UUID.test(company)) return { status: 'ok' };
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${company}/space/${eventId}.${ext}`;

  const { error: uploadError } = await createAdminClient()
    .storage.from('fleet-docs')
    .upload(path, file, { contentType: file.type, upsert: true });
  if (uploadError) return { status: 'retry' };

  const { error: photoError } = await supabase.rpc('driver_space_report', { ...args, p_photo_path: path });
  if (photoError) {
    const result = outcome(photoError);
    if (result.status === 'rejected') {
      await createAdminClient().storage.from('fleet-docs').remove([path]);
      /* Сообщение записано, не приложилось только фото. */
      return { status: 'ok' };
    }
    return result;
  }
  return { status: 'ok' };
}

/**
 * Ежедневный осмотр машины: пункты и пробег — функцией базы под сессией
 * водителя; каждое «не в порядке» база заводит дефектом, и перевозчик
 * получает о нём уведомление, как о дефекте с экрана «Vika / huolto».
 * Повтор из очереди база узнаёт и возвращает null — уведомлений нет.
 */
async function addInspection(formData: FormData): Promise<EventResult> {
  const eventId = str(formData, 'event_id');
  if (!/^[0-9a-f-]{36}$/i.test(eventId)) return { status: 'rejected' };

  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(str(formData, 'data') || '{}');
  } catch {
    return { status: 'rejected' };
  }

  const supabase = await createClient();
  const { data: saved, error } = await supabase.rpc('driver_inspection_add', {
    p_data: data as Json,
    p_at: str(formData, 'pressed_at') || undefined,
    p_event_id: eventId,
  });

  const result = outcome(error);
  const defectIds = (saved as { defect_ids?: string[] } | null)?.defect_ids ?? [];
  if (result.status === 'ok') for (const id of defectIds) await notifyDefect(id);
  return result;
}

/** Уведомление перевозчику о новом дефекте. Сбой письма не отменяет дефект: он уже в базе и виден в кабинете. */
async function notifyDefect(defectId: string): Promise<void> {
  try {
    await notifyCarrierOfDefect(defectId);
  } catch (error) {
    console.error('уведомление о дефекте не ушло:', error instanceof Error ? error.message : error);
  }
}

/* ── Push-уведомления ───────────────────────────────────────────── */

/**
 * Подписать это устройство на push. Подписку браузер уже выдал — здесь
 * только сохранение: адрес службы push и ключи шифрования сообщения.
 */
export async function pushSubscribeAction(formData: FormData): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc('driver_push_subscribe', {
    p_endpoint: str(formData, 'endpoint'),
    p_p256dh: str(formData, 'p256dh'),
    p_auth: str(formData, 'auth'),
    /*
     * Язык приложения водителя (выбор в профиле или язык телефона), а не
     * язык адреса: на нём придёт push, пока выбор в профиле пуст (22.11.2026).
     */
    p_locale: await driverLocaleOf(toLocale(formData.get('locale'))),
  });
  return { ok: !error };
}

export async function pushUnsubscribeAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc('driver_push_unsubscribe', { p_endpoint: str(formData, 'endpoint') });
}

/* ── Приложение из App Store и Google Play (9.12.2026) ─────────────── */

/**
 * Токен FCM этого телефона. Выдаёт его оболочка приложения (NativeBridge),
 * сохранение — «вставь или обнови», как у веб-push: токен переходит к
 * тому, кто вошёл на телефоне последним.
 */
export async function nativePushSubscribeAction(formData: FormData): Promise<{ ok: boolean }> {
  const platform = str(formData, 'platform');
  if (platform !== 'ios' && platform !== 'android') return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase.rpc('driver_native_push_subscribe', {
    p_token: str(formData, 'token'),
    p_platform: platform,
    p_locale: await driverLocaleOf(toLocale(formData.get('locale'))),
  });
  return { ok: !error };
}

export async function nativePushUnsubscribeAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc('driver_native_push_unsubscribe', { p_token: str(formData, 'token') });
}

/**
 * «Удалить мой вход» (требование App Store: удаление аккаунта в самом
 * приложении).
 *
 * Вход водителя — служебный пользователь на одного водителя (signInDriver:
 * почта …@driver.rahtis.eu, в app_metadata driver_id), кабинета у него
 * нет. Удаляются он и все подписки на push этого водителя; строка
 * drivers с рейсами и часами остаётся у перевозчика — это его учёт
 * работы, о чём водителю сказано до нажатия. Перевозчик видит водителя
 * «не вошёл в приложение» и может пригласить снова.
 *
 * Пользователя без driver_id в app_metadata не удаляем никогда: это
 * не вход водителя.
 */
export async function deleteDriverAccountAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  if (str(formData, 'confirm') !== 'yes') redirect(`/${locale}/driver/profile`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const driverId = user?.app_metadata?.driver_id;
  if (!user || typeof driverId !== 'string') redirect(`/${locale}/driver`);

  const admin = createAdminClient();
  const { data: driver } = await admin
    .from('drivers')
    .select('id')
    .eq('id', driverId)
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (driver) {
    await Promise.all([
      admin.from('driver_push_subscriptions').delete().eq('driver_id', driver.id),
      admin.from('driver_native_push_tokens').delete().eq('driver_id', driver.id),
    ]);
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error('Вход водителя не удалён:', error.message);
    await flashError((await getDriverI18n(locale)).t.driverApp.failed);
    redirect(`/${locale}/driver/profile`);
  }

  await supabase.auth.signOut().catch(() => {});
  redirect(`/${locale}/driver?deleted=1`);
}

/* ── Правки маршрута глазами водителя (6.11.2026) ───────────────── */

/** «Видел»: водитель отметил правки маршрута своего рейса — время видят обе стороны. */
export async function ackRouteChangesAction(formData: FormData): Promise<void> {
  const locale = toLocale(formData.get('locale'));
  const supabase = await createClient();
  const { error } = await supabase.rpc('driver_ack_route_changes', { p_order_id: str(formData, 'order_id') });
  if (error) console.error('правки не отмечены:', error.message);
  revalidateDriver(locale);
}

/**
 * «Другой адрес»: водитель сам маршрут не правит, а сообщает —
 * текст, при желании адрес и точка с телефона. Перевозчику и заказчику
 * приходит уведомление, правкой его делают они.
 */
export async function reportDifferentAddressAction(_previous: DriverState, formData: FormData): Promise<DriverState> {
  const locale = toLocale(formData.get('locale'));
  const { t } = await getDriverI18n(locale);
  const message = str(formData, 'message').slice(0, 500);
  if (!message) return { error: t.driverApp.reportFailed, done: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc('driver_request_change', {
    p_order_id: str(formData, 'order_id'),
    /* Без точки — null (сообщение о заказе в целом); тип генератора этого не знает. */
    p_stop_id: (str(formData, 'stop_id') || null) as string,
    p_message: message,
    p_address: str(formData, 'address').slice(0, 300) || undefined,
    p_lat: num(formData, 'lat') ?? undefined,
    p_lon: num(formData, 'lon') ?? undefined,
  });
  if (error) {
    console.error('сообщение водителя не записано:', error.message);
    return { error: t.driverApp.reportFailed, done: false };
  }
  revalidateDriver(locale);
  return { error: null, done: true };
}

/* ── Время прибытия от водителя (24.11.2026) ────────────────────── */

export type DriverEtaState =
  | { ok: true; etaAt: string; updatedAt: string }
  | { ok: false; error: string };

/**
 * «Ilmoita saapumisaika»: водитель называет время прибытия на следующую
 * точку. Идёт той же set_stop_eta, что у перевозчика в кабинете, под
 * сессией водителя: база пускает назначенного водителя сама
 * (assigned_driver_id = current_driver_id()), а слово водителя, как и
 * перевозчика, пробки не перетирают.
 *
 * Источник DRIVER, а не CARRIER (24.11.2026): в кабинете и на странице
 * отслеживания подпись «kuljettajan ilmoitus», чтобы было видно, кто
 * назвал время. DRIVER база принимает только от назначенного водителя
 * (20261205130100_set_stop_eta_driver).
 *
 * Не через очередь телефона, а напрямую (24.11.2026): оценка — слово о
 * «сейчас». Отправленная из очереди через час, она была бы уже неправдой,
 * а отказ базы (точка уже пройдена) водитель увидел бы общим «не
 * принято». Без связи лист говорит об этом сразу и ничего не шлёт.
 *
 * Перед вызовом — сверка с заданием водителя: так отказ называется
 * словами («рейс не идёт», «уже на месте»), а не одним кодом 55000, за
 * которым в базе две разные причины.
 */
export async function reportStopEtaAction(formData: FormData): Promise<DriverEtaState> {
  const locale = toLocale(formData.get('locale'));
  const { t } = await getDriverI18n(locale);
  const e = t.driverApp.eta;
  const stopId = str(formData, 'stop_id');
  const eta = str(formData, 'eta');

  const check = checkEta(eta);
  if (check !== 'ok') return { ok: false, error: e.errWindow };

  const supabase = await createClient();
  const { data: tasks, error: tasksError } = await supabase.rpc('driver_tasks');
  if (tasksError) return { ok: false, error: e.errFailed };

  const task = ((tasks ?? []) as unknown as DriverTask[]).find((x) => x.stops.some((s) => s.id === stopId));
  if (!task) return { ok: false, error: e.errFailed };
  if (task.status !== 'IN_PROGRESS') return { ok: false, error: e.errNotRunning };
  const stop = task.stops.find((s) => s.id === stopId);
  if (stop?.arrived_at || stop?.completed_at) return { ok: false, error: e.errArrived };
  if (nextStop(task)?.id !== stopId) return { ok: false, error: e.errNotNext };

  const { data, error } = await supabase.rpc('set_stop_eta', {
    p_stop_id: stopId,
    p_eta: new Date(eta).toISOString(),
    p_source: 'DRIVER',
  });

  if (error) {
    /* Между сверкой и вызовом точку могли отметить — тот же отказ, что выше. */
    if (error.code === '22023') return { ok: false, error: e.errWindow };
    if (error.code === '55000') return { ok: false, error: /не идёт/.test(error.message) ? e.errNotRunning : e.errArrived };
    console.error('время прибытия водителя не записано:', error.code, error.message);
    return { ok: false, error: e.errFailed };
  }

  revalidateDriver(locale);
  const row = data as { eta_at: string | null; eta_updated_at: string | null } | null;
  return {
    ok: true,
    etaAt: row?.eta_at ?? new Date(eta).toISOString(),
    updatedAt: row?.eta_updated_at ?? new Date().toISOString(),
  };
}
