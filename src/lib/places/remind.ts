import 'server-only';

import { siteUrl } from '@/lib/config';
import { operatorInbox, sendEmail } from '@/lib/email';
import { renderEmail, renderText, type EmailBlock } from '@/lib/email/layout';
import { getDictionary } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';

export type PlacesWeeklyResult = { pending: number; sent: boolean; purged: number; error?: string };

/** Срок хранения отклонённых предложений и дублей (PRIVACY, черновик 20261208600200). */
export const REJECTED_RETENTION_DAYS = 90;

/**
 * Раз в неделю: письмо оператору, если есть новые предложения водителей,
 * и удаление отклонённых старше 90 дней (строки и фото в place-photos).
 * По-фински: ящик оператора один.
 */
export async function runPlaceSuggestionsWeekly(now: Date = new Date()): Promise<PlacesWeeklyResult> {
  const admin = createAdminClient();

  const cutoff = new Date(now.getTime() - REJECTED_RETENTION_DAYS * 86_400_000).toISOString();
  const { data: old } = await admin
    .from('driver_place_suggestions')
    .select('id, photo_path')
    .in('status', ['REJECTED', 'DUPLICATE'])
    .lt('reviewed_at', cutoff)
    .limit(1000);
  const photos = (old ?? []).map((r) => r.photo_path).filter((p): p is string => Boolean(p));
  if (photos.length) await admin.storage.from('place-photos').remove(photos);
  if (old?.length) await admin.from('driver_place_suggestions').delete().in('id', old.map((r) => r.id));

  const { count } = await admin
    .from('driver_place_suggestions')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'NEW');
  const pending = count ?? 0;
  if (pending === 0) return { pending, sent: false, purged: old?.length ?? 0 };

  const t = (await getDictionary('fi')).placesAdmin;
  const operator = operatorInbox();
  const subject = t.emailSubject.replace('{count}', String(pending));
  const blocks: EmailBlock[] = [
    { kind: 'text', value: t.emailIntro.replace('{count}', String(pending)) },
    { kind: 'button', label: t.emailOpen, href: `${siteUrl()}/fi/admin/places` },
  ];
  const result = await sendEmail({
    template: 'operator.place_suggestions',
    to: operator,
    subject: `RAHTIS · ${subject}`,
    text: renderText({ heading: subject, blocks, operatorEmail: operator, incoming: true }),
    html: renderEmail({ heading: subject, preheader: blocks[0].kind === 'text' ? blocks[0].value : subject, blocks, operatorEmail: operator, incoming: true }),
  });

  return { pending, sent: result.sent, purged: old?.length ?? 0, ...(result.error ? { error: result.error } : {}) };
}
