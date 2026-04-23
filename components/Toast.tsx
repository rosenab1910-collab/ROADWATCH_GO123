"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from "lucide-react";
import useAppStore from "../store/useAppStore";

type ToastLike = {
  id: string;
  title?: string;
  message?: string;
  type?: "success" | "error" | "warning" | "info";
  duration?: number;
};

const iconByType = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const toneByType = {
  success: "border-emerald-400/20 bg-emerald-500/10 text-emerald-50",
  error: "border-rose-400/20 bg-rose-500/10 text-rose-50",
  warning: "border-amber-400/20 bg-amber-500/10 text-amber-50",
  info: "border-sky-400/20 bg-sky-500/10 text-sky-50",
};

export default function Toast() {
  const store = useAppStore() as Record<string, unknown>;
  const notifications = ((store.notifications as ToastLike[]) ?? []) as ToastLike[];
  const dismissNotification =
    (store.dismissNotification as ((id: string) => void) | undefined) ?? (() => {});

  if (!notifications.length) return null;

  return (
    <div className="pointer-events-none fixed right-4 top-24 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-24">
      <AnimatePresence initial={false}>
        {notifications.map((notification) => {
          const type = notification.type ?? "info";
          const Icon = iconByType[type];
          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              className={`pointer-events-auto rounded-2xl border p-4 shadow-2xl shadow-slate-950/40 backdrop-blur-xl ${toneByType[type]}`}
              data-duration={notification.duration ?? ""}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  {notification.title ? (
                    <p className="font-semibold leading-5 text-white">{notification.title}</p>
                  ) : null}
                  <p className="mt-1 text-sm leading-6 text-white/90">
                    {notification.message ?? ""}
                  </p>
                  {notification.duration ? (
                    <p className="mt-2 text-xs uppercase tracking-[0.24em] text-white/60">
                      Auto-dismiss in {Math.round(notification.duration / 1000)}s
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismissNotification(notification.id)}
                  className="rounded-lg p-1 text-white/70 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}