import { z } from "zod";
import { optionalText } from "@/lib/schema";

const reason = z.string().trim().min(5, "Tulis alasannya, minimal 5 huruf.").max(300, "Alasan paling panjang 300 huruf.");

export const moderateStoreSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("aktif"), id: z.uuid() }),
  z.object({ decision: z.literal("ditolak"), id: z.uuid(), reason }),
  z.object({ decision: z.literal("ditangguhkan"), id: z.uuid(), reason }),
]);

export const moderateProductSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("blokir"), id: z.uuid(), reason }),
  z.object({ decision: z.literal("buka"), id: z.uuid() }),
]);

const yesNo = z.enum(["ya", "tidak"]).transform((value) => value === "ya");

export const reviewVisibilitySchema = z.object({ id: z.uuid(), hidden: yesNo });

export const userActiveSchema = z.object({ id: z.uuid(), active: yesNo });

export const categorySchema = z.object({
  /** Missing for a new category. */
  id: z.coerce.number().int().positive().optional(),
  name: z
    .string()
    .trim()
    .min(3, "Nama kategori minimal 3 huruf.")
    .max(50, "Nama kategori paling panjang 50 huruf.")
    .regex(/[a-z0-9]/i, "Nama kategori harus berisi huruf atau angka."),
  description: optionalText(200),
});

/** The part of the address that stands for a category. It is made once and never changes. */
export function toSlug(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** What the admin lists read from the address. Anything odd counts as not given. */
export const listSchema = z.object({
  q: z.string().trim().max(100).catch(""),
  status: z.string().max(30).catch(""),
  hal: z.coerce.number().int().min(1).max(10_000).catch(1),
});
