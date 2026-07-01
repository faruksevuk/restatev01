"use client";

import { useActionState } from "react";
import { updateProfile, type ProfileState } from "@/app/(panel)/settings/actions";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

type Agent = {
  full_name: string | null;
  phone: string | null;
  agency_name: string | null;
  bio: string | null;
};

export function SettingsForm({ agent }: { agent: Agent }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(
    updateProfile,
    {},
  );

  return (
    <form action={action} className="max-w-xl space-y-5">
      <Field label="Ad Soyad" htmlFor="full_name">
        <Input
          id="full_name"
          name="full_name"
          defaultValue={agent.full_name ?? ""}
          required
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Telefon" htmlFor="phone">
          <Input
            id="phone"
            name="phone"
            defaultValue={agent.phone ?? ""}
            placeholder="+90 5xx xxx xx xx"
          />
        </Field>
        <Field label="Ofis / Acente" htmlFor="agency_name">
          <Input
            id="agency_name"
            name="agency_name"
            defaultValue={agent.agency_name ?? ""}
            placeholder="Örn. Yıldız Gayrimenkul"
          />
        </Field>
      </div>

      <Field label="Hakkında" htmlFor="bio" hint="İlan sayfalarında görünür.">
        <Textarea
          id="bio"
          name="bio"
          defaultValue={agent.bio ?? ""}
          placeholder="Kısa bir tanıtım…"
        />
      </Field>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </Button>
        {state.ok ? (
          <span className="text-sm text-success">Kaydedildi.</span>
        ) : null}
        {state.error ? (
          <span className="text-sm text-danger">{state.error}</span>
        ) : null}
      </div>
    </form>
  );
}
