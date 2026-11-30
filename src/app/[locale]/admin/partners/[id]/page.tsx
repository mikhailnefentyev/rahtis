import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Button, buttonClass, Card, CardBody, EmptyState, Mono, Table, TableFrame, Td, Th, Tr } from '@/components/ui';
import { PartnerHowItWorks, PartnerStatement } from '@/components/domain/PartnerStatement';
import { PartnerSubAgents } from '@/components/domain/PartnerSubAgents';
import { PartnerWork } from '@/components/domain/PartnerWork';
import { requireRole } from '@/lib/auth/guard';
import { getI18n, isLocale } from '@/lib/i18n';
import {
  deletePartnerPayoutAction,
  invitePartnerMemberAction,
  recordPartnerPayoutAction,
  removePartnerMemberAction,
  setCompanyPartnerAction,
  setPartnerParentAction,
} from '@/lib/partnerProgram/actions';
import { loadPartnerData } from '@/lib/partnerProgram/load';
import { loadPartnerWork } from '@/lib/partnerProgram/work';
import { setPartnerTargetsAction } from '@/lib/partnerProgram/workActions';
import { createClient } from '@/lib/supabase/server';
import { PartnerForm } from '../PartnerForm';

const input = 'rounded-control border border-line bg-sunken px-3 py-2 text-[13px] text-ink';

/**
 * Карточка партнёра у оператора (26.11.2026): условия, входы, привязанные
 * компании (поставить и снять), выплаты (записать и удалить ошибочную) и
 * та же выписка, что видит партнёр. Все действия — видимыми кнопками.
 */
