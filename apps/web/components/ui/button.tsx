import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@emlak/ui/cn";

/**
 * Button — cva rebuild keeping the existing public API
 * (variant: primary|outline|ghost|dark, size: sm|md|lg|xl) and adding what the
 * vendored shadcn components expect: `default` (alias of primary),
 * `destructive`, an `icon` size, and `asChild` via Radix Slot.
 * Wise-style: pill radius, forest ink on bright green, glow that lifts.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight whitespace-nowrap select-none transition-[transform,background-color,box-shadow,border-color,color] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] disabled:pointer-events-none disabled:opacity-50 active:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-on-accent shadow-[0_8px_24px_-6px_rgba(159,232,112,0.5)] hover:bg-accent-dim hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-6px_rgba(159,232,112,0.6)] active:bg-accent-strong",
        default:
          "bg-accent text-on-accent shadow-[0_8px_24px_-6px_rgba(159,232,112,0.5)] hover:bg-accent-dim hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-6px_rgba(159,232,112,0.6)] active:bg-accent-strong",
        outline:
          "border border-line bg-surface text-ink hover:border-accent hover:bg-lime-50 hover:-translate-y-0.5",
        ghost: "text-muted hover:text-ink hover:bg-surface-2",
        dark: "bg-ink text-dark-ink hover:bg-dark-2 hover:-translate-y-0.5 shadow-soft",
        destructive:
          "bg-danger text-white hover:bg-danger/90 hover:-translate-y-0.5 shadow-soft",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-sm",
        lg: "h-12 px-7 text-[0.95rem]",
        xl: "h-14 px-8 text-base",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        data-slot="button"
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
