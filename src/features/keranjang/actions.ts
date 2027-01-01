"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { returnPath, accountHref } from "@/features/akun/return-path";
import { getCurrentUser, requireUser } from "@/features/akun/session";
import { databaseMessage } from "@/lib/errors";
import { idSchema } from "@/lib/schema";
import { createSessionClient } from "@/lib/supabase/server";
import { addSchema, quantitySchema, selectSchema, sizeSchema, type ActionResult, type AddInput } from "./schema";

const NOT_VALID: ActionResult = { error: "Pilihan ini tidak bisa diproses. Muat ulang halaman." };

/** `from` is the page to come back to after signing in. With `open` the cart opens right away. */
export async function addToCart(input: AddInput, from: string, open = false): Promise<ActionResult> {
  if (!(await getCurrentUser())) redirect(accountHref("/masuk", returnPath(from)));
  const parsed = addSchema.safeParse(input);
  if (!parsed.success) return NOT_VALID;

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("add_to_cart", {
    p_product_id: parsed.data.productId,
    p_size_label: parsed.data.size,
    p_quantity: parsed.data.quantity,
  });
  if (error?.message === "STOK_TIDAK_CUKUP") return { error: "Jumlahnya melebihi stok. Barang ini mungkin sudah ada di keranjang Anda." };
  if (error) return { error: databaseMessage(error) };
  refresh(); // The number on the cart icon.
  if (open) redirect("/keranjang");
  return { error: null };
}

export async function changeQuantity(input: { id: string; quantity: number }): Promise<ActionResult> {
  await requireUser("/keranjang");
  const parsed = quantitySchema.safeParse(input);
  if (!parsed.success) return NOT_VALID;

  const supabase = await createSessionClient();
  const { data: row, error } = await supabase
    .from("cart_items")
    .select("size_label, quantity, products(stock, product_sizes(label, stock))")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (error) return { error: databaseMessage(error) };
  if (!row?.products) return { error: "Barang ini sudah tidak ada di keranjang. Muat ulang halaman." };

  const { stock, product_sizes: sizes } = row.products;
  const available = sizes.length > 0 ? (sizes.find((size) => size.label === row.size_label)?.stock ?? 0) : stock;
  // Going down is always allowed, also when the stock has dropped below what is in the cart.
  if (parsed.data.quantity > available && parsed.data.quantity >= row.quantity) {
    refresh();
    return { error: available === 0 ? "Barang ini sudah habis." : `Stok tinggal ${available}.` };
  }
  const saved = await supabase.from("cart_items").update({ quantity: parsed.data.quantity }).eq("id", parsed.data.id);
  if (saved.error) return { error: databaseMessage(saved.error) };
  refresh();
  return { error: null };
}

export async function changeSize(input: { id: string; size: string }): Promise<ActionResult> {
  await requireUser("/keranjang");
  const parsed = sizeSchema.safeParse(input);
  if (!parsed.success) return NOT_VALID;
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("change_cart_size", { p_item_id: parsed.data.id, p_size_label: parsed.data.size });
  refresh();
  if (error?.message === "UKURAN_WAJIB") return { error: `Ukuran ${parsed.data.size} baru saja habis. Pilih ukuran lain.` };
  return { error: error ? databaseMessage(error) : null };
}

/** Only ticked rows go to checkout; the others stay in the cart. */
export async function selectItems(input: { ids: string[]; selected: boolean }): Promise<ActionResult> {
  await requireUser("/keranjang");
  const parsed = selectSchema.safeParse(input);
  if (!parsed.success) return NOT_VALID;
  const supabase = await createSessionClient();
  const { error } = await supabase.from("cart_items").update({ is_selected: parsed.data.selected }).in("id", parsed.data.ids);
  if (error) return { error: databaseMessage(error) };
  refresh();
  return { error: null };
}

export async function removeFromCart(input: { id: string }): Promise<ActionResult> {
  await requireUser("/keranjang");
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return NOT_VALID;
  const supabase = await createSessionClient();
  const { error } = await supabase.from("cart_items").delete().eq("id", parsed.data.id);
  if (error) return { error: databaseMessage(error) };
  refresh();
  return { error: null };
}
