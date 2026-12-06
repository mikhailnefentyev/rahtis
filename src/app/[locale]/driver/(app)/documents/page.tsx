import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { todayInHelsinki } from '@/lib/dates';
import { getDriver } from '@/lib/driverApp/session';
import { getDriverI18n } from '@/lib/driverApp/i18n';
import { getDriverTasks } from '@/lib/driverApp/tasks';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';

/**
 * Документы для проверки на дороге (06.12.2026, этап 5).
 *
 * Что просит полиция или инспекция — одним экраном: удостоверения
 * водителя, лицензия и страховка перевозчика, документы машины и CMR
 * идущего рейса. Файлы открываются через /api/driver-docs: ссылка
 * подписывается в момент нажатия, на пять минут.
 *
 * QR перевозки по eFTI — позже: шлюзы принимают данные с 9.7.2027.
 */

type Doc = { id: string; kind: string; title?: string | null; valid_until?: string | null; file_name: string };
type Documents = {
  company: { name: string; business_id: string; country: string };
  company_docs: Doc[];
  vehicle: { id: string; plate: string; make: string } | null;
  vehicle_docs: Doc[];
};

const SOON_DAYS = 92;
const DAY = 86_400_000;

export default async function DriverDocuments({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [driver, { t, f }] = await Promise.all([getDriver(), getDriverI18n(locale)]);
  if (!driver) return null;
  const d = t.driverApp.roadDocs;
  const c = t.certificates;
  const today = todayInHelsinki();

  const supabase = await createClient();
  const [{ data: certs }, { data: docsRaw }, tasks] = await Promise.all([
    supabase.from('driver_certificates').select('type, expires_at').eq('driver_id', driver.id).order('expires_at'),
    supabase.rpc('driver_documents'),
    getDriverTasks(),
  ]);
  const docs = (docsRaw ?? null) as unknown as Documents | null;

  const running = tasks.filter((task) => task.status === 'IN_PROGRESS');
  const cmrByTask = await Promise.all(
    running.map(async (task) => {
      const { data } = await supabase.rpc('driver_trip_photos', { p_order_id: task.id });
      return (data ?? []).filter((p) => p.kind === 'CMR').map((p) => ({ id: p.id, at: p.captured_at }));
    }),
  );

  /* Срок действия: просрочен, скоро (3 месяца) или действует — как в профиле. */
  const expiry = (date: string | null | undefined) => {
    if (!date) return null;
    const days = Math.round((Date.parse(date) - Date.parse(today)) / DAY);
    const key = days < 0 ? 'expired' : days <= SOON_DAYS ? 'soon' : 'valid';
    return { key, text: `${c[key]} · ${f.date(`${date}T12:00:00Z`)}` } as const;
  };

  const companyDoc = (kind: 'CARRIER_LICENSE' | 'INSURANCE') => docs?.company_docs.find((x) => x.kind === kind) ?? null;
  const vehicleLabel = (doc: Doc) =>
    doc.title || (doc.kind === 'REGISTRATION' ? d.registration : doc.kind === 'PROTOCOL' ? d.protocol : d.certificate);

  return (
    <main className="flex flex-col gap-5 pb-6">
      <Link href={`/${locale}/driver`} className="flex h-12 items-center text-[16px] font-semibold text-accent">
        ← {t.driverApp.back}
      </Link>
      <div>
        <h1 className="text-[28px] leading-tight font-bold tracking-tight">{d.title}</h1>
        <p className="mt-1 text-[15px] leading-relaxed text-ink-muted">{d.lede}</p>
      </div>

      <Section title={d.driver}>
        <Row label={driver.full_name} sub={driver.phone} />
        {(certs ?? []).length === 0 ? (
          <Row label={c.empty} sub={d.certificatesHint} muted href={`/${locale}/driver/profile#certificates`} />
        ) : (
          (certs ?? []).map((cert) => <Row key={cert.type} label={c.types[cert.type]} status={expiry(cert.expires_at)} />)
        )}
      </Section>

      <Section title={d.company}>
        <Row label={docs?.company.name ?? driver.company_name} sub={docs?.company.business_id ? `${d.companyId} ${docs.company.business_id}` : undefined} />
        {(['CARRIER_LICENSE', 'INSURANCE'] as const).map((kind) => {
          const doc = companyDoc(kind);
          const label = kind === 'CARRIER_LICENSE' ? d.licence : d.insurance;
          return doc ? (
            <Row key={kind} label={label} status={expiry(doc.valid_until)} href={`/api/driver-docs/company/${doc.id}`} open={d.open} />
          ) : (
            <Row key={kind} label={label} sub={d.missing} muted />
          );
        })}
      </Section>

      <Section title={d.vehicle}>
        {docs?.vehicle ? (
          <>
            <Row label={docs.vehicle.plate} sub={docs.vehicle.make} mono />
            {docs.vehicle_docs.length === 0 ? (
              <Row label={d.registration} sub={d.missing} muted />
            ) : (
              docs.vehicle_docs.map((doc) => (
                <Row key={doc.id} label={vehicleLabel(doc)} sub={doc.file_name} href={`/api/driver-docs/vehicle/${doc.id}`} open={d.open} />
              ))
            )}
          </>
        ) : (
          <Row label={d.noVehicle} muted />
        )}
      </Section>

      <Section title={d.trip}>
        {running.length === 0 ? (
          <Row label={d.noTrip} muted />
        ) : (
          running.map((task, i) => {
            const first = task.stops[0];
            const last = task.stops[task.stops.length - 1];
            const plates = [task.plate, task.trailer_plate].filter(Boolean).join(' + ');
            const cmr = cmrByTask[i];
            return (
              <div key={task.id}>
                <Row
                  label={task.ref}
                  mono
                  sub={[first && last ? `${first.city} → ${last.city}` : null, plates || null].filter(Boolean).join(' · ')}
                  href={`/${locale}/driver/task/${task.id}`}
                />
                {cmr.length === 0 ? (
                  <Row label={d.cmr} sub={d.cmrNone} muted />
                ) : (
                  cmr.map((p, n) => (
                    <Row
                      key={p.id}
                      label={cmr.length > 1 ? `${d.cmr} ${n + 1}` : d.cmr}
                      sub={f.dateTime(p.at)}
                      href={`/api/driver-docs/cmr/${p.id}?order=${task.id}`}
                      open={d.open}
                    />
                  ))
                )}
              </div>
            );
          })
        )}
      </Section>

      <p className="px-1 text-[13px] leading-relaxed text-ink-muted">{d.offline}</p>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-[13px] font-semibold tracking-wide text-ink-muted uppercase">{title}</h2>
      <div className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">{children}</div>
    </section>
  );
}

function Row({
  label,
  sub,
  status,
  href,
  open,
  muted,
  mono,
}: {
  label: string;
  sub?: string;
  status?: { key: 'expired' | 'soon' | 'valid'; text: string } | null;
  href?: string;
  open?: string;
  muted?: boolean;
  mono?: boolean;
}) {
  const external = href?.startsWith('/api/');
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-[16px] font-semibold', muted && 'font-normal text-ink-muted', mono && 'font-mono tracking-tight')}>{label}</span>
        {sub && <span className="mt-0.5 block truncate text-[14px] text-ink-muted">{sub}</span>}
        {status && (
          <span
            className={cn(
              'mt-1 inline-block rounded-full px-2 py-0.5 text-[13px] font-medium',
              status.key === 'expired' && 'bg-danger/10 text-danger',
              status.key === 'soon' && 'bg-warn/10 text-warn',
              status.key === 'valid' && 'bg-ok/10 text-ok',
            )}
          >
            {status.text}
          </span>
        )}
      </span>
      {href && <span className="shrink-0 text-[15px] font-semibold text-accent">{open ?? '›'}</span>}
    </>
  );
  const cls = 'flex min-h-14 items-center gap-3 px-4 py-3';
  if (!href) return <div className={cls}>{body}</div>;
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cn(cls, 'active:bg-line/40')}>
      {body}
    </a>
  ) : (
    <Link href={href} className={cn(cls, 'active:bg-line/40')}>
      {body}
    </Link>
  );
}
