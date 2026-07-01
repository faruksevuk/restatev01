"use client";

import { useEffect } from "react";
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
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="text-center">
        <div className="mb-8 flex justify-center">
          <Wordmark />
        </div>
        <p className="eyebrow mb-3">Bir şeyler ters gitti</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          Beklenmeyen bir hata oluştu
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Sorun bizde. Lütfen tekrar deneyin; sorun sürerse birazdan yeniden dene.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={reset}>Tekrar dene</Button>
        </div>
      </div>
    </div>
  );
}
