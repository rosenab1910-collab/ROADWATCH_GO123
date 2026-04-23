'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Filter, Search, TriangleAlert, TrendingDown, TrendingUp } from 'lucide-react';
import BudgetChart from '../../components/BudgetChart';
import useAppStore from '../../store/useAppStore';
import roadsData from '../../data/roads.json';
import budgetsData from '../../data/budgets.json';
import contractorsData from '../../data/contractors.json';

type AnyRecord = Record<string, any>;

function normalizeCollection(data: any): AnyRecord[] {
  if (Array.isArray(data)) return data as AnyRecord[];
  if (Array.isArray(data?.roads)) return data.roads as AnyRecord[];
  if (Array.isArray(data?.items)) return data.items as AnyRecord[];
  return [];
}

function formatCurrency(value?: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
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

function getBudgetForRoad(road: AnyRecord) {
  const roadId = getRoadId(road);
  const records = normalizeCollection(budgetsData);
  return (
    records.find((record) => String(record.roadId ?? record.id ?? record.code) === roadId) ??
    records.find((record) => String(record.roadName ?? record.name ?? '') === getRoadName(road))
  );
}

function getContractorLabel(record: AnyRecord) {
  const contractors = normalizeCollection(contractorsData);
  const contractorId = record.contractorId ?? record.contractor_id;
  const contractor =
    contractors.find((item) => String(item.id ?? item.contractorId) === String(contractorId)) ??
    contractors.find((item) => String(item.name ?? item.contractorName).toLowerCase() === String(record.contractorName ?? record.contractor ?? '').toLowerCase());

  return contractor?.name ?? contractor?.contractorName ?? record.contractorName ?? record.contractor ?? 'Not assigned';
}

function generateTrend(rows: AnyRecord[]) {
  const trendMap = new Map<string, number>();

  rows.forEach((row) => {
    const history = Array.isArray(row.monthlyTrend)
      ? row.monthlyTrend
      : Array.isArray(row.monthly)
        ? row.monthly
        : Array.isArray(row.spendingTrend)
          ? row.spendingTrend
          : null;

    if (history?.length) {
      history.forEach((entry: any) => {
        const label = String(entry.name ?? entry.month ?? entry.label ?? entry.period ?? 'Month');
        trendMap.set(label, (trendMap.get(label) ?? 0) + Number(entry.spent ?? entry.value ?? entry.amount ?? 0));
      });
      return;
    }

    const label = row.month ?? row.period ?? row.date ?? row.lastUpdated ?? row.lastRepairDate;
    if (label) {
      const parsed = new Date(label);
      const monthLabel = Number.isNaN(parsed.getTime())
        ? String(label).slice(0, 7)
        : parsed.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      trendMap.set(monthLabel, (trendMap.get(monthLabel) ?? 0) + Number(row.spent ?? 0));
    }
  });

  if (!trendMap.size) {
    const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
    const totalSpent = rows.reduce((sum, row) => sum + Number(row.spent ?? 0), 0);
    months.forEach((month, index) => {
      trendMap.set(month, totalSpent / 6 + index * 10000);
    });
  }

  return Array.from(trendMap.entries()).map(([name, spent]) => ({ name, spent }));
}

function getRowStatus(row: AnyRecord) {
  if (row.status) return String(row.status);
  const sanctioned = Number(row.sanctioned ?? 0);
  const spent = Number(row.spent ?? 0);
  if (sanctioned > 0 && spent >= sanctioned) return 'Completed';
  if (spent > sanctioned) return 'Overspent';
  if (spent > sanctioned * 0.7) return 'In progress';
  return 'Planned';
}

function getUtilisation(row: AnyRecord) {
  const sanctioned = Number(row.sanctioned ?? 0);
  const spent = Number(row.spent ?? 0);
  if (sanctioned <= 0) return 0;
  return Math.max(0, Math.round((spent / sanctioned) * 100));
}

function SegmentedBar({ value }: { value: number }) {
  const activeBlocks = Math.max(0, Math.min(10, Math.round(value / 10)));
  return (
    <div className="flex gap-1">
      {Array.from({ length: 10 }, (_, index) => (
        <div
          key={index}
          className={`h-2 flex-1 rounded-full ${index < activeBlocks ? 'bg-gradient-to-r from-cyan-400 to-violet-500' : 'bg-white/10'}`}
        />
      ))}
    </div>
  );
}

function StatCard({
  label,
  value,
  tone = 'text-white',
  delta,
}: {
  label: string;
  value: string;
  tone?: string;
  delta?: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</div>
      <div className={`mt-3 text-2xl font-bold ${tone}`}>{value}</div>
      {delta ? <div className="mt-2 text-sm text-slate-400">{delta}</div> : null}
    </div>
  );
}

export default function BudgetPage() {
  const store = useAppStore() as any;
  const [selectedState, setSelectedState] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [hydrated, setHydrated] = useState(false);

  const roads = useMemo(() => normalizeCollection(roadsData), []);
  const budgets = useMemo(() => normalizeCollection(budgetsData), []);
  const globalSearch = String(store.searchQuery ?? '');
  const activeSearch = searchTerm || globalSearch;

  useEffect(() => {
    setHydrated(true);
  }, []);

  const tableRows = useMemo(() => {
    return roads.map((road) => {
      const budget = getBudgetForRoad(road) ?? {};
      const state = String(road.state ?? budget.state ?? 'Unknown');
      const roadType = String(getRoadType(road));
      const sanctioned = Number(budget.sanctioned ?? budget.allocated ?? budget.total ?? road.sanctioned ?? 0);
      const spent = Number(budget.spent ?? budget.utilized ?? road.spent ?? 0);
      const remaining = Number(budget.remaining ?? Math.max(0, sanctioned - spent));
      const source = String(budget.source ?? road.source ?? 'roads.json + budgets.json');
      const status = getRowStatus({ ...road, ...budget, sanctioned, spent });
      const contractorName = getContractorLabel({ ...road, ...budget });
      const utilisation = getUtilisation({ sanctioned, spent });
      return {
        roadId: getRoadId(road),
        roadName: getRoadName(road),
        contractor: contractorName,
        sanctioned,
        spent,
        remaining,
        status,
        source,
        state,
        roadType,
        district: String(road.district ?? budget.district ?? 'Unknown'),
        utilisation,
      };
    });
  }, [roads, budgets]);

  const filteredRows = useMemo(() => {
    const query = activeSearch.trim().toLowerCase();

    return tableRows.filter((row) => {
      const matchesSearch =
        !query ||
        [row.roadName, row.roadId, row.contractor, row.state, row.roadType, row.district]
          .join(' ')
          .toLowerCase()
          .includes(query);

      return (
        matchesSearch &&
        (selectedState === 'All' || row.state === selectedState) &&
        (selectedType === 'All' || row.roadType === selectedType)
      );
    });
  }, [tableRows, activeSearch, selectedState, selectedType]);

  const states = useMemo(() => ['All', ...new Set(tableRows.map((row) => row.state))], [tableRows]);
  const roadTypes = useMemo(() => ['All', ...new Set(tableRows.map((row) => row.roadType))], [tableRows]);

  const summary = useMemo(() => {
    const totalSanctioned = filteredRows.reduce((sum, row) => sum + row.sanctioned, 0);
    const totalSpent = filteredRows.reduce((sum, row) => sum + row.spent, 0);
    const remaining = Math.max(0, totalSanctioned - totalSpent);
    const completed = filteredRows.filter((row) => row.status === 'Completed' || row.utilisation >= 100).length;
    return { totalSanctioned, totalSpent, remaining, completed };
  }, [filteredRows]);

  const stateComparison = useMemo(() => {
    const stateMap = new Map<string, { sanctioned: number; spent: number }>();
    filteredRows.forEach((row) => {
      const current = stateMap.get(row.state) ?? { sanctioned: 0, spent: 0 };
      current.sanctioned += row.sanctioned;
      current.spent += row.spent;
      stateMap.set(row.state, current);
    });
    return Array.from(stateMap.entries()).map(([name, value]) => ({ name, sanctioned: value.sanctioned, spent: value.spent }));
  }, [filteredRows]);

  const roadTypeDistribution = useMemo(() => {
    const typeMap = new Map<string, number>();
    filteredRows.forEach((row) => {
      typeMap.set(row.roadType, (typeMap.get(row.roadType) ?? 0) + row.sanctioned);
    });
    return Array.from(typeMap.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredRows]);

  const monthlyTrend = useMemo(() => generateTrend(filteredRows), [filteredRows]);

  const csvRows = useMemo(() => {
    return filteredRows.map((row) => ({
      'Road Name': row.roadName,
      Contractor: row.contractor,
      Sanctioned: row.sanctioned,
      Spent: row.spent,
      Status: row.status,
      Source: row.source,
    }));
  }, [filteredRows]);

  const downloadCsv = () => {
    const headers = ['Road Name', 'Contractor', 'Sanctioned', 'Spent', 'Status', 'Source'];
    const body = [
      headers.join(','),
      ...csvRows.map((row) =>
        headers
          .map((header) => {
            const raw = String(row[header as keyof typeof row] ?? '');
            return `"${raw.replace(/"/g, '""')}"`;
          })
          .join(','),
      ),
    ].join('\n');

    const blob = new Blob([body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'roadwatch-budget-export.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="border-b border-white/10 bg-gradient-to-br from-violet-500/10 via-slate-950 to-cyan-500/10">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">
                  <Filter className="h-3.5 w-3.5" />
                  Budget transparency
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  Track sanctioned funds, spending, and road project utilisation.
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Every chart, table row, and export is built from the shared mock data so citizens can inspect how budget allocations move
                  across roads, states, and contractors.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Sanctioned" value={formatCurrency(summary.totalSanctioned)} tone="text-cyan-200" delta="Total budget committed" />
                <StatCard label="Spent" value={formatCurrency(summary.totalSpent)} tone="text-violet-200" delta="Recorded utilisation" />
                <StatCard label="Remaining" value={formatCurrency(summary.remaining)} tone="text-emerald-200" delta="Available balance" />
                <StatCard label="Projects completed" value={String(summary.completed)} tone="text-amber-200" delta="On-time closures" />
              </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-[1.7fr_0.8fr_0.8fr_0.8fr]">
              <label className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl">
                <Search className="h-5 w-5 text-cyan-300" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={globalSearch ? `Using global query: ${globalSearch}` : 'Search road, contractor, district...'}
                  className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
              </label>

              <label className="relative">
                <span className="sr-only">Filter by state</span>
                <select
                  value={selectedState}
                  onChange={(event) => setSelectedState(event.target.value)}
                  className="w-full appearance-none rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
                >
                  {states.map((state) => (
                    <option key={state} value={state} className="bg-slate-950">
                      {state}
                    </option>
                  ))}
                </select>
              </label>

              <label className="relative">
                <span className="sr-only">Filter by road type</span>
                <select
                  value={selectedType}
                  onChange={(event) => setSelectedType(event.target.value)}
                  className="w-full appearance-none rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
                >
                  {roadTypes.map((type) => (
                    <option key={type} value={type} className="bg-slate-950">
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={downloadCsv}
                className="inline-flex items-center justify-center gap-2 rounded-3xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-100 transition hover:border-cyan-300/40 hover:bg-cyan-500/15"
              >
                <Download className="h-4 w-4" />
                Download CSV
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Sanctioned vs spent" value={`${Math.round((summary.totalSpent / Math.max(summary.totalSanctioned, 1)) * 100)}%`} tone="text-white" delta="Overall utilisation" />
          <StatCard label="Filtered projects" value={String(filteredRows.length)} tone="text-white" delta="Rows matching the current filters" />
          <StatCard label="Overspend risk" value={String(filteredRows.filter((row) => row.spent > row.sanctioned).length)} tone="text-rose-200" delta="Rows above sanctioned amount" />
          <StatCard label="Data sources" value="3" tone="text-cyan-200" delta="roads.json, budgets.json, contractors.json" />
        </div>

        <div className="mt-8">
          <BudgetChart stateComparison={stateComparison} roadTypeDistribution={roadTypeDistribution} monthlyTrend={monthlyTrend} />
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
          <div className="flex flex-col gap-3 border-b border-white/10 pb-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Project budget table</h2>
              <p className="text-sm text-slate-400">Columns: Road Name | Contractor | Sanctioned | Spent | Status | Source</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="rounded-full border border-white/10 bg-slate-950/40 px-3 py-1">Source transparency enabled</span>
              <span className="rounded-full border border-white/10 bg-slate-950/40 px-3 py-1">Overspend rows highlighted</span>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-3">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.2em] text-slate-400">
                  <th className="px-4 py-2 font-medium">Road Name</th>
                  <th className="px-4 py-2 font-medium">Contractor</th>
                  <th className="px-4 py-2 font-medium">Sanctioned</th>
                  <th className="px-4 py-2 font-medium">Spent</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Source</th>
                </tr>
              </thead>
              <tbody>
                {hydrated && filteredRows.length ? (
                  filteredRows.map((row) => {
                    const overspent = row.spent > row.sanctioned;
                    return (
                      <tr
                        key={row.roadId}
                        className={`rounded-2xl border ${
                          overspent ? 'border-rose-400/20 bg-rose-500/10' : 'border-white/10 bg-slate-950/50'
                        }`}
                      >
                        <td className="rounded-l-2xl px-4 py-4">
                          <div className="font-medium text-white">{row.roadName}</div>
                          <div className="mt-1 text-xs text-slate-400">
                            {row.state} • {row.district} • {row.roadId}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-slate-200">{row.contractor}</td>
                        <td className="px-4 py-4 text-slate-200">{formatCurrency(row.sanctioned)}</td>
                        <td className="px-4 py-4 text-slate-200">
                          <div className="flex flex-col gap-2">
                            <span>{formatCurrency(row.spent)}</span>
                            <SegmentedBar value={row.utilisation} />
                            <span className="text-xs text-slate-400">{row.utilisation}% utilised</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                              row.status === 'Completed'
                                ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200'
                                : row.status === 'Overspent'
                                  ? 'border-rose-400/20 bg-rose-500/10 text-rose-200'
                                  : 'border-amber-400/20 bg-amber-500/10 text-amber-200'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="rounded-r-2xl px-4 py-4 text-xs text-slate-300">{row.source}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                      No budget rows match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <TriangleAlert className="mt-0.5 h-5 w-5 text-cyan-200" />
              <div>
                <div className="font-medium text-cyan-50">Transparency labels</div>
                <p className="mt-1 text-sm text-cyan-100/80">
                  Each row is linked to source fields in the mock data files so budget checks can be audited by road, contractor, and region.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-cyan-100">
              <span className="rounded-full border border-cyan-400/20 bg-slate-950/40 px-3 py-1">roads.json</span>
              <span className="rounded-full border border-cyan-400/20 bg-slate-950/40 px-3 py-1">budgets.json</span>
              <span className="rounded-full border border-cyan-400/20 bg-slate-950/40 px-3 py-1">contractors.json</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}