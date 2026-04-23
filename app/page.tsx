'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Facebook,
  Github,
  Instagram,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  UserRoundPen,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import SearchBar from '../components/SearchBar';
import StatsCounter from '../components/StatsCounter';
import useAppStore from '../store/useAppStore';
import roadsData from '../data/roads.json';
import complaintsData from '../data/complaints.json';

type RoadRecord = Record<string, unknown>;
type ComplaintRecord = Record<string, unknown>;

const quickActions = [
  {
    label: 'Explore Roads',
    description: 'Open live condition, contractor, and budget insights.',
    href: '/roads',
    icon: MapPin,
  },
  {
    label: 'Track Budgets',
    description: 'Follow sanctioned versus spent values by state and road type.',
    href: '/budget',
    icon: BarChart3,
  },
  {
    label: 'File a Complaint',
    description: 'Raise a road issue and get routed to the right authority.',
    href: '/complaints',
    icon: UserRoundPen,
  },
  {
    label: 'Emergency SOS',
    description: 'Find the closest help services and critical contacts fast.',
    href: '/emergency',
    icon: BellRing,
  },
];

const howItWorks = [
  {
    title: 'Search a road or place',
    description: 'Type a road name, district, or locality to surface live records and suggestions.',
  },
  {
    title: 'Inspect the truth',
    description: 'See road condition, contractor details, budget usage, and complaint trails in one place.',
  },
  {
    title: 'Act instantly',
    description: 'File a complaint, share a location, or move to emergency support without friction.',
  },
];

const motionContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const motionItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const socialLinks = [
  { label: 'GitHub', icon: Github, href: 'https://github.com', color: 'hover:text-white' },
  { label: 'Instagram', icon: Instagram, href: 'https://instagram.com', color: 'hover:text-pink-300' },
  { label: 'Facebook', icon: Facebook, href: 'https://facebook.com', color: 'hover:text-sky-300' },
  { label: 'Email', icon: Mail, href: 'mailto:hello@roadwatch.in', color: 'hover:text-cyan-300' },
];

function getValue(record: Record<string, unknown>, keys: string[], fallback = '') {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) {
      return value;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return fallback;
}

