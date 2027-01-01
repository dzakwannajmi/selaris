import { z } from "zod";
import { phone } from "@/lib/schema";

export const PROVINCES = [
  "Aceh", "Bali", "Banten", "Bengkulu", "DI Yogyakarta", "DKI Jakarta", "Gorontalo", "Jambi", "Jawa Barat", "Jawa Tengah",
  "Jawa Timur", "Kalimantan Barat", "Kalimantan Selatan", "Kalimantan Tengah", "Kalimantan Timur", "Kalimantan Utara",
  "Kepulauan Bangka Belitung", "Kepulauan Riau", "Lampung", "Maluku", "Maluku Utara", "Nusa Tenggara Barat",
  "Nusa Tenggara Timur", "Papua", "Papua Barat", "Papua Barat Daya", "Papua Pegunungan", "Papua Selatan", "Papua Tengah",
  "Riau", "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tengah", "Sulawesi Tenggara", "Sulawesi Utara",
  "Sumatera Barat", "Sumatera Selatan", "Sumatera Utara",
] as const;

/** More than anyone needs; it only stops a script from filling the table. */
export const MOST_ADDRESSES = 20;

const place = (message: string) => z.string().trim().min(3, message).max(60, "Paling panjang 60 huruf.");

export const addressSchema = z.object({
  /** Empty for a new address. */
  id: z.union([z.literal(""), z.uuid()]).default(""),
  name: z.string().trim().min(1, "Isi nama penerima.").max(100, "Nama paling panjang 100 huruf."),
  phone,
  street: z.string().trim().min(5, "Isi nama jalan dan nomor rumah.").max(300, "Alamat paling panjang 300 huruf."),
  district: place("Isi kecamatan."),
  city: place("Isi kota atau kabupaten."),
  province: z.enum(PROVINCES, "Pilih provinsi."),
  postalCode: z.string().trim().regex(/^\d{5}$/, "Kode pos berisi 5 angka."),
});

export interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  district: string;
  city: string;
  province: string;
  postalCode: string;
}

/** One line, as shown on screen and as copied to the order. */
export function addressLine({ street, district, city, province, postalCode }: Address): string {
  return [street, district, city, province, postalCode].join(", ");
}
