import "server-only";
import { cache } from "react";
import { createSessionClient } from "@/lib/supabase/server";
import type { StoreStatus } from "./status";

export interface MyStore {
  id: string;
  name: string;
  slug: string;
  city: string;
  phone: string;
  description: string;
  address: string;
  shippingFee: number;
  status: StoreStatus;
  paymentInfo: string;
  /** Written by the admin when the store is refused or suspended. */
  reason: string | null;
}

export const getMyStore = cache(async (userId: string): Promise<MyStore | null> => {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("stores")
    .select("id, name, slug, city, contact_phone, description, address, shipping_fee, status")
    .eq("owner_id", userId)
    .maybeSingle();
  if (error) throw new Error(`Reading the store failed: ${error.message}`);
  if (!data) return null;
  // Payment details and the reason are not readable from the table, only through this function.
  const hidden = await supabase.rpc("get_store_private", { p_store_id: data.id });
  if (hidden.error) throw new Error(`Reading the store failed: ${hidden.error.message}`);
  const row = hidden.data.at(0);
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    city: data.city,
    phone: data.contact_phone,
    description: data.description ?? "",
    address: data.address ?? "",
    shippingFee: data.shipping_fee,
    status: data.status,
    paymentInfo: row?.payment_info ?? "",
    reason: row?.status_reason ?? null,
  };
});
