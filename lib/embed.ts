import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { projectByToken } from "./data";

// Skriptet kjører på kundens testside (et annet domene). Vi bruker «enkle» forespørsler
// (GET og POST med text/plain), så nettleseren ikke trenger forhåndssjekk.
export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "no-store",
};

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: CORS });
export const fail = (status: number, error: string) => json({ error }, status);
export const preflight = () => new NextResponse(null, { status: 204, headers: CORS });

export async function readBody(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const text = await req.text();
    if (text.length > 3_000_000) return {};
    return JSON.parse(text);
  } catch {
    return {};
  }
}

// Tokenet bestemmer rollen; embed_key må stemme med prosjektet skriptet er lagt inn for.
export async function embedAuth(token: unknown, key: unknown) {
  if (typeof token !== "string" || typeof key !== "string") return null;
  const found = await projectByToken(token);
  if (!found || found.project.embed_key !== key || found.project.status !== "active") return null;
  return found;
}
