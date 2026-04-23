'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Map as LeafletMap } from 'leaflet';

type MapPoint = {
  lat: number;
  lng: number;
  label?: string;
};

type AnyRecord = Record<string, any>;

interface MapViewProps {
  road?: AnyRecord | null;
  points?: MapPoint[];
  title?: string;
}

function normalizePoint(point: any, index: number): MapPoint | null {
  if (Array.isArray(point) && point.length >= 2) {
    const lat = Number(point[0]);
    const lng = Number(point[1]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng, label: `Point ${index + 1}` };
    }
  }

  if (point && typeof point === 'object') {
    const lat = Number(point.lat ?? point.latitude ?? point[0]);
    const lng = Number(point.lng ?? point.lon ?? point.longitude ?? point[1]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return {
        lat,
        lng,
        label: point.label ?? point.name ?? `Point ${index + 1}`,
      };
    }
  }

  return null;
}

function extractPoints(road?: AnyRecord | null, provided?: MapPoint[]) {
  if (provided?.length) {
    return provided;
  }

  const rawPoints =
    road?.route ??
    road?.coordinates ??
    road?.points ??
    road?.path ??
    road?.geometry?.coordinates ??
    road?.geoPoints ??
    [];

  const normalized = Array.isArray(rawPoints)
    ? rawPoints.map((point: any, index: number) => normalizePoint(point, index)).filter(Boolean)
    : [];

  if (normalized.length >= 2) {
    return normalized as MapPoint[];
  }

  const baseLat = Number(road?.latitude ?? road?.lat ?? road?.location?.lat);
  const baseLng = Number(road?.longitude ?? road?.lng ?? road?.location?.lng);
  if (Number.isFinite(baseLat) && Number.isFinite(baseLng)) {
    return [
      { lat: baseLat, lng: baseLng, label: road?.name ?? road?.roadName ?? 'Start' },
      { lat: baseLat + 0.04, lng: baseLng + 0.05, label: 'Midpoint' },
      { lat: baseLat + 0.08, lng: baseLng + 0.09, label: 'End' },
    ];
  }

  return [
    { lat: 28.6139, lng: 77.209, label: 'Start' },
    { lat: 28.6239, lng: 77.225, label: 'Midpoint' },
    { lat: 28.6389, lng: 77.239, label: 'End' },
  ];
}

function FallbackMap({ points }: { points: MapPoint[] }) {
  return (
    <div className="flex h-full flex-col rounded-2xl bg-slate-950/80 p-3">
      <svg viewBox="0 0 100 100" className="h-48 w-full rounded-2xl bg-slate-950/80">
        <defs>
          <linearGradient id="roadwatch-route" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="100" height="100" fill="#020617" />
        <path
          d="M10 18 L25 24 L34 34 L47 29 L60 42 L74 54 L88 63"
          fill="none"
          stroke="rgba(148,163,184,0.2)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M10 18 L25 24 L34 34 L47 29 L60 42 L74 54 L88 63"
          fill="none"
          stroke="url(#roadwatch-route)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {points.map((point, index) => (
          <g key={`${point.lat}-${point.lng}-${index}`}>
            <circle cx={15 + index * 28} cy={20 + index * 14} r="4.5" fill={index === 0 ? '#34d399' : index === points.length - 1 ? '#fb7185' : '#38bdf8'} />
            <text x={15 + index * 28} y={15 + index * 14} textAnchor="middle" className="fill-slate-200 text-[5px]">
              {point.label ?? `P${index + 1}`}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-300">
        {points.slice(0, 3).map((point, index) => (
          <div key={`${point.lat}-${point.lng}-${index}`} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
            <div className="font-medium text-slate-100">{point.label ?? `Point ${index + 1}`}</div>
            <div className="mt-1 text-slate-400">
              {point.lat.toFixed(3)}, {point.lng.toFixed(3)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MapView({ road, points, title }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const [ready, setReady] = useState(false);
  const normalizedPoints = useMemo(() => extractPoints(road, points), [road, points]);

  useEffect(() => {
    let mounted = true;

    async function setupMap() {
      if (!mapRef.current) return;

      try {
        const leafletModule = await import('leaflet');
        if (!mounted || !mapRef.current) return;

        const L = leafletModule;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        const map = L.map(mapRef.current, {
          zoomControl: false,
          attributionControl: false,
          scrollWheelZoom: false,
        });

        const center = normalizedPoints[Math.floor(normalizedPoints.length / 2)] ?? normalizedPoints[0];
        map.setView([center.lat, center.lng], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
        }).addTo(map);

        const latLngs = normalizedPoints.map((point) => [point.lat, point.lng] as [number, number]);
        if (latLngs.length >= 2) {
          L.polyline(latLngs, { color: '#22d3ee', weight: 4, opacity: 0.9 }).addTo(map);
        }

        normalizedPoints.forEach((point, index) => {
          L.circleMarker([point.lat, point.lng], {
            radius: index === 0 || index === normalizedPoints.length - 1 ? 8 : 6,
            color: index === 0 ? '#34d399' : index === normalizedPoints.length - 1 ? '#fb7185' : '#38bdf8',
            fillColor: index === 0 ? '#34d399' : index === normalizedPoints.length - 1 ? '#fb7185' : '#38bdf8',
            fillOpacity: 0.9,
            weight: 2,
          })
            .bindPopup(point.label ?? `Point ${index + 1}`)
            .addTo(map);
        });

        mapInstanceRef.current = map;
        setReady(true);
      } catch {
        if (mounted) {
          setReady(false);
        }
      }
    }

    setupMap();

    return () => {
      mounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [normalizedPoints]);

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-cyan-200">{title ?? 'Route visualization'}</p>
          <p className="text-xs text-slate-400">Leaflet map initializes client-side with a safe fallback.</p>
        </div>
        <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          {ready ? 'Live map' : 'Fallback preview'}
        </span>
      </div>

      <div className="relative h-72 w-full overflow-hidden rounded-2xl">
        <div ref={mapRef} className="absolute inset-0 h-full w-full" />
        {!ready ? (
          <div className="absolute inset-0">
            <FallbackMap points={normalizedPoints} />
          </div>
        ) : null}
      </div>
    </div>
  );
}