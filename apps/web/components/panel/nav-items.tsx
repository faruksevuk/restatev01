import {
  LayoutDashboard,
  Building2,
  Video,
  Inbox,
  CalendarDays,
  BarChart3,
  Calculator,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

/** Panel navigation (PRD §09 routes). Turkish labels. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
  { href: "/properties", label: "İlanlar", icon: Building2 },
  { href: "/capture", label: "3B Çekim", icon: Video },
  { href: "/leads", label: "Talepler", icon: Inbox },
  { href: "/appointments", label: "Randevular", icon: CalendarDays },
  { href: "/analytics", label: "Analitik", icon: BarChart3 },
  { href: "/feasibility", label: "Fizibilite", icon: Calculator },
  { href: "/settings", label: "Ayarlar", icon: Settings },
];
