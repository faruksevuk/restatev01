import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";

export async function Header() {
  const t = await getTranslations("nav");
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <Link
          href="/"
          className="font-display text-2xl leading-none tracking-tight"
        >
          Mehmet&nbsp;Vefa
        </Link>
        <nav className="hidden items-center gap-10 text-[0.78rem] uppercase tracking-[0.16em] text-muted sm:flex">
          <Link href="/listings" className="transition-colors hover:text-foreground">
            {t("listings")}
          </Link>
          <Link href="/about" className="transition-colors hover:text-foreground">
            {t("about")}
          </Link>
          <Link href="/contact" className="transition-colors hover:text-foreground">
            {t("contact")}
          </Link>
          <Link
            href="/book"
            className="rounded-full border border-accent px-4 py-1.5 text-accent transition-colors hover:bg-accent hover:text-background"
          >
            {t("book")}
          </Link>
        </nav>
        <LocaleSwitcher />
      </div>
    </header>
  );
}
