import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";
import type { Database } from "./types";

/**
 * Reads what any visitor may see. It never carries a session, so its results are safe to cache.
 * Anything for a signed-in user goes through createSessionClient in server.ts instead.
 */
export function createPublicClient() {
  const { url, key } = supabaseEnv();
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
