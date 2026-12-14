// Kommentarvisningen: kundens side vist via Pintrail på /v/<token>/<sti>.
// Ingenting trenger å ligge på den ekte nettsiden.

// Samme nettsted, med eller uten www.
export function sameSite(a: URL, b: URL) {
  const host = (h: string) => h.toLowerCase().replace(/^www\./, "");
  return host(a.hostname) === host(b.hostname);
}

// Lenke inn i visningen for en side på kundens nettsted.
// `page` kan være en full adresse (fra en lapp) eller en sti.
export function viewerUrl(app: string, token: string, staging: string | null, page?: string | null, note?: string) {
  if (!staging) return null;
  let target: URL;
  try {
    const base = new URL(staging);
    target = page ? new URL(page, base) : base;
    if (!sameSite(target, base)) target = base;
  } catch {
    return null;
  }
  const out = new URL(`${app}/v/${token}${target.pathname}`);
  out.search = target.search;
  out.searchParams.delete("pintrail");
  out.searchParams.delete("pintrail_note");
  if (note) out.searchParams.set("pintrail_note", note);
  return out.toString();
}
