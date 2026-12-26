// Tar opp en demovideo av hele løpet i Pintrail, automatisk og likt hver gang:
// du lager et prosjekt → kunden åpner lenken → kunden kommenterer rett på nettsiden →
// du retter → kunden godkjenner. Alt skjer i ett vindu, med synlig musepeker,
// tekst som skrives i jevnt tempo og en kort undertekst per steg.
//
// Bruk:
//   DEMO_EMAIL=… DEMO_PASSWORD=… node scripts/demo-video.mjs [--lang nb|en] [--base https://pintrail.io] [--keep] [--show]
//
//   --lang  språk i appen, på demosiden og i undertekstene (standard nb)
//   --base  hvor appen kjører (standard https://pintrail.io, eller http://localhost:3000)
//   --keep  behold testprosjektet etterpå (standard: det slettes når opptaket er ferdig)
//   --show  vis nettleservinduet mens det tas opp
//   DEMO_CLIENT_EMAIL  valgfri kundeadresse i skjemaet. Det sendes ingen e-post i opptaket.
//
// Kontoen må ha plass til ett prosjekt til. Videoen lagres i marketing/demo-video/demo-<språk>.webm,
// sammen med en tidslinje (demo-<språk>.json) som scripts/demo-audio.mjs bruker til voiceover og lydeffekter.
// Skriptet bruker Google Chrome på maskinen (channel: "chrome").
import { chromium } from "playwright";
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const lang = arg("lang", "nb") === "en" ? "en" : "nb";
const base = arg("base", "https://pintrail.io").replace(/\/$/, "");
const keep = args.includes("--keep");
const show = args.includes("--show");
const email = process.env.DEMO_EMAIL;
const password = process.env.DEMO_PASSWORD;
if (!email || !password) throw new Error("Sett DEMO_EMAIL og DEMO_PASSWORD (innloggingen til demokontoen).");

const SIZE = { width: 1280, height: 800 };
const OUT_DIR = new URL("../marketing/demo-video/", import.meta.url).pathname;

// Tekstene i appen som skriptet klikker på, og innholdet i demoen.
const T = {
  nb: {
    newProject: "Nytt prosjekt", create: "Lag prosjekt", openViewer: "Åpne kommentarvisningen", openDraft: "Åpne utkastet og kommenter",
    add: "Legg til kommentar", save: /Lagre (kommentar|lapp)/, resolve: /Merk som rettet|Mark as fixed/, approveAll: "Godkjenn hele nettsiden",
    approveConfirm: "Jeg bekrefter at nettsiden er godkjent", deleteProject: "Slett prosjektet", clientLink: "Kundens lenke",
    project: "Solsiden Bakeri – ny nettside", client: "Kari Nordmann", clientFirst: "Kari", site: "/demo/bakeri",
    c1: "Kan vi skrive «Nybakt hver morgen» i stedet?", c2: "Bytt til et bilde av butikken vår her",
    s1: "1  Du lager et prosjekt og limer inn adressen til nettsiden",
    s2: "2  Kunden får én lenke. Ingen konto, ingen app.",
    s3: "3  Kunden klikker rett på siden og skriver hva som skal endres",
    s4: "4  Du ser kommentarene på riktig sted og retter",
    s5: "5  Kunden godkjenner. Navn og tidspunkt lagres.",
    roleSeller: "Selgerens side", roleClient: "Kundens side",
    rDash: "Dashbordet ditt i Pintrail", rPortal: "Lenken kunden får", rClientView: "Nettsiden med kommentarpanel", rOwnerView: "Kommentarene på nettsiden",
  },
  en: {
    newProject: "New project", create: "Create project", openViewer: "Open the comment view", openDraft: "Open the draft and comment",
    add: "Add comment", save: /Save (comment|note)/, resolve: /Mark as fixed|Merk som rettet/, approveAll: "Approve the whole website",
    approveConfirm: "I confirm the website is approved", deleteProject: "Delete the project", clientLink: "Client link",
    project: "Sunrise Bakery – new website", client: "Kate Miller", clientFirst: "Kate", site: "/demo/bakery",
    c1: "Can we say “Baked fresh every morning” instead?", c2: "Swap this for a photo of our shop",
    s1: "1  You create a project and paste in the website address",
    s2: "2  Your client gets one link. No account, no app.",
    s3: "3  Your client clicks right on the page and writes what to change",
    s4: "4  You see every comment in the right spot and fix it",
    s5: "5  Your client approves. Name and time are saved.",
    roleSeller: "Your side", roleClient: "Your client's side",
    rDash: "Your Pintrail dashboard", rPortal: "The link your client gets", rClientView: "The website with the comment panel", rOwnerView: "Comments on the website",
  },
}[lang];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Synlig musepeker og klikkring. Playwright tar ikke med musepekeren i videoen, så vi tegner den selv.
// Kjøres i alle rammer; pekeren i rammen rundt skjules når musen er over iframen med nettsiden.
function cursorScript() {
  // Cookie-varselet er allerede lukket, så det ikke dekker knappene i opptaket.
  try { localStorage.setItem("pt_cookie_notice", "1"); } catch { /* */ }
  if (window.__ptCursor) return;
  window.__ptCursor = true;
  const c = document.createElement("div");
  c.setAttribute("data-demo-cursor", "");
  c.style.cssText = "position:fixed;left:0;top:0;width:24px;height:24px;z-index:2147483647;pointer-events:none;transform:translate(-200px,-200px);opacity:0";
  c.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M4 2.5l15.5 8.6-6.9 1.7-3.3 6.4z" fill="#000" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const attach = () => { if (!c.isConnected && document.body) document.body.appendChild(c); };
  addEventListener("mousemove", (e) => {
    attach();
    c.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 2}px)`;
    c.style.opacity = e.target && e.target.tagName === "IFRAME" ? "0" : "1";
  }, true);
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) c.style.opacity = "0"; }, true);
  addEventListener("mousedown", (e) => {
    attach();
    const r = document.createElement("div");
    r.style.cssText = `position:fixed;left:${e.clientX - 18}px;top:${e.clientY - 18}px;width:36px;height:36px;border-radius:50%;border:3px solid #1D4ED8;z-index:2147483646;pointer-events:none;transition:transform .35s ease-out,opacity .35s ease-out;transform:scale(.4)`;
    document.body.appendChild(r);
    requestAnimationFrame(() => { r.style.transform = "scale(1.3)"; r.style.opacity = "0"; });
    setTimeout(() => r.remove(), 400);
  }, true);
}

