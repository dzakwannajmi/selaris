import "server-only";
import { createSessionClient } from "@/lib/supabase/server";
import type { Address } from "./schema";

/** The first one is the address in use: the last one the buyer picked or saved. */
export async function getAddresses(userId: string): Promise<Address[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("addresses")
    .select("id, recipient_name, phone, street, district, city, province, postal_code")
    .eq("user_id", userId)
    .order("chosen_at", { ascending: false });
  if (error) throw new Error(`Reading addresses failed: ${error.message}`);
  return data.map(({ recipient_name: name, postal_code: postalCode, ...row }) => ({ ...row, name, postalCode }));
}

/** Name and phone from the account, to start a new address with. */
export async function getContact(userId: string): Promise<{ name: string; phone: string }> {
  const supabase = await createSessionClient();
  const { data } = await supabase.from("profiles").select("full_name, phone").eq("id", userId).maybeSingle();
  return { name: data?.full_name ?? "", phone: data?.phone ?? "" };
}
