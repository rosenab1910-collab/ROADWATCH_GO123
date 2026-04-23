'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Activity, ArrowUpRight, BarChart3, CalendarDays, CarFront, CircleAlert, Filter, MapPinned, TrendingDown, Users } from 'lucide-react';
import roadsData from '../../data/roads.json';
import complaintsData from '../../data/complaints.json';
import budgetsData from '../../data/budgets.json';
import contractorsData from '../../data/contractors.json';
import formatCurrency from '../../utils/formatCurrency';
import calculateCondition from '../../utils/calculateCondition';

type RoadRecord = Record<string, unknown> & {
  id?: string;
  roadId?: string;
  name?: string;
  roadName?: string;
  state?: string;
  district?: string;
  type?: string;
  roadType?: string;
  contractorName?: string;
  contractor?: string;
  conditionScore?: number;
  score?: number;
  budgetSanctioned?: number;
  budgetSpent?: number;
  completed?: boolean;
  updatedAt?: string;
  lastRepairDate?: string;
};

type ComplaintRecord = Record<string, unknown> & {
  complaintId?: string;
  roadId?: string;
  roadName?: string;
  status?: string;
  severity?: number;
  createdAt?: string;
  resolvedAt?: string;
  state?: string;
  district?: string;
  roadType?: string;
};

type BudgetRecord = Record<string, unknown> & {
  roadId?: string;
  roadName?: string;
  state?: string;
  district?: string;
  roadType?: string;
  sanctioned?: number;
  spent?: number;
};

type ContractorRecord = Record<string, unknown> & {
  name?: string;
  contractorName?: string;
  state?: string;
  projects?: number;
  rating?: number;
};

function normalizeRoad(record: RoadRecord, index: number) {
  const id = String(record.id ?? record.roadId ?? `road-${index}`);
  const roadName = String(record.name ?? record.roadName ?? `Road ${index + 1}`);
  const state = String(record.state ?? 'Unknown');
  const district = String(record.district ?? 'Unknown');
  const type = String(record.type ?? record.roadType ?? 'Unknown');
  const contractorName = String(record.contractorName ?? record.contractor ?? 'Unassigned contractor');
  const score = Number(record.conditionScore ?? record.score ?? 0);
  const sanctioned = Number(record.budgetSanctioned ?? record.sanctioned ?? 0);
  const spent = Number(record.budgetSpent ?? record.spent ?? 0);
  return { ...record, id, roadName, state, district, type, contractorName, score, sanctioned, spent };
}

function parseSeverity(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(1, Math.min(5, Math.round(value)));
  if (typeof value === 'string') {
    const normalized = value.toLowerCase();
    if (normalized.includes('critical')) return 5;
    if (normalized.includes('high')) return 4;
    if (normalized.includes('medium')) return 3;
    if (normalized.includes('low')) return 2;
  }
  return 3;
}

function normalizeComplaint(record: ComplaintRecord, index: number) {
  const complaintId = String(record.complaintId ?? `RW-2024-${String(index + 1).padStart(5, '0')}`);
  const roadId = String(record.roadId ?? '');
  const roadName = String(record.roadName ?? `Road ${index + 1}`);
  const status = String(record.status ?? 'Filed');
  const severity = parseSeverity(record.severity);
  const createdAt = String(record.createdAt ?? new Date().toISOString());
  const resolvedAt = String(record.resolvedAt ?? '');
  const state = String(record.state ?? 'Unknown');
  const district = String(record.district ?? 'Unknown');
  const roadType = String(record.roadType ?? 'Unknown');
  return { ...record, complaintId, roadId, roadName, status, severity, createdAt, resolvedAt, state, district, roadType };
}

function normalizeBudget(record: BudgetRecord, index: number) {
  const roadName = String(record.roadName ?? `Project ${index + 1}`);
  const state = String(record.state ?? 'Unknown');
  const district = String(record.district ?? 'Unknown');
  const roadType = String(record.roadType ?? 'Unknown');
  const sanctioned = Number(record.sanctioned ?? 0);
  const spent = Number(record.spent ?? 0);
  return { roadName, state, district, roadType, sanctioned, spent };
}

function normalizeContractor(record: ContractorRecord, index: number) {
  const name = String(record.name ?? record.contractorName ?? `Contractor ${index + 1}`);
  const state = String(record.state ?? 'Unknown');
  const projects = Number(record.projects ?? 0);
  const rating = Number(record.rating ?? 0);
  return { name, state, projects, rating };
}

