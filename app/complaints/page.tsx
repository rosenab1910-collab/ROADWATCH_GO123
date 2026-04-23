'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Copy, ExternalLink, Hash, Search, Share2, Sparkles, TimerReset } from 'lucide-react';
import ComplaintForm from '../../components/ComplaintForm';
import complaintsData from '../../data/complaints.json';

type ComplaintFormResult = {
  complaintId: string;
  roadId: string;
  roadName: string;
  roadType: string;
  location: string;
  manualLocation: string;
  issueType: string;
  severity: number;
  description: string;
  routeAuthority: string;
  createdAt: string;
};

type TimelineItem = {
  label: string;
  detail: string;
  state: 'done' | 'active' | 'pending';
};

function parseSeverity(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(1, Math.min(5, Math.round(value)));
  if (typeof value === 'string') {
    const normalized = value.toLowerCase();
    if (normalized.includes('critical')) return 5;
    if (normalized.includes('high')) return 4;
    if (normalized.includes('medium')) return 3;
    if (normalized.includes('low')) return 2;
  }
  return 0;
}

function normalizeComplaint(record: Record<string, unknown>) {
  const complaintId = String(record.complaintId ?? record.id ?? record.ticketId ?? '');
  const roadName = String(record.roadName ?? record.road ?? record.location ?? 'Unknown road');
  const status = String(record.status ?? record.currentStatus ?? record.stage ?? 'Filed');
  const severity = parseSeverity(record.severity ?? record.score);
  const createdAt = String(record.createdAt ?? record.date ?? new Date().toISOString());
  return { ...record, complaintId, roadName, status, severity, createdAt };
}

function buildTimeline(status: string, createdAt: string): TimelineItem[] {
  const items = ['Complaint filed', 'Auto-routed', 'Field review', 'Action taken', 'Resolved'];
  const normalized = status.toLowerCase();
  const activeIndex = normalized.includes('resol') ? 4 : normalized.includes('action') ? 3 : normalized.includes('review') ? 2 : normalized.includes('route') ? 1 : 0;

  return items.map((label, index) => ({
    label,
    detail: index === 0 ? new Date(createdAt).toLocaleString() : index <= activeIndex ? 'Completed' : 'Pending',
    state: index < activeIndex ? 'done' : index === activeIndex ? 'active' : 'pending',
  }));
}

