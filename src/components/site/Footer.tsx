import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function Footer() {
  const t = await getTranslations();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-lg text-accent">Mehmet Vefa</p>
          <p className="mt-1 text-sm text-muted">{t("footer.tagline")}</p>
        </div>
        <nav className="flex gap-6 text-sm text-muted">
          <Link href="/listings" className="hover:text-accent">
            {t("nav.listings")}
          </Link>
          <Link href="/about" className="hover:text-accent">
            {t("nav.about")}
          </Link>
          <Link href="/contact" className="hover:text-accent">
            {t("nav.contact")}
          </Link>
          <Link href="/privacy" className="hover:text-accent">
            {t("privacy.title")}
          </Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-6 py-4 text-xs text-muted">
          © {year} Mehmet Vefa · {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}
