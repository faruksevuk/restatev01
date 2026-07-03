import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-surface px-6">
      <div className="max-w-xl text-center">
        <div className="mb-10 flex justify-center">
          <Wordmark />
        </div>
        <p className="eyebrow mb-4">404 — Sayfa bulunamadı</p>
        <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Bu adres boş çıktı.
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
          Aradığın sayfa taşınmış, satılmış ya da hiç inşa edilmemiş olabilir.
          En iyisi seni sağlam bir adrese götürelim.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/">Ana sayfaya dön</Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/search">İlanlara göz at</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
