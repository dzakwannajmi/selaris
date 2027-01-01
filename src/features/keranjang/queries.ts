import "server-only";
import { cache } from "react";
import type { CategorySlug } from "@/features/katalog/types";
import { firstPhoto } from "@/lib/supabase/photo-url";
import { createSessionClient } from "@/lib/supabase/server";

export interface CartLine {
  id: string;
  productId: string;
  name: string;
  size: string;
  /** Every size of the product, or empty when it has none. */
  sizes: { label: string; stock: number }[];
  selected: boolean;
  quantity: number;
  price: number;
  /** How many can be bought right now; 0 when the product is no longer for sale. */
  available: number;
  photo: string | null;
  category: CategorySlug;
}

export interface CartStore {
  id: string;
  name: string;
  slug: string;
  city: string;
  shippingFee: number;
  lines: CartLine[];
}

export interface Cart {
  stores: CartStore[];
  /** The ticked rows only. Checkout makes one order for each of these stores. */
  chosen: CartStore[];
  /** Rows whose product was hidden or deleted, so there is nothing left to show about them. */
  goneIds: string[];
  /** Pieces in the whole cart, and pieces that are ticked. */
  pieces: number;
  chosenPieces: number;
  /** The totals count ticked rows only. */
  itemsTotal: number;
  shippingTotal: number;
  total: number;
  /** False while nothing is ticked, a row is gone, or a ticked row asks for more than there is. */
  ready: boolean;
}

const sumLines = (stores: CartStore[], value: (line: CartLine) => number) =>
  stores.reduce((sum, store) => sum + store.lines.reduce((part, line) => part + value(line), 0), 0);

export async function getCart(userId: string): Promise<Cart> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("cart_items")
    .select(
      "id, quantity, size_label, is_selected, products(id, name, price, stock, is_active, is_blocked, categories(slug), product_sizes(label, stock, sort_order), product_images(image_path), stores(id, name, slug, city, shipping_fee, status))",
    )
    .eq("user_id", userId)
    .order("created_at")
    .order("is_primary", { referencedTable: "products.product_images", ascending: false })
    .order("sort_order", { referencedTable: "products.product_images" })
    .order("sort_order", { referencedTable: "products.product_sizes" });
  if (error) throw new Error(`Reading the cart failed: ${error.message}`);

  const stores = new Map<string, CartStore>();
  const goneIds: string[] = [];
  for (const row of data) {
    const product = row.products;
    const store = product?.stores;
    if (!product || !store || !product.is_active || product.is_blocked || store.status !== "aktif") {
      goneIds.push(row.id);
      continue;
    }
    const sized = product.product_sizes.length > 0;
    const available = sized
      ? (product.product_sizes.find((size) => size.label === row.size_label)?.stock ?? 0)
      : row.size_label === "" ? product.stock : 0;
    const group = stores.get(store.id) ?? {
      id: store.id, name: store.name, slug: store.slug, city: store.city, shippingFee: store.shipping_fee, lines: [],
    };
    group.lines.push({
      id: row.id,
      productId: product.id,
      name: product.name,
      size: row.size_label,
      sizes: product.product_sizes.map(({ label, stock }) => ({ label, stock })),
      selected: row.is_selected,
      quantity: row.quantity,
      price: product.price,
      available,
      photo: firstPhoto(product.product_images),
      category: product.categories.slug as CategorySlug,
    });
    stores.set(store.id, group);
  }

  const groups = [...stores.values()];
  const chosen = groups
    .map((store) => ({ ...store, lines: store.lines.filter((line) => line.selected) }))
    .filter((store) => store.lines.length > 0);
  const itemsTotal = sumLines(chosen, (line) => line.price * line.quantity);
  const shippingTotal = chosen.reduce((sum, store) => sum + store.shippingFee, 0);
  return {
    stores: groups,
    chosen,
    goneIds,
    pieces: sumLines(groups, (line) => line.quantity),
    chosenPieces: sumLines(chosen, (line) => line.quantity),
    itemsTotal,
    shippingTotal,
    total: itemsTotal + shippingTotal,
    ready: chosen.length > 0 && goneIds.length === 0 && chosen.every((store) => store.lines.every((line) => line.quantity <= line.available)),
  };
}

/** Number of pieces, for the badge on the cart icon. */
export const getCartCount = cache(async (userId: string): Promise<number> => {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.from("cart_items").select("quantity").eq("user_id", userId);
  // The badge is not worth breaking a page for.
  return error ? 0 : data.reduce((sum, row) => sum + row.quantity, 0);
});
