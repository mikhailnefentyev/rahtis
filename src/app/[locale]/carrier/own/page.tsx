import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Card, CardBody } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import { siteUrl } from '@/lib/config';
import { operatorInbox } from '@/lib/email';
import { isLocale } from '@/lib/i18n';
import { routeLabel } from '@/lib/orders/route';
import { createClient } from '@/lib/supabase/server';
import type { StopRole } from '@/types/db';
import { OwnView, type OwnJob } from './OwnView';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { loadEmailDraft, loadInboxAddress } from '@/lib/inbound/load';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.own.title };
}

/**
 * Свои рейсы перевозчика: клиент перевозчика, своя машина, мимо стола.
 *
 * Доступ — по подписке; перевозчику по подряду — в бесплатный первый
 * период (public.own_orders_access). Без доступа страница говорит цену
 * и куда написать, а не прячет раздел.
 */
export default async function OwnOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ new?: string; email?: string }>;
}) {
  const { locale } = await params;
  /* «+ Uusi oma keikka» с обзора открывает форму сразу. */
  const query = await searchParams;
  const startNew = query.new === '1' || Boolean(query.email);
  if (!isLocale(locale)) notFound();

  const viewer = await requireRole(locale, 'CARRIER');
  const [{ t, m }, supabase] = await Promise.all([getViewerI18n(locale), createClient()]);

  const [{ data: access }, { data: clients }, { data: vehicles }, { data: pendingLegal }] = await Promise.all([
    supabase.rpc('own_orders_access'),
    supabase.rpc('carrier_clients'),
    supabase.rpc('carrier_own_vehicles'),
    /*
     * Новые версии условий не приняты — рейс не создать (55009). Раньше об
     * этом говорил отказ после заполненной формы (прогон 12.10.2026).
     */
    supabase.rpc('my_pending_legal'),
  ]);
  const legalPending = (pendingLegal ?? []).length > 0;

  /* Прицепы компании — собрать сцепку рейса прямо в форме. */
  const { data: ownTrailers } = await supabase.from('trailers').select('id, plate, kind, body_type').eq('company_id', viewer.company!.id).order('plate');
  const active = viewer.company?.status === 'ACTIVE';
  const names = new Map((clients ?? []).map((c) => [c.id, c.name]));
  const ids = [...names.keys()];

  const { data: orders } = ids.length
    ? await supabase
        .from('orders')
        /*
         * assigned_vehicle_id перевозчику по колонкам не открыт — номер
         * машины берётся из my_assignments, как на столе. Выборка с
         * закрытой колонкой падала целиком, и список был пуст (8.10.2026).
         */
        .select('id, ref, status, shipper_company_id, created_at, track_token')
        .in('shipper_company_id', ids)
        .order('created_at', { ascending: false })
        .limit(30)
    : { data: [] };

  const orderIds = (orders ?? []).map((o) => o.id);
  const { data: stops } = orderIds.length
    ? await supabase.from('order_stops').select('id, order_id, role, sequence, city').in('order_id', orderIds).order('sequence')
    : { data: [] };

  /* Та же подпись маршрута, что на столе и в выполненных: забор → последняя рабочая точка. */
  type RouteStop = { id: string; order_id: string; role: StopRole; sequence: number; city: string };
  const route = new Map<string, RouteStop[]>();
  for (const s of (stops ?? []) as RouteStop[]) {
    const list = route.get(s.order_id) ?? [];
    list.push(s);
    route.set(s.order_id, list);
  }
  const [{ data: assignments }, inbox, emailDraft] = await Promise.all([
    supabase.rpc('my_assignments'),
    /* Заказ из пересланного письма: адрес компании и черновик по ссылке ?email=. */
    active && access ? loadInboxAddress() : Promise.resolve(null),
    active && access ? loadEmailDraft(query.email, locale) : Promise.resolve(null),
  ]);
  const plates = new Map((assignments ?? []).map((a) => [a.id, a.vehicle_plate]));
  const site = siteUrl();

  const jobs: OwnJob[] = (orders ?? []).map((o) => {
    return {
      id: o.id,
      ref: o.ref,
      status: o.status,
      client: names.get(o.shipper_company_id) ?? '',
      route: routeLabel(route.get(o.id) ?? []) ?? '',
      plate: plates.get(o.id) ?? '',
      created_at: o.created_at,
      track: o.track_token ? `${site}/${locale}/track/${o.track_token}` : null,
      /*
       * Сам рейс — на столе (идущие и ждущие) или среди выполненных. С якорем
       * (26.11.2026): раньше «Avaa» вёл в начало стола, и рейс приходилось
       * искать среди всех; теперь карточка раскрывается сама (useHashTarget).
       */
      href:
        o.status === 'AWAIT_DRIVER' || o.status === 'IN_PROGRESS'
          ? `/${locale}/carrier/desk#trip-${o.id}`
          : o.status === 'DONE'
            ? `/${locale}/carrier/done#done-${o.id}`
            : null,
    };
  });

  return (
    <main className="cab-page">
      <h1 className="page-title">{t.own.title}</h1>
      <p className="mt-2 mb-6 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{t.own.subtitle}</p>

      {!active || !access ? (
        <Card stripe="warn">
          <CardBody className="flex flex-col gap-2">
            <p className="text-[13px] text-ink">{active ? t.own.subscriptionOnly : t.orderForm.needActive}</p>
            {active && <p className="text-[13px] text-ink-muted">{m('own.subscriptionContact', { email: operatorInbox() })}</p>}
          </CardBody>
        </Card>
      ) : (
        <OwnView
          trailers={ownTrailers ?? []}
          jobs={jobs}
          clients={clients ?? []}
          vehicles={vehicles ?? []}
          startNew={startNew}
          inboxAddress={inbox?.address ?? null}
          emailDraft={emailDraft}
          homeCountry={viewer.company?.country ?? 'FI'}
          blocked={legalPending ? t.legal.reacceptNeeded : null}
          /* Счета своим клиентам — только при включённых недельных счетах; меняет владелец, как и их (22.11.2026). */
          autoInvoice={{
            shown: viewer.company?.weekly_invoicing === true,
            canEdit: viewer.profile.member_kind !== 'DISPATCHER',
          }}
        />
      )}
    </main>
  );
}
