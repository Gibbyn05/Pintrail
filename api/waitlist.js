// Vercel-funksjon: tar imot påmeldinger til ventelisten og sender dem på e-post via Resend.
// Miljøvariabler (settes i Vercel): RESEND_API_KEY, WAITLIST_TO (din e-post), WAITLIST_FROM (avsender på verifisert domene).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v, max = 100) => String(v ?? "").replace(/[\r\n<>]/g, " ").trim().slice(0, max);

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Bare POST er tillatt." });
  }

  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};
  if (body.company) return res.status(200).json({ ok: true }); // honningkrukke mot roboter

  const email = clean(body.email, 254);
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Ugyldig e-postadresse." });

  const role = clean(body.role, 20);
  const platform = clean(body.platform, 40);

  const { RESEND_API_KEY, WAITLIST_TO, WAITLIST_FROM } = process.env;
  if (!RESEND_API_KEY || !WAITLIST_TO) {
    console.error("Ventelisten mangler RESEND_API_KEY eller WAITLIST_TO.");
    return res.status(503).json({ error: "Ventelisten er ikke satt opp ennå." });
  }

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: WAITLIST_FROM || "Pintrail <onboarding@resend.dev>",
      to: [WAITLIST_TO],
      reply_to: email,
      subject: `Ny på ventelisten: ${email}`,
      text: `E-post: ${email}\nJobber: ${role || "-"}\nPlattform: ${platform || "-"}\nTidspunkt: ${new Date().toISOString()}`,
    }),
  });

  if (!r.ok) {
    console.error("Resend svarte", r.status, await r.text());
    return res.status(502).json({ error: "Kunne ikke lagre påmeldingen." });
  }
  return res.status(200).json({ ok: true });
};

function safeJson(s) {
  try { return JSON.parse(s); } catch { return {}; }
}
