"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ExternalLink, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { updateProfile, type ProfileState } from "@/app/(panel)/settings/actions";
import { uploadWithProgress } from "@/lib/upload-with-progress";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Agent = {
  full_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  agency_name: string | null;
  bio: string | null;
  slug: string | null;
  tagline: string | null;
  brand_color: string | null;
  logo_url: string | null;
  banner_url: string | null;
  instagram: string | null;
  website_url: string | null;
  regions: string | null;
  experience_years: number | null;
  cert_myk: boolean | null;
  cert_yetki: boolean | null;
};

const EMPTY: Agent = {
  full_name: "", phone: null, whatsapp: null, agency_name: null, bio: null,
  slug: null, tagline: null, brand_color: null, logo_url: null, banner_url: null,
  instagram: null, website_url: null, regions: null, experience_years: null,
  cert_myk: false, cert_yetki: false,
};

const DEFAULT_BRAND_COLOR = "#d4af37";

/** Picks a readable text color for the live brand-color button preview. */
function readableTextColor(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  const raw = m?.[1];
  if (!raw) return "var(--color-ink)";
  const n = parseInt(raw, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  return luma > 140 ? "var(--color-ink)" : "#ffffff";
}

/** Uploads an image to the public agent-logos bucket, exposes the URL via a
 * hidden input so it submits with the profile form. */
function ImageUploader({
  name,
  label,
  hint,
  initialUrl,
  aspect,
}: {
  name: string;
  label: string;
  hint?: string;
  initialUrl: string | null;
  aspect: "square" | "wide";
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string | null>(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content_type: file.type, bucket: "agent-logos" }),
      });
      if (!res.ok) throw new Error("Yükleme başlatılamadı");
      const { path, token, public_url } = await res.json();
      await uploadWithProgress({ bucket: "agent-logos", path, token, file });
      setUrl(public_url as string);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yüklenemedi");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-ink">{label}</label>
      <div className="flex items-center gap-4">
        <div
          className={
            "relative shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2 " +
            (aspect === "square" ? "h-20 w-20" : "h-20 w-36")
          }
        >
          {url ? (
            <Image src={url} alt="" fill sizes="144px" className="object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center text-faint">
              <ImagePlus className="h-5 w-5" />
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => ref.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent/60 disabled:opacity-50"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin text-accent" />
              ) : (
                <ImagePlus className="h-4 w-4 text-accent" />
              )}
              {url ? "Değiştir" : "Yükle"}
            </button>
            {url ? (
              <button
                type="button"
                onClick={() => setUrl(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-2 text-sm text-muted hover:border-danger/40 hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" /> Kaldır
              </button>
            ) : null}
          </div>
          {hint ? <p className="text-xs text-faint">{hint}</p> : null}
          {error ? <p className="text-xs text-danger">{error}</p> : null}
        </div>
      </div>
      <input type="hidden" name={name} value={url ?? ""} readOnly />
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={(e) => onFile(e.target.files)}
      />
    </div>
  );
}

