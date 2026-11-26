import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FlashNotice } from '@/components/layout/FlashNotice';
import { LocaleSwitch } from '@/components/layout/LocaleSwitch';
import { NavIcon } from '@/components/layout/NavIcon';
import { Registered } from '@/components/layout/Registered';
import { signOutAction } from '@/lib/auth/actions';
import { requirePartner } from '@/lib/auth/guard';
import { partnerPath } from '@/lib/auth/paths';
import { getI18n, isLocale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t.partnerProgram.cabinetTitle, robots: { index: false } };
}

/**
 * Кабинет партнёра-реселлера (26.11.2026). Тот же каркас, что у
 * кабинетов компаний (cab-shell), но без разделов компании: одна
 * страница — ссылка, клиенты, выписка, выплаты. Выход — видимой кнопкой.
 */
export default async function PartnerLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const viewer = await requirePartner(locale);
  const { t } = await getI18n(locale);
  const home = partnerPath(locale);

  return (
    <div className="cab-shell">
      <aside className="cab-side" aria-label={t.nav.menu}>
        <Link href={home} className="cab-brand">
          <Registered>
            <Image src="/logo-header-light.png" alt={t.brand.name} width={954} height={240} priority className="h-5 w-auto" />
          </Registered>
          <span className="cab-brand__role">{t.partnerProgram.roleLabel}</span>
        </Link>
        <nav aria-label={t.partnerProgram.cabinetTitle} className="cab-group">
          <p className="cab-group__label">{t.partnerProgram.cabinetTitle}</p>
          <div className="cab-nav">
            <Link href={home} aria-current="page" className="cab-nav__link">
              <NavIcon name="home" />
              <span className="truncate">{t.nav.overview}</span>
            </Link>
            <Link href={`${home}#clients`} className="cab-nav__link">
              <NavIcon name="clients" />
              <span className="truncate">{t.partnerProgram.clientsTitle}</span>
            </Link>
            <Link href={`${home}#quarters`} className="cab-nav__link">
              <NavIcon name="billing" />
              <span className="truncate">{t.partnerProgram.quartersTitle}</span>
            </Link>
            <Link href={`${home}#payouts`} className="cab-nav__link">
              <NavIcon name="reports" />
              <span className="truncate">{t.partnerProgram.payoutsTitle}</span>
            </Link>
          </div>
        </nav>
      </aside>

      <div className="cab-main">
        <div className="cab-top">
          <Link href={home} className="cab-top__brand">
            <Registered>
              <Image src="/logo-header.png" alt={t.brand.name} width={954} height={240} sizes="80px" className="h-5 w-auto" />
            </Registered>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            {viewer.email && <span className="hidden text-xs text-ink-faint sm:inline">{viewer.email}</span>}
            <LocaleSwitch current={locale} />
            <form action={signOutAction}>
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className="cab-icon-btn" aria-label={t.auth.signOut} title={t.auth.signOut}>
                <NavIcon name="logout" className="size-[18px]" />
              </button>
            </form>
          </div>
        </div>

        <div className="cab-content">
          <FlashNotice />
          {children}
        </div>
      </div>
    </div>
  );
}
