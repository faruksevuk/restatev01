import * as React from "react";
import { cn } from "@emlak/ui/cn";

const fieldBase =
  "w-full rounded-[14px] border border-line bg-surface-2/60 text-ink placeholder:text-faint transition-[border-color,background-color,box-shadow] duration-200 focus:border-accent focus:bg-surface focus:outline-none focus:ring-4 focus:ring-lime-200/60";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn("h-12 px-4 text-sm", fieldBase, className)} {...props} />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn("min-h-28 px-4 py-3 text-sm", fieldBase, className)}
    {...props}
  />
));
Textarea.displayName = "Textarea";
