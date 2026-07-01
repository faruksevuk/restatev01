import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Internal workspace packages ship raw TS — Next transpiles them.
  transpilePackages: ["@emlak/db", "@emlak/schemas", "@emlak/ui", "@emlak/viewer"],
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "nulcltqeicgxoszsqjcm.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    const secure = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
    ];
    return [
      // Global safe headers. Note: no global X-Frame-Options so /embed stays
      // frameable by third-party sites (FR-9).
      { source: "/:path*", headers: secure },
      // Panel is same-origin only (clickjacking protection).
      {
        source:
          "/(dashboard|properties|leads|appointments|analytics|feasibility|settings)/:path*",
        headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }],
      },
      // Explicitly allow the tour widget to be embedded anywhere.
      {
        source: "/embed/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors *" },
        ],
      },
    ];
  },
};

export default nextConfig;
