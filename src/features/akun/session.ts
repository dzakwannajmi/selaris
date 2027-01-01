import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import { accountHref } from "./return-path";

export type Role = Database["public"]["Enums"]["user_role"];

export interface CurrentUser {
  id: string;
  /** For display only. The visitor chose it, so never base access on it. */
  name: string;
}

/** The signed-in visitor, or null. The token's signature is checked, without asking the database. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  const name: unknown = data.claims.user_metadata?.full_name;
  return { id: data.claims.sub, name: (typeof name === "string" && name.trim()) || "Pengguna" };
});

/** Null when the account was switched off. */
export const getRole = cache(async (userId: string): Promise<Role | null> => {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("profiles").select("role, is_active").eq("id", userId).maybeSingle();
  if (error) throw new Error(`Reading the profile failed: ${error.message}`);
  return data?.is_active ? data.role : null;
});

/** Sends guests to the sign-in page, which brings them back to `path`. */
export async function requireUser(path: string): Promise<CurrentUser> {
  return (await getCurrentUser()) ?? redirect(accountHref("/masuk", path));
}

/** For /mitra and /admin. Every page there calls it, not only the layout. */
export async function requireRole(role: Role, path: string): Promise<CurrentUser> {
  const user = await requireUser(path);
  if ((await getRole(user.id)) !== role) redirect("/");
  return user;
}
