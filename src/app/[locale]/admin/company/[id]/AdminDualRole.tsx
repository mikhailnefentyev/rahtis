import { Badge, Button, Card, CardBody, Mono } from '@/components/ui';
import { allowOrderResaleAction, setCompanyRoleAction } from '@/lib/companies/roleActions';
import { getI18n, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import type { Company } from '@/types/db';

/**
 * Вторая роль компании глазами оператора (25.11.2026).
 *
 * Включает её оператор после проверки парка, лицензии и страховки —
 * заметка обязательна, история решений тут же. Для роли перевозчика
 * дальше действуют обычные ворота: документы и одобренные машины видны
 * на этой же карточке ниже (блоки перевозчика появляются, как только
 * роль включена). Здесь же — разрешение на один заказ вопреки правилу
 * перепродажи.
 */
export async function AdminDualRole({ locale, company }: { locale: Locale; company: Company }) {
  if (company.client_of || company.kind === 'ADMIN') return null;

  const [{ t, f }, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const d = t.dualRole;
  const { data: history } = await supabase
    .from('company_role_changes')
    .select('id, role, enabled, note, changed_at')
    .eq('company_id', company.id)
    .order('changed_at', { ascending: false })
    .limit(10);

  const second = company.kind === 'SHIPPER' ? 'CARRIER' : 'SHIPPER';
  const enabled = second === 'CARRIER' ? company.also_carrier : company.also_shipper;
  const label = enabled
    ? second === 'CARRIER' ? d.adminDisableCarrier : d.adminDisableShipper
    : second === 'CARRIER' ? d.adminEnableCarrier : d.adminEnableShipper;

  return (
    <section className="mt-8">
      <h2 className="label-micro mb-3">{d.adminTitle}</h2>
      <Card>
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{t.role[company.kind]}</Badge>
            {enabled && <Badge tone="live">+ {t.role[second]}</Badge>}
            {enabled && company.dual_role_since && (
              <span className="text-[13px] text-ink-muted">
                {d.adminSince.replace('{date}', f.date(company.dual_role_since))}
              </span>
            )}
          </div>
          <p className="max-w-2xl text-[13px] leading-relaxed text-ink-muted">{d.adminIntro}</p>

          <form action={setCompanyRoleAction} className="flex flex-col gap-2">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="company_id" value={company.id} />
            <input type="hidden" name="role" value={second} />
            <input type="hidden" name="enabled" value={enabled ? 'false' : 'true'} />
            <label className="flex flex-col gap-1 text-[13px]">
              <span className="label-micro">{d.adminNoteLabel}</span>
              <textarea
                name="note"
                required
                minLength={3}
                maxLength={1000}
                rows={2}
                placeholder={d.adminNotePlaceholder}
                className="rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink"
              />
            </label>
            <div>
              <Button type="submit" size="sm" variant={enabled ? 'danger' : 'primary'}>
                {label}
              </Button>
            </div>
          </form>

          {(history ?? []).length > 0 && (
            <div className="flex flex-col gap-1.5 border-t border-line pt-3">
              <span className="label-micro">{d.adminHistory}</span>
              {(history ?? []).map((h) => (
                <p key={h.id} className="text-[13px]">
                  <Mono className="text-ink-dim">{f.date(h.changed_at)}</Mono>{' '}
                  <span className="font-semibold">
                    {h.enabled ? '+' : '−'} {t.role[h.role]}
                  </span>{' '}
                  <span className="text-ink-muted">· {h.note}</span>
                </p>
              ))}
            </div>
          )}

          {enabled && (
            <details className="border-t border-line pt-3">
              <summary className="cursor-pointer text-[13px] font-semibold text-ink-muted hover:text-ink">
                {d.adminResaleTitle}
              </summary>
              <form action={allowOrderResaleAction} className="mt-2 flex flex-col gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="company_id" value={company.id} />
                <p className="max-w-2xl text-xs text-ink-muted">{d.adminResaleHint}</p>
                <input
                  name="ref"
                  required
                  placeholder={d.adminResaleRef}
                  className="max-w-60 rounded-control border border-line bg-sunken px-3 py-2 font-mono text-[13px]"
                />
                <textarea
                  name="note"
                  required
                  minLength={3}
                  maxLength={1000}
                  rows={2}
                  placeholder={d.adminNoteLabel}
                  className="rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink"
                />
                <div>
                  <Button type="submit" size="sm">
                    {d.adminResaleButton}
                  </Button>
                </div>
              </form>
            </details>
          )}
        </CardBody>
      </Card>
    </section>
  );
}
