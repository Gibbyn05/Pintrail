import "server-only";
import { Resolver } from "node:dns/promises";
import disposableList from "@/lib/data/disposable-domains.json";

// Sjekker at en e-postadresse ser ekte ut før vi lager konto eller sender e-post til den:
// ikke tempmail/engangsadresse, ikke en åpenbar plassholder (test@, asdf@, example.com)
// og domenet må kunne ta imot e-post (MX-oppslag). Listen over engangsdomener
// oppdateres med `node scripts/disposable-domains.mjs`.

export type EmailProblem = "format" | "disposable" | "placeholder" | "no_mail";

const FORMAT = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
const DISPOSABLE = new Set(disposableList as string[]);

// Domener og toppdomener som bare brukes som eksempler eller til testing.
const RESERVED_TLDS = new Set(["test", "example", "invalid", "localhost", "local"]);
const PLACEHOLDER_DOMAINS = new Set([
  "example.com", "example.net", "example.org", "example.no",
  "test.com", "test.no", "test.net", "test.org", "testing.com",
  "domain.com", "yourdomain.com", "mydomain.com", "email.example",
  "hansenror.no", // plassholderen i skjemaet vårt
]);

// Lokaldelen (før @) etter at tall og skilletegn er fjernet.
const PLACEHOLDER_LOCAL = /^(?:(?:test(?:er|ing)?)+|(?:fake)+|(?:asdf)+|(?:qwer(?:ty|tz)?)+|foobar|dummy|noreply|donotreply|nobody|someone|null|none|(.)\1*)$/;

function isDisposable(domain: string): boolean {
  // Sjekk både domenet og overordnede domener (abc.mailinator.com → mailinator.com).
  const parts = domain.split(".");
  for (let i = 0; i < parts.length - 1; i++) if (DISPOSABLE.has(parts.slice(i).join("."))) return true;
  return false;
}

function isPlaceholder(local: string, domain: string): boolean {
  const tld = domain.slice(domain.lastIndexOf(".") + 1);
  if (RESERVED_TLDS.has(tld) || PLACEHOLDER_DOMAINS.has(domain)) return true;
  const core = local.replace(/\+.*$/, "").replace(/[\d._-]+/g, "");
  return core === "" || PLACEHOLDER_LOCAL.test(core);
}

const resolver = new Resolver({ timeout: 2500, tries: 2 });
const NOT_FOUND = new Set(["ENOTFOUND", "ENODATA", "NXDOMAIN"]);
const mailCache = new Map<string, boolean>();

// true = domenet tar imot e-post, false = det gjør det sikkert ikke,
// null = DNS svarte ikke (da slipper vi adressen gjennom i stedet for å stoppe ekte kunder).
async function acceptsMail(domain: string): Promise<boolean | null> {
  const cached = mailCache.get(domain);
  if (cached !== undefined) return cached;
  let result: boolean | null;
  try {
    const mx = await resolver.resolveMx(domain);
    // «Null MX» (RFC 7505) betyr at domenet uttrykkelig ikke tar imot e-post.
    result = mx.some((r) => r.exchange && r.exchange !== ".");
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code ?? "";
    if (code === "ENOTFOUND") result = false;
    else if (code === "ENODATA") result = await hasAddress(domain); // uten MX leveres e-post til A/AAAA (RFC 5321)
    else result = null;
    if (result === null) console.warn(`[emailCheck] DNS-oppslag for ${domain} feilet (${code}), slipper adressen gjennom.`);
  }
  if (result !== null) {
    if (mailCache.size > 2000) mailCache.clear();
    mailCache.set(domain, result);
  }
  return result;
}

async function hasAddress(domain: string): Promise<boolean | null> {
  for (const lookup of [() => resolver.resolve4(domain), () => resolver.resolve6(domain)]) {
    try {
      if ((await lookup()).length) return true;
    } catch (e) {
      if (!NOT_FOUND.has((e as NodeJS.ErrnoException).code ?? "")) return null;
    }
  }
  return false;
}

// placeholders: false ved registrering (adressen bekreftes uansett med kode),
// true for kundeadresser som selgeren skriver inn.
export async function emailProblem(address: string, { placeholders = true } = {}): Promise<EmailProblem | null> {
  const email = address.trim().toLowerCase();
  if (!FORMAT.test(email)) return "format";
  const at = email.lastIndexOf("@");
  const local = email.slice(0, at);
  const domain = email.slice(at + 1).replace(/\.$/, "");
  if (isDisposable(domain)) return "disposable";
  if (placeholders && isPlaceholder(local, domain)) return "placeholder";
  if ((await acceptsMail(domain)) === false) return "no_mail";
  return null;
}

// Første adresse i lista som ikke holder, med grunnen.
export async function firstBadEmail(list: string[]): Promise<{ email: string; problem: EmailProblem } | null> {
  const problems = await Promise.all(list.map((email) => emailProblem(email)));
  const i = problems.findIndex(Boolean);
  return i === -1 ? null : { email: list[i], problem: problems[i]! };
}

// Åpenbare plassholdernavn på kunden: «Test», «Tester tester», «asdf», «xxx».
const PLACEHOLDER_WORDS = /^(?:(?:test(?:er|ing)?)+|fake|asdf+|qwer(?:ty|tz)?|foobar|dummy|lorem|ipsum|(.)\1*)$/;
export function isPlaceholderName(name: string): boolean {
  const words = name.toLowerCase().replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter(Boolean);
  return words.length === 0 || words.every((w) => PLACEHOLDER_WORDS.test(w));
}
