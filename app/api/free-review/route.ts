import { createHash, createHmac, randomUUID } from "node:crypto";
import { admin } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { getWorkspace } from "@/lib/workspace";
import { env } from "@/lib/env";

const id = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const response = (value: object, status = 200) =>
  Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status = 400) => response({ error }, status);

export async function POST(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Invalid request.", 403);
  if (Number(req.headers.get("content-length") || Infinity) > 8192)
    return fail("Request too large.", 413);
  const data = await req.json().catch(() => null);
  if (!data || typeof data !== "object") return fail("Invalid request.");
  const { action, token, secret, client, body } = data;
  const unavailable = () =>
    fail(
      "Shared reviews are temporarily unavailable. Please try again later.",
      503,
    );
  try {
    const db = admin();
    if (action === "create") {
      const url = typeof data.site === "string" ? URL.parse(data.site) : null;
      if (
        !url ||
        url.protocol !== "https:" ||
        !url.hostname.includes(".") ||
        url.username ||
        url.password ||
        url.href.length > 500
      )
        return fail("Enter a public HTTPS website address.");
      // The URL is only displayed as an external link. Never fetch it here.
      const ip =
        req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
        "local";
      const bucket = createHmac("sha256", env.supabaseServiceKey())
        .update(ip)
        .digest("hex");
      const key = randomUUID();
      const result = await db.rpc("new_free_review", {
        p_bucket: bucket,
        p_hash: hash(key),
        p_site: url.href,
      });
      if (result.error) return unavailable();
      return result.data
        ? response({ token: result.data, secret: key })
        : fail("Review limit reached. Try again in an hour.", 429);
    }
    if (typeof token !== "string" || !id.test(token))
      return fail("Invalid review link.");
    if (action === "keep") {
      if (
        typeof secret !== "string" ||
        !id.test(secret) ||
        typeof client !== "string" ||
        !client.trim() ||
        client.length > 120
      )
        return fail("Enter the client name in the original browser.");
      const { user } = await getUser();
      if (!user)
        return fail(
          "Sign in or create your account, then return to this tab.",
          401,
        );
      const ws = await getWorkspace();
      const result = await db.rpc("keep_free_review", {
        p_token: token,
        p_hash: hash(secret),
        p_owner: ws.ownerId,
        p_client: client.trim(),
      });
      if (result.error?.message.includes("project_limit"))
        return fail(
          "Your workspace has reached its active project limit.",
          409,
        );
      if (result.error) return unavailable();
      return result.data
        ? response({ project: result.data })
        : fail("This link has expired or belongs to another browser.", 403);
    }
    if (action === "comment") {
      if (typeof body !== "string" || !body.trim() || body.length > 600)
        return fail("Enter up to 600 characters.");
      const result = await db.rpc("note_free_review", {
        p_token: token,
        p_body: body.trim(),
      });
      if (result.error) return unavailable();
      if (!result.data)
        return fail("Review expired or all five comments are used.", 409);
    } else if (action !== "read") return fail("Invalid action.");
    const result = await db
      .from("free_reviews")
      .select("site,notes,expires_at")
      .eq("token", token)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (result.error) return unavailable();
    return result.data
      ? response(result.data)
      : fail("This review has expired or closed.", 404);
  } catch {
    return unavailable();
  }
}
