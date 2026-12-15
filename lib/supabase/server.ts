import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { env } from "../env";

// Klient for innlogget selger. Respekterer RLS.
export async function createClient() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl(), env.supabaseAnonKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Kalt fra en serverkomponent: proxy.ts oppdaterer økten i stedet.
        }
      },
    },
  });
}

// Innlogget bruker, eller null. Én gang per forespørsel (layout, side og hjelpere deler svaret).
// getClaims sjekker signaturen lokalt der det er mulig, i stedet for en tur til Supabase Auth hver gang.
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const c = data?.claims;
  const user = c?.sub ? { id: c.sub, email: (c.email as string | undefined) ?? undefined } : null;
  return { supabase, user };
});
