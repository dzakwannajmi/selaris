import "server-only";
import type { Role } from "@/features/akun/session";
import type { StoreStatus } from "@/features/toko/status";
import { firstPhoto } from "@/lib/supabase/photo-url";
import { createSessionClient } from "@/lib/supabase/server";

export interface ModeratedStore {
  id: string;
  name: string;
  slug: string;
  city: string;
  phone: string;
  description: string | null;
  address: string | null;
  status: StoreStatus;
  createdAt: string;
  owner: string;
  productCount: number;
  paymentInfo: string | null;
  reason: string | null;
}

/** Oldest first, because the longest waiting store should be checked first. */
export async function getStoresForAdmin(status: StoreStatus | null): Promise<ModeratedStore[]> {
  const supabase = await createSessionClient();
  let query = supabase
    .from("stores")
    .select("id, name, slug, city, contact_phone, description, address, status, created_at, profiles!stores_owner_id_fkey(full_name), products(count)");
  if (status) query = query.eq("status", status);
  const { data, error } = await query.order("created_at").order("name").limit(100);
  if (error) throw new Error(`Reading the stores failed: ${error.message}`);
  return Promise.all(data.map(async (row) => {
    const hidden = await supabase.rpc("get_store_private", { p_store_id: row.id });
    const extra = hidden.data?.at(0);
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      city: row.city,
      phone: row.contact_phone,
      description: row.description,
      address: row.address,
      status: row.status,
      createdAt: row.created_at,
      owner: row.profiles?.full_name ?? "Tidak diketahui",
      productCount: row.products.at(0)?.count ?? 0,
      paymentInfo: extra?.payment_info ?? null,
      reason: extra?.status_reason ?? null,
    };
  }));
}

export const PAGE_SIZE = 20;

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}

type ListFilter = { q: string; page: number };

/** Text typed by a person, safe to search for: the wildcards of the database lose their meaning. */
const contains = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;

const range = (page: number) => [(page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1] as const;

const toPage = <T>(items: T[], count: number | null, page: number): Page<T> =>
  ({ items, total: count ?? items.length, page, pageCount: Math.ceil((count ?? items.length) / PAGE_SIZE) });

/** The database refuses a page past the end, which happens when the last row of a page leaves a filtered list. */
const PAST_END = "PGRST103";

export interface AdminProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  photo: string | null;
  storeName: string;
  storeActive: boolean;
  isActive: boolean;
  blockedReason: string | null;
}

export async function getProductsForAdmin({ q, page, blocked }: ListFilter & { blocked: boolean }): Promise<Page<AdminProduct>> {
  const supabase = await createSessionClient();
  let query = supabase
    .from("products")
    .select("id, name, price, stock, is_active, is_blocked, blocked_reason, categories(slug), stores(name, status), product_images(image_path)", { count: "exact" });
  if (q) query = query.ilike("name", contains(q));
  if (blocked) query = query.eq("is_blocked", true);
  const { data, count, error } = await query
    .order("name")
    .order("id")
    .order("is_primary", { referencedTable: "product_images", ascending: false })
    .order("sort_order", { referencedTable: "product_images" })
    .range(...range(page));
  if (error?.code === PAST_END && page > 1) return getProductsForAdmin({ q, blocked, page: 1 });
  if (error) throw new Error(`Reading the products failed: ${error.message}`);
  return toPage(data.map((row) => ({
    id: row.id,
    name: row.name,
    price: row.price,
    stock: row.stock,
    category: row.categories.slug,
    photo: firstPhoto(row.product_images),
    storeName: row.stores.name,
    storeActive: row.stores.status === "aktif",
    isActive: row.is_active,
    blockedReason: row.is_blocked ? (row.blocked_reason ?? "Tidak disebutkan.") : null,
  })), count, page);
}

export interface AdminReview {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  isHidden: boolean;
  writer: string;
  productName: string;
  storeName: string;
}

export async function getReviewsForAdmin({ page, hidden }: { page: number; hidden: boolean }): Promise<Page<AdminReview>> {
  const supabase = await createSessionClient();
  let query = supabase
    .from("reviews")
    .select("id, rating, comment, created_at, is_hidden, profiles(full_name), products(name, stores(name))", { count: "exact" });
  if (hidden) query = query.eq("is_hidden", true);
  const { data, count, error } = await query.order("created_at", { ascending: false }).order("id").range(...range(page));
  if (error?.code === PAST_END && page > 1) return getReviewsForAdmin({ hidden, page: 1 });
  if (error) throw new Error(`Reading the reviews failed: ${error.message}`);
  return toPage(data.map((row) => ({
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
    isHidden: row.is_hidden,
    writer: row.profiles.full_name,
    productName: row.products.name,
    storeName: row.products.stores.name,
  })), count, page);
}

export interface AdminUser {
  id: string;
  name: string;
  phone: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  store: { name: string; status: StoreStatus } | null;
}

export async function getUsersForAdmin({ q, page, inactive }: ListFilter & { inactive: boolean }): Promise<Page<AdminUser>> {
  const supabase = await createSessionClient();
  let query = supabase
    .from("profiles")
    .select("id, full_name, phone, role, is_active, created_at, stores!stores_owner_id_fkey(name, status)", { count: "exact" });
  if (q) query = query.ilike("full_name", contains(q));
  if (inactive) query = query.eq("is_active", false);
  const { data, count, error } = await query.order("created_at", { ascending: false }).order("id").range(...range(page));
  if (error?.code === PAST_END && page > 1) return getUsersForAdmin({ q, inactive, page: 1 });
  if (error) throw new Error(`Reading the accounts failed: ${error.message}`);
  return toPage(data.map((row) => ({
    id: row.id,
    name: row.full_name,
    phone: row.phone,
    role: row.role,
    isActive: row.is_active,
    createdAt: row.created_at,
    store: row.stores,
  })), count, page);
}

export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  productCount: number;
}

export async function getCategoriesForAdmin(): Promise<AdminCategory[]> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("categories").select("id, name, slug, description, products(count)").order("id");
  if (error) throw new Error(`Reading the categories failed: ${error.message}`);
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    productCount: row.products.at(0)?.count ?? 0,
  }));
}
