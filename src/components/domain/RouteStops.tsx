'use client';

import { Badge, Waypoint, WaypointList } from '@/components/ui';
import { stopTitle, type HaulKind } from '@/lib/orders/haul';
import { markAt, markOf } from '@/lib/orders/position';
import { showsEta } from '@/lib/orders/progress';
import { scheduledZone, stopEta, stopTime } from '@/lib/orders/stopTime';
import { useI18n } from '@/lib/i18n/provider';
import type { DeskStop, OrderStop, PlaceKind, StopRole } from '@/types/db';

type EtaSource = 'ROUTE' | 'TRAFFIC' | 'CARRIER' | 'DRIVER';

/**
 * Маршрут заказа.
 *
 * Принимает и точку из таблицы, и точку со стола: у второй нет ни
 * контактов, ни получателя груза, и компонент их просто не запрашивает.
 * Тип с необязательными полями сделал бы отсутствие данных неотличимым
 * от незаполненного поля.
 */
type AnyStop = (OrderStop | DeskStop) & {
  contact_name?: string | null;
  contact_phone?: string | null;
  consignee?: string | null;
  /*
   * Координата отметки. У точки со стола её нет и быть не может: стол
   * показывает ещё не взятые заказы, в которых никто никуда не ездил.
   */
  arrived_at?: string | null;
  completed_at?: string | null;
  eta_at?: string | null;
  eta_source?: EtaSource | null;
  completed_lat?: number | null;
  completed_lon?: number | null;
  completed_accuracy_m?: number | null;
  arrived_lat?: number | null;
  arrived_lon?: number | null;
  /* Страна точки — от неё пояс её времени (src/lib/orders/stopTime). */
  country?: string | null;
};

