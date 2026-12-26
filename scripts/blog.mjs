// Bygger bloggen: /blog (engelsk) og /no/blogg (norsk) fra markdown-filene i content/blog/{en,nb}/*.md.
// Kjør etter at du har lagt til eller endret en artikkel:  node scripts/blog.mjs
// Laget fra samme hode, meny og bunn som forsiden, og oppdaterer blokken «blog» i public/sitemap.xml.
//
// Artikkelfil (content/blog/nb/mitt-sokeord.md):
//   ---
//   title: Overskrift (også <title>)
//   description: Én til to setninger, maks ca. 155 tegn.
//   date: 2026-12-16
//   updated: 2026-12-20      (valgfri)
//   translation: slug-i-andre-språk   (valgfri, bare hvis artikkelen finnes på begge språk)
//   ---
//   Brødtekst i enkel markdown: ## og ### overskrifter, - lister, 1. lister, > sitat, ``` kodeblokk, **fet**, *kursiv*, [lenke](url).
// Artikler med dato i fremtiden hoppes over, så du kan forhåndsskrive.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from "node:fs";

const SITE = "https://pintrail.io";
const LANGS = {
  nb: { dir: "content/blog/nb", index: "public/no/index.html", base: "/no/blogg", home: "/no", locale: "nb_NO", html: "nb",
    other: "en", tr: { blog: "Blogg", title: "Blogg – Pintrail", desc: "Praktiske guider for webfrilansere: få innhold fra kunden, få tilbakemeldinger og få nettsiden godkjent uten krangel.", h1: "Blogg for webfrilansere", lede: "Praktiske guider om kundeinnhold, tilbakemeldinger og godkjenning. Uten fluff.", min: "min lesing", home: "Pintrail", read: "Les artikkelen", by: "Av Pintrail", locale: "nb-NO" } },
  en: { dir: "content/blog/en", index: "public/index.html", base: "/blog", home: "/", locale: "en_US", html: "en",
    other: "nb", tr: { blog: "Blog", title: "Blog – Pintrail", desc: "Practical guides for freelance web designers: collect content from clients, get feedback and get the website approved without the back-and-forth.", h1: "The blog for freelance web designers", lede: "Practical guides on client content, feedback and approval. No fluff.", min: "min read", home: "Pintrail", read: "Read the article", by: "By Pintrail", locale: "en-US" } },
};
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}">${t}</a>`);

