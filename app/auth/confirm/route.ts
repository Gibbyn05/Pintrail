import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Bekreftelseslenken fra registrerings-e-posten lander her.
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const supabase = await createClient();

  let ok = false;
  if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;

  const to = url.clone();
  to.search = "";
  const next = url.searchParams.get("next") ?? "";
  if (ok) {
    const dest = /^(\/invitasjon\/[a-z0-9]+|\/dashboard\/kjop\?plan=(solo|byra)&period=(month|year))$/.test(next) ? next : "/dashboard";
    const [path, query] = dest.split("?");
    to.pathname = path;
    to.search = query ? `?${query}` : "";
  } else to.pathname = "/login";
  if (!ok) to.searchParams.set("feil", "lenke");
  return NextResponse.redirect(to);
}
