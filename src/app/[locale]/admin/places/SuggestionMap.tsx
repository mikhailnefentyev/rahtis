'use client';

import { useEffect, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { isMapConfigured, maptilerKey } from '@/lib/env';

/**
 * Мини-карта предложения места (27.11.2026): предложенная точка и соседние
 * места карты. Раньше здесь была статичная картинка MapTiler Static API,
 * но наш ключ её не отдаёт (403 «Invalid key»), а векторные тайлы — отдаёт.
 */

const MAPLIBRE_URL = '/maplibre/maplibre-gl.mjs';

export type SuggestionMapPoint = { lat: number; lon: number; tone: 'new' | 'duplicate' | 'near'; label: string };

const COLORS: Record<SuggestionMapPoint['tone'], string> = {
  new: '#c2410c',
  duplicate: '#b91c1c',
  near: '#4448cf',
};

function dot(tone: SuggestionMapPoint['tone']): HTMLElement {
  const el = document.createElement('div');
  el.style.cssText = [
    `width:${tone === 'new' ? 18 : 14}px`,
    `height:${tone === 'new' ? 18 : 14}px`,
    'border-radius:50%',
    `background:${COLORS[tone]}`,
    'border:2px solid rgba(255,255,255,.95)',
    'box-shadow:0 1px 6px rgba(14,22,25,.35)',
  ].join(';');
  return el;
}

export function SuggestionMap({ points, label }: { points: SuggestionMapPoint[]; label: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const drawable = isMapConfigured() && points.length > 0;

  useEffect(() => {
    if (!drawable || !container.current) return;
    let map: { remove: () => void } | null = null;
    let cancelled = false;

    (async () => {
      try {
        const maplibre = (await import(
          /* turbopackIgnore: true */ /* webpackIgnore: true */
          MAPLIBRE_URL
        )) as unknown as typeof import('maplibre-gl');
        if (cancelled || !container.current) return;

        const main = points[0];
        const instance = new maplibre.Map({
          container: container.current,
          style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${maptilerKey()}`,
          center: [main.lon, main.lat],
          zoom: 15,
          attributionControl: { compact: true },
          cooperativeGestures: true,
        });
        map = instance;
        instance.addControl(new maplibre.NavigationControl({ showCompass: false }), 'top-right');
        instance.on('load', () => {
          if (cancelled) return;
          setReady(true);
          for (const p of [...points].reverse()) {
            new maplibre.Marker({ element: dot(p.tone) })
              .setLngLat([p.lon, p.lat])
              .setPopup(new maplibre.Popup({ offset: 12 }).setText(p.label))
              .addTo(instance);
          }
        });
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      setReady(false);
      map?.remove();
    };
  }, [drawable, points]);

  if (!drawable || failed) return null;

  return (
    <div className="relative">
      <div
        ref={container}
        role="img"
        aria-label={label}
        className="h-[260px] w-full overflow-hidden rounded-card border border-line bg-sunken"
      />
      {!ready && <div aria-hidden className="shimmer pointer-events-none absolute inset-0 rounded-card bg-sunken" />}
    </div>
  );
}
