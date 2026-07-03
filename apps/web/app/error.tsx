"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface for observability; never leak details to the user.
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-dvh place-items-center bg-surface px-6">
      <div className="max-w-xl text-center">
        <div className="mb-10 flex justify-center">
          <Wordmark />
        </div>
        <p className="eyebrow mb-4">Beklenmedik bir hata</p>
        <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Ups — bu duvar
          <br />
          planda yoktu.
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
          Bir şeyler ters gitti; suç tamamen bizde. Tekrar denemek genellikle
          işe yarar — yaramazsa birazdan yine buradayız.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" onClick={reset}>
            Tekrar dene
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/">Ana sayfaya dön</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
