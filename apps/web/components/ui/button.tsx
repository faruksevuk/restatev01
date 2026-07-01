import * as React from "react";
import { cn } from "@emlak/ui/cn";

type Variant = "primary" | "outline" | "ghost" | "dark";
type Size = "sm" | "md" | "lg" | "xl";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight whitespace-nowrap select-none transition-[transform,background-color,box-shadow,border-color,color] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] disabled:pointer-events-none disabled:opacity-50 active:translate-y-0";

const variants: Record<Variant, string> = {
  // Loud WISE-style CTA: dark ink on electric lime, glowing, lifts on hover.
  primary:
    "bg-accent text-on-accent shadow-[0_8px_24px_-6px_rgba(132,214,38,0.45)] hover:bg-accent-dim hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-6px_rgba(132,214,38,0.55)] active:bg-accent-strong",
  outline:
    "border border-line bg-surface text-ink hover:border-accent hover:bg-lime-50 hover:-translate-y-0.5",
  ghost: "text-muted hover:text-ink hover:bg-surface-2",
  dark: "bg-ink text-base hover:bg-[#20261a] hover:-translate-y-0.5 shadow-soft",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-[0.95rem]",
  xl: "h-14 px-8 text-base",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
