import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getAgentProfile } from "@/lib/listings";
import { LeadForm } from "@/components/forms/LeadForm";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as "tr" | "en" | "ar" | "ru", namespace: "contact" });
  return { title: t("title"), alternates: alternates(locale, "/contact") };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const agent = await getAgentProfile();

  const row =
    "flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4 transition hover:border-accent";

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-4xl sm:text-5xl">{t("contact.title")}</h1>
      <p className="mt-3 text-muted">{t("contact.subtitle")}</p>

      <Link
        href="/book"
        className="mt-5 inline-flex items-center gap-2 rounded-full border border-accent px-5 py-2.5 text-sm text-accent transition hover:bg-accent hover:text-background"
      >
        {t("contact.bookCta")} <span aria-hidden>→</span>
      </Link>

      <div className="mt-8 flex flex-col gap-3">
        {agent?.whatsapp && (
          <a
            href={`https://wa.me/${agent.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className={row}
          >
            <span>{t("contact.whatsapp")}</span>
            <span className="text-accent">→</span>
          </a>
        )}
        {agent?.phone && (
          <a href={`tel:${agent.phone.replace(/\s/g, "")}`} className={row}>
            <span>{t("contact.call")}</span>
            <span className="text-muted">{agent.phone}</span>
          </a>
        )}
        {agent?.email && (
          <a href={`mailto:${agent.email}`} className={row}>
            <span>{t("contact.email")}</span>
            <span className="text-muted">{agent.email}</span>
          </a>
        )}
      </div>
      <div className="mt-10 border-t border-border pt-8">
        <LeadForm intent="consultation" selectableIntent />
      </div>
    </div>
  );
}
