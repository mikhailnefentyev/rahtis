import 'server-only';

import { createSign } from 'node:crypto';

/**
 * Firebase Cloud Messaging (HTTP v1) — push приложению водителя из магазинов.
 *
 * Ключ — служебный аккаунт проекта Firebase целиком, JSON в переменной
 * FCM_SERVICE_ACCOUNT (можно в base64). Нет ключа — отправки нет, как и
 * у веб-push без VAPID: уведомление остаётся во входящих приложения.
 *
 * Токен доступа Google живёт час; берём его подписанным JWT и держим в
 * памяти до пяти минут до конца срока.
 */

type ServiceAccount = { project_id: string; client_email: string; private_key: string };

let account: ServiceAccount | null | undefined;
let cached: { token: string; until: number } | null = null;

function serviceAccount(): ServiceAccount | null {
  if (account !== undefined) return account;
  const raw = process.env.FCM_SERVICE_ACCOUNT?.trim();
  account = null;
  if (!raw) return account;
  try {
    const json = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const parsed = JSON.parse(json) as Partial<ServiceAccount>;
    if (parsed.project_id && parsed.client_email && parsed.private_key) account = parsed as ServiceAccount;
    else console.error('FCM_SERVICE_ACCOUNT: нет project_id, client_email или private_key');
  } catch {
    console.error('FCM_SERVICE_ACCOUNT: не JSON служебного аккаунта');
  }
  return account;
}

export function fcmConfigured(): boolean {
  return serviceAccount() !== null;
}

const b64url = (value: string | Buffer) => Buffer.from(value).toString('base64url');

async function accessToken(sa: ServiceAccount): Promise<string> {
  if (cached && cached.until > Date.now()) return cached.token;

  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  );
  const signature = createSign('RSA-SHA256').update(`${head}.${claims}`).sign(sa.private_key);
  const assertion = `${head}.${claims}.${b64url(signature)}`;

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Google OAuth ${response.status}`);
  const data = (await response.json()) as { access_token: string; expires_in: number };
  cached = { token: data.access_token, until: Date.now() + (data.expires_in - 300) * 1000 };
  return data.access_token;
}

export type FcmMessage = { title: string; body: string; url: string; tag: string };

/**
 * 'sent' — ушло; 'gone' — токена больше нет (приложение удалено, токен
 * сменился), строку пора удалить; 'failed' — сбой, токен не трогаем.
 */
export async function sendFcm(token: string, message: FcmMessage): Promise<'sent' | 'gone' | 'failed'> {
  const sa = serviceAccount();
  if (!sa) return 'failed';

  try {
    const response = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await accessToken(sa)}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          token,
          notification: { title: message.title, body: message.body },
          /* По нажатию приложение открывает этот адрес (NativeBridge). */
          data: { url: message.url, tag: message.tag },
          android: {
            priority: 'HIGH',
            ttl: '86400s',
            notification: { tag: message.tag, channel_id: 'tasks', sound: 'default' },
          },
          apns: {
            headers: { 'apns-priority': '10', 'apns-expiration': String(Math.floor(Date.now() / 1000) + 86400) },
            payload: { aps: { sound: 'default', 'thread-id': message.tag } },
          },
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return 'sent';

    const error = (await response.json().catch(() => null)) as {
      error?: { status?: string; details?: { errorCode?: string }[] };
    } | null;
    const code = error?.error?.details?.find((d) => d.errorCode)?.errorCode ?? error?.error?.status;
    if (response.status === 404 || code === 'UNREGISTERED') return 'gone';
    /*
     * INVALID_ARGUMENT токен не удаляет: так же отвечают на ошибку в самом
     * сообщении, и тогда стёрлись бы токены всех водителей разом.
     */
    console.error('FCM не ушёл:', response.status, code);
    return 'failed';
  } catch (error) {
    console.error('FCM не ушёл:', error instanceof Error ? error.message : error);
    return 'failed';
  }
}
