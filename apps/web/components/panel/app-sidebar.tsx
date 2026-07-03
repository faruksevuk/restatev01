"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ChevronsUpDown, ExternalLink, LogOut, Settings } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { NAV_ITEMS } from "./nav-items";
import { Wordmark } from "@/components/brand";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Panel sidebar — collapsible icon rail, animated active pill, user menu. */
export function AppSidebar({
  name,
  email,
  slug,
  logoUrl,
}: {
  name: string;
  email: string;
  slug: string | null;
  logoUrl: string | null;
}) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const { isMobile, setOpenMobile } = useSidebar();
  const signOutForm = useRef<HTMLFormElement>(null);
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");
  const initial = (name || "D").charAt(0).toUpperCase();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 pt-3 group-data-[collapsible=icon]:px-1">
        <Wordmark className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <SidebarMenuItem key={href} className="relative">
                    {active && !reduced ? (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-lg bg-surface-2"
                        transition={{ type: "spring", stiffness: 500, damping: 40 }}
                      />
                    ) : active ? (
                      <span className="absolute inset-0 rounded-lg bg-surface-2" />
                    ) : null}
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={label}
                      className="relative z-10 data-[active=true]:bg-transparent"
                    >
                      <Link
                        href={href}
                        onClick={() => isMobile && setOpenMobile(false)}
                      >
                        <Icon className={active ? "text-lime-700" : ""} />
                        <span>{label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {/* Hidden sign-out form; submitted from the dropdown item. */}
        <form ref={signOutForm} action={signOut} className="hidden" />
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-surface-2"
                >
                  <Avatar className="h-8 w-8 rounded-lg">
                    {logoUrl ? <AvatarImage src={logoUrl} alt={name} /> : null}
                    <AvatarFallback className="rounded-lg bg-lime-100 font-semibold text-lime-700">
                      {initial}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{name}</span>
                    <span className="truncate text-xs text-muted">
                      {slug ? `/a/${slug}` : email}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4 text-faint" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side={isMobile ? "bottom" : "right"}
                align="end"
                className="w-56 rounded-xl"
              >
                <DropdownMenuLabel className="truncate">{email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {slug ? (
                  <DropdownMenuItem asChild>
                    <Link href={`/a/${slug}`} target="_blank">
                      <ExternalLink className="mr-2 h-4 w-4" /> Vitrin sayfam
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings className="mr-2 h-4 w-4" /> Ayarlar
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => signOutForm.current?.requestSubmit()}
                  className="text-danger focus:text-danger"
                >
                  <LogOut className="mr-2 h-4 w-4" /> Çıkış yap
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
