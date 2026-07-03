import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  MessageCircle,
  Phone,
  Instagram,
  Globe,
  MapPin,
  BadgeCheck,
  Briefcase,
} from "lucide-react";
import { createPublicClient } from "@emlak/db/public";
import { Badge } from "@/components/ui/badge";
import { Wordmark } from "@/components/brand";
import { PropertyCard, type CardProperty } from "@/components/public/property-card";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { RevealItem } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import { brandTheme } from "@/lib/color";
import { waHref, telHref, instagramHref, externalHref } from "@/lib/links";

export const revalidate = 60;

const getAgent = cache(async (slug: string) => {
  const supabase = createPublicClient();
  const { data: agent } = await supabase
    .from("agents")
    .select(
      "id, full_name, agency_name, logo_url, banner_url, brand_color, bio, slug, tagline, phone, whatsapp, instagram, website_url, regions, experience_years, cert_myk, cert_yetki",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!agent) return null;

  const { data: properties } = await supabase
    .from("properties")
    .select(
      "slug, title, price, currency, district, city, type, rooms, area_m2, has_tour, cover_url",
    )
    .eq("agent_id", agent.id)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  // 3B-turlu listings first (they're the wow), recency preserved within.
  const list = ((properties ?? []) as CardProperty[])
    .slice()
    .sort((a, b) => Number(b.has_tour) - Number(a.has_tour));

  return { agent, properties: list };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getAgent(slug);
  if (!result) return { title: "Danışman bulunamadı" };
  const { agent } = result;
  const name = agent.full_name || "Danışman";
  const title = `${name}${agent.agency_name ? ` · ${agent.agency_name}` : ""}`;
  const description = agent.tagline || agent.bio || `${name} — gayrimenkul danışmanı`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: `/api/og/agent/${slug}` }],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AgentProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getAgent(slug);
  if (!result) notFound();
  const { agent, properties } = result;
  const initial = (agent.full_name || "D").charAt(0).toUpperCase();
  const theme = brandTheme(agent.brand_color);
  const waNumber = agent.whatsapp || agent.phone;

  const chips: { icon: typeof Briefcase; label: string }[] = [];
  if (agent.experience_years)
    chips.push({ icon: Briefcase, label: `${agent.experience_years}+ yıl deneyim` });
  if (agent.regions)
    chips.push({ icon: MapPin, label: agent.regions });
  if (agent.cert_myk) chips.push({ icon: BadgeCheck, label: "MYK Belgeli" });
  if (agent.cert_yetki) chips.push({ icon: BadgeCheck, label: "Yetki Belgeli" });

  return (
    <div className="min-h-dvh" style={theme}>
      <header className="border-b border-line px-6 py-4">
        <div className="mx-auto max-w-6xl">
          <Wordmark />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-[28px] border border-line shadow-card">
          {agent.banner_url ? (
            <>
              <Image
                src={agent.banner_url}
                alt=""
                fill
                sizes="(max-width: 1152px) 100vw, 1152px"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />
            </>
          ) : (
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(135deg, color-mix(in srgb, var(--color-accent) 26%, var(--color-base)) 0%, var(--color-surface) 72%)",
              }}
            />
          )}

          <div
            className={
              "relative z-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-end sm:p-8 " +
              (agent.banner_url ? "pt-24 sm:pt-32" : "")
            }
          >
            {agent.logo_url ? (
              <Image
                src={agent.logo_url}
                alt={agent.full_name || "Danışman"}
                width={96}
                height={96}
                className="h-20 w-20 shrink-0 rounded-2xl border-2 border-white/80 object-cover shadow-lift sm:h-24 sm:w-24"
              />
            ) : (
              <span
                className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl font-display text-3xl font-semibold shadow-lift sm:h-24 sm:w-24"
                style={{ backgroundColor: "var(--color-accent)", color: "var(--color-on-accent)" }}
              >
                {initial}
              </span>
            )}

            <div className="flex-1">
              <h1
                className={
                  "font-display text-3xl font-bold tracking-tight sm:text-4xl " +
                  (agent.banner_url ? "text-white" : "text-ink")
                }
              >
                {agent.full_name || "Danışman"}
              </h1>
              {agent.agency_name ? (
                <p className={agent.banner_url ? "text-white/90" : "text-muted"}>
                  {agent.agency_name}
                </p>
              ) : null}
              {agent.tagline ? (
                <p
                  className={
                    "mt-1 text-[15px] " +
                    (agent.banner_url ? "text-white/85" : "text-muted")
                  }
                >
                  {agent.tagline}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* Trust chips */}
        {chips.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <Badge
                key={c.label}
                variant="outline"
                className="gap-1.5 border-line bg-surface px-3 py-1.5 text-sm font-normal text-ink shadow-soft [&>svg]:size-4"
              >
                <c.icon className="h-4 w-4 text-accent" />
                {c.label}
              </Badge>
            ))}
          </div>
        ) : null}

        {/* Contact CTAs */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {waNumber ? (
            <a
              href={waHref(waNumber, `Merhaba ${agent.full_name || ""}, ilanlarınız hakkında bilgi almak istiyorum.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-lime transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          ) : null}
          {agent.phone ? (
            <a
              href={telHref(agent.phone)}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-sm font-medium text-ink hover:border-accent/60"
            >
              <Phone className="h-4 w-4 text-accent" /> Ara
            </a>
          ) : null}
          {agent.instagram ? (
            <a
              href={instagramHref(agent.instagram)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink hover:border-accent/60"
            >
              <Instagram className="h-4 w-4 text-accent" />
            </a>
          ) : null}
          {agent.website_url ? (
            <a
              href={externalHref(agent.website_url)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Web sitesi"
              className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink hover:border-accent/60"
            >
              <Globe className="h-4 w-4 text-accent" />
            </a>
          ) : null}
          <div className="ml-auto text-right">
            <p className="font-display text-3xl font-bold tabular-nums text-ink">
              <CountUp to={properties.length} />
            </p>
            <p className="text-xs uppercase tracking-wider text-faint">İlan</p>
          </div>
        </div>

        {agent.bio ? (
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted">
            {agent.bio}
          </p>
        ) : null}

        {/* Listings */}
        <section className="mt-10">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">
            İlanlar
          </h2>
          {properties.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-16 text-center">
              <Building2 className="h-6 w-6 text-faint" />
              <p className="mt-3 text-sm text-muted">
                Bu danışmanın yayında ilanı bulunmuyor.
              </p>
            </div>
          ) : (
            <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" gap={0.06}>
              {properties.map((p) => (
                <RevealItem key={p.slug}>
                  <PropertyCard p={p} />
                </RevealItem>
              ))}
            </StaggerGroup>
          )}
        </section>
      </main>

      <footer className="mt-8 border-t border-line px-6 py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between text-xs text-faint">
          <Link href="/" className="hover:text-ink">
            emlak-platform
          </Link>
          <span>3B turlu ilanlar</span>
        </div>
      </footer>
    </div>
  );
}
