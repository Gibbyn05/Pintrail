import { env } from "@/lib/env";

// Faneikon for sider som er laget som ren HTML (kommentarvisning, filgjennomgang, feilsider).
// Adressene er absolutte mot Pintrail, så ikonet vises også på visningsdomenet og kundens eget domene.
// Samme ikoner som rotoppsettet (app/layout.tsx), alltid Pintrail-ikonet.
export function faviconTags() {
  const base = env.appUrl();
  return `<link rel="icon" href="${base}/favicon.svg" type="image/svg+xml"><link rel="icon" href="${base}/brand/icon.png" type="image/png" sizes="512x512"><link rel="apple-touch-icon" href="${base}/brand/icon.png">`;
}
