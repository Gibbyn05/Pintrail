import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Holder Supabase-økten fersk og stenger dashbordet for de som ikke er logget inn.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Visningsdomenet (view.pintrail.io) viser bare kommentarvisningen. Alt annet hører til hoveddomenet.
  const viewer = host(process.env.VIEWER_URL);
  const app = host(process.env.NEXT_PUBLIC_APP_URL);
  if (viewer && app && viewer !== app && reqHost(request) === viewer) {
    if (path.startsWith("/v/") || path === "/sunrise-bakery" || path === "/sunrise-bakery/" || path === "/p.js") return NextResponse.next();
    // Adresser sidens egne skript har laget (søk, skjema): tilbake inn i visningen av prosjektet.
    const t = request.cookies.get("pt_view")?.value;
    if (t && /^[a-z0-9]{6,64}$/i.test(t)) {
      const to = new URL(`/v/${t}${path}${request.nextUrl.search}`, request.nextUrl);
      to.host = viewer;
      return NextResponse.redirect(to, request.method === "GET" || request.method === "HEAD" ? 302 : 307);
    }
    return NextResponse.redirect(new URL(path + request.nextUrl.search, process.env.NEXT_PUBLIC_APP_URL), 308);
  }
  // Eget domene (Byrå): bare kundeportalen vises der. Siden selv sjekker at domenet hører til prosjektet.
  const h = reqHost(request).replace(/:\d+$/, "");
  if (app && h && h !== app && h !== `www.${app}` && h !== viewer && !h.endsWith(".vercel.app") && !/^(localhost|127\.0\.0\.1)$/.test(h)) {
    if (/^\/(k\/|api\/portal\/|_next\/|brand\/|favicon)/.test(path)) return NextResponse.next();
    return NextResponse.redirect(new URL(path === "/" ? "/" : path + request.nextUrl.search, process.env.NEXT_PUBLIC_APP_URL), 307);
  }
  if (!/^\/(dashboard|betalt|invitasjon|login|signup|auth|admin)(\/|$)/.test(path)) return NextResponse.next();

  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const loggedIn = !!data?.claims;

  if (!loggedIn && (path.startsWith("/dashboard") || path.startsWith("/betalt"))) {
    const to = request.nextUrl.clone();
    // Fra «Velg Solo/Byrå» på prissiden: ny kunde starter med å opprette konto
    to.pathname = path.startsWith("/dashboard/kjop") ? "/signup" : "/login";
    to.search = `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(to);
  }
  if (loggedIn && (path === "/login" || path === "/signup")) {
    const to = request.nextUrl.clone();
    to.pathname = "/dashboard";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return response;
}

function reqHost(r: NextRequest) {
  return (r.headers.get("x-forwarded-host") || r.headers.get("host") || r.nextUrl.host).split(",")[0].trim().toLowerCase();
}

function host(u: string | undefined) {
  try { return u ? new URL(u).host : null; } catch { return null; }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
