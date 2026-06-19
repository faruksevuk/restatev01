import { getTranslations } from "next-intl/server";
import NextLink from "next/link";
import { Link } from "@/i18n/navigation";

export async function Footer() {
  const t = await getTranslations();
  const year = new Date().getFullYear();
  const links = [
    { href: "/listings", label: t("nav.listings") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
    { href: "/privacy", label: t("privacy.title") },
  ];

  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-sm">
            <p className="font-display text-3xl">Mehmet Vefa</p>
            <p className="mt-3 text-muted">{t("footer.tagline")}</p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-3 text-[0.78rem] uppercase tracking-[0.14em] text-muted">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="transition-colors hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} Mehmet Vefa · {t("footer.rights")}</span>
          <div className="flex items-center gap-5">
            <a
              href="https://faruksevuk.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              {t("footer.builtBy")}
            </a>
            <NextLink href="/admin/login" className="transition-colors hover:text-accent">
              {t("footer.agentLogin")}
            </NextLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
