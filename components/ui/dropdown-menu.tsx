"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type DropdownContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const DropdownContext = createContext<DropdownContextValue | null>(null);

function DropdownMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ open, setOpen }), [open]);
  return <DropdownContext.Provider value={value}>{children}</DropdownContext.Provider>;
}

function DropdownMenuTrigger({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const context = useContext(DropdownContext);
  if (!context) return null;
  return (
    <button
      type="button"
      onClick={() => context.setOpen(!context.open)}
      className={`inline-flex items-center gap-2 ${className}`}
    >
      {children}
      <ChevronDown className="h-4 w-4" />
    </button>
  );
}

function DropdownMenuContent({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const context = useContext(DropdownContext);
  if (!context?.open) return null;
  return (
    <div
      className={`absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-slate-950 p-2 shadow-2xl shadow-slate-950/60 ${className}`}
    >
      {children}
    </div>
  );
}

function DropdownMenuItem({
  children,
  className = "",
  onSelect,
}: {
  children: ReactNode;
  className?: string;
  onSelect?: () => void;
}) {
  const context = useContext(DropdownContext);
  return (
    <button
      type="button"
      onClick={() => {
        onSelect?.();
        context?.setOpen(false);
      }}
      className={`flex w-full items-center rounded-xl px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-white/10 ${className}`}
    >
      {children}
    </button>
  );
}

function DropdownMenuLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`px-3 py-2 text-xs uppercase tracking-[0.22em] text-slate-500 ${className}`}>{children}</div>;
}

function DropdownMenuSeparator({ className = "" }: { className?: string }) {
  return <div className={`my-2 h-px bg-white/10 ${className}`} />;
}

export default DropdownMenu;
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
};