function AnimatedCounter({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frame = 0;
    const duration = 1200;
    const startTime = performance.now();

    const animate = (time: number) => {
      const progress = Math.min((time - startTime) / duration, 1);
      setDisplay(Math.round(value * progress));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span>
      {prefix}
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

function StatCard({
  label,
  value,
  prefix,
  suffix,
  icon,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-bold text-white">
            <AnimatedCounter value={value} prefix={prefix} suffix={suffix} />
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-cyan-200">{icon}</div>
      </div>
    </div>
  );
}

function buildLinePath(points: number[]) {
  if (!points.length) return '';
  const width = 100;
  const height = 100;
  const max = Math.max(...points, 1);
  return points
    .map((point, index) => {
      const x = points.length === 1 ? 0 : (index / (points.length - 1)) * width;
      const y = height - (point / max) * 80 - 10;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function StatLabel({ children }: { children: ReactNode }) {
  return <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{children}</p>;
}

export default function DashboardPage() {
  const roads = useMemo(() => (Array.isArray(roadsData) ? (roadsData as RoadRecord[]) : []).map(normalizeRoad), []);
  const complaints = useMemo(() => (Array.isArray(complaintsData) ? (complaintsData as ComplaintRecord[]) : []).map(normalizeComplaint), []);
  const budgets = useMemo(() => (Array.isArray(budgetsData) ? (budgetsData as BudgetRecord[]) : []).map(normalizeBudget), []);
  const contractors = useMemo(() => (Array.isArray(contractorsData) ? (contractorsData as ContractorRecord[]) : []).map(normalizeContractor), []);

  const states = useMemo(() => Array.from(new Set(roads.map((road) => road.state).filter(Boolean))), [roads]);
  const roadTypes = useMemo(() => Array.from(new Set(roads.map((road) => road.type).filter(Boolean))), [roads]);

  const [stateFilter, setStateFilter] = useState('All');
  const [roadTypeFilter, setRoadTypeFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredRoads = useMemo(() => {
    return roads.filter((road) => {
      const stateMatch = stateFilter === 'All' || road.state === stateFilter;
      const typeMatch = roadTypeFilter === 'All' || road.type === roadTypeFilter;
      return stateMatch && typeMatch;
    });
  }, [roadTypeFilter, roads, stateFilter]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const stateMatch = stateFilter === 'All' || complaint.state === stateFilter;
      const typeMatch = roadTypeFilter === 'All' || complaint.roadType === roadTypeFilter;
      const created = new Date(complaint.createdAt).getTime();
      const afterStart = !startDate || created >= new Date(startDate).getTime();
      const beforeEnd = !endDate || created <= new Date(`${endDate}T23:59:59`).getTime();
      return stateMatch && typeMatch && afterStart && beforeEnd;
    });
  }, [complaints, endDate, roadTypeFilter, stateFilter, startDate]);

  const stats = useMemo(() => {
    const totalRoads = filteredRoads.length;
    const averageScore = totalRoads ? filteredRoads.reduce((sum, road) => sum + (road.score || 0), 0) / totalRoads : 0;
    const activeComplaints = filteredComplaints.filter((complaint) => !String(complaint.status).toLowerCase().includes('resol')).length;
    const sanctioned = budgets.reduce((sum, item) => sum + item.sanctioned, 0);
    const spent = budgets.reduce((sum, item) => sum + item.spent, 0);
    return { totalRoads, averageScore, activeComplaints, sanctioned, spent };
  }, [budgets, filteredComplaints, filteredRoads]);

  const stateSummary = useMemo(() => {
    return states.map((state) => {
      const roadsInState = filteredRoads.filter((road) => road.state === state);
      const average = roadsInState.length ? roadsInState.reduce((sum, road) => sum + (road.score || 0), 0) / roadsInState.length : 0;
      return { state, score: average, count: roadsInState.length };
    });
  }, [filteredRoads, states]);

  const topProblematic = useMemo(() => {
    return [...filteredRoads].sort((a, b) => (a.score || 0) - (b.score || 0)).slice(0, 6);
  }, [filteredRoads]);

  const contractorPerformance = useMemo(() => {
    const map = new Map<string, { name: string; projects: number; totalScore: number; state: string }>();
    filteredRoads.forEach((road) => {
      const key = road.contractorName;
      const current = map.get(key) ?? { name: key, projects: 0, totalScore: 0, state: road.state };
      current.projects += 1;
      current.totalScore += road.score || 0;
      current.state = road.state;
      map.set(key, current);
    });

    if (!map.size) {
      return contractors.map((item) => ({
        name: item.name,
        projects: item.projects || 0,
        state: item.state,
        rating: item.rating || 0,
      }));
    }

    return Array.from(map.values())
      .map((item) => ({
        ...item,
        rating: item.projects ? item.totalScore / item.projects : 0,
      }))
      .sort((a, b) => a.rating - b.rating);
  }, [contractors, filteredRoads]);

  const districtHeatmap = useMemo(() => {
    const map = new Map<string, { district: string; utilization: number; totalSpent: number; totalSanctioned: number }>();
    budgets.forEach((item) => {
      const current = map.get(item.district) ?? { district: item.district, utilization: 0, totalSpent: 0, totalSanctioned: 0 };
      current.totalSpent += item.spent;
      current.totalSanctioned += item.sanctioned;
      current.utilization = current.totalSanctioned ? (current.totalSpent / current.totalSanctioned) * 100 : 0;
      map.set(item.district, current);
    });
    return Array.from(map.values()).sort((a, b) => b.utilization - a.utilization).slice(0, 12);
  }, [budgets]);

  const resolutionSeries = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0, 0];
    filteredComplaints.forEach((complaint) => {
      const created = new Date(complaint.createdAt).getTime();
      const resolved = complaint.resolvedAt ? new Date(complaint.resolvedAt).getTime() : created + (complaint.severity || 1) * 24 * 60 * 60 * 1000;
      const days = Math.max(1, Math.round((resolved - created) / (1000 * 60 * 60 * 24)));
      const bucket = Math.min(5, Math.max(0, days - 1));
      buckets[bucket] += 1;
    });
    return buckets;
  }, [filteredComplaints]);

  const linePath = buildLinePath(resolutionSeries);
  const maxResolution = Math.max(...resolutionSeries, 1);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_35%),linear-gradient(180deg,#020617_0%,#020617_100%)] text-white">
      <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl md:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              <BarChart3 className="h-3.5 w-3.5" />
              Dashboard
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white md:text-5xl">Administrative visibility across roads, budgets and complaints.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
              Filter by state, date and road type to inspect road scores, budget utilization, contractor performance and resolution speed.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Roads monitored" value={stats.totalRoads} icon={<MapPinned className="h-5 w-5" />} />
            <StatCard label="Average condition" value={Math.round(stats.averageScore)} suffix="/5" icon={<TrendingDown className="h-5 w-5" />} />
            <StatCard label="Active complaints" value={stats.activeComplaints} icon={<CircleAlert className="h-5 w-5" />} />
            <StatCard label="Budget spent" value={Math.round(stats.spent / 100000)} prefix="₹" suffix="L" icon={<ArrowUpRight className="h-5 w-5" />} />
          </div>
        </motion.div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <StatLabel>Filters</StatLabel>
              <h2 className="mt-1 text-xl font-semibold text-white">State, date range and road type</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              <select value={stateFilter} onChange={(event) => setStateFilter(event.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none">
                <option value="All">All states</option>
                {states.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              <select value={roadTypeFilter} onChange={(event) => setRoadTypeFilter(event.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none">
                <option value="All">All road types</option>
                {roadTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
              <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none" />
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <StatLabel>India map</StatLabel>
                  <h2 className="mt-1 text-xl font-semibold text-white">State score heat map</h2>
                </div>
                <Filter className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {stateSummary.map((item) => {
                  const summary = calculateCondition(item.score);
                  return (
                    <div key={item.state} className={['rounded-3xl border p-4', summary.accentClass].join(' ')}>
                      <p className="text-xs uppercase tracking-[0.25em] text-slate-300">{item.state}</p>
                      <p className="mt-2 text-2xl font-bold text-white">{item.score ? item.score.toFixed(1) : '0.0'}</p>
                      <p className="mt-1 text-sm text-slate-200">{item.count} roads</p>
                      <div className="mt-3 flex items-center gap-2">
                        <span className={['inline-flex rounded-full px-2 py-1 text-[11px] uppercase tracking-[0.2em]', summary.barClass, 'text-slate-950'].join(' ')}>{summary.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <StatLabel>Top problematic roads</StatLabel>
                  <h2 className="mt-1 text-xl font-semibold text-white">Lowest condition scores</h2>
                </div>
                <Users className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="mt-4 space-y-3">
                {topProblematic.map((road) => {
                  const summary = calculateCondition(road.score);
                  return (
                    <div key={road.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-white">{road.roadName}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            {road.state} · {road.district} · {road.type}
                          </p>
                        </div>
                        <span className="rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-xs text-slate-200">{summary.label}</span>
                      </div>
                      <div className="mt-3 grid grid-cols-10 gap-1">
                        {Array.from({ length: 10 }).map((_, index) => (
                          <span key={index} className={['h-2 rounded-full', index < Math.round((road.score / 5) * 10) ? summary.barClass : 'bg-white/10'].join(' ')} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <StatLabel>Complaint resolution time</StatLabel>
                  <h2 className="mt-1 text-xl font-semibold text-white">Average time to resolve</h2>
                </div>
                <CalendarDays className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <svg viewBox="0 0 100 100" className="h-56 w-full">
                  <defs>
                    <linearGradient id="dashLine" x1="0%" x2="100%" y1="0%" y2="0%">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                  <path d={linePath} fill="none" stroke="url(#dashLine)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {resolutionSeries.map((value, index) => {
                    const x = resolutionSeries.length === 1 ? 0 : (index / (resolutionSeries.length - 1)) * 100;
                    const y = 100 - (value / maxResolution) * 80 - 10;
                    return <circle key={index} cx={x} cy={y} r="2.5" fill="#22d3ee" />;
                  })}
                </svg>
                <div className="mt-3 grid grid-cols-6 gap-2 text-center text-xs text-slate-400">
                  {['1d', '2d', '3d', '4d', '5d', '6d+'].map((bucket, index) => (
                    <div key={bucket} className="rounded-2xl border border-white/10 bg-white/5 px-2 py-2">
                      <p className="text-slate-200">{bucket}</p>
                      <p className="mt-1 text-sm font-semibold text-white">{resolutionSeries[index]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <StatLabel>Activity feed</StatLabel>
                  <h2 className="mt-1 text-xl font-semibold text-white">Recent updates</h2>
                </div>
                <Activity className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="mt-4 space-y-3">
                {filteredComplaints.slice(0, 6).map((item) => (
                  <div key={item.complaintId} className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.complaintId}</p>
                        <p className="mt-1 text-xs text-slate-400">{item.roadName}</p>
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">{item.status}</span>
                    </div>
                    <p className="mt-3 text-sm text-slate-300">{new Date(item.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <StatLabel>Contractor performance</StatLabel>
                  <h2 className="mt-1 text-xl font-semibold text-white">Average road score by contractor</h2>
                </div>
                <CarFront className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
                <table className="min-w-full divide-y divide-white/10 text-left text-sm">
                  <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Contractor</th>
                      <th className="px-4 py-3">Projects</th>
                      <th className="px-4 py-3">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 bg-slate-950/50">
                    {contractorPerformance.map((item) => {
                      const summary = calculateCondition(item.rating);
                      return (
                        <tr key={item.name}>
                          <td className="px-4 py-3 text-white">{item.name}</td>
                          <td className="px-4 py-3 text-slate-300">{item.projects}</td>
                          <td className="px-4 py-3">
                            <span className={['rounded-full px-3 py-1 text-xs', summary.accentClass].join(' ')}>{item.rating.toFixed(1)}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <StatLabel>Budget utilization</StatLabel>
                  <h2 className="mt-1 text-xl font-semibold text-white">District heatmap</h2>
                </div>
                <Filter className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {districtHeatmap.map((item) => {
                  const summary = calculateCondition(item.utilization >= 100 ? 2 : item.utilization >= 75 ? 4 : 5);
                  return (
                    <div key={item.district} className={['rounded-3xl border p-4', summary.accentClass].join(' ')}>
                      <p className="text-xs uppercase tracking-[0.25em] text-slate-300">{item.district}</p>
                      <p className="mt-2 text-2xl font-bold text-white">{item.utilization.toFixed(0)}%</p>
                      <p className="mt-1 text-sm text-slate-200">
                        {formatCurrency(item.totalSpent)} / {formatCurrency(item.totalSanctioned)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Transparency</p>
              <div className="mt-3 grid gap-3 text-sm text-slate-300">
                <p>Filters update the dashboard instantly based on the local mock dataset.</p>
                <p>Budget, contractor and complaint summaries are computed from RoadWatch records.</p>
                <p>Sanctioned budget total: {formatCurrency(stats.sanctioned)}</p>
                <p>Higher scores indicate healthier road conditions; lower scores need attention.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}