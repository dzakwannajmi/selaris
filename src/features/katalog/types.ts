import type { Kota } from "@/lib/kota";

/**
 * An admin can add categories. Drawings, sample details, and tile patterns are made for the three that came
 * with the database ("sasirangan", "anyaman-purun", "rotan"); anything else gets a plain fallback.
 */
export type CategorySlug = string;

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
}

export interface Store {
  slug: string;
  name: string;
  city: Kota;
  description: string;
  shippingFee: number;
  ratingAvg: number;
  ratingCount: number;
}

export interface ProductPhoto {
  url: string;
}

/** A row of the catalog_products view with its sizes and pictures. */
export interface CatalogProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  /** Pieces in finished orders. */
  soldCount: number;
  /** Empty for products without sizes. The stock of all sizes adds up to `stock`. */
  sizes: { label: string; stock: number }[];
  categorySlug: CategorySlug;
  categoryName: string;
  sku: string;
  /** Filled in by the seller; null when left empty. */
  material: string | null;
  care: string | null;
  color: string | null;
  /** Null when the product has no named motif or pattern. */
  motif: string | null;
  storeSlug: string;
  storeName: string;
  city: Kota;
  ratingAvg: number;
  ratingCount: number;
  /** Main picture first. Empty until there is one; the UI then draws an illustration. */
  photos: ProductPhoto[];
}

/** The choices the catalog filter offers for one category, or for everything. */
export interface FilterOptions {
  types: { category: string; names: string[] }[];
  stores: { slug: string; name: string }[];
  sizes: string[];
  colors: string[];
  motifs: string[];
}
