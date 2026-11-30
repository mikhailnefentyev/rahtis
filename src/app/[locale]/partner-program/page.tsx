import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LocaleSwitch } from '@/components/layout/LocaleSwitch';
import { OrganisationLd } from '@/components/layout/OrganisationLd';
import { Registered } from '@/components/layout/Registered';
import { PartnerCalculator } from '@/components/domain/PartnerCalculator';
import { COUNTRY_CODES } from '@/lib/country';
import { getI18n, isLocale } from '@/lib/i18n';
import { pageMetadata, samePath } from '@/lib/seo';
import { PartnerApplyForm } from './form';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  const p = t.partnerProgram;
  return pageMetadata({ locale, paths: samePath('/partner-program'), title: p.joinTitle, description: p.joinLead });
}

/**
 * Партнёрская программа для тех, кто продвигает RAHTIS (30.11.2026):
 * условия коротко и заявка. Ссылка — в подвале главной («Kumppaniohjelma»).
 * Партнёр — компания или физлицо через сервис laskutus; заявку решает
 * оператор в «Kumppanit», одобренному приходит вход в кабинет /partner.
 */
export default async function PartnerProgramPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { locale } = await params;
  /* Ссылка главного представителя ?ref=КОД (30.11.2026): только подставляется в видимое поле. */
  const { ref } = await searchParams;
  const refCode = typeof ref === 'string' ? ref.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20) : '';
  if (!isLocale(locale)) notFound();
  const { t } = await getI18n(locale);
  const p = t.partnerProgram;

  const region = new Intl.DisplayNames([t.meta.intl], { type: 'region' });
  const countries = [...COUNTRY_CODES]
    .map((code) => ({ code, name: region.of(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, t.meta.intl));
  const privacyHref = `/${locale}/${locale === 'fi' ? 'tietosuoja' : 'privacy'}`;

  return (
    <main className="relative flex flex-1 justify-center px-5 py-12">
      <OrganisationLd />
      <div className="absolute top-5 right-5">
        <LocaleSwitch current={locale} />
      </div>

      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <Link href={`/${locale}`} className="inline-block">
            <Registered>
              <Image src="/logo.png" alt={t.brand.name} width={1117} height={281} priority className="h-8 w-auto" />
            </Registered>
          </Link>
          <p className="label-micro mt-2">{t.brand.tagline}</p>
        </div>

        <h1 className="text-center text-3xl font-semibold tracking-tight">{p.joinTitle}</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-[15px] leading-relaxed text-ink-muted">{p.joinLead}</p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {[p.joinPoint1, p.joinPoint2, p.joinPoint3, p.joinPoint4].map((point) => (
            <li key={point} className="flex gap-3 rounded-card border border-line bg-surface p-4 text-[14px] leading-relaxed">
              <span aria-hidden className="mt-0.5 text-accent">✓</span>
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <PartnerCalculator mode="public" />
        </div>

        <PartnerApplyForm countries={countries} privacyHref={privacyHref} refCode={refCode} />
      </div>
    </main>
  );
}
