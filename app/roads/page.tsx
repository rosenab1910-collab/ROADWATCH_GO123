'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Filter,
  Search,
  ShieldAlert,
  Star,
  X,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import RoadCard, { type RoadCardRoad } from '../../components/RoadCard';
import MapView from '../../components/MapView';
import useAppStore from '../../store/useAppStore';
import roadsData from '../../data/roads.json';
import budgetsData from '../../data/budgets.json';
import contractorsData from '../../data/contractors.json';

type AnyRecord = Record<string, any>;

const ROAD_SKELETONS = Array.from({ length: 6 }, (_, index) => index);

function formatCurrency(value?: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
}

function formatDate(value?: string) {
  if (!value) return 'Not available';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function normalizeCollection(data: any): AnyRecord[] {
  if (Array.isArray(data)) return data as AnyRecord[];
  if (Array.isArray(data?.roads)) return data.roads as AnyRecord[];
  if (Array.isArray(data?.items)) return data.items as AnyRecord[];
  return [];
}

function getRoadName(road: AnyRecord) {
  return road.name ?? road.roadName ?? road.title ?? 'Unnamed Road';
}

function getRoadType(road: AnyRecord) {
  return road.type ?? road.roadType ?? 'Road';
}

function getRoadId(road: AnyRecord) {
  return String(road.id ?? road.roadId ?? road.code ?? '');
}

function getBudgetForRoad(roadId: string) {
  const records = normalizeCollection(budgetsData);
  return records.find((record) => String(record.roadId ?? record.id ?? record.code) === roadId);
}

function getContractorForRoad(road: AnyRecord) {
  const records = normalizeCollection(contractorsData);
  const contractorId = road.contractorId ?? road.contractor_id;
  return (
    records.find((record) => String(record.id ?? record.contractorId) === String(contractorId)) ??
    records.find((record) => {
      const name = record.name ?? record.contractorName;
      const roadContractor = road.contractorName ?? road.contractor;
      return name && roadContractor && String(name).toLowerCase() === String(roadContractor).toLowerCase();
    })
  );
}


const TIMELINE_MARGIN = { top: 10, right: 20, bottom: 10, left: 0 };

function buildTimeline(road: AnyRecord) {
  const score = Number(road.conditionScore ?? 0);
  const lastDate = road.lastRepairDate ? new Date(road.lastRepairDate) : new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(lastDate);
    date.setMonth(date.getMonth() - (5 - index));
    return {
      name: date.toLocaleDateString('en-IN', { month: 'short' }),
      score: Math.max(1, Math.min(5, Number((score - 0.4 + index * 0.12).toFixed(1)))),
    };
  });
}

function getConditionMeta(score: number) {
  if (score >= 4) {
    return {
      label: 'Good',
      className: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
      dot: 'bg-emerald-400',
    };
  }

  if (score >= 3) {
    return {
      label: 'Fair',
      className: 'border-amber-400/20 bg-amber-500/10 text-amber-300',
      dot: 'bg-amber-400',
    };
  }

  return {
    label: 'Poor',
    className: 'border-rose-400/20 bg-rose-500/10 text-rose-300',
    dot: 'bg-rose-400',
  };
}

function SkeletonCard() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
      <div className="animate-pulse space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-3">
            <div className="h-5 w-44 rounded-full bg-white/10" />
            <div className="h-4 w-32 rounded-full bg-white/10" />
          </div>
          <div className="h-16 w-16 rounded-full bg-white/10" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 rounded-2xl bg-white/10" />
          <div className="h-24 rounded-2xl bg-white/10" />
        </div>
        <div className="h-10 rounded-2xl bg-white/10" />
      </div>
    </div>
  );
}

