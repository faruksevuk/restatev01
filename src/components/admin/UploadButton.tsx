"use client";

import { useRef, useState } from "react";

// Auto-submitting file upload bound to a server action.
export function UploadButton({
  action,
  label = "+ Upload photo",
}: {
  action: (formData: FormData) => void | Promise<void>;
  label?: string;
}) {
  const ref = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      ref={ref}
      action={async (fd) => {
        setBusy(true);
        try {
          await action(fd);
        } finally {
          setBusy(false);
          ref.current?.reset();
        }
      }}
    >
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-sm transition hover:border-accent">
        <span>{busy ? "Uploading…" : label}</span>
        <input
          type="file"
          name="file"
          accept="image/*"
          className="hidden"
          disabled={busy}
          onChange={() => ref.current?.requestSubmit()}
        />
      </label>
    </form>
  );
}
