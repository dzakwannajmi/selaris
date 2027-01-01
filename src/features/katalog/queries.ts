import { loadCatalog } from "./catalog-data";
import type { CatalogProduct, Category, CategorySlug, Store } from "./types";

/*
 * Catalog reads for every page except the catalog itself, which filters in the database (search.ts).
 * The rows come from Supabase in catalog-data.ts.
 */

/** Sold-out products always come after the ones that can be bought. The sort keeps the old order otherwise. */
function readyFirst(products: CatalogProduct[]): CatalogProduct[] {
  return [...products].sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0));
}

const isReady = (product: CatalogProduct) => product.stock > 0;

export async function getCategories(): Promise<Category[]> {
  return (await loadCatalog()).categories;
}

export async function getNewestProducts(limit: number): Promise<CatalogProduct[]> {
  return (await loadCatalog()).products.filter(isReady).slice(0, limit);
}

export async function getProductsByCategory(
  category: CategorySlug,
  limit: number,
  excludeId?: string,
): Promise<CatalogProduct[]> {
  return (await loadCatalog()).products
    .filter((product) => isReady(product) && product.categorySlug === category && product.id !== excludeId)
    .slice(0, limit);
}

export async function getProductIds(): Promise<string[]> {
  return (await loadCatalog()).products.map((product) => product.id);
}

/**
 * Takes the promise from the page's params and reads the catalog before waiting for it. That order matters:
 * it ties the shared shell of /produk/[id] to CATALOG_TAG. The other way round, that shell keeps the catalog
 * from the build, and the first visitor after a change sees an old price or a "not found" for a new product.
 */
export async function getProduct(id: Promise<string>): Promise<CatalogProduct | null> {
  const { products } = await loadCatalog();
  const wanted = await id;
  return products.find((product) => product.id === wanted) ?? null;
}

/** The best rated stores with reviews and something to buy, for the home page. */
export async function getFeaturedStores(limit: number): Promise<(Store & { products: CatalogProduct[] })[]> {
  const { stores, products } = await loadCatalog();
  return stores
    .filter((store) => store.ratingCount > 0)
    .sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount || a.name.localeCompare(b.name))
    .map((store) => ({ ...store, products: products.filter((product) => product.storeSlug === store.slug && isReady(product)) }))
    .filter((store) => store.products.length > 0)
    .slice(0, limit);
}

export async function getStores(): Promise<Store[]> {
  return (await loadCatalog()).stores;
}

/** Reads the catalog first, for the same reason as getProduct. */
export async function getStore(slug: string | Promise<string>): Promise<Store | null> {
  const { stores } = await loadCatalog();
  const wanted = await slug;
  return stores.find((store) => store.slug === wanted) ?? null;
}

export async function getStoreProducts(slug: string): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  return readyFirst(products.filter((product) => product.storeSlug === slug));
}

/** Things a buyer can wear or carry, judged by the first word of the product name. */
const WEARABLE = /^(Kemeja|Setelan|Selendang|Syal|Tas|Topi|Dompet) /;
const kind = (product: CatalogProduct) => product.name.split(" ")[0];

/** Takes one product of each kind in turn, so a row is not ten of the same thing. */
function mixKinds(products: CatalogProduct[]): CatalogProduct[] {
  const seen = new Map<string, number>();
  return products
    .map((product) => {
      const round = seen.get(kind(product)) ?? 0;
      seen.set(kind(product), round + 1);
      return { product, round };
    })
    .sort((a, b) => a.round - b.round)
    .map((item) => item.product);
}

/**
 * The three rows under a product. Fixed rules, not personalised. Sold-out products are left out
 * and nothing appears in two rows.
 */
export async function getRecommendations(current: CatalogProduct, limit = 10) {
  const used = new Set([current.id]);
  const take = (products: CatalogProduct[]) => {
    const picked = products.filter((product) => !used.has(product.id)).slice(0, limit);
    picked.forEach((product) => used.add(product.id));
    return picked;
  };
  const ready = (await loadCatalog()).products.filter(isReady);

  // Same category, the same kind of item first.
  const mayLike = take(
    ready
      .filter((product) => product.categorySlug === current.categorySlug)
      .sort((a, b) => Number(kind(b) === kind(current)) - Number(kind(a) === kind(current))),
  );
  // Wearables of another kind, other categories first.
  const completeLook = take(
    mixKinds(
      ready
        .filter((product) => WEARABLE.test(product.name) && kind(product) !== kind(current))
        .sort((a, b) => Number(a.categorySlug === current.categorySlug) - Number(b.categorySlug === current.categorySlug)),
    ),
  );
  // Anything else, closest in price.
  const forYou = take([...ready].sort((a, b) => Math.abs(a.price - current.price) - Math.abs(b.price - current.price)));

  return { forYou, completeLook, mayLike };
}

/**
 * The row under the cart: best sellers from the categories in it, one of each kind in turn, newest first
 * while nothing has been sold. An empty cart gets every category.
 */
export async function getTopFinds(cart: { productId: string; category: CategorySlug }[], limit = 10): Promise<CatalogProduct[]> {
  const inCart = new Set(cart.map((line) => line.productId));
  const categories = new Set(cart.map((line) => line.category));
  const { products } = await loadCatalog();
  const wanted = products
    .filter((product) => isReady(product) && !inCart.has(product.id) && (categories.size === 0 || categories.has(product.categorySlug)))
    .sort((a, b) => b.soldCount - a.soldCount);
  return mixKinds(wanted).slice(0, limit);
}

/** For the favourites page, which only knows the saved ids in the browser. */
export async function getAllProducts(): Promise<CatalogProduct[]> {
  return (await loadCatalog()).products;
}
