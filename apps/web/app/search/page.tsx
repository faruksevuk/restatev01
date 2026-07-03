import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal, SearchX } from "lucide-react";
import { createPublicClient } from "@emlak/db/public";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Card } from "@/components/ui/card";
import { PropertyCard, type CardProperty } from "@/components/public/property-card";
import { ResultsMap } from "@/components/public/results-map";
import { StaggerGroup } from "@/components/motion/stagger-group";
import { RevealItem } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "İlan ara",
  description: "3B turlu ilanları filtreleyerek keşfet.",
};
export const dynamic = "force-dynamic";

type SP = Record<string, string | undefined>;

function num(v: string | undefined): number | null {
  if (!v || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const supabase = createPublicClient();

  let q = supabase
    .from("properties")
    .select(
      "slug, title, price, currency, district, city, type, rooms, area_m2, has_tour, cover_url, lat, lng",
      { count: "exact" },
    )
    .eq("status", "published");

  if (sp.district) q = q.ilike("district", `%${sp.district}%`);
  if (sp.type && ["konut", "isyeri", "arsa"].includes(sp.type))
    q = q.eq("type", sp.type as "konut" | "isyeri" | "arsa");
  const priceMin = num(sp.price_min);
  const priceMax = num(sp.price_max);
  const areaMin = num(sp.area_min);
  if (priceMin != null) q = q.gte("price", priceMin);
  if (priceMax != null) q = q.lte("price", priceMax);
  if (areaMin != null) q = q.gte("area_m2", areaMin);
  if (sp.rooms) q = q.ilike("rooms", `%${sp.rooms}%`);
  if (sp.has_tour === "1") q = q.eq("has_tour", true);

  const { data, count } = await q
    .order("created_at", { ascending: false })
    .limit(48);

  const list = (data ?? []) as (CardProperty & {
    lat: number | null;
    lng: number | null;
  })[];
  const mapPoints = list
    .filter((p) => p.lat != null && p.lng != null)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      lat: p.lat as number,
      lng: p.lng as number,
    }));

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-surface/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Wordmark />
          <Link href="/register">
            <Button size="sm">İlan ekle</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6">
          <p className="eyebrow mb-2">Keşfet</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
            İlan ara
          </h1>
        </div>

        {/* Filters — native GET form (works without JS, SSR-friendly) */}
        <Card className="mb-8 gap-0 rounded-2xl border-line p-4 shadow-soft">
        <form method="GET">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="İlçe" htmlFor="district">
              <Input id="district" name="district" defaultValue={sp.district ?? ""} placeholder="Kadıköy" />
            </Field>
            <Field label="Tür" htmlFor="type">
              <Select id="type" name="type" defaultValue={sp.type ?? ""}>
                <option value="">Tümü</option>
                <option value="konut">Konut</option>
                <option value="isyeri">İş yeri</option>
                <option value="arsa">Arsa</option>
              </Select>
            </Field>
            <Field label="Oda" htmlFor="rooms">
              <Input id="rooms" name="rooms" defaultValue={sp.rooms ?? ""} placeholder="3+1" />
            </Field>
            <Field label="Min m²" htmlFor="area_min">
              <Input id="area_min" name="area_min" inputMode="numeric" defaultValue={sp.area_min ?? ""} placeholder="100" />
            </Field>
            <Field label="Min fiyat" htmlFor="price_min">
              <Input id="price_min" name="price_min" inputMode="numeric" defaultValue={sp.price_min ?? ""} />
            </Field>
            <Field label="Maks fiyat" htmlFor="price_max">
              <Input id="price_max" name="price_max" inputMode="numeric" defaultValue={sp.price_max ?? ""} />
            </Field>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  name="has_tour"
                  value="1"
                  defaultChecked={sp.has_tour === "1"}
                  className="h-4 w-4 accent-[color:var(--color-accent)]"
                />
                Sadece 3B turlu
              </label>
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" className="flex-1">
                <SlidersHorizontal className="h-4 w-4" /> Filtrele
              </Button>
              <Link href="/search">
                <Button type="button" variant="ghost">
                  Temizle
                </Button>
              </Link>
            </div>
          </div>
        </form>
        </Card>

        <p className="mb-4 text-sm text-muted">
          {count ?? 0} ilan bulundu
        </p>

        {list.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-16 text-center">
            <SearchX className="h-6 w-6 text-faint" />
            <p className="mt-3 text-sm text-muted">
              Bu filtrelerle ilan bulunamadı. Filtreleri gevşetmeyi dene.
            </p>
          </div>
        ) : (
          <>
            <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" gap={0.06}>
              {list.map((p) => (
                <RevealItem key={p.slug}>
                  <PropertyCard p={p} />
                </RevealItem>
              ))}
            </StaggerGroup>
            {mapPoints.length > 0 ? (
              <section className="mt-10">
                <h2 className="mb-3 font-display text-lg font-semibold text-ink">
                  Harita
                </h2>
                <ResultsMap points={mapPoints} />
              </section>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
