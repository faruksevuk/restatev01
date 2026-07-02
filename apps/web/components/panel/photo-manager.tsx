"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ImagePlus, Star, Trash2, Loader2 } from "lucide-react";
import { createClient } from "@emlak/db";
import { addMedia, removeMedia, setCover } from "@/app/(panel)/properties/actions";

type Media = { id: string; url: string };
const BUCKET = "property-media";

export function PhotoManager({
  propertyId,
  media,
  coverUrl,
}: {
  propertyId: string;
  media: Media[];
  coverUrl: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError(null);
    const supabase = createClient();
    try {
      for (const file of Array.from(files)) {
        const res = await fetch("/api/uploads/sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            property_id: propertyId,
            content_type: file.type,
          }),
        });
        if (!res.ok) throw new Error("İmzalı URL alınamadı");
        const { path, token, public_url } = await res.json();

        const up = await supabase.storage
          .from(BUCKET)
          .uploadToSignedUrl(path, token, file);
        if (up.error) throw new Error("Fotoğraf yüklenemedi — tekrar dene.");

        await addMedia(propertyId, public_url);
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yükleme başarısız");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold text-ink">
            Fotoğraflar
          </h3>
          <p className="text-sm text-muted">
            İlk fotoğraf kapak olur; yıldıza dokunarak kapağı değiştir.
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink shadow-soft transition-colors hover:border-accent/60 disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin text-accent" />
          ) : (
            <ImagePlus className="h-4 w-4 text-accent" />
          )}
          Fotoğraf ekle
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          hidden
          onChange={(e) => onFiles(e.target.files)}
        />
      </div>

      {error ? <p className="mb-3 text-sm text-danger">{error}</p> : null}

      {media.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-12 text-center text-sm text-muted">
          Henüz fotoğraf yok. Yükledikçe burada görünür.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {media.map((m) => {
            const isCover = m.url === coverUrl;
            return (
              <div
                key={m.id}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-surface-2"
              >
                <Image
                  src={m.url}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 50vw, 200px"
                  className="object-cover"
                />
                {isCover ? (
                  <span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-on-accent">
                    Kapak
                  </span>
                ) : null}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1 bg-gradient-to-t from-black/50 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    aria-label="Kapak yap"
                    onClick={async () => {
                      await setCover(propertyId, m.url);
                      router.refresh();
                    }}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-ink hover:bg-white"
                  >
                    <Star className={isCover ? "h-4 w-4 fill-accent text-accent" : "h-4 w-4"} />
                  </button>
                  <button
                    type="button"
                    aria-label="Sil"
                    onClick={async () => {
                      await removeMedia(propertyId, m.id);
                      router.refresh();
                    }}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-danger hover:bg-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
