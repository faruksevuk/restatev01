"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Globe, EyeOff, ExternalLink, Trash2, Check, Copy } from "lucide-react";
import {
  setPublish,
  deleteProperty,
} from "@/app/(panel)/properties/actions";
import { Button } from "@/components/ui/button";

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
  const [copied, setCopied] = useState(false);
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
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(publicUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:text-ink"
            >
              {copied ? (
                <Check className="h-4 w-4 text-success" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              Bağlantıyı kopyala
            </button>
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
              await setPublish(propertyId, !published);
              router.refresh();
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

        <button
          type="button"
          aria-label="İlanı sil"
          disabled={pending}
          onClick={() => {
            if (confirm("Bu ilanı silmek istediğine emin misin?")) {
              startTransition(() => deleteProperty(propertyId));
            }
          }}
          className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-danger/40 hover:text-danger"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
