import { NextResponse, type NextRequest } from "next/server";
import { clientProject, jsonError, touchClientActivity } from "@/lib/portal";
import { recordApproval } from "@/lib/approvals";

// Kunden godkjenner hele nettsiden (page_path = null) eller én side.
export async function POST(req: NextRequest, ctx: RouteContext<"/api/portal/[token]/approve">) {
  const { token } = await ctx.params;
  const project = await clientProject(token);
  if (!project) return jsonError(404, "Fant ikke prosjektet.");
  const body = await req.json().catch(() => ({}));
  const result = await recordApproval(project, {
    name: String(body.name ?? ""),
    pagePath: body.page_path ? String(body.page_path) : null,
    userAgent: req.headers.get("user-agent"),
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
  });
  if ("error" in result) return jsonError(400, result.error);
  await touchClientActivity(project.id);
  return NextResponse.json({ approval: result.approval });
}
