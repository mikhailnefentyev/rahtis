'use client';

import { DeskList, type DeskQuote } from '../carrier/desk/DeskList';
import { OffersPanel } from '../shipper/orders/OffersPanel';
import { OrderForm } from '../shipper/orders/OrderForm';
import type { DeskOrder, ShipperOffer, ShipperOrder, Vehicle } from '@/types/db';

/*
 * Витрина запроса цены (25.11.2026): форма заказа, карточки стола и
 * предложения у заказчика на выдуманных данных. Только для разработки:
 * витрина (page.dev.tsx) в боевую сборку не попадает. Действия форм не
 * вызываются: смотрится только вид.
 */

const stop = (id: string, sequence: number, role: string, city: string, date: string) => ({
  id,
  sequence,
  role,
  place_kind: 'ADDRESS',
  place_name: city,
  city,
  scheduled_date: date,
  scheduled_time: '08:00',
  cargo_weight_kg: 12000,
  lat: 60.2,
  lon: 24.9,
});

const deskOrder = (over: Partial<DeskOrder> & { id: string; ref: string }): DeskOrder =>
  ({
    order_type: 'ONE_WAY',
    haul_kind: 'SEMI',
    container_feet: null,
    ldm: 13.6,
    trailer: null,
    trailer_plate: null,
    distance_km: 412,
    rate_cents: null,
    comment: null,
    shipper_name: null,
    published_at: '2026-11-24T08:00:00Z',
    pickup_city: 'Vantaa',
    pickup_date: '2026-11-27',
    pickup_time: '08:00',
    finish_city: 'Oulu',
    offers_count: 0,
    taken_by_me: false,
    route_geometry: null,
    route_bounds: null,
    stops: [stop('s1', 0, 'PICKUP', 'Vantaa', over.pickup_date ?? '2026-11-27'), stop('s2', 1, 'DELIVERY', 'Oulu', '2026-11-28')],
    group_until: null,
    group_vehicle_ids: null,
    desk_contract: 'CARRIER',
    requirements: {},
    ...over,
  }) as unknown as DeskOrder;

const vehicle = { id: 'v1', plate: 'ABC-123', vehicle_class: 'TRACTOR' } as unknown as Vehicle;

export function QuoteShowcase() {
  const orders: DeskOrder[] = [
    deskOrder({ id: 'q1', ref: 'FI-2026-1041', pickup_date: '2026-11-20', offers_count: 2 }),
    deskOrder({ id: 'q2', ref: 'FI-2026-1042', offers_count: 4, taken_by_me: true }),
    deskOrder({ id: 'f1', ref: 'FI-2026-1043', rate_cents: 68000, offers_count: 1 }),
  ];
  const myQuotes: Record<string, DeskQuote> = { q2: { priceCents: 61500, note: 'Auto vapaa jo torstaina.' } };

  const order = {
    id: 'q3',
    ref: 'FI-2026-1044',
    status: 'REQUESTED',
    pricing_mode: 'QUOTE',
    rate_cents: null,
    currency: 'EUR',
    deadline_at: null,
    distance_km: 412,
  } as unknown as ShipperOrder;
  const offer = (no: number, price: number, note: string | null, updated: string | null): ShipperOffer =>
    ({
      order_id: 'q3',
      offer_id: `o${no}`,
      variant_no: no,
      rating: no === 2 ? 4.8 : null,
      make: 'Volvo FH',
      axles: 3,
      euro_class: 'EURO6',
      base_city: 'Vantaa',
      languages: ['fi', 'en'],
      plate: null,
      driver_name: null,
      is_chosen: false,
      is_assigned: false,
      created_at: '2026-11-25T08:0' + no + ':00Z',
      price_cents: price,
      quote_note: note,
      price_updated_at: updated ?? '2026-11-25T08:0' + no + ':00Z',
      trips: no === 2 ? 14 : undefined,
      on_time_pct: no === 2 ? 93 : null,
    }) as unknown as ShipperOffer;

  return (
    <div className="flex flex-col gap-8">
      <div id="quote-form">
        <OrderForm knownVehicles={[]} onPublished={() => {}} />
      </div>
      <div id="quote-desk">
        <DeskList
          orders={orders}
          vehicles={[vehicle]}
          quoteIds={['q1', 'q2']}
          myQuotes={myQuotes}
          today="2026-11-25"
        />
      </div>
      <div id="quote-offers" className="rounded-card border border-line bg-surface p-4">
        <OffersPanel
          order={order}
          offers={[
            offer(1, 64000, null, null),
            offer(2, 59000, 'Lähtö Vantaalta klo 7.', '2026-11-25T09:15:00Z'),
            offer(3, 71500, null, null),
          ]}
        />
      </div>
    </div>
  );
}
