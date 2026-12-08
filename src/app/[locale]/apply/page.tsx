import type { Metadata } from 'next';
import Image from 'next/image';
import { Registered } from '@/components/layout/Registered';
import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { enabledCountries } from '@/lib/country';
import { LOCALE_COUNTRY } from '@/lib/landing/installmentCountry';
import { signInPath } from '@/lib/auth/paths';
import { LocaleSwitch } from '@/components/layout/LocaleSwitch';
import { getI18n, isLocale } from '@/lib/i18n';
import { pageMetadata, samePath } from '@/lib/seo';
import { inviteByToken } from '@/lib/partners/invites';
import { ApplyForm } from './form';
import { OrganisationLd } from '@/components/layout/OrganisationLd';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return pageMetadata({
    locale,
    paths: samePath('/apply'),
    title: t.seo.applyTitle,
    description: t.seo.applyDescription,
  });
}

export default async function ApplyPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ invite?: string; kind?: string; partner?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [{ t }, { invite: token, kind, partner }, h] = await Promise.all([getI18n(locale), searchParams, headers()]);
  const invite = token ? await inviteByToken(token) : null;

  /*
   * Страна по умолчанию (прогон 08.12.2026): форма всегда открывалась с
   * Финляндией, и польский экспедитор отправлял NIP как Y-tunnus. Сначала
   * страна посетителя по IP (заголовок Vercel), если заявки из неё
   * принимаются, затем страна языка страницы (pl → PL), иначе Финляндия.
   */
  const enabled: readonly string[] = enabledCountries();
  const byIp = (h.get('x-vercel-ip-country') ?? '').toUpperCase();
  const byLocale = LOCALE_COUNTRY[locale] ?? '';
  const defaultCountry = enabled.includes(byIp) ? byIp : enabled.includes(byLocale) ? byLocale : 'FI';

  return (
    <main className="relative flex flex-1 items-center justify-center px-5 py-12">
      <OrganisationLd />
      <div className="absolute top-5 right-5">
        <LocaleSwitch current={locale} />
      </div>

      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href={`/${locale}`} className="inline-block">
            <Registered>
              <Image
                src="/logo.png"
                alt={t.brand.name}
                width={1117}
                height={281}
                priority
                className="h-8 w-auto"
              />
            </Registered>
          </Link>
          <p className="label-micro mt-2">{t.brand.tagline}</p>
        </div>

        <ApplyForm
          invite={invite}
          defaultCountry={defaultCountry}
          defaultKind={kind === 'shipper' ? 'SHIPPER' : 'CARRIER'}
          /* Ссылка партнёра (26.11.2026): код только подставляется в видимое поле, ни куки, ни хранилища. */
          partnerCode={typeof partner === 'string' ? partner.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20) : ''}
        />

        <p className="mt-5 text-center text-[13px] text-ink-muted">
          <Link href={signInPath(locale)} className="text-accent hover:underline">
            {t.auth.submit}
          </Link>
        </p>
      </div>
    </main>
  );
}