function ComplaintTimeline({ id }: { id: string }) {
  const complaint = useMemo(() => {
    const dataset = Array.isArray(complaintsData) ? (complaintsData as Record<string, unknown>[]) : [];
    return dataset.map(normalizeComplaint).find((item) => item.complaintId.toLowerCase() === id.trim().toLowerCase()) || null;
  }, [id]);

  const timeline = useMemo(() => buildTimeline(complaint?.status ?? 'Filed', complaint?.createdAt ?? new Date().toISOString()), [complaint]);

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Complaint tracker</p>
          <h3 className="mt-1 text-lg font-semibold text-white">{complaint ? complaint.complaintId : id || 'Enter complaint ID'}</h3>
        </div>
        <Search className="h-5 w-5 text-cyan-300" />
      </div>

      <div className="mt-4 space-y-4">
        {timeline.map((item, index) => (
          <div key={item.label} className="flex items-start gap-3">
            <div
              className={[
                'mt-1 flex h-8 w-8 items-center justify-center rounded-full border',
                item.state === 'done'
                  ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
                  : item.state === 'active'
                    ? 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200'
                    : 'border-white/10 bg-white/5 text-slate-400',
              ].join(' ')}
            >
              {index + 1}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{item.label}</p>
              <p className="text-xs text-slate-400">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Current status</p>
        <p className="mt-2 text-base font-semibold text-white">{complaint?.status ?? 'Search a complaint ID to view progress'}</p>
        <p className="mt-1 text-sm text-slate-300">{complaint?.roadName ? `Linked to ${complaint.roadName}` : 'No tracker found in the local dataset.'}</p>
      </div>
    </div>
  );
}

export default function ComplaintsPage() {
  const [lastComplaintId, setLastComplaintId] = useState('');
  const [trackerId, setTrackerId] = useState('');
  const [result, setResult] = useState<ComplaintFormResult | null>(null);

  const shareComplaint = () => {
    if (!result || typeof window === 'undefined') return;

    const shareText = `RoadWatch complaint ${result.complaintId} has been filed for ${result.roadName}. Routed to ${result.routeAuthority}.`;
    if (navigator.share) {
      navigator.share({ title: 'RoadWatch complaint', text: shareText, url: window.location.href }).catch(() => null);
      return;
    }
    navigator.clipboard?.writeText(`${shareText} ${window.location.href}`);
  };

  const recentComplaints = useMemo(() => {
    return (Array.isArray(complaintsData) ? complaintsData : []).map((record) => normalizeComplaint(record as Record<string, unknown>)).slice(0, 4);
  }, []);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_35%),linear-gradient(180deg,#020617_0%,#020617_100%)] text-white">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 md:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl md:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              Complaints
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white md:text-5xl">File a road complaint and track every step.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
              RoadWatch routes your complaint automatically, helps you capture evidence, and keeps the status transparent from filing to resolution.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-300">
              {['Auto-routing', 'Geo-tagging', 'Progress tracking', 'Shareable ID'].map((item) => (
                <span key={item} className="rounded-full border border-white/10 bg-slate-950/50 px-3 py-1.5">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-400/10 p-3 text-emerald-200">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Complaint submitted</p>
                <p className="text-xs text-slate-400">Latest complaint ID is ready to share</p>
              </div>
            </div>
            <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-3 text-slate-200">
                <Hash className="h-5 w-5 text-cyan-300" />
                <span className="text-sm uppercase tracking-[0.2em] text-slate-400">ID</span>
              </div>
              <p className="mt-3 text-2xl font-semibold text-white">{lastComplaintId || 'RW-2024-00000'}</p>
              <p className="mt-2 text-sm text-slate-300">Track the complaint below or share the ID with the field team.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (lastComplaintId) {
                      navigator.clipboard?.writeText(lastComplaintId);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                >
                  <Copy className="h-4 w-4" />
                  Copy ID
                </button>
                <button
                  type="button"
                  onClick={shareComplaint}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <ComplaintForm
            onComplaintCreated={(complaintId) => {
              setLastComplaintId(complaintId);
              setTrackerId(complaintId);
            }}
            onSuccess={(payload) => {
              setResult(payload);
              setLastComplaintId(payload.complaintId);
              setTrackerId(payload.complaintId);
            }}
          />

          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Complaint tracker</p>
                  <h2 className="mt-1 text-xl font-semibold text-white">Check a complaint ID</h2>
                </div>
                <TimerReset className="h-5 w-5 text-cyan-300" />
              </div>

              <div className="mt-4 flex gap-3">
                <input
                  value={trackerId}
                  onChange={(event) => setTrackerId(event.target.value)}
                  placeholder="RW-2024-12345"
                  className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                />
                <button
                  type="button"
                  onClick={() => setTrackerId(lastComplaintId || trackerId)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                >
                  Load
                </button>
              </div>
              <p className="mt-3 text-xs text-slate-400">Tip: use the complaint ID generated after submission to view the status timeline.</p>
            </div>

            <ComplaintTimeline id={trackerId || lastComplaintId} />

            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Recent complaint feed</p>
              <div className="mt-4 space-y-3">
                {recentComplaints.map((item) => (
                  <div key={item.complaintId} className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.complaintId || 'RW-2024-00000'}</p>
                      <p className="mt-1 text-xs text-slate-400">{item.roadName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">{item.status}</p>
                      <p className="mt-1 text-sm font-medium text-white">Severity {item.severity || 0}/5</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2 text-sm text-cyan-300">
                <ExternalLink className="h-4 w-4" />
                Transparent local data feed powered by RoadWatch mock records
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {result ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-5 text-emerald-50"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">Success</p>
              <p className="mt-2 text-lg font-semibold">
                {result.complaintId} has been routed to {result.routeAuthority}
              </p>
              <p className="mt-1 text-sm text-emerald-100/80">Your complaint is live and visible in the tracker above.</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>
    </main>
  );
}