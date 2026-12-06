import Image from 'next/image';
import { installmentUiCopy } from '@/lib/installments/copy';
import { Registered } from '@/components/layout/Registered';
import Link from 'next/link';
import { LegalReaccept } from '@/components/layout/LegalReaccept';
import { LocaleSwitch } from '@/components/layout/LocaleSwitch';
import { Badge } from '@/components/ui';
import { companyStatusTone } from '@/components/ui/tone';
import { signOutAction } from '@/lib/auth/actions';
import { accountPath, cabinetPath } from '@/lib/auth/paths';
import { type Dictionary, type Locale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import type { Company, PartyRole } from '@/types/db';
import { SideNav, TabBar, type NavGroup, type NavItem } from './CabinetNav';
import { NavIcon } from './NavIcon';
import { RoleSwitch } from './RoleSwitch';
import { companyRoles } from '@/lib/companies/roles';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { inboxBadgeCount } from '@/lib/inbox/badge';
import { installmentsAvailable } from '@/lib/installments/access';

/**
 * Каркас кабинета: боковая панель, строка сверху, содержимое.
 *
 * 8.10.2026 переделан из двухрядной шапки. За месяц кабинет перевозчика
 * оброс девятью вкладками в одну строку, и ежедневная работа стояла
 * вровень с настройками. Теперь разделы сгруппированы — работа, компания,
 * документы, — а на телефоне уходят в нижнее меню с листом «Valikko».
 *
 * Серверный: счётчик уведомлений, ждущие условия и выход (форма с
 * серверным действием) работают и до загрузки клиентского кода.
 */
export async function CabinetShell({
  locale,
  role,
  company,
  children,
}: {
  locale: Locale;
  role: PartyRole;
  company: Company | null;
  children: React.ReactNode;
}) {
  const [{ t }, { data: unread }, pending, { data: sectionUnread }] = await Promise.all([
    getViewerI18n(locale),
    createClient().then((supabase) => supabase.rpc('unread_notifications')),
    /* Счётчик «Требует действия»: итог обзора не старше минуты, а не полный расчёт на каждой странице. */
    inboxBadgeCount(locale, role),
    /* Непрочитанные от водителей — счётчик у «Сообщений водителям» (30.11.2026). */
    role === 'CARRIER'
      ? createClient().then((supabase) => supabase.rpc('driver_chat_unread'))
      : role === 'ADMIN'
        ? /* У оператора — новые заявки в партнёрскую программу (30.11.2026). */
          createClient().then((supabase) => supabase.rpc('partner_applications_pending'))
        : Promise.resolve({ data: 0 }),
  ]);

  const home = cabinetPath(locale, role);
  const { groups, primary } = navigation(locale, role, home, t, pending, installmentsAvailable(company?.country), typeof sectionUnread === 'number' ? sectionUnread : 0);
  const count = typeof unread === 'number' ? unread : 0;

  const signOut = (
    <form action={signOutAction}>
      <input type="hidden" name="locale" value={locale} />
      <button type="submit" className="cab-icon-btn" aria-label={t.auth.signOut} title={t.auth.signOut}>
        <NavIcon name="logout" className="size-[18px]" />
      </button>
    </form>
  );

  return (
    <div className="cab-shell">
      <aside className="cab-side" aria-label={t.nav.menu}>
        <Link href={home} className="cab-brand">
          <Registered>
            <Image src="/logo-header-light.png" alt={t.brand.name} width={954} height={240} priority className="h-5 w-auto" />
          </Registered>
          <span className="cab-brand__role">{t.role[role]}</span>
        </Link>

        <SideNav groups={groups} home={home} />

        {company && (
          <Link href={accountPath(locale)} className="cab-company">
            <span className="cab-avatar" aria-hidden>
              {company.name.trim().charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0">
              <b className="block truncate">{company.name}</b>
              <span className="cab-company__sub">{t.account.title}</span>
            </span>
          </Link>
        )}
      </aside>

      <div className="cab-main">
        <div className="cab-top">
          {/* На телефоне панели нет — марка в строке сверху. */}
          <Link href={home} className="cab-top__brand">
            <Registered>
              <Image src="/logo-header.png" alt={t.brand.name} width={954} height={240} sizes="80px" className="h-5 w-auto" />
            </Registered>
          </Link>

          {role !== 'ADMIN' && <LegalReaccept locale={locale} companyStatus={company?.status} compact />}

          <div className="ml-auto flex items-center gap-2">
            {/* Две роли у компании (25.11.2026): выбор кабинета прямо в шапке. */}
            <RoleSwitch
              locale={locale}
              roles={companyRoles(company)}
              current={role}
              labels={{ CARRIER: t.role.CARRIER, SHIPPER: t.role.SHIPPER }}
              title={t.dualRole.switchLabel}
            />
            {company && (
              <span className="cab-top__status">
                <Badge tone={companyStatusTone[company.status]}>{t.companyStatus[company.status]}</Badge>
              </span>
            )}
            <Link
              href={`/${locale}/notifications`}
              className="cab-icon-btn relative"
              aria-label={count > 0 ? `${t.notify.title} (${count})` : t.notify.title}
              title={t.notify.title}
            >
              <NavIcon name="bell" className="size-[18px]" />
              {count > 0 && <span className="cab-icon-btn__badge">{count > 99 ? '99+' : count}</span>}
            </Link>
            <Link href={accountPath(locale)} className="cab-icon-btn cab-top__desktop" aria-label={t.account.title} title={t.account.title}>
              <NavIcon name="user" className="size-[18px]" />
            </Link>
            <LocaleSwitch current={locale} />
            <span className="cab-top__desktop">{signOut}</span>
          </div>
        </div>

        <div className="cab-content">{children}</div>
      </div>

      <TabBar
        primary={primary}
        groups={groups}
        home={home}
        menuLabel={t.nav.menu}
        closeLabel={t.action.close}
        extra={
          <div className="cab-sheet__extra">
            <Link href={accountPath(locale)} className="cab-nav__link">
              <NavIcon name="user" />
              {t.account.title}
            </Link>
            <form action={signOutAction}>
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className="cab-nav__link w-full">
                <NavIcon name="logout" />
                {t.auth.signOut}
              </button>
            </form>
          </div>
        }
      />
    </div>
  );
}

/** Разделы роли по группам и четыре главных — для нижнего меню телефона. */
function navigation(
  locale: Locale,
  role: PartyRole,
  home: string,
  t: Dictionary,
  actions = 0,
  installments = false,
  sectionCount = 0,
): { groups: NavGroup[]; primary: NavItem[] } {
  const overview: NavItem = { href: home, label: t.nav.overview, short: t.nav.overviewShort, icon: 'home', count: actions };

  if (role === 'CARRIER') {
    const desk: NavItem = { href: `/${locale}/carrier/desk`, label: t.desk.title, short: t.nav.deskShort, icon: 'desk' };
    const own: NavItem = { href: `/${locale}/carrier/own`, label: t.own.title, short: t.nav.ownShort, icon: 'own' };
    const done: NavItem = { href: `/${locale}/carrier/done`, label: t.done.titleCarrier, short: t.nav.doneShort, icon: 'done' };
    return {
      groups: [
        {
          label: t.nav.groupWork,
          items: [
            overview,
            desk,
            own,
            { href: `/${locale}/carrier/capacity`, label: t.capacity.nav, icon: 'capacity' },
            { href: `/${locale}/carrier/sites`, label: t.sites.nav, icon: 'sites' },
            done,
          ],
        },
        /* Меню перевозчика по смыслу (26.11.2026): техника, деньги, документы и аккаунт — отдельно. */
        {
          label: t.nav.groupFleet,
          items: [
            { href: `/${locale}/carrier/fleet`, label: t.fleet.title, icon: 'fleet' },
            { href: `/${locale}/carrier/drivers`, label: t.drivers.title, icon: 'drivers' },
            { href: `/${locale}/carrier/messages`, label: t.driverChat.nav, icon: 'messages', count: sectionCount },
            { href: `/${locale}/carrier/gps`, label: t.gps.nav, icon: 'gps' },
            { href: `/${locale}/carrier/maintenance`, label: t.maintenance.nav, icon: 'maintenance' },
            { href: `/${locale}/carrier/fuel`, label: t.fuel.nav, icon: 'fuel' },
            /* Расходы водителей из приложения: стоянки, дороги, паромы — с чеками (06.12.2026). */
            { href: `/${locale}/carrier/expenses`, label: t.driverApp.expense.carrierTitle, icon: 'billing' },
            /* Аварии и «чуть не случилось» от водителей (06.12.2026). */
            { href: `/${locale}/carrier/incidents`, label: t.driverApp.incident.carrierTitle, icon: 'incidents' },
            { href: `/${locale}/carrier/parts`, label: t.parts.nav, icon: 'parts' },
          ],
        },
        {
          label: t.nav.groupMoney,
          items: [
            { href: `/${locale}/carrier/partners`, label: t.partners.title, icon: 'clients' },
            /* Счета заказчикам за прямые перевозки, выставленные от имени перевозчика (22.11.2026). */
            { href: `/${locale}/carrier/invoices`, label: t.carrierInvoices.title, icon: 'billing' },
            /* Kirjanpito: выгрузки счетов за месяц и заявки на интеграцию с бухгалтерской программой (26.11.2026). */
            { href: `/${locale}/carrier/accounting`, label: t.accounting.nav, icon: 'accounting' },
            { href: `/${locale}/carrier/economics`, label: t.economics.nav, icon: 'economics' },
            /* Рассрочка техники между компаниями — только в открытых странах. */
            ...(installments ? [{ href: `/${locale}/carrier/installments`, label: installmentUiCopy(locale).nav, icon: 'billing' as const }] : []),
          ],
        },
        {
          label: t.nav.groupAccount,
          items: [
            { href: `/${locale}/carrier/reports`, label: t.periodReport.title, icon: 'reports' },
            { href: `/${locale}/carrier/verification`, label: t.verification.nav, icon: 'legal' },
            { href: `/${locale}/carrier/claims`, label: t.claims.title, icon: 'claims' },
            { href: `/${locale}/carrier/subscription`, label: t.subscription.nav, icon: 'billing' },
          ],
        },
      ],
      primary: [overview, desk, own, done],
    };
  }

  if (role === 'SHIPPER') {
    const orders: NavItem = { href: `/${locale}/shipper/orders`, label: t.orders.title, short: t.nav.ordersShort, icon: 'orders' };
    const done: NavItem = { href: `/${locale}/shipper/done`, label: t.done.titleShipper, short: t.nav.doneShort, icon: 'done' };
    const reports: NavItem = { href: `/${locale}/shipper/reports`, label: t.periodReport.title, short: t.nav.reportsShort, icon: 'reports' };
    return {
      groups: [
        {
          label: t.nav.groupWork,
          items: [overview, orders, { href: `/${locale}/shipper/capacity`, label: t.capacity.shipperNav, icon: 'capacity' }, done],
        },
        {
          label: t.nav.groupCompany,
          items: [
            { href: `/${locale}/shipper/vehicles`, label: t.known.title, icon: 'vehicles' },
            /* Продать технику в рассрочку может любая проверенная финская компания, не только перевозчик (решение 23.11.2026). */
            ...(installments ? [{ href: `/${locale}/shipper/installments`, label: installmentUiCopy(locale).nav, icon: 'billing' as const }] : []),
            { href: `/${locale}/shipper/api`, label: t.api.nav, icon: 'api' },
          ],
        },
        {
          label: t.nav.groupDocuments,
          items: [
            /* Счета перевозчиков, выставленные заказчику (17.11.2026). */
            { href: `/${locale}/shipper/invoices`, label: t.shipperInvoices.title, icon: 'billing' },
            reports,
            { href: `/${locale}/shipper/claims`, label: t.claims.title, icon: 'claims' },
          ],
        },
      ],
      primary: [overview, orders, done, reports],
    };
  }

  const onboarding: NavItem = { href: `/${locale}/admin/onboarding`, label: t.onboardingAdmin.nav, icon: 'onboarding' };
  const billing: NavItem = { href: `/${locale}/admin/billing`, label: t.done.titleAdmin, icon: 'billing' };
  const claims: NavItem = { href: `/${locale}/admin/claims`, label: t.claims.title, icon: 'claims' };
  const partners: NavItem = { href: `/${locale}/admin/partners`, label: t.partnerProgram.adminNav, icon: 'clients', count: sectionCount };
  return {
    groups: [
      { label: t.nav.groupWork, items: [overview, onboarding, billing, claims] },
      {
        label: t.nav.groupPlatform,
        items: [
          { href: `/${locale}/admin/reports`, label: t.periodReport.title, icon: 'reports' },
          /* Партнёры-реселлеры (26.11.2026); с 30.11 — и в нижнем меню телефона, со счётчиком заявок. */
          partners,
          /* Kuukauden täsmäytys (26.11.2026): сверка месяца, напоминание 5-го. */
          { href: `/${locale}/admin/reconciliation`, label: t.reconciliation.nav, icon: 'economics' },
          /* Заявки на интеграцию с бухгалтерской программой (26.11.2026). */
          { href: `/${locale}/admin/integrations`, label: t.accounting.adminNav, icon: 'accounting' },
          /* Лист ожидания стран (27.11.2026): компании из стран без пакета. */
          { href: `/${locale}/admin/waitlist`, label: t.waitlist.adminNav, icon: 'clients' },
          { href: `/${locale}/admin/outbox`, label: t.outbox.title, icon: 'outbox' },
          { href: `/${locale}/admin/lanes`, label: t.backhaul.adminNav, icon: 'reports' },
          { href: `/${locale}/admin/incidents`, label: t.incidents.title, icon: 'incidents' },
          { href: `/${locale}/admin/operator`, label: t.operator.tab, icon: 'operator' },
        ],
      },
      {
        label: t.nav.groupContent,
        items: [
          { href: `/${locale}/admin/legal`, label: t.legal.manage, icon: 'legal' },
          { href: `/${locale}/admin/training`, label: t.adminTraining.nav, icon: 'training' },
          { href: `/${locale}/admin/scale-sites`, label: t.scaleSites.nav, icon: 'sites' },
          { href: `/${locale}/admin/places`, label: t.placesAdmin.nav, icon: 'sites' },
        ],
      },
    ],
    primary: [overview, onboarding, billing, claims, partners],
  };
}
