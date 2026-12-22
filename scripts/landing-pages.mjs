// Lager egne sider for hvert punkt i menyen på landingssiden (/funksjoner, /pris …),
// bygget av de samme seksjonene som forsiden. Kjør etter endringer i public/index.html (engelsk, standard)
// eller public/no/index.html (norsk):  node scripts/landing-pages.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const SITE = "https://pintrail.io";
// Hver side: adresse på norsk og engelsk, seksjonene den viser, og tittel/beskrivelse.
const PAGES = [
  { anchor: "lopet", nb: "/no/slik-virker-det", en: "/how-it-works", sections: ["problem", "video", "trail"],
    title: { nb: "Slik virker Pintrail", en: "How Pintrail works" },
    desc: { nb: "Fra «send meg tekstene» til «godkjent» på samme lenke. Kunden logger aldri inn.", en: "From “send me the copy” to “approved” on one link. Your client never logs in." } },
  { anchor: "funksjoner", nb: "/no/funksjoner", en: "/features", sections: ["features", "noaccount"],
    title: { nb: "Funksjoner", en: "Features" },
    desc: { nb: "Innhold, kommentarer rett på nettsiden, endringsrunder og formell godkjenning – laget for webfrilansere.", en: "Content, comments right on the website, revision rounds and formal approval – made for freelance web designers." } },
  { anchor: "pris", nb: "/no/pris", en: "/pricing", sections: ["pricing"],
    title: { nb: "Pris", en: "Pricing" },
    desc: { nb: "Solo og Byrå. Grensen går på aktive prosjekter, aldri på kommentarer. Spar 20 % med årlig betaling.", en: "Solo and Agency. The limit is on active projects, never on comments. Save 20% when billed yearly." } },
  { anchor: "sporsmal", nb: "/no/sporsmal", en: "/faq", sections: ["faq"],
    title: { nb: "Spørsmål", en: "FAQ" },
    desc: { nb: "Svar på det folk lurer på om Pintrail: konto, WordPress, Webflow, Framer, mobil og lansering.", en: "Answers about Pintrail: accounts, WordPress, Webflow, Framer, mobile and launch." } },
];

const fileOf = (path) => `public${path}.html`;
const HOME = { nb: "/no", en: "/" };

// Strukturerte data (FAQPage) bygget av spørsmålene i seksjonen, så de alltid stemmer med siden.
function faqLd(html) {
  const txt = (x) => x.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const items = [...section(html, "faq").matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => ({
    "@type": "Question", name: txt(m[1]), acceptedAnswer: { "@type": "Answer", text: txt(m[2]) } }));
  return `  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items })}</script>\n`;
}

function section(html, cls) {
  const m = html.match(new RegExp(`\\s*<!-- [^>]*-->\\s*<section class="${cls}"[\\s\\S]*?</section>`));
  if (!m) throw new Error(`Fant ikke seksjonen ${cls}`);
  return m[0];
}

// Menyen peker til de egne sidene, både på forsiden og på undersidene.
function nav(html, lang, current) {
  return html.replace(/(<nav class="topnav"[^>]*>)([\s\S]*?)(<\/nav>)/, (_, open, body, close) => {
    for (const p of PAGES) {
      const re = new RegExp(`<a href="(?:#${p.anchor}|${p[lang]})"(?: aria-current="page")?>`);
      body = body.replace(re, `<a href="${p[lang]}"${current === p ? ' aria-current="page"' : ""}>`);
    }
    return open + body + close;
  });
}

for (const lang of ["nb", "en"]) {
  const indexFile = lang === "nb" ? "public/no/index.html" : "public/index.html";
  const index = nav(readFileSync(indexFile, "utf8"), lang, null);
  writeFileSync(indexFile, index);

  const head = index.slice(0, index.indexOf("<main"));
  const tail = index.slice(index.indexOf("</main>"));
  const waitlist = section(index, "trycta");

  for (const p of PAGES) {
    const other = lang === "nb" ? "en" : "nb";
    let top = nav(head, lang, p)
      .replace(/<title>[^<]*<\/title>/, `<title>${p.title[lang]} – Pintrail</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${p.desc[lang]}`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${p.title[lang]} – Pintrail`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${p.desc[lang]}`)
      .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${p.title[lang]} – Pintrail`)
      .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${p.desc[lang]}`)
      .replace(/<link rel="alternate" hreflang="nb" href="[^"]*">/, `<link rel="alternate" hreflang="nb" href="${SITE}${p.nb}">`)
      .replace(/<link rel="alternate" hreflang="en" href="[^"]*">/, `<link rel="alternate" hreflang="en" href="${SITE}${p.en}">`)
      .replace(/<link rel="alternate" hreflang="x-default"[^>]*>\n?/, "")
      .replace(/<link rel="canonical"[^>]*>\n?/, "")
      .replace(/(<link rel="alternate" hreflang="en"[^>]*>)/, `$1\n  <link rel="alternate" hreflang="x-default" href="${SITE}${p.en}">\n  <link rel="canonical" href="${SITE}${p[lang]}">`)
      .replace(/ *<script type="application\/ld\+json">[\s\S]*?<\/script>\n/, p.sections.includes("faq") ? faqLd(index) : "")
      .replace('href="favicon.svg"', 'href="/favicon.svg"')
      .replace('href="styles.css"', 'href="/styles.css"')
      .replace(/<a class="logo" href="[^"]*" aria-label="[^"]*">/, `<a class="logo" href="${HOME[lang]}" aria-label="${lang === "en" ? "Pintrail, home" : "Pintrail, til forsiden"}">`)
      .replace(/<a class="langlink" href="[^"]*"/, `<a class="langlink" href="${p[other]}"`);
    // Første overskrift er sidens hovedoverskrift.
    let body = p.sections.map((s) => section(index, s)).join("").replace(/<h2 class="section-title">([\s\S]*?)<\/h2>/, '<h1 class="section-title">$1</h1>');
    const main = `<main id="innhold" class="subpage">${body}${p.sections.includes("faq") ? "" : ""}${waitlist}\n  </main>`;
    const end = tail.slice("</main>".length)
      .replace(/<a class="logo" href="#" aria-label="[^"]*">/, `<a class="logo" href="${HOME[lang]}" aria-label="${lang === "en" ? "Pintrail, home" : "Pintrail, til forsiden"}">`)
      .replace('src="main.js"', 'src="/main.js"');
    mkdirSync("public/no", { recursive: true });
    writeFileSync(fileOf(p[lang]), `${top}${main}${end}`);
  }
}

console.log("Laget", PAGES.length * 2, "sider:", PAGES.flatMap((p) => [p.nb, p.en]).join(" "));
export { PAGES };
await import("./english-pages.mjs");
