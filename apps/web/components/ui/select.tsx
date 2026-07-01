import * as React from "react";
import { cn } from "@emlak/ui/cn";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-12 w-full appearance-none rounded-[14px] border border-line bg-surface-2/60 px-4 text-sm text-ink",
      "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%234d8814%22 stroke-width=%222%22><path d=%22M4 6l4 4 4-4%22/></svg>')] bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat pr-10",
      "transition-[border-color,background-color,box-shadow] duration-200 focus:border-accent focus:bg-surface focus:outline-none focus:ring-4 focus:ring-lime-200/60",
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
