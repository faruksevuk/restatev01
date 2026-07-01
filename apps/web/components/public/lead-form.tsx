"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

export function LeadForm({ propertyId }: { propertyId: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const consent = fd.get("kvkk_consent") === "on";
    if (!consent) {
      setError("Devam etmek için KVKK onayı gereklidir.");
      return;
    }
    setError(null);
    setState("sending");
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        property_id: propertyId,
        name: fd.get("name"),
        phone: fd.get("phone"),
        message: fd.get("message") || null,
        kvkk_consent: true,
      }),
    });
    if (res.ok) {
      setState("done");
      form.reset();
    } else {
      const j = await res.json().catch(() => ({}));
      setError(
        res.status === 429
          ? "Çok fazla deneme. Lütfen biraz sonra tekrar deneyin."
          : (j.error ?? "Gönderilemedi. Lütfen tekrar deneyin."),
      );
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-success/30 bg-success/10 p-5">
        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-success text-white">
          <Check className="h-4 w-4" />
        </span>
        <div>
          <p className="font-medium text-ink">Talebin alındı.</p>
          <p className="text-sm text-muted">
            Danışman en kısa sürede seninle iletişime geçecek.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ad Soyad" htmlFor="lead-name">
          <Input id="lead-name" name="name" required placeholder="Adınız" />
        </Field>
        <Field label="Telefon" htmlFor="lead-phone">
          <Input
            id="lead-phone"
            name="phone"
            required
            inputMode="tel"
            placeholder="+90 5xx xxx xx xx"
          />
        </Field>
      </div>
      <Field label="Mesaj (opsiyonel)" htmlFor="lead-message">
        <Textarea
          id="lead-message"
          name="message"
          rows={3}
          placeholder="Görüşmek istediğiniz konu…"
        />
      </Field>

      <label className="flex items-start gap-2.5 text-sm text-muted">
        <input
          type="checkbox"
          name="kvkk_consent"
          className="mt-0.5 h-4 w-4 shrink-0 accent-[color:var(--color-accent)]"
        />
        <span>
          Kişisel verilerimin{" "}
          <Link
            href="/gizlilik"
            target="_blank"
            className="text-accent underline underline-offset-2 hover:text-accent-strong"
          >
            KVKK aydınlatma metni
          </Link>{" "}
          kapsamında işlenmesini kabul ediyorum.
        </span>
      </label>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <Button type="submit" size="lg" className="w-full" disabled={state === "sending"}>
        {state === "sending" ? "Gönderiliyor…" : "Danışmana ulaş"}
      </Button>
    </form>
  );
}
