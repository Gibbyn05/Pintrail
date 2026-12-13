import "server-only";
import { env } from "./env";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Mail = {
  to: string;
  subject: string;
  text: string;
  cta?: { label: string; url: string };
  studio?: string; // vises som avsenderens merkevare i e-posten
  replyTo?: string;
  footer?: string;
};

// Enkel, merkevaretilpasset e-post: krem bakgrunn, svart tekst, én knapp.
function html(m: Mail) {
  const button = m.cta
    ? `<p style="margin:28px 0 0"><a href="${esc(m.cta.url)}" style="background:#000;color:#FFFDF2;text-decoration:none;padding:12px 18px;border-radius:999px;font-weight:600;display:inline-block">${esc(m.cta.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#FFFDF2;font-family:Arial,Helvetica,sans-serif;color:#000">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
${m.studio ? `<p style="font-weight:800;font-size:18px;margin:0 0 24px">${esc(m.studio)}</p>` : ""}
<p style="font-size:16px;line-height:1.55;margin:0">${esc(m.text).replace(/\n/g, "<br>")}</p>
${button}
${m.footer ? `<p style="font-size:12px;color:#878787;margin:40px 0 0">${esc(m.footer)}</p>` : ""}
</div></body></html>`;
}

export async function sendEmail(m: Mail): Promise<boolean> {
  const key = env.resendKey();
  if (!key) {
    console.warn(`[e-post] RESEND_API_KEY mangler – hopper over «${m.subject}» til ${m.to}`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.emailFrom(),
      to: [m.to],
      subject: m.subject,
      text: m.text + (m.cta ? `\n\n${m.cta.label}: ${m.cta.url}` : ""),
      html: html(m),
      ...(m.replyTo ? { reply_to: m.replyTo } : {}),
    }),
  });
  if (!res.ok) {
    console.error("[e-post] Resend svarte", res.status, await res.text());
    return false;
  }
  return true;
}
