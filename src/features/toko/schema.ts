import { z } from "zod";
import { KOTA } from "@/lib/kota";
import { optionalText, phone } from "@/lib/schema";

/** What an owner may change later. The name is fixed once the store is submitted. */
export const storeDetailsSchema = z.object({
  city: z.enum(KOTA, "Pilih kota atau kabupaten."),
  phone,
  paymentInfo: z.string().trim().min(5, "Tulis cara pembeli membayar ke toko Anda.").max(300, "Paling panjang 300 huruf."),
  shippingFee: z
    .string()
    .trim()
    .regex(/^\d{1,7}$/, "Tulis ongkir dengan angka saja, misalnya 15000.")
    .transform(Number)
    .refine((value) => value <= 1_000_000, "Ongkir paling besar Rp 1.000.000."),
  description: optionalText(500),
  address: optionalText(300),
});

export const storeSchema = storeDetailsSchema.extend({
  name: z.string().trim().min(3, "Nama toko minimal 3 huruf.").max(100, "Nama toko paling panjang 100 huruf."),
});
