import { ImageResponse } from "next/og";
import { createPublicClient } from "@emlak/db/public";
import {
  ogFonts,
  OG_SIZE,
  OG_HEADERS,
  brandOf,
  readableOn,
  priceText,
  safeImg,
} from "../../_shared";

// Branded listing share card for WhatsApp/Instagram link previews.
export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const origin = new URL(req.url).origin;
  const supabase = createPublicClient();
  const { data: p } = await supabase
    .from("properties")
    .select(
      "title, price, currency, district, city, cover_url, has_tour, agent:agents(full_name, brand_color)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!p) return new Response("not found", { status: 404 });

  const agent = p.agent as { full_name: string; brand_color: string | null } | null;
  const brand = brandOf(agent?.brand_color);
  const onBrand = readableOn(brand);
  const price = priceText(p.price, p.currency);
  const cover = safeImg(p.cover_url);
  const location = [p.district, p.city].filter(Boolean).join(", ");

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          position: "relative",
          fontFamily: "Inter",
          backgroundColor: "#0c0d10",
        }}
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            width={OG_SIZE.width}
            height={OG_SIZE.height}
            style={{ position: "absolute", inset: 0, objectFit: "cover" }}
            alt=""
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              backgroundImage: `linear-gradient(135deg, ${brand} 0%, #0c0d10 70%)`,
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.85) 100%)",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: 64,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {p.has_tour ? (
              <div
                style={{
                  display: "flex",
                  fontSize: 26,
                  fontWeight: 700,
                  color: onBrand,
                  backgroundColor: brand,
                  borderRadius: 999,
                  padding: "10px 22px",
                }}
              >
                3B TUR
              </div>
            ) : null}
            {location ? (
              <div style={{ display: "flex", fontSize: 28, color: "#f3f6ec" }}>
                {location}
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 62,
                fontWeight: 700,
                color: "#ffffff",
                lineHeight: 1.05,
                maxWidth: 1000,
              }}
            >
              {p.title}
            </div>
            {price ? (
              <div style={{ fontSize: 52, fontWeight: 700, color: brand, marginTop: 14 }}>
                {price}
              </div>
            ) : null}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 26,
              }}
            >
              <div style={{ fontSize: 30, color: "#f3f6ec" }}>
                {agent?.full_name ?? "emlak · 3B"}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    display: "flex",
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: brand,
                    color: onBrand,
                    fontSize: 24,
                    fontWeight: 700,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  e
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: "#ffffff" }}>
                  emlak 3B
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await ogFonts(origin), headers: OG_HEADERS },
  );
}
