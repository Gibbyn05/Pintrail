// Navn på prosjekter, kunder, arbeidsflater og mapper skal ikke kunne inneholde nedsettende ord.
// Listene er korte med vilje og lette å utvide: legg et ord i riktig liste under.
//
// - ANYWHERE: tydelig støtende ord som ikke står inni uskyldige ord. Sjekkes hvor som helst i navnet,
//   også med tall i stedet for bokstaver (f4gg0t), strekede/prikkede bokstaver (f.a.g.g.o.t) og gjentatte bokstaver.
// - WHOLE: kortere ord som også kan stå inni vanlige ord. Sjekkes bare som hele ord, med flertallsendelse.
//   Ord som er vanlige på norsk eller som navn er ikke med (fag, slutt, kike, gok, mongo …).
const ANYWHERE = ["faggot", "nigger", "tranny", "fuck"];
const WHOLE = [
  "faggy", "nigga", "chink", "cunt", "whore", "retard", "retarded", "shit", "pedo", "pedophile",
  "neger", "svarting", "hore", "fitte", "kuk", "pedofil",
];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i", "|": "i" };

// Små bokstaver uten aksenter (men æ, ø og å beholdes).
const plain = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// «faggot» → /f+a+g+g+o+t+/ : tåler ekstra bokstaver («faggggot»), men «niger» (landet) treffer ikke «nigger».
const loose = ANYWHERE.map((w) => new RegExp([...w].map((c) => `${c}+`).join("")));
const whole = new Set(WHOLE);

export function isBlockedName(text: string): boolean {
  if (!text) return false;
  const base = plain(text);
  // 1) Tydelige ord, hvor som helst. Tegn mellom bokstavene fjernes, men ikke mellomrom (ord limes ikke sammen).
  // Gjentatte tegn kortes ned til to først: regexene under er da lineære selv på lange, adverserielle input.
  const spelled = base
    .replace(/[0134578@$!|]/g, (c) => LEET[c] ?? c)
    .replace(/[._\-*'`]+/g, "")
    .replace(/(.)\1{2,}/g, "$1$1");
  if (loose.some((re) => re.test(spelled))) return true;
  // 2) Korte ord, bare som hele ord. Tall og tegn deler ordene («faggot12» → «faggot»).
  const words = base.split(/[^a-zæøå]+/).filter(Boolean);
  return words.some((w) => whole.has(w) || whole.has(w.replace(/(s|er|en|e)$/, "")));
}

// Første feltet som inneholder et blokkert ord, ellers null.
export function blockedField(fields: Record<string, string | null | undefined>): string | null {
  for (const [k, v] of Object.entries(fields)) if (v && isBlockedName(v)) return k;
  return null;
}

export const blockedNameMessage = (en: boolean) =>
  en ? "That name contains words we don't allow. Please choose another name." : "Navnet inneholder ord vi ikke tillater. Velg et annet navn.";
