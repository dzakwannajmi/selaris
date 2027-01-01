import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CATALOG_TAG } from "@/features/katalog/catalog-data";
import { createPublicClient } from "@/lib/supabase/public";
import { createSessionClient } from "@/lib/supabase/server";

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface StoreReview extends Review {
  productId: string;
  productName: string;
}

/** Newest reviews shown in one list. */
const PRODUCT_LIMIT = 20;
const STORE_LIMIT = 100;

const FIELDS = "id, rating, comment, created_at";

const toReview = (row: { id: string; rating: number; comment: string | null; created_at: string }): Review => ({
  id: row.id,
  rating: row.rating,
  comment: row.comment,
  createdAt: row.created_at,
});

/**
 * What any visitor reads under a product. It goes without a session on purpose: with one, the admin and the
 * writer would also get hidden reviews, and the result could not be shared between visitors.
 */
export async function getProductReviews(productId: string): Promise<{ reviews: Review[]; total: number }> {
  "use cache";
  cacheLife("default");
  cacheTag(CATALOG_TAG);

  const { data, count, error } = await createPublicClient()
    .from("reviews")
    .select(FIELDS, { count: "exact" })
    .eq("product_id", productId)
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(PRODUCT_LIMIT);
  if (error) throw new Error(`Reading reviews failed: ${error.message}`);
  return { reviews: data.map(toReview), total: count ?? data.length };
}

/** Reviews of one store's products, including products it has switched off since. */
export async function getStoreReviews(storeId: string): Promise<{ reviews: StoreReview[]; total: number }> {
  const supabase = await createSessionClient();
  const { data, count, error } = await supabase
    .from("reviews")
    .select(`${FIELDS}, product_id, products!inner(name, store_id)`, { count: "exact" })
    .eq("products.store_id", storeId)
    .eq("is_hidden", false)
    .order("created_at", { ascending: false })
    .limit(STORE_LIMIT);
  if (error) throw new Error(`Reading reviews failed: ${error.message}`);
  return {
    reviews: data.map((row) => ({ ...toReview(row), productId: row.product_id, productName: row.products.name })),
    total: count ?? data.length,
  };
}
