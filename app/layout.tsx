import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { getUiLang } from "@/lib/uiLang";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600"], variable: "--f-display" });
const body = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://pintrail.io"),
  title: { default: "Pintrail", template: "%s · Pintrail" },
  description: "Kundeportalen for webfrilansere.",
  applicationName: "Pintrail",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/brand/icon.png", type: "image/png", sizes: "512x512" }],
    apple: "/brand/icon.png",
  },
  manifest: "/manifest.webmanifest",
  openGraph: { siteName: "Pintrail", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Pintrail" }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  // Appsidene (innlogging, dashbord, kundeportaler) skal ikke inn i søk. Landingssidene er statiske og styres av robots.txt.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#000000" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getUiLang();
  return (
    <html lang={lang} className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
