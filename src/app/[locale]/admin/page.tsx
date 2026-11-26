import Link from 'next/link';
import { registryLink } from '@/lib/country';
import { notFound } from 'next/navigation';
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  Input,
  Mono,
  Stat,
  StatRow,
  Table,
  TableFrame,
  Td,
  Th,
  Tr,
} from '@/components/ui';
import { AdminError } from '@/components/layout/AdminError';
import { companyStatusTone, orderStatusTone } from '@/components/ui/tone';
import { requireRole } from '@/lib/auth/guard';
import {
  deleteCompanyAction,
  freezeCompanyAction,
  resendInviteAction,
  unfreezeCompanyAction,
} from '@/lib/companies/actions';
import { daysUntil } from '@/lib/dates';
import { AgentChat } from '@/components/domain/AgentChat';
import { getI18n, isLocale } from '@/lib/i18n';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { handleSupportAction } from '@/lib/support/actions';
import { ApplicationCard } from './ApplicationCard';
import { loadDocsGates } from '@/lib/forwarders/docsGateServer';
import { DeleteOrderButton } from './DeleteOrderButton';
import { NoticeForm } from './NoticeForm';
import { SaleVehicleCard } from './SaleVehicleCard';
import { VehicleCard } from './VehicleCard';
import { ForwarderReview, type ReviewDocument } from './forwarders/ForwarderReview';
import { SHIPPER_DOC_KINDS } from '@/lib/shipper-docs/model';
import { ReconciliationNotice } from './ReconciliationNotice';

/**
 * Пульт оператора: очередь заявок и последние решения.
 *
 * Данные читаются под сессией администратора. RLS отдаёт ему все компании,
 * секретный ключ здесь не нужен — он вступает в дело только там, где нужен
 * Admin API авторизации, то есть при отправке приглашения.
 */
