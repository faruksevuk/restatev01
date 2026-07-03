"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ImagePlus, Star, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@emlak/db";
import { addMedia, removeMedia, setCover } from "@/app/(panel)/properties/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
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
      toast.error(e instanceof Error ? e.message : "Yükleme başarısız");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-lg text-ink">
          Fotoğraflar
        </CardTitle>
        <CardDescription>
          İlk fotoğraf kapak olur; yıldıza dokunarak kapağı değiştir.
        </CardDescription>
        <CardAction>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
            ) : (
              <ImagePlus className="h-4 w-4 text-accent" />
            )}
            Fotoğraf ekle
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            hidden
            onChange={(e) => onFiles(e.target.files)}
          />
        </CardAction>
      </CardHeader>

      <CardContent>
        {media.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface-2/40 px-6 py-12 text-center text-sm text-muted">
            Henüz fotoğraf yok. Yükledikçe burada görünür.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {media.map((m) => {
              const isCover = m.url === coverUrl;
              return (
                <Card
                  key={m.id}
                  className="group relative aspect-[4/3] gap-0 overflow-hidden rounded-xl border-line bg-surface-2 py-0 shadow-none"
                >
                  <Image
                    src={m.url}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 50vw, 200px"
                    className="object-cover"
                  />
                  {isCover ? (
                    <span className="absolute left-2 top-2 z-10 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-on-accent">
                      Kapak
                    </span>
                  ) : null}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1 bg-gradient-to-t from-black/50 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                    <button
                      type="button"
                      aria-label="Kapak yap"
                      onClick={async () => {
                        try {
                          await setCover(propertyId, m.url);
                          router.refresh();
                        } catch {
                          toast.error("Kapak güncellenemedi — tekrar dene.");
                        }
                      }}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-ink transition-colors hover:bg-white"
                    >
                      <Star
                        className={
                          isCover
                            ? "h-4 w-4 fill-accent text-accent"
                            : "h-4 w-4"
                        }
                      />
                    </button>
                    <button
                      type="button"
                      aria-label="Sil"
                      onClick={async () => {
                        try {
                          await removeMedia(propertyId, m.id);
                          router.refresh();
                        } catch {
                          toast.error("Fotoğraf silinemedi — tekrar dene.");
                        }
                      }}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-danger transition-colors hover:bg-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
