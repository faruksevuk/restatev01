import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";

export async function Header() {
  const t = await getTranslations("nav");
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="font-display text-xl tracking-wide text-accent"
        >
          Mehmet Vefa
        </Link>
        <nav className="hidden items-center gap-8 text-sm sm:flex">
          <Link href="/listings" className="transition hover:text-accent">
            {t("listings")}
          </Link>
          <Link href="/about" className="transition hover:text-accent">
            {t("about")}
          </Link>
          <Link href="/contact" className="transition hover:text-accent">
            {t("contact")}
          </Link>
        </nav>
        <LocaleSwitcher />
      </div>
    </header>
  );
}
