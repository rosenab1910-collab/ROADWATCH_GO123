"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type AccordionItemProps = {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
};

function AccordionItem({ title, children, defaultOpen = false, className = "" }: AccordionItemProps) {
  return (
    <details
      open={defaultOpen}
      className={`overflow-hidden rounded-2xl border border-white/10 bg-white/5 ${className}`}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-left text-sm font-medium text-white focus:outline-none">
        <span>{title}</span>
        <ChevronDown className="h-4 w-4 text-slate-400 transition-transform duration-200 [details[open]>&]:rotate-180" />
      </summary>
      <div className="px-4 pb-4 text-sm leading-6 text-slate-300">{children}</div>
    </details>
  );
}

function Accordion({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`space-y-3 ${className}`}>{children}</div>;
}

export default Accordion;
export { Accordion, AccordionItem };