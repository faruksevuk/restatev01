import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const t = await getTranslations("home");

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-10 px-6 py-16">
      <header className="flex items-center justify-between">
        <span className="text-sm font-medium uppercase tracking-widest opacity-60">
          {locale}
        </span>
        <LocaleSwitcher />
      </header>

      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-semibold sm:text-5xl">{t("title")}</h1>
        <p className="text-lg opacity-80">{t("subtitle")}</p>
      </div>

      <section className="flex flex-col gap-2 rounded-xl border border-foreground/15 p-5">
        <p className="text-xs font-semibold uppercase tracking-wider opacity-50">
          RTL / glyph check
        </p>
        <p className="text-lg">{t("glyphTest")}</p>
        <p className="opacity-70">{t("rtlNote")}</p>
      </section>
    </main>
  );
}
