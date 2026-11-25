import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardBody, buttonClass } from '@/components/ui';
import { requireRole } from '@/lib/auth/guard';
import { accountPath } from '@/lib/auth/paths';
import { isLocale } from '@/lib/i18n';
import { createClient } from '@/lib/supabase/server';
import type { OrderAmendment, OrderStop, ShipperOffer, TripDocument } from '@/types/db';
import { OrdersView } from './OrdersView';
import { getViewerI18n } from '@/lib/i18n/viewer';
import { bankChangeMarks } from '@/lib/trust/sensitive';
import { loadOrderChanges } from '@/lib/orders/changes';
import { CapacitySuggestions } from '@/components/domain/capacity/CapacitySuggestions';
import { OrderInboxLine } from '@/components/domain/OrderInboxAddress';
import { loadEmailDraft, loadInboxAddress } from '@/lib/inbound/load';
import type { DirectCarrier } from './OffersPanel';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getViewerI18n(locale);
  return { title: t.orders.title };
}

export default async function OrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ new?: string; email?: string; space?: string }>;
}) {
  /* «+ Uusi tilaus» с обзора открывает форму сразу. */
  const query = await searchParams;
  /* ?space= — «Описать груз» у свободного места: черновик под это место, не на стол. */
  const spaceOffer = /^[0-9a-f-]{36}$/i.test(query.space ?? '') ? query.space! : null;
  const startNew = query.new === '1' || Boolean(query.email) || Boolean(spaceOffer);
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const viewer = await requireRole(locale, 'SHIPPER');
  const company = viewer.company!;

  const [{ t }, supabase] = await Promise.all([getViewerI18n(locale), createClient()]);

  /*
   * Колонки поимённо, а не select('*'): колонки назначения заказчику не
   * выдаются грантом (см. миграцию carrier_anonymity), и звёздочка
   * упёрлась бы в отказ доступа целиком.
   */
  const { data: orders } = await supabase
    .from('orders')
    .select(
      'id,ref,shipper_ref,order_type,haul_kind,container_feet,ldm,semi_features,tipper_config,site_pricing,site_rate_cents,planned_qty,material_code,planned_volume_m3,required_body,required_loading,trailer,trailer_plate,distance_km,rate_cents,comment,status,published_at,deadline_at,created_at,distance_source,distance_auto_km,route_geometry,route_bounds,dispatch_mode,contract_party,group_until,group_released_at,group_vehicle_ids,desk_contract,currency,pricing_mode,rate_per_km_cents',
    )
    .eq('shipper_company_id', company.id)
    /*
     * Выполненные сюда не попадают: у них своя вкладка, где лежат
     * документы, суммы и оценка. Список заказов — это то, что ещё в
     * работе, и держать в нём готовое значит удлинять его ровно на
     * величину оборота компании.
     */
    .neq('status', 'DONE')
    .order('created_at', { ascending: false });

  const orderIds = (orders ?? []).map((o) => o.id);

  /*
   * Отклики через RPC, а не вложенным select по order_offers.
   *
   * Две причины сразу. У заказчика нет и не должно быть политики чтения
   * vehicles — вложенные связи приходили пустыми. И состав того, что
   * заказчик вправе знать об исполнителе, должен быть записан в одном
   * месте явным списком колонок: компании-перевозчика там нет.
   *
   * IN_PROGRESS в списке наравне с ожиданием решения: после подтверждения
   * водителем заказчик должен видеть машину и водителя — без них не
   * выписать пропуск в порт.
   */
  const withCarrierIds = (orders ?? [])
    .filter(
      (o) =>
        o.status === 'REQUESTED' || o.status === 'AWAIT_DRIVER' || o.status === 'IN_PROGRESS',
    )
    .map((o) => o.id);

  const inProgressIds = (orders ?? []).filter((o) => o.status === 'IN_PROGRESS').map((o) => o.id);

  /*
   * Точки, отклики и правки зависят от списка заказов, но не друг от
   * друга, — значит идут вместе, а не в очередь.
   *
   * Цена очереди здесь не теоретическая: до базы примерно девяносто
   * миллисекунд в один конец независимо от того, что спрашиваешь, и три
   * последовательных похода стоили почти треть секунды ожидания на ровном
   * месте. Запросов столько же, ожидание одно.
   */
  const [{ data: stops }, { data: offers }, { data: amendmentRows }, { data: known }, { data: tripTrailerRows }, { data: tripDocs }] =
    await Promise.all([
    orderIds.length
      ? supabase.from('order_stops').select('*').in('order_id', orderIds).order('sequence')
      : Promise.resolve({ data: [] as OrderStop[] }),
    withCarrierIds.length
      ? supabase.rpc('offers_for_shipper', { p_order_ids: withCarrierIds })
      : Promise.resolve({ data: [] as ShipperOffer[] }),
    orderIds.length
      ? supabase.from('order_amendments').select('*').in('order_id', orderIds).order('created_at')
      : Promise.resolve({ data: [] as OrderAmendment[] }),
    /* Знакомые машины — для прямого назначения в форме и со стола. */
    supabase.rpc('known_vehicles_for_shipper'),
    /* Прицеп назначенного рейса (как номер машины) — функцией: колонка закрыта. */
    withCarrierIds.length
      ? supabase.rpc('shipper_trip_trailers', { p_order_ids: withCarrierIds })
      : Promise.resolve({ data: [] as { order_id: string; plate: string }[] }),
    /*
     * Снимки и документы идущего рейса: водитель шлёт их из приложения
     * по ходу, и заказчик видит состояние единицы при взятии сразу, а не
     * после закрытия.
     */
    inProgressIds.length
      ? supabase
          .from('order_documents')
          .select('*')
          .in('order_id', inProgressIds)
          .order('created_at')
      : Promise.resolve({ data: [] as TripDocument[] }),
  ]);

  const documentsByOrder: Record<string, TripDocument[]> = {};
  for (const doc of tripDocs ?? []) {
    (documentsByOrder[doc.order_id] ??= []).push(doc);
  }

  const stopsByOrder: Record<string, OrderStop[]> = {};
  for (const stop of stops ?? []) {
    (stopsByOrder[stop.order_id] ??= []).push(stop);
  }

  /*
   * К откликам — карточка перевозчика без имени: рейсы и приезд вовремя,
   * и значок «Tarkastettu» (только да/нет). Значки знакомых машин — с
   * перевозчиком там, где он заказчику и так известен.
   */
  /* Запрос цены (25.11.2026): цены предложений — отдельной функцией, связь по offer_id. */
  const quoteOrderIds = (orders ?? []).filter((o) => o.pricing_mode === 'QUOTE' && withCarrierIds.includes(o.id)).map((o) => o.id);
  const [{ data: scores }, { data: badges }, { data: knownBadges }, { data: quoteRows }] = await Promise.all([
    (offers ?? []).length
      ? supabase.rpc('offer_scorecards', { p_order_ids: withCarrierIds })
      : Promise.resolve({ data: [] }),
    (offers ?? []).length
      ? supabase.rpc('verification_badges_for_offers', { p_order_ids: withCarrierIds })
      : Promise.resolve({ data: [] as { offer_id: string; verified: boolean }[] }),
    (known ?? []).length
      ? supabase.rpc('verification_badges_for_known')
      : Promise.resolve({ data: [] as { vehicle_id: string; verified: boolean; carrier_id: string | null }[] }),
    quoteOrderIds.length
      ? supabase.rpc('offer_quotes', { p_order_ids: quoteOrderIds })
      : Promise.resolve({ data: [] as { offer_id: string; price_cents: number; note: string; price_updated_at: string }[] }),
  ]);
  const quoteByOffer = new Map((quoteRows ?? []).map((q) => [q.offer_id, q]));
  const scoreByOffer = new Map((scores ?? []).map((s) => [s.offer_id, s]));
  const verifiedOffers = new Set((badges ?? []).filter((b) => b.verified).map((b) => b.offer_id));
  const badgeByVehicle = new Map((knownBadges ?? []).map((b) => [b.vehicle_id, b]));
  /* Перевозчики, известные заказчику по имени (прямые машины): отметка о смене счёта за 30 дней. */
  /*
   * Сторона договора по каждому назначенному заказу — и по первому рейсу
   * нового перевозчика, которого нет среди «знакомых машин» (17.11.2026).
   */
  const { data: orderCarrierRows } = withCarrierIds.length
    ? await supabase.rpc('shipper_order_carriers', { p_order_ids: withCarrierIds })
    : { data: [] as { order_id: string; carrier_id: string; carrier_name: string; carrier_business_id: string; carrier_iban: string; carrier_bic: string }[] };
  const bankMarks = await bankChangeMarks([
    ...(knownBadges ?? []).map((b) => b.carrier_id),
    ...(orderCarrierRows ?? []).map((r) => r.carrier_id),
  ]);
  const carrierByOrder: Record<string, DirectCarrier> = Object.fromEntries(
    (orderCarrierRows ?? []).map((r) => [
      r.order_id,
      {
        id: r.carrier_id,
        name: r.carrier_name,
        businessId: r.carrier_business_id,
        iban: r.carrier_iban || null,
        bankChangedAt: bankMarks[r.carrier_id] ?? null,
      },
    ]),
  );
  const knownVehicles = (known ?? []).map((v) => {
    const carrierId = badgeByVehicle.get(v.vehicle_id)?.carrier_id ?? null;
    return {
      ...v,
      verified: badgeByVehicle.get(v.vehicle_id)?.verified ?? false,
      carrier_id: carrierId,
      carrier_bank_changed_at: carrierId ? (bankMarks[carrierId] ?? null) : null,
    };
  });

  const offersByOrder: Record<string, ShipperOffer[]> = {};
  for (const offer of (offers ?? []) as ShipperOffer[]) {
    const score = scoreByOffer.get(offer.offer_id);
    const verified = verifiedOffers.has(offer.offer_id);
    const priced = quoteByOffer.get(offer.offer_id);
    const quote = priced
      ? { price_cents: priced.price_cents, quote_note: priced.note, price_updated_at: priced.price_updated_at }
      : {};
    (offersByOrder[offer.order_id] ??= []).push(
      score
        ? { ...offer, ...quote, verified, trips: score.trips, on_time_pct: score.on_time_pct }
        : { ...offer, ...quote, verified },
    );
  }

  /*
   * Журнал правок маршрута (ТЗ §8). Читается тем же порядком, что и
   * документы: одним запросом на все заказы, а не по одному на карточку.
   * Заказчику он показывает, что он сам поменял после старта, — карточка
   * идущего рейса иначе не отличается от той, которую взял перевозчик.
   */
  /* Режим цены, пробег по маршруту и сообщения водителя — для правок после публикации. */
  const [changesByOrder, inbox, emailDraft] = await Promise.all([
    loadOrderChanges(orderIds),
    /* Заказ из пересланного письма: адрес компании и черновик по ссылке ?email=. */
    company.status === 'ACTIVE' ? loadInboxAddress() : Promise.resolve(null),
    company.status === 'ACTIVE' ? loadEmailDraft(query.email, locale) : Promise.resolve(null),
  ]);

  const amendmentsByOrder: Record<string, OrderAmendment[]> = {};
  for (const row of amendmentRows ?? []) {
    (amendmentsByOrder[row.order_id] ??= []).push(row);
  }

  return (
    <main className="cab-page">
      <h1 className="page-title">{t.orders.title}</h1>
      <p className="mt-2 mb-6 max-w-xl text-[13px] leading-relaxed text-ink-muted">
        {t.orders.subtitle}
      </p>

      {/* Публиковать может только активная компания — объясняем это до формы. */}
      {company.status !== 'ACTIVE' ? (
        <Card stripe="warn">
          <CardBody className="flex flex-col items-start gap-3">
            <p className="text-[13px] text-ink">{t.orderForm.needActive}</p>
            <Link
              href={accountPath(locale)}
              className={buttonClass({ variant: 'primary', size: 'md' })}
            >
              {t.requisites.openForm}
            </Link>
          </CardBody>
        </Card>
      ) : (
        <>
        {inbox && (
          <div className="mb-4">
            <OrderInboxLine address={inbox.address} />
          </div>
        )}
        {/* Догрузы: машины по пути со свободным местом — к частичным грузам. */}
        <CapacitySuggestions locale={locale} orders={orders ?? []} />
        <OrdersView
          orders={orders ?? []}
          stopsByOrder={stopsByOrder}
          offersByOrder={offersByOrder}
          tripTrailerByOrder={Object.fromEntries((tripTrailerRows ?? []).map((r) => [r.order_id, r.plate]))}
          amendmentsByOrder={amendmentsByOrder}
          changesByOrder={changesByOrder}
          knownVehicles={knownVehicles}
          carrierByOrder={carrierByOrder}
          documentsByOrder={documentsByOrder}
          startNew={startNew}
          emailDraft={emailDraft}
          capacityOfferId={spaceOffer}
        />
        </>
      )}
    </main>
  );
}
