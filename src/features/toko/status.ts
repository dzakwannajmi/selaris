import type { Tone } from "@/components/ui/badge";
import type { Database } from "@/lib/supabase/types";

export type StoreStatus = Database["public"]["Enums"]["store_status"];

export const STORE_STATUS: Record<StoreStatus, { label: string; tone: Tone }> = {
  menunggu_verifikasi: { label: "Menunggu verifikasi", tone: "wait" },
  aktif: { label: "Aktif", tone: "good" },
  ditolak: { label: "Ditolak", tone: "bad" },
  ditangguhkan: { label: "Ditangguhkan", tone: "bad" },
};

export const STORE_STATUSES = Object.keys(STORE_STATUS) as StoreStatus[];

export function toStoreStatus(value: unknown): StoreStatus | null {
  return STORE_STATUSES.find((status) => status === value) ?? null;
}