// Enkel markdown → HTML. Alt rendres med h2/h3 (sidens h1 settes av malen).
function md(src) {
  const out = [];
  // Kodeblokker (```) hentes ut først, slik at tomme linjer inni dem ikke deler blokken.
  const blocks = [];
  let buf = [], code = null;
  const flush = () => { if (buf.join("\n").trim()) blocks.push(...buf.join("\n").split(/\n{2,}/)); buf = []; };
  for (const line of src.replace(/\r/g, "").split("\n")) {
    if (code === null && line.startsWith("```")) { flush(); code = []; }
    else if (code !== null && line.startsWith("```")) { blocks.push("```\n" + code.join("\n") + "\n```"); code = null; }
    else if (code !== null) code.push(line);
    else buf.push(line);
  }
  flush();
  for (const raw of blocks) {
    const b = raw.trim();
    if (!b) continue;
    if (b.startsWith("```")) { out.push(`<pre><code>${esc(b.replace(/^```[^\n]*\n?/, "").replace(/\n?```$/, ""))}</code></pre>`); continue; }
    if (/^### /.test(b)) { out.push(`<h3>${inline(b.slice(4))}</h3>`); continue; }
    if (/^## /.test(b)) { out.push(`<h2>${inline(b.slice(3))}</h2>`); continue; }
    if (/^(- |\* )/.test(b)) { out.push(`<ul>${b.split(/\n(?=- |\* )/).map((l) => `<li>${inline(l.replace(/^(- |\* )/, "").replace(/\n\s*/g, " "))}</li>`).join("")}</ul>`); continue; }
    if (/^\d+\. /.test(b)) { out.push(`<ol>${b.split(/\n(?=\d+\. )/).map((l) => `<li>${inline(l.replace(/^\d+\. /, "").replace(/\n\s*/g, " "))}</li>`).join("")}</ol>`); continue; }
    if (b.startsWith("> ")) { out.push(`<blockquote><p>${inline(b.replace(/^> ?/gm, "").replace(/\n/g, " "))}</p></blockquote>`); continue; }
    out.push(`<p>${inline(b.replace(/\n/g, " "))}</p>`);
  }
  return out.join("\n");
}

function parse(file, lang) {
  const raw = readFileSync(file, "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: mangler front matter`);
  const meta = Object.fromEntries(m[1].split("\n").map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
  for (const k of ["title", "description", "date"]) if (!meta[k]) throw new Error(`${file}: mangler ${k}`);
  const slug = file.split("/").pop().replace(/\.md$/, "");
  const words = m[2].replace(/[#>*`\-\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
  return { ...meta, slug, lang, body: md(m[2]), minutes: Math.max(1, Math.round(words / 200)), url: `${LANGS[lang].base}/${slug}` };
}

function load(lang) {
  const dir = LANGS[lang].dir;
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => parse(`${dir}/${f}`, lang))
    .filter((p) => p.date <= today).sort((a, b) => b.date.localeCompare(a.date));
}

const fmtDate = (d, lang) => new Date(d + "T12:00:00Z").toLocaleDateString(LANGS[lang].tr.locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

function section(html, cls) {
  const m = html.match(new RegExp(`\\s*<!-- [^>]*-->\\s*<section class="${cls}"[\\s\\S]*?</section>`));
  if (!m) throw new Error(`Fant ikke seksjonen ${cls}`);
  return m[0];
}

// Hode (meta, hreflang, canonical, JSON-LD) for en side. alt = [{lang, url}] for språkvariantene som finnes.
function headFor(index, lang, { title, desc, url, alt, type, ld, published, modified }) {
  const L = LANGS[lang];
  const head = index.slice(0, index.indexOf("<main"));
  const alts = alt.map((a) => `  <link rel="alternate" hreflang="${a.lang}" href="${SITE}${a.url}">`).join("\n");
  const xdef = alt.find((a) => a.lang === "en") || alt[0];
  const otherAlt = alt.find((a) => a.lang !== (lang === "nb" ? "nb" : "en"));
  return head
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/<meta property="og:type" content="website">/, `<meta property="og:type" content="${type}">\n  <meta property="og:url" content="${SITE}${url}">${published ? `\n  <meta property="article:published_time" content="${published}">\n  <meta property="article:modified_time" content="${modified || published}">` : ""}`)
    .replace(/<link rel="alternate" hreflang="[^>]*>\n?/g, "")
    .replace(/<link rel="canonical"[^>]*>\n?/, "")
    .replace(/(<link rel="manifest"[^>]*>)/, `$1\n${alts}\n  <link rel="alternate" hreflang="x-default" href="${SITE}${xdef.url}">\n  <link rel="canonical" href="${SITE}${url}">`)
    .replace(/ *<script type="application\/ld\+json">[\s\S]*?<\/script>\n/, `  <script type="application/ld+json">${JSON.stringify(ld)}</script>\n`)
    .replace('href="favicon.svg"', 'href="/favicon.svg"')
    .replace('href="styles.css"', 'href="/styles.css"')
    .replace(/<a class="logo" href="[^"]*" aria-label="[^"]*">/, `<a class="logo" href="${L.home}" aria-label="${lang === "en" ? "Pintrail, home" : "Pintrail, til forsiden"}">`)
    .replace(/<a class="langlink" href="[^"]*"/, `<a class="langlink" href="${otherAlt ? otherAlt.url : LANGS[L.other].base}"`)
    .replace(new RegExp(`<a href="${L.base}">`), `<a href="${L.base}" aria-current="page">`);
}

function tailFor(index, lang) {
  return index.slice(index.indexOf("</main>") + "</main>".length)
    .replace(/<a class="logo" href="#" aria-label="[^"]*">/, `<a class="logo" href="${LANGS[lang].home}" aria-label="${lang === "en" ? "Pintrail, home" : "Pintrail, til forsiden"}">`)
    .replace('src="main.js"', 'src="/main.js"');
}

const ORG = { "@type": "Organization", name: "Pintrail", url: SITE + "/", logo: { "@type": "ImageObject", url: SITE + "/brand/logo.png" } };
const all = { nb: load("nb"), en: load("en") };

for (const lang of ["nb", "en"]) {
  const L = LANGS[lang], T = L.tr, posts = all[lang], O = LANGS[L.other];
  const index = readFileSync(L.index, "utf8");
  const waitlist = section(index, "trycta");
  const outDir = `public${L.base}`;
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  // Oversikt
  const cards = posts.map((p) => `
        <article class="blogcard">
          <p class="blogcard__meta"><time datetime="${p.date}">${fmtDate(p.date, lang)}</time> · ${p.minutes} ${T.min}</p>
          <h2><a href="${p.url}">${esc(p.title)}</a></h2>
          <p>${esc(p.description)}</p>
          <a class="textlink" href="${p.url}">${T.read}<i class="i i-go" aria-hidden="true"></i></a>
        </article>`).join("\n");
  const hubAlt = all[L.other].length || true ? [{ lang: "nb", url: LANGS.nb.base }, { lang: "en", url: LANGS.en.base }] : [];
  const hubLd = { "@context": "https://schema.org", "@type": "Blog", name: T.h1, url: SITE + L.base, inLanguage: lang === "nb" ? "nb-NO" : "en", publisher: ORG,
    blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: SITE + p.url, datePublished: p.date })) };
  const hubMain = `<main id="innhold" class="subpage">
    <section class="blog">
      <div class="wrap">
        <p class="eyebrow">${T.blog}</p>
        <h1 class="section-title">${T.h1}</h1>
        <p class="section-lede">${T.lede}</p>
        <div class="bloglist">${cards}
        </div>
      </div>
    </section>${waitlist}
  </main>`;
  writeFileSync(`public${L.base}.html`, headFor(index, lang, { title: T.title, desc: T.desc, url: L.base, alt: hubAlt, type: "website", ld: hubLd }) + hubMain + tailFor(index, lang));

  // Artikler
  for (const p of posts) {
    const tr = p.translation && all[L.other].find((x) => x.slug === p.translation);
    const alt = tr ? [{ lang, url: p.url }, { lang: L.other, url: tr.url }] : [{ lang, url: p.url }];
    const ld = { "@context": "https://schema.org", "@graph": [
      { "@type": "BlogPosting", headline: p.title, description: p.description, inLanguage: lang === "nb" ? "nb-NO" : "en", datePublished: p.date, dateModified: p.updated || p.date,
        image: SITE + (lang === "nb" ? "/og-no.png" : "/og.png"), mainEntityOfPage: SITE + p.url, author: ORG, publisher: ORG },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: T.home, item: SITE + (lang === "nb" ? "/no" : "/") },
        { "@type": "ListItem", position: 2, name: T.blog, item: SITE + L.base },
        { "@type": "ListItem", position: 3, name: p.title, item: SITE + p.url } ] } ] };
    const more = posts.filter((x) => x !== p).slice(0, 2).map((x) => `<li><a href="${x.url}">${esc(x.title)}</a></li>`).join("");
    const main = `<main id="innhold" class="subpage">
    <article class="post">
      <div class="wrap wrap--post">
        <p class="eyebrow"><a href="${L.base}">${T.blog}</a></p>
        <h1 class="post__title">${esc(p.title)}</h1>
        <p class="post__meta"><time datetime="${p.date}">${fmtDate(p.date, lang)}</time> · ${p.minutes} ${T.min} · ${T.by}</p>
        <div class="post__body">
${p.body}
        </div>${more ? `\n        <aside class="post__more"><p class="eyebrow">${lang === "nb" ? "Les også" : "Keep reading"}</p><ul>${more}</ul></aside>` : ""}
      </div>
    </article>${waitlist}
  </main>`;
    writeFileSync(`${outDir}/${p.slug}.html`, headFor(index, lang, { title: `${p.title} – Pintrail`, desc: p.description, url: p.url, alt, type: "article", ld, published: p.date, modified: p.updated }) + main + tailFor(index, lang));
  }
}

