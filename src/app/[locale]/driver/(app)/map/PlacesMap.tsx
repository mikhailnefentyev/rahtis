'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { cn } from '@/lib/cn';
import { isMapConfigured, maptilerKey } from '@/lib/env';
import { useI18n } from '@/lib/i18n/provider';
import { fromWire, type Place, type WirePlace } from '@/lib/driverPlaces/wire';
import { searchPlaces } from '@/lib/driverPlaces/search';
import { locateAreaAction, placeCardAction, type PlaceCardData } from '@/lib/driverApp/placesActions';
import { SuggestPlace, CorrectionButton, type MySuggestion, type PickedPoint } from './SuggestPlace';

export type { Place };

export type PlaceKind = 'FUEL' | 'GAS' | 'CHARGING' | 'PARKING' | 'SHOWER' | 'SERVICE';

const KINDS: PlaceKind[] = ['PARKING', 'FUEL', 'GAS', 'CHARGING', 'SHOWER', 'SERVICE'];

/*
 * Цвет точки по самому редкому из её видов: зарядок и газа единицы на
 * тысячи стоянок, и среди моря стоянок их надо видеть.
 * Hex'ами — maplibre рисует на канве и переменные CSS не читает.
 */
const COLOR: Record<PlaceKind, string> = {
  CHARGING: '#c98a00',
  GAS: '#a3307d',
  PARKING: '#4448cf',
  SHOWER: '#0e8a6a',
  SERVICE: '#8f5e0c',
  FUEL: '#0d647f',
};
const PRIORITY: PlaceKind[] = ['CHARGING', 'GAS', 'PARKING', 'SHOWER', 'SERVICE', 'FUEL'];
const colorOf = (kinds: string[]) => COLOR[PRIORITY.find((k) => kinds.includes(k)) ?? 'FUEL'];

/* Тот же приём, что в RouteMap: библиотека грузится из public мимо сборщика. */
const MAPLIBRE_URL = '/maplibre/maplibre-gl.mjs';

type LngLat = { lat: number; lon: number };

function km(a: LngLat, b: LngLat): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/**
 * Навигация — в Google Maps: приложение на Android и iPhone, браузер
 * везде ещё. Точку с приблизительными координатами ищем по названию и
 * адресу: норвежскую площадку карты найдут точнее, чем центр коммуны.
 */
