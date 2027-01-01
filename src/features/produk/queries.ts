import "server-only";
import type { CategorySlug } from "@/features/katalog/types";
import { photoUrl } from "@/lib/supabase/photo-url";
import { createSessionClient } from "@/lib/supabase/server";

export interface StoreProduct {
  id: string;
  name: string;
  description: string;
  material: string;
  color: string;
  motif: string;
  care: string;
  sku: string;
  category: CategorySlug;
  price: number;
  stock: number;
  sizes: { label: string; stock: number }[];
  photos: { path: string; url: string }[];
  isActive: boolean;
  /** Set when an admin took the product down. */
  blockedReason: string | null;
}

const FIELDS =
  "id, name, description, material, color, motif, care, sku, price, stock, is_active, is_blocked, blocked_reason, categories(slug), product_sizes(label, stock), product_images(image_path)";

async function readProducts(storeId: string, id?: string): Promise<StoreProduct[]> {
  const supabase = await createSessionClient();
  let query = supabase.from("products").select(FIELDS).eq("store_id", storeId);
  if (id !== undefined) query = query.eq("id", id);
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("name")
    .order("sort_order", { referencedTable: "product_sizes" })
    .order("is_primary", { referencedTable: "product_images", ascending: false })
    .order("sort_order", { referencedTable: "product_images" });
  if (error) throw new Error(`Reading the products of a store failed: ${error.message}`);
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    material: row.material ?? "",
    color: row.color ?? "",
    motif: row.motif ?? "",
    care: row.care ?? "",
    sku: row.sku ?? "",
    category: row.categories.slug as CategorySlug,
    price: row.price,
    stock: row.stock,
    sizes: row.product_sizes,
    photos: row.product_images.map(({ image_path: path }) => ({ path, url: photoUrl(path) })),
    isActive: row.is_active,
    blockedReason: row.is_blocked ? (row.blocked_reason ?? "Tidak disebutkan.") : null,
  }));
}

export const getStoreProducts = (storeId: string) => readProducts(storeId);

export async function getStoreProduct(storeId: string, id: string): Promise<StoreProduct | null> {
  return (await readProducts(storeId, id)).at(0) ?? null;
}
