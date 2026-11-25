import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardBody, buttonClass } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import { loadFleetOptions, loadOrderChanges, perKmByOrder } from '@/lib/orders/changes';
import { isLocale } from '@/lib/i18n';
import type { SiteWaiting } from '@/lib/orders/waiting';
import { createClient } from '@/lib/supabase/server';
import type { OrderAmendment, TripDocument } from '@/types/db';
import { Assignments } from './Assignments';
import { BackhaulBlock } from './BackhaulBlock';
import { DEFAULT_RADIUS, isRadius } from '@/lib/backhaul/radius';
import { DeskList, type DeskBusy, type DeskQuote } from './DeskList';
import { quoteOrderIds } from '@/lib/orders/quoteLoad';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { orderCurrencies } from '@/lib/orders/currencies';
import { forwarderPolicyByOrder } from '@/lib/forwarders/status';
import { shipperTrustByOrder } from '@/lib/trust/status';
import { matchDesk, type FreeSource, type OrderMatch } from '@/lib/desk/match';
import { todayInHelsinki } from '@/lib/dates';
import { loadCarrierCapacity, publishable, shownFree } from '@/lib/capacity/load';
import { spaceText } from '@/components/domain/capacity/CabotageNote';
import type { TripCapacity } from '@/components/domain/capacity/CapacityLine';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.desk.title };
}

