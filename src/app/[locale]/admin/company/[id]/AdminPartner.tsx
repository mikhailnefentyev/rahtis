import Link from 'next/link';
import { Button, Card, CardBody, Mono } from '@/components/ui';
import { getI18n, type Locale } from '@/lib/i18n';
import { setCompanyPartnerAction } from '@/lib/partnerProgram/actions';
import { createClient } from '@/lib/supabase/server';
import type { Company } from '@/types/db';

const input = 'rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink';

/**
 * Партнёр-реселлер компании на её карточке (26.11.2026): кто привёл,
 * с какого дня, код из заявки; поставить, сменить или снять — видимыми
 * кнопками, с заметкой; история изменений.
 */
export async function AdminPartner({ locale, company }: { locale: Locale; company: Company }) {
  if (company.client_of || company.kind === 'ADMIN') return null;

  const [{ t, f }, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const p = t.partnerProgram;
  const [{ data: partners }, { data: history }] = await Promise.all([
    supabase.from('partners').select('id, legal_name, code, active').order('legal_name'),
    supabase
      .from('partner_attributions')
      .select('id, partner_id, source, note, changed_at')
      .eq('company_id', company.id)
      .order('changed_at', { ascending: false })
      .limit(10),
  ]);
  const byId = new Map((partners ?? []).map((row) => [row.id, row]));
  const current = company.partner_id ? byId.get(company.partner_id) : undefined;

  return (
    <section className="mt-8">
      <h2 className="label-micro mb-3">{p.companyBlockTitle}</h2>
      <Card>
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            {current ? (
              <>
                <Link href={`/${locale}/admin/partners/${current.id}`} className="font-semibold text-accent hover:underline">
                  {current.legal_name}
                </Link>
                <Mono className="text-ink-muted">{current.code}</Mono>
                {company.partner_attributed_at && (
                  <span className="text-ink-muted">{p.attributedSince.replace('{date}', f.date(company.partner_attributed_at))}</span>
                )}
              </>
            ) : (
              <span className="text-ink-muted">{p.companyNone}</span>
            )}
            {company.partner_code && (
              <span className="text-ink-faint">
                {p.applyLabel}: <Mono>{company.partner_code}</Mono>
              </span>
            )}
          </div>

          <form action={setCompanyPartnerAction} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="company_id" value={company.id} />
            <input type="hidden" name="previous_partner_id" value={company.partner_id ?? ''} />
            <label className="flex flex-col gap-1 text-[13px]">
              <span className="label-micro">{p.colPartner}</span>
              <select name="partner_id" required defaultValue={company.partner_id ?? ''} className={`${input} w-64 max-w-full`}>
                <option value="" disabled>
                  —
                </option>
                {(partners ?? []).map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.legal_name} · {row.code}
                    {row.active ? '' : ` (${p.inactiveBadge})`}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[13px]">
              <span className="label-micro">{p.companyNote}</span>
              <input name="note" maxLength={1000} className={`${input} w-64 max-w-full`} />
            </label>
            <Button type="submit" size="sm" variant="primary">
              {current ? p.companyChange : p.companySet}
            </Button>
          </form>

          {current && (
            <form action={setCompanyPartnerAction} className="flex flex-wrap items-end gap-2 border-t border-line pt-3">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="company_id" value={company.id} />
              <input type="hidden" name="partner_id" value="" />
              <input type="hidden" name="previous_partner_id" value={current.id} />
              <label className="flex flex-col gap-1 text-[13px]">
                <span className="label-micro">{p.companyNote}</span>
                <input name="note" maxLength={1000} className={`${input} w-64 max-w-full`} />
              </label>
              <Button type="submit" size="sm" variant="danger">
                {p.companyClear}
              </Button>
            </form>
          )}

          <p className="max-w-2xl text-xs text-ink-faint">{p.attachHint}</p>

          {(history ?? []).length > 0 && (
            <div className="flex flex-col gap-1.5 border-t border-line pt-3">
              <span className="label-micro">{p.companyHistory}</span>
              {(history ?? []).map((h) => (
                <p key={h.id} className="text-[13px]">
                  <Mono className="text-ink-dim">{f.date(h.changed_at)}</Mono>{' '}
                  <span className="font-semibold">{h.partner_id ? (byId.get(h.partner_id)?.legal_name ?? '?') : p.companyNone}</span>{' '}
                  <span className="text-ink-muted">
                    · {h.source === 'APPLICATION' ? p.sourceApplication : p.sourceOperator}
                    {h.note ? ` · ${h.note}` : ''}
                  </span>
                </p>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </section>
  );
}
