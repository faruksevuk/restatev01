import { Check, X } from "lucide-react";
import { Card } from "@/components/ui/card";

const DO = [
  "Telefonu YATAY tut — tüm çekim yatay olsun.",
  "Yavaş ve sabit adımlarla yürü; her odada başladığın noktaya dönerek küçük bir tur at (görüntüler üst üste binmeli).",
  "Bütün odaları gez; köşeleri, zemini ve tavan hattını da kameraya göster.",
  "Tüm ışıkları aç, gündüzse perdeleri de aç — ışık baştan sona aynı kalsın.",
];

const DONT = [
  "Ani dönüş, hızlı pan, koşarak çekim yapma — bulanık kare, bozuk model demek.",
  "Aynalara ve büyük camlara uzun süre doğrultma; yansımalar modeli bozar.",
  "Kadrajda yürüyen insan veya evcil hayvan olmasın.",
  "1–3 dakika idealdir: 20 saniyeden kısa, 6 dakikadan uzun çekme.",
];

/** Mobile-first do/don't guide shown before the native camera opens. */
export function CaptureGuide() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="gap-3 rounded-2xl border-lime-200 bg-lime-50/60 p-5 shadow-card">
        <h3 className="inline-flex items-center gap-2 font-display text-base font-semibold text-ink">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-lime-100 text-lime-700">
            <Check className="h-3.5 w-3.5" />
          </span>
          Yap
        </h3>
        <ul className="space-y-3">
          {DO.map((t) => (
            <li key={t} className="flex items-start gap-2.5 text-[15px] leading-snug text-muted">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-lime-700" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="gap-3 rounded-2xl border-danger/20 bg-danger-bg/40 p-5 shadow-card">
        <h3 className="inline-flex items-center gap-2 font-display text-base font-semibold text-ink">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-danger/15 text-danger">
            <X className="h-3.5 w-3.5" />
          </span>
          Yapma
        </h3>
        <ul className="space-y-3">
          {DONT.map((t) => (
            <li key={t} className="flex items-start gap-2.5 text-[15px] leading-snug text-muted">
              <X className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
