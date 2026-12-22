// Tar skarpe skjermbilder av hele løpet i Pintrail med demokontoen, til kortvideoene.
// Bruk: DEMO_EMAIL=… DEMO_PASSWORD=… node marketing/shorts/felles/opptak.mjs
// Lager ett testprosjekt på pintrail.io, og sletter det når opptaket er ferdig.
// Kommentarpanelet (p.js) hentes fra dette repoet, så bildene viser teksten slik den er her.
// Ut: felles/skjerm/<navn>.png og skjerm.json med størrelse og plassering til knappene (CSS-piksler).
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const base = "https://pintrail.io";
const { DEMO_EMAIL: email, DEMO_PASSWORD: password } = process.env;
if (!email || !password) throw new Error("Sett DEMO_EMAIL og DEMO_PASSWORD.");
const OUT = new URL("./skjerm/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const PJS = readFileSync(new URL("../../../public/p.js", import.meta.url), "utf8");
const shots = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const save = () => writeFileSync(OUT + "skjerm.json", JSON.stringify(shots, null, 1) + "\n");

const browser = await chromium.launch({ channel: "chrome" });
const context = async (w, h, state) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2.5, storageState: state, locale: "en-US", timezoneId: "America/New_York" });
  await c.addCookies([{ name: "pt_lang", value: "en", url: base }]);
  await c.addInitScript(() => { try { localStorage.setItem("pt_cookie_notice", "1"); } catch { /* */ } });
  await c.route(/\/p\.js(\?|$)/, (r) => r.fulfill({ contentType: "application/javascript; charset=utf-8", headers: { "access-control-allow-origin": "*" }, body: PJS }));
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.on("dialog", (d) => { p.lastDialog = d.message(); d.accept(); });
  return p;
};
// Ett bilde, med plasseringen til de elementene videoene peker på.
async function shot(p, name, rects = {}, opt = {}) {
  const out = {};
  for (const [k, l] of Object.entries(rects)) {
    const b = await l.boundingBox().catch(() => null);
    if (!b) { console.log(`  (mangler ${k} i ${name})`); continue; }
    const dy = opt.fullPage ? await p.evaluate(() => scrollY) : 0;
    out[k] = [b.x, b.y + dy, b.width, b.height].map((n) => +n.toFixed(1));
  }
  // Datoene slik koden i dette repoet skriver dem (amerikansk format), også før den er lagt ut.
  await p.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) n.data = n.data.replace(/(\d{1,2}) ([A-Z][a-z]{2})[a-z]* (\d{4}), (\d\d):(\d\d)/g, (_, d, m, y, h, mi) => `${m} ${d}, ${y}, ${h % 12 || 12}:${mi} ${h < 12 ? "AM" : "PM"}`);
  });
  await p.screenshot({ path: `${OUT}${name}.png`, fullPage: !!opt.fullPage });
  const size = opt.fullPage ? await p.evaluate(() => [innerWidth, document.documentElement.scrollHeight]) : [p.viewportSize().width, p.viewportSize().height];
  shots[name] = { size, rects: out };
  save();
  console.log("bilde", name);
}

