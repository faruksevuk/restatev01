import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Internal workspace packages ship raw TS — Next transpiles them.
  transpilePackages: ["@emlak/db", "@emlak/schemas", "@emlak/ui", "@emlak/viewer"],
  reactStrictMode: true,
};

export default nextConfig;
