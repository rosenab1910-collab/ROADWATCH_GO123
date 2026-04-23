"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", ...props }, ref) => (
    <textarea
      ref={ref}
      className={`glass-input min-h-28 w-full resize-y px-4 py-3 text-sm ${className}`}
      {...props}
    />
  ),
);

Textarea.displayName = "Textarea";

export default Textarea;
export { Textarea };