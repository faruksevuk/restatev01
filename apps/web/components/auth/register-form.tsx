"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp, type AuthState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, {});

  if (state.message) {
    return (
      <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-5 text-sm text-ink">
        {state.message}
      </div>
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

      {state.error ? (
        <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Hesap oluşturuluyor…" : "Hesap oluştur"}
      </Button>

      <p className="pt-1 text-center text-sm text-muted">
        Zaten hesabın var mı?{" "}
        <Link href="/login" className="text-accent hover:text-accent-strong">
          Giriş yap
        </Link>
      </p>
    </form>
  );
}
