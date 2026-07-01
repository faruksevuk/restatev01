import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { Building2 } from "lucide-react";
import { createPublicClient } from "@emlak/db/public";
import { Wordmark } from "@/components/brand";
import { PropertyCard, type CardProperty } from "@/components/public/property-card";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { RevealItem } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";

export const revalidate = 60;

const getAgent = cache(async (slug: string) => {
  const supabase = createPublicClient();
  const { data: agent } = await supabase
    .from("agents")
    .select("id, full_name, agency_name, logo_url, brand_color, bio, slug")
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

  return { agent, properties: (properties ?? []) as CardProperty[] };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getAgent(slug);
  if (!result) return { title: "Danışman bulunamadı" };
  const name = result.agent.full_name || "Danışman";
  return {
    title: `${name}${result.agent.agency_name ? ` · ${result.agent.agency_name}` : ""}`,
    description: result.agent.bio ?? `${name} ilanları`,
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
  const accent = agent.brand_color || "var(--color-accent)";

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line px-6 py-4">
        <div className="mx-auto max-w-6xl">
          <Wordmark />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <section className="flex flex-col items-start gap-5 rounded-2xl border border-line bg-surface p-6 shadow-soft sm:flex-row sm:items-center">
          {agent.logo_url ? (
            <Image
              src={agent.logo_url}
              alt={agent.full_name}
              width={72}
              height={72}
              className="h-18 w-18 rounded-xl object-cover"
            />
          ) : (
            <span
              className="grid h-16 w-16 shrink-0 place-items-center rounded-xl font-display text-2xl font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              {initial}
            </span>
          )}
          <div className="flex-1">
            <p className="eyebrow mb-1">Danışman</p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {agent.full_name || "Danışman"}
            </h1>
            {agent.agency_name ? (
              <p className="text-muted">{agent.agency_name}</p>
            ) : null}
            {agent.bio ? (
              <p className="mt-2 max-w-2xl text-sm text-muted">{agent.bio}</p>
            ) : null}
          </div>
          <div className="text-right">
            <p className="font-display text-4xl font-bold tabular-nums text-ink">
              <CountUp to={properties.length} />
            </p>
            <p className="text-xs uppercase tracking-wider text-faint">İlan</p>
          </div>
        </section>

        <section className="mt-8">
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
    </div>
  );
}