function normalizeText(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function createSuggestionPool(roads: RoadRecord[], complaints: ComplaintRecord[]) {
  const entries = new Set<string>();

  roads.forEach((road) => {
    const roadName = getValue(road, ['roadName', 'name', 'title'], '');
    const district = getValue(road, ['district'], '');
    const state = getValue(road, ['state'], '');
    const location = getValue(road, ['location', 'place', 'area'], '');
    const id = getValue(road, ['id', 'roadId'], '');

    [roadName, district, state, location, id]
      .filter(Boolean)
      .forEach((value) => entries.add(value));

    if (roadName && district) entries.add(`${roadName} • ${district}`);
    if (roadName && state) entries.add(`${roadName} • ${state}`);
  });

  complaints.forEach((complaint) => {
    const issue = getValue(complaint, ['issue', 'issueType', 'type', 'category'], '');
    const road = getValue(complaint, ['roadName', 'road', 'location'], '');
    const complaintId = getValue(complaint, ['id', 'complaintId'], '');

    [issue, road, complaintId].filter(Boolean).forEach((value) => entries.add(value));
    if (issue && road) entries.add(`${issue} • ${road}`);
  });

  return Array.from(entries).slice(0, 40);
}

function formatComplaintLabel(complaint: ComplaintRecord) {
  const id = getValue(complaint, ['id', 'complaintId'], 'RW-00000');
  const road = getValue(complaint, ['roadName', 'road', 'location'], 'Unknown road');
  const status = getValue(complaint, ['status', 'currentStatus'], 'Filed');
  const issue = getValue(complaint, ['issue', 'issueType', 'category'], 'Road issue');
  return { id, road, status, issue };
}

export default function HomePage() {
  const store = useAppStore() as any;
  const roads = roadsData as RoadRecord[];
  const complaints = complaintsData as ComplaintRecord[];
  const [query, setQuery] = useState<string>(normalizeText(store?.searchQuery) || '');
  const [focusedSuggestion, setFocusedSuggestion] = useState<string>('');

  const suggestionPool = useMemo(() => createSuggestionPool(roads, complaints), [roads, complaints]);

  const filteredRoads = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return roads.slice(0, 3);

    return roads
      .filter((road) => {
        const searchable = [
          getValue(road, ['roadName', 'name', 'title'], ''),
          getValue(road, ['district'], ''),
          getValue(road, ['state'], ''),
          getValue(road, ['location', 'place', 'area'], ''),
          getValue(road, ['id', 'roadId'], ''),
        ]
          .join(' ')
          .toLowerCase();

        return searchable.includes(normalizedQuery);
      })
      .slice(0, 3);
  }, [query, roads]);

  const displayedComplaints = useMemo(() => complaints.slice(0, 12).map(formatComplaintLabel), [complaints]);

  const totalRoads = roads.length;
  const totalStates = new Set(roads.map((road) => getValue(road, ['state'], 'Unknown'))).size;
  const totalDistricts = new Set(roads.map((road) => getValue(road, ['district'], 'Unknown'))).size;
  const totalComplaints = complaints.length;

  const suggestionList = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return suggestionPool;
    return suggestionPool.filter((suggestion) => suggestion.toLowerCase().includes(normalizedQuery));
  }, [query, suggestionPool]);

  const handleSubmit = (value: string) => {
    const trimmed = value.trim();
    setQuery(trimmed);
    if (typeof store?.setSearchQuery === 'function') {
      store.setSearchQuery(trimmed);
    }
    setFocusedSuggestion(trimmed);
  };

  return (
    <main className="relative overflow-hidden bg-[#030712] text-white">
      <section className="relative min-h-screen">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.22),_transparent_55%)]" />
          <div className="absolute inset-x-0 bottom-0 h-[24rem] bg-[radial-gradient(circle_at_bottom,_rgba(99,102,241,0.2),_transparent_60%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.2),rgba(3,7,18,0.88))]" />
          {Array.from({ length: 18 }).map((_, index) => (
            <motion.span
              key={index}
              className="absolute rounded-full bg-cyan-300/70 blur-[1px]"
              initial={{ opacity: 0.2, scale: 0.8 }}
              animate={{
                opacity: [0.15, 0.55, 0.15],
                y: [0, -24, 0],
                x: [0, index % 2 === 0 ? 18 : -18, 0],
              }}
              transition={{
                duration: 5 + (index % 5),
                repeat: Infinity,
                ease: 'easeInOut',
                delay: index * 0.15,
              }}
              style={{}}
            />
          ))}
        </div>

        <motion.div
          variants={motionContainer}
          initial="hidden"
          animate="show"
          className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8"
        >
          <motion.div variants={motionItem} className="mb-4 inline-flex items-center gap-2 self-start rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.35em] text-cyan-100 backdrop-blur-xl">
            <Sparkles className="h-4 w-4" />
            Road transparency for India
          </motion.div>

          <motion.h1
            variants={motionItem}
            className="max-w-5xl text-5xl font-semibold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            <span className="bg-gradient-to-r from-white via-cyan-100 to-sky-200 bg-clip-text text-transparent">
              See Every Road. Track Every Rupee. Report Every Problem.
            </span>
          </motion.h1>

          <motion.p variants={motionItem} className="mt-6 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
            RoadWatch brings roads, budgets, contractors, and complaints into one transparent view so citizens, engineers,
            and decision makers can act faster on real infrastructure problems.
          </motion.p>

          <motion.div variants={motionItem} className="mt-10 max-w-4xl">
            <SearchBar
              query={query}
              setQuery={(value) => {
                setQuery(value);
                if (typeof store?.setSearchQuery === 'function') {
                  store.setSearchQuery(value);
                }
              }}
              suggestions={suggestionList}
              onSubmit={handleSubmit}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-400">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Live search suggestions</span>
              {focusedSuggestion ? (
                <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-cyan-100">
                  Searching: {focusedSuggestion}
                </span>
              ) : null}
            </div>
          </motion.div>

          <motion.div variants={motionItem} className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCounter label="Roads Monitored" target={totalRoads} suffix="+" />
            <StatsCounter label="States Covered" target={totalStates} suffix="+" />
            <StatsCounter label="Districts Indexed" target={totalDistricts} suffix="+" />
            <StatsCounter label="Complaints Logged" target={totalComplaints} suffix="+" />
          </motion.div>

          <motion.div variants={motionItem} className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="group rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_18px_70px_rgba(0,0,0,0.22)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-white/10"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-200 transition group-hover:bg-cyan-400/20">
                    <action.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-500 transition group-hover:translate-x-1 group-hover:text-cyan-200" />
                </div>
                <h2 className="mt-4 text-lg font-semibold text-white">{action.label}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">{action.description}</p>
              </Link>
            ))}
          </motion.div>

          <motion.div variants={motionItem} className="mt-16 grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-cyan-300" />
                <h2 className="text-xl font-semibold text-white">How it works</h2>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {howItWorks.map((step, index) => (
                  <div
                    key={step.title}
                    className="rounded-3xl border border-white/10 bg-slate-950/40 p-5 transition hover:border-cyan-400/20 hover:bg-slate-950/60"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-400/10 text-sm font-semibold text-cyan-200">
                      0{index + 1}
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-white">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-300">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-cyan-400/10 via-white/5 to-indigo-400/10 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <TriangleAlert className="h-5 w-5 text-amber-300" />
                <h2 className="text-xl font-semibold text-white">Search matched roads</h2>
              </div>
              <div className="mt-6 space-y-4">
                <AnimatePresence mode="popLayout">
                  {filteredRoads.map((road) => {
                    const roadName = getValue(road, ['roadName', 'name', 'title'], 'Untitled road');
                    const roadId = getValue(road, ['id', 'roadId'], 'RW-000');
                    const district = getValue(road, ['district'], 'Unknown district');
                    const state = getValue(road, ['state'], 'Unknown state');
                    return (
                      <motion.div
                        key={roadId}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        className="rounded-3xl border border-white/10 bg-slate-950/50 p-4"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-cyan-100">{roadName}</p>
                            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-slate-400">{roadId}</p>
                          </div>
                          <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-slate-300">
                            {state}
                          </span>
                        </div>
                        <p className="mt-3 text-sm text-slate-300">{district}</p>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {!filteredRoads.length ? (
                  <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                    No direct match yet. Try a district, state, or road ID.
                  </div>
                ) : null}
              </div>
            </div>
          </motion.div>

          <motion.div variants={motionItem} className="mt-16 rounded-[2rem] border border-white/10 bg-white/5 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Recent complaints</p>
                <h2 className="mt-2 text-lg font-semibold text-white">Live ticker from the field</h2>
              </div>
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-100">
                {complaints.length} entries
              </span>
            </div>
            <div className="overflow-hidden px-4 py-5">
              <motion.div
                className="flex w-max gap-4"
                animate={{ x: ['0%', '-50%'] }}
                transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              >
                {[...displayedComplaints, ...displayedComplaints].map((complaint, index) => (
                  <div
                    key={`${complaint.id}-${index}`}
                    className="min-w-[18rem] rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm shadow-lg"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-medium text-cyan-100">{complaint.id}</span>
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.25em] text-slate-400">
                        {complaint.status}
                      </span>
                    </div>
                    <p className="mt-2 text-slate-200">{complaint.issue}</p>
                    <p className="mt-1 text-slate-400">{complaint.road}</p>
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.div>

          <motion.footer
            variants={motionItem}
            className="mt-16 border-t border-white/10 pt-8 pb-10 text-sm text-slate-400"
          >
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-md">
                <p className="text-lg font-semibold text-white">RoadWatch</p>
                <p className="mt-3 leading-7">
                  A transparent civic road platform built to make infrastructure issues visible, actionable, and traceable.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Explore</p>
                  <ul className="mt-4 space-y-3">
                    <li><Link className="transition hover:text-cyan-200" href="/roads">Roads</Link></li>
                    <li><Link className="transition hover:text-cyan-200" href="/budget">Budget</Link></li>
                    <li><Link className="transition hover:text-cyan-200" href="/complaints">Complaints</Link></li>
                  </ul>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Support</p>
                  <ul className="mt-4 space-y-3">
                    <li><Link className="transition hover:text-cyan-200" href="/emergency">Emergency</Link></li>
                    <li><Link className="transition hover:text-cyan-200" href="/dashboard">Dashboard</Link></li>
                    <li><Link className="transition hover:text-cyan-200" href="/">Home</Link></li>
                  </ul>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Connect</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {socialLinks.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={social.label}
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-cyan-400/30 hover:bg-white/10 ${social.color}`}
                      >
                        <social.icon className="h-5 w-5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-8 border-t border-white/10 pt-6 text-xs uppercase tracking-[0.3em] text-slate-500">
              © {new Date().getFullYear()} RoadWatch. Transparency in motion.
            </p>
          </motion.footer>
        </motion.div>
      </section>
    </main>
  );
}