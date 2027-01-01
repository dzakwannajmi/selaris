import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";
import type { Database } from "./types";

/** Acts as the visitor whose cookies came with the request. Make a new one for every request. */
export async function createSessionClient() {
  const store = await cookies();
  // Checking a session compares its expiry with the clock, so it must wait for a real visit.
  await io();
  const { url, key } = supabaseEnv();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (changes) => {
        try {
          changes.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Pages cannot set cookies, only actions can. src/proxy.ts has already renewed the session.
        }
      },
    },
  });
}
