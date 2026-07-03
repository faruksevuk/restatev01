import Link from "next/link";
import { Video } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { CommandMenu } from "./command-menu";

/** Sticky panel topbar: sidebar trigger, quick search, primary capture CTA. */
export function PanelTopbar() {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-base/85 px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 !h-5" />
      <CommandMenu />
      <div className="ml-auto flex items-center gap-2">
        <Link href="/capture">
          <Button size="sm">
            <Video className="h-4 w-4" />
            <span className="hidden sm:inline">3B Tur çek</span>
          </Button>
        </Link>
      </div>
    </header>
  );
}
