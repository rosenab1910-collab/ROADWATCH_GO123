"use client";

import { MoonStar, SunMedium } from "lucide-react";
import useAppStore from "../store/useAppStore";

type ThemeToggleProps = {
  theme?: string;
  onToggle?: () => void;
  className?: string;
};

export default function ThemeToggle({ theme, onToggle, className }: ThemeToggleProps) {
  const store = useAppStore() as Record<string, unknown>;
  const currentTheme = (theme ?? (store.theme as string) ?? "dark") as string;
  const toggleTheme =
    onToggle ?? ((store.toggleTheme as (() => void) | undefined) ?? (() => {}));

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={`glass-button inline-flex h-10 items-center gap-2 px-3 text-sm font-medium ${
        className ?? ""
      }`}
    >
      {currentTheme === "dark" ? (
        <>
          <MoonStar className="h-4 w-4 text-cyan-200" />
          Dark
        </>
      ) : (
        <>
          <SunMedium className="h-4 w-4 text-amber-300" />
          Light
        </>
      )}
    </button>
  );
}