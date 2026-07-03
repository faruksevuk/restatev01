"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { signIn, signInDemo, type AuthState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

function DemoButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={pending}
    >
      {pending ? "Giriş yapılıyor…" : "Demo hesabıyla hızlı giriş"}
    </Button>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
  const params = useSearchParams();
  const next = params.get("next") ?? "/dashboard";

  // Outcome feedback goes through sonner; field-level validation stays inline.
  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);

  // Demo sign-in redirects back here with ?demo=error only when it fails.
  useEffect(() => {
    if (params.get("demo") === "error") {
      toast.error("Demo girişi şu an kullanılamıyor.");
    }
  }, [params]);

  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        <Field label="E-posta" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="ornek@emlak.com"
            required
          />
        </Field>

        <Field label="Şifre" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
          />
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Giriş yapılıyor…" : "Giriş yap"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-faint">
        <span className="h-px flex-1 bg-line" />
        veya
        <span className="h-px flex-1 bg-line" />
      </div>

      {/* Separate form: one tap in as the demo agent, no credentials to type. */}
      <form action={signInDemo}>
        <DemoButton />
      </form>

      <p className="pt-1 text-center text-sm text-muted">
        Hesabın yok mu?{" "}
        <Link href="/register" className="font-semibold text-lime-700 hover:underline">
          Kayıt ol
        </Link>
      </p>
    </div>
  );
}
