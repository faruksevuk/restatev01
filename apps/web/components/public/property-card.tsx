import Link from "next/link";
import Image from "next/image";
import { Boxes, MapPin, ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const currencySymbol: Record<string, string> = { TRY: "₺", USD: "$", EUR: "€" };
const typeLabel: Record<string, string> = {
  konut: "Konut",
  isyeri: "İş yeri",
  arsa: "Arsa",
};

export type CardProperty = {
  slug: string;
  title: string;
  price: number | null;
  currency: string;
  district: string | null;
  city: string | null;
  type: string;
  rooms: string | null;
  area_m2: number | null;
  has_tour: boolean;
  cover_url: string | null;
};

export function PropertyCard({ p }: { p: CardProperty }) {
  const location = [p.district, p.city].filter(Boolean).join(", ");
  const price =
    p.price != null
      ? `${new Intl.NumberFormat("tr-TR").format(Number(p.price))} ${currencySymbol[p.currency] ?? p.currency}`
      : "Fiyat belirtilmemiş";

  return (
    <Link
      href={`/p/${p.slug}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-surface shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-card"
    >
      <div className="relative aspect-[4/3] bg-surface-2">
        {p.cover_url ? (
          <Image
            src={p.cover_url}
            alt={p.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid h-full place-items-center text-faint">
            <ImageIcon className="h-6 w-6" />
          </div>
        )}
        {p.has_tour ? (
          <Badge
            variant="outline"
            className="absolute left-3 top-3 border-accent/40 bg-base/80 text-[10px] font-semibold uppercase tracking-wide text-accent backdrop-blur"
          >
            <Boxes className="h-3 w-3" /> 3B Tur
          </Badge>
        ) : null}
      </div>
      <div className="p-4">
        <p className="font-display text-lg text-accent">{price}</p>
        <h3 className="mt-0.5 line-clamp-1 font-medium text-ink">{p.title}</h3>
        {location ? (
          <p className="mt-1 inline-flex items-center gap-1 text-sm text-faint">
            <MapPin className="h-3.5 w-3.5" /> {location}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="font-normal text-muted">
            {typeLabel[p.type] ?? p.type}
          </Badge>
          {p.rooms ? (
            <Badge variant="secondary" className="font-normal text-muted">
              {p.rooms}
            </Badge>
          ) : null}
          {p.area_m2 != null ? (
            <Badge variant="secondary" className="font-normal text-muted">
              {p.area_m2} m²
            </Badge>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
