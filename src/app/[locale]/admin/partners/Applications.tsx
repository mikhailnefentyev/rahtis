import Link from 'next/link';
import { Badge, Button, Card, CardBody } from '@/components/ui';
import type { I18n } from '@/lib/i18n';
import { reviewPartnerApplicationAction } from '@/lib/partnerProgram/actions';
import type { Database } from '@/types/database';

type Application = Database['public']['Tables']['partner_applications']['Row'];

const input = 'rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink';

/** Предложение кода из названия: латиница и цифры, 3–12 знаков. Оператор правит. */
function suggestCode(name: string): string {
  const base = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/\b(OY|AB|UAB|SIA|OU|AS|SRL|SP|ZOO|GMBH|BV|SA|LTD|OÜ)\b/g, '')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12);
  return base.length >= 3 ? base : `${base}PARTNER`.slice(0, 12);
}

/**
 * Заявки в партнёрскую программу (30.11.2026): новые — с данными, рассказом
 * о себе и двумя видимыми решениями; одобрение создаёт партнёра и шлёт
 * вход на почту заявки. Рассмотренные — свёрнутым списком ниже.
 */
export function PartnerApplications({ i18n, applications }: { i18n: I18n; applications: Application[] }) {
  const { t, f, locale } = i18n;
  const p = t.partnerProgram;
  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });
  const pending = applications.filter((a) => a.status === 'PENDING');
  const decided = applications.filter((a) => a.status !== 'PENDING');

  const fact = (label: string, value: React.ReactNode) => (
    <div className="flex flex-col gap-0.5">
      <dt className="label-micro">{label}</dt>
      <dd className="text-[13px] break-words">{value}</dd>
    </div>
  );

  return (
    <section id="applications" className="scroll-mt-24">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
        {p.appsTitle}
        {pending.length > 0 && <Badge tone="warn">{pending.length}</Badge>}
      </h2>

      {pending.length === 0 ? (
        <p className="rounded-card border border-dashed border-line px-4 py-4 text-[13px] text-ink-muted">{p.appsEmpty}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {pending.map((a) => (
            <Card key={a.id}>
              <CardBody>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[16px] font-semibold">{a.legal_name}</p>
                    <p className="text-[12px] text-ink-muted">
                      {a.kind === 'COMPANY' ? p.appsKindCompany : p.appsKindIndividual} · {region.of(a.country) ?? a.country} ·{' '}
                      {p.appsReceived} {f.dateTime(a.created_at)}
                    </p>
                  </div>
                  <Badge tone="warn">{p.appsNew}</Badge>
                </div>

                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {a.business_id && fact(p.fieldBusinessId, <span className="font-mono">{a.business_id}</span>)}
                  {a.vat_number && fact(p.fieldVatNumber, <span className="font-mono">{a.vat_number}</span>)}
                  {a.invoicing_service && fact(p.fieldInvoicing, a.invoicing_service)}
                  {fact(
                    p.fieldContact,
                    <>
                      {a.contact_name} ·{' '}
                      <a href={`mailto:${a.email}`} className="text-accent underline">
                        {a.email}
                      </a>
                      {a.phone && <> · {a.phone}</>}
                    </>,
                  )}
                  {a.website &&
                    fact(
                      p.fieldWebsite,
                      <a href={a.website} target="_blank" rel="noopener noreferrer nofollow" className="text-accent underline">
                        {a.website}
                      </a>,
                    )}
                  {fact(p.fieldMarkets, a.markets)}
                  {a.parent_code && fact(t.partnerSub.appsParent, <span className="font-mono">{a.parent_code}</span>)}
                </dl>
                <div className="mt-3 flex flex-col gap-3">
                  {fact(p.fieldAbout, <span className="whitespace-pre-wrap">{a.about}</span>)}
                  {fact(p.fieldOffer, <span className="whitespace-pre-wrap">{a.offer}</span>)}
                </div>

                <div className="mt-5 grid gap-4 border-t border-line pt-4 lg:grid-cols-[1fr_auto]">
                  <form action={reviewPartnerApplicationAction} className="grid gap-3 sm:grid-cols-4">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="application_id" value={a.id} />
                    <input type="hidden" name="decision" value="approve" />
                    <label className="flex flex-col gap-1 text-[13px]">
                      <span className="label-micro">{p.fieldCode}</span>
                      <input name="code" required pattern="[A-Za-z0-9]{3,20}" maxLength={20} defaultValue={suggestCode(a.legal_name)} className={`${input} font-mono uppercase`} />
                    </label>
                    <label className="flex flex-col gap-1 text-[13px]">
                      <span className="label-micro">{p.fieldRate}</span>
                      <input name="commission_percent" required inputMode="decimal" defaultValue="20" className={input} />
                    </label>
                    <label className="flex flex-col gap-1 text-[13px]">
                      <span className="label-micro">{p.fieldMonths}</span>
                      <input name="commission_months" required inputMode="numeric" defaultValue="12" className={input} />
                    </label>
                    <label className="flex flex-col gap-1 text-[13px]">
                      <span className="label-micro">{p.appsNote}</span>
                      <input name="note" maxLength={2000} className={input} />
                    </label>
                    <Button type="submit" variant="primary" size="sm" className="sm:col-span-4 sm:justify-self-start">
                      {p.appsApprove}
                    </Button>
                  </form>
                  <form action={reviewPartnerApplicationAction} className="flex flex-col gap-2 lg:w-64">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="application_id" value={a.id} />
                    <input type="hidden" name="decision" value="reject" />
                    <label className="flex flex-col gap-1 text-[13px]">
                      <span className="label-micro">{p.appsNote}</span>
                      <input name="note" maxLength={2000} className={input} />
                    </label>
                    <Button type="submit" variant="danger" size="sm">
                      {p.appsReject}
                    </Button>
                  </form>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {decided.length > 0 && (
        <details className="mt-4 rounded-card border border-line bg-surface px-4 py-3">
          <summary className="cursor-pointer text-[13px] font-semibold">
            {p.appsDecided} · {decided.length}
          </summary>
          <ul className="mt-3 flex flex-col divide-y divide-line">
            {decided.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[13px]">
                <span>
                  <span className="font-semibold">{a.legal_name}</span> · {a.email} · {f.date(a.created_at)}
                  {a.review_note && <span className="text-ink-muted"> · {a.review_note}</span>}
                </span>
                <span className="flex items-center gap-3">
                  <Badge tone={a.status === 'APPROVED' ? 'live' : 'neutral'}>{a.status === 'APPROVED' ? p.appsApproved : p.appsRejected}</Badge>
                  {a.partner_id && (
                    <Link href={`/${locale}/admin/partners/${a.partner_id}`} className="font-semibold text-accent hover:underline">
                      {p.appsOpenPartner}
                    </Link>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
