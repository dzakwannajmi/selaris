"use server";

import { refresh } from "next/cache";
import { requireUser } from "@/features/akun/session";
import { databaseMessage } from "@/lib/errors";
import { failed, invalid, succeeded, typedValues, type FormState } from "@/lib/form";
import { idSchema } from "@/lib/schema";
import { createSessionClient } from "@/lib/supabase/server";
import { addressSchema, MOST_ADDRESSES } from "./schema";

const GONE = "Alamat ini sudah tidak ada. Muat ulang halaman.";

/** Adds an address or changes one. Either way it becomes the address in use. */
export async function saveAddress(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/checkout");
  const values = typedValues(formData);
  const input = addressSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);

  const { id, name, postalCode, ...rest } = input.data;
  const row = { ...rest, recipient_name: name, postal_code: postalCode, chosen_at: new Date().toISOString() };
  const supabase = await createSessionClient();
  if (id) {
    const { data, error } = await supabase.from("addresses").update(row).eq("id", id).select("id").maybeSingle();
    if (error) return failed(databaseMessage(error), values);
    if (!data) return failed(GONE, values);
  } else {
    const { count } = await supabase.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id);
    if ((count ?? 0) >= MOST_ADDRESSES) return failed(`Paling banyak ${MOST_ADDRESSES} alamat. Hapus satu dulu.`, values);
    const { error } = await supabase.from("addresses").insert({ ...row, user_id: user.id });
    if (error) return failed(databaseMessage(error), values);
  }
  refresh();
  return succeeded();
}

export async function chooseAddress(input: { id: string }): Promise<{ error: string | null }> {
  await requireUser("/checkout");
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return { error: GONE };
  const supabase = await createSessionClient();
  const { error } = await supabase.from("addresses").update({ chosen_at: new Date().toISOString() }).eq("id", parsed.data.id);
  if (error) return { error: databaseMessage(error) };
  refresh();
  return { error: null };
}

export async function deleteAddress(input: { id: string }): Promise<{ error: string | null }> {
  await requireUser("/checkout");
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return { error: GONE };
  const supabase = await createSessionClient();
  const { error } = await supabase.from("addresses").delete().eq("id", parsed.data.id);
  if (error) return { error: databaseMessage(error) };
  refresh();
  return { error: null };
}
