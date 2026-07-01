import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="text-center">
        <div className="mb-8 flex justify-center">
          <Wordmark />
        </div>
        <p className="eyebrow mb-3">404</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          Sayfa bulunamadı
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Aradığın ilan yayından kaldırılmış ya da hiç var olmamış olabilir.
        </p>
        <div className="mt-6">
          <Link href="/">
            <Button variant="outline">Ana sayfaya dön</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
