import type { AutoFacts } from './autoAnswer';

/** Языки переписки: кабинет (fi, en) и приложение водителя. */
export const CHAT_LANGS = ['fi', 'en', 'sv', 'nb', 'da', 'et', 'lv', 'lt', 'pl', 'ru', 'ro', 'nl', 'fr', 'cs', 'es', 'it', 'pt', 'el', 'bg', 'hr', 'sl', 'sk', 'hu'] as const;
export type ChatLang = (typeof CHAT_LANGS)[number];

/** Быстрые ответы: код хранится в сообщении, текст — на языке читателя. */
export const DRIVER_QUICK = ['AT_GATE', 'ON_THE_WAY_15', 'LATE_30', 'WAITING', 'LEAVING', 'CALL_ME', 'OK'] as const;
export const CABINET_QUICK = ['CALL_ME', 'OK'] as const;
export type QuickCode = (typeof DRIVER_QUICK)[number];

export type ChatRole = 'SHIPPER' | 'CARRIER' | 'DRIVER' | 'ADMIN';

export type ChatMessage = {
  id: number;
  /** AUTO — автоответ RAHTIS на «где машина?» (autoAnswer.ts). */
  author_role: Exclude<ChatRole, 'ADMIN'> | 'AUTO';
  author_name: string | null;
  body: string;
  quick_code: string | null;
  source_lang: string | null;
  translations: Record<string, string>;
  created_at: string;
  mine: boolean;
  /** Факты автоответа: текст собирается на языке читателя. */
  auto?: AutoFacts | null;
};

export type Chat = { ref: string; role: ChatRole; open: boolean; messages: ChatMessage[] };

/** Переписка перевозчика со своим водителем, вне рейсов (driver_chat). */
export type DriverChatMessage = {
  id: number;
  author_role: 'CARRIER' | 'DRIVER';
  author_name: string | null;
  body: string;
  quick_code: string | null;
  source_lang: string | null;
  translations: Record<string, string>;
  /** Из рассылки «всем водителям». */
  broadcast: boolean;
  /** Когда прочитал получатель. */
  read_at: string | null;
  created_at: string;
  mine: boolean;
};

export type DriverChat = {
  driver_id: string;
  driver_name: string;
  company_name: string;
  role: 'CARRIER' | 'DRIVER';
  /** Водитель действующий — писать можно; архивный — только история. */
  open: boolean;
  messages: DriverChatMessage[];
};

/** Строка списка переписок в кабинете (driver_chat_threads). */
export type DriverChatThread = {
  driver_id: string;
  name: string;
  active: boolean;
  has_app: boolean;
  unread: number;
  last_body: string | null;
  last_quick: string | null;
  last_role: 'CARRIER' | 'DRIVER' | null;
  last_at: string | null;
};

/**
 * Что показать читателю: быстрый ответ — на его языке, свободный текст —
 * перевод, если язык другой и перевод есть, иначе оригинал.
 */
export function displayText(
  message: Pick<ChatMessage, 'body' | 'quick_code' | 'source_lang' | 'translations'>,
  lang: string,
  quickText: (code: string) => string | undefined,
): { text: string; translated: boolean } {
  if (message.quick_code) {
    const quick = quickText(message.quick_code);
    if (quick) return { text: quick, translated: false };
  }
  const translation = message.translations?.[lang];
  if (message.source_lang && message.source_lang !== lang && translation) {
    return { text: translation, translated: true };
  }
  return { text: message.body, translated: false };
}
