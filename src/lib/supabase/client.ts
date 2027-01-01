import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";
import type { Database } from "./types";

/**
 * For the two things done straight from the browser: uploading pictures and keeping favourites.
 * It carries the visitor's session, so the database rules apply. Everything else goes through the server.
 */
export function createClient() {
  const { url, key } = supabaseEnv();
  return createBrowserClient<Database>(url, key);
}
