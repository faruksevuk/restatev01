import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Kayıt ol" };

export default function RegisterPage() {
  return (
    <div>
      <div className="mb-8">
        <p className="eyebrow mb-3">Hesap oluştur</p>
        <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink">
          Emlak paneline katıl
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          İlk 3B turlu ilanını dakikalar içinde yayınla.
        </p>
      </div>
      <Card className="gap-0 rounded-2xl border-line p-6 shadow-card sm:p-8">
        <RegisterForm />
      </Card>
    </div>
  );
}
