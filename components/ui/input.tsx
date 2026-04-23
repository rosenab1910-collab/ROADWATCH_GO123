"use client";

import { forwardRef, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={`glass-input h-11 w-full px-4 py-2 text-sm ${className}`}
      {...props}
    />
  ),
);

Input.displayName = "Input";

export default Input;
export { Input };