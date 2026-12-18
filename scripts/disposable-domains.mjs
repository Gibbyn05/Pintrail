// Henter den åpne listen over engangs-e-postdomener (tempmail o.l.) og lagrer den i
// lib/data/disposable-domains.json. Kjør på nytt av og til for å få med nye domener:
//   node scripts/disposable-domains.mjs
// Domener vi har sett selv og som ikke står på listen, legges i EXTRA under.
import { writeFileSync, mkdirSync } from "node:fs";

const SOURCE = "https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/main/disposable_email_blocklist.conf";
const EXTRA = ["olive.edu.pl"];

const res = await fetch(SOURCE);
if (!res.ok) throw new Error(`Klarte ikke å hente listen: ${res.status} ${res.statusText}`);
const text = await res.text();
const domains = [...new Set([...text.split("\n"), ...EXTRA].map((x) => x.trim().toLowerCase()).filter((x) => x && !x.startsWith("#")))].sort();
if (domains.length < 1000) throw new Error(`Listen ser for kort ut (${domains.length} domener), lagrer ikke.`);

mkdirSync(new URL("../lib/data/", import.meta.url), { recursive: true });
writeFileSync(new URL("../lib/data/disposable-domains.json", import.meta.url), JSON.stringify(domains) + "\n");
console.log(`Lagret ${domains.length} domener.`);
