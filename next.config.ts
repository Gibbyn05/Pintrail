import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Landingssiden er statisk HTML i public/
  async rewrites() {
    return { beforeFiles: [
        { source: "/", destination: "/index.html" },
        { source: "/personvern", destination: "/personvern.html" },
        { source: "/en", destination: "/en/index.html" },
        { source: "/en/", destination: "/en/index.html" },
        { source: "/en/privacy", destination: "/en/privacy.html" },
      ], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        // Kommentarskriptet lastes fra kundens testside
        source: "/p.js",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=300, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
  serverExternalPackages: ["pdf-lib"],
  // Kommentarvisningen (/v/…) speiler kundens adresser nøyaktig, også avsluttende skråstrek.
  skipTrailingSlashRedirect: true,
  // Logoopplasting går via en serverhandling
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
};

export default nextConfig;
