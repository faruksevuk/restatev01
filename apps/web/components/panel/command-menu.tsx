"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Video } from "lucide-react";
import { NAV_ITEMS } from "./nav-items";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

/** ⌘K / Ctrl+K quick navigation for the panel. */
export function CommandMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-sm text-muted transition-colors hover:border-accent/60 hover:text-ink"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Ara…</span>
        <kbd className="hidden rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold text-faint sm:inline">
          ⌘K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Sayfa veya eylem ara…" />
        <CommandList>
          <CommandEmpty>Sonuç bulunamadı.</CommandEmpty>
          <CommandGroup heading="Eylemler">
            <CommandItem onSelect={() => go("/capture")}>
              <Video className="mr-2 h-4 w-4 text-lime-700" /> 3B tur çek
            </CommandItem>
            <CommandItem onSelect={() => go("/properties/new")}>
              <Plus className="mr-2 h-4 w-4 text-lime-700" /> Yeni ilan
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Sayfalar">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <CommandItem key={href} onSelect={() => go(href)}>
                <Icon className="mr-2 h-4 w-4 text-faint" /> {label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
