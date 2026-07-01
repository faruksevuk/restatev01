import * as React from "react";
import { cn } from "@emlak/ui/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink",
      "placeholder:text-faint transition-colors",
      "focus:border-accent/70 focus:bg-surface-2 focus:outline-none",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-24 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink",
      "placeholder:text-faint transition-colors",
      "focus:border-accent/70 focus:bg-surface-2 focus:outline-none",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
