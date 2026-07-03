"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { signUp, type AuthState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, {});

  // Outcome feedback goes through sonner; field-level validation stays inline.
  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);

  // Terminal state: account created, email confirmation pending — stays in-form.
  if (state.message) {
    return (
      <Card className="gap-0 rounded-xl border-accent/40 bg-lime-50 p-5 shadow-none">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-lime-700" aria-hidden />
          <div>
            <p className="font-semibold text-ink">Hesabın hazır</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{state.message}</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <Field label="Ad Soyad" htmlFor="full_name">
        <Input
          id="full_name"
          name="full_name"
          autoComplete="name"
          placeholder="Ahmet Yılmaz"
          required
        />
      </Field>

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

      <Field label="Şifre" htmlFor="password" hint="En az 8 karakter">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          required
        />
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Hesap oluşturuluyor…" : "Hesap oluştur"}
      </Button>

      <p className="pt-1 text-center text-sm text-muted">
        Zaten hesabın var mı?{" "}
        <Link href="/login" className="font-semibold text-lime-700 hover:underline">
          Giriş yap
        </Link>
      </p>
    </form>
  );
}
