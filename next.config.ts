import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Landingssiden er statisk HTML i public/: engelsk er standard på rot, norsk ligger under /no.
  // Undersidene lages av scripts/landing-pages.mjs.
  async redirects() {
    const nb = ["slik-virker-det", "funksjoner", "pris", "sporsmal", "personvern", "vilkar", "databehandleravtale"];
    const en = ["how-it-works", "features", "pricing", "faq", "privacy", "terms", "dpa"];
    return [
      // Gamle engelske adresser (/en/...) er nå selve rotadressene.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/", destination: "/", permanent: true },
      { source: "/en/index.html", destination: "/", permanent: true },
      ...en.flatMap((p) => [
        { source: `/en/${p}`, destination: `/${p}`, permanent: true },
        { source: `/en/${p}.html`, destination: `/${p}`, permanent: true },
      ]),
      // Gamle norske adresser på roten flyttet til /no/...
      ...nb.flatMap((p) => [
        { source: `/${p}`, destination: `/no/${p}`, permanent: true },
        { source: `/${p}.html`, destination: `/no/${p}`, permanent: true },
      ]),
    ];
  },
  async rewrites() {
    return { beforeFiles: [
        { source: "/", destination: "/index.html" },
        { source: "/no", destination: "/no/index.html" },
        { source: "/no/", destination: "/no/index.html" },
        ...[
          "for-webflow-designers",
          "for-framer-designers",
          "for-wordpress-agencies",
          "for-freelance-web-designers",
          "website-feedback-tool",
          "client-approval-software",
          "website-sign-off-form-generator",
        ].map((slug) => ({ source: `/${slug}`, destination: `/${slug}.html` })),
        // Bloggen lages av scripts/blog.mjs
        { source: "/blog", destination: "/blog.html" },
        { source: "/blog/:slug", destination: "/blog/:slug.html" },
        { source: "/no/blogg", destination: "/no/blogg.html" },
        { source: "/no/blogg/:slug", destination: "/no/blogg/:slug.html" },
        ...["how-it-works", "features", "pricing", "faq", "privacy", "terms", "dpa", "no/vilkar", "no/databehandleravtale", "no/slik-virker-det", "no/funksjoner", "no/pris", "no/sporsmal", "no/personvern", "demo/bakeri", "demo/bakery"].map((p) => ({ source: `/${p}`, destination: `/${p}.html` })),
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
