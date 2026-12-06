import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LocaleSwitch } from '@/components/layout/LocaleSwitch';
import { OrganisationLd } from '@/components/layout/OrganisationLd';
import { APP } from '@/lib/config';
import { getI18n, isLocale } from '@/lib/i18n';

const SUPPORT = 'admin@rahtis.eu';

/**
 * Удаление аккаунта RAHTIS Driver — публичная страница (07.12.2026).
 *
 * Google Play требует адрес в интернете, где водитель может удалить
 * аккаунт без приложения и узнать, что удаляется и что остаётся; App Store
 * смотрит то же. В самом приложении удаление — кнопка в профиле
 * (DeleteAccount), шаги ниже собраны из её же подписей, чтобы совпадать
 * с кнопками на любом языке. Без приложения — письмо на admin@rahtis.eu
 * (политика, п. 7.7 и 9.2).
 *
 * Адреса: /fi/poista-tili и /<язык>/delete-account.
 */
export async function DeleteAccountPage({ locale: raw }: { locale: string }) {
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const { t } = await getI18n(locale);
  const d = t.driverApp.deletePage;
  const privacy = `/${locale}/${locale === 'fi' ? 'tietosuoja' : 'privacy'}#p-7-7`;
  const mailto = `mailto:${SUPPORT}?subject=${encodeURIComponent(d.emailSubject)}`;
  const steps = [t.driverApp.nav.profile, t.driverApp.accountDelete, t.driverApp.accountConfirmYes];

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <OrganisationLd />
      <nav className="mb-8 flex items-center justify-between gap-4">
        <Link href={`/${locale}`} className="inline-block py-2 text-[13px] text-ink-muted hover:text-ink">
          ← {t.brand.name}
        </Link>
        <LocaleSwitch current={locale} />
      </nav>

      <h1 className="text-2xl font-semibold tracking-tight">{d.title}</h1>
      <p className="mt-3 text-[15px] text-ink-muted">{d.intro}</p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{d.inAppTitle}</h2>
        <p className="mt-2 text-[15px]">{d.inApp}</p>
        <ol className="mt-2 flex flex-wrap items-center gap-2 text-[15px] font-semibold">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>→</span>}
              <span className="rounded-control border border-line bg-surface px-2.5 py-1">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[15px] text-ink-muted">{d.inAppDone}</p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{d.emailTitle}</h2>
        <p className="mt-2 text-[15px]">{d.email}</p>
        <p className="mt-3 rounded-control border border-line bg-surface px-3 py-2 text-[15px]">
          <a href={mailto} className="font-semibold text-accent hover:underline">
            {SUPPORT}
          </a>
          <br />
          <span className="text-ink-muted">{d.emailSubject}</span>
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{d.deletedTitle}</h2>
        <p className="mt-2 text-[15px]">{d.deleted}</p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{d.keptTitle}</h2>
        <p className="mt-2 text-[15px]">{d.kept}</p>
        <p className="mt-3 text-[15px]">
          <Link href={privacy} className="text-accent hover:underline">
            {d.privacy} →
          </Link>
        </p>
      </section>

      <p className="mt-10 border-t border-line pt-4 text-xs text-ink-dim">
        {t.brand.legalEntity} · {APP.operator.businessId} · {t.landing.footerCountry}
      </p>
    </main>
  );
}
