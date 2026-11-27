/**
 * Облегчённый список точек карты водителя: страница → браузер.
 *
 * С югом Европы точек больше двенадцати тысяч. Объект с полями на каждую
 * весил бы вдвое больше: ключи повторялись бы 12 000 раз. Поэтому
 * кортеж, а признаки — битами одного числа. Тексты карточек (часы,
 * цены, описание) сюда не входят — их отдаёт placeCardAction по нажатию.
 *
 * Без импортов: проверяется node --test.
 */

export type Adr = 'ALLOWED' | 'NOT_ALLOWED' | null;

export type Place = {
  id: string;
  country: string;
  kinds: string[];
  name: string;
  network: string | null;
  address: string | null;
  lat: number;
  lon: number;
  approx: boolean;
  free: boolean;
  paid: boolean;
  secured: boolean;
  sauna: boolean;
  warning: boolean;
  adr: Adr;
};

/** [id, country, kinds через запятую, name, network, address, lat, lon, флаги]. */
export type WirePlace = [string, string, string, string, string | null, string | null, number, number, number];

const BIT = {
  approx: 1,
  free: 2,
  paid: 4,
  secured: 8,
  sauna: 16,
  warning: 32,
  adrAllowed: 64,
  adrNotAllowed: 128,
} as const;

/* 5 знаков после запятой — около метра; больше браузеру не нужно. */
const round = (x: number) => Math.round(x * 1e5) / 1e5;

export function toWire(p: Place): WirePlace {
  const flags =
    (p.approx ? BIT.approx : 0) |
    (p.free ? BIT.free : 0) |
    (p.paid ? BIT.paid : 0) |
    (p.secured ? BIT.secured : 0) |
    (p.sauna ? BIT.sauna : 0) |
    (p.warning ? BIT.warning : 0) |
    (p.adr === 'ALLOWED' ? BIT.adrAllowed : 0) |
    (p.adr === 'NOT_ALLOWED' ? BIT.adrNotAllowed : 0);
  return [p.id, p.country, p.kinds.join(','), p.name, p.network, p.address, round(p.lat), round(p.lon), flags];
}

export function fromWire(w: WirePlace): Place {
  const [id, country, kinds, name, network, address, lat, lon, flags] = w;
  return {
    id,
    country,
    kinds: kinds ? kinds.split(',') : [],
    name,
    network,
    address,
    lat,
    lon,
    approx: Boolean(flags & BIT.approx),
    free: Boolean(flags & BIT.free),
    paid: Boolean(flags & BIT.paid),
    secured: Boolean(flags & BIT.secured),
    sauna: Boolean(flags & BIT.sauna),
    warning: Boolean(flags & BIT.warning),
    adr: flags & BIT.adrAllowed ? 'ALLOWED' : flags & BIT.adrNotAllowed ? 'NOT_ALLOWED' : null,
  };
}
