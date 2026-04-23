'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, HeartPulse, MapPinned, Navigation, ShieldAlert, Siren, Share2 } from 'lucide-react';
import EmergencyCard from '../../components/EmergencyCard';
import useGeolocation from '../../hooks/useGeolocation';
import useOfflineCache from '../../hooks/useOfflineCache';
import emergencyContacts from '../../data/emergencyContacts.json';

type Service = {
  name: string;
  category: string;
  phone: string;
  distance: string;
  eta: string;
  directionsUrl: string;
  address?: string;
};

type ContactItem = {
  service: string;
  label: string;
  phone: string;
  availability: string;
};

type ContactData = {
  national?: ContactItem[];
  byState?: Record<string, unknown>;
};

const baseServices: Service[] = [
  {
    name: 'District Trauma Centre',
    category: 'Trauma centre',
    phone: '108',
    distance: '1.8 km',
    eta: '8 min',
    directionsUrl: 'https://www.google.com/maps',
    address: 'Main district hospital road',
  },
  {
    name: 'Road Rescue Unit',
    category: 'Vehicle rescue',
    phone: '1033',
    distance: '2.6 km',
    eta: '11 min',
    directionsUrl: 'https://www.google.com/maps',
    address: 'Bypass service lane',
  },
  {
    name: 'Police Control Room',
    category: 'Police station',
    phone: '100',
    distance: '3.2 km',
    eta: '14 min',
    directionsUrl: 'https://www.google.com/maps',
    address: 'City police headquarters',
  },
  {
    name: 'Ambulance Dispatch',
    category: 'Ambulance',
    phone: '108',
    distance: '1.2 km',
    eta: '6 min',
    directionsUrl: 'https://www.google.com/maps',
    address: '24x7 emergency bay',
  },
];

function flattenServices(source: unknown): Service[] {
  if (!source) return baseServices;

  if (Array.isArray(source)) {
    return source.map((item, index) => {
      const record = item as Record<string, unknown>;
      return {
        name: String(record.name ?? record.label ?? record.service ?? `Emergency service ${index + 1}`),
        category: String(record.category ?? record.service ?? 'Emergency'),
        phone: String(record.phone ?? '108'),
        distance: String(record.distance ?? `${1 + index} km`),
        eta: String(record.eta ?? `${5 + index} min`),
        directionsUrl: String(record.directionsUrl ?? 'https://www.google.com/maps'),
        address: String(record.address ?? record.label ?? ''),
      };
    });
  }

  if (typeof source === 'object') {
    const values = Object.values(source as Record<string, unknown>);
    const normalized = values.flatMap((value) => {
      if (Array.isArray(value)) return flattenServices(value);
      if (value && typeof value === 'object') return flattenServices([value]);
      return [];
    });
    return normalized.length ? normalized : baseServices;
  }

  return baseServices;
}

