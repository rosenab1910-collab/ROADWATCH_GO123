"use client";

import { forwardRef } from "react";

type ButtonVariant = "default" | "secondary" | "ghost" | "destructive" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  default: "bg-cyan-400/15 text-cyan-50 hover:bg-cyan-400/20 border-cyan-400/20",
  secondary: "bg-white/10 text-white hover:bg-white/15 border-white/10",
  ghost: "bg-transparent text-slate-200 hover:bg-white/10 border-transparent",
  destructive: "bg-rose-500/15 text-rose-50 hover:bg-rose-500/20 border-rose-400/20",
  outline: "bg-transparent text-slate-100 hover:bg-white/8 border-white/15",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
  icon: "h-10 w-10",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border font-medium transition focus:outline-none focus:ring-2 focus:ring-cyan-400/30 disabled:pointer-events-none disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  ),
);

Button.displayName = "Button";

export default Button;
export { Button };