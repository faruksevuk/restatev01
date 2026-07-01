import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Kayıt ol" };

export default function RegisterPage() {
  return (
    <div>
      <div className="mb-7">
        <p className="eyebrow mb-2">Hesap oluştur</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          Emlak paneline katıl
        </h1>
        <p className="mt-2 text-sm text-muted">
          İlk 3B turlu ilanını dakikalar içinde yayınla.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
