'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import type { Json } from '@/types/database';
import { CHAT_LANGS, type DriverChat } from './langs';
import { translateMessage } from './translate';

/** Сколько недостающих переводов делать за одно чтение: дальше — следующим опросом. */
const TRANSLATE_PER_LOAD = 5;

/**
 * Переписка перевозчика со своим водителем (миграция 20261210100000).
 *
 * Права решает база (driver_chat): водитель видит свой канал, кабинет
 * перевозчика — каналы своих водителей. driverId пуст — это водитель
 * зовёт свой канал из приложения.
 *
 * Как и в переписке рейса: чужие сообщения без перевода на язык читателя
 * переводятся здесь и дописываются служебным ключом. Открытая переписка —
 * значит прочитана: отметка ставится, только если есть что отмечать.
 */
export async function loadDriverChatAction(driverId: string | null, lang?: string): Promise<DriverChat | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('driver_chat', driverId ? { p_driver_id: driverId } : {});
  if (error || !data) return null;
  const chat = data as unknown as DriverChat;

  if (lang && (CHAT_LANGS as readonly string[]).includes(lang)) {
    const missing = chat.messages
      .filter((m) => !m.mine && !m.quick_code && m.source_lang !== lang && !m.translations?.[lang])
      .slice(-TRANSLATE_PER_LOAD);

    if (missing.length > 0) {
      const admin = createAdminClient();
      await Promise.all(
        missing.map(async (message) => {
          const result = await translateMessage(message.body, [lang]);
          if (!result?.source) return;
          const text = result.translations[lang as keyof typeof result.translations] ?? null;
          if (!text && result.source !== lang) return;
          await admin.rpc('merge_driver_message_translation', {
            p_id: message.id,
            p_lang: lang,
            p_text: text ?? '',
            p_source: result.source,
          });
          message.source_lang = message.source_lang ?? result.source;
          if (text && result.source !== lang) message.translations = { ...message.translations, [lang]: text };
        }),
      );
    }
  }

  if (chat.messages.some((m) => !m.mine && !m.read_at)) {
    await supabase.rpc('mark_driver_chat_read', driverId ? { p_driver_id: driverId } : {});
  }

  return chat;
}

export type DriverPostResult = { error: 'closed' | 'tooMany' | 'forbidden' | 'failed' | null };

function postError(code: string | undefined): DriverPostResult['error'] {
  if (code === '55000') return 'closed';
  if (code === '55001') return 'tooMany';
  if (code === '42501') return 'forbidden';
  return 'failed';
}

/** Перевод свободного текста на языки сторон, сразу после записи (до 15 с). */
async function translateInto(ids: number[], text: string, langs: string[]): Promise<void> {
  const result = await translateMessage(text, langs);
  if (!result || ids.length === 0) return;
  const translations = Object.fromEntries(Object.entries(result.translations).filter(([lang]) => lang !== result.source));
  await createAdminClient()
    .from('driver_messages')
    .update({ source_lang: result.source, translations: translations as Json })
    .in('id', ids);
}

export async function postDriverChatAction(
  driverId: string | null,
  body: string,
  quick: string | null,
): Promise<DriverPostResult> {
  const text = body.trim().slice(0, 1000);
  if (!text) return { error: 'failed' };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('post_driver_message', {
    p_driver_id: driverId,
    p_body: text,
    p_quick: quick ?? undefined,
  });
  if (error || !data) return { error: postError(error?.code) };

  const posted = data as { id: number; langs: string[] | null };
  if (!quick) await translateInto([posted.id], text, posted.langs ?? []);
  return { error: null };
}

export type BroadcastResult = { error: DriverPostResult['error']; count: number };

/** «Всем водителям»: по сообщению в канал каждого действующего водителя. */
export async function broadcastDriversAction(locale: string, body: string): Promise<BroadcastResult> {
  const text = body.trim().slice(0, 1000);
  if (!text) return { error: 'failed', count: 0 };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('post_driver_broadcast', { p_body: text });
  if (error || !data) return { error: postError(error?.code), count: 0 };

  const posted = data as { ids: number[] | null; langs: string[] | null };
  const ids = posted.ids ?? [];
  await translateInto(ids, text, posted.langs ?? []);
  revalidatePath(`/${locale}/carrier/messages`);
  return { error: null, count: ids.length };
}
