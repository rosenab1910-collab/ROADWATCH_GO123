"use client";

import { forwardRef, type SelectHTMLAttributes } from "react";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = "", ...props }, ref) => (
    <select
      ref={ref}
      className={`glass-input h-11 w-full px-4 py-2 text-sm ${className}`}
      {...props}
    />
  ),
);

Select.displayName = "Select";

export default Select;
export { Select };