export default async function DeskPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ region?: string; r?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const viewer = await requireRole(locale, 'CARRIER');
  const company = viewer.company!;

  const [i18n, supabase, { region, r }] = await Promise.all([
    getViewerI18n(locale),
    createClient(),
    searchParams,
  ]);
  const { t, m } = i18n;
  /* Радиус «рядом» для обратного груза: 25/50/75/150 км, по умолчанию 75. */
  const radiusParam = Number(r);
  const radius = isRadius(radiusParam) ? radiusParam : DEFAULT_RADIUS;

  /*
   * Гейт спрашивается у базы, а не выводится из данных на странице:
   * то же правило действует внутри desk_orders, и держать его в двух
   * местах значит рано или поздно получить расхождение.
   */
  const [
    { data: readiness },
    { data: orders },
    { data: regions },
    { data: assignments },
    { data: vehicles },
    { data: backhaul },
    matchRes,
    freeRes,
  ] =
    await Promise.all([
      supabase.rpc('company_readiness', { p_company_id: company.id }),
      /*
       * 500 — максимум функции (по умолчанию 100). Заказ висит на столе,
       * пока заказчик его не снимет (решение владельца 25.11.2026): при
       * сотне свежих заказов старые не должны пропадать из списка.
       */
      supabase.rpc('desk_orders', { p_region: region ?? undefined, p_limit: 500 }),
      supabase.rpc('desk_regions'),
      supabase.rpc('my_assignments'),
      /* Отклик подаётся конкретной машиной — нужен список допущенных. */
      supabase
        .from('vehicles')
        .select('*')
        .eq('company_id', company.id)
        .eq('access', 'APPROVED')
        .order('plate'),
      /* Paluukuorma: где машины освободятся и что на столе рядом (только из desk_orders). */
      supabase.rpc('backhaul_suggestions', { p_radius_km: radius }),
      /* Подбор машины к заказам стола: годность и прямые км — одним запросом на весь стол. */
      supabase.rpc('desk_matches', { p_region: region ?? undefined }),
      supabase.rpc('fleet_free_points'),
    ]);

  /*
   * Документы рейсов одним запросом на все закреплённые заказы, а не по
   * одному на карточку. RLS отдаёт только те, где компания — сторона.
   */
  /*
   * Занятость машин — для предупреждения на столе. Решение пользователя от
   * 26.09.2026: пересечение не запрещается, а показывается. Прогон того же
   * дня: один тягач откликнулся на рейсы в 08:00 и 10:00, и платформа
   * промолчала. Занятость — это закреплённые рейсы (my_assignments) и
   * собственные отклики, ждущие выбора заказчика. День — по дате забора:
   * длительность погрузок никто не знает, а «в тот же день» — честная
   * граница для «проверь, успеешь ли».
   */
  /*
   * Простой на площадках точек стола — одним запросом. Цифра есть только
   * там, где по площадке набралось три рейса (stop_waiting_typical).
   */
  const deskStopIds = (orders ?? []).flatMap((o) =>
    ((o.stops ?? []) as unknown as { id: string }[]).map((s) => s.id),
  );
  const { data: waitingRows } = deskStopIds.length
    ? await supabase.rpc('stop_waiting_typical', { p_stop_ids: deskStopIds })
    : { data: [] };
  const waiting: Record<string, SiteWaiting> = Object.fromEntries(
    (waitingRows ?? []).map((w) => [
      w.stop_id,
      { samples: w.samples, medianMinutes: w.median_minutes, overHourPct: w.over_hour_pct },
    ]),
  );

  const { data: myOffers } = await supabase
    .from('order_offers')
    .select('order_id, vehicle_id, price_cents, note')
    .eq('carrier_company_id', company.id);
  /* Своё предложение на запрос цены: сумма и заметка — в карточке стола, чтобы поменять или снять. */
  const myQuotes: Record<string, DeskQuote> = Object.fromEntries(
    (myOffers ?? [])
      .filter((o) => o.price_cents !== null)
      .map((o) => [o.order_id, { priceCents: o.price_cents as number, note: o.note }]),
  );
  const plateToId = new Map((vehicles ?? []).map((v) => [v.plate, v.id]));
  const busy: DeskBusy[] = [];
  for (const a of assignments ?? []) {
    const vehicleId = a.vehicle_plate ? plateToId.get(a.vehicle_plate) : undefined;
    const first = (a.stops as { scheduled_date: string | null; scheduled_time: string | null }[] | null)?.[0];
    if (vehicleId && first?.scheduled_date) {
      busy.push({ vehicleId, ref: a.ref, date: first.scheduled_date, time: first.scheduled_time });
    }
  }
  for (const offer of myOffers ?? []) {
    const o = (orders ?? []).find((x) => x.id === offer.order_id);
    if (o?.pickup_date) {
      busy.push({ vehicleId: offer.vehicle_id, ref: o.ref, date: o.pickup_date, time: o.pickup_time });
    }
  }

  const assignedIds = (assignments ?? []).map((o) => o.id);
  const { data: tripDocs } = assignedIds.length
    ? await supabase
        .from('order_documents')
        .select('*')
        .in('order_id', assignedIds)
        .order('created_at')
    : { data: [] as TripDocument[] };

  const documentsByOrder: Record<string, TripDocument[]> = {};
  for (const doc of tripDocs ?? []) {
    (documentsByOrder[doc.order_id] ??= []).push(doc);
  }

  /*
   * Правки маршрута от заказчика (ТЗ §8). Читаются вместе с документами:
   * неподтверждённая правка — это то, ради чего перевозчик открывает
   * карточку идущего рейса, и запрашивать её отдельным заходом на
   * карточку значило бы показать маршрут раньше, чем предупреждение о
   * том, что он изменился.
   */
  const { data: amendmentRows } = assignedIds.length
    ? await supabase
        .from('order_amendments')
        .select('*')
        .in('order_id', assignedIds)
        .order('created_at')
    : { data: [] as OrderAmendment[] };

  const amendmentsByOrder: Record<string, OrderAmendment[]> = {};
  for (const row of amendmentRows ?? []) {
    (amendmentsByOrder[row.order_id] ??= []).push(row);
  }

  /* Правки после назначения: цена и пробег, сообщения водителя, машины и водители для смены. */
  const [changesByOrder, fleet] = await Promise.all([
    loadOrderChanges(assignedIds),
    viewer.company ? loadFleetOptions(viewer.company.id) : Promise.resolve(undefined),
  ]);

  /*
   * Свои рейсы перевозчика среди закреплённых: у них другой текст (рейс
   * завёл он сам, отказ его снимает) и право править. my_assignments этого
   * не говорит, поэтому сверяемся со справочником клиентов.
   */
  const { data: ownClients } = assignedIds.length ? await supabase.rpc('carrier_clients') : { data: [] };
  const clientNames = new Map((ownClients ?? []).map((c) => [c.id, c.name]));
  const { data: ownRows } =
    assignedIds.length && clientNames.size
      ? await supabase
          .from('orders')
          .select('id, shipper_company_id')
          .in('id', assignedIds)
          .in('shipper_company_id', [...clientNames.keys()])
      : { data: [] };
  /* Прицеп рейса (конструктор сцепок) и прицепы компании — выбрать или сменить в карточке. */
  const [{ data: tripRows }, { data: companyTrailers }] = await Promise.all([
    /* Колонка прицепа рейса закрыта (заказчику назначение не видно) — своё перевозчик берёт функцией. */
    assignedIds.length
      ? supabase.rpc('carrier_trip_trailers', { p_order_ids: assignedIds })
      : Promise.resolve({ data: [] as { order_id: string; trailer_id: string | null }[] }),
    supabase.from('trailers').select('id, plate, kind, body_type, axles').eq('company_id', company.id).order('plate'),
  ]);
  const tripTrailers: Record<string, string | null> = Object.fromEntries(
    (tripRows ?? []).map((o) => [o.order_id, o.trailer_id]),
  );

  /*
   * Валюта цены. Закреплённые рейсы перевозчик читает сам (свой рейс — в
   * его валюте); у стола не евро бывает только «напрямую с перевозчиком».
   */
  const [{ data: assignedCurrencyRows }, deskCurrencies] = await Promise.all([
    assignedIds.length
      ? supabase.from('orders').select('id, currency').in('id', assignedIds)
      : Promise.resolve({ data: [] as { id: string; currency: string }[] }),
    orderCurrencies([
      ...(orders ?? []).filter((o) => o.desk_contract === 'CARRIER').map((o) => o.id),
      ...(backhaul ?? []).filter((b) => b.order_id && b.desk_contract === 'CARRIER').map((b) => b.order_id),
    ]),
  ]);
  const currencyByOrder: Record<string, string> = {
    ...deskCurrencies,
    ...Object.fromEntries((assignedCurrencyRows ?? []).map((o) => [o.id, o.currency])),
  };

  const ownByOrder: Record<string, string> = Object.fromEntries(
    (ownRows ?? []).map((o) => [o.id, clientNames.get(o.shipper_company_id) ?? '']),
  );

  /* «Полис экспедитора проверен до …» — у заказов и рейсов по прямому договору, кроме своих. */
  const directIds = [
    ...(orders ?? []).filter((o) => o.desk_contract === 'CARRIER').map((o) => o.id),
    ...assignedIds.filter((id) => !(id in ownByOrder)),
  ];
  /* И сведения об оплате заказчика: при прямом договоре счёт выставляет перевозчик, Aivomaa не гарантирует (6.11.2026). */
  const [policyByOrder, trustByOrder, perKm, quoteIds] = await Promise.all([
    forwarderPolicyByOrder(directIds),
    shipperTrustByOrder(directIds),
    perKmByOrder((orders ?? []).map((o) => o.id)),
    /* Запрос цены (25.11.2026): цену предлагает перевозчик — и на столе, и в обратном грузе. */
    quoteOrderIds([
      ...(orders ?? []).map((o) => o.id),
      ...(backhaul ?? []).map((b) => b.order_id).filter((id): id is string => Boolean(id)),
    ]),
  ]);

  /*
   * Откликаться может только машина, которая выходит на рейсы: допущена и
   * с водителем. Допущенную машину без водителя стол предлагал наравне с
   * остальными, а отклик ею отвечал «время вышло» (прогон 12.10.2026).
   */
  const { data: ownFleet } = (vehicles ?? []).length ? await supabase.rpc('carrier_own_vehicles') : { data: [] };
  const ready = new Set((ownFleet ?? []).filter((v) => v.available).map((v) => v.vehicle_id));
  const deskVehicles = (vehicles ?? []).filter((v) => ready.has(v.id));
  /*
   * Машины вне работы (сервис, дефект «ехать нельзя», просроченный
   * katsastus) стол не предлагает — без подсказки перевозчик искал бы,
   * куда пропала машина.
   */
  const { data: outRows } = await supabase
    .from('vehicle_downtime')
    .select('vehicle_id, trailer_id, starts_on, ends_on')
    .eq('company_id', company.id)
    .is('ended_at', null);
  const todayHel = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Helsinki' }).format(new Date());
  /* Целиком вне работы — только бессрочно; сервис по датам закрывает лишь заказы на эти дни (база отвечает при отклике). */
  const blockingNow = (outRows ?? []).filter((d) => d.starts_on <= todayHel && !d.ends_on);
  const outPlates = [
    ...new Set(
      blockingNow
        .map((d) => (vehicles ?? []).find((v) => v.id === d.vehicle_id)?.plate)
        .filter((p): p is string => Boolean(p)),
    ),
  ];
  const blockedTrailers = new Set(blockingNow.map((d) => d.trailer_id).filter(Boolean));
  /* Сцепки из конструктора — только с машинами, которые выходят на рейсы. */
  const { data: comboRows } = await supabase
    .from('vehicle_combos')
    .select('id, vehicle_id, trailer_id, kind, name')
    .eq('company_id', company.id)
    .order('created_at', { ascending: true });
  /* Сцепка с прицепом вне работы (дефект «ехать нельзя», бессрочный сервис) стол не предлагает. */
  const deskCombos = (comboRows ?? []).filter((c) => ready.has(c.vehicle_id) && !(c.trailer_id && blockedTrailers.has(c.trailer_id)));

  /*
   * «Беру одним нажатием»: лучшая своя машина у каждого заказа. Нет функции
   * в базе (миграция не применена) или ошибка — стол работает по-старому.
   */
  const matches: Record<string, OrderMatch> | undefined =
    matchRes.error || freeRes.error
      ? undefined
      : matchDesk(
          (orders ?? []).map((o) => ({ id: o.id, pickupDate: o.pickup_date, pickupTime: o.pickup_time })),
          (matchRes.data ?? []).map((r) => ({
            orderId: r.order_id,
            vehicleId: r.vehicle_id,
            comboId: r.combo_id,
            misfit: r.misfit,
            lineKm: r.line_km,
          })),
          (freeRes.data ?? []).map((p) => ({
            vehicleId: p.vehicle_id,
            source: p.source as FreeSource,
            afterRef: p.after_ref,
            freeLocal: p.free_local,
          })),
          Object.fromEntries(deskVehicles.map((v) => [v.id, v.plate])),
          Object.fromEntries(deskCombos.map((c) => [c.id, c.name])),
        );

  /* Догрузы: свободное место отрезка — строкой на карточке каждого его рейса. */
  const { proposals } = await loadCarrierCapacity();
  const capacityByOrder: Record<string, TripCapacity> = {};
  for (const p of proposals) {
    /* Слово водителя видно диспетчеру и на идущем рейсе, и при «не показывать» (24.11.2026). */
    if (!p.driver && ((!p.offerable && !p.offer) || (p.mode === 'NEVER' && !p.offer))) continue;
    const live = p.offer?.status === 'PUBLISHED';
    const free = live && p.offer
      ? { ldm: p.offer.free_ldm === null ? null : Number(p.offer.free_ldm), kg: p.offer.free_kg, pallets: p.offer.free_pallets }
      : shownFree(p);
    for (const id of p.orderIds) {
      capacityByOrder[id] = {
        vehicleId: p.vehicleId,
        anchorOrderId: p.anchorOrderId,
        /* С паллетоместами, когда они известны, — как на странице места (24.11.2026). */
        label: spaceText(t, locale, free),
        published: live,
        offerId: p.offer?.id ?? null,
        /* Идущий рейс — по слову водителя до следующей выгрузки (24.11.2026). */
        canPublish: publishable(p) && p.mode !== 'NEVER',
        onTheWay: !p.offerable && p.started && p.onTheWay !== null,
        driver: p.driver,
        driverPhotoUrl: p.driverPhotoUrl,
      };
    }
  }

  const state = readiness?.[0];
  const canTakeOrders = state?.can_take_orders ?? false;

  return (
    <main className="cab-page">

      <h1 className="page-title">{t.desk.title}</h1>
      <p className="mt-2 mb-6 max-w-xl text-[13px] leading-relaxed text-ink-muted">
        {t.desk.subtitle}
      </p>

      {/* Закреплённые рейсы важнее стола: они требуют действия и горят по срокам. */}
      <Assignments
        assignments={assignments ?? []}
        tripTrailers={tripTrailers}
        trailers={companyTrailers ?? []}
        documentsByOrder={documentsByOrder}
        amendmentsByOrder={amendmentsByOrder}
        ownByOrder={ownByOrder}
        currencyByOrder={currencyByOrder}
        policyByOrder={policyByOrder}
        trustByOrder={trustByOrder}
        changesByOrder={changesByOrder}
        fleet={fleet}
        capacityByOrder={capacityByOrder}
      />

      {!canTakeOrders ? (
        /*
         * Закрытый стол объясняется, а не показывается пустым списком:
         * причин две, и они требуют разных действий.
         */
        <Card stripe="warn">
          <CardBody className="flex flex-col items-start gap-3">
            <h2 className="text-[15px] font-semibold tracking-tight">{t.desk.closedTitle}</h2>
            <p className="max-w-xl text-[13px] leading-relaxed text-ink-muted">
              {state?.has_license && state?.has_insurance && !state?.documents_ok
                ? t.desk.closedExpired
                : t.desk.closedNoVehicle}
            </p>
            <Link
              href={`/${locale}/carrier/fleet`}
              className={buttonClass({ variant: 'primary', size: 'md' })}
            >
              {t.desk.openFleet}
            </Link>
          </CardBody>
        </Card>
      ) : (
        <>
          <BackhaulBlock
            rows={backhaul ?? []}
            radius={radius}
            region={region}
            i18n={i18n}
            locale={locale}
            currencyByOrder={currencyByOrder}
            quoteIds={[...quoteIds]}
          />

          <nav className="mb-5 flex flex-wrap gap-1.5">
            <Link
              href={`/${locale}/carrier/desk`}
              className={buttonClass({
                variant: region ? 'default' : 'primary',
                size: 'sm',
              })}
            >
              {t.desk.allRegions}
            </Link>
            {(regions ?? []).map((row) => (
              <Link
                key={row.city}
                href={`/${locale}/carrier/desk?region=${encodeURIComponent(row.city)}`}
                className={buttonClass({
                  variant: region === row.city ? 'primary' : 'default',
                  size: 'sm',
                })}
              >
                {m('desk.regionCount', { city: row.city, count: row.open_orders })}
              </Link>
            ))}
          </nav>

          <p className="label-micro mb-4">
            {m('desk.ordersCount', { count: (orders ?? []).length })}
          </p>
          {outPlates.length > 0 && (
            <p className="mb-4 text-[13px] text-warn">
              {m('maintenance.deskOut', { plates: outPlates.join(', ') })}{' '}
              <Link href={`/${locale}/carrier/maintenance`} className="text-accent hover:underline">
                {t.maintenance.nav} →
              </Link>
            </p>
          )}

          <DeskList
            orders={orders ?? []}
            vehicles={deskVehicles}
            combos={deskCombos}
            busy={busy}
            waiting={waiting}
            currencyByOrder={currencyByOrder}
            policyByOrder={policyByOrder}
            trustByOrder={trustByOrder}
            perKmByOrder={perKm}
            quoteIds={[...quoteIds]}
            myQuotes={myQuotes}
            matches={matches}
            today={todayInHelsinki()}
          />
        </>
      )}
    </main>
  );
}
