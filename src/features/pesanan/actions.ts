"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole, requireUser } from "@/features/akun/session";
import { getAddresses } from "@/features/alamat/queries";
import { addressLine } from "@/features/alamat/schema";
import { expireCatalog } from "@/features/katalog/expire";
import { databaseMessage } from "@/lib/errors";
import { failed, invalid, succeeded, typedValues, type FormState } from "@/lib/form";
import { idSchema } from "@/lib/schema";
import { createSessionClient } from "@/lib/supabase/server";
import { checkoutSchema, proofSchema, sellerActionSchema, shortageSchema } from "./schema";

function shortageMessage(details: string | undefined): string {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(details ?? "");
  } catch {
    // Falls through to the general message.
  }
  const shortages = shortageSchema.safeParse(parsed);
  if (!shortages.success) return "Stok beberapa barang berubah. Periksa lagi keranjang Anda.";
  const lines = shortages.data.map(({ name, size, available }) =>
    `${name}${size ? ` ukuran ${size}` : ""} ${available === 0 ? "sudah habis" : `tinggal ${available}`}`);
  return `Pesanan belum dibuat karena stok berubah: ${lines.join(", ")}. Sesuaikan dulu di keranjang.`;
}

export async function placeOrder(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/checkout");
  const values = typedValues(formData);
  const input = checkoutSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);
  const address = (await getAddresses(user.id)).find((item) => item.id === input.data.address);
  if (!address) return failed("Alamat ini sudah tidak ada. Pilih alamat lain.", values);

  const supabase = await createSessionClient();
  const { data, error } = await supabase.rpc("checkout", {
    p_recipient_name: address.name,
    p_recipient_phone: address.phone,
    p_shipping_address: addressLine(address),
    p_payment_channel: input.data.channel,
    p_notes: input.data.notes,
    p_expected_total: input.data.expectedTotal,
  });
  if (error) {
    // Shows the current prices and stock beside the message.
    refresh();
    return failed(error.message === "STOK_TIDAK_CUKUP" ? shortageMessage(error.details) : databaseMessage(error), values);
  }
  expireCatalog();
  redirect(data.length === 1 ? `/pesanan/${data[0].order_code}` : `/pesanan?baru=${data.length}`);
}

/** The picture is already in storage; this links it to the order. */
export async function submitProof(input: { id: string; path: string }): Promise<{ error: string | null }> {
  await requireUser("/pesanan");
  const parsed = proofSchema.safeParse(input);
  if (!parsed.success) return { error: "Bukti ini tidak bisa diproses. Muat ulang halaman." };
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("submit_payment_proof", { p_order_id: parsed.data.id, p_path: parsed.data.path });
  if (error) return { error: databaseMessage(error) };
  refresh();
  return { error: null };
}

export async function cancelMyOrder(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireUser("/pesanan");
  const input = idSchema.safeParse(typedValues(formData));
  if (!input.success) return failed("Pesanan tidak dikenali. Muat ulang halaman.");
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("buyer_cancel_order", { p_order_id: input.data.id });
  if (error) return failed(databaseMessage(error));
  expireCatalog();
  return succeeded();
}

export async function receiveOrder(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireUser("/pesanan");
  const input = idSchema.safeParse(typedValues(formData));
  if (!input.success) return failed("Pesanan tidak dikenali. Muat ulang halaman.");
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("confirm_received", { p_order_id: input.data.id });
  if (error) return failed(databaseMessage(error));
  refresh();
  return succeeded();
}

/** Every step a seller takes on an order. The database checks that the store is theirs and the step fits. */
export async function updateStoreOrder(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireRole("seller", "/mitra/pesanan");
  const values = typedValues(formData);
  const input = sellerActionSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("seller_update_order", {
    p_order_id: input.data.id,
    p_action: input.data.action,
    p_reason: "reason" in input.data ? input.data.reason : undefined,
    p_tracking_number: "tracking" in input.data ? input.data.tracking : undefined,
  });
  if (error) return failed(databaseMessage(error), values);
  if (input.data.action === "batalkan") expireCatalog();
  else refresh();
  return succeeded();
}