let mouse = { x: SIZE.width / 2, y: SIZE.height / 2 };

// Tidslinjen: sekunder fra videoen starter, så lyden kan legges på riktig sted.
let t0 = 0;
const marks = [];
const mark = (type, extra = {}) => marks.push({ t: +((Date.now() - t0) / 1000).toFixed(2), type, ...extra });

async function moveTo(page, target, fx = 0.5, fy = 0.5) {
  await target.scrollIntoViewIfNeeded();
  await sleep(250);
  const box = await target.boundingBox();
  if (!box) throw new Error(`Fant ikke elementet på skjermen: ${target}`);
  const to = { x: box.x + box.width * fx, y: box.y + box.height * fy };
  const steps = Math.max(12, Math.round(Math.hypot(to.x - mouse.x, to.y - mouse.y) / 14));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.mouse.move(mouse.x + (to.x - mouse.x) * e, mouse.y + (to.y - mouse.y) * e);
    await sleep(10);
  }
  mouse = to;
}

async function click(page, target, fx, fy) {
  await moveTo(page, target, fx, fy);
  await sleep(200);
  mark("click");
  await page.mouse.down();
  await sleep(70);
  await page.mouse.up();
  await sleep(450);
}

async function type(page, target, text) {
  await click(page, target);
  await target.fill("");
  mark("typeStart");
  await target.pressSequentially(text, { delay: 55 });
  mark("typeEnd");
  await sleep(350);
}

// Undertekst nederst på skjermen, over kommentarpanelet. Settes på nytt etter hver navigasjon.
async function caption(page, text) {
  await page.evaluate((t) => {
    let el = document.querySelector("[data-demo-caption]");
    if (!el) {
      el = document.createElement("div");
      el.setAttribute("data-demo-caption", "");
      el.style.cssText = "position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:2147483645;pointer-events:none;background:#000;color:#FFFDF2;font:600 19px/1.3 'Schibsted Grotesk','Helvetica Neue',Arial,sans-serif;padding:12px 22px;border-radius:999px;box-shadow:0 8px 30px rgba(0,0,0,.25);white-space:nowrap;transition:opacity .3s;opacity:0";
      document.body.appendChild(el);
    }
    el.textContent = t;
    requestAnimationFrame(() => (el.style.opacity = "1"));
  }, text);
  await sleep(1400);
}

