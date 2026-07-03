"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Globe, EyeOff, ExternalLink, Trash2, Copy } from "lucide-react";
import { toast } from "sonner";
import {
  setPublish,
  deleteProperty,
} from "@/app/(panel)/properties/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function PublishBar({
  propertyId,
  slug,
  status,
  siteUrl,
}: {
  propertyId: string;
  slug: string;
  status: "draft" | "published";
  siteUrl: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const published = status === "published";
  const publicUrl = `${siteUrl}/p/${slug}`;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3 shadow-soft">
      <span
        className={
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium " +
          (published ? "bg-success/15 text-success" : "bg-surface-2 text-muted")
        }
      >
        <span
          className={
            "h-1.5 w-1.5 rounded-full " +
            (published ? "bg-success" : "bg-faint")
          }
        />
        {published ? "Yayında" : "Taslak"}
      </span>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        {published ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(publicUrl);
                toast.success("Bağlantı kopyalandı");
              }}
            >
              <Copy className="h-4 w-4" />
              Bağlantıyı kopyala
            </Button>
            <Link href={`/p/${slug}`} target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4" />
                İlanı gör
              </Button>
            </Link>
          </>
        ) : null}

        <Button
          size="sm"
          variant={published ? "outline" : "primary"}
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              try {
                await setPublish(propertyId, !published);
                toast.success(published ? "Yayından kaldırıldı" : "İlan yayında");
                router.refresh();
              } catch (e) {
                toast.error(
                  e instanceof Error ? e.message : "İşlem başarısız — tekrar dene.",
                );
              }
            })
          }
        >
          {published ? (
            <>
              <EyeOff className="h-4 w-4" />
              Yayından kaldır
            </>
          ) : (
            <>
              <Globe className="h-4 w-4" />
              Yayınla
            </>
          )}
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              aria-label="İlanı sil"
              disabled={pending}
              className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-danger/40 hover:text-danger disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Bu ilanı silmek istediğine emin misin?
              </AlertDialogTitle>
              <AlertDialogDescription>
                İlan, fotoğrafları ve varsa 3B turu kalıcı olarak silinir. Bu
                işlem geri alınamaz.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Vazgeç</AlertDialogCancel>
              <AlertDialogAction
                className={buttonVariants({ variant: "destructive" })}
                onClick={() => startTransition(() => deleteProperty(propertyId))}
              >
                Sil
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
