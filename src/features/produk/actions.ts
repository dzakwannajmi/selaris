"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/features/akun/session";
import { expireCatalog } from "@/features/katalog/expire";
import { databaseMessage } from "@/lib/errors";
import { failed, succeeded, typedValues, type FormState } from "@/lib/form";
import { idSchema } from "@/lib/schema";
import { createSessionClient } from "@/lib/supabase/server";
import { productErrors, productSchema, type ProductErrors, type ProductInput } from "./schema";

const LIST = "/mitra/produk";

/** Returns only when something is wrong; otherwise it opens the product list. */
export async function saveProduct(input: ProductInput): Promise<{ message: string | null; errors: ProductErrors }> {
  await requireRole("seller", LIST);
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { message: null, errors: productErrors(input) };
  const product = parsed.data;

  const supabase = await createSessionClient();
  const category = await supabase.from("categories").select("id").eq("slug", product.category).single();
  if (category.error) return { message: databaseMessage(category.error), errors: {} };

  const before = product.id
    ? await supabase.from("product_images").select("image_path").eq("product_id", product.id)
    : { data: [] };
  const { error } = await supabase.rpc("save_product", {
    p_category_id: category.data.id,
    p_name: product.name,
    p_description: product.description,
    p_price: product.price,
    p_stock: product.stock ?? 0,
    p_image_paths: product.photos,
    p_sizes: product.stock === null ? product.sizes : undefined,
    p_product_id: product.id ?? undefined,
    // An empty text clears the column.
    p_material: product.material,
    p_color: product.color,
    p_motif: product.motif,
    p_care: product.care,
    p_sku: product.sku,
  });
  if (error) return { message: databaseMessage(error), errors: {} };

  await removeFiles((before.data ?? []).map((row) => row.image_path).filter((path) => !product.photos.includes(path)));
  expireCatalog();
  redirect(`${LIST}?${product.id ? "diubah" : "ditambah"}=1`);
}

/** Pictures nobody shows any more. A file left behind does no harm, so a failure here is not reported. */
async function removeFiles(paths: string[]) {
  if (paths.length === 0) return;
  const supabase = await createSessionClient();
  await supabase.storage.from("product-images").remove(paths);
}

const visibilitySchema = z.object({ id: z.uuid(), isActive: z.boolean() });

export async function setProductActive(input: { id: string; isActive: boolean }): Promise<{ error: string | null }> {
  await requireRole("seller", LIST);
  const parsed = visibilitySchema.safeParse(input);
  if (!parsed.success) return { error: "Produk tidak dikenali. Muat ulang halaman." };
  const supabase = await createSessionClient();
  // Without a row the access rules refused it: another store's product, or a store that is not active.
  const { data, error } = await supabase
    .from("products")
    .update({ is_active: parsed.data.isActive })
    .eq("id", parsed.data.id)
    .select("id");
  if (error) return { error: databaseMessage(error) };
  if (data.length === 0) return { error: databaseMessage({ message: "TOKO_BELUM_AKTIF" }) };
  expireCatalog();
  return { error: null };
}

const FOREIGN_KEY_VIOLATION = "23503";

export async function deleteProduct(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireRole("seller", LIST);
  const input = idSchema.safeParse(typedValues(formData));
  if (!input.success) return failed("Produk tidak dikenali. Muat ulang halaman.");
  const supabase = await createSessionClient();
  const images = await supabase.from("product_images").select("image_path").eq("product_id", input.data.id);
  const { data, error } = await supabase.from("products").delete().eq("id", input.data.id).select("id");
  if (error?.code === FOREIGN_KEY_VIOLATION) {
    return failed("Produk ini pernah dipesan, jadi tidak bisa dihapus. Nonaktifkan saja supaya tidak tampil di katalog.");
  }
  if (error) return failed(databaseMessage(error));
  if (data.length === 0) return failed(databaseMessage({ message: "TOKO_BELUM_AKTIF" }));
  await removeFiles((images.data ?? []).map((row) => row.image_path));
  expireCatalog();
  return succeeded();
}
