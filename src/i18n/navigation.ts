import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware navigation primitives (keep the active locale across links/redirects).
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
