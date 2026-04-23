'use client';

import { useMemo } from 'react';
import { ArrowRight, Copy, MapPin, Star } from 'lucide-react';

type AnyRecord = Record<string, any>;

export type RoadCardRoad = AnyRecord & {
  id: string;
  roadId?: string;
  name?: string;
  roadName?: string;
  type?: string;
  roadType?: string;
  state?: string;
  district?: string;
  conditionScore?: number;
  lastRepairDate?: string;
  contractorName?: string;
  contractor?: string;
  contractorId?: string;
  lengthKm?: number;
};

interface RoadCardProps {
  road: RoadCardRoad;
  onSelect: (road: RoadCardRoad) => void;
}

function getConditionMeta(score: number) {
  if (score >= 4) {
    return {
      label: 'Good',
      ring: 'border-emerald-400/70',
      badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20',
      accent: 'text-emerald-300',
    };
  }

  if (score >= 3) {
    return {
      label: 'Fair',
      ring: 'border-amber-400/70',
      badge: 'bg-amber-500/15 text-amber-300 border-amber-400/20',
      accent: 'text-amber-300',
    };
  }

  return {
    label: 'Poor',
    ring: 'border-rose-400/70',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-400/20',
    accent: 'text-rose-300',
  };
}

function displayName(road: RoadCardRoad) {
  return road.name ?? road.roadName ?? 'Unnamed Road';
}

function displayType(road: RoadCardRoad) {
  return road.type ?? road.roadType ?? 'Road';
}

export default function RoadCard({ road, onSelect }: RoadCardProps) {
  const score = Number(road.conditionScore ?? 0);
  const meta = useMemo(() => getConditionMeta(score), [score]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(road.id);
    } catch {
      // no-op for clipboard errors
    }
  };

  return (
    <article className="group rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl shadow-black/20 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-white/10 focus-within:border-cyan-400/40">
      <button
        type="button"
        onClick={() => onSelect(road)}
        className="flex w-full flex-col gap-4 text-left outline-none focus:ring-2 focus:ring-cyan-400/60 focus:ring-offset-0"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-lg font-semibold text-white">{displayName(road)}</h3>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${meta.badge}`}>
                {displayType(road)}
              </span>
              {road.isFavorite ? (
                <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-200">
                  Saved
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-slate-300">
              ID: <span className="font-medium text-slate-100">{road.id}</span>
            </p>
          </div>

          <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 bg-slate-950/60 ${meta.ring}`}>
            <div className="text-center">
              <div className={`text-sm font-semibold ${meta.accent}`}>{score.toFixed(1)}</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400">{meta.label}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm text-slate-300">
          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
            <div className="flex items-center gap-2 text-slate-400">
              <MapPin className="h-4 w-4" />
              Location
            </div>
            <div className="mt-1 font-medium text-white">
              {road.district ?? 'Unknown district'}, {road.state ?? 'Unknown state'}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
            <div className="flex items-center gap-2 text-slate-400">
              <Star className="h-4 w-4" />
              Contractor
            </div>
            <div className="mt-1 line-clamp-2 font-medium text-white">
              {road.contractorName ?? road.contractor ?? 'Not assigned'}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="text-sm text-slate-300">
            Last repair:{' '}
            <span className="font-medium text-slate-100">
              {road.lastRepairDate ?? 'Not available'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">
              Quick actions
            </span>
            <ArrowRight className="h-4 w-4 text-cyan-300" />
          </div>
        </div>
      </button>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onSelect(road)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-2.5 text-sm font-medium text-cyan-100 transition hover:border-cyan-300/40 hover:bg-cyan-500/15 focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
        >
          View details
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-white/20 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
          aria-label={`Copy road ID ${road.id}`}
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}