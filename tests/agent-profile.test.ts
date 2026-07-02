import { describe, it, expect } from "vitest";
import { agentProfileInput } from "@emlak/schemas";

describe("agentProfileInput — brand & credibility profile", () => {
  it("parses a minimal profile (only full_name) with cert defaults false", () => {
    const r = agentProfileInput.parse({ full_name: "Ada Demir" });
    expect(r.cert_myk).toBe(false);
    expect(r.cert_yetki).toBe(false);
  });

  it("accepts a full branded profile", () => {
    const r = agentProfileInput.parse({
      full_name: "Ada Demir",
      whatsapp: "+90 532 000 00 00",
      brand_color: "#1e88e5",
      logo_url: "https://x.supabase.co/storage/v1/object/public/agent-logos/a/b.png",
      tagline: "Anadolu Yakası uzmanı",
      instagram: "ada.emlak",
      regions: "Kadıköy, Ataşehir",
      experience_years: 10,
      cert_myk: true,
      cert_yetki: true,
    });
    expect(r.experience_years).toBe(10);
    expect(r.cert_myk).toBe(true);
    expect(r.brand_color).toBe("#1e88e5");
  });

  it("rejects a non-hex brand color", () => {
    expect(agentProfileInput.safeParse({ full_name: "Ada", brand_color: "blue" }).success).toBe(false);
  });

  it("rejects a logo_url outside our storage host (SSRF guard)", () => {
    for (const bad of [
      "http://169.254.169.254/latest/meta-data/",
      "http://internal-service:8080/",
      "https://evil.com/x.png",
      "https://x.supabase.co.evil.com/storage/v1/object/public/a.png",
    ]) {
      expect(agentProfileInput.safeParse({ full_name: "Ada", logo_url: bad }).success).toBe(false);
    }
    expect(
      agentProfileInput.safeParse({
        full_name: "Ada",
        logo_url: "https://ref.supabase.co/storage/v1/object/public/agent-logos/a/b.png",
      }).success,
    ).toBe(true);
  });

  it("coerces experience_years from a string and rejects out-of-range", () => {
    expect(agentProfileInput.parse({ full_name: "Ada", experience_years: "8" }).experience_years).toBe(8);
    expect(agentProfileInput.safeParse({ full_name: "Ada", experience_years: 500 }).success).toBe(false);
  });

  it("requires a full_name of at least 2 chars", () => {
    expect(agentProfileInput.safeParse({ full_name: "A" }).success).toBe(false);
  });
});
