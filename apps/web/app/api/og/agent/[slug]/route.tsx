import { ImageResponse } from "next/og";
import { createPublicClient } from "@emlak/db/public";
import {
  ogFonts,
  OG_SIZE,
  OG_HEADERS,
  brandOf,
  readableOn,
  safeImg,
} from "../../_shared";

// Branded agent share card for WhatsApp/Instagram link previews.
export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const origin = new URL(req.url).origin;
  const supabase = createPublicClient();
  const { data: agent } = await supabase
    .from("agents")
    .select(
      "full_name, agency_name, tagline, logo_url, brand_color, experience_years, cert_myk, cert_yetki, regions",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!agent) return new Response("not found", { status: 404 });

  const brand = brandOf(agent.brand_color);
  const onBrand = readableOn(brand);
  const logo = safeImg(agent.logo_url);
  const chips: string[] = [];
  if (agent.experience_years) chips.push(`${agent.experience_years}+ yıl deneyim`);
  if (agent.cert_myk) chips.push("MYK Belgeli");
  if (agent.cert_yetki) chips.push("Yetki Belgeli");
  if (agent.regions) chips.push(agent.regions);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: "#0c0d10",
          fontFamily: "Inter",
        }}
      >
        <div style={{ display: "flex", height: 14, backgroundColor: brand }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: 64,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo}
                width={140}
                height={140}
                style={{ borderRadius: 28, objectFit: "cover" }}
                alt=""
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  width: 140,
                  height: 140,
                  borderRadius: 28,
                  backgroundColor: brand,
                  color: onBrand,
                  fontSize: 72,
                  fontWeight: 700,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {(agent.full_name || "D").charAt(0).toUpperCase()}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", maxWidth: 800 }}>
              <div style={{ fontSize: 64, fontWeight: 700, color: "#f4f2ea", lineHeight: 1.05 }}>
                {agent.full_name || "Danışman"}
              </div>
              {agent.agency_name ? (
                <div style={{ fontSize: 32, color: "#a6a89f", marginTop: 6 }}>
                  {agent.agency_name}
                </div>
              ) : null}
              {agent.tagline ? (
                <div style={{ fontSize: 30, color: "#a6a89f", marginTop: 10 }}>
                  {agent.tagline}
                </div>
              ) : null}
            </div>
          </div>

          {chips.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 24 }}>
              {chips.slice(0, 4).map((c) => (
                <div
                  key={c}
                  style={{
                    display: "flex",
                    fontSize: 26,
                    color: "#f4f2ea",
                    backgroundColor: "#1c1f26",
                    border: "1px solid #2a2e37",
                    borderRadius: 999,
                    padding: "10px 22px",
                  }}
                >
                  {c}
                </div>
              ))}
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 24,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: brand,
                  color: onBrand,
                  fontSize: 26,
                  fontWeight: 700,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                e
              </div>
              <div style={{ display: "flex", gap: 8, fontSize: 30, fontWeight: 700 }}>
                <span style={{ color: "#f4f2ea" }}>emlak</span>
                <span style={{ color: brand }}>3B</span>
              </div>
            </div>
            <div style={{ fontSize: 26, color: "#6d7069" }}>gayrimenkul danışmanı</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await ogFonts(origin), headers: OG_HEADERS },
  );
}
