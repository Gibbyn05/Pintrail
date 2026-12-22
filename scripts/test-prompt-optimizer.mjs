// node scripts/test-prompt-optimizer.mjs
import { build } from "esbuild";
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const bundled = await build({
  entryPoints: ["app/api/optimize-prompt/route.ts"],
  platform: "node",
  format: "esm",
  bundle: true,
  write: false,
  plugins: [
    {
      name: "stubs",
      setup(b) {
        b.onResolve(
          { filter: /^(botid\/server|@\/lib\/supabase\/(admin|server))$/ },
          (a) => ({ path: a.path, namespace: "stub" }),
        );
        b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
          contents:
            "export const checkBotId = () => globalThis.stub.bot(); export const admin = () => globalThis.stub.db; export const getUser = async () => ({ user: globalThis.user ?? null });",
        }));
      },
    },
  ],
});
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-secret";
process.env.AI_GATEWAY_API_KEY = "test-only";
let buckets, returned;
const quota = (data, error = null) => ({
  bot: async () => ({ isBot: false }),
  db: {
    rpc: async (name, args) => {
      buckets.push(args);
      return { data, error };
    },
    from: () => ({
      delete: () => ({
        eq: async (_, id) => (returned.push(id), { error: null }),
      }),
    }),
  },
});
beforeEach(() => {
  buckets = [];
  returned = [];
  globalThis.user = null;
  delete process.env.PROMPT_UNLIMITED_USER_IDS;
  globalThis.stub = quota({ status: "ok", id: "use-1", left: 6 });
});
const { POST } = await import(
  "data:text/javascript;base64," +
    Buffer.from(bundled.outputFiles[0].contents).toString("base64")
);
const run = (model, prompt, ip = "203.0.113.9") =>
  POST(
    new Request("https://example.org/api/optimize-prompt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(ip && { "x-vercel-forwarded-for": ip }),
      },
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
  assert.deepEqual(returned, ["use-1"], "a failed call does not use a prompt");
});

test("bots, exhausted quotas and unavailable limits never reach the paid model", async (t) => {
  const paid = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("must not be called");
  });
  t.mock.method(console, "error", () => {});
  globalThis.stub.bot = async () => ({ isBot: true });
  assert.equal((await run("chatgpt", "Draft")).status, 403);
  assert.equal(buckets.length, 0, "bots do not use up a visitor's quota");

  globalThis.stub = quota({ status: "weekly", next: "2026-12-29T10:00:00Z" });
  const weekly = await run("chatgpt", "Draft");
  assert.equal(weekly.status, 429);
  assert.match(
    (await weekly.json()).error,
    /7 free prompts.*Tuesday, December 29/,
  );
  assert.equal(buckets[0].p_weekly, 7);

  globalThis.stub = quota({ status: "busy" });
  assert.equal((await run("chatgpt", "Draft")).status, 429);
  globalThis.stub = quota(null, { message: "down" });
  assert.equal((await run("chatgpt", "Draft")).status, 503);
  globalThis.stub.bot = async () => {
    throw new Error("botid down");
  };
  assert.equal((await run("chatgpt", "Draft")).status, 503);
  globalThis.stub = quota({ status: "ok", id: "x", left: 1 });
  assert.equal((await run("chatgpt", "Draft", null)).status, 403);
  assert.equal(paid.mock.callCount(), 0);
});

test("one IPv6 network shares a quota and addresses are never stored", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 503 }),
  );
  for (const ip of [
    "2001:db8:1:2::1",
    "2001:0db8:0001:0002:ffff:1:2:3",
    "2001:db8:1:3::1",
    "203.0.113.9",
    "::ffff:203.0.113.9",
  ])
    await run("chatgpt", "Draft", ip);
  const b = buckets.map((x) => x.p_bucket);
  assert.equal(b[0], b[1]);
  assert.notEqual(b[0], b[2]);
  assert.equal(b[3], b[4]);
  assert.match(b[0], /^[a-f0-9]{64}$/);
});

test("only a listed, signed-in account skips the limits", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      choices: [{ finish_reason: "stop", message: { content: "Rewrite" } }],
    }),
  );
  globalThis.stub = quota({ status: "weekly", next: "2026-12-29T10:00:00Z" });
  globalThis.user = { id: "owner-id" };
  assert.equal((await run("chatgpt", "Draft")).status, 429, "empty list");
  process.env.PROMPT_UNLIMITED_USER_IDS = "owner-id";
  const owner = await run("chatgpt", "Draft");
  assert.equal(owner.status, 200);
  assert.equal((await owner.json()).left, undefined);
  assert.equal(buckets.length, 1, "the owner does not use anyone's quota");
  globalThis.user = { id: "someone-else" };
  assert.equal((await run("chatgpt", "Draft")).status, 429);
  globalThis.user = null;
  assert.equal((await run("chatgpt", "Draft")).status, 429);
});
