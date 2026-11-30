import { notFound } from 'next/navigation';
import { buttonClass, Card, CardBody, Kv, Mono } from '@/components/ui';
import { PartnerHowItWorks, PartnerStatement } from '@/components/domain/PartnerStatement';
import { PartnerSubAgents } from '@/components/domain/PartnerSubAgents';
import { PartnerWork } from '@/components/domain/PartnerWork';
import { requirePartner } from '@/lib/auth/guard';
import { APP, siteUrl } from '@/lib/config';
import { getI18n, isLocale } from '@/lib/i18n';
import { loadPartnerData, partnerLink } from '@/lib/partnerProgram/load';
import { loadPartnerWork } from '@/lib/partnerProgram/work';
import { createClient } from '@/lib/supabase/server';
import { CopyValue } from './CopyValue';

/**
 * Кабинет партнёра (26.11.2026): ссылка и код с кнопкой «Копировать»,
 * как считается комиссия, клиенты, итоги по кварталам и месяцам,
 * платежи, выплаты, баланс и выгрузка CSV. Всё читает база функциями
 * public.partner_* — только своего партнёра.
 */
export default async function PartnerPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  const { locale } = await params;
  const { edit } = await searchParams;
  if (!isLocale(locale)) notFound();

  await requirePartner(locale);
  const [i18n, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const { t, m, f } = i18n;
  const p = t.partnerProgram;

  /* Журнал работы и план на месяц (30.11.2026). */
  const [data, work] = await Promise.all([loadPartnerData(supabase, null), loadPartnerWork(supabase, null)]);
  if (!data) {
    return (
      <Card stripe="danger">
        <CardBody>
          <p className="text-[13px]">{t.error.generic}</p>
        </CardBody>
      </Card>
    );
  }

  const { partner } = data;
  const link = partnerLink(siteUrl(), locale, partner.code);
  const op = APP.operator;
  const due = Math.max(data.balance.balance_cents, 0);

  return (
    /* cab-page — отступы от краёв, как у остальных разделов (проверка вёрстки 30.11.2026). */
    <main className="cab-page cab-page--wide flex flex-col gap-6">
      <header>
        <p className="label-micro">{p.roleLabel}</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">{partner.legal_name}</h1>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{p.intro}</p>
      </header>

      {!partner.active && (
        <Card stripe="warn">
          <CardBody>
            <p className="text-[13px] leading-relaxed">{p.inactive}</p>
          </CardBody>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
        <Card className="bg-gradient-to-br from-accent-wash to-surface shadow-sm">
          <CardBody className="flex flex-col gap-4">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">{p.linkTitle}</h2>
              <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-ink-muted">{p.linkHint}</p>
            </div>
            <CopyValue value={link} copyLabel={p.copyLink} copiedLabel={p.copied} />
            <div className="flex flex-col gap-1.5">
              <span className="label-micro">{p.codeLabel}</span>
              <CopyValue value={partner.code} copyLabel={p.copyCode} copiedLabel={p.copied} />
            </div>
          </CardBody>
        </Card>

        <PartnerHowItWorks i18n={i18n} bps={partner.commission_bps} months={partner.commission_months} />
      </div>

      {work && <PartnerWork i18n={i18n} work={work} editable editId={typeof edit === 'string' ? edit : null} />}

      {/* Подагенты и ссылка для их набора (30.11.2026). */}
      <PartnerSubAgents
        i18n={i18n}
        subs={data.subPartners}
        link={
          <CopyValue
            value={`${siteUrl().replace(/\/$/, '')}/${locale}/partner-program?ref=${encodeURIComponent(partner.code)}`}
            copyLabel={p.copyLink}
            copiedLabel={p.copied}
          />
        }
      />

      <Card>
        <CardBody className="flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">{p.statementTitle}</h2>
              <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-ink-muted">
                {due > 0 ? m('partnerProgram.statementDue', { amount: f.eur(due) }) : p.statementNothing}
              </p>
            </div>
            <a href={`/${locale}/partner/export`} className={buttonClass({ variant: 'primary', size: 'sm' })} download>
              {p.exportCsv}
            </a>
          </div>
          <div className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            <Kv k={p.invoiceTo} v={op.legalName} />
            <Kv k={t.cabinet.businessId} v={<Mono>{op.businessId}</Mono>} />
            <Kv k={t.company.vatNumber} v={<Mono>{`FI${op.businessId.replace('-', '')}`}</Mono>} />
            <Kv k={p.invoiceAddress} v={`${op.address}, Finland`} />
            <Kv k={p.invoiceEmail} v={<Mono>{op.email}</Mono>} />
          </div>
        </CardBody>
      </Card>

      <PartnerStatement i18n={i18n} data={data} />
    </main>
  );
}
