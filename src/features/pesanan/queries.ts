import "server-only";
import type { CategorySlug } from "@/features/katalog/types";
import { firstPhoto } from "@/lib/supabase/photo-url";
import { createSessionClient } from "@/lib/supabase/server";
import type { OrderStatus } from "./status";

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  size: string;
  price: number;
  quantity: number;
  subtotal: number;
  photo: string | null;
  category: CategorySlug;
  /** What the buyer said about it, once they have. */
  review: { rating: number; comment: string | null } | null;
}

export interface Order {
  id: string;
  code: string;
  status: OrderStatus;
  /** Why the proof was refused or the order cancelled. */
  reason: string | null;
  createdAt: string;
  recipient: { name: string; phone: string; address: string };
  notes: string | null;
  channel: string;
  paymentInfo: string | null;
  proofPath: string | null;
  shippingFee: number;
  total: number;
  tracking: string | null;
  storeName: string;
  storeSlug: string;
  items: OrderItem[];
}

/** Newest orders shown in one list. */
const LIST_LIMIT = 100;

const FIELDS =
  "id, order_code, status, status_reason, created_at, recipient_name, recipient_phone, shipping_address, notes, payment_channel, payment_info, payment_proof_path, shipping_fee, total_amount, tracking_number, stores(name, slug), order_items(id, product_id, product_name, size_label, unit_price, quantity, subtotal, reviews(rating, comment), products(categories(slug), product_images(image_path)))";

type Scope = { column: "buyer_id" | "store_id"; id: string };

/**
 * The access rules also let a seller see orders they placed elsewhere, so every query names its side.
 * Only the admin pages pass no side; for anyone else the rules would mix both.
 */
async function readOrders(scope: Scope | null, only: { code?: string; status?: OrderStatus | null } = {}): Promise<Order[]> {
  const supabase = await createSessionClient();
  let query = supabase.from("orders").select(FIELDS);
  if (scope) query = query.eq(scope.column, scope.id);
  if (only.code !== undefined) query = query.eq("order_code", only.code);
  if (only.status) query = query.eq("status", only.status);
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("product_name", { referencedTable: "order_items" })
    .order("is_primary", { referencedTable: "order_items.products.product_images", ascending: false })
    .order("sort_order", { referencedTable: "order_items.products.product_images" })
    .limit(LIST_LIMIT);
  if (error) throw new Error(`Reading orders failed: ${error.message}`);

  return data.map((row) => ({
    id: row.id,
    code: row.order_code,
    status: row.status,
    reason: row.status_reason,
    createdAt: row.created_at,
    recipient: { name: row.recipient_name, phone: row.recipient_phone, address: row.shipping_address },
    notes: row.notes,
    channel: row.payment_channel,
    paymentInfo: row.payment_info,
    proofPath: row.payment_proof_path,
    shippingFee: row.shipping_fee,
    total: row.total_amount,
    tracking: row.tracking_number,
    storeName: row.stores.name,
    storeSlug: row.stores.slug,
    items: row.order_items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      name: item.product_name,
      size: item.size_label,
      price: item.unit_price,
      quantity: item.quantity,
      subtotal: item.subtotal ?? item.unit_price * item.quantity,
      // Null when the product is hidden from this visitor; the drawing takes over.
      photo: firstPhoto(item.products?.product_images),
      category: (item.products?.categories.slug ?? "sasirangan") as CategorySlug,
      review: item.reviews,
    })),
  }));
}

export const getBuyerOrders = (buyerId: string, status?: OrderStatus | null) => readOrders({ column: "buyer_id", id: buyerId }, { status });
export const getStoreOrders = (storeId: string, status?: OrderStatus | null) => readOrders({ column: "store_id", id: storeId }, { status });

export const getAllOrders = (status?: OrderStatus | null) => readOrders(null, { status });

export async function getAnyOrder(code: string): Promise<Order | null> {
  return (await readOrders(null, { code })).at(0) ?? null;
}

export async function getBuyerOrder(buyerId: string, code: string): Promise<Order | null> {
  return (await readOrders({ column: "buyer_id", id: buyerId }, { code })).at(0) ?? null;
}

export async function getStoreOrder(storeId: string, code: string): Promise<Order | null> {
  return (await readOrders({ column: "store_id", id: storeId }, { code })).at(0) ?? null;
}

/** A link to the private picture that stops working after ten minutes. */
export async function getProofUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const supabase = await createSessionClient();
  const { data } = await supabase.storage.from("payment-proofs").createSignedUrl(path, 600);
  return data?.signedUrl ?? null;
}
