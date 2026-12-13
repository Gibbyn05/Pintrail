import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../env";

// Tjenesteklient som går forbi RLS. Brukes bare på serveren, og bare etter at
// den hemmelige lenken (client_token / owner_token) er sjekket.
let cached: SupabaseClient | null = null;
export function admin(): SupabaseClient {
  if (!cached) {
    cached = createClient(env.supabaseUrl(), env.supabaseServiceKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}