// Merke øverst i venstre hjørne som viser hvem sin side vi ser på: selgerens eller kundens.
async function role(page, who, what) {
  const seller = who === "seller";
  await page.evaluate(([label, sub, seller]) => {
    let el = document.querySelector("[data-demo-role]");
    if (!el) {
      el = document.createElement("div");
      el.setAttribute("data-demo-role", "");
      document.body.appendChild(el);
    }
    el.style.cssText = `position:fixed;left:16px;top:16px;z-index:2147483645;pointer-events:none;display:flex;flex-direction:column;gap:3px;padding:10px 16px 11px;border-radius:14px;border:2px solid #000;box-shadow:4px 4px 0 #000;font-family:'Schibsted Grotesk','Helvetica Neue',Arial,sans-serif;background:${seller ? "#1D4ED8" : "#FFE9A8"};color:${seller ? "#fff" : "#000"}`;
    el.innerHTML = "";
    const a = document.createElement("span");
    a.textContent = label.toUpperCase();
    a.style.cssText = "font:700 12px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;opacity:.85";
    const b = document.createElement("span");
    b.textContent = sub;
    b.style.cssText = "font-weight:600;font-size:16px;line-height:1.2";
    el.append(a, b);
  }, [seller ? T.roleSeller : T.roleClient, what, seller]);
}

async function scrollTo(page, target) {
  await target.evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "center" }));
  await sleep(900);
}

async function login(browser) {
  const ctx = await browser.newContext({ viewport: SIZE });
  await ctx.addCookies([{ name: "pt_lang", value: lang === "en" ? "en" : "nb", url: base }]);
  const page = await ctx.newPage();
  await page.goto(`${base}/login`, { waitUntil: "domcontentloaded" });
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('form button').last().click();
  await page.waitForURL(/\/dashboard/, { timeout: 20000 }).catch(async () => {
    const err = await page.locator(".error").textContent().catch(() => "");
    throw new Error(`Innloggingen feilet${err ? `: ${err}` : ""}.`);
  });
  // Kommentarpanelet i eiervisningen følger profilspråket: sett det likt videoen (tas ikke opp).
  await page.goto(`${base}/dashboard/settings`, { waitUntil: "domcontentloaded" });
  const form = page.locator("form", { has: page.locator('select[name="language"]') }).first();
  const profileLang = form.locator('select[name="language"]');
  const uiLang = form.locator('select[name="ui_lang"]');
  if ((await profileLang.inputValue()) !== lang || ((await uiLang.count()) && (await uiLang.inputValue()) !== lang)) {
    await profileLang.selectOption(lang);
    if (await uiLang.count()) await uiLang.selectOption(lang);
    await form.locator("button.btn-primary").click();
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(1500);
  }
  const state = await ctx.storageState();
  await ctx.close();
  return state;
}

async function deleteProject(browser, state, projectId) {
  const ctx = await browser.newContext({ viewport: SIZE, storageState: state });
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  await page.goto(`${base}/dashboard/projects/${projectId}/innstillinger`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: T.deleteProject }).click();
  await page.waitForURL((u) => !u.pathname.includes(projectId), { timeout: 20000 });
  await ctx.close();
}