export default async function AdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  await requireRole(locale, 'ADMIN');

  const { error: failure } = await searchParams;

  const [{ t, m, f }, supabase] = await Promise.all([getI18n(locale), createClient()]);

  const [
    { data: pending },
    { data: decided },
    { data: roster },
    { data: profiles },
    { data: questions },
    { data: pendingVehicles },
    { data: attention },
    { data: withoutOffers },
  ] = await Promise.all([
    supabase
      .from('companies')
      .select('*')
      .eq('status', 'PENDING')
      .is('client_of', null)
      .order('created_at', { ascending: true }),
    supabase
      .from('companies')
      .select('*')
      .neq('status', 'PENDING')
      /* Клиенты перевозчиков — справочник для своих рейсов, а не участники платформы. */
      .is('client_of', null)
      .order('updated_at', { ascending: false })
      .limit(20),
    /*
     * Все решённые компании — лёгкой выборкой, для счётчиков и списка
     * адресатов. Раньше и то и другое считалось по двадцати последним
     * строкам таблицы ниже: при 32 компаниях счётчики показывали 9 и 11
     * вместо 14 и 18, а компании постарше нельзя было выбрать адресатом
     * (прогон 12.10.2026).
     */
    supabase
      .from('companies')
      .select('id, name, kind, status, frozen_at')
      .neq('status', 'PENDING')
      .is('client_of', null)
      .order('name')
      .limit(5000),
    supabase.from('profiles').select('company_id').not('company_id', 'is', null),
    supabase
      .from('support_messages')
      .select('id, created_at, company_id, role, from_email, subject, body, handled_at')
      .is('handled_at', null)
      .order('created_at', { ascending: false })
      .limit(30),
    /*
     * Связь с компанией составная, поэтому имя внешнего ключа указано
     * явно: без подсказки PostgREST выбирает связь сам.
     */
    supabase
      .from('vehicles')
      .select('*, company:companies!vehicles_company_fk(name)')
      .eq('access', 'PENDING')
      .order('submitted_at', { ascending: true }),
    supabase.rpc('documents_needing_attention', { p_within_days: 30 }),
    /* Заказы на столе дольше получаса без откликов — сигнал оператору. */
    supabase.rpc('admin_orders_without_offers'),
  ]);

  /*
   * Заказы, которые база вообще разрешает стереть: черновики, висящие на
   * столе и снятые, ни разу не попавшие в счёт. Выполненные и идущие сюда
   * не попадают по определению — их не удаляет никто и ничем.
   *
   * Наличие документов здесь не проверяется: у заказа этих статусов их не
   * бывает, а если вдруг окажутся, откажет сама delete_order и скажет
   * почему. Дублировать её условие значило бы завести второй список
   * правил, который однажды разойдётся с первым.
   */
  /*
   * Функцией: invoiced_at закрыт колоночным грантом, и фильтр по нему у
   * оператора падал с 42501 — список удаляемых заказов был всегда пуст.
   */
  const { data: disposableRows } = await supabase.rpc('admin_disposable_orders', { p_limit: 30 });
  const disposable = (disposableRows ?? []).map((row) => ({ ...row, shipper: { name: row.shipper_name } }));

  /*
   * Машины на продажу в рассрочку у компаний без парка (23.11.2026): та же
   * очередь проверки, что у машин парка. Лежат в своей таблице — строка
   * vehicles бывает только у перевозчика.
   */
  const { data: pendingSaleVehicles } = await supabase
    .from('equipment_sale_vehicles')
    .select('*, company:companies(name)')
    .eq('access', 'PENDING')
    .order('submitted_at', { ascending: true });

  /* Документы компаний, чьи машины сейчас на допуске: решение принимается вместе. */
  const vehicleCompanyIds = [...new Set((pendingVehicles ?? []).map((v) => v.company_id))];
  const { data: vehicleDocs } = vehicleCompanyIds.length
    ? await supabase
        .from('company_documents')
        .select('*')
        .in('company_id', vehicleCompanyIds)
        .eq('is_current', true)
    : { data: [] };

  /*
   * Полисы и лицензии экспедиторов на проверке (6.11.2026). Без них
   * экспедитор не откроет договор напрямую с перевозчиком.
   */
  const { data: forwarderDocs } = await supabase
    .from('company_documents')
    .select('*, company:companies(name, country, business_id)')
    .in('kind', ['FORWARDER_INSURANCE', 'FORWARDER_LICENSE'])
    .eq('review_status', 'PENDING')
    /* Заменённая новой версия решения не ждёт: в очереди — только текущая (16.11.2026). */
    .eq('is_current', true)
    .order('uploaded_at', { ascending: true })
    .limit(50);

  /* Документы заказчиков на проверке: выписка, налоги, право подписи (6.11.2026). */
  const { data: shipperDocs } = await supabase
    .from('company_documents')
    .select('*, company:companies(name, country, business_id)')
    .in('kind', [...SHIPPER_DOC_KINDS])
    .eq('review_status', 'PENDING')
    .eq('is_current', true)
    .order('uploaded_at', { ascending: true })
    .limit(50);

  /* Заявки по приглашению перевозчика: оператор видит, кто позвал. */
  const queueIds = (pending ?? []).map((c) => c.id);
  const { data: invites } = queueIds.length
    ? await supabase
        .from('shipper_invites')
        .select('applied_company_id, carrier_company_id')
        .in('applied_company_id', queueIds)
    : { data: [] };
  const inviterIds = [...new Set((invites ?? []).map((i) => i.carrier_company_id).filter((id): id is string => Boolean(id)))];
  const { data: inviters } = inviterIds.length
    ? await supabase.from('companies').select('id, name').in('id', inviterIds)
    : { data: [] };
  const inviterName = new Map((inviters ?? []).map((c) => [c.id, c.name]));
  /* Код партнёра в заявке, чей партнёр сейчас неактивен: при одобрении привязки не будет (26.11.2026). */
  const queueCodes = [...new Set((pending ?? []).map((c) => c.partner_code).filter((code): code is string => Boolean(code)))];
  const { data: codePartners } = queueCodes.length
    ? await supabase.from('partners').select('code, active').in('code', queueCodes)
    : { data: [] };
  const activeCodes = new Set((codePartners ?? []).filter((row) => row.active).map((row) => row.code));
  const invitedBy = new Map(
    /* Звала платформа — перевозчика нет, подпись «RAHTIS». */
    (invites ?? []).map((i) => [i.applied_company_id, i.carrier_company_id ? (inviterName.get(i.carrier_company_id) ?? null) : 'RAHTIS']),
  );

  /* У какой компании уже есть пользователь — значит приглашение выписано. */
  const withUsers = new Set((profiles ?? []).map((p) => p.company_id));

  /*
   * А вошёл ли по нему кто-нибудь. Пользователь заводится в момент
   * приглашения, поэтому «есть пользователь» не значит «ссылка сработала»:
   * 25.09.2026 приглашения первых клиентов истекли непрочитанными, а
   * кнопка повторной отправки была спрятана — пользователь-то есть.
   * Вход виден только в Auth, отсюда служебный ключ; страница за
   * requireRole('ADMIN').
   */
  const service = createAdminClient();
  const { data: authPage } = await service.auth.admin.listUsers({ perPage: 1000 });
  const signedIn = new Set(
    (authPage?.users ?? []).filter((u) => u.last_sign_in_at).map((u) => u.id),
  );
  const { data: profileUsers } = await service
    .from('profiles')
    .select('id, company_id')
    .not('company_id', 'is', null);
  const withSignIn = new Set(
    (profileUsers ?? []).filter((p) => signedIn.has(p.id)).map((p) => p.company_id),
  );

  const queue = pending ?? [];
  /* Экспедитор, не подтверждённый реестром: после одобрения работа — только с документами (11.11.2026). */
  const docsGates = await loadDocsGates(queueIds);
  const history = decided ?? [];
  const all = roster ?? [];
  const active = all.filter((c) => c.status === 'ACTIVE').length;

  return (
    <main className="cab-page cab-page--wide">
      <AdminError locale={locale} code={failure} />
      {/* Kuukauden täsmäytys odottaa (26.11.2026): с 5-го, пока месяц не отмечен. */}
      <ReconciliationNotice locale={locale} />

      {/* Разделы — в боковой панели; кнопки-дубли над заголовком убраны (8.10.2026). */}
      <h1 className="page-title">{t.moderation.applications}</h1>

      <StatRow className="mt-6">
        <Stat
          label={t.moderation.queue}
          value={f.number(queue.length)}
          tone={queue.length > 0 ? 'warn' : 'neutral'}
        />
        <Stat
          label={t.companyStatus.APPROVED}
          value={f.number(all.filter((c) => c.status === 'APPROVED').length)}
          tone="info"
        />
        <Stat label={t.companyStatus.ACTIVE} value={f.number(active)} tone="ok" />
        <Stat
          label={t.companyStatus.REJECTED}
          value={f.number(all.filter((c) => c.status === 'REJECTED').length)}
          tone="neutral"
        />
      </StatRow>

      <section className="mt-8">
        <h2 className="mb-4 border-b border-line pb-2 text-[13px] font-semibold tracking-tight text-ink-faint">
          {m('moderation.pendingCount', { count: queue.length })}
        </h2>

        {queue.length === 0 ? (
          <EmptyState title={t.empty.noApplications} />
        ) : (
          <div className="flex flex-col gap-3">
            {queue.map((company) => (
              <ApplicationCard
                key={company.id}
                company={company}
                invitedBy={invitedBy.get(company.id) ?? null}
                partnerInactive={Boolean(company.partner_code) && !activeCodes.has(company.partner_code ?? '')}
                docsRequired={docsGates[company.id]?.required ?? false}
                /* Реестр страны (YTJ, Äriregister…) или VIES — оператор сверяет номер вручную (ТЗ §3). */
                ytjUrl={registryLink(company.country, company.business_id)}
              />
            ))}
          </div>
        )}
      </section>

      {(forwarderDocs ?? []).length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 border-b border-line pb-2 text-[13px] font-semibold tracking-tight text-ink-faint">
            {t.forwarder.adminTitle} · {f.number((forwarderDocs ?? []).length)}
          </h2>
          <ForwarderReview
            locale={locale}
            documents={(forwarderDocs ?? []) as ReviewDocument[]}
            back={`/${locale}/admin`}
          />
        </section>
      )}

      {(shipperDocs ?? []).length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 border-b border-line pb-2 text-[13px] font-semibold tracking-tight text-ink-faint">
            {t.shipperDocs.adminTitle} · {f.number((shipperDocs ?? []).length)}
          </h2>
          <ForwarderReview
            locale={locale}
            documents={(shipperDocs ?? []) as ReviewDocument[]}
            back={`/${locale}/admin`}
            kinds="shipper"
          />
        </section>
      )}

      {(withoutOffers ?? []).length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 border-b border-line pb-2 text-[13px] font-semibold tracking-tight text-ink-faint">
            {m('noOffers.title', { count: (withoutOffers ?? []).length })}
          </h2>
          <ul className="flex flex-col gap-1.5">
            {(withoutOffers ?? []).map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-2 text-[13px]">
                <Mono className="text-xs">{o.ref}</Mono>
                {o.is_test && <Badge tone="neutral">{t.moderation.test}</Badge>}
                <span>
                  {o.pickup_city} → {o.finish_city}
                </span>
                <span className="text-ink-dim">
                  {o.shipper_name} · {t.haulKind[o.haul_kind]} · {m('order.distance', { km: o.distance_km ?? 0 })} ·{' '}
                  {/* Запрос цены — суммы до выбора нет (25.11.2026). */}
                  {o.rate_cents === null ? t.boardQuotes.badge : f.eur(o.rate_cents)} · {m('noOffers.open', { minutes: o.minutes_open })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-4 border-b border-line pb-2 text-[13px] font-semibold tracking-tight text-ink-faint">
          {m('fleet.pendingCount', { count: (pendingVehicles ?? []).length + (pendingSaleVehicles ?? []).length })}
        </h2>

        {(pendingVehicles ?? []).length + (pendingSaleVehicles ?? []).length === 0 ? (
          <EmptyState title={t.empty.noVehicles} />
        ) : (
          <div className="flex flex-col gap-3">
            {(pendingVehicles ?? []).map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                companyName={vehicle.company?.name ?? '—'}
                documents={(vehicleDocs ?? [])
                  .filter((d) => d.company_id === vehicle.company_id)
                  .map((document) => ({
                    document,
                    daysLeft: document.valid_until ? daysUntil(document.valid_until) : null,
                  }))}
              />
            ))}
            {(pendingSaleVehicles ?? []).map((vehicle) => (
              <SaleVehicleCard key={vehicle.id} vehicle={vehicle} companyName={vehicle.company?.name ?? '—'} />
            ))}
          </div>
        )}
      </section>

      {(attention ?? []).length > 0 && (
        <section className="mt-10">
          <h2 className="mb-2 border-b border-line pb-2 text-[13px] font-semibold tracking-tight text-danger">
            {t.documents.attention}
          </h2>
          <p className="mb-4 text-[13px] text-ink-muted">{t.documents.attentionHint}</p>

          <TableFrame>
            <Table>
              <thead>
                <tr>
                  <Th>{t.role.CARRIER}</Th>
                  <Th>{t.order.documents}</Th>
                  <Th>{t.documents.validUntil}</Th>
                  <Th numeric>{t.moderation.vehicles}</Th>
                </tr>
              </thead>
              <tbody>
                {(attention ?? []).map((row) => (
                  <Tr key={`${row.company_id}-${row.kind}`}>
                    <Td>{row.company_name}</Td>
                    <Td>{t.documents[row.kind]}</Td>
                    <Td>
                      <span className={row.days_left < 0 ? 'text-danger' : 'text-warn'}>
                        {row.days_left < 0
                          ? m('documents.expiredAgo', { count: Math.abs(row.days_left) })
                          : m('documents.expiresIn', { count: row.days_left })}
                      </span>
                    </Td>
                    <Td numeric>{f.number(row.approved_vehicles)}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableFrame>
        </section>
      )}

      {(questions ?? []).length > 0 && (
        <section className="mt-10">
          <TableFrame caption={t.support.queue}>
            <Table>
              <thead>
                <tr>
                  <Th>{t.outbox.created}</Th>
                  <Th>{t.support.from}</Th>
                  <Th>{t.support.subject}</Th>
                  <Th>{t.support.body}</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {(questions ?? []).map((question) => (
                  <Tr key={question.id}>
                    <Td mono>{f.dateTime(question.created_at)}</Td>
                    <Td>
                      {question.from_email}
                      <span className="block text-xs text-ink-dim">{t.role[question.role]}</span>
                    </Td>
                    <Td>{question.subject}</Td>
                    <Td>
                      <span className="block max-w-md whitespace-pre-wrap">{question.body}</span>
                    </Td>
                    <Td>
                      <form action={handleSupportAction}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="id" value={question.id} />
                        <Button type="submit" size="sm" formNoValidate>
                          {t.support.markHandled}
                        </Button>
                      </form>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableFrame>
        </section>
      )}

      <NoticeForm
        locale={locale}
        companies={all
          /* И одобренные, но не дошедшие до реквизитов: им-то и пишут «остался один шаг» (16.11.2026). */
          .filter((c) => (c.status === 'ACTIVE' || c.status === 'APPROVED') && !c.frozen_at)
          .map((c) => ({ id: c.id, name: c.name, kind: c.kind }))}
      />

      {history.length > 0 && (
        <section className="mt-10">
          <TableFrame caption={t.moderation.recent}>
            <Table>
              <thead>
                <tr>
                  <Th>{t.company.name}</Th>
                  <Th>{t.cabinet.businessId}</Th>
                  <Th>{t.cabinet.yourRole}</Th>
                  <Th>{t.cabinet.status}</Th>
                  <Th>{t.moderation.accessGranted}</Th>
                  <Th numeric>{t.moderation.decidedAt}</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {history.map((company) => (
                  <Tr key={company.id}>
                    <Td>
                      {/*
                        * Имя — ссылка на карточку. Решения принимаются
                        * здесь же, кнопками справа; карточка отвечает на
                        * другой вопрос — «а что это за компания»,
                        * и открывается, когда он возник.
                        */}
                      <Link
                        href={`/${locale}/admin/company/${company.id}`}
                        className="font-medium text-ink hover:text-accent"
                      >
                        {company.name}
                      </Link>
                    </Td>
                    <Td mono>{company.business_id}</Td>
                    <Td>{t.role[company.kind]}</Td>
                    <Td>
                      <Badge tone={companyStatusTone[company.status]}>
                        {t.companyStatus[company.status]}
                      </Badge>
                    </Td>
                    <Td>
                      {company.status === 'REJECTED' ? (
                        <span className="text-ink-dim">—</span>
                      ) : withSignIn.has(company.id) ? (
                        <span className="text-ok">{t.moderation.signedIn}</span>
                      ) : (
                        <form action={resendInviteAction} className="flex items-center gap-2">
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="company_id" value={company.id} />
                          <span className="text-warn">
                            {withUsers.has(company.id)
                              ? t.moderation.inviteNotOpened
                              : t.moderation.noUsersYet}
                          </span>
                          <Button type="submit" size="sm">
                            {t.moderation.resendInvite}
                          </Button>
                        </form>
                      )}
                    </Td>
                    <Td numeric>
                      <Mono className="text-ink-muted">
                        {f.date(company.rejected_at ?? company.approved_at ?? company.updated_at)}
                      </Mono>
                    </Td>
                    <Td>
                      {/*
                        * Заморозка — основное действие, удаление осталось для
                        * мусора: база разрешает его только компании без единого
                        * заказа. Обе кнопки без модалки: они редкие, а отказ
                        * всё равно придёт из базы, а не из диалога.
                        */}
                      <div className="flex flex-wrap items-center gap-2">
                        {company.frozen_at ? (
                          <form action={unfreezeCompanyAction} className="flex items-center gap-2">
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="company_id" value={company.id} />
                            <Badge tone="warn">{t.moderation.frozen}</Badge>
                            <Button type="submit" size="sm" formNoValidate>
                              {t.moderation.unfreeze}
                            </Button>
                          </form>
                        ) : (
                          <form action={freezeCompanyAction} className="flex items-center gap-2">
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="company_id" value={company.id} />
                            <Input
                              name="reason"
                              placeholder={t.moderation.freezeReasonPlaceholder}
                              className="h-8 w-40 text-[12px]"
                            />
                            <Button type="submit" size="sm" formNoValidate>
                              {t.moderation.freeze}
                            </Button>
                          </form>
                        )}

                        <form action={deleteCompanyAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="company_id" value={company.id} />
                          <Button
                            type="submit"
                            size="sm"
                            variant="ghost"
                            className="text-danger"
                            formNoValidate
                          >
                            {t.moderation.remove}
                          </Button>
                        </form>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableFrame>

          {history.some((c) => c.status === 'REJECTED' && c.rejection_reason) && (
            <Card className="mt-3">
              <CardBody className="flex flex-col gap-2">
                <p className="label-micro">{t.moderation.reasonLabel}</p>
                {history
                  .filter((c) => c.status === 'REJECTED' && c.rejection_reason)
                  .map((c) => (
                    <p key={c.id} className="text-[13px] text-ink-muted">
                      <span className="text-ink">{c.name}</span> — {c.rejection_reason}
                    </p>
                  ))}
              </CardBody>
            </Card>
          )}
        </section>
      )}

      {/*
        * Уборка заказов — последним разделом.
        *
        * Оператор заходит сюда не каждый день: пробные и ошибочные заказы
        * копятся медленно. Держать этот список выше очереди заявок
        * значило бы каждое утро предлагать что-нибудь удалить.
        */}
      <section className="mt-10">
        <h2 className="mb-1 text-[13px] font-semibold tracking-tight text-ink-faint">
          {t.lifecycle.cleanupTitle}
        </h2>
        <p className="mb-3 text-xs text-ink-muted">{t.lifecycle.cleanupHint}</p>

        {(disposable ?? []).length === 0 ? (
          <EmptyState title={t.lifecycle.cleanupEmpty} />
        ) : (
          <TableFrame>
            <Table>
              <thead>
                <Tr>
                  <Th>{t.order.ref}</Th>
                  <Th>{t.cabinet.company}</Th>
                  <Th>{t.cabinet.status}</Th>
                  <Th>{t.order.distance}</Th>
                  <Th />
                </Tr>
              </thead>
              <tbody>
                {(disposable ?? []).map((order) => (
                  <Tr key={order.id}>
                    <Td mono>{order.ref}</Td>
                    <Td>{order.shipper?.name ?? '—'}</Td>
                    <Td>
                      <Badge tone={orderStatusTone[order.status]}>
                        {t.orderStatus[order.status]}
                      </Badge>
                    </Td>
                    <Td mono>{m('order.distance', { km: order.distance_km ?? 0 })}</Td>
                    <Td>
                      <DeleteOrderButton orderId={order.id} />
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableFrame>
        )}
      </section>

      {/*
        * Помощник оператора.
        *
        * Инструменты аудиторию ADMIN знали с самого начала — оператору
        * они открывают любой заказ и показывают контрагента, скрытого от
        * сторон. Не было только места, откуда спросить: кабинет
        * оператора собран отдельно от кабинетов сторон и общий обзор не
        * использует.
        *
        * Внизу, а не вверху: сверху то, что требует решения — очередь
        * заявок и допуски, — и помощник не должен их перекрывать.
        */}
      <AgentChat locale={locale} role="ADMIN" />
    </main>
  );
}
