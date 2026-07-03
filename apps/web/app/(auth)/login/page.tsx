import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Giriş" };

export default function LoginPage() {
  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-3">Panel</p>
        <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink">
          Tekrar hoş geldin
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          İlanlarını ve 3B turlarını yönetmek için giriş yap.
        </p>
      </div>
      <Card className="gap-0 rounded-2xl border-line p-6 shadow-card sm:p-8">
        <Suspense>
          <LoginForm />
        </Suspense>
      </Card>
      <Link
        href="/search"
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-lime-700 hover:text-accent-strong"
      >
        İlan mı arıyorsun? İlanları keşfet <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