function navigateUrl(place: Place): string {
  const destination = place.approx
    ? encodeURIComponent([place.name, place.address].filter(Boolean).join(', '))
    : `${place.lat},${place.lon}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}

type MapHandle = {
  getSource: (id: string) => { setData: (data: unknown) => void } | undefined;
  flyTo: (options: { center: [number, number]; zoom: number }) => void;
  remove: () => void;
};

/* Карточки, уже полученные с сервера: повторное нажатие — без запроса. */
const cards = new Map<string, PlaceCardData>();

/*
 * Справочник точек (07.12.2026): страница даёт адрес с версией, список
 * берётся один раз. Повторное открытие вкладки — из памяти, после
 * перезапуска — из кэша телефона (ответ помечен immutable), без связи —
 * из сохранённой копии в Cache Storage.
 */
const loaded = new Map<string, Place[]>();
const PLACES_CACHE = 'rahtis-driver-places';

async function fetchPlaces(src: string): Promise<Place[]> {
  const hit = loaded.get(src);
  if (hit) return hit;
  let rows: WirePlace[] | null = null;
  try {
    const response = await fetch(src, { credentials: 'same-origin' });
    if (!response.ok) throw new Error(String(response.status));
    if ('caches' in window) {
      const copy = response.clone();
      void caches
        .open(PLACES_CACHE)
        .then(async (cache) => {
          /* Хранится одна версия: старые адреса убираются. */
          for (const key of await cache.keys()) await cache.delete(key);
          await cache.put(src, copy);
        })
        .catch(() => {});
    }
    rows = (await response.json()) as WirePlace[];
  } catch {
    if ('caches' in window) {
      const cache = await caches.open(PLACES_CACHE).catch(() => null);
      const saved = (await cache?.match(src)) ?? (await cache?.keys().then((keys) => (keys[0] ? cache.match(keys[0]) : undefined)));
      if (saved) rows = (await saved.json()) as WirePlace[];
    }
  }
  if (!rows) throw new Error('places unavailable');
  const places = rows.map(fromWire);
  loaded.set(src, places);
  return places;
}

/**
 * Карта точек для водителя: поиск, фильтры, карта, карточка выбранной
 * точки, предложение новой точки и ближайшие к водителю.
 *
 * Точки — один слой GeoJSON с кластерами: тысячи маркеров DOM на
 * телефоне тормозили бы, слой на канве — нет.
 */
export function PlacesMap({ src, mine }: { src: string; mine: MySuggestion[] }) {
  const { t, m, f } = useI18n();
  const [state, setState] = useState<{ src: string; places: Place[] | null; failed: boolean }>(() => ({
    src,
    places: loaded.get(src) ?? null,
    failed: false,
  }));
  useEffect(() => {
    if (loaded.has(src)) return;
    let cancelled = false;
    fetchPlaces(src).then(
      (list) => !cancelled && setState({ src, places: list, failed: false }),
      () => !cancelled && setState({ src, places: null, failed: true }),
    );
    return () => {
      cancelled = true;
    };
  }, [src]);
  const current = state.src === src ? state : { src, places: loaded.get(src) ?? null, failed: false };
  const places = useMemo(() => current.places ?? [], [current.places]);
  const listLoading = !current.places && !current.failed;
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [kinds, setKinds] = useState<PlaceKind[]>(KINDS);
  const [onlyFree, setOnlyFree] = useState(false);
  const [onlyPaid, setOnlyPaid] = useState(false);
  const [onlySecured, setOnlySecured] = useState(false);
  const [onlyAdr, setOnlyAdr] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [me, setMe] = useState<LngLat | null>(null);
  const [locating, setLocating] = useState(false);
  /* Режим «ткни в карту»: форма предложения ждёт точку. */
  const [picking, setPicking] = useState(false);
  const pickingRef = useRef(false);
  const [picked, setPicked] = useState<PickedPoint | null>(null);
  useEffect(() => {
    pickingRef.current = picking;
  }, [picking]);

  const visible = useMemo(
    () =>
      places.filter(
        (p) =>
          p.kinds.some((k) => kinds.includes(k as PlaceKind)) &&
          /* «Ilmainen» и «Maksullinen» вместе — любая из двух, а не обе сразу. */
          (!(onlyFree || onlyPaid) || (onlyFree && p.free) || (onlyPaid && p.paid)) &&
          (!onlySecured || p.secured) &&
          (!onlyAdr || p.adr === 'ALLOWED'),
      ),
    [places, kinds, onlyFree, onlyPaid, onlySecured, onlyAdr],
  );

  const geojson = useMemo(
    () => ({
      type: 'FeatureCollection',
      features: visible.map((p) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
        properties: { id: p.id, color: colorOf(p.kinds), warning: p.warning ? 1 : 0 },
      })),
    }),
    [visible],
  );

  const selected = places.find((p) => p.id === selectedId) ?? null;
  const nearest = useMemo(
    () =>
      me
        ? visible
            .map((p) => ({ place: p, distance: km(me, p) }))
            .sort((a, b) => a.distance - b.distance)
            .slice(0, 12)
        : [],
    [me, visible],
  );

  const drawable = isMapConfigured();

  /* Карта создаётся один раз; данные меняются через setData ниже. */
  const initial = useRef(geojson);
  useEffect(() => {
    if (!drawable || !container.current) return;
    let cancelled = false;

    (async () => {
      try {
        const maplibre = (await import(
          /* turbopackIgnore: true */ /* webpackIgnore: true */
          MAPLIBRE_URL
        )) as unknown as typeof import('maplibre-gl');
        if (cancelled || !container.current) return;

        const map = new maplibre.Map({
          container: container.current,
          style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${maptilerKey()}`,
          center: [16, 52],
          zoom: 3.2,
          attributionControl: { compact: true },
        });
        mapRef.current = map as unknown as MapHandle;
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), 'top-right');

        const geolocate = new maplibre.GeolocateControl({
          positionOptions: { enableHighAccuracy: true },
          trackUserLocation: true,
        });
        map.addControl(geolocate, 'top-right');
        geolocate.on('geolocate', (e) => {
          setMe({ lat: e.coords.latitude, lon: e.coords.longitude });
        });

        map.on('load', () => {
          if (cancelled) return;
          map.addSource('places', {
            type: 'geojson',
            data: initial.current as never,
            cluster: true,
            clusterRadius: 36,
            clusterMaxZoom: 9,
          });
          map.addLayer({
            id: 'clusters',
            type: 'circle',
            source: 'places',
            filter: ['has', 'point_count'],
            paint: {
              'circle-color': '#0e1619',
              'circle-opacity': 0.72,
              'circle-radius': ['step', ['get', 'point_count'], 12, 10, 16, 50, 22],
              'circle-stroke-width': 2,
              'circle-stroke-color': '#ffffff',
            },
          });
          map.addLayer({
            id: 'points',
            type: 'circle',
            source: 'places',
            filter: ['!', ['has', 'point_count']],
            paint: {
              'circle-color': ['get', 'color'],
              'circle-radius': 8,
              'circle-stroke-width': ['case', ['==', ['get', 'warning'], 1], 3, 2],
              'circle-stroke-color': ['case', ['==', ['get', 'warning'], 1], '#c2410c', '#ffffff'],
            },
          });

          map.on('click', (e) => {
            if (!pickingRef.current) return;
            setPicked({ lat: e.lngLat.lat, lon: e.lngLat.lng });
            setPicking(false);
          });
          map.on('click', 'clusters', (e) => {
            if (pickingRef.current) return;
            const feature = e.features?.[0];
            if (!feature || feature.geometry.type !== 'Point') return;
            const [lon, lat] = feature.geometry.coordinates;
            map.easeTo({ center: [lon, lat], zoom: map.getZoom() + 2 });
          });
          map.on('click', 'points', (e) => {
            if (pickingRef.current) return;
            const id = e.features?.[0]?.properties?.id;
            if (typeof id === 'string') setSelectedId(id);
          });
          for (const layer of ['clusters', 'points']) {
            map.on('mouseenter', layer, () => (map.getCanvas().style.cursor = 'pointer'));
            map.on('mouseleave', layer, () => (map.getCanvas().style.cursor = ''));
          }
          setReady(true);
        });
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [drawable]);

  /* Фильтры меняют данные слоя, а не пересоздают карту. */
  useEffect(() => {
    if (!ready) return;
    mapRef.current?.getSource('places')?.setData(geojson);
  }, [geojson, ready]);

  const focus = (place: Place) => {
    setSelectedId(place.id);
    mapRef.current?.flyTo({ center: [place.lon, place.lat], zoom: 12 });
  };

  const locate = () => {
    if (!('geolocation' in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMe({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  };

  const toggleKind = (kind: PlaceKind) =>
    setKinds((current) =>
      current.includes(kind)
        ? current.length === 1
          ? current
          : current.filter((k) => k !== kind)
        : [...current, kind],
    );

  return (
    <div className="flex flex-col gap-3">
      <PlaceSearch
        places={places}
        onPlace={focus}
        onArea={(lat, lon) => mapRef.current?.flyTo({ center: [lon, lat], zoom: 10 })}
      />

      <FilterMenu
        places={places}
        kinds={kinds}
        onKind={toggleKind}
        onAllKinds={() => setKinds(KINDS)}
        features={[
          { label: t.places.free, on: onlyFree, toggle: () => setOnlyFree((v) => !v) },
          { label: t.places.paidFilter, on: onlyPaid, toggle: () => setOnlyPaid((v) => !v) },
          { label: t.places.secured, on: onlySecured, toggle: () => setOnlySecured((v) => !v) },
          { label: t.places.adrFilter, on: onlyAdr, toggle: () => setOnlyAdr((v) => !v) },
        ]}
        onReset={() => {
          setKinds(KINDS);
          setOnlyFree(false);
          setOnlyPaid(false);
          setOnlySecured(false);
          setOnlyAdr(false);
        }}
      />

      {drawable && !failed ? (
        <div className="relative">
          <div
            ref={container}
            role="application"
            aria-label={t.driverApp.map}
            className={cn(
              'h-[55vh] min-h-72 w-full overflow-hidden rounded-card border bg-sunken',
              picking ? 'border-accent ring-2 ring-accent' : 'border-line',
            )}
          />
          {!ready && <div aria-hidden className="shimmer pointer-events-none absolute inset-0 rounded-card bg-sunken" />}
          {picking && (
            <p className="pointer-events-none absolute inset-x-3 top-3 rounded-control bg-ink/85 px-3 py-2 text-center text-[14px] font-semibold text-surface">
              {t.places.suggest.pickHint}
            </p>
          )}
        </div>
      ) : (
        <p className="rounded-card border border-line bg-surface px-4 py-3 text-[15px] text-ink-muted">
          {t.places.noMap}
        </p>
      )}

      <p className="text-[13px] text-ink-muted">
        {listLoading ? t.places.loading : current.failed ? t.places.loadFailed : m('places.count', { count: visible.length })}
      </p>
      {selected && (
        <PlaceCard
          key={selected.id}
          place={selected}
          distance={me ? km(me, selected) : null}
          onClose={() => setSelectedId(null)}
        />
      )}

      <SuggestPlace
        me={me}
        picked={picked}
        canPick={drawable && !failed && ready}
        picking={picking}
        onPick={() => setPicking((v) => !v)}
        onClearPicked={() => setPicked(null)}
        mine={mine}
      />

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-semibold">{t.places.nearest}</h2>
          {!me && (
            <button
              type="button"
              onClick={locate}
              disabled={locating}
              className="h-11 rounded-control border border-line px-4 text-[15px] font-semibold text-accent"
            >
              {locating ? t.places.locating : t.places.locate}
            </button>
          )}
        </div>
        {me ? (
          <ul className="divide-y divide-line rounded-card border border-line bg-surface">
            {nearest.map(({ place, distance }) => (
              <li key={place.id}>
                <button
                  type="button"
                  onClick={() => focus(place)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <PlaceLine place={place} />
                  <span className="shrink-0 font-mono text-[15px]">{f.decimal(distance, distance < 10 ? 1 : 0)} km</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-ink-muted">{t.places.locateHint}</p>
        )}
      </section>
    </div>
  );
}

/** Строка точки в списках: цвет, название, виды и метки. */
function PlaceLine({ place }: { place: Place }) {
  const { t } = useI18n();
  return (
    <span className="min-w-0">
      <span className="flex items-center gap-2">
        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: colorOf(place.kinds) }} />
        <span className="truncate text-[16px] font-semibold">{place.name}</span>
      </span>
      <span className="block truncate text-[14px] text-ink-muted">
        {[place.address, place.kinds.map((k) => t.places.kind[k as PlaceKind]).join(' · ')].filter(Boolean).join(' · ')}
        {place.free && ` · ${t.places.free}`}
        {place.paid && ` · ${t.places.paid}`}
        {place.adr === 'ALLOWED' && ` · ${t.places.adrOk}`}
        {place.adr === 'NOT_ALLOWED' && ` · ${t.places.adrNo}`}
      </span>
    </span>
  );
}

/**
 * Поиск по всем точкам всех стран: название, сеть, адрес, ближайший пункт.
 *
 * Список ищется в браузере (работает и без связи). «Näytä kartalla» —
 * город или местность через геокодер на сервере, только по нажатию: вызов
 * платный.
 */
function PlaceSearch({
  places,
  onPlace,
  onArea,
}: {
  places: Place[];
  onPlace: (place: Place) => void;
  onArea: (lat: number, lon: number) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [area, setArea] = useState<'idle' | 'busy' | 'missing'>('idle');

  const results = useMemo(() => (query.trim().length >= 2 ? searchPlaces(places, query, 8) : []), [places, query]);
  const offerArea = query.trim().length >= 2;
  /* Пункты списка: точки, затем «Näytä kartalla». */
  const total = results.length + (offerArea ? 1 : 0);

  const clear = () => {
    setQuery('');
    setOpen(false);
    setArea('idle');
    input.current?.focus();
  };

  const choosePlace = (place: Place) => {
    setOpen(false);
    input.current?.blur();
    onPlace(place);
  };

  const chooseArea = async () => {
    setArea('busy');
    const found = await locateAreaAction(query);
    if (found.ok) {
      setArea('idle');
      setOpen(false);
      input.current?.blur();
      onArea(found.lat, found.lon);
    } else setArea('missing');
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (total ? (a + 1) % total : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (total ? (a - 1 + total) % total : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active < results.length) {
        const hit = results[active];
        if (hit) choosePlace(hit);
      } else if (offerArea) void chooseArea();
    } else if (e.key === 'Escape') {
      if (query) clear();
      else setOpen(false);
    }
  };

  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-opt-${i}`;
  const shown = open && offerArea;

  return (
    <div className="relative">
      <label htmlFor={`${id}-q`} className="sr-only">
        {t.places.search.label}
      </label>
      <div className="flex h-12 items-center rounded-control border border-line bg-surface focus-within:border-accent">
        <span aria-hidden className="pl-3.5 text-ink-muted">
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4.5 4.5" strokeLinecap="round" />
          </svg>
        </span>
        <input
          ref={input}
          id={`${id}-q`}
          type="search"
          role="combobox"
          aria-expanded={shown}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={shown ? optionId(active) : undefined}
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          placeholder={t.places.search.placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
            setArea('idle');
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKey}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[16px] outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clear}
            aria-label={t.places.search.clear}
            className="flex size-12 shrink-0 items-center justify-center text-2xl text-ink-muted"
          >
            ×
          </button>
        )}
      </div>

      {shown && (
        <ul
          id={listId}
          role="listbox"
          aria-label={t.places.search.results}
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-[60vh] divide-y divide-line overflow-auto rounded-card border border-line bg-surface shadow-lg"
        >
          {results.map((place, i) => (
            <li key={place.id} id={optionId(i)} role="option" aria-selected={active === i}>
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choosePlace(place)}
                className={cn('flex w-full items-center gap-3 px-4 py-3 text-left', active === i && 'bg-sunken')}
              >
                <PlaceLine place={place} />
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-4 py-2.5 text-[14px] text-ink-muted" aria-hidden>
              {t.places.search.none}
            </li>
          )}
          <li id={optionId(results.length)} role="option" aria-selected={active === results.length}>
            <button
              type="button"
              tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void chooseArea()}
              disabled={area === 'busy'}
              className={cn(
                'flex w-full items-center gap-2 px-4 py-3 text-left text-[15px] font-semibold text-accent',
                active === results.length && 'bg-sunken',
              )}
            >
              {area === 'busy' ? t.places.search.looking : `${t.places.search.showOnMap}: ${query.trim()}`}
            </button>
            {area === 'missing' && <p className="px-4 pb-3 text-[14px] text-warn">{t.places.search.areaMissing}</p>}
          </li>
        </ul>
      )}
    </div>
  );
}

type Feature = { label: string; on: boolean; toggle: () => void };

/**
 * Фильтры карты в выдвижной панели (28.11.2026): раньше десять кнопок шли
 * одним сплошным рядом. Свёрнутая панель — одна заметная кнопка со сводкой
 * выбранного и числом активных фильтров; внутри две группы: что показать
 * (виды мест, с цветом точки и числом мест) и свойства (бесплатно, охрана, ADR).
 */
function FilterMenu({
  places,
  kinds,
  onKind,
  onAllKinds,
  features,
  onReset,
}: {
  places: Place[];
  kinds: PlaceKind[];
  onKind: (kind: PlaceKind) => void;
  onAllKinds: () => void;
  features: Feature[];
  onReset: () => void;
}) {
  const { t, f } = useI18n();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const allKinds = kinds.length === KINDS.length;
  const activeFeatures = features.filter((x) => x.on);
  const badge = activeFeatures.length + (allKinds ? 0 : 1);
  const counts = useMemo(() => {
    const c = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<PlaceKind, number>;
    for (const p of places) for (const k of p.kinds) if (k in c) c[k as PlaceKind]++;
    return c;
  }, [places]);
  const summary = [
    allKinds
      ? t.places.filtersAllPlaces
      : /* Выключено меньше половины — короче назвать выключенное: «Все места − Душ». */
        kinds.length > KINDS.length / 2
        ? `${t.places.filtersAllPlaces} − ${KINDS.filter((k) => !kinds.includes(k)).map((k) => t.places.kind[k]).join(', ')}`
        : KINDS.filter((k) => kinds.includes(k)).map((k) => t.places.kind[k]).join(', '),
    ...activeFeatures.map((x) => x.label),
  ].join(' · ');

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface shadow-[0_1px_2px_rgba(14,22,25,.06),0_6px_18px_-10px_rgba(14,22,25,.25)]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
        {/* contain: длинная сводка в одну строку не должна растягивать страницу шире экрана. */}
        <span className="min-w-0 flex-1 [contain:inline-size]">
          <span className="block text-[15px] font-semibold">{t.places.filters}</span>
          <span className="block truncate text-[13px] text-ink-muted">{summary}</span>
        </span>
        {badge > 0 && (
          <span className="grid h-6 min-w-6 place-items-center rounded-pill bg-accent px-1.5 text-[12px] font-bold text-surface">{badge}</span>
        )}
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={cn('size-5 shrink-0 text-ink-muted transition-transform duration-300', open && 'rotate-180')}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div
        id={panelId}
        inert={!open}
        className={cn('grid transition-[grid-template-rows] duration-300 ease-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-4 border-t border-line px-4 pb-4 pt-3">
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <h3 className="label-micro">{t.places.filtersShow}</h3>
                {!allKinds && (
                  <button type="button" onClick={onAllKinds} className="h-9 px-1 text-[14px] font-semibold text-accent">
                    {t.places.filtersAll}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                {KINDS.map((kind) => {
                  const on = kinds.includes(kind);
                  return (
                    <button
                      key={kind}
                      type="button"
                      aria-pressed={on}
                      onClick={() => onKind(kind)}
                      className={cn(
                        'flex min-h-12 items-center gap-2.5 rounded-control border px-3 py-2 text-left text-[14px] font-semibold transition-colors',
                        on ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-ink-muted',
                      )}
                    >
                      <span aria-hidden className="size-3 shrink-0 rounded-full ring-2 ring-surface" style={{ background: COLOR[kind] }} />
                      <span className="min-w-0 flex-1 leading-tight">{t.places.kind[kind]}</span>
                      <span className={cn('shrink-0 font-mono text-[12px]', on ? 'text-surface/70' : 'text-ink-dim')}>
                        {f.decimal(counts[kind], 0)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="flex flex-col gap-2">
              <h3 className="label-micro">{t.places.filtersFeatures}</h3>
              <div className="flex flex-wrap gap-2">
                {features.map((x) => (
                  <Chip key={x.label} on={x.on} onClick={x.toggle}>
                    {x.label}
                  </Chip>
                ))}
              </div>
            </section>

            <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
              <button
                type="button"
                onClick={onReset}
                disabled={badge === 0}
                className="h-11 px-1 text-[15px] font-semibold text-accent disabled:text-ink-dim"
              >
                {t.places.filtersReset}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-11 rounded-control bg-accent px-5 text-[15px] font-semibold text-surface"
              >
                {t.places.filtersDone}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({
  on,
  color,
  onClick,
  children,
}: {
  on: boolean;
  color?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'flex h-11 items-center gap-2 rounded-pill border px-3.5 text-[14px] font-semibold',
        on ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-ink-muted',
      )}
    >
      {color && <span aria-hidden className="size-2.5 rounded-full" style={{ background: color }} />}
      {children}
    </button>
  );
}

const FUEL_LABEL: Record<string, string> = {
  LNG: 'LNG',
  BIO_LNG: 'bio-LNG',
  CNG: 'CNG',
  BIOGAS: 'CBG',
  HVO100: 'HVO100',
};

function PlaceCard({ place, distance, onClose }: { place: Place; distance: number | null; onClose: () => void }) {
  const { t, f, locale } = useI18n();
  const label = (k: string) => (t.places.detail as Record<string, string>)[k] ?? null;
  const [card, setCard] = useState<PlaceCardData | null>(() => cards.get(place.id) ?? null);
  const [state, setState] = useState<'ok' | 'loading' | 'failed'>(cards.has(place.id) ? 'ok' : 'loading');

  useEffect(() => {
    if (cards.has(place.id)) return;
    let live = true;
    placeCardAction(place.id, locale)
      .then((data) => {
        if (!live) return;
        if (data) {
          cards.set(place.id, data);
          setCard(data);
          setState('ok');
        } else setState('failed');
      })
      .catch(() => {
        if (live) setState('failed');
      });
    return () => {
      live = false;
    };
  }, [place.id, locale]);

  /* Мощность и разъёмы — из полей, если строки в details нет. */
  const hasChargingRow = card?.details.some((d) => d.k === 'charging');
  const hasFuelsRow = card?.details.some((d) => d.k === 'fuels');

  return (
    <article className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5">
        <div className="min-w-0">
          <h2 className="text-[18px] font-semibold leading-snug">{place.name}</h2>
          <p className="text-[14px] text-ink-muted">
            {place.kinds.map((k) => t.places.kind[k as PlaceKind]).join(' · ')}
            {distance != null && ` · ${f.decimal(distance, distance < 10 ? 1 : 0)} km`}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label={t.places.close} className="-mr-2 flex size-11 items-center justify-center text-2xl text-ink-muted">
          ×
        </button>
      </div>

      <div className="flex flex-col gap-2 px-4 py-3">
        <div className="flex flex-wrap gap-1.5">
          {place.free && <Tag tone="ok">{t.places.free}</Tag>}
          {place.paid && <Tag tone="info">{t.places.paid}</Tag>}
          {place.secured && <Tag tone="ok">{t.places.secured}</Tag>}
          {place.adr === 'ALLOWED' && <Tag tone="ok">{t.places.adrOk}</Tag>}
          {place.adr === 'NOT_ALLOWED' && <Tag tone="bad">{t.places.adrNo}</Tag>}
          {place.sauna && <Tag>{t.places.sauna}</Tag>}
          {place.warning && <Tag tone="warn">{t.places.warning}</Tag>}
        </div>
        {place.address && <p className="text-[15px]">{place.address}</p>}
        {place.approx && <p className="text-[13px] text-warn">{t.places.approx}</p>}
        {place.adr && (
          <p className="text-[15px]">
            <span className="text-ink-muted">{t.places.detail.adr}: </span>
            {place.adr === 'ALLOWED' ? t.places.adrAllowedText : t.places.adrNotAllowedText}
          </p>
        )}
        {state === 'loading' && <p className="text-[14px] text-ink-muted">{t.places.loading}</p>}
        {state === 'failed' && <p className="text-[14px] text-warn">{t.places.loadFailed}</p>}
        {card?.hours && (
          <p className="text-[15px]">
            <span className="text-ink-muted">{t.places.hours}: </span>
            {card.hours}
          </p>
        )}
        {card && card.fuels.length > 0 && !hasFuelsRow && (
          <p className="text-[15px]">
            <span className="text-ink-muted">{t.places.detail.fuels}: </span>
            {card.fuels.map((x) => FUEL_LABEL[x] ?? x).join(', ')}
          </p>
        )}
        {card && place.kinds.includes('CHARGING') && !hasChargingRow && (card.chargeKw || card.connectors.length > 0) && (
          <p className="text-[15px]">
            <span className="text-ink-muted">{t.places.detail.charging}: </span>
            {[card.chargeKw ? `${card.chargeKw} kW` : null, card.connectors.join(', ') || null]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
        {card?.details.map((d, i) => (
          <p key={i} className="text-[15px] leading-relaxed">
            {label(d.k) && <span className="text-ink-muted">{label(d.k)}: </span>}
            {d.text}
          </p>
        ))}
        {card?.website && (
          <a href={card.website} target="_blank" rel="noreferrer" className="break-all text-[15px] font-semibold text-accent underline">
            {t.places.detail.website}
          </a>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 px-4 pb-4">
        {card?.bookingUrl && (
          <a
            href={card.bookingUrl}
            target="_blank"
            rel="noreferrer"
            className="col-span-2 flex h-12 items-center justify-center rounded-control border border-accent text-[16px] font-semibold text-accent"
          >
            {card.provider ? `${t.places.book} · ${card.provider}` : t.places.book}
          </a>
        )}
        <a
          href={navigateUrl(place)}
          target="_blank"
          rel="noreferrer"
          className={cn(
            'flex h-12 items-center justify-center rounded-control bg-accent text-[16px] font-semibold text-accent-ink',
            !card?.phone && 'col-span-2',
          )}
        >
          {t.places.navigate}
        </a>
        {card?.phone && (
          <a
            href={`tel:${card.phone.replace(/\s+/g, '')}`}
            className="flex h-12 items-center justify-center rounded-control border border-line text-[16px] font-semibold"
          >
            {t.places.call}
          </a>
        )}
        <CorrectionButton place={place} />
      </div>
    </article>
  );
}

function Tag({ tone, children }: { tone?: 'ok' | 'warn' | 'bad' | 'info'; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'rounded-pill border px-2.5 py-0.5 text-[13px] font-semibold',
        tone === 'ok' && 'border-ok/40 bg-ok/10 text-ok',
        tone === 'warn' && 'border-warn/40 bg-warn/10 text-warn',
        tone === 'bad' && 'border-danger/40 bg-danger/10 text-danger',
        tone === 'info' && 'border-accent/40 bg-accent/10 text-accent',
        !tone && 'border-line text-ink-muted',
      )}
    >
      {children}
    </span>
  );
}
