import { NextResponse, type NextRequest } from "next/server";
import { UI_COOKIE } from "@/lib/ui";

// Bytter språk i appen: /lang?to=en&next=/dashboard
export function GET(req: NextRequest) {
  const to = req.nextUrl.searchParams.get("to") === "en" ? "en" : "nb";
  const raw = req.nextUrl.searchParams.get("next") || "/dashboard";
  const next = raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") ? raw : "/dashboard";
  const res = NextResponse.redirect(new URL(next, req.nextUrl.origin), 303);
  res.cookies.set(UI_COOKIE, to, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", secure: req.nextUrl.protocol === "https:" });
  return res;
}