export default function RoadsPage() {
  const store = useAppStore() as any;
  const roads = useMemo(() => normalizeCollection(roadsData), []);
  const [selectedState, setSelectedState] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [hydrated, setHydrated] = useState(false);
  const [isFiltering, setIsFiltering] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);

  const searchQuery = String(store.searchQuery ?? '');
  const setSearchQuery = store.setSearchQuery ?? store.updateSearchQuery ?? (() => {});
  const selectedRoadId = String(store.selectedRoadId ?? '');
  const setSelectedRoadId = store.setSelectedRoadId ?? store.selectRoad ?? (() => {});
  const favorites: string[] = Array.isArray(store.favorites) ? store.favorites : [];
  const toggleFavorite = store.toggleFavorite ?? store.toggleRoadFavorite ?? (() => {});

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    setIsFiltering(true);
    const timer = window.setTimeout(() => setIsFiltering(false), 150);
    return () => window.clearTimeout(timer);
  }, [searchQuery, selectedState, selectedDistrict, selectedType]);

  useEffect(() => {
    if (selectedRoadId) {
      setDetailOpen(true);
    }
  }, [selectedRoadId]);

  const states = useMemo(() => {
    return ['All', ...new Set(roads.map((road) => String(road.state ?? 'Unknown')).filter(Boolean))];
  }, [roads]);

  const districts = useMemo(() => {
    return [
      'All',
      ...new Set(
        roads
          .filter((road) => selectedState === 'All' || String(road.state ?? 'Unknown') === selectedState)
          .map((road) => String(road.district ?? 'Unknown'))
          .filter(Boolean),
      ),
    ];
  }, [roads, selectedState]);

  const types = useMemo(() => {
    return ['All', ...new Set(roads.map((road) => String(getRoadType(road))).filter(Boolean))];
  }, [roads]);

  const filteredRoads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return roads.filter((road) => {
      const roadState = String(road.state ?? 'Unknown');
      const roadDistrict = String(road.district ?? 'Unknown');
      const roadType = String(getRoadType(road));
      const matchesQuery =
        !query ||
        [getRoadName(road), getRoadId(road), roadState, roadDistrict, roadType]
          .join(' ')
          .toLowerCase()
          .includes(query);

      return (
        matchesQuery &&
        (selectedState === 'All' || roadState === selectedState) &&
        (selectedDistrict === 'All' || roadDistrict === selectedDistrict) &&
        (selectedType === 'All' || roadType === selectedType)
      );
    });
  }, [roads, searchQuery, selectedState, selectedDistrict, selectedType]);

  const activeRoad = useMemo(() => {
    if (!selectedRoadId) return filteredRoads[0] ?? null;
    return (
      filteredRoads.find((road) => getRoadId(road) === selectedRoadId) ??
      roads.find((road) => getRoadId(road) === selectedRoadId) ??
      null
    );
  }, [filteredRoads, roads, selectedRoadId]);

  const activeBudget = activeRoad ? getBudgetForRoad(getRoadId(activeRoad)) : null;
  const activeContractor = activeRoad ? getContractorForRoad(activeRoad) : null;
  const activeScore = Number(activeRoad?.conditionScore ?? 0);
  const activeCondition = getConditionMeta(activeScore);
  const timelineData = activeRoad ? buildTimeline(activeRoad) : [];
  const favoriteSet = new Set(favorites.map(String));

  const summary = useMemo(() => {
    const total = filteredRoads.length;
    const good = filteredRoads.filter((road) => Number(road.conditionScore ?? 0) >= 4).length;
    const fair = filteredRoads.filter((road) => {
      const score = Number(road.conditionScore ?? 0);
      return score >= 3 && score < 4;
    }).length;
    const poor = filteredRoads.filter((road) => Number(road.conditionScore ?? 0) < 3).length;
    return { total, good, fair, poor };
  }, [filteredRoads]);

  const closeModal = () => {
    setDetailOpen(false);
    setSelectedRoadId('');
  };

  const selectRoad = (road: RoadCardRoad) => {
    setSelectedRoadId(road.id);
    setDetailOpen(true);
  };

  const toggleRoadFavorite = (roadId: string) => {
    toggleFavorite?.(roadId);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-cyan-500/10 via-slate-950 to-violet-500/10">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
                  <Filter className="h-3.5 w-3.5" />
                  Explore roads
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  Trace road quality, contractor performance, and repair history.
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Search every corridor, inspect budget utilisation, and open a detailed road intelligence panel for each route. Use the
                  filters below to narrow by state, district, and road classification.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Roads', value: summary.total },
                  { label: 'Good', value: summary.good },
                  { label: 'Fair', value: summary.fair },
                  { label: 'Poor', value: summary.poor },
                ].map((item) => (
                  <div key={item.label} className="rounded-3xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.label}</div>
                    <div className="mt-2 text-2xl font-bold text-white">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
              <label className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl">
                <Search className="h-5 w-5 text-cyan-300" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search road name, ID, district, state..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </label>

              <label className="relative">
                <span className="sr-only">Filter by state</span>
                <select
                  value={selectedState}
                  onChange={(event) => {
                    setSelectedState(event.target.value);
                    setSelectedDistrict('All');
                  }}
                  className="w-full appearance-none rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
                >
                  {states.map((state) => (
                    <option key={state} value={state} className="bg-slate-950">
                      {state}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </label>

              <label className="relative">
                <span className="sr-only">Filter by district</span>
                <select
                  value={selectedDistrict}
                  onChange={(event) => setSelectedDistrict(event.target.value)}
                  className="w-full appearance-none rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
                >
                  {districts.map((district) => (
                    <option key={district} value={district} className="bg-slate-950">
                      {district}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </label>

              <label className="relative">
                <span className="sr-only">Filter by road type</span>
                <select
                  value={selectedType}
                  onChange={(event) => setSelectedType(event.target.value)}
                  className="w-full appearance-none rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
                >
                  {types.map((type) => (
                    <option key={type} value={type} className="bg-slate-950">
                      {type}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </label>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!hydrated || isFiltering ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ROAD_SKELETONS.map((index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : filteredRoads.length ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {filteredRoads.map((road, index) => {
              const roadId = getRoadId(road);
              const roadWithFlags: RoadCardRoad = {
                ...road,
                id: roadId,
                name: getRoadName(road),
                type: getRoadType(road),
                contractorName: road.contractorName ?? road.contractor,
                isFavorite: favoriteSet.has(roadId),
              };

              return (
                <motion.div
                  key={roadId}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <RoadCard road={roadWithFlags} onSelect={selectRoad} />
                  <div className="mt-2 flex items-center justify-between px-1 text-xs text-slate-400">
                    <button
                      type="button"
                      onClick={() => toggleRoadFavorite(roadId)}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-1 transition hover:bg-white/10 hover:text-white"
                    >
                      <Star className="h-3.5 w-3.5" />
                      {favoriteSet.has(roadId) ? 'Saved' : 'Save'}
                    </button>
                    <span className="inline-flex items-center gap-1">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Tap to inspect route
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-10 text-center">
            <p className="text-lg font-semibold text-white">No roads match the current filters.</p>
            <p className="mt-2 text-sm text-slate-400">Try a different search term or reset one of the filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedState('All');
                setSelectedDistrict('All');
                setSelectedType('All');
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-2.5 text-sm font-medium text-cyan-100"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      <AnimatePresence>
        {detailOpen && activeRoad ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/85 p-3 backdrop-blur-sm md:items-center md:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className="max-h-[92vh] w-full overflow-y-auto rounded-t-[2rem] border border-white/10 bg-slate-950/95 shadow-2xl shadow-black/40 md:rounded-3xl"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 p-4 md:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-bold text-white">{getRoadName(activeRoad)}</h2>
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${activeCondition.className}`}>
                      {activeCondition.label}
                    </span>
                    {favoriteSet.has(getRoadId(activeRoad)) ? (
                      <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-200">
                        Saved
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm text-slate-400">
                    {getRoadType(activeRoad)} • {activeRoad.district ?? 'Unknown district'}, {activeRoad.state ?? 'Unknown state'} • ID{' '}
                    <span className="font-medium text-slate-200">{getRoadId(activeRoad)}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close road details"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-6 p-4 md:grid-cols-[1.2fr_0.8fr] md:p-6">
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      { label: 'Condition score', value: Number(activeRoad.conditionScore ?? 0).toFixed(1) },
                      { label: 'Length', value: `${Number(activeRoad.lengthKm ?? 0).toFixed(1)} km` },
                      { label: 'Last repair', value: formatDate(activeRoad.lastRepairDate) },
                      {
                        label: 'Budget utilisation',
                        value:
                          activeBudget && Number(activeBudget.sanctioned ?? 0) > 0
                            ? `${Math.round((Number(activeBudget.spent ?? 0) / Number(activeBudget.sanctioned ?? 1)) * 100)}%`
                            : 'N/A',
                      },
                    ].map((item) => (
                      <div key={item.label} className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                        <div className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.label}</div>
                        <div className="mt-2 text-xl font-bold text-white">{item.value}</div>
                      </div>
                    ))}
                  </div>

                  <MapView road={activeRoad} title="Road route and marker trail" />

                  <section className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-white">Condition timeline</h3>
                        <p className="text-sm text-slate-400">Historic inspection trend built from the selected road record.</p>
                      </div>
                    </div>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={timelineData} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                          <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                          <YAxis domain={[1, 5]} stroke="#94a3b8" tickLine={false} axisLine={false} />
                          <Tooltip />
                          <Line type="monotone" dataKey="score" stroke="#22d3ee" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  <section className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                    <h3 className="text-base font-semibold text-white">Road details</h3>
                    <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                      {[
                        ['District', activeRoad.district ?? 'Unknown'],
                        ['State', activeRoad.state ?? 'Unknown'],
                        ['Road type', getRoadType(activeRoad)],
                        ['Surface', activeRoad.surface ?? activeRoad.pavement ?? 'Not specified'],
                        ['Traffic level', activeRoad.trafficLevel ?? activeRoad.traffic ?? 'Not specified'],
                        ['Inspection status', activeRoad.inspectionStatus ?? 'Scheduled'],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                          <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
                          <div className="mt-1 font-medium text-white">{value}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-6">
                  <section className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-white">Budget summary</h3>
                        <p className="text-sm text-slate-400">Sanctioned versus spent for this road.</p>
                      </div>
                      <span className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-100">
                        {activeBudget?.source ?? 'Mock dataset'}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {[
                        { label: 'Sanctioned', value: formatCurrency(activeBudget?.sanctioned) },
                        { label: 'Spent', value: formatCurrency(activeBudget?.spent) },
                        { label: 'Remaining', value: formatCurrency(Math.max(0, Number(activeBudget?.remaining ?? Number(activeBudget?.sanctioned ?? 0) - Number(activeBudget?.spent ?? 0)))) },
                        {
                          label: 'Utilisation',
                          value:
                            activeBudget && Number(activeBudget.sanctioned ?? 0) > 0
                              ? `${Math.min(999, Math.round((Number(activeBudget.spent ?? 0) / Number(activeBudget.sanctioned ?? 1)) * 100))}%`
                              : 'N/A',
                        },
                      ].map((item) => (
                        <div key={item.label} className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                          <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{item.label}</div>
                          <div className="mt-2 text-lg font-semibold text-white">{item.value}</div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 space-y-2">
                      {(() => {
                        const utilisation =
                          activeBudget && Number(activeBudget.sanctioned ?? 0) > 0
                            ? Number(activeBudget.spent ?? 0) / Number(activeBudget.sanctioned ?? 1)
                            : 0;
                        const activeBlocks = Math.min(10, Math.max(0, Math.round(utilisation * 10)));
                        return (
                          <>
                            <div className="flex gap-1">
                              {Array.from({ length: 10 }, (_, index) => (
                                <div
                                  key={index}
                                  className={`h-2 flex-1 rounded-full ${index < activeBlocks ? 'bg-gradient-to-r from-cyan-400 to-violet-500' : 'bg-white/10'}`}
                                />
                              ))}
                            </div>
                            <p className="text-xs text-slate-400">{Math.round(utilisation * 100)}% of budget utilised</p>
                          </>
                        );
                      })()}
                    </div>
                  </section>

                  <section className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                    <h3 className="text-base font-semibold text-white">Contractor</h3>
                    <div className="mt-4 space-y-3 text-sm text-slate-300">
                      <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                        <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</div>
                        <div className="mt-1 font-medium text-white">
                          {activeContractor?.name ?? activeRoad.contractorName ?? activeRoad.contractor ?? 'Not assigned'}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                        <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Performance</div>
                        <div className="mt-1 font-medium text-white">{activeContractor?.rating ?? activeContractor?.score ?? 'N/A'}</div>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                        <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Contact</div>
                        <div className="mt-1 font-medium text-white">
                          {activeContractor?.phone ?? activeContractor?.contact ?? activeContractor?.email ?? 'Available in source data'}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                    <h3 className="text-base font-semibold text-white">Actions</h3>
                    <div className="mt-4 flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={() => toggleRoadFavorite(getRoadId(activeRoad))}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-100 transition hover:border-amber-300/40 hover:bg-amber-500/15"
                      >
                        <Star className="h-4 w-4" />
                        {favoriteSet.has(getRoadId(activeRoad)) ? 'Remove from favourites' : 'Add to favourites'}
                      </button>
                      <Link
                        href={`/complaints?road=${encodeURIComponent(getRoadId(activeRoad))}`}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-100 transition hover:border-cyan-300/40 hover:bg-cyan-500/15"
                      >
                        Report issue
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-slate-400">
                      Road inspection and repair history is joined from the shared roads, budgets, and contractors mock datasets.
                    </p>
                  </section>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
