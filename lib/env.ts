// Miljøvariabler. Se README for oppsett.
function need(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Miljøvariabelen ${name} mangler. Se README.`);
  return value;
}

const list = (v?: string) => (v ?? "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);

export const env = {
  supabaseUrl: () => need("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabaseAnonKey: () => need("NEXT_PUBLIC_SUPABASE_ANON_KEY", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  supabaseServiceKey: () => need("SUPABASE_SERVICE_ROLE_KEY", process.env.SUPABASE_SERVICE_ROLE_KEY),
  appUrl: () => (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  // Kommentarvisningen ligger på et eget domene, så kundens nettside aldri kjører der innloggingen bor.
  viewerUrl: () => (process.env.VIEWER_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  resendKey: () => process.env.RESEND_API_KEY,
  emailFrom: () => process.env.EMAIL_FROM || "Pintrail <notifications@pintrail.io>",
  cronSecret: () => process.env.CRON_SECRET,
  waitlistTo: () => process.env.WAITLIST_TO,
  // Hvem som får åpne /admin: kommaseparerte bruker-ID-er og/eller e-poster. Tomt = ingen.
  adminIds: () => list(process.env.ADMIN_USER_IDS),
  adminEmails: () => list(process.env.ADMIN_EMAILS),
  // Bruker-ID-er uten ukesgrense i Prompt Optimizer, kommaseparert. Tomt = ingen.
  unlimitedPromptIds: () => list(process.env.PROMPT_UNLIMITED_USER_IDS),
};
