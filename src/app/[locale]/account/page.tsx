import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { CabinetShell } from '@/components/layout/CabinetShell';
import { LocaleSwitch } from '@/components/layout/LocaleSwitch';
import { Badge, Card, CardBody, Kv, Mono } from '@/components/ui';
import { companyStatusTone } from '@/components/ui/tone';
import { noAccessPath, signInPath } from '@/lib/auth/paths';
import { getViewer } from '@/lib/auth/viewer';
import { isLocale } from '@/lib/i18n';
import { lookupCompany } from '@/lib/registry/prh';
import { RequisitesForm } from '../requisites/form';
import { companyHasRole, companyRoles } from '@/lib/companies/roles';
import { createClient } from '@/lib/supabase/server';
import { ChangePasswordForm } from './form';
import { MembersPanel } from './MembersPanel';
import { ClosurePanel } from './ClosurePanel';
import { WasteRegistrationsForm } from './WasteRegistrationsForm';
import { CurrencyForm } from './CurrencyForm';
import { InvoicingForm } from './InvoicingForm';
import { NewOrdersEmailForm } from './NewOrdersEmailForm';
import { InvoiceTermsPanel } from './InvoiceTermsPanel';
import { ForwarderPanel } from './ForwarderPanel';
import { ShipperDocumentsPanel } from './ShipperDocumentsPanel';
import { OrderInboxSettings } from '@/components/domain/OrderInboxAddress';
import { loadInboxAddress } from '@/lib/inbound/load';
import { ExchangeConnections } from '@/components/domain/ExchangeConnections';
import type { ExchangeRow } from '@/lib/exchanges/model';
import { SHIPPER_DOC_KINDS } from '@/lib/shipper-docs/model';
import { loadForwarderState } from '@/lib/forwarders/status';
import { loadOwnDocsGate } from '@/lib/forwarders/docsGateServer';
import { ForwarderDocsBanner } from '@/components/domain/ForwarderDocsBanner';
import { ShipperTrustDetails } from '@/components/domain/ShipperTrust';
import { loadCompanyTrust } from '@/lib/trust/status';
import { parseRegistrations } from '@/lib/waste/registrations';
import { getViewerI18n } from '@/lib/i18n/viewer';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.account.title };
}

/**
 * Свои данные: доступ человека и реквизиты его компании.
 *
 * Раньше это были две страницы — «Oma tili» с паролем и «Yritystiedot» с
 * IBAN, каждая со своей ссылкой в шапке. Разделяло их рассуждение, что
 * пароль личный, а счёт бухгалтерский. На практике и то и другое правит
 * один и тот же человек и по одному поводу: «поправить свои данные». Две
 * ссылки заставляли гадать, за какой из них лежит нужное поле.
 *
 * Порядок обратный прежнему приоритету: реквизиты выше пароля. Пароль
 * меняют раз в год, счёт и адрес — когда меняется банк или офис, и
 * приходят сюда обычно за ними.
 *
 * Раздел общий для всех трёх ролей. У оператора компании нет, поэтому
 * вторая половина у него просто отсутствует.
 */
