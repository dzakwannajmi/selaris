import { z } from "zod";
import { KOTA, type Kota } from "@/lib/kota";
import type { CategorySlug, FilterOptions } from "./types";

export const SORTS = [
  { value: null, label: "Terbaru" },
  { value: "termurah", label: "Harga terendah" },
  { value: "termahal", label: "Harga tertinggi" },
] as const;

export type Sort = (typeof SORTS)[number]["value"];

export interface CatalogFilter {
  q: string;
  kategori: CategorySlug | null;
  lokasi: Kota[];
  jenis: string[];
  toko: string[];
  ukuran: string[];
  warna: string[];
  motif: string[];
  urut: Sort;
  min: number | null;
  max: number | null;
  rating: number | null;
  hal: number;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (value: unknown) => (Array.isArray(value) ? value[0] : value);
const asList = (value: unknown) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];
/** Accepts "200000" and "200.000". Anything without digits counts as empty. */
const digits = (value: unknown) => String(first(value) ?? "").replace(/\D/g, "") || null;

const words = z.preprocess((value) => asList(value).slice(0, 50), z.array(z.string().max(60)).catch([]));

const price = z.preprocess(digits, z.coerce.number().int().max(999_999_999).nullable().catch(null));

const filterSchema = z.object({
  q: z.preprocess(first, z.string().trim().max(100).catch("")),
  // Checked against the categories in the database by the catalog page.
  kategori: z.preprocess(first, z.string().max(60).nullable().catch(null)),
  lokasi: z.preprocess(
    (value) => asList(value).filter((city) => (KOTA as readonly unknown[]).includes(city)),
    z.array(z.enum(KOTA)),
  ),
  jenis: words,
  toko: words,
  ukuran: words,
  warna: words,
  motif: words,
  urut: z.preprocess(first, z.enum(["termurah", "termahal"]).nullable().catch(null)),
  min: price,
  max: price,
  rating: z.preprocess(first, z.coerce.number().int().min(1).max(5).nullable().catch(null)),
  hal: z.preprocess(first, z.coerce.number().int().min(1).catch(1)),
});

export const PRICE_RANGE_ERROR = "Harga terendah tidak boleh melebihi harga tertinggi.";

/** Invalid values are ignored. A reversed price range returns an error and no filtering (FR-05). */
export function parseCatalogFilter(raw: RawSearchParams): {
  filter: CatalogFilter;
  priceError: string | null;
} {
  const filter = filterSchema.parse({
    q: raw.q,
    kategori: raw.kategori,
    lokasi: raw.lokasi,
    jenis: raw.jenis,
    toko: raw.toko,
    ukuran: raw.ukuran,
    warna: raw.warna,
    motif: raw.motif,
    urut: raw.urut,
    min: raw.min,
    max: raw.max,
    rating: raw.rating,
    hal: raw.hal,
  });
  const reversed = filter.min !== null && filter.max !== null && filter.min > filter.max;
  return { filter, priceError: reversed ? PRICE_RANGE_ERROR : null };
}

/** Drops choices the current category does not offer, including anything typed into the address. */
export function keepKnown(filter: CatalogFilter, options: FilterOptions): CatalogFilter {
  const types = options.types.flatMap((group) => group.names);
  const stores = options.stores.map((store) => store.slug);
  return {
    ...filter,
    jenis: filter.jenis.filter((value) => types.includes(value)),
    toko: filter.toko.filter((value) => stores.includes(value)),
    ukuran: filter.ukuran.filter((value) => options.sizes.includes(value)),
    warna: filter.warna.filter((value) => options.colors.includes(value)),
    motif: filter.motif.filter((value) => options.motifs.includes(value)),
  };
}

export function catalogHref(filter: Partial<CatalogFilter>): string {
  const params = new URLSearchParams();
  if (filter.q) params.set("q", filter.q);
  if (filter.kategori) params.set("kategori", filter.kategori);
  for (const name of ["lokasi", "jenis", "toko", "ukuran", "warna", "motif"] as const) {
    for (const value of filter[name] ?? []) params.append(name, value);
  }
  if (filter.min != null) params.set("min", String(filter.min));
  if (filter.max != null) params.set("max", String(filter.max));
  if (filter.rating) params.set("rating", String(filter.rating));
  if (filter.urut) params.set("urut", filter.urut);
  if (filter.hal && filter.hal > 1) params.set("hal", String(filter.hal));
  const query = params.toString();
  return query ? `/katalog?${query}` : "/katalog";
}
