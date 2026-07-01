import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Giriş" };

export default function LoginPage() {
  return (
    <div>
      <div className="mb-7">
        <p className="eyebrow mb-2">Panel</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          Tekrar hoş geldin
        </h1>
        <p className="mt-2 text-sm text-muted">
          İlanlarını ve 3B turlarını yönetmek için giriş yap.
        </p>
      </div>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
