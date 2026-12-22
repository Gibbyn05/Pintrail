// node scripts/test-prompt-optimizer.mjs
import { build } from "esbuild";
import assert from "node:assert/strict";
import { test } from "node:test";

const bundled = await build({
  entryPoints: ["app/api/optimize-prompt/route.ts"],
  platform: "node",
  format: "esm",
  bundle: true,
  write: false,
});
const { POST } = await import(
  "data:text/javascript;base64," +
    Buffer.from(bundled.outputFiles[0].contents).toString("base64")
);
const run = (model, prompt) =>
  POST(
    new Request("https://example.org/api/optimize-prompt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, prompt }),
    }),
  );

test("empty drafts, invalid targets and oversized input stay off the gateway", async () => {
  for (const args of [
    ["chatgpt", " "],
    ["constructor", "test"],
    ["claude", "x".repeat(5001)],
  ])
    assert.equal((await run(...args)).status, 400);
});

test("model selection changes guidance, preserves the draft and never sends example data", async (t) => {
  process.env.AI_GATEWAY_API_KEY = "test-only";
  const seen = new Set();
  const draft =
    "Video-previewen er for stor. Demoen ser ut til å vises to ganger på siden.";
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://ai-gateway.vercel.sh/v1/chat/completions");
    const { messages } = JSON.parse(options.body);
    const input = JSON.parse(messages[1].content);
    assert.equal(input.draft, draft);
    assert.match(input.relevantGuidance.join(" "), /max-width/);
    assert.match(input.relevantGuidance.join(" "), /two instances/);
    assert.doesNotMatch(options.body, /local bakery/i);
    seen.add(messages[0].content);
    return Response.json({
      choices: [
        { finish_reason: "stop", message: { content: "Sample rewrite" } },
      ],
    });
  });
  for (const target of ["chatgpt", "claude", "gemini", "codex"]) {
    const response = await run(target, draft);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).prompt, "Sample rewrite");
  }
  assert.equal(seen.size, 4);
});

test("a gateway failure never returns the draft with boilerplate", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 503 }),
  );
  const response = await run("chatgpt", "Improve my draft");
  assert.equal(response.status, 503);
  assert.equal((await response.json()).prompt, undefined);
});
