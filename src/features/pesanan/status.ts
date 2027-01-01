import type { Tone } from "@/components/ui/badge";
import type { Database } from "@/lib/supabase/types";

export type OrderStatus = Database["public"]["Enums"]["order_status"];

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  menunggu_pembayaran: { label: "Menunggu pembayaran", tone: "wait" },
  menunggu_konfirmasi: { label: "Bukti sedang diperiksa", tone: "wait" },
  diproses: { label: "Sedang disiapkan", tone: "active" },
  dikirim: { label: "Dalam pengiriman", tone: "travel" },
  selesai: { label: "Selesai", tone: "good" },
  dibatalkan: { label: "Dibatalkan", tone: "bad" },
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS) as OrderStatus[];

export function toOrderStatus(value: unknown): OrderStatus | null {
  return ORDER_STATUSES.find((status) => status === value) ?? null;
}
