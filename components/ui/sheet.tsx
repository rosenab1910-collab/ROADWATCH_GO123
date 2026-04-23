"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

type SheetContextValue = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const SheetContext = createContext<SheetContextValue | null>(null);

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

function Sheet({ open, onOpenChange, children }: SheetProps) {
  return <SheetContext.Provider value={{ open, onOpenChange }}>{children}</SheetContext.Provider>;
}

function SheetTrigger({ children, className = "" }: { children: ReactNode; className?: string }) {
  const context = useContext(SheetContext);
  if (!context) return null;
  return (
    <button type="button" onClick={() => context.onOpenChange(true)} className={className}>
      {children}
    </button>
  );
}

function SheetContent({ children, className = "" }: { children: ReactNode; className?: string }) {
  const context = useContext(SheetContext);

  useEffect(() => {
    if (!context?.open || typeof document === "undefined") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [context?.open]);

  if (!context?.open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[80]">
      <button
        type="button"
        aria-label="Close sheet"
        onClick={() => context.onOpenChange(false)}
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
      />
      <div
        className={`absolute right-0 top-0 h-full w-full max-w-sm border-l border-white/10 bg-slate-950 shadow-2xl shadow-slate-950/70 ${className}`}
      >
        <button
          type="button"
          onClick={() => context.onOpenChange(false)}
          className="absolute right-4 top-4 rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
          aria-label="Close sheet"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}

function SheetHeader({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`border-b border-white/10 p-5 pr-14 ${className}`} {...props} />;
}

function SheetTitle({ className = "", ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={`text-xl font-semibold text-white ${className}`} {...props} />;
}

function SheetDescription({ className = "", ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`mt-2 text-sm leading-6 text-slate-400 ${className}`} {...props} />;
}

function SheetFooter({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row ${className}`} {...props} />;
}

export default Sheet;
export { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter };