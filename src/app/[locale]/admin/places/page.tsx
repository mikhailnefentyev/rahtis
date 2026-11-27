import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Badge, Button, Card, CardBody, EmptyState, Input, Select } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import { distM } from '@/lib/driverPlaces/build';
import { isMapConfigured, maptilerKey } from '@/lib/env';
import { getI18n, isLocale } from '@/lib/i18n';
import { decideSuggestionAction, publishSelectedAction, publishSuggestionAction } from '@/lib/places/adminActions';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t.placesAdmin.title };
}

type Nearby = { id: string; name_fi: string; country: string; kinds: string[]; lat: number; lon: number; source: string; m: number };

/** Ближе этого — вероятный дубль, как при сборке справочника. */
const DUPLICATE_M = 150;

/**
 * Предложения водителей для карты: очередь на неделю.
 *
 * У каждого — точка на карте с соседними точками справочника (ближе
 * 150 м — вероятный дубль, выделен), фото и ответы формы. Видимые кнопки:
 * «Julkaise» (точка появляется у всех водителей), «Hylkää» с причиной,
 * «Merkitse kaksoiskappaleeksi» со ссылкой на имеющуюся точку; отмеченные
 * публикуются разом.
 */
export default async function PlacesAdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  await requireRole(locale, 'ADMIN');
  const [{ t, f }, supabase] = await Promise.all([getI18n(locale), createClient()]);
  const s = t.placesAdmin;

  const [{ data: pending }, { data: recent }] = await Promise.all([
    supabase.from('driver_place_suggestions').select('*').eq('status', 'NEW').order('created_at').limit(100),
    supabase
      .from('driver_place_suggestions')
      .select('id, kind, status, reviewed_at, payload, published_place_id, duplicate_of, operator_note')
      .neq('status', 'NEW')
      .order('reviewed_at', { ascending: false })
      .limit(30),
  ]);
  const queue = pending ?? [];

  /* Соседи каждой точки — рамка ±0,01° (около километра). */
  const nearby = new Map<string, Nearby[]>();
  await Promise.all(
    queue.map(async (x) => {
      const { data } = await supabase
        .from('driver_places')
        .select('id, name_fi, country, kinds, lat, lon, source')
        .gte('lat', x.lat - 0.01)
        .lte('lat', x.lat + 0.01)
        .gte('lon', x.lon - 0.016)
        .lte('lon', x.lon + 0.016)
        .limit(50);
      nearby.set(
        x.id,
        (data ?? [])
          .map((p) => ({ ...p, m: Math.round(distM(x, p)) }))
          .sort((a, b) => a.m - b.m)
          .slice(0, 8),
      );
    }),
  );

  /* Фото — короткие подписанные ссылки служебным ключом (хранилище закрыто). */
  const photoPaths = queue.map((x) => x.photo_path).filter((p): p is string => Boolean(p));
  const photoUrl = new Map<string, string>();
  if (photoPaths.length) {
    const { data: signed } = await createAdminClient().storage.from('place-photos').createSignedUrls(photoPaths, 600);
    for (const item of signed ?? []) if (item.path && item.signedUrl) photoUrl.set(item.path, item.signedUrl);
  }

  const { data: companies } = await supabase
    .from('companies')
    .select('id, name')
    .in('id', [...new Set(queue.map((x) => x.company_id).filter((id): id is string => Boolean(id)))]);
  const companyName = new Map((companies ?? []).map((c) => [c.id, c.name]));

  const mapKey = isMapConfigured() ? maptilerKey() : null;
  const staticMap = (lat: number, lon: number, near: Nearby[]) => {
    if (!mapKey) return null;
    const markers = [
      `${lon},${lat},#c2410c`,
      ...near.map((p) => `${p.lon},${p.lat},${p.m <= DUPLICATE_M ? '#b91c1c' : '#4448cf'}`),
    ].join('|');
    return `https://api.maptiler.com/maps/streets-v2/static/${lon},${lat},15/480x260.png?key=${mapKey}&markers=${encodeURIComponent(markers)}`;
  };

  const label = (key: string, value: unknown): string => {
    if (value == null || value === '' || (Array.isArray(value) && value.length === 0)) return '';
    if (key === 'type') return (t.places.kind as Record<string, string>)[String(value)] ?? String(value);
    if (key === 'price') return (s.price as Record<string, string>)[String(value)] ?? String(value);
    if (key === 'adr') return (s.adr as Record<string, string>)[String(value)] ?? String(value);
    if (key === 'facilities' && Array.isArray(value))
      return value.map((v) => (t.places.suggest.facility as Record<string, string>)[String(v)] ?? String(v)).join(', ');
    if (typeof value === 'boolean') return value ? s.yes : s.no;
    return String(value);
  };
  const FIELDS = ['type', 'name', 'price', 'price_text', 'adr', 'secured', 'facilities', 'capacity', 'closed', 'comment'] as const;

  return (
    <main className="cab-page">
      <h1 className="page-title">{s.title}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{s.lede}</p>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2">
        <h2 className="text-[13px] font-semibold tracking-tight text-ink-faint">
          {s.pending} · {queue.length}
        </h2>
        {queue.length > 0 && (
          <form id="bulk" action={publishSelectedAction}>
            <input type="hidden" name="locale" value={locale} />
            <Button type="submit" size="sm" variant="primary">
              {s.publishSelected}
            </Button>
          </form>
        )}
      </div>

      {queue.length === 0 ? (
        <EmptyState title={s.pending} description={s.empty} />
      ) : (
        <div className="mb-8 flex flex-col gap-3">
          {queue.map((x) => {
            const payload = (x.payload ?? {}) as Record<string, unknown>;
            const near = nearby.get(x.id) ?? [];
            const dup = near.filter((p) => p.m <= DUPLICATE_M);
            const target = x.place_id ? near.find((p) => p.id === x.place_id) : null;
            const img = staticMap(x.lat, x.lon, near);
            const photo = x.photo_path ? photoUrl.get(x.photo_path) : null;
            return (
              <Card key={x.id}>
                <CardBody className="flex flex-col gap-3 text-[13px]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <label className="flex items-center gap-2 text-[15px] font-semibold">
                      <input type="checkbox" name="ids" value={x.id} form="bulk" className="size-4" />
                      {x.kind === 'CORRECTION' ? s.kindCorrection : s.kindNew}
                      {target && ` · ${target.name_fi}`}
                    </label>
                    <span className="text-ink-muted">
                      {companyName.get(x.company_id ?? '') ?? '—'} · {f.dateTime(x.created_at)} ·{' '}
                      <a
                        className="text-accent underline"
                        href={`https://www.openstreetmap.org/?mlat=${x.lat}&mlon=${x.lon}#map=17/${x.lat}/${x.lon}`}
                        target="_blank"
                        rel="noopener"
                      >
                        {x.lat.toFixed(5)}, {x.lon.toFixed(5)}
                      </a>
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-[480px_1fr]">
                    <div className="flex flex-col gap-2">
                      {img && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt={s.mapAlt} width={480} height={260} className="w-full rounded-card border border-line" />
                      )}
                      {photo && (
                        <a href={photo} target="_blank" rel="noopener">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={photo} alt={s.photoAlt} className="max-h-64 w-full rounded-card border border-line object-cover" />
                        </a>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1">
                        {FIELDS.map((k) => {
                          const v = label(k, payload[k]);
                          return v ? (
                            <div key={k} className="contents">
                              <dt className="text-ink-muted">{(s.field as Record<string, string>)[k]}</dt>
                              <dd>{v}</dd>
                            </div>
                          ) : null;
                        })}
                      </dl>

                      <p className="mt-1 font-semibold">{s.nearby}</p>
                      {near.length === 0 ? (
                        <p className="text-ink-muted">{s.nearbyNone}</p>
                      ) : (
                        <ul className="flex flex-col gap-0.5">
                          {near.map((p) => (
                            <li key={p.id} className={p.m <= DUPLICATE_M ? 'font-semibold text-danger' : ''}>
                              {p.name_fi} · {p.country} · {p.m} m
                              {p.m <= DUPLICATE_M && (
                                <Badge tone="danger" className="ml-2">
                                  {s.likelyDuplicate}
                                </Badge>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end gap-3 border-t border-line pt-3">
                    <form action={publishSuggestionAction} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={x.id} />
                      {x.kind === 'NEW' && (
                        <>
                          <label className="flex flex-col gap-1">
                            <span className="text-ink-muted">{s.name}</span>
                            <Input name="name" defaultValue={typeof payload.name === 'string' ? payload.name : ''} maxLength={120} className="w-56" />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-ink-muted">{s.country}</span>
                            <Input name="country" defaultValue={near[0]?.country ?? ''} maxLength={2} className="w-16 uppercase" />
                          </label>
                        </>
                      )}
                      <Button type="submit" size="sm" variant="primary">
                        {s.publish}
                      </Button>
                    </form>

                    <form action={decideSuggestionAction} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={x.id} />
                      <input type="hidden" name="status" value="REJECTED" />
                      <label className="flex flex-col gap-1">
                        <span className="text-ink-muted">{s.note}</span>
                        <Input name="note" maxLength={1000} className="w-56" />
                      </label>
                      <Button type="submit" size="sm" variant="ghost">
                        {s.reject}
                      </Button>
                    </form>

                    {x.kind === 'NEW' && near.length > 0 && (
                      <form action={decideSuggestionAction} className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="id" value={x.id} />
                        <input type="hidden" name="status" value="DUPLICATE" />
                        <label className="flex flex-col gap-1">
                          <span className="text-ink-muted">{s.duplicateOf}</span>
                          <Select name="duplicate_of" defaultValue={(dup[0] ?? near[0]).id} className="w-64">
                            {near.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name_fi} · {p.m} m
                              </option>
                            ))}
                          </Select>
                        </label>
                        <Button type="submit" size="sm" variant="ghost">
                          {s.markDuplicate}
                        </Button>
                      </form>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <h2 className="mt-8 mb-3 border-b border-line pb-2 text-[13px] font-semibold tracking-tight text-ink-faint">{s.recent}</h2>
      <ul className="flex flex-col divide-y divide-line text-[13px]">
        {(recent ?? []).map((x) => {
          const payload = (x.payload ?? {}) as Record<string, unknown>;
          return (
            <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                {x.kind === 'CORRECTION' ? s.kindCorrection : s.kindNew}
                {typeof payload.name === 'string' && payload.name ? ` · ${payload.name}` : ''}
                {x.published_place_id ? ` · ${x.published_place_id}` : ''}
                {x.duplicate_of ? ` · ${x.duplicate_of}` : ''}
                {x.operator_note ? ` · ${x.operator_note}` : ''}
              </span>
              <span className="flex items-center gap-2 text-ink-muted">
                {x.reviewed_at && f.dateTime(x.reviewed_at)}
                <Badge tone={x.status === 'PUBLISHED' ? 'ok' : 'warn'}>{(s.status as Record<string, string>)[x.status] ?? x.status}</Badge>
              </span>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
