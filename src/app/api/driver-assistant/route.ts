import { throttleAllowed } from '@/lib/auth/throttle';
import { deliverDispatch, prepareDispatch } from '@/lib/agent/dispatch';
import { getDriver } from '@/lib/driverApp/session';
import { createClient } from '@/lib/supabase/server';

/**
 * Ассистент водителя (06.12.2026, этап 6): вопрос и ответ одним запросом,
 * как у помощника кабинета (/api/agent/ask), но тред — свой у водителя.
 *
 * Лимит 30 вопросов в день держит база (driver_assistant_ask); здесь —
 * только защита от очереди нажатий: не больше 6 вопросов в минуту.
 */
export async function GET() {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('driver_assistant_state');
  if (error) return Response.json({ error: 'failed' }, { status: 500 });
  return Response.json(data);
}

export async function POST(request: Request) {
  const driver = await getDriver();
  if (!driver) return Response.json({ error: 'forbidden' }, { status: 403 });

  let text = '';
  try {
    text = String(((await request.json()) as { text?: unknown }).text ?? '').trim();
  } catch {
    return Response.json({ error: 'malformed json' }, { status: 400 });
  }
  if (!text) return Response.json({ error: 'text is required' }, { status: 400 });

  if (!(await throttleAllowed(`driver-assistant:${driver.id}`, { limit: 6, seconds: 60 }))) {
    return Response.json({ error: 'too many requests' }, { status: 429 });
  }

  const supabase = await createClient();
  const { data: asked, error } = await supabase.rpc('driver_assistant_ask', { p_text: text.slice(0, 1000) });
  if (error || !asked) {
    console.error('driver assistant: question not stored:', error?.message);
    return Response.json({ error: 'failed' }, { status: 500 });
  }
  const result = asked as { error?: string; conversation_id?: string; message_id?: string };
  if (result.error === 'limit') return Response.json({ error: 'limit', left: 0 }, { status: 429 });
  /*
   * Прежний вопрос ещё ждёт ответа (аудит 08.12.2026, D4): новый пропуск
   * перебил бы прежний, и ответ на первый вопрос не записался бы. База
   * вопрос не записала и в счёт дня его не взяла.
   */
  if (result.error === 'pending') return Response.json({ error: 'pending' }, { status: 409 });

  /* Ответа воркфлоу ждём здесь: телефон уже показал вопрос и «думает». */
  if (result.conversation_id && result.message_id) {
    const delivery = await prepareDispatch(result.conversation_id, result.message_id);
    if (delivery) await deliverDispatch(delivery);
  }

  const { data: state } = await supabase.rpc('driver_assistant_state');
  return Response.json(state ?? {});
}
