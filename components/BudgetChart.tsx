'use client';

import type { ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type ChartPoint = {
  name: string;
  sanctioned?: number;
  spent?: number;
  value?: number;
  amount?: number;
};

type BudgetChartProps = {
  stateComparison: ChartPoint[];
  roadTypeDistribution: ChartPoint[];
  monthlyTrend: ChartPoint[];
};

const PIE_COLORS = ['#22d3ee', '#8b5cf6', '#34d399', '#f59e0b', '#f43f5e', '#60a5fa'];
const CHART_MARGIN = { top: 5, right: 10, left: 0, bottom: 10 };

function formatCurrency(value?: number) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function ChartShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-white">{title}</h3>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </div>
      <div className="h-80">{children}</div>
    </section>
  );
}

export default function BudgetChart({ stateComparison, roadTypeDistribution, monthlyTrend }: BudgetChartProps) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartShell title="Sanctioned vs Spent by State" description="Budget allocation and utilisation across the selected data set.">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stateComparison} margin={CHART_MARGIN}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" tickFormatter={(value) => `₹${Number(value) / 100000}L`} tickLine={false} axisLine={false} />
            <Tooltip
              formatter={(value: any, name: any) => [formatCurrency(Number(value)), name === 'sanctioned' ? 'Sanctioned' : 'Spent']}
              wrapperClassName="rounded-2xl border border-white/10 bg-slate-950/95 p-3 text-sm text-white shadow-xl"
            />
            <Legend />
            <Bar dataKey="sanctioned" name="Sanctioned" fill="#22d3ee" radius={[10, 10, 0, 0]} />
            <Bar dataKey="spent" name="Spent" fill="#8b5cf6" radius={[10, 10, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartShell>

      <ChartShell title="Budget Distribution by Road Type" description="Share of projects by road classification.">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={roadTypeDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} innerRadius={64} paddingAngle={3}>
              {roadTypeDistribution.map((entry, index) => (
                <Cell key={`${entry.name}-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: any) => [formatCurrency(Number(value)), 'Amount']}
              wrapperClassName="rounded-2xl border border-white/10 bg-slate-950/95 p-3 text-sm text-white shadow-xl"
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartShell>

      <ChartShell title="Monthly Spending Trend" description="How spending has moved across the reporting period.">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={monthlyTrend} margin={CHART_MARGIN}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" tickFormatter={(value) => `₹${Number(value) / 100000}L`} tickLine={false} axisLine={false} />
            <Tooltip
              formatter={(value: any) => formatCurrency(Number(value))}
              wrapperClassName="rounded-2xl border border-white/10 bg-slate-950/95 p-3 text-sm text-white shadow-xl"
            />
            <Line type="monotone" dataKey="spent" stroke="#22d3ee" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6' }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartShell>

      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-500/10 to-violet-500/10 p-5">
        <h3 className="text-base font-semibold text-white">Transparency Notes</h3>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Charts are derived directly from the mock road, budget, and contractor data sources so the dashboard stays fully auditable.
          Rounded numbers may slightly differ from row totals because they are presented in human-readable INR formatting.
        </p>
      </div>
    </div>
  );
}