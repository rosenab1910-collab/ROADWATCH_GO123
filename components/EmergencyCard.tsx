import { ArrowUpRight, MapPin, PhoneCall } from 'lucide-react';

type EmergencyCardProps = {
  name: string;
  category: string;
  distance: string;
  eta: string;
  phone: string;
  directionsUrl: string;
  address?: string;
};

export default function EmergencyCard({
  name,
  category,
  distance,
  eta,
  phone,
  directionsUrl,
  address,
}: EmergencyCardProps) {
  return (
    <article className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{category}</p>
          <h3 className="mt-1 text-lg font-semibold text-white">{name}</h3>
          {address ? <p className="mt-2 flex items-start gap-2 text-sm text-slate-300"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />{address}</p> : null}
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-right">
          <p className="text-xs text-slate-400">Distance</p>
          <p className="text-sm font-semibold text-white">{distance}</p>
          <p className="text-xs text-slate-400">{eta} ETA</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <a
          href={`tel:${phone}`}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-red-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          <PhoneCall className="h-4 w-4" />
          Call now
        </a>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          Directions
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}