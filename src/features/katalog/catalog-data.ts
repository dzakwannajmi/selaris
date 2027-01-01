import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { KOTA } from "@/lib/kota";
import { createPublicClient } from "@/lib/supabase/public";
import { toSku } from "./product-details";
import type { CatalogProduct, Category, Store } from "./types";

/** Actions that change products, stores, or categories call expireCatalog, which uses this. */
export const CATALOG_TAG = "katalog";

/* The API returns at most this many rows for one request. */
const BATCH = 1000;

const text = z.string().nullable().transform((value) => value ?? "");

/** The columns and related rows every product card and page needs. */
export const PRODUCT_FIELDS =
  "id, name, description, price, stock, sold_count, material, care, color, motif, sku, category_slug, category_name, store_slug, store_name, city, rating_avg, rating_count, product_sizes(label, stock), product_images(image_path)";

/* Money is numeric in the database and can arrive as a string, so it goes through coerce. */
export const productRow = z.object({
  id: z.uuid(),
  name: z.string(),
  description: text,
  price: z.coerce.number(),
  stock: z.number().int(),
  sold_count: z.number().int(),
  material: z.string().nullable(),
  care: z.string().nullable(),
  color: z.string().nullable(),
  motif: z.string().nullable(),
  sku: z.string().nullable(),
  category_slug: z.string(),
  category_name: z.string(),
  store_slug: z.string(),
  store_name: z.string(),
  city: z.enum(KOTA),
  rating_avg: z.coerce.number(),
  rating_count: z.number().int(),
  product_images: z.array(z.object({ image_path: z.string() })),
  product_sizes: z.array(z.object({ label: z.string(), stock: z.number().int() })),
});

const storeRow = z.object({
  slug: z.string(),
  name: z.string(),
  city: z.enum(KOTA),
  description: text,
  shipping_fee: z.coerce.number(),
  rating_avg: z.coerce.number(),
  rating_count: z.number().int(),
});

const categoryRow = z.object({ slug: z.string(), name: z.string(), description: text });

export interface CatalogData {
  categories: Category[];
  stores: Store[];
  /** Newest first. */
  products: CatalogProduct[];
}

/**
 * Everything a visitor can see in the catalog, read in one go and kept for a few minutes. That suits a few
 * hundred products. The catalog page filters in the database instead (search.ts); the other pages read this.
 */
export async function loadCatalog(): Promise<CatalogData> {
  "use cache";
  cacheLife("default");
  cacheTag(CATALOG_TAG);

  const supabase = createPublicClient();

  const [categories, stores, rows] = await Promise.all([
    supabase.from("categories").select("slug, name, description").order("id"),
    supabase
      .from("stores")
      .select("slug, name, city, description, shipping_fee, rating_avg, rating_count")
      .eq("status", "aktif")
      .order("name"),
    loadProductRows(supabase),
  ]);
  if (categories.error) throw new Error(`Reading categories failed: ${categories.error.message}`);
  if (stores.error) throw new Error(`Reading stores failed: ${stores.error.message}`);

  return {
    categories: z.array(categoryRow).parse(categories.data),
    stores: z.array(storeRow).parse(stores.data).map((store) => ({
      slug: store.slug,
      name: store.name,
      city: store.city,
      description: store.description,
      shippingFee: store.shipping_fee,
      ratingAvg: store.rating_avg,
      ratingCount: store.rating_count,
    })),
    products: toProducts(rows),
  };
}

export function toProducts(rows: unknown[]): CatalogProduct[] {
  const bucket = createPublicClient().storage.from("product-images");
  return z.array(productRow).parse(rows).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    stock: row.stock,
    soldCount: row.sold_count,
    sizes: row.product_sizes,
    categorySlug: row.category_slug,
    categoryName: row.category_name,
    sku: row.sku ?? toSku(row.id),
    material: row.material,
    care: row.care,
    color: row.color,
    motif: row.motif,
    storeSlug: row.store_slug,
    storeName: row.store_name,
    city: row.city,
    ratingAvg: row.rating_avg,
    ratingCount: row.rating_count,
    photos: row.product_images.map(({ image_path }) => ({
      url: bucket.getPublicUrl(image_path).data.publicUrl,
    })),
  }));
}

async function loadProductRows(supabase: ReturnType<typeof createPublicClient>) {
  const readBatch = (from: number) =>
    supabase
      .from("catalog_products")
      .select(PRODUCT_FIELDS)
      .order("created_at", { ascending: false })
      .order("id")
      .order("sort_order", { referencedTable: "product_sizes" })
      .order("is_primary", { referencedTable: "product_images", ascending: false })
      .order("sort_order", { referencedTable: "product_images" })
      .range(from, from + BATCH - 1);

  const { data, error } = await readBatch(0);
  if (error) throw new Error(`Reading products failed: ${error.message}`);
  const rows = data;
  let last = data.length;
  while (last === BATCH) {
    const next = await readBatch(rows.length);
    if (next.error) throw new Error(`Reading products failed: ${next.error.message}`);
    rows.push(...next.data);
    last = next.data.length;
  }
  return rows;
}
