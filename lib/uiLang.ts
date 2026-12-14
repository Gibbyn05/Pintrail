import "server-only";
import { cookies } from "next/headers";
import type { Lang } from "./types";
import { ui, UI_COOKIE } from "./ui";

// Språket selgeren har valgt for appen (lagres i en informasjonskapsel). Norsk er standard.
export async function getUiLang(): Promise<Lang> {
  const v = (await cookies()).get(UI_COOKIE)?.value;
  return v === "en" ? "en" : "nb";
}

export async function getUi() {
  const lang = await getUiLang();
  return { lang, tr: ui(lang) };
}
