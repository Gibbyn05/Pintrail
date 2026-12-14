// Kundens e-post kan være flere adresser, lagret kommaseparert i client_email.
const RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
export const MAX_EMAILS = 10;

export function emailList(v: string | null | undefined): string[] {
  return (v ?? "").split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
}

// null = tomt, false = minst én ugyldig, ellers lagringsklar streng
export function cleanEmails(v: string): string | null | false {
  const list = [...new Set(emailList(v).map((x) => x.toLowerCase()))];
  if (!list.length) return null;
  if (list.length > MAX_EMAILS || !list.every((x) => RE.test(x))) return false;
  return list.join(", ");
}
