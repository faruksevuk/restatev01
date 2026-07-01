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
};

export default nextConfig;