mkdirSync(OUT_DIR, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: !show });
let projectId = null;
let state;
try {
  state = await login(browser);
  rmSync(join(OUT_DIR, "raw"), { recursive: true, force: true });
  const ctx = await browser.newContext({
    viewport: SIZE,
    storageState: state,
    recordVideo: { dir: join(OUT_DIR, "raw"), size: SIZE },
  });
  await ctx.addInitScript(cursorScript);
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  const video = page.video();
  t0 = Date.now();

  // 1. Du lager et prosjekt
  await page.goto(`${base}/dashboard`, { waitUntil: "domcontentloaded" });
  await page.mouse.move(mouse.x, mouse.y);
  mark("scene", { id: "s1" });
  await role(page, "seller", T.rDash);
  await caption(page, T.s1);
  await click(page, page.getByRole("link", { name: T.newProject }).first());
  await page.waitForURL(/\/dashboard\/projects\/new/);
  await role(page, "seller", T.rDash);
  await caption(page, T.s1);
  await type(page, page.locator('input[name="name"]'), T.project);
  await type(page, page.locator('input[name="client_name"]'), T.client);
  if (process.env.DEMO_CLIENT_EMAIL) await type(page, page.locator('input[name="client_email"]'), process.env.DEMO_CLIENT_EMAIL);
  await type(page, page.locator('input[name="staging_url"]'), `${base}${T.site}`);
  // Kundeportalen bruker språket som er valgt for kunden i prosjektet.
  const clientLang = page.locator('select[name="language"]');
  if ((await clientLang.inputValue()) !== lang) {
    await moveTo(page, clientLang);
    await clientLang.selectOption(lang);
    await sleep(400);
  }
  await click(page, page.getByRole("button", { name: T.create }));
  await page.waitForURL(/\/dashboard\/projects\/[0-9a-f-]{36}/, { timeout: 30000 }).catch(async () => {
    const err = await page.locator("p.error").first().textContent().catch(() => "");
    throw new Error(`Prosjektet ble ikke laget${err ? `: ${err}` : ""}.`);
  });
  projectId = page.url().match(/projects\/([0-9a-f-]{36})/)[1];
  await role(page, "seller", T.rDash);
  const clientLink = (await page.locator(`code[aria-label="${T.clientLink}"]`).first().textContent()).trim();
  const ownerView = await page.getByRole("link", { name: T.openViewer }).getAttribute("href");

  // 2. Kunden får én lenke
  mark("scene", { id: "s2" });
  await caption(page, T.s2);
  const linkBox = page.locator(`code[aria-label="${T.clientLink}"]`).first();
  await scrollTo(page, linkBox);
  await moveTo(page, linkBox);
  await sleep(1500);
  await page.goto(clientLink, { waitUntil: "domcontentloaded" });
  mark("switch", { to: "client" });
  await role(page, "client", T.rPortal);
  await caption(page, T.s2);
  await sleep(800);
  const draft = page.getByRole("link", { name: T.openDraft });
  await scrollTo(page, draft);
  const draftUrl = await draft.getAttribute("href");
  // Lenken åpner en ny fane hos ekte kunder. I opptaket åpner vi den i samme vindu.
  await moveTo(page, draft);
  await sleep(500);
  await page.goto(draftUrl, { waitUntil: "domcontentloaded" });

  // 3. Kunden kommenterer rett på nettsiden
  const site = page.frameLocator("iframe").first();
  await site.locator("h1").waitFor();
  mark("scene", { id: "s3" });
  await role(page, "client", T.rClientView);
  await caption(page, T.s3);
  async function comment(target, text, prio, name) {
    await click(page, site.getByRole("button", { name: T.add }));
    await click(page, target, 0.55, 0.5);
    const nameIn = site.locator("#pt-name");
    if (name && (await nameIn.count()) && !(await nameIn.inputValue())) await type(page, nameIn, name);
    await type(page, site.locator("#pt-body"), text);
    await click(page, site.locator(`input[name="prio"][value="${prio}"]`));
    await click(page, site.getByRole("button", { name: T.save }));
    mark("saved");
    await sleep(1200);
  }
  await comment(site.locator("h1"), T.c1, "high", T.clientFirst);
  await comment(site.locator(".hero .pic"), T.c2, "mid", T.clientFirst);
  await sleep(1200);

  // 4. Du retter
  await page.goto(ownerView, { waitUntil: "domcontentloaded" });
  await site.locator("h1").waitFor();
  mark("scene", { id: "s4" });
  mark("switch", { to: "seller" });
  await role(page, "seller", T.rOwnerView);
  await caption(page, T.s4);
  await sleep(800);
  const pin = site.locator(".pin").first();
  await click(page, pin);
  await sleep(900);
  const resolveInFrame = site.getByRole("button", { name: T.resolve }).first();
  const resolveInSide = page.getByRole("button", { name: T.resolve }).first();
  await click(page, (await resolveInFrame.isVisible().catch(() => false)) ? resolveInFrame : resolveInSide);
  mark("resolved");
  await sleep(1500);

  // 5. Kunden godkjenner
  await page.goto(clientLink, { waitUntil: "domcontentloaded" });
  mark("scene", { id: "s5" });
  mark("switch", { to: "client" });
  await role(page, "client", T.rPortal);
  await caption(page, T.s5);
  const confirm = page.getByLabel(T.approveConfirm);
  await scrollTo(page, confirm);
  await click(page, confirm);
  await click(page, page.getByRole("button", { name: T.approveAll }));
  await page.locator(".approved-banner").waitFor();
  mark("approved");
  await scrollTo(page, page.locator(".approved-banner"));
  await sleep(3000);
  mark("end");

  await ctx.close();
  const out = join(OUT_DIR, `demo-${lang}.webm`);
  renameSync(await video.path(), out);
  rmSync(join(OUT_DIR, "raw"), { recursive: true, force: true });
  writeFileSync(join(OUT_DIR, `demo-${lang}.json`), JSON.stringify({ lang, marks }, null, 1) + "\n");
  console.log(`Videoen er lagret: ${out}`);
} finally {
  if (projectId && !keep && state) {
    await deleteProject(browser, state, projectId);
    console.log("Testprosjektet er slettet.");
  } else if (projectId) {
    console.log(`Testprosjektet er beholdt: ${base}/dashboard/projects/${projectId}`);
  }
  await browser.close();
}
