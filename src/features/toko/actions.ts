"use server";

import { refresh } from "next/cache";
import { requireRole, requireUser } from "@/features/akun/session";
import { expireCatalog } from "@/features/katalog/expire";
import { databaseMessage } from "@/lib/errors";
import { failed, invalid, succeeded, typedValues, type FormState } from "@/lib/form";
import { createSessionClient } from "@/lib/supabase/server";
import { storeDetailsSchema, storeSchema } from "./schema";

/** Opens a store, or sends it in again after it was refused. An admin has to approve it. */
export async function submitStore(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireUser("/gabung");
  const values = typedValues(formData);
  const input = storeSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("submit_store", {
    p_name: input.data.name,
    p_city: input.data.city,
    p_contact_phone: input.data.phone,
    p_payment_info: input.data.paymentInfo,
    p_description: input.data.description,
    p_address: input.data.address,
    p_shipping_fee: input.data.shippingFee,
  });
  if (error?.message === "NAMA_TOKO_DIPAKAI") return { ...failed("", values), message: null, errors: { name: databaseMessage(error) } };
  if (error) return failed(databaseMessage(error), values);
  refresh();
  return succeeded();
}

export async function updateStore(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireRole("seller", "/mitra/toko");
  const values = typedValues(formData);
  const input = storeDetailsSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);

  const supabase = await createSessionClient();
  const { error } = await supabase
    .from("stores")
    .update({
      city: input.data.city,
      contact_phone: input.data.phone,
      payment_info: input.data.paymentInfo,
      shipping_fee: input.data.shippingFee,
      description: input.data.description,
      address: input.data.address,
    })
    .eq("owner_id", user.id);
  if (error) return failed(databaseMessage(error), values);
  expireCatalog();
  return { ...succeeded(), values };
}