let projectId, dash;
try {
  // Logg inn
  dash = await context(640, 760);
  await dash.goto(`${base}/login`, { waitUntil: "domcontentloaded" });
  await dash.locator('input[name="email"]').fill(email);
  await dash.locator('input[name="password"]').fill(password);
  await dash.locator("form button").last().click();
  await dash.waitForURL(/\/dashboard/);
  await dash.goto(`${base}/dashboard/settings`, { waitUntil: "domcontentloaded" });
  const form = dash.locator("form", { has: dash.locator('select[name="language"]') }).first();
  await form.locator('select[name="language"]').selectOption("en");
  if (await form.locator('select[name="ui_lang"]').count()) await form.locator('select[name="ui_lang"]').selectOption("en");
  await form.locator("button.btn-primary").click();
  await sleep(2000);

  // Nytt prosjekt
  await dash.goto(`${base}/dashboard/projects/new`, { waitUntil: "networkidle" });
  const f = (n) => dash.locator(`[name="${n}"]`);
  await f("name").fill("Sunrise Bakery");
  await f("client_name").fill("Kate Miller");
  await f("language").selectOption("en");
  await f("rounds_included").fill("2");
  const create = dash.getByRole("button", { name: "Create project" });
  const url = `${base}/demo/bakery`;
  for (const [i, n] of [0, 8, 14, 20, url.length].entries()) {
    await f("staging_url").fill(url.slice(0, n));
    if (n) await f("staging_url").focus();
    await shot(dash, `ny-${i}`, { name: f("name"), client: f("client_name"), url: f("staging_url"), rounds: f("rounds_included"), create }, { fullPage: true });
  }
  await create.click();
  await dash.waitForURL(/\/dashboard\/projects\/[0-9a-f-]{36}/, { timeout: 30000 });
  projectId = dash.url().match(/projects\/([0-9a-f-]{36})/)[1];
  await dash.waitForLoadState("networkidle");
  const proj = `${base}/dashboard/projects/${projectId}`;
  const linkBox = dash.locator('code[aria-label="Client link"]').first();
  const clientLink = (await linkBox.textContent()).trim();
  const ownerView = await dash.getByRole("link", { name: "Open the comment view" }).getAttribute("href");
  const roundsBar = dash.locator(".rounds-bar");
  const roundsCard = dash.locator("section.card", { has: roundsBar });
  const overview = async (name) => {
    await dash.goto(proj, { waitUntil: "networkidle" });
    await shot(dash, name, {
      card: roundsCard, bar: roundsBar, badge: roundsCard.locator(".badge").first(), start: roundsCard.getByRole("button"),
      link: linkBox, linkCard: dash.locator("section.card", { has: linkBox }),
      ...Object.fromEntries(await Promise.all(Array.from({ length: await roundsBar.locator(".round-chip").count() }, async (_, i) => [`r${i + 1}`, roundsBar.locator(".round-chip").nth(i)]))),
    }, { fullPage: true });
  };
  await overview("prosjekt-r1");

  // Kundens side
  const portal = await context(640, 760);
  await portal.goto(clientLink, { waitUntil: "networkidle" });
  const draft = portal.getByRole("link", { name: "Open the draft and comment" });
  await shot(portal, "portal", { h1: portal.locator("h1"), draft, messages: portal.locator("#meldinger"), files: portal.locator("#filer") }, { fullPage: true });
  const draftUrl = await draft.getAttribute("href");

  const client = await context(900, 780);
  await client.goto(draftUrl, { waitUntil: "domcontentloaded" });
  const site = client.frameLocator("iframe").first();
  await site.locator("h1").waitFor();
  await sleep(2500);
  const S = { h1: site.locator("h1"), lede: site.locator(".lede"), btn: site.locator(".hero .btn"), pic: site.locator(".hero .pic"), logo: site.locator(".logo"), cake: site.locator("header .btn"), };
  const E = { ...S, form: site.locator(".pop.note"), body: site.locator("#pt-body"), save: site.locator(".pop.note button[type=submit]") };
  await shot(client, "side", { ...S, add: site.locator("[data-add]") });
  // Uklippet opptak i sanntid, til «Watch a client leave feedback in 10 seconds».
  {
    const cdp = await client.context().newCDPSession(client);
    const frames = [], mus = [], hendelser = {};
    mkdirSync(OUT + "sanntid", { recursive: true });
    cdp.on("Page.screencastFrame", (e) => {
      const n = frames.length;
      writeFileSync(`${OUT}sanntid/${n}.jpg`, Buffer.from(e.data, "base64"));
      frames.push(e.metadata.timestamp);
      cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }).catch(() => {});
    });
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 2250, maxHeight: 1950 });
    const now = () => Date.now() / 1000;
    let m = [700, 600];
    const til = async (l, fx = 0.5, fy = 0.5) => {
      const b = await l.boundingBox(), to = [b.x + b.width * fx, b.y + b.height * fy], from = m;
      for (let i = 1; i <= 16; i++) {
        const k = i / 16, e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        m = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
        await client.mouse.move(...m); mus.push([now(), ...m]); await sleep(16);
      }
    };
    const klikk = async (navn) => { await sleep(120); hendelser[navn] = now(); await client.mouse.down(); await sleep(50); await client.mouse.up(); await sleep(200); };
    await client.mouse.move(...m); mus.push([now(), ...m]);
    await sleep(700);
    hendelser.start = now();
    await til(site.locator("[data-add]")); await klikk("legg");
    await til(S.btn, 0.5, 0.5); await klikk("side");
    await site.locator("#pt-name").waitFor();
    await til(site.locator("#pt-name"), 0.3); await klikk("navnfelt");
    await site.locator("#pt-name").pressSequentially("Kate", { delay: 60 });
    await til(site.locator("#pt-body"), 0.3); await klikk("tekstfelt");
    hendelser.skriv = now();
    await site.locator("#pt-body").pressSequentially("Can you make this button bigger?", { delay: 42 });
    hendelser.skrevet = now();
    await sleep(150);
    await til(site.locator(".pop.note button[type=submit]")); await klikk("lagre");
    await site.locator(".pin").first().waitFor(); hendelser.ferdig = now();
    await sleep(3500);
    await cdp.send("Page.stopScreencast");
    writeFileSync(OUT + "sanntid.json", JSON.stringify({ frames, mus, hendelser }) + "\n");
    console.log("sanntid:", (hendelser.ferdig - hendelser.start).toFixed(2), "s,", frames.length, "bilder");
    await site.locator('[data-act="delete"]').first().click();
    await sleep(1500);
    await client.evaluate(() => 0);
  }
  // Én kommentar. Med navn på bilder: lagrer steg underveis.
  async function comment(el, text, prio, { save: name, at = [0.55, 0.5] } = {}) {
    await site.locator("[data-add]").click();
    await sleep(200);
    await el.scrollIntoViewIfNeeded();
    const b = await el.boundingBox();
    await client.mouse.move(b.x + b.width * at[0], b.y + b.height * at[1], { steps: 4 });
    await sleep(250);
    if (name) await shot(client, `${name}-valg`, S);
    await client.mouse.down(); await client.mouse.up();
    await site.locator("#pt-body").waitFor();
    const nm = site.locator("#pt-name");
    if (await nm.count() && !(await nm.inputValue())) await nm.fill("Kate");
    await site.locator("#pt-body").focus();
    if (name) {
      const n = Math.ceil(text.length / 3);
      for (let i = 1; i <= n; i++) {
        await site.locator("#pt-body").pressSequentially(text.slice((i - 1) * 3, i * 3));
        await shot(client, `${name}-skriv-${i}`, i === n || i === 1 ? E : {});
      }
      shots[`${name}-valg`].skriv = n;
    } else await site.locator("#pt-body").fill(text);
    if (prio !== "mid") { await site.locator(`.pop.note input[name="prio"][value="${prio}"]`).check({ force: true }); if (name) await shot(client, `${name}-prio`, E); }
    await site.locator(".pop.note button[type=submit]").click();
    await site.locator("#pt-body").waitFor({ state: "detached" });
    await sleep(700);
    if (name) await shot(client, `${name}-lagret`, { ...S, pin: site.locator(".pin").last() });
  }
  await comment(S.h1, "Can we say “Baked fresh every morning” instead?", "high", { save: "k1" });
  await comment(S.pic, "Swap this for a photo of our shop", "mid", { save: "k2" });
  await comment(S.btn, "Make this button bigger", "mid", { save: "k3" });
  await sleep(4000); // skjermbildene lastes opp i bakgrunnen

  // Designerens side: nålene og listen
  const owner = await context(900, 780, await dash.context().storageState());
  const osite = owner.frameLocator("iframe").first();
  const openOwner = async () => { await owner.goto(ownerView, { waitUntil: "domcontentloaded" }); await osite.locator("h1").waitFor(); await sleep(2500); };
  const pins = osite.locator(".pin");
  const pinRects = async () => Object.fromEntries(Array.from({ length: await pins.count() }, (_, i) => [`pin${i + 1}`, pins.nth(i)]));
  await openOwner();
  await shot(owner, "eier-side", await pinRects());
  const list = async (name, q = "?status=alle") => {
    await dash.goto(`${proj}/kommentarer${q}`, { waitUntil: "networkidle" });
    await sleep(800);
    const rows = dash.locator("article.comment"), r = {};
    for (let i = 0; i < Math.min(await rows.count(), 6); i++) {
      r[`rad${i + 1}`] = rows.nth(i); r[`bilde${i + 1}`] = rows.nth(i).locator("img.thumb"); r[`info${i + 1}`] = rows.nth(i).locator("p.small.muted").first(); r[`runde${i + 1}`] = rows.nth(i).locator(".badge").first();
    }
    await shot(dash, name, r, { fullPage: true });
  };
  await list("liste-r1");
  for (let i = 0; i < 3; i++) {
    await pins.first().click();
    await sleep(700);
    const fix = osite.getByRole("button", { name: "Mark as fixed" }).first();
    await shot(owner, `rett${i + 1}-apen`, { ...(await pinRects()), form: osite.locator(".pop.note"), fix });
    await fix.click();
    await sleep(1500);
    await shot(owner, `rett${i + 1}-ferdig`, { ...(await pinRects()), form: osite.locator(".pop.note") });
    await owner.keyboard.press("Escape");
    await openOwner();
  }
  await list("liste-r1-ferdig");

  // Runde 2: fem små ting
  const nextRound = async (n) => {
    await dash.goto(proj, { waitUntil: "networkidle" });
    dash.lastDialog = null;
    await roundsCard.getByRole("button").click();
    await dash.locator(".round-chip.is-current", { hasText: `Round ${n}` }).waitFor();
    await sleep(800);
    shots[`dialog-r${n}`] = { text: dash.lastDialog };
    await overview(`prosjekt-r${n}`);
  };
  const freshClient = async () => { await client.goto(draftUrl, { waitUntil: "domcontentloaded" }); await site.locator("h1").waitFor(); await sleep(2000); };
  await nextRound(2);
  await freshClient();
  await comment(S.logo, "One tiny thing: bigger logo", "low", { at: [0.6, 0.5] });
  await comment(S.lede, "Just one more: say 6:30 am", "low", { at: [0.3, 0.3] });
  await comment(S.cake, "Tiny thing: say “Order cakes”", "low");
  await comment(S.btn, "Last one: darker green", "low", { at: [0.2, 0.5] });
  await comment(S.pic, "One more tiny thing: warmer color", "low", { at: [0.2, 0.2] });
  await overview("prosjekt-r2-5");
  await list("liste-r2", "?status=alle&runde=2");

  // Godkjenning
  await portal.goto(clientLink, { waitUntil: "networkidle" });
  const box = portal.getByLabel("I confirm the website is approved");
  const btn = portal.locator("form button.btn-primary", { hasText: "Approve the whole website" });
  const A = { box, btn, name: portal.locator('input[autocomplete="name"]').last(), section: portal.locator("section", { has: box }) };
  await shot(portal, "godkjenn-1", A, { fullPage: true });
  await box.check();
  await shot(portal, "godkjenn-2", A, { fullPage: true });
  await btn.click();
  await portal.locator(".approved-banner").waitFor();
  await sleep(600);
  await shot(portal, "godkjenn-3", { ...A, banner: portal.locator(".approved-banner") }, { fullPage: true });
  await dash.goto(`${proj}/godkjenning`, { waitUntil: "networkidle" });
  const pdf = dash.getByRole("link", { name: /receipt/i }).first();
  await shot(dash, "eier-godkjent", { pdf, row: dash.locator(".list .spread").first() }, { fullPage: true });
  shots.godkjenning = { id: (await pdf.getAttribute("href")).split("/").at(-2), text: await dash.locator(".list .spread").first().innerText(), ua: await portal.evaluate(() => navigator.userAgent) };
  // Runde 3 er utover avtalen
  await nextRound(3);
  await freshClient();
  await comment(S.cake, "Add a page for catering", "mid", { save: "k9" });
  await comment(S.h1, "Try the headline in green", "low", { at: [0.2, 0.2] });
  await overview("prosjekt-r3-2");
  await list("liste-r3", "?status=alle&runde=3");
  await list("liste-alle");

  // Flere kommentarer, til 15 er lagt inn
  const more = [
    [site.locator("#menu h2"), "Call this “Fresh today”"], [site.locator(".card h3").nth(0), "It’s called Country loaf now"],
    [site.locator(".card b").nth(1), "This is $4.50"], [site.locator(".card h3").nth(2), "Can this one go first?"], [site.locator(".about h2"), "Shorter headline, please"],
  ];
  for (const [el, text] of more) await comment(el, text, "mid");
  await client.evaluate(() => scrollTo(0, 0)).catch(() => {});
  await freshClient();
  await shot(client, "side-15", {});
  await openOwner();
  await shot(owner, "eier-15", await pinRects());
  await list("liste-15");
  await nextRound(4);
  await nextRound(5);

  save();
} catch (e) {
  if (dash) await dash.screenshot({ path: `${OUT}feil.png` }).catch(() => {});
  throw e;
} finally {
  if (projectId) {
    await dash.goto(`${base}/dashboard/projects/${projectId}/innstillinger`, { waitUntil: "networkidle" });
    await dash.locator("button.btn-danger").click();
    await dash.waitForURL((u) => !u.pathname.includes(projectId)).then(() => console.log("Testprosjektet er slettet."), () => console.log("FIKK IKKE SLETTET", projectId));
  }
  await browser.close();
}
