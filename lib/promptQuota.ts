import { createHmac } from "node:crypto";
import { isIPv6 } from "node:net";
import { admin } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { env } from "@/lib/env";

export const WEEKLY_PROMPTS = 7;
// Ceiling for all visitors together, so the AI cost per day is bounded.
const DAILY_TOTAL = 200;

type Quota =
  | { status: "ok"; id: string; left: number }
  | { status: "weekly"; next: string }
  | { status: "busy" };

// One home or phone usually controls a whole IPv6 /64, so count that as one visitor.
export function network(ip: string) {
  if (!isIPv6(ip)) return ip;
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  const [head, tail] = ip.toLowerCase().split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const groups =
    tail === undefined
      ? start
      : [
          ...start,
          ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"),
          ...end,
        ];
  return (
    groups
      .slice(0, 4)
      .map((g) => parseInt(g, 16).toString(16))
      .join(":") + "::/64"
  );
}

// Signed-in accounts listed in PROMPT_UNLIMITED_USER_IDS. getUser verifies the session.
export async function hasUnlimitedPrompts() {
  const ids = env.unlimitedPromptIds();
  if (!ids.length) return false;
  const { user } = await getUser();
  return !!user && ids.includes(user.id.toLowerCase());
}

export async function takePrompt(ip: string): Promise<Quota> {
  const bucket = createHmac("sha256", env.supabaseServiceKey())
    .update("prompt:" + network(ip))
    .digest("hex");
  const { data, error } = await admin().rpc("take_prompt", {
    p_bucket: bucket,
    p_weekly: WEEKLY_PROMPTS,
    p_daily_total: DAILY_TOTAL,
  });
  if (error) throw new Error("take_prompt: " + error.message);
  return data;
}

export async function returnPrompt(id: string) {
  const { error } = await admin().from("prompt_uses").delete().eq("id", id);
  if (error) console.error("returnPrompt:", error.message);
}
