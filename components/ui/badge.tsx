"use client";

import { type HTMLAttributes } from "react";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "border-white/10 bg-white/10 text-slate-100",
  success: "border-emerald-400/20 bg-emerald-500/15 text-emerald-50",
  warning: "border-amber-400/20 bg-amber-500/15 text-amber-50",
  danger: "border-rose-400/20 bg-rose-500/15 text-rose-50",
  info: "border-cyan-400/20 bg-cyan-500/15 text-cyan-50",
};

const Badge = ({ className = "", variant = "default", ...props }: BadgeProps) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${variantClasses[variant]} ${className}`}
    {...props}
  />
);

export default Badge;
export { Badge };