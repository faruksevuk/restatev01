"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";
import { track } from "@/lib/analytics";

export function ShareButton({
  propertyId,
  title,
}: {
  propertyId: string;
  title: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onShare() {
    track("share", propertyId);
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  return (
    <button
      type="button"
      onClick={onShare}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink shadow-soft transition-colors hover:border-accent/60"
    >
      {copied ? (
        <Check className="h-4 w-4 text-success" />
      ) : (
        <Share2 className="h-4 w-4 text-accent" />
      )}
      {copied ? "Kopyalandı" : "Paylaş"}
    </button>
  );
}
