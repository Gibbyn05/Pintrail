import { env } from "@/lib/env";

// Faneikon for sider som er laget som ren HTML (kommentarvisning, filgjennomgang, feilsider).
// Adressene er absolutte mot Pintrail, så ikonet vises også på visningsdomenet og kundens eget domene.
// Har selgeren lastet opp logo (Solo/Byrå), brukes den i stedet.
export function faviconTags(logo?: string | null) {
  const base = env.appUrl();
  const l = logo ? logo.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") : null;
  if (l) return `<link rel="icon" href="${l}"><link rel="apple-touch-icon" href="${l}">`;
  return `<link rel="icon" href="${base}/favicon.svg" type="image/svg+xml"><link rel="icon" href="${base}/brand/icon.png" type="image/png" sizes="512x512"><link rel="apple-touch-icon" href="${base}/brand/icon.png">`;
}
