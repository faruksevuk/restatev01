"use client";

import { useState } from "react";
import { Code2, Check, Copy } from "lucide-react";

/** FR-9: copy an iframe embed snippet for the tour widget. */
export function CopyEmbed({ slug, siteUrl }: { slug: string; siteUrl: string }) {
  const [copied, setCopied] = useState(false);
  const code = `<iframe src="${siteUrl}/embed/${slug}" width="100%" height="480" style="border:0;border-radius:16px" allowfullscreen loading="lazy"></iframe>`;

  return (
    <div className="mt-4 rounded-xl border border-line bg-surface-2 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <Code2 className="h-3.5 w-3.5 text-accent" /> Gömme kodu
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs text-ink hover:border-accent/60"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-success" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? "Kopyalandı" : "Kopyala"}
        </button>
      </div>
      <code className="block overflow-x-auto whitespace-nowrap text-xs text-faint">
        {code}
      </code>
    </div>
  );
}
