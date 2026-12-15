import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { admin } from "./supabase/admin";

// Innlogging til passordbeskyttede testsider (HTTP-innlogging). Passordet lagres kryptert
// (AES-256-GCM) i en tabell bare serveren kan lese, og sendes aldri tilbake til nettleseren.
function key() {
  const secret = process.env.PINTRAIL_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("Mangler hemmelighet for kryptering.");
  return createHash("sha256").update(`pintrail:secrets:${secret}`).digest();
}

export function encrypt(text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64")).join(".");
}

export function decrypt(value: string) {
  try {
    const [iv, tag, enc] = value.split(".").map((x) => Buffer.from(x, "base64"));
    const d = createDecipheriv("aes-256-gcm", key(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

// «Authorization»-linjen for testsiden, eller null hvis prosjektet ikke har innlogging.
export async function stagingAuthHeader(projectId: string) {
  const { data, error } = await admin().from("project_secrets").select("staging_user, staging_pass").eq("project_id", projectId).maybeSingle();
  if (error || !data?.staging_user || !data.staging_pass) return null;
  const pass = decrypt(data.staging_pass);
  if (pass === null) return null;
  return `Basic ${Buffer.from(`${data.staging_user}:${pass}`, "utf8").toString("base64")}`;
}

// Brukernavnet (aldri passordet) til visning i innstillingene.
export async function stagingAuthUser(projectId: string) {
  const { data, error } = await admin().from("project_secrets").select("staging_user, staging_pass").eq("project_id", projectId).maybeSingle();
  if (error || !data?.staging_user || !data.staging_pass) return null;
  return data.staging_user as string;
}

export async function saveStagingAuth(projectId: string, user: string, pass: string | null) {
  const db = admin();
  if (pass === null) {
    // Nytt brukernavn, samme passord
    const { data } = await db.from("project_secrets").select("staging_pass").eq("project_id", projectId).maybeSingle();
    if (!data?.staging_pass) return { error: "pass" as const };
    const { error } = await db.from("project_secrets").update({ staging_user: user, updated_at: new Date().toISOString() }).eq("project_id", projectId);
    return error ? { error: "db" as const } : {};
  }
  const { error } = await db.from("project_secrets").upsert({ project_id: projectId, staging_user: user, staging_pass: encrypt(pass), updated_at: new Date().toISOString() });
  return error ? { error: "db" as const } : {};
}

export async function clearStagingAuth(projectId: string) {
  await admin().from("project_secrets").delete().eq("project_id", projectId);
}
