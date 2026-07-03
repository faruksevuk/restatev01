import * as React from "react"

import { cn } from "@emlak/ui/cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-surface-3 animate-pulse rounded-md", className)}
      {...props}
    />
  )
}

export { Skeleton }
