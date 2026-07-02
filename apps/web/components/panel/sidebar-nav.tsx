"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@emlak/ui/cn";
import { NAV_ITEMS } from "./nav-items";

export function SidebarNav({ orientation = "vertical" }: { orientation?: "vertical" | "horizontal" }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const items = NAV_ITEMS.map(({ href, label, icon: Icon }) => {
    const active = isActive(href);
    return (
      <Link
        key={href}
        href={href}
        className={cn(
          "group inline-flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors",
          orientation === "horizontal" && "shrink-0",
          active
            ? "bg-surface-2 text-ink"
            : "text-muted hover:bg-surface-2/60 hover:text-ink",
        )}
        aria-current={active ? "page" : undefined}
      >
        <Icon
          className={cn(
            "h-4 w-4 shrink-0",
            active ? "text-accent" : "text-faint group-hover:text-muted",
          )}
        />
        {label}
      </Link>
    );
  });

  if (orientation === "vertical") {
    return <nav className="flex flex-col gap-1">{items}</nav>;
  }

  // Horizontal (mobile): scrollable with a right-edge fade so it's clear more
  // items are off-screen.
  return (
    <div className="relative">
      <nav className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items}
      </nav>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-base to-transparent"
      />
    </div>
  );
}
