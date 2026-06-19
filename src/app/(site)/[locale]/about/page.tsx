import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getAgentProfile } from "@/lib/listings";
import type { Metadata } from "next";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as "tr" | "en" | "ar" | "ru", namespace: "nav" });
  return { title: t("about"), alternates: alternates(locale, "/about") };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const agent = await getAgentProfile();
  const bio = agent?.bio?.[locale] ?? agent?.bio?.tr ?? "";

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-sm uppercase tracking-[0.3em] text-accent">
        {t("about.kicker")}
      </p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{t("about.title")}</h1>

      <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-start">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={agent?.photo_url ?? "/demo/agent.svg"}
          alt={agent?.name ?? ""}
          className="h-40 w-40 shrink-0 rounded-2xl border border-border"
        />
        <div>
          <p className="text-2xl">{agent?.name}</p>
          <p className="text-muted">{agent?.title}</p>
          <p className="mt-5 leading-relaxed text-muted">{bio}</p>
          <Link
            href="/contact"
            className="mt-7 inline-block rounded-full bg-accent px-5 py-2.5 font-medium text-background transition hover:opacity-90"
          >
            {t("about.contactCta")}
          </Link>
        </div>
      </div>
    </div>
  );
}