// Sitemap: blokken mellom markørene bygges på nytt hver gang.
const alink = (items) => items.map((a) => `<xhtml:link rel="alternate" hreflang="${a.lang}" href="${SITE}${a.url}"/>`).join("");
const entries = [`  <url><loc>${SITE}/blog</loc>${alink([{ lang: "en", url: "/blog" }, { lang: "nb", url: "/no/blogg" }, { lang: "x-default", url: "/blog" }])}</url>`,
  `  <url><loc>${SITE}/no/blogg</loc>${alink([{ lang: "en", url: "/blog" }, { lang: "nb", url: "/no/blogg" }, { lang: "x-default", url: "/blog" }])}</url>`];
for (const lang of ["nb", "en"]) for (const p of all[lang]) {
  const tr = p.translation && all[LANGS[lang].other].find((x) => x.slug === p.translation);
  const alt = tr ? [{ lang, url: p.url }, { lang: LANGS[lang].other, url: tr.url }, { lang: "x-default", url: (lang === "en" ? p : tr).url }] : [{ lang, url: p.url }];
  entries.push(`  <url><loc>${SITE}${p.url}</loc><lastmod>${p.updated || p.date}</lastmod>${alink(alt)}</url>`);
}
let sm = readFileSync("public/sitemap.xml", "utf8");
const block = `  <!-- blog:start -->\n${entries.join("\n")}\n  <!-- blog:end -->\n`;
sm = sm.includes("<!-- blog:start -->") ? sm.replace(/  <!-- blog:start -->[\s\S]*?<!-- blog:end -->\n/, block) : sm.replace("</urlset>", `${block}</urlset>`);
writeFileSync("public/sitemap.xml", sm);

console.log(`Blogg: ${all.nb.length} norske og ${all.en.length} engelske artikler`);
