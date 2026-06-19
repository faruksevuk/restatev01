"use client";

import { useRef } from "react";

// Inline photo-label field that saves on blur when the value changed — no
// explicit save button, since the estator just types a room name and moves on.
export function MediaLabelInput({
  action,
  defaultValue,
}: {
  action: (formData: FormData) => void | Promise<void>;
  defaultValue: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const lastSaved = useRef(defaultValue);

  return (
    <form ref={formRef} action={action}>
      <input
        name="label"
        defaultValue={defaultValue}
        placeholder="Label (optional)"
        onBlur={(e) => {
          if (e.target.value.trim() !== lastSaved.current.trim()) {
            lastSaved.current = e.target.value;
            formRef.current?.requestSubmit();
          }
        }}
        className="w-full border-t border-border bg-background px-2 py-1 text-[11px] focus:border-accent focus:outline-none"
      />
    </form>
  );
}
