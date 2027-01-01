import "server-only";
import { z } from "zod";
import type { OrderStatus } from "@/features/pesanan/status";
import { createSessionClient } from "@/lib/supabase/server";

export const PERIODS = [
  { id: "7", label: "7 hari" },
  { id: "30", label: "30 hari" },
  { id: "365", label: "1 tahun" },
] as const;

const periodSchema = z.enum(PERIODS.map((period) => period.id)).catch("30");
export const toPeriod = (value: unknown) => periodSchema.parse(value);

export type Sales = { counts: Partial<Record<OrderStatus, number>>; finishedTotal: number };

/** Orders made in the last `days` days. Only finished orders count as sales, without shipping. */
export async function getSales(storeId: string, days: number, now: Date): Promise<Sales> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.rpc("store_sales_summary", {
    p_store_id: storeId,
    p_from: new Date(now.getTime() - days * 86_400_000).toISOString(),
    // A moment ahead, so an order made during this very request still counts.
    p_to: new Date(now.getTime() + 60_000).toISOString(),
  });
  if (error) throw new Error(`Reading the sales failed: ${error.message}`);
  return {
    counts: Object.fromEntries(data.map((row) => [row.status, row.order_count])),
    finishedTotal: data.find((row) => row.status === "selesai")?.total_sales ?? 0,
  };
}