function formatCoordinates(location: { latitude: number; longitude: number } | null) {
  if (!location) return 'Awaiting location';
  return `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
}

function generateDirectionsUrl(service: Service, location: { latitude: number; longitude: number } | null) {
  const origin = location ? `${location.latitude},${location.longitude}` : '';
  return `${service.directionsUrl}${origin ? `?origin=${encodeURIComponent(origin)}` : ''}`;
}

const markerPositions = ['left-[18%] top-[26%]', 'left-[32%] top-[56%]', 'left-[58%] top-[30%]', 'left-[72%] top-[62%]', 'left-[44%] top-[74%]', 'left-[82%] top-[40%]'];

export default function EmergencyPage() {
  const { location, loading, error, requestLocation } = useGeolocation();
  const cachedContacts = useOfflineCache<ContactData>('roadwatch-emergency-contacts', emergencyContacts as ContactData);
  const [services, setServices] = useState<Service[]>(baseServices);
  const [openAid, setOpenAid] = useState(0);

  useEffect(() => {
    const contactsSource = cachedContacts.value.byState ?? (emergencyContacts as ContactData).byState ?? {};
    const flattened = flattenServices(contactsSource);
    setServices(flattened.length ? flattened : baseServices);
  }, [cachedContacts.value]);

  const detectedServices = useMemo(() => {
    if (!location) return [];
    return services.slice(0, 6).map((service, index) => ({
      ...service,
      distance: `${(1.1 + index * 0.7).toFixed(1)} km`,
      eta: `${6 + index * 3} min`,
      directionsUrl: generateDirectionsUrl(service, location),
    }));
  }, [location, services]);

  const handleSOS = async () => {
    await requestLocation();
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const shareLocation = () => {
    const text = location ? `My RoadWatch emergency location: ${formatCoordinates(location)}` : 'RoadWatch emergency alert: location requested';
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    if (typeof window !== 'undefined') window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const nationalNumbers = {
    '108': 'Ambulance',
    '100': 'Police',
    '1033': 'National highway rescue',
  };

  const offlineNationalContacts = Array.isArray(cachedContacts.value.national) ? cachedContacts.value.national : [];

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(248,113,113,0.18),_transparent_35%),linear-gradient(180deg,#020617_0%,#020617_100%)] text-white">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 md:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl md:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-rose-200">
              <Siren className="h-3.5 w-3.5" />
              Emergency SOS
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white md:text-5xl">Tap SOS to find help near you.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
              RoadWatch detects your location, surfaces nearby trauma centres and rescue services, and keeps national emergency numbers one tap away.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { label: 'National', value: '108 / 100 / 1033' },
                { label: 'Status', value: location ? 'Location locked' : loading ? 'Finding you' : 'Ready' },
                { label: 'Mode', value: 'Offline-friendly' },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                  <p className="mt-2 text-sm font-semibold text-white">{item.value}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSOS}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-[2rem] bg-gradient-to-r from-rose-500 via-red-500 to-orange-500 px-6 py-5 text-lg font-bold text-white shadow-[0_0_0_0_rgba(244,63,94,0.35)] transition hover:brightness-110"
            >
              <motion.span animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 1.4 }} className="inline-flex h-4 w-4 rounded-full bg-white/90" />
              SOS
            </button>
            <p className="mt-3 text-center text-xs text-slate-400">One tap location request and emergency routing</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={shareLocation}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
              >
                <Share2 className="h-4 w-4" />
                Share to WhatsApp
              </button>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300">
                {location ? formatCoordinates(location) : 'Location not shared yet'}
              </div>
            </div>
            {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Emergency map</p>
                <h2 className="mt-1 text-xl font-semibold text-white">Nearby rescue network</h2>
              </div>
              <MapPinned className="h-5 w-5 text-rose-300" />
            </div>

            <div className="mt-4 overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-950/70">
              <div className="relative h-[22rem] bg-[radial-gradient(circle_at_center,_rgba(56,189,248,0.12),_transparent_45%),linear-gradient(180deg,rgba(15,23,42,0.95),rgba(2,6,23,0.95))]">
                <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-30">
                  {Array.from({ length: 36 }).map((_, index) => (
                    <div key={index} className="border border-white/5" />
                  ))}
                </div>
                <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-rose-400/40 bg-rose-500/20 shadow-lg shadow-rose-500/20" />
                <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-rose-400/20" />
                {detectedServices.map((service, index) => (
                  <button
                    key={`${service.name}-${index}`}
                    type="button"
                    className={['absolute', markerPositions[index % markerPositions.length], 'rounded-full border border-cyan-300/30 bg-cyan-400/20 px-3 py-1 text-[11px] font-semibold text-cyan-100 shadow-lg shadow-cyan-400/10 transition hover:scale-105'].join(' ')}
                    title={service.name}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">National emergency numbers</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {Object.entries(nationalNumbers).map(([number, label]) => (
                  <a key={number} href={`tel:${number}`} className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 transition hover:bg-white/10">
                    <p className="text-lg font-semibold text-white">{number}</p>
                    <p className="mt-1 text-xs text-slate-400">{String(label)}</p>
                  </a>
                ))}
              </div>
              {offlineNationalContacts.length ? (
                <div className="mt-4 space-y-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Offline cached numbers</p>
                  {offlineNationalContacts.map((item) => (
                    <div key={`${item.service}-${item.phone}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.label}</p>
                        <p className="text-xs text-slate-400">{item.availability}</p>
                      </div>
                      <a href={`tel:${item.phone}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">
                        {item.phone}
                      </a>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Nearby services</p>
                  <h2 className="mt-1 text-xl font-semibold text-white">Trauma centres, ambulances and police</h2>
                </div>
                <Navigation className="h-5 w-5 text-cyan-300" />
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {detectedServices.map((service) => (
                  <EmergencyCard
                    key={service.name}
                    name={service.name}
                    category={service.category}
                    distance={service.distance}
                    eta={service.eta}
                    phone={service.phone}
                    directionsUrl={service.directionsUrl}
                    address={service.address}
                  />
                ))}
              </div>

              {!detectedServices.length ? (
                <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-300">Press SOS to discover nearby emergency services.</div>
              ) : null}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <HeartPulse className="h-5 w-5 text-rose-300" />
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">First aid guide</p>
                  <h3 className="mt-1 text-lg font-semibold text-white">What to do before help arrives</h3>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {[
                  { title: 'Stop the vehicle safely', body: 'Move to the shoulder if possible and switch on hazard lights.' },
                  { title: 'Check for injuries', body: 'Ask everyone to stay calm and avoid moving injured persons unless there is immediate danger.' },
                  { title: 'Make the scene visible', body: 'Use reflective triangles, lights or any visible warning tool.' },
                  { title: 'Call 108 / 100 / 1033', body: 'Use the nearest one-tap number depending on the emergency.' },
                ].map((item, index) => (
                  <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5">
                    <button type="button" onClick={() => setOpenAid(index === openAid ? -1 : index)} className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left">
                      <span className="text-sm font-medium text-white">{item.title}</span>
                      <span className="text-slate-400">{openAid === index ? '−' : '+'}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {openAid === index ? (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="px-4 pb-4 text-sm leading-6 text-slate-300">{item.body}</div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Offline cache</p>
                  <h3 className="mt-1 text-lg font-semibold text-white">Emergency contacts stored locally</h3>
                </div>
                <ShieldAlert className="h-5 w-5 text-cyan-300" />
              </div>

              <div className="mt-4 space-y-3">
                {offlineNationalContacts.length ? (
                  offlineNationalContacts.map((item) => (
                    <div key={`${item.service}-${item.phone}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.label}</p>
                        <p className="text-xs text-slate-400">{item.availability}</p>
                      </div>
                      <a href={`tel:${item.phone}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">
                        Call
                      </a>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-slate-300">No cached numbers available yet.</div>
                )}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Flame className="h-4 w-4 text-rose-300" />
                Cache persists across refreshes and works offline.
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}