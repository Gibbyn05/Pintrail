import { spawn } from "node:child_process";
import {
  localRewrite,
  instructions,
  rewriteRequest,
  targets,
  type Target,
} from "@/lib/promptOptimizer";

export const maxDuration = 45;

// Bound bursts per running instance. Set a project budget at the gateway as well.
const counts = new Map<string, number>();
let minute = 0;
let total = 0;
function limited(request: Request) {
  const window = Math.floor(Date.now() / 60000);
  if (minute !== window) {
    counts.clear();
    total = 0;
    minute = window;
  }
  const key = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for") || "unknown"
    : "local";
  const n = counts.get(key) ?? 0;
  if (n >= 8 || total >= 45) return true;
  counts.set(key, n + 1);
  total++;
  return false;
}

function onDevice(message: string, signal: AbortSignal) {
  return new Promise<string>((resolve, reject) => {
    const child = spawn("swift", ["scripts/local-prompt.swift"], {
      signal,
      timeout: 40000,
      env: {
        NODE_ENV: process.env.NODE_ENV,
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        TMPDIR: process.env.TMPDIR,
      },
    });
    let result = "";
    child.stdout.setEncoding("utf8").on("data", (part: string) => {
      result += part;
    });
    child.on("error", reject);
    child.stdin.on("error", reject);
    child.on("close", (status) =>
      status === 0
        ? resolve(result.trim())
        : reject(new Error("Local model unavailable")),
    );
    child.stdin.end(JSON.stringify({ draft: message }));
  });
}

function reply(error: string, status: number) {
  return Response.json(
    { error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return reply("Invalid request.", 403);
  if (Number(request.headers.get("content-length") ?? 0) > 32000)
    return reply("The draft is too long.", 413);
  const data = await request.json().catch(() => null);
  const draft = typeof data?.prompt === "string" ? data.prompt.trim() : "";
  if (
    !draft ||
    draft.length > 5000 ||
    typeof data.model !== "string" ||
    !Object.hasOwn(targets, data.model)
  )
    return reply("Select a model and enter up to 5,000 characters.", 400);
  if (limited(request))
    return reply("Too many requests. Try again in a minute.", 429);
  const target = data.model as Target;
  const system = instructions(target);
  const message = rewriteRequest(draft);
  const key =
    process.env.AI_GATEWAY_API_KEY ||
    (process.env.VERCEL
      ? request.headers.get("x-vercel-oidc-token")
      : process.env.VERCEL_OIDC_TOKEN);
  let result = "";
  try {
    if (key) {
      const response = await fetch(
        "https://ai-gateway.vercel.sh/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + key,
          },
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(38000)]),
          body: JSON.stringify({
            model: "openai/gpt-4.1-mini",
            temperature: 0.25,
            max_tokens: 2000,
            messages: [
              { role: "system", content: system },
              { role: "user", content: message },
            ],
          }),
        },
      );
      if (!response.ok)
        return reply(
          "The optimization service is unavailable. Try again later.",
          503,
        );
      const choice = (await response.json()).choices?.[0];
      if (choice?.finish_reason === "stop")
        result = choice.message.content.trim();
    } else if (
      process.env.NODE_ENV === "development" &&
      process.platform === "darwin"
    ) {
      const reply = JSON.parse(await onDevice(draft, request.signal));
      result = localRewrite(draft, target, reply.tasks);
    } else return reply("The optimization service is not configured.", 503);
    if (!result || result === draft)
      return reply(
        "Could not produce a complete rewrite. Try a shorter or more specific draft.",
        422,
      );
    return Response.json(
      { prompt: result },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return reply(
      "Could not rewrite this prompt. Try a shorter draft or try again later.",
      503,
    );
  }
}
