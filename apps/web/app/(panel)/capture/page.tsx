import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Video, Building2, Boxes, ChevronRight, Sparkles } from "lucide-react";
import { createServerSupabase } from "@emlak/db/server";
import { PageHeader } from "@/components/panel/page-header";
import { Button } from "@/components/ui/button";
import { createQuickDraft } from "@/app/(panel)/properties/actions";

export const metadata: Metadata = { title: "3B Çekim" };
export const dynamic = "force-dynamic";

export default async function CapturePage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Owner-scoped (properties_select RLS also exposes others' published).
  const { data: properties } = await supabase
    .from("properties")
    .select("id, title, district, city, has_tour, status")
    .eq("agent_id", user.id)
    .order("created_at", { ascending: false });
  const list = properties ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="3B Tur"
        title="Tur çekimi"
        description="Telefonunla çek, biz gezilebilir 3B tura dönüştürelim. Hangi ilan için?"
      />

      {/* One-tap quick draft */}
      <form
        action={createQuickDraft}
        className="mb-8 rounded-[22px] border border-line bg-surface p-5 shadow-card sm:flex sm:items-center sm:justify-between sm:gap-6"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime-100 text-lime-700">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              Hızlı başla
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Boş bir taslak oluştur ve hemen çekime geç. İlan bilgilerini sonra
              doldurursun.
            </p>
          </div>
        </div>
        <Button type="submit" size="lg" className="mt-4 w-full sm:mt-0 sm:w-auto">
          <Video className="h-4 w-4" /> Taslak oluştur ve çek
        </Button>
      </form>

      <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-faint">
        Mevcut ilanların
      </h2>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-12 text-center text-sm text-muted">
          Henüz ilanın yok. Yukarıdan hızlı bir taslak oluşturup çekime
          başlayabilirsin.
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
          {list.map((p) => (
            <li key={p.id}>
              <Link
                href={`/capture/${p.id}`}
                className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-2/50"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-lime-100 text-lime-700">
                  <Video className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-ink">{p.title}</p>
                    {p.has_tour ? (
                      <Boxes className="h-3.5 w-3.5 shrink-0 text-accent" />
                    ) : null}
                  </div>
                  <p className="truncate text-sm text-faint">
                    {[p.district, p.city].filter(Boolean).join(", ") ||
                      (p.has_tour ? "3B tur hazır" : "3B tur yok")}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-faint" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