export function SettingsForm({ agent: input }: { agent: Agent | null }) {
  const agent = input ?? EMPTY;
  const [state, action, pending] = useActionState<ProfileState, FormData>(
    updateProfile,
    {},
  );
  const [brandColor, setBrandColor] = useState(
    agent.brand_color ?? DEFAULT_BRAND_COLOR,
  );

  // Outcome feedback goes through toasts; useActionState returns a fresh state
  // object per submit, so this fires on every completed save.
  useEffect(() => {
    if (state.ok) toast.success("Kaydedildi");
    else if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={action} className="max-w-2xl space-y-6">
      {agent.slug ? (
        <Link
          href={`/a/${agent.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-lime-700 hover:text-accent-strong"
        >
          <ExternalLink className="h-4 w-4" /> Vitrin sayfanı gör
        </Link>
      ) : null}

      {/* One form wraps all tabs; forceMount + hidden-when-inactive keeps every
          input mounted so hidden fields still submit and state survives tab
          switches. */}
      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="brand">Marka &amp; Site</TabsTrigger>
          <TabsTrigger value="trust">Güven</TabsTrigger>
        </TabsList>

        {/* Profil */}
        <TabsContent
          value="profile"
          forceMount
          className="pt-4 data-[state=inactive]:hidden"
        >
          <div className="space-y-5">
            <Field label="Ad Soyad" htmlFor="full_name">
              <Input id="full_name" name="full_name" defaultValue={agent.full_name ?? ""} required />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Telefon" htmlFor="phone">
                <Input id="phone" name="phone" defaultValue={agent.phone ?? ""} placeholder="+90 5xx xxx xx xx" />
              </Field>
              <Field label="WhatsApp" htmlFor="whatsapp" hint="WhatsApp butonunda kullanılır.">
                <Input id="whatsapp" name="whatsapp" defaultValue={agent.whatsapp ?? ""} placeholder="+90 5xx xxx xx xx" />
              </Field>
            </div>
            <Field label="Ofis / Acente" htmlFor="agency_name">
              <Input id="agency_name" name="agency_name" defaultValue={agent.agency_name ?? ""} placeholder="Örn. Yıldız Gayrimenkul" />
            </Field>
            <Field label="Hakkında" htmlFor="bio" hint="Vitrin ve ilan sayfalarında görünür.">
              <Textarea id="bio" name="bio" defaultValue={agent.bio ?? ""} placeholder="Kısa bir tanıtım…" />
            </Field>
          </div>
        </TabsContent>

        {/* Marka & Site */}
        <TabsContent
          value="brand"
          forceMount
          className="pt-4 data-[state=inactive]:hidden"
        >
          <div className="space-y-5">
            <ImageUploader
              name="logo_url"
              label="Logo / profil fotoğrafı"
              hint="Kare görsel önerilir (PNG/JPG, ≤5MB)."
              initialUrl={agent.logo_url}
              aspect="square"
            />
            <ImageUploader
              name="banner_url"
              label="Kapak görseli (opsiyonel)"
              hint="Vitrin sayfanın üst bandında görünür."
              initialUrl={agent.banner_url}
              aspect="wide"
            />
            <div>
              <label
                htmlFor="brand_color"
                className="mb-2 block text-sm font-semibold text-ink"
              >
                Marka rengi
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="color"
                  id="brand_color"
                  name="brand_color"
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  className="h-11 w-16 cursor-pointer rounded-lg border border-line bg-surface p-1"
                  aria-label="Marka rengi"
                />
                {/* Live preview: a mini button rendered in the chosen color. */}
                <span
                  aria-hidden="true"
                  className="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold shadow-card transition-colors"
                  style={{
                    backgroundColor: brandColor,
                    color: readableTextColor(brandColor),
                  }}
                >
                  Örnek buton
                </span>
                <p className="text-xs text-faint">
                  Vitrin ve ilan sayfalarındaki vurgu rengin.
                </p>
              </div>
            </div>
            <Field label="Slogan" htmlFor="tagline" hint="Vitrinin üstünde görünür.">
              <Input
                id="tagline"
                name="tagline"
                defaultValue={agent.tagline ?? ""}
                placeholder="Anadolu Yakası'nda 10 yıllık güven"
                maxLength={160}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Instagram" htmlFor="instagram" hint="Kullanıcı adın.">
                <Input id="instagram" name="instagram" defaultValue={agent.instagram ?? ""} placeholder="kullanici_adi" />
              </Field>
              <Field label="Web sitesi" htmlFor="website_url">
                <Input id="website_url" name="website_url" defaultValue={agent.website_url ?? ""} placeholder="https://…" />
              </Field>
            </div>
          </div>
        </TabsContent>

        {/* Güven */}
        <TabsContent
          value="trust"
          forceMount
          className="pt-4 data-[state=inactive]:hidden"
        >
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Deneyim (yıl)" htmlFor="experience_years">
                <Input
                  id="experience_years"
                  name="experience_years"
                  inputMode="numeric"
                  defaultValue={agent.experience_years != null ? String(agent.experience_years) : ""}
                  placeholder="10"
                />
              </Field>
              <Field label="Çalışma bölgelerin" htmlFor="regions" hint="Virgülle ayır.">
                <Input id="regions" name="regions" defaultValue={agent.regions ?? ""} placeholder="Kadıköy, Ataşehir, Üsküdar" />
              </Field>
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2.5 text-sm text-ink">
                <input
                  type="checkbox"
                  name="cert_myk"
                  value="1"
                  defaultChecked={!!agent.cert_myk}
                  className="h-4 w-4 accent-[color:var(--color-accent)]"
                />
                MYK Seviye 5 Emlak Danışmanı belgem var
              </label>
              <label className="flex items-center gap-2.5 text-sm text-ink">
                <input
                  type="checkbox"
                  name="cert_yetki"
                  value="1"
                  defaultChecked={!!agent.cert_yetki}
                  className="h-4 w-4 accent-[color:var(--color-accent)]"
                />
                Taşınmaz Ticareti Yetki Belgem var
              </label>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
