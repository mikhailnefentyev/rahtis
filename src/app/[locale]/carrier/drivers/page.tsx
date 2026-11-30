import type { Metadata } from 'next';
import { countryPack } from '@/lib/country';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buttonClass } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import { DriversView, type DriverRow } from './DriversView';
import { getViewerI18n } from '@/lib/i18n/viewer';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.drivers.title };
}

export default async function DriversPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const viewer = await requireRole(locale, 'CARRIER');
  const company = viewer.company!;

  const [{ t }, supabase] = await Promise.all([getViewerI18n(locale), createClient()]);

  const [{ data: drivers }, { data: vehicles }, { data: assignments }, { data: profiles }, { data: push }] =
    await Promise.all([
      supabase.from('drivers').select('*').eq('company_id', company.id).order('full_name'),
      supabase
        .from('vehicles')
        .select('id, plate')
        .eq('company_id', company.id)
        .order('plate'),
      supabase.from('vehicle_drivers').select('vehicle_id, driver_id, during'),
      supabase.from('driver_pay_profiles').select('driver_id, model, valid_from'),
      /* Уведомления на телефоне: без них прямой заказ водитель видит, только открыв приложение. */
      supabase.rpc('carrier_drivers_push'),
    ]);
  const pushDevices = new Map((push ?? []).map((p) => [p.driver_id, p.devices]));

  /* Открытый интервал — у диапазона без верхней границы текст кончается на «,)». */
  const vehicleByDriver = new Map<string, string>();
  for (const row of assignments ?? []) {
    if (String(row.during).endsWith(',)')) vehicleByDriver.set(row.driver_id, row.vehicle_id);
  }

  /*
   * Модель оплаты на сегодня — последняя по дате начала среди уже
   * вступивших. Будущая ставка, внесённая заранее, сегодняшнюю не
   * подменяет.
   */
  const today = new Date().toISOString().slice(0, 10);
  const modelByDriver = new Map<string, { model: string; validFrom: string }>();
  for (const p of profiles ?? []) {
    if (p.valid_from > today) continue;
    const current = modelByDriver.get(p.driver_id);
    if (!current || p.valid_from > current.validFrom) {
      modelByDriver.set(p.driver_id, { model: p.model, validFrom: p.valid_from });
    }
  }

  const rows: DriverRow[] = (drivers ?? []).map((d) => ({
    driver: d,
    vehicleId: vehicleByDriver.get(d.id) ?? null,
    payModel: (modelByDriver.get(d.id)?.model as DriverRow['payModel']) ?? null,
    pushDevices: pushDevices.get(d.id) ?? 0,
  }));

  return (
    <main className="cab-page">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="page-title">{t.drivers.title}</h1>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/${locale}/carrier/messages`}
            className={buttonClass({ variant: 'primary', size: 'sm' })}
          >
            {t.driverChat.title}
          </Link>
          <Link
            href={`/${locale}/carrier/drivers/report`}
            className={buttonClass({ variant: 'default', size: 'sm' })}
          >
            {t.drivers.report}
          </Link>
          <Link
            href={`/${locale}/carrier/drivers/tes`}
            className={buttonClass({ variant: 'default', size: 'sm' })}
          >
            {t.drivers.tes}
          </Link>
        </div>
      </div>
      <p className="mt-2 mb-6 max-w-xl text-[13px] leading-relaxed text-ink-muted">
        {t.drivers.subtitle}
      </p>

      <DriversView rows={rows} vehicles={vehicles ?? []} phonePrefix={countryPack(company.country).phonePrefix} />
    </main>
  );
}
