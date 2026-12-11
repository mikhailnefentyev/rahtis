import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Badge, EmptyState } from '@/components/ui';
import { PhotoThumb } from '@/components/domain/PhotoThumb';
import { isPdfUrl } from '@/lib/pdf/imagePdf';
import { requireRole } from '@/lib/auth/guard';
import { handleRoadIncidentAction } from '@/lib/roadIncidents/actions';
import { isLocale } from '@/lib/i18n';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { createClient } from '@/lib/supabase/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.driverApp.incident.carrierTitle };
}

type Party = { name?: string; plate?: string; insurer?: string; phone?: string };

/**
 * Аварии и «чуть не случилось» от водителей (06.12.2026, этап 4).
 * Неразобранные — сверху; у каждого отчёта всё, что нужно для заявления
 * в страховую: время, место (с картой), вторая сторона, свидетели, фото.
 */
export default async function CarrierIncidents({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  await requireRole(locale, 'CARRIER');
  const [{ t, f }, supabase] = await Promise.all([getViewerI18n(locale), createClient()]);
  const d = t.driverApp.incident;

  const { data } = await supabase
    .from('driver_incidents')
    .select('id, kind, occurred_at, place, lat, lon, description, injuries, police, can_drive, other_party, witnesses, photos, handled_at, handled_note, driver_id, vehicle_id, order_id')
    .order('occurred_at', { ascending: false })
    .limit(200);
  const rows = data ?? [];

  const ids = (key: 'driver_id' | 'vehicle_id' | 'order_id') => [...new Set(rows.map((r) => r[key]).filter((v): v is string => !!v))];
  const [drivers, vehicles, orders] = await Promise.all([
    ids('driver_id').length ? supabase.from('drivers').select('id, full_name').in('id', ids('driver_id')) : Promise.resolve({ data: [] }),
    ids('vehicle_id').length ? supabase.from('vehicles').select('id, plate').in('id', ids('vehicle_id')) : Promise.resolve({ data: [] }),
    ids('order_id').length ? supabase.from('orders').select('id, ref').in('id', ids('order_id')) : Promise.resolve({ data: [] }),
  ]);
  const name = new Map((drivers.data ?? []).map((r) => [r.id, r.full_name]));
  const plate = new Map((vehicles.data ?? []).map((r) => [r.id, r.plate]));
  const ref = new Map((orders.data ?? []).map((r) => [r.id, r.ref]));

  const sorted = [...rows].sort((a, b) => Number(!!a.handled_at) - Number(!!b.handled_at));

  return (
    <main className="cab-page">
      <h1 className="page-title">{d.carrierTitle}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{d.carrierLede}</p>

      {sorted.length === 0 ? (
        <EmptyState title={d.carrierTitle} description={d.none} />
      ) : (
        <ul className="flex flex-col gap-3">
          {sorted.map((r) => {
            const party = (r.other_party ?? null) as Party | null;
            return (
              <li key={r.id} className="rounded-card border border-line bg-surface px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={r.kind === 'ACCIDENT' ? 'danger' : 'warn'}>{r.kind === 'ACCIDENT' ? d.kindAccident : d.kindNearMiss}</Badge>
                  {r.injuries && <Badge tone="danger">{d.injuries}</Badge>}
                  {r.handled_at && <Badge tone="ok">{d.handled}</Badge>}
                  <span className="font-mono text-[13px]">{f.dateTime(r.occurred_at)}</span>
                  <span className="text-[13px] text-ink-muted">
                    {[r.driver_id && name.get(r.driver_id), r.vehicle_id && plate.get(r.vehicle_id), r.order_id && ref.get(r.order_id)].filter(Boolean).join(' · ')}
                  </span>
                </div>

                <p className="mt-2 text-[14px] whitespace-pre-line">{r.description}</p>

                <dl className="mt-3 grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-2">
                  {(r.place || r.lat != null) && (
                    <div>
                      <dt className="label-micro">{d.place}</dt>
                      <dd>
                        {r.place}
                        {r.lat != null && r.lon != null && (
                          <a
                            href={`https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lon}#map=17/${r.lat}/${r.lon}`}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-2 text-accent"
                          >
                            {d.map}
                          </a>
                        )}
                      </dd>
                    </div>
                  )}
                  {r.kind === 'ACCIDENT' && (
                    <div>
                      <dt className="label-micro">
                        {d.police} · {d.canDrive}
                      </dt>
                      <dd>
                        {r.police ? d.yes : d.no} · {r.can_drive == null ? '—' : r.can_drive ? d.yes : d.no}
                      </dd>
                    </div>
                  )}
                  {party && (
                    <div>
                      <dt className="label-micro">{d.otherParty}</dt>
                      <dd>{[party.name, party.plate, party.insurer, party.phone].filter(Boolean).join(' · ')}</dd>
                    </div>
                  )}
                  {r.witnesses && (
                    <div>
                      <dt className="label-micro">{d.witnesses}</dt>
                      <dd>{r.witnesses}</dd>
                    </div>
                  )}
                </dl>

                {r.photos.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {r.photos.map((path, i) => (
                      <li key={i}>
                        <a href={`/api/incidents/${r.id}/photo/${i}`} target="_blank" rel="noreferrer" className="block">
                          <PhotoThumb
                            src={`/api/incidents/${r.id}/photo/${i}`}
                            pdf={isPdfUrl(path)}
                            alt={`${d.photos} ${i + 1}`}
                            className="size-20 rounded-control border border-line object-cover"
                            loading="lazy"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}

                <form action={handleRoadIncidentAction} className="mt-3 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="done" value={r.handled_at ? '0' : '1'} />
                  {r.handled_at ? (
                    r.handled_note && <span className="text-[13px] text-ink-muted">{r.handled_note}</span>
                  ) : (
                    <input
                      name="note"
                      maxLength={1000}
                      className="h-9 min-w-0 flex-1 rounded-control border border-line bg-surface px-3 text-[13px]"
                      aria-label={d.markHandled}
                    />
                  )}
                  <button type="submit" className="text-[13px] font-semibold text-accent hover:underline">
                    {r.handled_at ? d.undoHandled : d.markHandled}
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
