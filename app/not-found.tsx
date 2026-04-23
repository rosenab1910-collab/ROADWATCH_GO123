"use client";

import { motion } from "framer-motion";
import { ArrowLeft, MapPinned } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card roadwatch-shadow mx-auto w-full max-w-2xl p-6 text-center sm:p-10"
      >
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/10 text-cyan-200">
          <MapPinned className="h-10 w-10" />
        </div>
        <p className="text-sm uppercase tracking-[0.35em] text-slate-400">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
          This road isn't on the map
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
          The page you are looking for could not be found. Return to the RoadWatch home
          page to explore live roads, budgets, complaints, and emergency support.
        </p>
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="mt-8"
        >
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 px-5 py-3 font-medium text-slate-100 transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
          >
            <ArrowLeft className="h-4 w-4" />
            Return home
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}