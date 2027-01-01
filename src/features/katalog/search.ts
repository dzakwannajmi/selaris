import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { COLORS } from "@/lib/craft-color";
import { createPublicClient } from "@/lib/supabase/public";
import { CATALOG_TAG, PRODUCT_FIELDS, toProducts } from "./catalog-data";
import type { CatalogFilter } from "./schema";
import type { CatalogProduct, CategorySlug, FilterOptions } from "./types";

/* The catalog page filters, sorts, and pages in the database, on the catalog_products view. */

export const PAGE_SIZE = 24;

export interface CatalogResult {
  products: CatalogProduct[];
  total: number;
  soldOutTotal: number;
  page: number;
  pageCount: number;
}

/** A keyword is searched as written: the characters LIKE treats specially lose their meaning. */
const contains = (keyword: string) => `%${keyword.replace(/[\\%_]/g, "\\$&").replace(/\*/g, "_")}%`;

function matching(filter: CatalogFilter, options: { count: "exact"; head: boolean }, columns: string) {
  let query = createPublicClient().from("catalog_products").select(columns, options);
  if (filter.q) query = query.ilike("search_text", contains(filter.q));
  if (filter.kategori) query = query.eq("category_slug", filter.kategori);
  if (filter.lokasi.length > 0) query = query.in("city", filter.lokasi);
  if (filter.jenis.length > 0) query = query.in("kind", filter.jenis);
  if (filter.toko.length > 0) query = query.in("store_slug", filter.toko);
  // Sizes that still have stock. The labels are quoted because a seller may type a comma in one.
  if (filter.ukuran.length > 0) {
    query = query.overlaps("ready_sizes", `{${filter.ukuran.map((size) => JSON.stringify(size)).join(",")}}`);
  }
  if (filter.warna.length > 0) query = query.in("color", filter.warna);
  if (filter.motif.length > 0) query = query.in("motif", filter.motif);
  if (filter.min !== null) query = query.gte("price", filter.min);
  if (filter.max !== null) query = query.lte("price", filter.max);
  if (filter.rating !== null) query = query.gte("rating_avg", filter.rating);
  return query;
}

export async function searchCatalog(filter: CatalogFilter): Promise<CatalogResult> {
  "use cache";
  cacheLife("default");
  cacheTag(CATALOG_TAG);

  const head = { count: "exact", head: true } as const;
  const [all, soldOut] = await Promise.all([matching(filter, head, "id"), matching(filter, head, "id").eq("sold_out", true)]);
  if (all.error) throw new Error(`Counting products failed: ${all.error.message}`);
  if (soldOut.error) throw new Error(`Counting sold-out products failed: ${soldOut.error.message}`);

  const total = all.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filter.hal, pageCount);
  const result = { total, soldOutTotal: soldOut.count ?? 0, page, pageCount };
  // Asking for rows past the end is an error, so an empty result stops here.
  if (total === 0) return { ...result, products: [] };

  let query = matching(filter, { count: "exact", head: false }, PRODUCT_FIELDS)
    // Sold-out products always come after the ones that can be bought.
    .order("sold_out");
  if (filter.urut) query = query.order("price", { ascending: filter.urut === "termurah" });
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id")
    .order("sort_order", { referencedTable: "product_sizes" })
    .order("is_primary", { referencedTable: "product_images", ascending: false })
    .order("sort_order", { referencedTable: "product_images" })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (error) throw new Error(`Reading products failed: ${error.message}`);
  return { ...result, products: toProducts(data) };
}

const optionsSchema = z.object({
  types: z.array(z.object({ category: z.string(), name: z.string() })),
  stores: z.array(z.object({ slug: z.string(), name: z.string() })),
  sizes: z.array(z.string()),
  colors: z.array(z.string()),
  motifs: z.array(z.string()),
});

export async function getFilterOptions(category: CategorySlug | null): Promise<FilterOptions> {
  "use cache";
  cacheLife("default");
  cacheTag(CATALOG_TAG);

  const { data, error } = await createPublicClient().rpc("catalog_filter_options", { p_category: category ?? undefined });
  if (error) throw new Error(`Reading the filter choices failed: ${error.message}`);
  const options = optionsSchema.parse(data);

  const byCategory = new Map<string, string[]>();
  for (const { category: title, name } of options.types) byCategory.set(title, [...(byCategory.get(title) ?? []), name]);
  return {
    types: [...byCategory].map(([title, names]) => ({ category: title, names })),
    stores: options.stores,
    sizes: options.sizes,
    colors: COLORS.map((color) => color.label).filter((label) => options.colors.includes(label)),
    motifs: [...options.motifs].sort(),
  };
}
