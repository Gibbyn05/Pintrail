import { spawn } from "node:child_process";
import { checkBotId } from "botid/server";
import {
  hasUnlimitedPrompts,
  returnPrompt,
  takePrompt,
  WEEKLY_PROMPTS,
} from "@/lib/promptQuota";
import {
  localRewrite,
  instructions,
  rewriteRequest,
  targets,
  type Target,
} from "@/lib/promptOptimizer";

export const maxDuration = 45;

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
  // Local development uses the on-device model, which has no cost to protect.
  let use: { id: string; left: number } | undefined;
  if (process.env.NODE_ENV !== "development") {
    try {
      if (!(await hasUnlimitedPrompts())) {
        if ((await checkBotId()).isBot)
          return reply(
            "We could not confirm that this request came from a person. Reload the page and try again.",
            403,
          );
        const ip = request.headers
          .get("x-vercel-forwarded-for")
          ?.split(",")[0]
          .trim();
        if (!ip) return reply("Invalid request.", 403);
        const quota = await takePrompt(ip);
        if (quota.status === "weekly")
          return reply(
            `You have used your ${WEEKLY_PROMPTS} free prompts this week. Your next one is available ${new Date(
              quota.next,
            ).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            })}.`,
            429,
          );
        if (quota.status === "busy")
          return reply(
            "The optimizer has reached its daily limit. Try again tomorrow.",
            429,
          );
        use = quota;
      }
    } catch (error) {
      // Never call the paid model when the limits cannot be checked.
      console.error("optimize-prompt limits:", error);
      return reply(
        "The optimization service is unavailable. Try again later.",
        503,
      );
    }
  }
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
      if (!response.ok) {
        // Nothing was generated, so the visitor keeps this prompt.
        if (use) await returnPrompt(use.id);
        return reply(
          "The optimization service is unavailable. Try again later.",
          503,
        );
      }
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
      { prompt: result, left: use?.left },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return reply(
      "Could not rewrite this prompt. Try a shorter draft or try again later.",
      503,
    );
  }
}