export function RouteStops({
  stops,
  haulKind = 'TRAILER',
  arrivalPlace = false,
}: {
  stops: AnyStop[];
  /* Где водитель отметил прибытие — только заказчику и оператору (PRIVACY 2.4). */
  arrivalPlace?: boolean;
  /* Забор и возврат называются по единице: у контейнера нет перевозчика прицепа. */
  haulKind?: HaulKind;
}) {
  const { t, m, f } = useI18n();

  const title = (stop: AnyStop) =>
    stop.role === 'PICKUP' && stop.place_kind
      ? `${stopTitle(t, 'PICKUP', haulKind)} · ${t.placeKind[stop.place_kind as PlaceKind]}`
      : stop.role === 'CONTINUATION' && stop.external_ref
        ? `${t.stopKind.CONTINUATION} · ${stop.external_ref}`
        : stopTitle(t, stop.role as StopRole, haulKind);

  /*
   * На концах рейса к месту добавляется состояние прицепа: его цепляют и
   * оставляют как с грузом, так и пустым, и водителю это надо знать до
   * приезда — от этого зависит, что он делает на площадке.
   */
  const primary = (stop: AnyStop) => {
    const base = stop.place_name ?? stop.company_name ?? stop.address;
    if (stop.trailer_loaded === null || stop.trailer_loaded === undefined) return base;
    return `${base} — ${stop.trailer_loaded ? t.orderForm.trailerLoaded : t.orderForm.trailerEmpty}`;
  };

  const secondary = (stop: AnyStop) => {
    const parts = [stop.address];
    if (stop.contact_name) {
      parts.push(stop.contact_phone ? `${stop.contact_name} · ${stop.contact_phone}` : stop.contact_name);
    }
    if (stop.consignee) {
      parts.push(m('stop.consignee', { label: t.order.consignee, name: stop.consignee }));
    }
    return parts.join(' · ');
  };

  /*
   * Дата и время — местные настенные, поэтому собираются из двух полей,
   * а не форматируются как момент времени.
   */
  const meta = (stop: AnyStop) => {
    if (!stop.scheduled_date) return undefined;
    const date = f.date(`${stop.scheduled_date}T12:00:00Z`);
    if (!stop.scheduled_time) return date;
    const zone = scheduledZone(stop.scheduled_date, stop.scheduled_time, stop.country, f.zone);
    return `${date} ${stop.scheduled_time.slice(0, 5)}${zone ? ` ${zone}` : ''}`;
  };

  /*
   * Вес и пломба — то, по чему решают, берётся ли машина за рейс вообще.
   * Пилюлями, а не строкой: их ищут глазами, а не читают.
   */
  const tags = (stop: AnyStop) => {
    const chips: React.ReactNode[] = [];

    if (stop.cargo_weight_kg) {
      chips.push(
        <Badge key="weight" tone="neutral">
          {m('stop.weight', { tonnes: stop.cargo_weight_kg / 1000 })}
        </Badge>,
      );
    }
    if (stop.seal_required) {
      chips.push(
        <Badge key="seal" tone="warn">
          {t.order.sealRequired}
        </Badge>,
      );
    }

    /*
     * Отметка на карте — пилюлей рядом с весом, а не строкой мелким
     * шрифтом. Показывается только у пройденных точек: у непройденной её
     * отсутствие означает «ещё не были», и путать это с «были, но не
     * записались» нельзя — второе разбирают, первое нет.
     *
     * Показывается не координата, а расхождение с адресом. Пара чисел в
     * споре не говорит ничего; «отмечено в 4 км от адреса» говорит всё.
     */
    /*
     * Прибытие и окончание работ — из приложения водителя. По разнице
     * между ними виден простой на точке, ради которого прибытие и
     * отмечается отдельно.
     */
    /*
     * Оценка прибытия — у следующей точки, пока на неё не приехали. После
     * прибытия пилюля уступает место факту: две цифры рядом заставили бы
     * гадать, какая из них правда.
     */
    if (showsEta(stop)) {
      chips.push(
        <Badge key="eta" tone="info">
          {m('trip.etaAt', {
            time: stopEta(f, stop.eta_at, stop.country),
            source: t.trip.etaSource[stop.eta_source ?? 'ROUTE'],
          })}
        </Badge>,
      );
    }

    if (stop.arrived_at) {
      chips.push(
        <Badge key="arrived" tone="neutral">
          {m('trip.arrivedAt', { time: stopTime(f, stop.arrived_at, stop.country) })}
          {arrivalPlace && arrivalMark(stop)}
        </Badge>,
      );
    }
    if (stop.completed_at) {
      chips.push(
        <Badge key="done" tone="ok">
          {m('trip.completedAt', { time: stopTime(f, stop.completed_at, stop.country) })}
        </Badge>,
      );
    }

    if (stop.completed_at) {
      const mark = markOf(stop);

      if (mark.kind === 'none') {
        chips.push(
          <Badge key="mark" tone="warn">
            {t.trip.noPosition}
          </Badge>,
        );
      } else if (mark.kind === 'unknown') {
        chips.push(
          <Badge key="mark" tone="neutral">
            {m('trip.markedHere')}
          </Badge>,
        );
      } else {
        chips.push(
          <Badge key="mark" tone={mark.kind === 'far' ? 'warn' : 'ok'}>
            {mark.kind === 'far'
              ? m('trip.markedFar', { km: mark.meters / 1000 })
              : m('trip.markedNear', { meters: mark.meters })}
          </Badge>,
        );
      }
    }

    return chips.length > 0 ? chips : undefined;
  };

  /* Расстояние прибытия до адреса — тем же правилом, что у отметки «пройдена». */
  function arrivalMark(stop: AnyStop) {
    const mark = markAt(stop, stop.arrived_lat, stop.arrived_lon);
    if (mark.kind === 'far') return ` · ${m('trip.arrivedFar', { km: mark.meters / 1000 })}`;
    if (mark.kind === 'near') return ` · ${m('trip.arrivedNear', { meters: mark.meters })}`;
    return null;
  }

  return (
    <WaypointList>
      {stops.map((stop) => (
        <Waypoint
          key={stop.id}
          kind={stop.role as StopRole}
          title={title(stop)}
          primary={primary(stop)}
          secondary={secondary(stop)}
          meta={meta(stop)}
          tags={tags(stop)}
          note={stop.note ?? undefined}
        />
      ))}
    </WaypointList>
  );
}
