"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { Menu, X, Shield, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import useAppStore from "../store/useAppStore";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/roads", label: "Roads" },
  { href: "/budget", label: "Budget" },
  { href: "/complaints", label: "Complaints" },
  { href: "/emergency", label: "Emergency" },
  { href: "/dashboard", label: "Dashboard" },
];

export default function Navbar() {
  const store = useAppStore() as Record<string, unknown>;
  const theme = (store.theme as string) ?? "dark";
  const language = (store.language as string) ?? "EN";
  const toggleTheme = (store.toggleTheme as (() => void) | undefined) ?? (() => {});
  const setLanguage =
    (store.setLanguage as ((value: "EN" | "HI") => void) | undefined) ?? (() => {});
  const isSidebarOpen =
    (store.isSidebarOpen as boolean | undefined) ??
    (store.sidebarOpen as boolean | undefined) ??
    (store.mobileSidebarOpen as boolean | undefined) ??
    false;
  const toggleSidebar =
    (store.toggleSidebar as (() => void) | undefined) ??
    (store.toggleMobileSidebar as (() => void) | undefined) ??
    (() => {});

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme !== "light");
  }, [theme]);

  const languageOptions = useMemo(
    () => [
      { value: "EN" as const, label: "EN" },
      { value: "HI" as const, label: "HI" },
    ],
    [],
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 font-semibold text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-200">
            <Shield className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-wide">RoadWatch</span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/8 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <label className="relative">
            <span className="sr-only">Select language</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value as "EN" | "HI")}
              className="glass-input h-10 appearance-none pr-9 pl-3 text-sm"
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value} className="bg-slate-950">
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </label>
          <ThemeToggle onToggle={toggleTheme} theme={theme} />
        </div>

        <button
          type="button"
          onClick={toggleSidebar}
          aria-expanded={isSidebarOpen}
          aria-label="Toggle navigation menu"
          className="glass-button inline-flex h-10 w-10 items-center justify-center xl:hidden"
        >
          {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {isSidebarOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="border-t border-white/10 bg-slate-950/95 px-4 py-4 backdrop-blur-xl xl:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-3">
              <div className="flex items-center gap-3 sm:hidden">
                <label className="relative flex-1">
                  <span className="sr-only">Select language</span>
                  <select
                    value={language}
                    onChange={(event) => setLanguage(event.target.value as "EN" | "HI")}
                    className="glass-input h-10 w-full appearance-none pr-9 pl-3 text-sm"
                  >
                    {languageOptions.map((option) => (
                      <option key={option.value} value={option.value} className="bg-slate-950">
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </label>
                <ThemeToggle onToggle={toggleTheme} theme={theme} />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => toggleSidebar()}
                    className="glass-button rounded-xl px-3 py-3 text-center text-sm font-medium text-slate-100 transition hover:bg-white/15"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}