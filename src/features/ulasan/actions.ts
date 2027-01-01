"use server";

import { requireUser } from "@/features/akun/session";
import { expireCatalog } from "@/features/katalog/expire";
import { databaseMessage } from "@/lib/errors";
import { failed, invalid, succeeded, typedValues, type FormState } from "@/lib/form";
import { createSessionClient } from "@/lib/supabase/server";
import { reviewSchema } from "./schema";

/** The database only accepts a review from the buyer of a finished order, once for each item. */
export async function addReview(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/pesanan");
  const values = typedValues(formData);
  const input = reviewSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);

  const supabase = await createSessionClient();
  const item = await supabase.from("order_items").select("product_id").eq("id", input.data.item).maybeSingle();
  if (item.error) return failed(databaseMessage(item.error), values);
  if (!item.data) return failed("Barang ini tidak ditemukan. Muat ulang halaman.", values);

  const { error } = await supabase.from("reviews").insert({
    order_item_id: input.data.item,
    product_id: item.data.product_id,
    buyer_id: user.id,
    rating: input.data.rating,
    comment: input.data.comment || null,
  });
  if (error?.code === "23505") return failed("Barang ini sudah dinilai.", values);
  // Refused by the access rules: the order is not theirs or not finished.
  if (error?.code === "42501") return failed("Barang ini belum bisa dinilai. Muat ulang halaman.", values);
  if (error) return failed(databaseMessage(error), values);
  // The store rating changes with it, and the catalog shows that.
  expireCatalog();
  return succeeded();
}