export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ closure?: string }>;
}) {
  const { locale } = await params;
  const { closure: closureNotice } = await searchParams;
  if (!isLocale(locale)) notFound();

  const viewer = await getViewer();
  if (viewer.status === 'guest') redirect(signInPath(locale, `/${locale}/account`));
  if (viewer.status === 'mfa' && viewer.step === 'code') redirect(signInPath(locale, `/${locale}/account`));

  const { t, f } = await getViewerI18n(locale);

  /*
   * Двухэтапный вход и последние входы (6.11.2026). Дата подключения —
   * из факторов Supabase; устройства — свои строки sign_in_devices.
   */
  const security = viewer.status === 'ready' || viewer.status === 'mfa';
  const sessionClient = await createClient();
  const devices = security
    ? await sessionClient
        .from('sign_in_devices')
        .select('id, label, country, last_seen')
        .order('last_seen', { ascending: false })
        .limit(5)
        .then((r) => r.data ?? [])
    : [];
  /* Двухэтапный вход убран 09.11.2026 — остался список устройств входа. */
  const twoStepCard = security && devices.length > 0 && (
    <Card id="two-step" className="scroll-mt-24">
      <CardBody className="flex flex-col gap-5">
        {devices.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="label-micro">{t.twoStep.devicesTitle}</h3>
            <ul className="flex flex-col gap-1 text-[13px]">
              {devices.map((d) => (
                <li key={d.id} className="flex flex-wrap gap-x-2 text-ink-muted">
                  <span className="text-ink">{d.label}</span>
                  {d.country && <span>{d.country}</span>}
                  <span className="text-ink-dim">{t.twoStep.lastSeen.replace('{date}', f.dateTime(d.last_seen))}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-ink-faint">{t.twoStep.devicesHint}</p>
          </div>
        )}
      </CardBody>
    </Card>
  );

  /* Оператор без двухэтапного входа: здесь только подключение, остальное после. */
  if (viewer.status === 'mfa') {
    return (
      <>
        <nav className="mx-auto flex w-full max-w-2xl items-center justify-end gap-4 px-5 pt-8">
          <LocaleSwitch current={locale} />
        </nav>
        <main className="cab-page cab-page--narrow">
          <h1 className="page-title">{t.account.title}</h1>
          <div className="mt-6 flex flex-col gap-4">{twoStepCard}</div>
        </main>
      </>
    );
  }

  /* Отклонённой компании тут править нечего — реквизиты ей не помогут. */
  const company =
    viewer.status === 'ready' && viewer.company?.status !== 'REJECTED' ? viewer.company : null;

  /* Своего названия или адреса ещё нет — подставляем из реестра PRH (финская компания). */
  const registry =
    company && (!company.legal_street || !company.legal_name) && company.business_id && (company.country ?? 'FI') === 'FI'
      ? await lookupCompany(company.business_id)
      : null;
  const prefill = registry ? { name: registry.name, ...(registry.address ?? { street: '', postalCode: '', city: '' }) } : null;

  /*
   * Люди компании. У оператора компании нет; до миграции функции тоже
   * нет — тогда раздела просто не видно.
   */
  const [{ data: members }, { data: twoStepIds }] =
    viewer.status === 'ready' && company
      ? await Promise.all([sessionClient.rpc('company_members'), sessionClient.rpc('two_step_users', {})])
      : [{ data: null }, { data: null }];
  const isOwner = viewer.status === 'ready' && viewer.profile.member_kind !== 'DISPATCHER';

  /*
   * Заказчик: экспедитор или грузовладелец и полис экспедитора для
   * договора напрямую с перевозчиком (6.11.2026). Последние загруженные
   * документы — в любом статусе: экспедитор должен видеть и отказ.
   * Там же документы заказчика — выписка, налоги, право подписи.
   */
  const shipper = company && companyHasRole(company, 'SHIPPER') && company.status === 'ACTIVE' && !company.client_of ? company : null;
  const [forwarder, forwarderDocs] = shipper
    ? await Promise.all([
        loadForwarderState(),
        (await createClient())
          .from('company_documents')
          .select('*')
          .in('kind', ['FORWARDER_INSURANCE', 'FORWARDER_LICENSE', ...SHIPPER_DOC_KINDS])
          .order('uploaded_at', { ascending: false })
          .limit(40)
          .then((r) => r.data ?? []),
      ])
    : [null, []];
  /* Что видят о заказчике перевозчики в прямом режиме — та же сводка, без имён отметивших. */
  const trust = shipper ? await loadCompanyTrust() : null;
  /* Экспедитор, не подтверждённый реестром: выписка и полис нужны до публикации (11.11.2026). */
  const docsGate = shipper ? await loadOwnDocsGate() : null;
  /* Адрес пересылки заказов (6.11.2026): только когда приём писем настроен. */
  const orderInbox = company && company.status === 'ACTIVE' && !company.client_of ? await loadInboxAddress() : null;
  /* Подключённые биржи (7.11.2026): работающим компаниям, не клиентам перевозчика. До миграции таблицы нет — блок не показывается. */
  const exchangeKind = company && company.status === 'ACTIVE' && !company.client_of && (company.kind === 'CARRIER' || company.kind === 'SHIPPER') ? company.kind : null;
  const exchanges = exchangeKind
    ? await (await createClient())
        .from('exchange_connections')
        .select('provider, status, external_account')
        .then((r) => (r.error ? null : ((r.data ?? []) as ExchangeRow[])))
    : null;

  /* Условия счёта с контрагентами (17.11.2026): у кого есть заказы — тем и согласовывать. */
  const invoiceTerms =
    company && company.status === 'ACTIVE' && !company.client_of && (company.kind === 'CARRIER' || company.kind === 'SHIPPER')
      ? await (await createClient()).rpc('invoice_counterparties').then((r) => (r.error ? null : (r.data ?? [])))
      : null;

  const content = (
    <main className="cab-page cab-page--narrow">
      <h1 className="page-title">{t.account.title}</h1>

      <div className="mt-6 flex flex-col gap-4">
        <Card>
          <CardBody className="flex flex-col gap-1.5">
            <Kv k={t.company.email} v={<Mono>{viewer.email}</Mono>} />
            {viewer.status === 'ready' && (
              <>
                <Kv
                  k={t.cabinet.yourRole}
                  v={
                    viewer.company && !isOwner
                      ? `${t.role[viewer.role]} · ${t.members.dispatcher}`
                      : t.role[viewer.role]
                  }
                />
                {viewer.company && <Kv k={t.cabinet.company} v={viewer.company.name} />}
              </>
            )}
          </CardBody>
        </Card>

        {company && (
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[15px] font-semibold tracking-tight">{t.requisites.title}</h2>
              <Badge tone={companyStatusTone[company.status]}>
                {t.companyStatus[company.status]}
              </Badge>
            </div>
            <p className="max-w-xl text-[13px] leading-relaxed text-ink-muted">
              {company.status === 'ACTIVE'
                ? t.requisites.alreadyActive
                : company.kind === 'CARRIER'
                  ? t.requisites.subtitleCarrier
                  : t.requisites.subtitleShipper}
            </p>

            <RequisitesForm company={company} prefill={prefill} />
          </section>
        )}

        {/* Рабочая валюта компании (5.11.2026): деньги RAHTIS остаются в евро. */}
        {company && company.status === 'ACTIVE' && (company.kind === 'CARRIER' || company.kind === 'SHIPPER') && (
          <CurrencyForm currency={company.currency} kind={company.kind} canEdit={isOwner} />
        )}

        {/* Недельный счёт заказчику от имени перевозчика (17.11.2026). */}
        {company && company.status === 'ACTIVE' && companyHasRole(company, 'CARRIER') && (
          <InvoicingForm enabled={company.weekly_invoicing} from={company.weekly_invoicing_from} canEdit={isOwner} />
        )}

        {/* Новые заказы стола письмом-сводкой (25.11.2026); в кабинет они приходят всегда. */}
        {company && company.status === 'ACTIVE' && companyHasRole(company, 'CARRIER') && !company.client_of && (
          <NewOrdersEmailForm enabled={company.notify_new_orders_email} />
        )}

        {invoiceTerms && <InvoiceTermsPanel rows={invoiceTerms} canEdit={isOwner} />}

        {orderInbox && <OrderInboxSettings address={orderInbox.address} senders={orderInbox.senders} canManage={isOwner} />}

        {exchangeKind && exchanges && <ExchangeConnections rows={exchanges} kind={exchangeKind} />}

        {shipper && docsGate && (
          <div id="documents" className="scroll-mt-24">
            <ForwarderDocsBanner locale={locale} t={t} gate={docsGate} onDocuments />
          </div>
        )}

        {shipper && (
          <ForwarderPanel
            role={shipper.shipper_role ?? 'FORWARDER'}
            canEditRole={isOwner}
            status={forwarder?.status ?? null}
            insurance={forwarderDocs.find((d) => d.kind === 'FORWARDER_INSURANCE') ?? null}
            license={forwarderDocs.find((d) => d.kind === 'FORWARDER_LICENSE') ?? null}
            docsRequired={docsGate?.required ?? false}
          />
        )}

        {/* Документы заказчика: по желанию, у экспедитора и грузовладельца (6.11.2026). */}
        {shipper && (
          <ShipperDocumentsPanel
            country={shipper.country ?? null}
            documents={forwarderDocs.filter((d) => (SHIPPER_DOC_KINDS as readonly string[]).includes(d.kind))}
            required={docsGate?.required ? ['REGISTER_EXTRACT'] : []}
          />
        )}

        {trust && (
          <Card>
            <CardBody>
              <h2 className="text-[15px] font-semibold tracking-tight">{t.trust.ownTitle}</h2>
              <p className="mt-1 mb-4 max-w-xl text-[13px] leading-relaxed text-ink-muted">{t.trust.ownIntro}</p>
              <ShipperTrustDetails trust={trust} />
            </CardBody>
          </Card>
        )}

        {/* Регистрации перевозчика отходов — только у перевозчика, печатаются в документах на отходы. */}
        {company && companyHasRole(company, 'CARRIER') && company.status === 'ACTIVE' && (
          <WasteRegistrationsForm registrations={parseRegistrations(company.waste_registrations)} />
        )}

        {/*
          * Документы компании собраны в одном месте кабинета.
          *
          * Общие два лежат на витрине: их читают до регистрации. Свой
          * договор — здесь и только здесь: ставки, простой и сроки
          * оплаты касаются сторон, а не прохожих. У оператора этого
          * блока нет — он правит документы в разделе «Asiakirjat ja
          * versiot».
          */}
        {company && (
          <Card>
            <CardBody className="flex flex-col gap-3">
              <h2 className="text-[15px] font-semibold tracking-tight">
                {t.legal.ownDocuments}
              </h2>
              <div className="flex flex-col gap-2 text-[13px]">
                {/* Две роли — два договора (25.11.2026). */}
                {companyRoles(company).map((r) => (
                  <Link
                    key={r}
                    href={`/${locale}/${r === 'CARRIER' ? 'carrier' : 'shipper'}/terms`}
                    className="font-semibold text-accent hover:underline"
                  >
                    {r === 'CARRIER' ? t.legal.CARRIER_AGREEMENT : t.legal.SHIPPER_AGREEMENT}
                  </Link>
                ))}
                <Link
                  href={`/${locale}/${locale === 'fi' ? 'kayttoehdot' : 'terms'}`}
                  className="text-ink-muted hover:text-ink"
                >
                  {t.legal.TERMS}
                </Link>
                <Link
                  href={`/${locale}/${locale === 'fi' ? 'tietosuoja' : 'privacy'}`}
                  className="text-ink-muted hover:text-ink"
                >
                  {t.legal.PRIVACY}
                </Link>
              </div>
            </CardBody>
          </Card>
        )}

        {viewer.status === 'ready' && company && members && (
          <Card>
            <CardBody className="flex flex-col gap-4">
              <div>
                <h2 className="text-[15px] font-semibold tracking-tight">{t.members.title}</h2>
                {isOwner && <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">{t.members.hint}</p>}
              </div>

              <MembersPanel
                members={members}
                selfId={viewer.userId}
                canManage={isOwner}
                twoStep={(twoStepIds ?? []).map((r) => r.user_id)}
              />
            </CardBody>
          </Card>
        )}

        {twoStepCard}

        {/* Lopeta palvelun käyttö (26.11.2026): пожелание закончить пользование — видимой кнопкой. */}
        {viewer.status === 'ready' && company && !company.client_of && (
          <ClosurePanel locale={locale} canManage={isOwner} notice={closureNotice} />
        )}

        <Card>
          <CardBody className="flex flex-col gap-4">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">
                {t.account.passwordTitle}
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
                {t.account.passwordHint}
              </p>
            </div>

            <ChangePasswordForm />
          </CardBody>
        </Card>
      </div>
    </main>
  );

  /*
   * У вошедшего с ролью — каркас кабинета: раздел открывают из кабинета
   * и в кабинет же возвращаются. У пользователя без профиля роли нет —
   * ему остаётся прежняя минимальная шапка.
   */
  if (viewer.status === 'ready') {
    return (
      <CabinetShell locale={locale} role={viewer.role} company={viewer.company}>
        {content}
      </CabinetShell>
    );
  }

  return (
    <>
      <nav className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-5 pt-8">
        <Link href={noAccessPath(locale)} className="text-[13px] text-ink-muted hover:text-ink">
          ← {t.brand.operator}
        </Link>
        <LocaleSwitch current={locale} />
      </nav>
      {content}
    </>
  );
}
