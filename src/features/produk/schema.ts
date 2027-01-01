import { z } from "zod";
import { COLORS } from "@/lib/craft-color";

export const MAX_PHOTOS = 8;
export const SIZE_LABELS = ["S", "M", "L", "XL"];
export const COLOR_LABELS = COLORS.map((color) => color.label);

const count = (message: string) =>
  z.string().trim().regex(/^\d{1,5}$/, message).transform(Number);

const NO_STOCK = "Tulis stok dengan angka, 0 kalau sedang kosong.";

/** Checked in the browser at every step, and again on the server. */
export const productSchema = z
  .object({
    id: z.uuid().nullable(),
    photos: z.array(z.string().min(1).max(200)).min(1, "Tambahkan minimal satu foto.").max(MAX_PHOTOS, `Paling banyak ${MAX_PHOTOS} foto.`),
    name: z.string().trim().min(3, "Nama barang minimal 3 huruf.").max(150, "Nama barang paling panjang 150 huruf."),
    category: z.string().min(1, "Pilih kategori.").max(60),
    description: z.string().trim().min(10, "Ceritakan barangnya, minimal 10 huruf.").max(2000, "Deskripsi paling panjang 2.000 huruf."),
    // The details below may stay empty; the product page then leaves them out.
    material: z.string().trim().max(60, "Bahan paling panjang 60 huruf."),
    color: z.string().refine((value) => value === "" || COLOR_LABELS.includes(value), "Pilih warna dari daftar."),
    motif: z.string().trim().max(60, "Motif paling panjang 60 huruf."),
    care: z.string().trim().max(500, "Petunjuk perawatan paling panjang 500 huruf."),
    sku: z.string().trim().max(30, "Kode barang paling panjang 30 huruf."),
    price: z
      .string()
      .trim()
      .regex(/^\d{1,9}$/, "Tulis harga dengan angka saja, misalnya 150000.")
      .transform(Number)
      .refine((value) => value > 0, "Harga harus lebih dari 0."),
    /** Null when the product has sizes; then every size has its own stock. */
    stock: count(NO_STOCK).nullable(),
    sizes: z
      .array(z.object({ label: z.string().trim().min(1, "Tulis nama ukurannya.").max(20, "Nama ukuran paling panjang 20 huruf."), stock: count(NO_STOCK) }))
      .max(12, "Paling banyak 12 ukuran."),
  })
  .superRefine(({ stock, sizes }, context) => {
    if (stock === null && sizes.length === 0) context.addIssue({ code: "custom", path: ["sizes"], message: "Tambahkan minimal satu ukuran." });
    sizes.forEach((size, index) => {
      const same = sizes.findIndex((other) => other.label.toLowerCase() === size.label.toLowerCase());
      if (same < index) context.addIssue({ code: "custom", path: ["sizes", index, "label"], message: "Ukuran ini sudah ada." });
    });
  });

export type ProductInput = z.input<typeof productSchema>;
export type ProductErrors = Record<string, string>;

export function productErrors(input: unknown): ProductErrors {
  const result = productSchema.safeParse(input);
  const errors: ProductErrors = {};
  if (!result.success) for (const issue of result.error.issues) errors[issue.path.join(".")] ??= issue.message;
  return errors;
}