export default async function AdminPartnerPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !/^[0-9a-f-]{36}$/.test(id)) notFound();

  await requireRole(locale, 'ADMIN');
  const [i18n, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const { t, f } = i18n;
  const p = t.partnerProgram;

  const { data: partner } = await supabase.from('partners').select('*').eq('id', id).maybeSingle();
  if (!partner) notFound();

  const [data, { data: members }, { data: payoutRows }, { data: candidates }, { data: history }, work] = await Promise.all([
    loadPartnerData(supabase, id),
    supabase.from('partner_members').select('user_id, email, invited_at').eq('partner_id', id).order('invited_at'),
    supabase
      .from('partner_payouts')
      .select('id, amount_cents, partner_invoice_number, paid_on, note')
      .eq('partner_id', id)
      .order('paid_on', { ascending: false }),
    /* Кого можно привязать: живые компании без партнёра, кроме тестовых и клиентов перевозчиков. */
    supabase
      .from('companies')
      .select('id, name, country')
      .is('partner_id', null)
      .is('client_of', null)
      .eq('is_test', false)
      .in('status', ['APPROVED', 'ACTIVE'])
      .neq('kind', 'ADMIN')
      .order('name')
      .limit(500),
    supabase
      .from('partner_attributions')
      .select('id, company_id, partner_id, previous_partner_id, source, note, changed_at')
      .or(`partner_id.eq.${id},previous_partner_id.eq.${id}`)
      .order('changed_at', { ascending: false })
      .limit(30),
    /* Журнал работы и выполнение плана (30.11.2026). */
    loadPartnerWork(supabase, id),
  ]);
  /* Кандидаты в главные представители: все, кроме самого партнёра и его подагентов. */
  const { data: others } = await supabase.from('partners').select('id, legal_name, code, parent_partner_id').neq('id', id).order('legal_name');
  const parents = (others ?? []).filter((o) => o.parent_partner_id !== id);
  const s = t.partnerSub;
  const w = t.partnerWork;

  const attributed = (data?.clients ?? []).filter((c) => c.attributed_at);
  const names = new Map((data?.clients ?? []).map((c) => [c.company_id, c.name]));

  return (
    /* cab-page — отступы от краёв, как у остальных разделов (проверка вёрстки 30.11.2026). */
    <main className="cab-page cab-page--wide flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href={`/${locale}/admin/partners`} className="text-[13px] text-accent hover:underline">
            ← {p.adminTitle}
          </Link>
          <h1 className="mt-1 flex flex-wrap items-center gap-2 text-xl font-semibold tracking-tight">
            {partner.legal_name}
            <Mono className="text-[13px] text-ink-muted">{partner.code}</Mono>
            <Badge tone={partner.active ? 'live' : 'neutral'}>{partner.active ? p.active : p.inactiveBadge}</Badge>
          </h1>
        </div>
        <a href={`/${locale}/partner/export?partner=${partner.id}`} className={buttonClass({ size: 'sm' })} download>
          {p.exportCsv}
        </a>
      </header>

      {/* План на месяц и журнал работы партнёра (30.11.2026). */}
      <Card>
        <CardBody>
          <h2 className="text-[15px] font-semibold tracking-tight">{w.targetsTitle}</h2>
          <p className="mt-1 text-[13px] text-ink-muted">{w.targetsHint}</p>
          <form action={setPartnerTargetsAction} className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="partner_id" value={partner.id} />
            {(
              [
                ['target_offers', w.kpiOffers, partner.target_offers],
                ['target_meetings', w.kpiMeetings, partner.target_meetings],
                ['target_companies', w.kpiCompanies, partner.target_companies],
                ['target_vehicles', w.kpiVehicles, partner.target_vehicles],
              ] as const
            ).map(([name, text, value]) => (
              <label key={name} className="flex flex-col gap-1 text-[13px]">
                <span className="label-micro">{text}</span>
                <input name={name} inputMode="numeric" pattern="[0-9]*" maxLength={6} defaultValue={value ?? ''} className={input} />
              </label>
            ))}
            <Button type="submit" variant="primary" size="sm" className="self-end">
              {w.targetsSave}
            </Button>
          </form>
        </CardBody>
      </Card>

      {work && <PartnerWork i18n={i18n} work={work} editable={false} />}

      {/* Главный представитель и подагенты (30.11.2026). */}
      <Card>
        <CardBody>
          <h2 className="text-[15px] font-semibold tracking-tight">{s.adminParentTitle}</h2>
          <p className="mt-1 text-[13px] text-ink-muted">{s.adminParentHint}</p>
          <form action={setPartnerParentAction} className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr_auto]">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="partner_id" value={partner.id} />
            <label className="flex flex-col gap-1 text-[13px]">
              <span className="label-micro">{s.adminParentTitle}</span>
              <select name="parent_id" defaultValue={partner.parent_partner_id ?? ''} className={input}>
                <option value="">{s.adminParentNone}</option>
                {parents.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.legal_name} · {o.code}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[13px]">
              <span className="label-micro">{s.adminOverride}</span>
              <input name="override_percent" inputMode="decimal" defaultValue={String(partner.override_bps / 100)} className={input} />
            </label>
            <Button type="submit" variant="primary" size="sm" className="self-end">
              {s.adminParentSave}
            </Button>
          </form>
        </CardBody>
      </Card>

      {data && <PartnerSubAgents i18n={i18n} subs={data.subPartners} />}

      <section>
        <h2 className="label-micro mb-3">{p.adminTerms}</h2>
        <PartnerForm i18n={i18n} partner={partner} />
      </section>

      <section>
        <h2 className="label-micro mb-3">{p.membersTitle}</h2>
        <Card>
          <CardBody className="flex flex-col gap-4">
            <p className="max-w-2xl text-[13px] leading-relaxed text-ink-muted">{p.membersHint}</p>
            {(members ?? []).length === 0 ? (
              <p className="text-[13px] text-ink-faint">{p.noMembers}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {(members ?? []).map((member) => (
                  <li key={member.user_id} className="flex flex-wrap items-center gap-3 text-[13px]">
                    <Mono>{member.email}</Mono>
                    <span className="text-ink-faint">{f.date(member.invited_at)}</span>
                    <form action={invitePartnerMemberAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="partner_id" value={partner.id} />
                      <input type="hidden" name="email" value={member.email} />
                      <Button type="submit" size="sm">
                        {p.resendInvite}
                      </Button>
                    </form>
                    <form action={removePartnerMemberAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="partner_id" value={partner.id} />
                      <input type="hidden" name="user_id" value={member.user_id} />
                      <Button type="submit" size="sm" variant="danger">
                        {p.removeMember}
                      </Button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <form action={invitePartnerMemberAction} className="flex flex-wrap items-end gap-2 border-t border-line pt-3">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="partner_id" value={partner.id} />
              <label className="flex flex-col gap-1 text-[13px]">
                <span className="label-micro">{p.inviteEmail}</span>
                <input name="email" type="email" required className={`${input} w-72 max-w-full`} placeholder={partner.billing_email} />
              </label>
              <Button type="submit" size="sm" variant="primary">
                {p.invite}
              </Button>
            </form>
          </CardBody>
        </Card>
      </section>

      <section>
        <h2 className="label-micro mb-3">{p.attributedTitle}</h2>
        <div className="flex flex-col gap-4">
          <TableFrame>
            {attributed.length === 0 ? (
              <div className="p-4">
                <EmptyState title={p.noClients} />
              </div>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>{p.colCompany}</Th>
                    <Th>{p.colStatus}</Th>
                    <Th>{p.colAttributed}</Th>
                    <Th />
                  </tr>
                </thead>
                <tbody>
                  {attributed.map((c) => (
                    <Tr key={c.company_id}>
                      <Td>
                        <Link href={`/${locale}/admin/company/${c.company_id}`} className="font-semibold text-accent hover:underline">
                          {c.name}
                        </Link>
                      </Td>
                      <Td>{p.status[c.status as keyof typeof p.status] ?? c.status}</Td>
                      <Td mono>{c.attributed_at ? f.date(c.attributed_at) : '—'}</Td>
                      <Td>
                        <form action={setCompanyPartnerAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="company_id" value={c.company_id} />
                          <input type="hidden" name="partner_id" value="" />
                          <input type="hidden" name="previous_partner_id" value={partner.id} />
                          <Button type="submit" size="sm" variant="danger">
                            {p.companyClear}
                          </Button>
                        </form>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </TableFrame>

          <Card>
            <CardBody>
              <form action={setCompanyPartnerAction} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="partner_id" value={partner.id} />
                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="label-micro">{p.attachCompany}</span>
                  <select name="company_id" required className={`${input} w-72 max-w-full`} defaultValue="">
                    <option value="" disabled>
                      —
                    </option>
                    {(candidates ?? []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.country})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="label-micro">{p.companyNote}</span>
                  <input name="note" maxLength={1000} className={`${input} w-72 max-w-full`} />
                </label>
                <Button type="submit" size="sm" variant="primary">
                  {p.attachButton}
                </Button>
              </form>
              <p className="mt-2 max-w-2xl text-xs text-ink-faint">{p.attachHint}</p>
            </CardBody>
          </Card>

          {(history ?? []).length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="label-micro">{p.companyHistory}</span>
              {(history ?? []).map((h) => (
                <p key={h.id} className="text-[13px]">
                  <Mono className="text-ink-dim">{f.date(h.changed_at)}</Mono>{' '}
                  <span className="font-semibold">
                    {h.partner_id === partner.id ? '+' : '−'} {names.get(h.company_id) ?? h.company_id.slice(0, 8)}
                  </span>{' '}
                  <span className="text-ink-muted">
                    · {h.source === 'APPLICATION' ? p.sourceApplication : p.sourceOperator}
                    {h.note ? ` · ${h.note}` : ''}
                  </span>
                </p>
              ))}
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="label-micro mb-3">{p.payoutRecordTitle}</h2>
        <div className="flex flex-col gap-4">
          <Card>
            <CardBody>
              <form action={recordPartnerPayoutAction} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="partner_id" value={partner.id} />
                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="label-micro">{p.payoutAmount}</span>
                  <input
                    name="amount"
                    required
                    inputMode="decimal"
                    defaultValue={data && data.balance.balance_cents > 0 ? (data.balance.balance_cents / 100).toFixed(2) : ''}
                    className={`${input} w-32 font-mono`}
                  />
                </label>
                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="label-micro">{p.payoutInvoice}</span>
                  <input name="invoice_number" required maxLength={60} className={`${input} w-48 font-mono`} />
                </label>
                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="label-micro">{p.payoutDate}</span>
                  <input name="paid_on" type="date" required className={input} />
                </label>
                <label className="flex flex-col gap-1 text-[13px]">
                  <span className="label-micro">{p.companyNote}</span>
                  <input name="note" maxLength={1000} className={`${input} w-56 max-w-full`} />
                </label>
                <Button type="submit" size="sm" variant="primary">
                  {p.payoutRecord}
                </Button>
              </form>
            </CardBody>
          </Card>

          {(payoutRows ?? []).length > 0 && (
            <TableFrame caption={p.payoutsTitle}>
              <Table>
                <thead>
                  <tr>
                    <Th>{p.colPaidOn}</Th>
                    <Th>{p.colInvoice}</Th>
                    <Th numeric>{p.colAmount}</Th>
                    <Th>{p.companyNote}</Th>
                    <Th />
                  </tr>
                </thead>
                <tbody>
                  {(payoutRows ?? []).map((o) => (
                    <Tr key={o.id}>
                      <Td mono>{f.date(o.paid_on)}</Td>
                      <Td mono>{o.partner_invoice_number}</Td>
                      <Td numeric>{f.eur(o.amount_cents)}</Td>
                      <Td className="whitespace-normal text-ink-muted">{o.note ?? ''}</Td>
                      <Td>
                        <form action={deletePartnerPayoutAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="partner_id" value={partner.id} />
                          <input type="hidden" name="payout_id" value={o.id} />
                          <Button type="submit" size="sm" variant="danger">
                            {p.payoutDelete}
                          </Button>
                        </form>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableFrame>
          )}
        </div>
      </section>

      <section>
        <h2 className="label-micro mb-3">{p.statementTitle}</h2>
        <div className="flex flex-col gap-6">
          <PartnerHowItWorks i18n={i18n} bps={partner.commission_bps} months={partner.commission_months} />
          {data ? (
            <PartnerStatement i18n={i18n} data={data} companyHref={(companyId) => `/${locale}/admin/company/${companyId}`} />
          ) : (
            <p className="text-[13px] text-danger">{t.error.generic}</p>
          )}
        </div>
      </section>
    </main>
  );
}
